import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getStudent, authHeader, logout } from '../auth'

const departments = ['CSE', 'EEE', 'BBA', 'English', 'Civil Engineering', 'Law']
const resourceTypes = ['Notes', 'Slides', 'Question', 'Other']

function Resources() {
  const student = getStudent()

  const [resources, setResources] = useState([])
  const [searchText, setSearchText] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  useEffect(() => {
        fetch('http://localhost:5000/api/resources', { headers: authHeader() })
      .then((response) => {
        if (response.status === 401) {
          logout()
          window.location.href = '/login'
        }
        return response.json()
      })
      .then((data) => {
        if (Array.isArray(data)) setResources(data)
      })
      .catch(() => setResources([]))
  }, [])

  if (!student) {
    return <Navigate to="/login" />
  }

  const words = searchText.toLowerCase().split(' ').filter((word) => word !== '')

  const results = resources.filter((item) => {
    if (departmentFilter && item.department !== departmentFilter) return false
    if (typeFilter && item.resourceType !== typeFilter) return false

    const details = (
      item.title + ' ' + item.course + ' ' + item.resourceType + ' batch ' + item.batch + ' ' + item.department + ' semester ' + item.semester
    ).toLowerCase()
    return words.every((word) => details.includes(word))
  })

  const inputStyle =
    'bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-400/20 transition'

  return (
    <div className="min-h-screen bg-slate-100 font-sans p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">
        <Link to="/dashboard" className="text-sm text-sphere-700 font-semibold hover:underline">
          ← Back to dashboard
        </Link>

        <div className="mt-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold text-sphere-950">Notes and resources</h1>
            <p className="text-slate-500 text-sm mt-1">Study material shared by students</p>
          </div>
          <Link
            to="/upload"
            className="bg-gradient-to-r from-sphere-700 to-sphere-900 text-white text-sm font-semibold rounded-xl px-5 py-2.5 shadow-lg shadow-sphere-700/30 whitespace-nowrap"
          >
            + Upload
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Try: toc final 58"
            className={inputStyle + ' sm:col-span-1'}
          />
          <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className={inputStyle}>
            <option value="">All departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} className={inputStyle}>
            <option value="">All types</option>
            {resourceTypes.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <p className="text-sm text-slate-500 mt-5 mb-3">{results.length} resource(s) found</p>

        {results.length === 0 && (
          <p className="text-slate-500">No resources match your search.</p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((item) => (
            <div key={item.id} className="bg-white border border-slate-200 rounded-2xl p-5 hover:shadow-lg hover:border-aqua-400 transition">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold bg-sphere-100 text-sphere-700 px-3 py-1 rounded-full">
                  {item.resourceType}
                </span>
                <span className="text-xs text-slate-500">Batch {item.batch}</span>
              </div>
              <p className="font-display font-bold text-sphere-950 mt-3">{item.title}</p>
              <p className="text-sm text-slate-500 mt-1">
                {item.department} · Semester {item.semester} · {item.course}
              </p>
              <p className="text-xs text-slate-400 mt-2">Uploaded by {item.uploadedBy}</p>
              <a
                href={'http://localhost:5000/api/resources/' + item.id + '/download'}
                className="inline-block mt-3 text-sm font-semibold text-white bg-sphere-700 hover:bg-sphere-900 px-4 py-2 rounded-lg transition"
              >
                Download
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Resources