import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatbotWidget from './components/ChatbotWidget'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Jobs from './pages/Jobs'
import JobDetail from './pages/JobDetail'
import StudentDashboard from './pages/dashboard/StudentDashboard'
import EmployerDashboard from './pages/dashboard/EmployerDashboard'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import InterviewBot from './pages/features/InterviewBot'
import JobsNearMe from './pages/features/JobsNearMe'
import QuestionGenerator from './pages/QuestionGenerator'

function DashboardRouter() {
  const { user, loading } = useAuth()

  if (loading) return <div className="loading-page"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />

  if (user.role === 'STUDENT') return <StudentDashboard />
  if (user.role === 'EMPLOYER') return <EmployerDashboard />
  if (user.role === 'ADMIN') return <AdminDashboard />

  return <Navigate to="/" replace />
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-page"><div className="spinner" /></div>
  if (!user) return <Navigate to="/login" replace />
  return children
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading-page"><div className="spinner" /></div>
  if (user) return <Navigate to="/dashboard" replace />
  return children
}

function ScrollProgress() {
  const [scroll, setScroll] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight
      const scrollValue = `${(totalScroll / windowHeight) * 100}%`
      setScroll(scrollValue)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      height: '6px',
      background: 'var(--yellow)',
      width: scroll,
      zIndex: 9999,
      transition: 'width 0.1s ease-out',
      borderBottom: scroll !== '0%' ? '2px solid var(--line-strong)' : 'none'
    }} />
  )
}

function AppLayout() {
  return (
    <AuthProvider>
      <div className="app-shell">
        <div className="app-background" aria-hidden="true">
          <div className="bg-orb orb-1" />
          <div className="bg-orb orb-2" />
          <div className="bg-orb orb-3" />
          <div className="bg-grid" />
        </div>
        <div className="page-content">
          <ScrollProgress />
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/jobs" element={<Jobs />} />
              <Route path="/jobs/:id" element={<JobDetail />} />
              <Route path="/jobs-near-me" element={<JobsNearMe />} />
              <Route path="/interview-prep" element={<ProtectedRoute><InterviewBot /></ProtectedRoute>} />
              <Route path="/question-generator" element={<ProtectedRoute><QuestionGenerator /></ProtectedRoute>} />
              <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
              <Route path="/dashboard" element={<DashboardRouter />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
        <ChatbotWidget />
      </div>
    </AuthProvider>
  )
}

export default AppLayout
