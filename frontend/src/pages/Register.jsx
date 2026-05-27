import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { UserPlus } from 'lucide-react'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('STUDENT')
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '', location: '',
    companyName: '', companyWebsite: '',
  })

  const handleChange = e => setForm(current => ({ ...current, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    try {
      const res = await authAPI.register({ ...form, role })
      login(res.data)
      toast.success(`Account created! Welcome, ${res.data.name}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div style={{ marginBottom: 28 }}>
          <div className="section-eyebrow" style={{ marginBottom: 8 }}>Join Us</div>
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-sub">Start your job portal journey today</p>
        </div>

        <div className="role-toggle">
          <button type="button" className={`role-toggle-btn ${role === 'STUDENT' ? 'active' : ''}`} onClick={() => setRole('STUDENT')}>
            Student / Job Seeker
          </button>
          <button type="button" className={`role-toggle-btn ${role === 'EMPLOYER' ? 'active' : ''}`} onClick={() => setRole('EMPLOYER')}>
            Employer / Recruiter
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input id="name" name="name" type="text" className="form-control" placeholder="John Doe" value={form.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input id="email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password * (min 6 chars)</label>
            <input id="password" name="password" type="password" className="form-control" placeholder="Create a password" value={form.password} onChange={handleChange} required />
          </div>

          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" type="tel" className="form-control" placeholder="+91 9876543210" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label htmlFor="location">Location</label>
              <input id="location" name="location" type="text" className="form-control" placeholder="Bengaluru, India" value={form.location} onChange={handleChange} />
            </div>
          </div>

          {role === 'EMPLOYER' && (
            <div className="grid-2" style={{ gap: 16 }}>
              <div className="form-group">
                <label htmlFor="companyName">Company Name *</label>
                <input id="companyName" name="companyName" type="text" className="form-control" placeholder="Acme Corp" value={form.companyName} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label htmlFor="companyWebsite">Company Website</label>
                <input id="companyWebsite" name="companyWebsite" type="url" className="form-control" placeholder="https://acme.com" value={form.companyWebsite} onChange={handleChange} />
              </div>
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full mt-8" disabled={loading} style={{ justifyContent: 'center' }}>
            {loading
              ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
              : <><UserPlus size={16} /> Create Account</>}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
