import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, MapPin, Bot } from 'lucide-react'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          Job<span>Portal</span>
        </Link>

        <div className="navbar-links">
          {user?.role !== 'EMPLOYER' && (
            <>
              <NavLink to="/jobs" className={({ isActive }) => isActive ? 'active' : ''}>
                Browse Jobs
              </NavLink>
              <NavLink to="/jobs-near-me" className={({ isActive }) => isActive ? 'active' : ''}>
                <MapPin size={14} style={{ marginRight: 4 }} /> Near Me
              </NavLink>
            </>
          )}
          {user && (
            <>
              {user.role === 'STUDENT' && (
                <NavLink to="/interview-prep" className={({ isActive }) => isActive ? 'active' : ''}>
                  <Bot size={14} style={{ marginRight: 4 }} /> Interview Prep
                </NavLink>
              )}
              {user.role === 'EMPLOYER' && (
                <NavLink to="/question-generator" className={({ isActive }) => isActive ? 'active' : ''}>
                  <Bot size={14} style={{ marginRight: 4 }} /> AI Question Generator
                </NavLink>
              )}
              <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink>
            </>
          )}
          {!user && (
            <>
              <NavLink to="/login" className={({ isActive }) => isActive ? 'active' : ''}>Login</NavLink>
              <NavLink to="/register" className={({ isActive }) => isActive ? 'active' : ''}>Register</NavLink>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          ) : (
            <div className="flex gap-12 align-center" style={{ alignItems: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--ink)' }}>{user.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--blue-strong)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
                  {user.role}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-outline btn-sm"
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
