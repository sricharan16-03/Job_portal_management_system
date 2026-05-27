import { useState, useEffect, useRef, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { MapPin, Navigation, Loader, Search, X, Crosshair, List, Map } from 'lucide-react'
import { jobAPI } from '../api/api'
import { useNavigate } from 'react-router-dom'

// Fix Leaflet's default icon path issue with bundlers
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// Custom neon blue job marker
const jobIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:32px;height:32px;border-radius:50% 50% 50% 0;
    background:linear-gradient(135deg,#3b82f6,#8b5cf6);
    border:2px solid rgba(255,255,255,0.8);
    transform:rotate(-45deg);
    box-shadow:0 0 12px rgba(59,130,246,0.8);
    position:relative;
  "><div style="
    position:absolute;inset:4px;border-radius:50%;
    background:rgba(255,255,255,0.9);
  "></div></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -34],
})

// User location marker
const userIcon = L.divIcon({
  className: '',
  html: `<div style="
    width:20px;height:20px;border-radius:50%;
    background:#10b981;border:3px solid #fff;
    box-shadow:0 0 0 4px rgba(16,185,129,0.3),0 0 16px rgba(16,185,129,0.6);
    animation:pulse-map 2s ease infinite;
  "></div>
  <style>@keyframes pulse-map{0%,100%{box-shadow:0 0 0 4px rgba(16,185,129,0.3),0 0 16px rgba(16,185,129,0.6)}50%{box-shadow:0 0 0 8px rgba(16,185,129,0.1),0 0 24px rgba(16,185,129,0.8)}}</style>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  popupAnchor: [0, -12],
})

// Haversine formula
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// Known city coords for fallback
const CITY_COORDS = {
  mumbai: { lat: 19.076, lng: 72.8777 },
  delhi: { lat: 28.6139, lng: 77.209 },
  'new delhi': { lat: 28.6139, lng: 77.209 },
  bengaluru: { lat: 12.9716, lng: 77.5946 },
  bangalore: { lat: 12.9716, lng: 77.5946 },
  hyderabad: { lat: 17.385, lng: 78.4867 },
  chennai: { lat: 13.0827, lng: 80.2707 },
  kolkata: { lat: 22.5726, lng: 88.3639 },
  pune: { lat: 18.5204, lng: 73.8567 },
  ahmedabad: { lat: 23.0225, lng: 72.5714 },
  jaipur: { lat: 26.9124, lng: 75.7873 },
  lucknow: { lat: 26.8467, lng: 80.9462 },
  noida: { lat: 28.5355, lng: 77.391 },
  gurgaon: { lat: 28.4595, lng: 77.0266 },
  gurugram: { lat: 28.4595, lng: 77.0266 },
  coimbatore: { lat: 11.0168, lng: 76.9558 },
  surat: { lat: 21.1702, lng: 72.8311 },
  bhopal: { lat: 23.2599, lng: 77.4126 },
  kochi: { lat: 9.9312, lng: 76.2673 },
  'new york': { lat: 40.7128, lng: -74.006 },
  london: { lat: 51.5074, lng: -0.1278 },
  'san francisco': { lat: 37.7749, lng: -122.4194 },
}

function getJobCoords(job) {
  if (job.latitude && job.longitude) return { lat: job.latitude, lng: job.longitude }
  if (job.location) {
    const loc = job.location.toLowerCase().trim()
    for (const [city, coords] of Object.entries(CITY_COORDS)) {
      if (loc.includes(city)) return coords
    }
  }
  return null
}

// Component to fly to user location on map
function FlyToUser({ position }) {
  const map = useMap()
  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lng], 11, { animate: true, duration: 1.5 })
  }, [position, map])
  return null
}

// Nominatim address autocomplete
async function searchAddress(query) {
  if (!query || query.length < 3) return []
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    )
    const data = await res.json()
    return data.map(d => ({
      label: d.display_name,
      lat: parseFloat(d.lat),
      lng: parseFloat(d.lon),
    }))
  } catch {
    return []
  }
}

const RADIUS_OPTIONS = [10, 25, 50, 100, 250, 500]

export default function JobMapView() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [userLocation, setUserLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState(null)
  const [radius, setRadius] = useState(50)
  const [viewMode, setViewMode] = useState('map') // 'map' | 'list'
  const [selectedJob, setSelectedJob] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const searchTimeoutRef = useRef(null)

  // Fetch all jobs
  useEffect(() => {
    jobAPI.getAll({})
      .then(r => setJobs(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Address search debounce
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    if (!searchQuery.trim()) { setSuggestions([]); return }
    setSearchLoading(true)
    searchTimeoutRef.current = setTimeout(async () => {
      const results = await searchAddress(searchQuery)
      setSuggestions(results)
      setSearchLoading(false)
    }, 400)
    return () => clearTimeout(searchTimeoutRef.current)
  }, [searchQuery])

  const requestLocation = useCallback(() => {
    setLocating(true)
    setLocationError(null)
    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported.')
      setLocating(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      err => {
        setLocationError(
          err.code === 1 ? 'Location access denied. Enable permissions.' :
          err.code === 2 ? 'Unable to detect location.' : 'Request timed out.'
        )
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 300000 }
    )
  }, [])

  const selectSuggestion = useCallback(sug => {
    setUserLocation({ lat: sug.lat, lng: sug.lng })
    setSearchQuery(sug.label.split(',')[0])
    setSuggestions([])
  }, [])

  // Jobs with coordinates and optional distance
  const mappableJobs = jobs
    .map(job => {
      const coords = getJobCoords(job)
      if (!coords) return null
      const dist = userLocation
        ? Math.round(haversineDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng))
        : null
      return { ...job, coords, distance: dist }
    })
    .filter(Boolean)

  const nearbyJobs = userLocation
    ? mappableJobs.filter(j => j.distance !== null && j.distance <= radius).sort((a, b) => a.distance - b.distance)
    : mappableJobs

  const mapCenter = userLocation
    ? [userLocation.lat, userLocation.lng]
    : [20.5937, 78.9629] // Default: center of India

  if (loading) {
    return (
      <div className="job-map-loading">
        <div className="spinner" />
        <span>Loading job map...</span>
      </div>
    )
  }

  return (
    <div className="job-map-root">
      {/* Header */}
      <div className="job-map-header">
        <div>
          <h2 style={{ marginBottom: 4 }}>Job Map</h2>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
            Explore job locations on the map and find opportunities near you
          </p>
        </div>
        <div className="flex gap-8">
          <button
            className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('map')}
          >
            <Map size={14} /> Map View
          </button>
          <button
            className={`btn btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setViewMode('list')}
          >
            <List size={14} /> List View
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="job-map-controls">
        {/* Address Search */}
        <div className="job-map-search-wrap">
          <div className="job-map-search">
            <Search size={16} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search your city or address..."
              onKeyDown={e => e.key === 'Escape' && setSuggestions([])}
            />
            {searchLoading && <Loader size={14} className="spin-anim" style={{ color: 'var(--neon-blue)', flexShrink: 0 }} />}
            {searchQuery && !searchLoading && (
              <button onClick={() => { setSearchQuery(''); setSuggestions([]) }} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', cursor: 'pointer', display: 'flex' }}>
                <X size={14} />
              </button>
            )}
          </div>
          {suggestions.length > 0 && (
            <div className="job-map-suggestions">
              {suggestions.map((s, i) => (
                <div key={i} className="job-map-suggestion-item" onClick={() => selectSuggestion(s)}>
                  <MapPin size={12} style={{ color: 'var(--neon-cyan)', flexShrink: 0 }} />
                  <span>{s.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* GPS Button */}
        <button
          className={`btn btn-sm ${userLocation ? 'btn-success' : 'btn-outline'}`}
          onClick={requestLocation}
          disabled={locating}
          title="Use my GPS location"
        >
          {locating ? <Loader size={14} className="spin-anim" /> : <Crosshair size={14} />}
          {locating ? 'Locating...' : userLocation ? 'GPS Active' : 'Use GPS'}
        </button>

        {/* Radius Selector */}
        {userLocation && (
          <div className="job-map-radius">
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', whiteSpace: 'nowrap' }}>Radius:</span>
            {RADIUS_OPTIONS.map(r => (
              <button
                key={r}
                className={`btn btn-sm ${radius === r ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setRadius(r)}
                style={{ minHeight: 32, padding: '0 10px', fontSize: '0.75rem' }}
              >
                {r}km
              </button>
            ))}
          </div>
        )}
      </div>

      {locationError && (
        <div className="job-map-error">
          <MapPin size={14} /> {locationError}
        </div>
      )}

      {/* Stats Bar */}
      <div className="job-map-stats">
        <span>
          <span style={{ color: 'var(--neon-blue)', fontWeight: 700, fontFamily: 'var(--mono)' }}>
            {nearbyJobs.length}
          </span>
          {' '}jobs {userLocation ? `within ${radius} km` : 'on map'}
        </span>
        {userLocation && (
          <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem' }}>
            📍 {userLocation.lat.toFixed(4)}°, {userLocation.lng.toFixed(4)}°
          </span>
        )}
      </div>

      {/* MAP VIEW */}
      {viewMode === 'map' && (
        <div className="job-map-container">
          <MapContainer
            center={mapCenter}
            zoom={userLocation ? 10 : 5}
            style={{ width: '100%', height: '100%', borderRadius: 16 }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {userLocation && <FlyToUser position={userLocation} />}

            {/* User location marker */}
            {userLocation && (
              <>
                <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
                  <Popup>
                    <div style={{ fontFamily: 'sans-serif', minWidth: 140 }}>
                      <strong style={{ color: '#10b981' }}>📍 Your Location</strong>
                    </div>
                  </Popup>
                </Marker>
                <Circle
                  center={[userLocation.lat, userLocation.lng]}
                  radius={radius * 1000}
                  pathOptions={{
                    color: 'rgba(59,130,246,0.6)',
                    fillColor: 'rgba(59,130,246,0.05)',
                    fillOpacity: 1,
                    weight: 1.5,
                    dashArray: '6 4',
                  }}
                />
              </>
            )}

            {/* Job markers */}
            {nearbyJobs.map(job => (
              <Marker
                key={job.id}
                position={[job.coords.lat, job.coords.lng]}
                icon={jobIcon}
                eventHandlers={{ click: () => setSelectedJob(job) }}
              >
                <Popup>
                  <div style={{ fontFamily: 'sans-serif', minWidth: 200, padding: 4 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 4, color: '#1e293b' }}>
                      {job.title}
                    </div>
                    <div style={{ color: '#3b82f6', fontWeight: 600, fontSize: '0.85rem', marginBottom: 6 }}>
                      {job.companyName || job.employerName || 'Company'}
                    </div>
                    {job.location && (
                      <div style={{ color: '#64748b', fontSize: '0.8rem', marginBottom: 4 }}>
                        📍 {job.location}
                      </div>
                    )}
                    {job.distance !== null && (
                      <div style={{ color: '#06b6d4', fontSize: '0.8rem', fontWeight: 600, marginBottom: 8 }}>
                        🚗 {job.distance} km from you
                      </div>
                    )}
                    {job.salary && (
                      <div style={{ color: '#10b981', fontSize: '0.8rem', marginBottom: 8 }}>
                        💰 {job.salary}
                      </div>
                    )}
                    <button
                      onClick={() => navigate(`/jobs/${job.id}`)}
                      style={{
                        background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)',
                        color: '#fff', border: 'none', borderRadius: 8,
                        padding: '6px 14px', fontSize: '0.8rem', cursor: 'pointer',
                        fontWeight: 600, width: '100%',
                      }}
                    >
                      View Job →
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>

          {/* Selected Job Detail Panel */}
          {selectedJob && (
            <div className="job-map-detail-panel">
              <button
                className="job-map-detail-close"
                onClick={() => setSelectedJob(null)}
              >
                <X size={16} />
              </button>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 6 }}>{selectedJob.title}</div>
              <div style={{ color: 'var(--neon-blue)', fontWeight: 600, marginBottom: 12, fontSize: '0.9rem' }}>
                {selectedJob.companyName || selectedJob.employerName}
              </div>
              <div className="flex gap-8" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
                {selectedJob.location && (
                  <span className="badge badge-gray"><MapPin size={10} /> {selectedJob.location}</span>
                )}
                {selectedJob.distance !== null && (
                  <span className="badge badge-blue">🚗 {selectedJob.distance} km</span>
                )}
                {selectedJob.salary && (
                  <span className="badge badge-green">💰 {selectedJob.salary}</span>
                )}
              </div>
              {selectedJob.skills && (
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginBottom: 12 }}>
                  🛠 {selectedJob.skills}
                </div>
              )}
              <button
                className="btn btn-primary btn-sm"
                style={{ width: '100%' }}
                onClick={() => navigate(`/jobs/${selectedJob.id}`)}
              >
                View Full Details →
              </button>
            </div>
          )}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'list' && (
        <div className="job-map-list">
          {nearbyJobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><MapPin size={24} /></div>
              <div className="empty-title">No jobs found</div>
              <p className="empty-sub">
                {userLocation ? 'Try increasing the search radius.' : 'Enable GPS or search a city to filter by distance.'}
              </p>
            </div>
          ) : (
            nearbyJobs.map(job => (
              <div
                key={job.id}
                className="job-map-list-item"
                onClick={() => navigate(`/jobs/${job.id}`)}
              >
                <div className="job-map-list-item-main">
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>{job.title}</div>
                  <div style={{ color: 'var(--neon-blue)', fontWeight: 600, fontSize: '0.9rem', marginBottom: 8 }}>
                    {job.companyName || job.employerName}
                  </div>
                  <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                    {job.location && <span className="badge badge-gray"><MapPin size={10} />{job.location}</span>}
                    {job.salary && <span className="badge badge-green">💰 {job.salary}</span>}
                    {job.experience && <span className="badge badge-blue">{job.experience}</span>}
                  </div>
                </div>
                {job.distance !== null && (
                  <div className="job-map-distance-pill">
                    <Navigation size={14} />
                    <span>{job.distance} km</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)' }}>away</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
