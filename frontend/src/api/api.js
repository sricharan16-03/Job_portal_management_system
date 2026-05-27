import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Auth interceptor
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jp_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('jp_token')
      localStorage.removeItem('jp_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// --- AUTH ---
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  googleAuth: (data) => api.post('/auth/google', data),
}

// --- JOBS ---
export const jobAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
  getMyJobs: () => api.get('/jobs/my'),
  getMyAnalytics: () => api.get('/jobs/my/analytics'),
}

// --- APPLICATIONS ---
export const applicationAPI = {
  apply: (data) => api.post('/applications', data),
  getMyApplications: () => api.get('/applications/my'),
  getByJob: (jobId) => api.get(`/applications/job/${jobId}`),
  updateStatus: (id, status) => api.put(`/applications/${id}/status`, { status }),
  getAll: () => api.get('/applications/all'),
}

// --- USER ---
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadResume: (file) => {
    const fd = new FormData()
    fd.append('file', file)
    return api.post('/users/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' }})
  },
  getAllUsers: () => api.get('/users/all'),
  getStats: () => api.get('/users/stats'),
  getPublicStats: () => api.get('/users/public-stats'),
  sendOtp: () => api.post('/users/send-otp'),
  verifyOtp: (otp) => api.post('/users/verify-otp', { otp })
}

export default api
