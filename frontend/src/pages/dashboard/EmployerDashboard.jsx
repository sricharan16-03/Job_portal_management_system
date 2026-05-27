import { useEffect, useMemo, useState, useRef, useCallback } from 'react'
import { jobAPI, applicationAPI, userAPI } from '../../api/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import {
  BarChart3,
  Briefcase,
  Building,
  CheckCircle,
  Copy,
  Edit2,
  Eye,
  MapPin,
  Plus,
  Search,
  Trash2,
  TrendingUp,
  Users,
  X,
  XCircle,
  MessageCircle,
  Send
} from 'lucide-react'

const CATEGORIES = ['Technology', 'Finance', 'Marketing', 'Design', 'Engineering', 'Sales', 'HR', 'Operations', 'Healthcare', 'Education']
const EXPERIENCES = ['Fresher', '1-2 years', '2-5 years', '5-10 years', '10+ years']

const emptyAnalytics = {
  totalJobs: 0,
  activeJobs: 0,
  inactiveJobs: 0,
  totalApplications: 0,
  appliedApplications: 0,
  shortlistedApplications: 0,
  rejectedApplications: 0,
  shortlistRate: 0,
  responseRate: 0,
  averageApplicationsPerJob: 0,
  applicationTrend: [],
  categoryBreakdown: [],
  topJobs: [],
}

function formatPercent(value) {
  return `${Number(value || 0).toFixed(1)}%`
}

