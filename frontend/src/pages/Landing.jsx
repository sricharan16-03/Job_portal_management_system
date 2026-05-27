import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { jobAPI, userAPI } from '../api/api'
import JobCard from '../components/JobCard'
import { ArrowRight, Zap, Search, MapPin, Bot, Shield, Activity } from 'lucide-react'

export default function Landing() {
  const [jobs, setJobs] = useState([])
  const [publicStats, setPublicStats] = useState(null)
  const [keyword, setKeyword] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      jobAPI.getAll({}),
      userAPI.getPublicStats(),
    ])
      .then(([jobsRes, statsRes]) => {
        setJobs(jobsRes.data.slice(0, 6))
        setPublicStats(statsRes.data)
      })
      .catch(() => {})
  }, [])

  const spotlightCategories = [...new Set(jobs.map(job => job.category).filter(Boolean))].slice(0, 10)
  const heroStats = [
    { value: publicStats?.activeJobs ?? 0, label: 'Active Jobs' },
    { value: publicStats?.totalEmployers ?? 0, label: 'Hiring Teams' },
    { value: publicStats?.totalApplications ?? 0, label: 'Applications' },
    { value: publicStats?.shortlisted ?? 0, label: 'Shortlisted' },
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    navigate(`/jobs?keyword=${encodeURIComponent(keyword)}`)
  }

  return (
    <div>
      <section className="hero">
        <div className="hero-content container">
          <div className="hero-eyebrow">
            <Zap size={12} /> Job Portal Management System
          </div>
          <h1>
            Find Your<br />
            <em>Dream Career</em><br />
            Today
          </h1>
          <p className="hero-sub">
            Connect with top employers, apply for exciting roles, and track your journey in one focused platform.
          </p>

          <form className="hero-actions" onSubmit={handleSearch}>
            <div className="search-bar" style={{ flex: 1, maxWidth: 520 }}>
              <input
                placeholder="Search jobs, roles, skills..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
              />
              <button type="submit"><Search size={16} /></button>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-lg">
              Browse All Jobs <ArrowRight size={16} />
            </Link>
          </form>

          <div className="hero-stats">
            {heroStats.map(stat => (
              <div key={stat.label} className="hero-stat">
                <div className="hero-stat-num">{stat.value}</div>
                <div className="hero-stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {spotlightCategories.length > 0 && (
        <div className="marquee-wrapper">
          <div className="marquee-track">
            {[...spotlightCategories, ...spotlightCategories].map((name, index) => (
              <div key={`${name}-${index}`} className="marquee-item">
                <div className="marquee-dot" />
                {name}
              </div>
            ))}
          </div>
        </div>
      )}

      <section className="section">
        <div className="container">
          <div className="section-header text-center">
            <div className="section-eyebrow">Why JobPortal</div>
            <h2>Built for the <em style={{ color: 'var(--yellow)', fontStyle: 'normal' }}>Modern Job Market</em></h2>
          </div>
          <div className="grid-3">
            {[
              { icon: '01', title: 'Smart Job Matching', desc: 'Filter by category, location, experience, and skills to find exactly what you need.' },
              { icon: '📍', title: 'Jobs Near Me', desc: 'GPS-powered job discovery. Find opportunities within your preferred radius.' },
              { icon: '🤖', title: 'Interview Prep Bot', desc: 'Practice mock interviews with AI feedback across 5 categories.' },
              { icon: '🔐', title: 'Google Sign-In', desc: 'One-click sign-in with Google for verified, trusted candidate profiles.' },
              { icon: '📊', title: 'Real-Time Tracking', desc: 'Live application tracker with timeline, status updates, and analytics.' },
              { icon: '💬', title: 'AI Chatbot & Messaging', desc: 'Get instant help from our AI assistant and message employers directly.' },
            ].map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <div className="feature-title">{feature.title}</div>
                <p className="feature-desc">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {jobs.length > 0 && (
        <section className="section" style={{ background: 'var(--bg-2)', borderTop: '3px solid var(--line-soft)' }}>
          <div className="container">
            <div className="flex-between mb-32">
              <div>
                <div className="section-eyebrow">Latest Opportunities</div>
                <h2>Hot <em style={{ color: 'var(--yellow)', fontStyle: 'normal' }}>Jobs</em> Right Now</h2>
              </div>
              <Link to="/jobs" className="btn btn-outline">
                See All <ArrowRight size={14} />
              </Link>
            </div>
            <div className="grid-3">
              {jobs.map(job => <JobCard key={job.id} job={job} />)}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container text-center">
          <div className="cta-panel">
            <h2 style={{ color: 'var(--ink)', marginBottom: 16 }}>Ready to Launch Your Career?</h2>
            <p style={{ color: 'var(--ink-muted)', marginBottom: 32, fontSize: '1.1rem' }}>
              Build your profile, discover live openings, and move faster with a single application workflow.
            </p>
            <div className="flex gap-16" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-outline cta-outline">
                Create Free Account
              </Link>
              <Link to="/jobs" className="btn cta-dark">
                Browse Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
