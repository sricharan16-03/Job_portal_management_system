import { useNavigate } from 'react-router-dom'
import { MapPin, Clock, Users } from 'lucide-react'

export default function JobCard({ job }) {
  const navigate = useNavigate()

  const since = job.createdAt
    ? new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    : 'Recently'

  return (
    <div className="job-card" onClick={() => navigate(`/jobs/${job.id}`)}>
      <div className="job-card-header">
        <div>
          <div className="job-card-title">{job.title}</div>
          <div className="job-card-company">{job.companyName || job.employerName}</div>
        </div>
        <span className="badge badge-yellow">{job.category}</span>
      </div>

      <div className="job-card-meta">
        {job.location && (
          <span className="job-card-meta-item">
            <MapPin size={12} /> {job.location}
          </span>
        )}
        {job.experience && (
          <span className="job-card-meta-item">
            <Clock size={12} /> {job.experience}
          </span>
        )}
        {job.applicationCount > 0 && (
          <span className="job-card-meta-item">
            <Users size={12} /> {job.applicationCount} applicants
          </span>
        )}
      </div>

      {job.skills && (
        <div className="tags">
          {job.skills.split(',').slice(0, 4).map((skill, index) => (
            <span key={index} className="tag">{skill.trim()}</span>
          ))}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-salary">{job.salary ? `Rs ${job.salary}` : 'Competitive'}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--gray)', fontFamily: 'var(--mono)' }}>
          {since}
        </span>
      </div>
    </div>
  )
}
