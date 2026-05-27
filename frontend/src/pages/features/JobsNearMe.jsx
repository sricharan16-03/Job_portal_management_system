import { useState, useEffect } from 'react'
import { jobAPI } from '../../api/api'
import JobCard from '../../components/JobCard'
import { MapPin, Navigation, Loader, AlertCircle, Zap } from 'lucide-react'

// Haversine formula for calculating distance between two lat/lng points
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371 // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Known city coordinates for matching jobs by location name
const CITY_COORDS = {
  'mumbai': { lat: 19.076, lng: 72.8777 },
  'delhi': { lat: 28.6139, lng: 77.209 },
  'new delhi': { lat: 28.6139, lng: 77.209 },
  'bengaluru': { lat: 12.9716, lng: 77.5946 },
  'bangalore': { lat: 12.9716, lng: 77.5946 },
  'hyderabad': { lat: 17.385, lng: 78.4867 },
  'chennai': { lat: 13.0827, lng: 80.2707 },
  'kolkata': { lat: 22.5726, lng: 88.3639 },
  'pune': { lat: 18.5204, lng: 73.8567 },
  'ahmedabad': { lat: 23.0225, lng: 72.5714 },
  'jaipur': { lat: 26.9124, lng: 75.7873 },
  'lucknow': { lat: 26.8467, lng: 80.9462 },
  'noida': { lat: 28.5355, lng: 77.391 },
  'gurgaon': { lat: 28.4595, lng: 77.0266 },
  'gurugram': { lat: 28.4595, lng: 77.0266 },
  'new york': { lat: 40.7128, lng: -74.006 },
  'san francisco': { lat: 37.7749, lng: -122.4194 },
  'remote': null,
}

function getJobCoords(job) {
  // Use stored coordinates first
  if (job.latitude && job.longitude) {
    return { lat: job.latitude, lng: job.longitude }
  }
  // Try to match location name to known city
  if (job.location) {
    const locLower = job.location.toLowerCase().trim()
    for (const [city, coords] of Object.entries(CITY_COORDS)) {
      if (locLower.includes(city) && coords) {
        return coords
      }
    }
  }
  return null
}

const RADIUS_OPTIONS = [5, 10, 25, 50, 100, 500]

