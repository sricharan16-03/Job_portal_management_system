import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { jobAPI, applicationAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { MapPin, Clock, Users, ArrowLeft, Send, Building } from 'lucide-react'

export default function JobDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [showCL, setShowCL] = useState(false)
  const canApply = user?.role === 'STUDENT'

  useEffect(() => {
    jobAPI.getById(id)
      .then(r => setJob(r.data))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false))
  }, [id, navigate])

  useEffect(() => {
    if (user && canApply) {
      applicationAPI.getMyApplications()
        .then(r => setApplied(r.data.some(application => application.jobId === Number(id))))
        .catch(() => {})
    }
  }, [user, canApply, id])

  const handleApply = async () => {
    if (!user) {
      toast.error('Please sign in to apply')
      navigate('/login')
      return
    }

    setApplying(true)
    try {
      await applicationAPI.apply({ jobId: Number(id), coverLetter })
      setApplied(true)
      setShowCL(false)
      toast.success('Application submitted successfully!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application failed')
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="loading-page">
        <div className="spinner" />
        <span style={{ color: 'var(--gray)' }}>Loading job details...</span>
      </div>
    )
  }

  if (!job) return null

  return (
    <div>
      <div className="job-detail-hero">
        <div className="job-detail-content">
          <button onClick={() => navigate(-1)} className="btn btn-outline btn-sm mb-24" style={{ display: 'flex', gap: 6 }}>
            <ArrowLeft size={14} /> Back to Jobs
          </button>

          <div className="flex gap-16" style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 280 }}>
              <span className="badge badge-yellow mb-16">{job.category}</span>
              <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.8rem)', marginBottom: 8 }}>{job.title}</h1>
              <div className="flex gap-16" style={{ alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
                <div className="flex gap-8" style={{ alignItems: 'center' }}>
                  <Building size={16} style={{ color: 'var(--yellow)' }} />
                  <span style={{ fontWeight: 700, color: 'var(--yellow)' }}>
                    {job.companyName || job.employerName}
                  </span>
                </div>
                {job.location && (
                  <div className="flex gap-8" style={{ alignItems: 'center', color: 'var(--gray)', fontSize: '0.9rem' }}>
                    <MapPin size={14} /> {job.location}
                  </div>
                )}
                {job.experience && (
                  <div className="flex gap-8" style={{ alignItems: 'center', color: 'var(--gray)', fontSize: '0.9rem' }}>
                    <Clock size={14} /> {job.experience}
                  </div>
                )}
              </div>

              {job.salary && (
                <div style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 800, color: 'var(--green)' }}>
                  Rs {job.salary}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center', fontSize: '0.85rem', color: 'var(--gray)' }}>
              <Users size={14} />
              <span><strong style={{ color: 'var(--white)' }}>{job.applicationCount}</strong> applicants</span>
              
              <button 
                className="btn btn-outline btn-sm" 
                style={{ marginLeft: 16, display: 'flex', gap: 6 }}
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Job link copied to clipboard!');
                }}
              >
                Copy Link
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="job-detail-grid">
        <div>
          <div className="card" style={{ marginBottom: 24 }}>
            <h3 style={{ marginBottom: 16, color: 'var(--yellow)' }}>Job Description</h3>
            <div className="job-detail-desc" dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br/>') }} />
          </div>

          {job.skills && (
            <div className="card">
              <h3 style={{ marginBottom: 16, color: 'var(--yellow)' }}>Required Skills</h3>
              <div className="tags">
                {job.skills.split(',').map((skill, index) => <span key={index} className="tag">{skill.trim()}</span>)}
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="job-apply-card">
            <h3 style={{ marginBottom: 20 }}>Apply for this Role</h3>

            {applied ? (
              <div className="success-panel">
                <div style={{ fontWeight: 700, color: 'var(--green)' }}>Application Submitted</div>
                <p style={{ fontSize: '0.85rem', color: 'var(--gray)', marginTop: 8 }}>
                  Track your status in the dashboard.
                </p>
              </div>
            ) : (
              <>
                {canApply && (
                  <div>
                    <button className="btn btn-outline w-full mb-12" onClick={() => setShowCL(!showCL)} style={{ justifyContent: 'center' }}>
                      {showCL ? 'Hide Cover Letter' : 'Add Cover Letter (Optional)'}
                    </button>

                    {showCL && (
                      <div className="form-group">
                        <label>Cover Letter</label>
                        <textarea
                          className="form-control"
                          rows={5}
                          placeholder="Tell the employer why you are the best fit..."
                          value={coverLetter}
                          onChange={e => setCoverLetter(e.target.value)}
                        />
                      </div>
                    )}

                    <button className="btn btn-primary w-full" onClick={handleApply} disabled={applying} style={{ justifyContent: 'center' }}>
                      {applying
                        ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
                        : <><Send size={16} /> Apply Now</>}
                    </button>
                  </div>
                )}

                {!user && (
                  <div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--gray)', marginBottom: 16 }}>
                      Sign in as a student to apply
                    </p>
                    <button onClick={() => navigate('/login')} className="btn btn-primary w-full" style={{ justifyContent: 'center' }}>
                      Sign In to Apply
                    </button>
                  </div>
                )}

                {user && !canApply && (
                  <div style={{ color: 'var(--gray)', fontSize: '0.9rem', textAlign: 'center', padding: '16px 0' }}>
                    Only students can apply for jobs.
                  </div>
                )}
              </>
            )}

            <div className="divider" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { label: 'Posted by', value: job.companyName || job.employerName },
                { label: 'Category', value: job.category },
                { label: 'Experience', value: job.experience || 'Not specified' },
                { label: 'Location', value: job.location || 'Remote / Not specified' },
              ].map(({ label, value }) => (
                <div key={label} className="flex-between" style={{ fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--gray)', fontWeight: 600 }}>{label}</span>
                  <span style={{ color: 'var(--white)', fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
