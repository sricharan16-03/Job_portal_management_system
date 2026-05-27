import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { applicationAPI, userAPI } from '../../api/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { User, FileText, Briefcase, Upload, CheckCircle, XCircle, Clock, Search, Shield, MessageCircle, Activity, Send, Bot, ShieldCheck, MapPin } from 'lucide-react'
import JobMapView from '../../components/JobMapView'

const STATUS_MAP = {
  APPLIED: { label: 'Applied', cls: 'badge-yellow', icon: <Clock size={12} />, step: 1 },
  SHORTLISTED: { label: 'Shortlisted', cls: 'badge-green', icon: <CheckCircle size={12} />, step: 2 },
  REJECTED: { label: 'Rejected', cls: 'badge-pink', icon: <XCircle size={12} />, step: 0 },
}

function OTPVerification({ profile, onVerified }) {
  const [step, setStep] = useState('idle')
  const [otp, setOtp] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')
  const [timer, setTimer] = useState(0)

  useEffect(() => {
    if (timer > 0) {
      const t = setTimeout(() => setTimer(timer - 1), 1000)
      return () => clearTimeout(t)
    }
  }, [timer])

  const sendOtp = async () => {
    try {
      await userAPI.sendOtp()
      setStep('sent')
      setTimer(60)
      toast.success('OTP sent to your email!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }

  const verifyOtp = async () => {
    try {
      await userAPI.verifyOtp(otp)
      setStep('verified')
      toast.success('Email verified! Trust score +20')
      onVerified?.()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP. Try again.')
    }
  }

  if (profile?.emailVerified || step === 'verified') {
    return (
      <div className="otp-verified-badge">
        <ShieldCheck size={16} /> Email Verified
      </div>
    )
  }

  return (
    <div className="otp-card">
      <div className="flex gap-12" style={{ alignItems: 'center', marginBottom: 16 }}>
        <Shield size={20} style={{ color: 'var(--yellow)' }} />
        <div>
          <div style={{ fontWeight: 700 }}>Verify Your Email</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>Increase trust score & unlock badges</div>
        </div>
      </div>
      {step === 'idle' ? (
        <button className="btn btn-outline btn-sm" onClick={sendOtp}>Send OTP to {profile?.email}</button>
      ) : (
        <div className="flex gap-8" style={{ alignItems: 'center' }}>
          <input className="form-control" style={{ maxWidth: 140, padding: '8px 12px' }} placeholder="Enter OTP" value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} />
          <button className="btn btn-primary btn-sm" onClick={verifyOtp} disabled={otp.length < 6}>Verify</button>
          {timer > 0 && <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{timer}s</span>}
          {timer === 0 && step === 'sent' && <button className="btn btn-outline btn-sm" onClick={sendOtp}>Resend</button>}
        </div>
      )}
    </div>
  )
}

function TrustScore({ profile }) {
  const score = profile?.trustScore || 0
  const maxScore = 100
  const pct = Math.min((score / maxScore) * 100, 100)
  return (
    <div className="trust-score-card">
      <div className="flex-between mb-16">
        <div className="flex gap-8" style={{ alignItems: 'center' }}><Shield size={16} style={{ color: 'var(--yellow)' }} /> <span style={{ fontWeight: 700 }}>Trust Score</span></div>
        <span style={{ fontFamily: 'var(--mono)', fontWeight: 800, color: score >= 50 ? 'var(--green)' : 'var(--yellow)' }}>{score}/100</span>
      </div>
      <div className="trust-bar"><div className="trust-bar-fill" style={{ width: `${pct}%` }} /></div>
      <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', marginTop: 8 }}>
        {score < 20 && 'Verify email & complete profile to increase'}
        {score >= 20 && score < 50 && 'Good start! Upload resume for +10'}
        {score >= 50 && score < 80 && 'Great trust level! Keep applying'}
        {score >= 80 && 'Excellent! Top trusted candidate'}
      </div>
    </div>
  )
}

function ApplicationTimeline({ application }) {
  const isShortlisted = application.status === 'SHORTLISTED'
  const isRejected = application.status === 'REJECTED'
  const steps = [
    { label: 'Applied', active: true, color: 'var(--blue)' },
    { label: 'Under Review', active: true, color: 'var(--yellow)' },
    { label: isRejected ? 'Rejected' : 'Shortlisted', active: isShortlisted || isRejected, color: isRejected ? 'var(--pink)' : 'var(--green)' },
  ]

  return (
    <div className="app-timeline">
      {steps.map((s, i) => (
        <div key={i} className={`app-timeline-step ${s.active ? 'active' : ''}`}>
          <div className="app-timeline-dot" style={{ background: s.active ? s.color : 'var(--surface-strong)', borderColor: s.active ? s.color : 'var(--surface-line-strong)' }}>
            {s.active && <CheckCircle size={10} style={{ color: '#fff' }} />}
          </div>
          <span style={{ color: s.active ? 'var(--ink)' : 'var(--ink-muted)', fontSize: '0.75rem', fontWeight: s.active ? 700 : 500 }}>{s.label}</span>
          {i < steps.length - 1 && <div className="app-timeline-line" style={{ background: steps[i+1].active ? s.color : 'var(--surface-line)' }} />}
        </div>
      ))}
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
    const thread = selectedThread || 'General Inquiry'
    setMessages(prev => [...prev, { id: Date.now(), thread, text: input.trim(), from: 'me', time: new Date().toISOString() }])
    setInput('')
    setTimeout(() => {
      setMessages(prev => [...prev, { id: Date.now() + 1, thread, text: "Thanks for your message! The employer will respond shortly.", from: 'system', time: new Date().toISOString() }])
    }, 1500)
  }

  const currentMessages = messages.filter(m => m.thread === (selectedThread || threads[0]))

  return (
    <div className="messaging-panel">
      <div className="msg-sidebar">
        <div style={{ padding: 16, borderBottom: '1px solid var(--surface-line)' }}>
          <h4 style={{ fontSize: '0.9rem' }}>Messages</h4>
        </div>
        {threads.length === 0 ? (
          <div style={{ padding: 16, color: 'var(--ink-muted)', fontSize: '0.85rem' }}>No conversations yet</div>
        ) : threads.map(t => (
          <div key={t} className={`msg-thread ${selectedThread === t ? 'active' : ''}`} onClick={() => setSelectedThread(t)}>
            <MessageCircle size={14} /> {t}
          </div>
        ))}
        <div className="msg-thread" style={{ color: 'var(--neon-blue)', cursor: 'pointer' }} onClick={() => { const name = prompt('Thread name (e.g. company name):'); if (name) { setSelectedThread(name); setMessages(prev => [...prev, { id: Date.now(), thread: name, text: 'Thread started', from: 'system', time: new Date().toISOString() }]) } }}>
          + New Conversation
        </div>
      </div>
      <div className="msg-main">
        <div className="msg-messages">
          {currentMessages.map(m => (
            <div key={m.id} className={`msg-bubble ${m.from}`}>
              <div className="msg-text">{m.text}</div>
              <div className="msg-time">{new Date(m.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          ))}
          {currentMessages.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--ink-muted)', padding: 40 }}>Start a conversation</div>
          )}
        </div>
        <div className="msg-input-bar">
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." />
          <button className="btn btn-primary btn-sm" onClick={sendMessage} disabled={!input.trim()}><Send size={14} /></button>
        </div>
      </div>
    </div>
  )
}

export default function StudentDashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('tracker')
  const [applications, setApplications] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileForm, setProfileForm] = useState({})
  const [editingProfile, setEditingProfile] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('Newest')

  const downloadApplicationsCSV = () => {
    if (applications.length === 0) return toast.error('No applications to download')
    const headers = ['Job Title', 'Company', 'Applied Date', 'Status']
    const csvContent = [headers.join(','), ...applications.map(a => `"${a.jobTitle}","${a.companyName || ''}","${a.appliedAt ? new Date(a.appliedAt).toLocaleDateString('en-IN') : ''}","${a.status}"`)].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url; link.download = 'My_Applications_History.csv'; link.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    Promise.all([applicationAPI.getMyApplications(), userAPI.getProfile()])
      .then(([applicationsRes, profileRes]) => { setApplications(applicationsRes.data); setProfile(profileRes.data); setProfileForm(profileRes.data) })
      .finally(() => setLoading(false))
  }, [])

  const handleProfileSave = async () => {
    try {
      const res = await userAPI.updateProfile({ name: profileForm.name, phone: profileForm.phone, location: profileForm.location, bio: profileForm.bio })
      setProfile(res.data); setEditingProfile(false); toast.success('Profile updated!')
    } catch { toast.error('Failed to update profile') }
  }

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 10 * 1024 * 1024) { toast.error('File too large (max 10MB)'); return }
    setUploading(true)
    try {
      await userAPI.uploadResume(file)
      const profileRes = await userAPI.getProfile()
      setProfile(profileRes.data)
      toast.success('Resume uploaded successfully')
    } catch { toast.error('Upload failed') } finally { setUploading(false) }
  }

  const stats = {
    total: applications.length,
    shortlisted: applications.filter(a => a.status === 'SHORTLISTED').length,
    rejected: applications.filter(a => a.status === 'REJECTED').length,
    pending: applications.filter(a => a.status === 'APPLIED').length,
  }

  if (loading) return <div className="loading-page"><div className="spinner" /></div>

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-section">
          <div className="sidebar-avatar">{user?.name?.charAt(0)?.toUpperCase()}</div>
          <div className="sidebar-name">{user?.name}</div>
          <div className="sidebar-role">{user?.role}</div>
          {profile?.emailVerified && <div className="otp-verified-badge" style={{ marginTop: 8 }}><ShieldCheck size={12} /> Verified</div>}
        </div>
        <div className="sidebar-section">
          <div className="sidebar-title">Navigation</div>
          <div className="sidebar-nav">
            {[
              { key: 'tracker', icon: <Activity size={16} />, label: 'Application Tracker' },
              { key: 'applications', icon: <Briefcase size={16} />, label: 'My Applications' },
              { key: 'jobmap', icon: <MapPin size={16} />, label: 'Job Map' },
              { key: 'messages', icon: <MessageCircle size={16} />, label: 'Messages' },
              { key: 'profile', icon: <User size={16} />, label: 'Profile & Trust' },
              { key: 'resume', icon: <FileText size={16} />, label: 'Resume' },
            ].map(item => (
              <button key={item.key} className={`sidebar-link ${tab === item.key ? 'active' : ''}`} onClick={() => setTab(item.key)} style={{ background: 'none', border: '2px solid transparent', cursor: 'pointer', textAlign: 'left', width: '100%' }}>
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="dash-main">
        <div className="grid-4 mb-32">
          {[
            { label: 'Total', value: stats.total, color: 'var(--blue)' },
            { label: 'Pending', value: stats.pending, color: 'var(--yellow)' },
            { label: 'Shortlisted', value: stats.shortlisted, color: 'var(--green)' },
            { label: 'Rejected', value: stats.rejected, color: 'var(--pink)' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ borderColor: s.color }}>
              <div className="stat-card-num" style={{ color: s.color }}>{s.value}</div>
              <div className="stat-card-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* REAL-TIME APPLICATION TRACKER */}
        {tab === 'tracker' && (
          <div>
            <div className="dash-header"><h2>Real-Time Application Tracker</h2><p>Live status updates for all your applications</p></div>
            {applications.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"><Activity size={24} /></div>
                <div className="empty-title">No applications to track</div>
                <p className="empty-sub">Apply to jobs to see real-time tracking here</p>
                <button onClick={() => navigate('/jobs')} className="btn btn-primary">Browse Jobs</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[...applications].sort((a, b) => new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)).map(app => {
                  const status = STATUS_MAP[app.status]
                  return (
                    <div key={app.id} className="tracker-card" onClick={() => navigate(`/jobs/${app.jobId}`)}>
                      <div className="tracker-card-header">
                        <div>
                          <div style={{ fontFamily: 'var(--display)', fontSize: '1.15rem', fontWeight: 700, marginBottom: 4 }}>{app.jobTitle}</div>
                          <div style={{ color: 'var(--neon-blue)', fontSize: '0.9rem', fontWeight: 600 }}>{app.companyName || '-'}</div>
                        </div>
                        <span className={`badge ${status.cls}`} style={{ gap: 4, display: 'inline-flex', alignItems: 'center' }}>{status.icon} {status.label}</span>
                      </div>
                      <ApplicationTimeline application={app} />
                      <div className="tracker-card-footer">
                        <span style={{ fontSize: '0.8rem', color: 'var(--ink-muted)', fontFamily: 'var(--mono)' }}>Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}</span>
                        <span style={{ color: 'var(--neon-blue)', fontSize: '0.85rem', fontWeight: 600 }}>View Details →</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* APPLICATIONS LIST */}
        {tab === 'applications' && (
          <div>
            <div className="dash-header flex-between" style={{ flexWrap: 'wrap', gap: 16 }}>
              <div><h2>My Applications</h2><p>Track all your job applications and their status</p></div>
              <div className="flex gap-12" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
                <div className="search-bar" style={{ borderRadius: 0, maxWidth: 300, display: 'flex', alignItems: 'center' }}>
                  <input placeholder="Search applications..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ padding: '8px 12px', fontSize: '0.9rem', width: '100%' }} />
                  <div style={{ padding: '0 12px', color: 'var(--gray)' }}><Search size={16} /></div>
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <select className="form-control" style={{ padding: '8px 12px' }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
                    <option value="Newest">Newest First</option><option value="Status">Sort by Status</option>
                  </select>
                </div>
                <button className="btn btn-outline" onClick={downloadApplicationsCSV} style={{ padding: '8px 12px' }}>Export CSV</button>
              </div>
            </div>
            {applications.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">+</div><div className="empty-title">No applications yet</div><p className="empty-sub">Start applying to jobs to see them here</p><button onClick={() => navigate('/jobs')} className="btn btn-primary">Browse Jobs</button></div>
            ) : (
              <div className="grid-2">
                {[...applications].sort((a, b) => sortBy === 'Status' ? a.status.localeCompare(b.status) : new Date(b.appliedAt || 0) - new Date(a.appliedAt || 0)).filter(app => app.jobTitle.toLowerCase().includes(searchQuery.toLowerCase())).map(application => {
                  const status = STATUS_MAP[application.status]
                  return (
                    <div key={application.id} className="job-card" onClick={() => navigate(`/jobs/${application.jobId}`)}>
                      <div className="job-card-header"><div><div className="job-card-title">{application.jobTitle}</div><div className="job-card-company">{application.companyName || '-'}</div></div></div>
                      <div className="job-card-meta mb-16" style={{ marginTop: 'auto', paddingTop: '16px' }}>
                        <span className="job-card-meta-item"><span className="badge badge-gray" style={{ fontFamily: 'var(--mono)' }}>Applied: {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString('en-IN') : '-'}</span></span>
                      </div>
                      <div className="job-card-footer" style={{ borderTop: '2px dashed var(--line-soft)', paddingTop: '16px' }}>
                        <span className={`badge ${status.cls}`} style={{ gap: 4, display: 'inline-flex', alignItems: 'center' }}>{status.icon} {status.label}</span>
                        <div style={{ color: 'var(--pink)', fontSize: '0.85rem', fontWeight: 700 }} className="flex-center gap-8">View details &rarr;</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* JOB MAP */}
        {tab === 'jobmap' && (
          <div>
            <JobMapView />
          </div>
        )}

        {/* MESSAGES */}
        {tab === 'messages' && (
          <div><div className="dash-header"><h2>Messages</h2><p>Communicate with employers about your applications</p></div><MessagingPanel /></div>
        )}

        {/* PROFILE & TRUST */}
        {tab === 'profile' && (
          <div>
            <div className="dash-header"><h2>Profile & Trust</h2><p>Update your info and verify your identity</p></div>
            <div className="grid-2 mb-32">
              <OTPVerification profile={profile} onVerified={() => setProfile(p => ({ ...p, emailVerified: true, trustScore: (p?.trustScore || 0) + 20 }))} />
              <TrustScore profile={profile} />
            </div>
            <div className="card" style={{ maxWidth: 600 }}>
              <div className="grid-2" style={{ gap: 16 }}>
                <div className="form-group"><label>Full Name</label><input className="form-control" value={profileForm.name || ''} disabled={!editingProfile} onChange={e => setProfileForm(c => ({ ...c, name: e.target.value }))} /></div>
                <div className="form-group"><label>Email</label><input className="form-control" value={profileForm.email || ''} disabled /></div>
                <div className="form-group"><label>Phone</label><input className="form-control" value={profileForm.phone || ''} disabled={!editingProfile} onChange={e => setProfileForm(c => ({ ...c, phone: e.target.value }))} /></div>
                <div className="form-group"><label>Location</label><input className="form-control" value={profileForm.location || ''} disabled={!editingProfile} onChange={e => setProfileForm(c => ({ ...c, location: e.target.value }))} /></div>
              </div>
              <div className="form-group"><label>Bio</label><textarea className="form-control" rows={3} value={profileForm.bio || ''} disabled={!editingProfile} onChange={e => setProfileForm(c => ({ ...c, bio: e.target.value }))} placeholder="Tell employers about yourself..." /></div>
              <div className="flex gap-12" style={{ marginTop: 8 }}>
                {!editingProfile ? <button className="btn btn-outline" onClick={() => setEditingProfile(true)}>Edit Profile</button> : <><button className="btn btn-primary" onClick={handleProfileSave}>Save Changes</button><button className="btn btn-outline" onClick={() => { setEditingProfile(false); setProfileForm(profile) }}>Cancel</button></>}
              </div>
            </div>
          </div>
        )}

        {/* RESUME */}
        {tab === 'resume' && (
          <div>
            <div className="dash-header"><h2>Resume</h2><p>Upload your resume (PDF or DOC, max 10MB)</p></div>
            <div className="card" style={{ maxWidth: 720, border: '3px dashed var(--yellow)' }}>
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <div style={{ fontSize: '3rem', marginBottom: 16, fontWeight: 800 }}>CV</div>
                {profile?.resumeUrl ? (
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, color: 'var(--green)', marginBottom: 12 }}>Active Resume</div>
                    <a href={profile.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-outline btn-sm" style={{ display: 'inline-flex', marginBottom: 16 }}>Open in New Tab</a>
                  </div>
                ) : <p style={{ color: 'var(--gray)', marginBottom: 16 }}>No resume uploaded yet</p>}
                <label htmlFor="resume-upload" className="btn btn-primary" style={{ cursor: 'pointer' }}>
                  {uploading ? <span className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} /> : <><Upload size={16} /> {profile?.resumeUrl ? 'Replace Resume' : 'Upload Resume'}</>}
                </label>
                <input id="resume-upload" type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }} onChange={handleResumeUpload} disabled={uploading} />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