export default function JobsNearMe() {
  const [userLocation, setUserLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState(null)
  const [jobs, setJobs] = useState([])
  const [filteredJobs, setFilteredJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [radius, setRadius] = useState(50) // km

  useEffect(() => {
    jobAPI.getAll({}).then(r => {
      setJobs(r.data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!userLocation || jobs.length === 0) {
      setFilteredJobs([])
      return
    }

    const withDistance = jobs
      .map(job => {
        const coords = getJobCoords(job)
        if (!coords) return null
        const dist = haversineDistance(userLocation.lat, userLocation.lng, coords.lat, coords.lng)
        return { ...job, distance: Math.round(dist) }
      })
      .filter(job => job !== null && job.distance <= radius)
      .sort((a, b) => a.distance - b.distance)

    setFilteredJobs(withDistance)
  }, [userLocation, jobs, radius])

  const requestLocation = () => {
    setLocating(true)
    setLocationError(null)

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      setLocating(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      (err) => {
        setLocationError(
          err.code === 1 ? 'Location access denied. Please enable location permissions.' :
          err.code === 2 ? 'Unable to determine your location. Please try again.' :
          'Location request timed out. Please try again.'
        )
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    )
  }

  const remoteJobs = jobs.filter(j => j.location?.toLowerCase().includes('remote'))

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="section-eyebrow" style={{ marginBottom: 8 }}>
            <MapPin size={14} /> Location Based
          </div>
          <h1 style={{ marginBottom: 16 }}>
            Jobs <em style={{ color: 'var(--neon-cyan)', fontStyle: 'normal' }}>Near Me</em>
          </h1>
          <p style={{ color: 'var(--ink-soft)', maxWidth: 600, marginBottom: 32 }}>
            Discover job opportunities close to your location. Enable GPS to find nearby openings.
          </p>

          {!userLocation ? (
            <div className="jnm-locate-card">
              <div className="jnm-locate-icon">
                <Navigation size={32} />
              </div>
              <h3 style={{ marginBottom: 8 }}>Enable Location Services</h3>
              <p style={{ color: 'var(--ink-muted)', marginBottom: 24, maxWidth: 400 }}>
                We'll use your current location to find the best opportunities near you.
              </p>
              <button className="btn btn-primary" onClick={requestLocation} disabled={locating}>
                {locating ? (
                  <>
                    <Loader size={16} className="spin-anim" /> Detecting Location...
                  </>
                ) : (
                  <>
                    <MapPin size={16} /> Enable GPS & Find Jobs
                  </>
                )}
              </button>
              {locationError && (
                <div className="jnm-error">
                  <AlertCircle size={16} /> {locationError}
                </div>
              )}
            </div>
          ) : (
            <div className="jnm-active-location">
              <div className="flex gap-12" style={{ alignItems: 'center' }}>
                <div className="jnm-pulse" />
                <span style={{ color: 'var(--green)', fontWeight: 600 }}>
                  Location Active
                </span>
                <span style={{ color: 'var(--ink-muted)', fontSize: '0.85rem' }}>
                  ({userLocation.lat.toFixed(4)}°, {userLocation.lng.toFixed(4)}°)
                </span>
              </div>
              <div className="flex gap-8" style={{ alignItems: 'center', marginTop: 16 }}>
                <label style={{ color: 'var(--ink-soft)', fontSize: '0.85rem', fontWeight: 600 }}>
                  Search Radius:
                </label>
                {RADIUS_OPTIONS.map(r => (
                  <button
                    key={r}
                    className={`btn btn-sm ${radius === r ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setRadius(r)}
                    style={{ minHeight: 32, padding: '0 12px', fontSize: '0.8rem' }}
                  >
                    {r} km
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="container section" style={{ paddingTop: 32 }}>
        {loading ? (
          <div className="grid-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="card skeleton" style={{ height: 220 }} />
            ))}
          </div>
        ) : userLocation ? (
          <>
            <div className="flex-between mb-24">
              <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>
                <span style={{ color: 'var(--neon-cyan)', fontWeight: 700, fontFamily: 'var(--mono)' }}>
                  {filteredJobs.length}
                </span> jobs within {radius} km
              </div>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <MapPin size={24} />
                </div>
                <div className="empty-title">No jobs found nearby</div>
                <p className="empty-sub">Try increasing your search radius or check remote opportunities below.</p>
                <button className="btn btn-primary" onClick={() => setRadius(500)}>
                  Expand to 500 km
                </button>
              </div>
            ) : (
              <div className="grid-3">
                {filteredJobs.map(job => (
                  <div key={job.id} style={{ position: 'relative' }}>
                    <JobCard job={job} />
                    <div className="jnm-distance-badge">
                      <MapPin size={10} /> {job.distance} km away
                    </div>
                  </div>
                ))}
              </div>
            )}

            {remoteJobs.length > 0 && (
              <div style={{ marginTop: 48 }}>
                <div className="flex gap-12 mb-24" style={{ alignItems: 'center' }}>
                  <Zap size={18} style={{ color: 'var(--yellow)' }} />
                  <h3>Remote Opportunities</h3>
                  <span className="badge badge-yellow">{remoteJobs.length} jobs</span>
                </div>
                <div className="grid-3">
                  {remoteJobs.slice(0, 6).map(job => (
                    <JobCard key={job.id} job={job} />
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <Navigation size={24} />
            </div>
            <div className="empty-title">Enable location to discover nearby jobs</div>
            <p className="empty-sub">Click the button above to allow location access</p>
          </div>
        )}
      </div>
    </div>
  )
}