function JobModal({ job, onClose, onSave }) {
  const [form, setForm] = useState(job || {
    title: '', description: '', skills: '', salary: '', category: 'Technology',
    location: '', latitude: null, longitude: null, experience: 'Fresher',
  })
  const [loading, setLoading] = useState(false)
  const [locSuggestions, setLocSuggestions] = useState([])
  const [locLoading, setLocLoading] = useState(false)
  const locTimeoutRef = useRef(null)
  const isEditing = Boolean(job?.id)

  // Autocomplete location
  const handleLocationChange = useCallback((val) => {
    setForm(c => ({ ...c, location: val, latitude: null, longitude: null }))
    if (locTimeoutRef.current) clearTimeout(locTimeoutRef.current)
    if (!val.trim() || val.length < 3) { setLocSuggestions([]); return }
    setLocLoading(true)
    locTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`,
          { headers: { 'Accept-Language': 'en' } }
        )
        const data = await res.json()
        setLocSuggestions(data.map(d => ({
          label: d.display_name,
          short: d.display_name.split(',').slice(0, 2).join(','),
          lat: parseFloat(d.lat),
          lng: parseFloat(d.lon),
        })))
      } catch { setLocSuggestions([]) }
      setLocLoading(false)
    }, 400)
  }, [])

  const selectLocation = (sug) => {
    setForm(c => ({ ...c, location: sug.short, latitude: sug.lat, longitude: sug.lng }))
    setLocSuggestions([])
  }

  const handleSave = async () => {
    if (!form.title || !form.description || !form.category) {
      toast.error('Title, description, and category are required')
      return
    }

    setLoading(true)
    try {
      await onSave(form)
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{isEditing ? 'Edit Job' : 'Post New Job'}</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label>Job Title *</label>
            <input className="form-control" value={form.title} onChange={e => setForm(current => ({ ...current, title: e.target.value }))} placeholder="e.g. Senior React Developer" />
          </div>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label>Category *</label>
              <select className="form-control" value={form.category} onChange={e => setForm(current => ({ ...current, category: e.target.value }))}>
                {CATEGORIES.map(category => <option key={category}>{category}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Experience Level</label>
              <select className="form-control" value={form.experience} onChange={e => setForm(current => ({ ...current, experience: e.target.value }))}>
                {EXPERIENCES.map(experience => <option key={experience}>{experience}</option>)}
              </select>
            </div>
          </div>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label>Salary (Rs/month)</label>
              <input className="form-control" value={form.salary} onChange={e => setForm(current => ({ ...current, salary: e.target.value }))} placeholder="e.g. 50000" />
            </div>
            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={12} style={{ color: 'var(--neon-cyan)' }} /> Location
                {form.latitude && <span style={{ marginLeft: 4, fontSize: '0.75rem', color: 'var(--green)' }}>✓ Geocoded</span>}
              </label>
              <div style={{ position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--surface-line)', borderRadius: 12, transition: 'all 0.2s' }}>
                  <input
                    className="form-control"
                    style={{ border: 'none', background: 'transparent', flex: 1 }}
                    value={form.location}
                    onChange={e => handleLocationChange(e.target.value)}
                    placeholder="Search city or address..."
                    autoComplete="off"
                  />
                  {locLoading && <span style={{ padding: '0 12px', color: 'var(--ink-muted)', fontSize: '0.75rem' }}>🔍</span>}
                </div>
                {locSuggestions.length > 0 && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 4px)', left: 0, right: 0, zIndex: 600,
                    background: 'rgba(15,15,20,0.98)', border: '1px solid var(--surface-line-strong)',
                    borderRadius: 12, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
                  }}>
                    {locSuggestions.map((s, i) => (
                      <div
                        key={i}
                        onClick={() => selectLocation(s)}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px',
                          fontSize: '0.82rem', color: 'var(--ink-soft)', cursor: 'pointer',
                          borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s',
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.12)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <MapPin size={11} style={{ color: 'var(--neon-cyan)', marginTop: 2, flexShrink: 0 }} />
                        <span>{s.label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="form-group">
            <label>Required Skills (comma-separated)</label>
            <input className="form-control" value={form.skills} onChange={e => setForm(current => ({ ...current, skills: e.target.value }))} placeholder="React, Node.js, MySQL" />
          </div>
          <div className="form-group">
            <label>Job Description *</label>
            <textarea className="form-control" rows={6} value={form.description} onChange={e => setForm(current => ({ ...current, description: e.target.value }))} placeholder="Describe the role, responsibilities, and requirements..." />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : (isEditing ? 'Save Changes' : 'Post Job')}
          </button>
        </div>
      </div>
    </div>
  )
}

function ApplicantsModal({ jobId, jobTitle, onClose, onStatusChange }) {
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    applicationAPI.getByJob(jobId)
      .then(r => setApplicants(r.data))
      .finally(() => setLoading(false))
  }, [jobId])

  const updateStatus = async (id, status) => {
    try {
      await applicationAPI.updateStatus(id, status)
      setApplicants(current => current.map(applicant => applicant.id === id ? { ...applicant, status } : applicant))
      onStatusChange?.()
      toast.success(`Status updated to ${status}`)
    } catch {
      toast.error('Failed to update status')
    }
  }

  const downloadCSV = () => {
    if (applicants.length === 0) return toast.error('No applicants to download')
    const headers = ['Name', 'Email', 'Status', 'Resume URL']
    const csvContent = [
      headers.join(','),
      ...applicants.map(a => `"${a.studentName}","${a.studentEmail}","${a.status}","${a.studentResumeUrl || ''}"`),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `Applicants_${jobTitle.replace(/\s+/g, '_')}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 720 }}>
        <div className="modal-header">
          <h3>Applicants - {jobTitle}</h3>
          <div className="flex gap-12" style={{ alignItems: 'center' }}>
            <button className="btn btn-outline btn-sm" onClick={downloadCSV}>
              Download CSV
            </button>
            <button className="modal-close" onClick={onClose}><X size={18} /></button>
          </div>
        </div>
        <div className="modal-body">
          {loading ? (
            <div className="flex-center" style={{ padding: 40 }}>
              <div className="spinner" />
            </div>
          ) : applicants.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">+</div>
              <div className="empty-title">No applicants yet</div>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Resume</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applicants.map(applicant => (
                    <tr key={applicant.id}>
                      <td style={{ fontWeight: 600, color: 'var(--white)' }}>{applicant.studentName}</td>
                      <td style={{ fontSize: '0.8rem' }}>{applicant.studentEmail}</td>
                      <td>
                        {applicant.studentResumeUrl
                          ? <a href={applicant.studentResumeUrl} target="_blank" rel="noreferrer" className="badge badge-blue" style={{ cursor: 'pointer' }}>View</a>
                          : <span style={{ color: 'var(--gray)', fontSize: '0.8rem' }}>-</span>}
                      </td>
                      <td>
                        <span className={`badge ${
                          applicant.status === 'SHORTLISTED' ? 'badge-green' :
                          applicant.status === 'REJECTED' ? 'badge-pink' : 'badge-gray'
                        }`}>{applicant.status}</span>
                      </td>
                      <td>
                        <div className="flex gap-8">
                          {applicant.status !== 'SHORTLISTED' && (
                            <button className="btn btn-success btn-sm" onClick={() => updateStatus(applicant.id, 'SHORTLISTED')}>
                              <CheckCircle size={12} /> Shortlist
                            </button>
                          )}
                          {applicant.status !== 'REJECTED' && (
                            <button className="btn btn-danger btn-sm" onClick={() => updateStatus(applicant.id, 'REJECTED')}>
                              <XCircle size={12} /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function MessagingPanel() {
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem('jp_messages') || '[]') } catch { return [] }
  })
  const [input, setInput] = useState('')
  const [selectedThread, setSelectedThread] = useState(null)

  useEffect(() => {
    localStorage.setItem('jp_messages', JSON.stringify(messages))
  }, [messages])

  const threads = [...new Set(messages.map(m => m.thread))].filter(Boolean)

  const sendMessage = () => {
    if (!input.trim()) return
    const thread = selectedThread || threads[0] || 'General Inquiry'
    setMessages(prev => [...prev, { id: Date.now(), thread, text: input.trim(), from: 'employer', time: new Date().toISOString() }])
    setInput('')
  }

  const currentMessages = messages.filter(m => m.thread === (selectedThread || threads[0]))

  return (
    <div className="messaging-panel">
      <div className="msg-sidebar">
        <div style={{ padding: 16, borderBottom: '1px solid var(--surface-line)' }}>
          <h4 style={{ fontSize: '0.9rem' }}>Applicant Threads</h4>
        </div>
        {threads.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--ink-muted)', fontSize: '0.85rem' }}>No conversations yet</div>
        ) : threads.map(t => (
          <div key={t} className={`msg-thread ${selectedThread === t ? 'active' : ''}`} onClick={() => setSelectedThread(t)}>
            <MessageCircle size={14} /> {t}
          </div>
        ))}
      </div>
      <div className="msg-main">
        <div className="msg-messages">
          {currentMessages.map(m => {
            // Student's message ('me' in localStorage) or System message -> display on left as 'system' style
            // Employer's message ('employer' in localStorage) -> display on right as 'me' style
            const bubbleClass = m.from === 'employer' ? 'me' : 'system'
            return (
              <div key={m.id} className={`msg-bubble ${bubbleClass}`}>
                <div className="msg-text">{m.text}</div>
                <div className="msg-time">{new Date(m.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            )
          })}
          {currentMessages.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 40 }}>Select a thread to view messages</div>
          )}
        </div>
        <div className="msg-input-bar">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Type a reply to candidate..." />
          <button className="btn btn-primary btn-sm" onClick={sendMessage} disabled={!input.trim()}><Send size={14} /></button>
        </div>
      </div>
    </div>
  )
}

