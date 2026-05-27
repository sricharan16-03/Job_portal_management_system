import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { jobAPI } from '../api/api'
import JobCard from '../components/JobCard'
import { Search, SlidersHorizontal, X } from 'lucide-react'

const CATEGORIES = ['Technology', 'Finance', 'Marketing', 'Design', 'Engineering', 'Sales', 'HR', 'Operations', 'Healthcare', 'Education']
const EXPERIENCES = ['Fresher', '1-2 years', '2-5 years', '5-10 years', '10+ years']

async function loadJobs(kw, currentFilters, setJobs, setLoading) {
  setLoading(true)
  try {
    const params = { keyword: kw || undefined, ...Object.fromEntries(Object.entries(currentFilters).filter(([, value]) => value)) }
    const res = await jobAPI.getAll(params)
    setJobs(res.data)
  } catch {
    setJobs([])
  } finally {
    setLoading(false)
  }
}

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    location: searchParams.get('location') || '',
    experience: searchParams.get('experience') || '',
  })

  useEffect(() => {
    const initialKeyword = searchParams.get('keyword') || ''
    const initialFilters = {
      category: searchParams.get('category') || '',
      location: searchParams.get('location') || '',
      experience: searchParams.get('experience') || '',
    }

    setKeyword(initialKeyword)
    setFilters(initialFilters)
    loadJobs(initialKeyword, initialFilters, setJobs, setLoading)
  }, [searchParams])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = { keyword, ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)) }
    setSearchParams(params)
  }

  const handleFilterChange = (key, value) => {
    const nextFilters = { ...filters, [key]: value }
    setFilters(nextFilters)
    const params = { keyword, ...Object.fromEntries(Object.entries(nextFilters).filter(([, item]) => item)) }
    setSearchParams(params)
  }

  const clearFilters = () => {
    setKeyword('')
    setFilters({ category: '', location: '', experience: '' })
    setSearchParams({})
  }

  const hasFilters = keyword || filters.category || filters.location || filters.experience

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="section-eyebrow" style={{ marginBottom: 8 }}>Opportunities</div>
          <h1 style={{ marginBottom: 24 }}>Browse <em style={{ color: 'var(--yellow)', fontStyle: 'normal' }}>Jobs</em></h1>

          <form onSubmit={handleSearch}>
            <div className="search-bar" style={{ maxWidth: 640 }}>
              <input
                placeholder="Search job title, skills, keywords..."
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
              />
              <button type="submit"><Search size={16} /></button>
            </div>
          </form>
        </div>
      </div>

      <div className="container section">
        <div className="filters-bar">
          <div className="flex gap-8" style={{ alignItems: 'center', marginRight: 8 }}>
            <SlidersHorizontal size={16} style={{ color: 'var(--yellow)' }} />
            <span className="filters-label">Filters</span>
          </div>

          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 160 }}>
            <label>Category</label>
            <select className="form-control" value={filters.category} onChange={e => handleFilterChange('category', e.target.value)}>
              <option value="">All Categories</option>
              {CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 160 }}>
            <label>Location</label>
            <input
              type="text"
              className="form-control"
              placeholder="Any location"
              value={filters.location}
              onChange={e => handleFilterChange('location', e.target.value)}
            />
          </div>

          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 160 }}>
            <label>Experience</label>
            <select className="form-control" value={filters.experience} onChange={e => handleFilterChange('experience', e.target.value)}>
              <option value="">Any Level</option>
              {EXPERIENCES.map(experience => <option key={experience} value={experience}>{experience}</option>)}
            </select>
          </div>

          {hasFilters && (
            <button onClick={clearFilters} className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-end', display: 'flex', gap: 6 }}>
              <X size={14} /> Clear
            </button>
          )}
        </div>

        <div className="flex-between mb-24">
          <div style={{ color: 'var(--gray)', fontSize: '0.9rem' }}>
            {loading ? 'Searching...' : (
              <><span style={{ color: 'var(--yellow)', fontWeight: 700, fontFamily: 'var(--mono)' }}>{jobs.length}</span> jobs found</>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid-3">
            {[...Array(6)].map((_, index) => (
              <div key={index} className="card skeleton" style={{ height: 220 }} />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">?</div>
            <div className="empty-title">No jobs found</div>
            <p className="empty-sub">Try adjusting your search or filters</p>
            <button onClick={clearFilters} className="btn btn-primary">Clear Filters</button>
          </div>
        ) : (
          <div className="grid-3">
            {jobs.map(job => <JobCard key={job.id} job={job} />)}
          </div>
        )}
      </div>
    </div>
  )
}
