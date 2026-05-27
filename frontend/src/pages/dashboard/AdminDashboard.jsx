import { useState, useEffect } from 'react'
import { userAPI, applicationAPI } from '../../api/api'
import { useAuth } from '../../context/AuthContext'
import { Users, FileText, TrendingUp } from 'lucide-react'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [users, setUsers] = useState([])
  const [apps, setApps] = useState([])
  const [tab, setTab] = useState('overview')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      userAPI.getStats(),
      userAPI.getAllUsers(),
      applicationAPI.getAll(),
    ]).then(([statsRes, usersRes, appsRes]) => {
      setStats(statsRes.data)
      setUsers(usersRes.data)
      setApps(appsRes.data)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-page"><div className="spinner" /></div>

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-section">
          <div className="sidebar-avatar" style={{ background: 'var(--purple)', borderColor: 'var(--purple)' }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="sidebar-name">{user?.name}</div>
          <div className="sidebar-role" style={{ color: 'var(--purple)' }}>ADMIN</div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-title">Admin Panel</div>
          <div className="sidebar-nav">
            {[
              { key: 'overview', icon: <TrendingUp size={16} />, label: 'Overview' },
              { key: 'users', icon: <Users size={16} />, label: 'All Users' },
              { key: 'applications', icon: <FileText size={16} />, label: 'All Applications' },
            ].map(item => (
              <button
                key={item.key}
                className={`sidebar-link ${tab === item.key ? 'active' : ''}`}
                onClick={() => setTab(item.key)}
                style={{ background: 'none', border: '2px solid transparent', cursor: 'pointer', textAlign: 'left', width: '100%' }}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <main className="dash-main">
        {tab === 'overview' && stats && (
          <div>
            <div className="dash-header">
              <h2>Admin Overview</h2>
              <p>Platform-wide statistics and analytics</p>
            </div>

            <div className="grid-3 mb-32">
              {[
                { label: 'Total Students', value: stats.totalStudents, color: 'var(--blue)' },
                { label: 'Total Employers', value: stats.totalEmployers, color: 'var(--pink)' },
                { label: 'Active Jobs', value: stats.totalJobs, color: 'var(--yellow)' },
                { label: 'Total Applications', value: stats.totalApplications, color: 'var(--purple)' },
                { label: 'Shortlisted', value: stats.shortlisted, color: 'var(--green)' },
                { label: 'Rejected', value: stats.rejected, color: 'var(--pink)' },
              ].map(({ label, value, color }) => (
                <div key={label} className="stat-card" style={{ borderColor: color }}>
                  <div className="stat-card-num" style={{ color }}>{value}</div>
                  <div className="stat-card-label">{label}</div>
                </div>
              ))}
            </div>

            <div className="card" style={{ borderColor: 'var(--purple)' }}>
              <h3 style={{ marginBottom: 16, color: 'var(--purple)' }}>System Info</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontFamily: 'var(--mono)', fontSize: '0.85rem' }}>
                {[
                  ['Backend', 'Spring Boot 3.2 + MySQL'],
                  ['Frontend', 'React 18 + Vite'],
                  ['Auth', 'JWT + BCrypt'],
                  ['ORM', 'Hibernate / JPA'],
                  ['API', 'REST over HTTP/JSON'],
                ].map(([key, value]) => (
                  <div key={key} className="flex-between" style={{ borderBottom: '1px solid var(--line-soft)', paddingBottom: 8 }}>
                    <span style={{ color: 'var(--gray)' }}>{key}</span>
                    <span style={{ color: 'var(--green)' }}>{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div>
            <div className="dash-header">
              <h2>All Users <span style={{ fontSize: '1rem', color: 'var(--gray)', fontFamily: 'var(--mono)' }}>({users.length})</span></h2>
              <p>All registered users on the platform</p>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Location</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(currentUser => (
                    <tr key={currentUser.id}>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>{currentUser.id}</td>
                      <td style={{ fontWeight: 600, color: 'var(--white)' }}>{currentUser.name}</td>
                      <td style={{ fontSize: '0.85rem' }}>{currentUser.email}</td>
                      <td>
                        <span className={`badge ${
                          currentUser.role === 'ADMIN' ? 'badge-pink' :
                          currentUser.role === 'EMPLOYER' ? 'badge-yellow' : 'badge-blue'
                        }`}>{currentUser.role}</span>
                      </td>
                      <td style={{ color: 'var(--gray)', fontSize: '0.85rem' }}>{currentUser.location || '-'}</td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--gray)' }}>
                        {currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString('en-IN') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'applications' && (
          <div>
            <div className="dash-header">
              <h2>All Applications <span style={{ fontSize: '1rem', color: 'var(--gray)', fontFamily: 'var(--mono)' }}>({apps.length})</span></h2>
              <p>Platform-wide application records</p>
            </div>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Student</th>
                    <th>Job</th>
                    <th>Company</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map(application => (
                    <tr key={application.id}>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: '0.8rem' }}>{application.id}</td>
                      <td style={{ fontWeight: 600, color: 'var(--white)' }}>{application.studentName}</td>
                      <td style={{ fontSize: '0.85rem' }}>{application.jobTitle}</td>
                      <td style={{ fontSize: '0.85rem', color: 'var(--gray)' }}>{application.companyName || '-'}</td>
                      <td>
                        <span className={`badge ${
                          application.status === 'SHORTLISTED' ? 'badge-green' :
                          application.status === 'REJECTED' ? 'badge-pink' : 'badge-gray'
                        }`}>{application.status}</span>
                      </td>
                      <td style={{ fontFamily: 'var(--mono)', fontSize: '0.75rem', color: 'var(--gray)' }}>
                        {application.appliedAt ? new Date(application.appliedAt).toLocaleDateString('en-IN') : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