function TrendChart({ points }) {
  const maxValue = Math.max(...points.map(point => point.value), 1)

  return (
    <div className="trend-chart">
      {points.map(point => (
        <div key={point.label} className="trend-bar-group">
          <div className="trend-bar-value">{point.value}</div>
          <div className="trend-bar-shell">
            <div className="trend-bar-fill" style={{ height: `${(point.value / maxValue) * 100}%` }} />
          </div>
          <div className="trend-bar-label">{point.label}</div>
        </div>
      ))}
    </div>
  )
}

function DonutChart({ analytics }) {
  const segments = [
    { key: 'applied', value: analytics.appliedApplications, color: 'var(--blue)' },
    { key: 'shortlisted', value: analytics.shortlistedApplications, color: 'var(--green)' },
    { key: 'rejected', value: analytics.rejectedApplications, color: 'var(--pink)' },
  ]
  const total = Math.max(segments.reduce((sum, segment) => sum + segment.value, 0), 1)
  const radius = 42
  const circumference = 2 * Math.PI * radius
  let offsetCursor = 0

  return (
    <div className="analytics-donut-wrap">
      <svg viewBox="0 0 120 120" className="analytics-donut" aria-hidden="true">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="14" />
        {segments.map(segment => {
          const strokeDasharray = `${(segment.value / total) * circumference} ${circumference}`
          const strokeDashoffset = -offsetCursor
          offsetCursor += (segment.value / total) * circumference
          return (
            <circle
              key={segment.key}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="14"
              strokeDasharray={strokeDasharray}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 60 60)"
            />
          )
        })}
      </svg>
      <div className="analytics-donut-center">
        <strong>{analytics.totalApplications}</strong>
        <span>Total</span>
      </div>
    </div>
  )
}

