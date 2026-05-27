import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const savedToken = localStorage.getItem('jp_token')
    const savedUser = localStorage.getItem('jp_user')
    if (savedToken && savedUser) {
      setToken(savedToken)
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const login = (authData) => {
    setToken(authData.token)
    const userData = {
      id: authData.id,
      name: authData.name,
      email: authData.email,
      role: authData.role,
    }
    setUser(userData)
    localStorage.setItem('jp_token', authData.token)
    localStorage.setItem('jp_user', JSON.stringify(userData))
  }

  const logout = () => {
    setToken(null)
    setUser(null)
    localStorage.removeItem('jp_token')
    localStorage.removeItem('jp_user')
  }

  const isStudent = () => user?.role === 'STUDENT'
  const isEmployer = () => user?.role === 'EMPLOYER'
  const isAdmin = () => user?.role === 'ADMIN'

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, isStudent, isEmployer, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
