import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../api/api'
import { useAuth } from '../context/AuthContext'
import { auth, googleProvider, missingFirebaseEnv } from '../firebase'
import { signInWithPopup } from 'firebase/auth'
import toast from 'react-hot-toast'
import { Eye, EyeOff, LogIn } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleChange = e => setForm(current => ({ ...current, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      login(res.data)
      toast.success(`Welcome back, ${res.data.name}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) {
      toast.error(
        `Firebase not configured. Add ${missingFirebaseEnv.join(', ')} to frontend/.env.`
      )
      return
    }
    setGoogleLoading(true)
    try {
      const result = await signInWithPopup(auth, googleProvider)
      const user = result.user

      const res = await authAPI.googleAuth({
        idToken: await user.getIdToken(),
        name: user.displayName || user.email.split('@')[0],
        email: user.email,
        googleUid: user.uid,
      })

      login(res.data)
      toast.success(`Welcome, ${res.data.name}!`)
      navigate('/dashboard')
    } catch (err) {
      if (err.code === 'auth/popup-closed-by-user') {
        toast.error('Sign-in cancelled')
      } else if (err.code === 'auth/api-key-not-valid.-please-pass-a-valid-api-key.') {
        toast.error('Firebase API key is invalid. Check frontend/.env.')
      } else {
        toast.error(err.response?.data?.message || 'Google sign-in failed')
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div style={{ marginBottom: 32 }}>
          <div className="section-eyebrow" style={{ marginBottom: 8 }}>Welcome Back</div>
          <h2 className="auth-title">Sign In</h2>
          <p className="auth-sub">Access your job portal dashboard</p>
        </div>

        {/* Google Sign-In Button */}
        <button
          type="button"
          className="google-signin-btn"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
        >
          {googleLoading ? (
            <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
          )}
          Sign in with Google
          <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', marginLeft: 'auto' }}>Candidates only</span>
        </button>

        <div className="auth-divider">
          <span>or sign in with email</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input id="email" name="email" type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                className="form-control"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                required
                style={{ paddingRight: 48 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(current => !current)}
                style={{
                  position: 'absolute',
                  right: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--gray)',
                  display: 'flex',
                  alignItems: 'center',
                  zIndex: 2,
                }}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full mt-8" disabled={loading} style={{ justifyContent: 'center' }}>
            {loading ? <span className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> : <><LogIn size={16} /> Sign In</>}
          </button>
        </form>

        <div className="auth-switch">
          Do not have an account? <Link to="/register">Create one free</Link>
        </div>

        <div className="divider" style={{ marginTop: 24 }} />
        <div style={{ fontSize: '0.75rem', color: 'var(--gray)', textAlign: 'center', fontFamily: 'var(--mono)', lineHeight: 1.8 }}>
          Student: <span style={{ color: 'var(--neon-cyan)' }}>priya@student.com</span><br/>
          Employer: <span style={{ color: 'var(--neon-cyan)' }}>hr@techcorp.com</span><br/>
          Admin: <span style={{ color: 'var(--neon-cyan)' }}>admin@jobportal.com</span><br/>
          <span style={{ color: 'var(--ink-muted)' }}>(use your registered password)</span>
        </div>
      </div>
    </div>
  )
}
