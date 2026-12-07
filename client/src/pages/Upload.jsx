import { useState } from 'react'
import { Link } from 'react-router-dom'
import { authHeader, logout } from '../auth'
import { card, inputClass, departments, resourceTypes } from '../helpers'
import { Icon, Field, Alert } from '../components/ui'

const emptyForm = {
  title: '',
  description: '',
  course: '',
  department: '',
  semester: '',
  batch: '',
  resourceType: '',
}

function Upload() {
  const [formData, setFormData] = useState(emptyForm)
  const [file, setFile] = useState(null)
  const [fileKey, setFileKey] = useState(0)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!file) {
      setError('Please choose a file to upload.')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('The file is larger than 10 MB.')
      return
    }

    const body = new FormData()
    Object.entries(formData).forEach(([key, value]) => body.append(key, value))
    body.append('file', file)

    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:5000/api/resources', {
        method: 'POST',
        headers: authHeader(),
        body,
      })

      if (response.status === 401) {
        logout()
        window.location.href = '/login'
        return
      }

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Upload failed.')
      } else {
        setSuccess(data.message)
        setFormData(emptyForm)
        setFile(null)
        setFileKey(fileKey + 1)
      }
    } catch {
      setError('Cannot reach the server. Is it running?')
    }

    setSubmitting(false)
  }

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">Upload a resource</h1>
        <p className="text-slate-600 mt-1">Share notes, slides or past questions. An admin approves each file before it goes live.</p>
      </header>

      <form onSubmit={handleSubmit} className={'rise mt-6 p-6 md:p-8 max-w-3xl ' + card} style={{ animationDelay: '80ms' }}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <Field label="Title">
              <input name="title" value={formData.title} onChange={handleChange} required maxLength="150" placeholder="e.g. TOC final question 2025" className={inputClass} />
            </Field>
          </div>

          <Field label="Course">
            <input name="course" value={formData.course} onChange={handleChange} required maxLength="100" placeholder="e.g. TOC" className={inputClass} />
          </Field>

          <Field label="Type">
            <select name="resourceType" value={formData.resourceType} onChange={handleChange} required className={inputClass}>
              <option value="">Select type</option>
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Department">
            <select name="department" value={formData.department} onChange={handleChange} required className={inputClass}>
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Semester">
              <input name="semester" type="number" min="1" max="12" value={formData.semester} onChange={handleChange} required placeholder="6" className={inputClass} />
            </Field>
            <Field label="Batch">
              <input name="batch" value={formData.batch} onChange={handleChange} required maxLength="10" placeholder="58" className={inputClass} />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Description (optional)">
              <textarea name="description" value={formData.description} onChange={handleChange} maxLength="500" rows="3" placeholder="What does this file cover?" className={inputClass}></textarea>
            </Field>
          </div>

          <div className="sm:col-span-2">
            <span className="block text-xs font-semibold text-slate-600 mb-1.5">File (PDF, image or document, up to 10 MB)</span>
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-brand-200 hover:border-brand-500 hover:bg-brand-50 rounded-2xl px-4 py-8 text-center cursor-pointer transition-colors">
              <span className="w-12 h-12 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
                <Icon name="upload" className="w-6 h-6" />
              </span>
              <span className="text-sm font-semibold text-ink">{file ? file.name : 'Click to choose a file'}</span>
              {file && <span className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</span>}
              <input
                key={fileKey}
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png"
                onChange={(event) => setFile(event.target.files[0] || null)}
                className="sr-only"
              />
            </label>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {error && <Alert>{error}</Alert>}
          {success && (
            <Alert kind="success">
              {success}{' '}
              <Link to="/resources" className="underline font-semibold">
                View resources
              </Link>
            </Alert>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="mt-5 flex items-center justify-center gap-2 bg-brand-900 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold rounded-xl px-6 py-3 transition-colors"
        >
          <Icon name="upload" className="w-4 h-4" />
          {submitting ? 'Uploading...' : 'Upload'}
        </button>
      </form>
    </>
  )
}

export default Upload