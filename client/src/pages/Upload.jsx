import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getStudent, authHeader } from '../auth'

const departments = ['CSE', 'EEE', 'BBA', 'English', 'Civil Engineering', 'Law']
const resourceTypes = ['Notes', 'Slides', 'Question', 'Other']

function Upload() {
  const student = getStudent()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    course: '',
    department: '',
    semester: '',
    batch: '',
    resourceType: '',
  })
  const [file, setFile] = useState(null)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  if (!student) {
    return <Navigate to="/login" />
  }

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')

    const body = new FormData()
    body.append('file', file)
    Object.keys(formData).forEach((key) => body.append(key, formData[key]))

    try {
      const response = await fetch('http://localhost:5000/api/resources', {
        method: 'POST',
        headers: authHeader(),
        body,
      })
      const data = await response.json()

      setIsError(!response.ok)
      setMessage(data.message)

      if (response.ok) {
        setFormData({ title: '', description: '', course: '', department: '', semester: '', batch: '', resourceType: '' })
        setFile(null)
        event.target.reset()
      }
    } catch (error) {
      setIsError(true)
      setMessage('Cannot reach the server. Is it running?')
    }
  }

  const inputStyle =
    'w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-400/20 transition'
  const labelStyle = 'block text-xs font-semibold text-slate-700 mb-1'

  return (
    <div className="min-h-screen bg-slate-100 font-sans p-6 lg:p-10">
      <div className="max-w-2xl mx-auto">
        <Link to="/dashboard" className="text-sm text-sphere-700 font-semibold hover:underline">
          ← Back to dashboard
        </Link>

        <form onSubmit={handleSubmit} className="mt-4 bg-white rounded-2xl shadow-xl shadow-sphere-900/10 p-6 lg:p-8">
          <h1 className="font-display text-2xl font-bold text-sphere-950">Upload a resource</h1>
          <p className="text-slate-500 text-sm mt-1 mb-5">Share notes, slides or past questions with other students</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className={labelStyle}>Title</label>
              <input name="title" placeholder="e.g. TOC Final Question" value={formData.title} onChange={handleChange} className={inputStyle} />
            </div>

            <div>
              <label className={labelStyle}>Course</label>
              <input name="course" placeholder="e.g. TOC" value={formData.course} onChange={handleChange} className={inputStyle} />
            </div>

            <div>
              <label className={labelStyle}>Batch</label>
              <input name="batch" placeholder="e.g. 58" value={formData.batch} onChange={handleChange} className={inputStyle} />
            </div>

            <div>
              <label className={labelStyle}>Department</label>
              <select name="department" value={formData.department} onChange={handleChange} className={inputStyle}>
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelStyle}>Semester</label>
              <input name="semester" type="number" min="1" max="12" placeholder="e.g. 6" value={formData.semester} onChange={handleChange} className={inputStyle} />
            </div>

            <div className="sm:col-span-2">
              <label className={labelStyle}>Type</label>
              <select name="resourceType" value={formData.resourceType} onChange={handleChange} className={inputStyle}>
                <option value="">Select type</option>
                {resourceTypes.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelStyle}>Description (optional)</label>
              <input name="description" placeholder="Short note about this file" value={formData.description} onChange={handleChange} className={inputStyle} />
            </div>

            <div className="sm:col-span-2">
              <label className={labelStyle}>File (max 10 MB)</label>
              <input type="file" onChange={(event) => setFile(event.target.files[0])} className={inputStyle} />
            </div>
          </div>

          {message && (
            <p className={'mt-4 text-sm font-medium rounded-xl px-4 py-3 ' + (isError ? 'bg-red-50 text-red-600' : 'bg-aqua-400/15 text-aqua-500')}>
              {message}
            </p>
          )}

          <button
            type="submit"
            className="w-full mt-5 bg-gradient-to-r from-sphere-700 to-sphere-900 hover:from-sphere-900 hover:to-sphere-950 text-white font-semibold rounded-xl py-2.5 shadow-lg shadow-sphere-700/30 transition"
          >
            Upload
          </button>
        </form>
      </div>
    </div>
  )
}

export default Upload