function CategoryBars({ points }) {
  const maxValue = Math.max(...points.map(point => point.applications), 1)

  return (
    <div className="analytics-bars">
      {points.map(point => (
        <div key={point.label} className="analytics-bar-row">
          <div className="analytics-bar-head">
            <strong>{point.label}</strong>
            <span>{point.applications} applications</span>
          </div>
          <div className="analytics-bar-track">
            <div className="analytics-bar-fill" style={{ width: `${(point.applications / maxValue) * 100}%` }} />
          </div>
          <div className="analytics-bar-foot">{point.jobs} jobs</div>
        </div>
      ))}
    </div>
  )
}

export default function EmployerDashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState([])
  const [analytics, setAnalytics] = useState(emptyAnalytics)
  const [tab, setTab] = useState('analytics')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editJob, setEditJob] = useState(null)
  const [applicantsModal, setApplicantsModal] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('Newest')
  const [profile, setProfile] = useState(null)
  const [profileForm, setProfileForm] = useState({})
  const [editingProfile, setEditingProfile] = useState(false)

  const loadDashboardData = async () => {
    const [jobsRes, profileRes, analyticsRes] = await Promise.all([
      jobAPI.getMyJobs(),
      userAPI.getProfile(),
      jobAPI.getMyAnalytics(),
    ])

    setJobs(jobsRes.data)
    setProfile(profileRes.data)
    setProfileForm(profileRes.data)
    setAnalytics(analyticsRes.data)
  }

  const refreshAnalytics = async () => {
    const [jobsRes, analyticsRes] = await Promise.all([
      jobAPI.getMyJobs(),
      jobAPI.getMyAnalytics(),
    ])
    setJobs(jobsRes.data)
    setAnalytics(analyticsRes.data)
  }

  useEffect(() => {
    loadDashboardData()
      .catch(() => toast.error('Failed to load employer dashboard'))
      .finally(() => setLoading(false))
  }, [])

  const handleProfileSave = async () => {
    try {
      const res = await userAPI.updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        location: profileForm.location,
        companyName: profileForm.companyName,
        companyWebsite: profileForm.companyWebsite,
      })
      setProfile(res.data)
      setProfileForm(res.data)
      setEditingProfile(false)
      toast.success('Company profile updated')
    } catch {
      toast.error('Failed to update company profile')
    }
  }

  const handleCreate = async (form) => {
    await jobAPI.create(form)
    await refreshAnalytics()
    setTab('jobs')
    toast.success('Job posted successfully')
  }

  const handleUpdate = async (form) => {
    await jobAPI.update(editJob.id, form)
    await refreshAnalytics()
    toast.success('Job updated')
  }

  const handleDuplicate = (job) => {
    setEditJob({
      ...job,
      id: null,
      title: `${job.title} (Copy)`,
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to deactivate this job?')) return
    await jobAPI.delete(id)
    await refreshAnalytics()
    toast.success('Job deactivated')
  }

  const filteredJobs = useMemo(() => {
    return [...jobs]
      .sort((a, b) => {
        if (sortBy === 'Applicants') return (b.applicationCount || 0) - (a.applicationCount || 0)
        if (sortBy === 'Active') return (a.active === b.active) ? 0 : a.active ? -1 : 1
        return (b.id || 0) - (a.id || 0)
      })
      .filter(job => {
        const query = searchQuery.toLowerCase()
        return !query || job.title.toLowerCase().includes(query) || job.category?.toLowerCase().includes(query)
      })
  }, [jobs, searchQuery, sortBy])

  if (loading) return <div className="loading-page"><div className="spinner" /></div>

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-section">
          <div className="sidebar-avatar" style={{ background: 'var(--pink)', borderColor: 'var(--pink)' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="sidebar-name">{profile?.companyName || user?.name}</div>
          <div className="sidebar-role" style={{ color: 'var(--pink)' }}>{user?.role}</div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-title">Navigation</div>
          <div className="sidebar-nav">
            {[
              { key: 'analytics', icon: <BarChart3 size={16} />, label: 'Analytics' },
              { key: 'jobs', icon: <Briefcase size={16} />, label: 'Jobs Posted By You' },
              { key: 'messages', icon: <MessageCircle size={16} />, label: 'Applicant Messages' },
              { key: 'post', icon: <Plus size={16} />, label: 'Post New Job' },
              { key: 'profile', icon: <Building size={16} />, label: 'Company Profile' },
            ].map(item => (
              <button
                key={item.key}
                className={`sidebar-link ${tab === item.key ? 'active' : ''}`}
                onClick={() => {
                  if (item.key === 'post') {
                    setEditJob(null)
                    setShowModal(true)
                    return
                  }
                  setTab(item.key)
                }}
                style={{ background: 'none', border: '2px solid transparent', cursor: 'pointer', textAlign: 'left', width: '100%' }}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="dash-main">
        {tab === 'messages' ? (
          <div>
            <div className="dash-header">
              <h2>Applicant Messages</h2>
              <p>Communicate with candidates regarding their applications</p>
            </div>
            <MessagingPanel />
          </div>
        ) : tab === 'profile' ? (
          <div>
            <div className="dash-header">
              <h2>Company Profile</h2>
              <p>Update your company details and contact info</p>
            </div>

            <div className="card" style={{ maxWidth: 600 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group">
                  <label>Representative Name</label>
                  <input className="form-control" value={profileForm.name || ''} disabled={!editingProfile} onChange={e => setProfileForm(current => ({ ...current, name: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input className="form-control" value={profileForm.email || ''} disabled />
                </div>
                <div className="form-group">
                  <label>Company Name</label>
                  <input className="form-control" value={profileForm.companyName || ''} disabled={!editingProfile} onChange={e => setProfileForm(current => ({ ...current, companyName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Company HQ (Location)</label>
                  <input className="form-control" value={profileForm.location || ''} disabled={!editingProfile} onChange={e => setProfileForm(current => ({ ...current, location: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Company Website</label>
                  <input className="form-control" value={profileForm.companyWebsite || ''} disabled={!editingProfile} onChange={e => setProfileForm(current => ({ ...current, companyWebsite: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Contact Phone</label>
                  <input className="form-control" value={profileForm.phone || ''} disabled={!editingProfile} onChange={e => setProfileForm(current => ({ ...current, phone: e.target.value }))} />
                </div>
              </div>

              <div className="flex gap-12" style={{ marginTop: 24 }}>
                {!editingProfile ? (
                  <button className="btn btn-outline" onClick={() => setEditingProfile(true)}>Edit Profile</button>
                ) : (
                  <>
                    <button className="btn btn-primary" onClick={handleProfileSave}>Save Changes</button>
                    <button className="btn btn-outline" onClick={() => { setEditingProfile(false); setProfileForm(profile) }}>Cancel</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ) : tab === 'analytics' ? (
          <div>
            <div className="dash-header flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h2>Employer Analytics</h2>
                <p>Live performance for your openings, applicants, and hiring pipeline.</p>
              </div>
              <button className="btn btn-primary" onClick={() => { setEditJob(null); setShowModal(true) }}>
                <Plus size={16} /> Post New Job
              </button>
            </div>

            <div className="grid-4 mb-32">
              {[
                { label: 'Total Jobs', value: analytics.totalJobs, accent: 'var(--yellow)' },
                { label: 'Active Jobs', value: analytics.activeJobs, accent: 'var(--green)' },
                { label: 'Applications', value: analytics.totalApplications, accent: 'var(--pink)' },
                { label: 'Avg / Job', value: analytics.averageApplicationsPerJob.toFixed(1), accent: 'var(--blue)' },
              ].map(card => (
                <div key={card.label} className="stat-card" style={{ borderColor: card.accent }}>
                  <div className="stat-card-num" style={{ color: card.accent }}>{card.value}</div>
                  <div className="stat-card-label">{card.label}</div>
                </div>
              ))}
            </div>

            {analytics.totalJobs === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">+</div>
                <div className="empty-title">No employer data yet</div>
                <p className="empty-sub">Post your first job to unlock applicant trends, conversion metrics, and top-performing role insights.</p>
                <button className="btn btn-primary" onClick={() => { setEditJob(null); setShowModal(true) }}>
                  <Plus size={16} /> Post Job
                </button>
              </div>
            ) : (
              <>
                <div className="grid-2 mb-32">
                  <div className="analytics-panel">
                    <div className="analytics-panel-head">
                      <div>
                        <h3>Application Trend</h3>
                        <p>Last 6 months of applicant activity across your jobs</p>
                      </div>
                      <TrendingUp size={18} />
                    </div>
                    <TrendChart points={analytics.applicationTrend} />
                  </div>

                  <div className="analytics-panel">
                    <div className="analytics-panel-head">
                      <div>
                        <h3>Status Mix</h3>
                        <p>How candidates are moving through your pipeline</p>
                      </div>
                      <Users size={18} />
                    </div>
                    <div className="analytics-status-layout">
                      <DonutChart analytics={analytics} />
                      <div className="analytics-status-list">
                        <div className="analytics-status-item">
                          <span className="analytics-status-dot" style={{ background: 'var(--blue)' }} />
                          <div>
                            <strong>{analytics.appliedApplications}</strong>
                            <p>Awaiting review</p>
                          </div>
                        </div>
                        <div className="analytics-status-item">
                          <span className="analytics-status-dot" style={{ background: 'var(--green)' }} />
                          <div>
                            <strong>{analytics.shortlistedApplications}</strong>
                            <p>Shortlisted</p>
                          </div>
                        </div>
                        <div className="analytics-status-item">
                          <span className="analytics-status-dot" style={{ background: 'var(--pink)' }} />
                          <div>
                            <strong>{analytics.rejectedApplications}</strong>
                            <p>Rejected</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid-3 mb-32">
                  <div className="analytics-panel analytics-kpi-panel">
                    <span className="analytics-kpi-label">Shortlist Rate</span>
                    <strong>{formatPercent(analytics.shortlistRate)}</strong>
                    <p>Share of applicants who made it to the shortlist.</p>
                  </div>
                  <div className="analytics-panel analytics-kpi-panel">
                    <span className="analytics-kpi-label">Response Rate</span>
                    <strong>{formatPercent(analytics.responseRate)}</strong>
                    <p>Applicants that have already received a shortlist or rejection outcome.</p>
                  </div>
                  <div className="analytics-panel analytics-kpi-panel">
                    <span className="analytics-kpi-label">Inactive Jobs</span>
                    <strong>{analytics.inactiveJobs}</strong>
                    <p>Roles currently paused or deactivated from the portal.</p>
                  </div>
                </div>

                <div className="grid-2">
                  <div className="analytics-panel">
                    <div className="analytics-panel-head">
                      <div>
                        <h3>Category Performance</h3>
                        <p>Which hiring lanes are driving the most attention</p>
                      </div>
                    </div>
                    {analytics.categoryBreakdown.length === 0 ? (
                      <p className="text-gray">No category data available yet.</p>
                    ) : (
                      <CategoryBars points={analytics.categoryBreakdown} />
                    )}
                  </div>

                  <div className="analytics-panel">
                    <div className="analytics-panel-head">
                      <div>
                        <h3>Top Jobs</h3>
                        <p>Your strongest openings by applicant volume</p>
                      </div>
                    </div>
                    {analytics.topJobs.length === 0 ? (
                      <p className="text-gray">No jobs available yet.</p>
                    ) : (
                      <div className="analytics-top-jobs">
                        {analytics.topJobs.map(job => (
                          <div key={job.jobId} className="analytics-top-job">
                            <div>
                              <strong>{job.title}</strong>
                              <p>{job.category || 'Uncategorized'}</p>
                            </div>
                            <div className="analytics-top-job-metrics">
                              <span>{job.applications} apps</span>
                              <span>{job.shortlisted} shortlisted</span>
                              <span className={job.active ? 'text-green' : 'text-gray'}>{job.active ? 'Active' : 'Inactive'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <>
            <div className="grid-3 mb-32">
              <div className="stat-card" style={{ borderColor: 'var(--yellow)' }}>
                <div className="stat-card-num" style={{ color: 'var(--yellow)' }}>{analytics.activeJobs}</div>
                <div className="stat-card-label">Active Jobs</div>
              </div>
              <div className="stat-card" style={{ borderColor: 'var(--pink)' }}>
                <div className="stat-card-num" style={{ color: 'var(--pink)' }}>{analytics.totalJobs}</div>
                <div className="stat-card-label">Total Posted</div>
              </div>
              <div className="stat-card" style={{ borderColor: 'var(--green)' }}>
                <div className="stat-card-num" style={{ color: 'var(--green)' }}>{analytics.totalApplications}</div>
                <div className="stat-card-label">Total Applicants</div>
              </div>
            </div>

            <div className="dash-header flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
              <div>
                <h2>Jobs Posted By You</h2>
                <p>Manage your job listings and review applicants</p>
              </div>
              <div className="flex gap-12" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="search-bar" style={{ borderRadius: 0, maxWidth: 300, display: 'flex', alignItems: 'center' }}>
                  <input
                    placeholder="Search jobs..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    style={{ padding: '8px 12px', fontSize: '0.9rem', width: '100%' }}
                  />
                  <div style={{ padding: '0 12px', color: 'var(--gray)' }}>
                    <Search size={16} />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <select
                    className="form-control"
                    style={{ padding: '8px 12px' }}
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                  >
                    <option value="Newest">Newest First</option>
                    <option value="Applicants">Most Applicants</option>
                    <option value="Active">Active Status</option>
                  </select>
                </div>

                <button className="btn btn-primary" onClick={() => { setEditJob(null); setShowModal(true) }}>
                  <Plus size={16} /> Post New Job
                </button>
              </div>
            </div>

            {jobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">+</div>
                <div className="empty-title">No jobs posted yet</div>
                <p className="empty-sub">Post your first job to start receiving applications</p>
                <button className="btn btn-primary" onClick={() => { setEditJob(null); setShowModal(true) }}>
                  <Plus size={16} /> Post Job
                </button>
              </div>
            ) : (
              <div className="grid-2">
                {filteredJobs.map(job => (
                  <div
                    key={job.id || `${job.title}-${job.category}`}
                    className="job-card"
                    style={{
                      border: `3px solid ${job.active ? 'var(--line-strong)' : 'var(--line-soft)'}`,
                      opacity: job.active ? 1 : 0.68,
                    }}
                  >
                    <div className="job-card-header">
                      <div>
                        <div className="job-card-title">{job.title}</div>
                        <div className="job-card-company" style={{ fontSize: '0.85rem' }}>{job.category}</div>
                      </div>
                      {!job.active && <span className="badge badge-pink">Inactive</span>}
                    </div>

                    <div className="job-card-meta mb-16" style={{ marginTop: 12 }}>
                      {job.location && (
                        <span className="job-card-meta-item">
                          <span className="badge badge-gray">{job.location}</span>
                        </span>
                      )}
                      {job.experience && (
                        <span className="job-card-meta-item">
                          <span className="badge badge-gray">{job.experience}</span>
                        </span>
                      )}
                      {job.salary && (
                        <span className="job-card-meta-item">
                          <span className="badge badge-gray">Rs {job.salary}</span>
                        </span>
                      )}
                      <span className="job-card-meta-item">
                        <span className="badge badge-yellow">
                          <Users size={12} style={{ display: 'inline', marginRight: 4 }} />
                          {job.applicationCount || 0} Applicants
                        </span>
                      </span>
                    </div>

                    {job.skills && (
                      <div className="tags" style={{ marginBottom: 20 }}>
                        {job.skills.split(',').map((skill, index) => (
                          <span key={index} className="tag">{skill.trim()}</span>
                        ))}
                      </div>
                    )}

                    <div className="job-card-footer" style={{ borderTop: '2px dashed var(--line-soft)', paddingTop: 16, marginTop: 'auto' }}>
                      <button className="btn btn-outline btn-sm" onClick={() => setApplicantsModal({ id: job.id, title: job.title })}>
                        <Eye size={14} /> Applicants
                      </button>
                      <div className="flex gap-8">
                        <button className="btn btn-outline btn-sm" onClick={() => handleDuplicate(job)} title="Duplicate Job">
                          <Copy size={14} />
                        </button>
                        <button className="btn btn-outline btn-sm" onClick={() => { setEditJob(job); setShowModal(true) }}>
                          <Edit2 size={14} />
                        </button>
                        {job.active && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {showModal && (
        <JobModal job={editJob} onClose={() => { setShowModal(false); setEditJob(null) }} onSave={editJob?.id ? handleUpdate : handleCreate} />
      )}

      {applicantsModal && (
        <ApplicantsModal
          jobId={applicantsModal.id}
          jobTitle={applicantsModal.title}
          onClose={() => setApplicantsModal(null)}
          onStatusChange={refreshAnalytics}
        />
      )}
    </div>
  )
}
