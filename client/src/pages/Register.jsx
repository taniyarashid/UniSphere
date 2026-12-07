import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { inputClass, card, departments } from '../helpers'
import { Field, Alert, AuthPanel } from '../components/ui'

function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    studentId: '',
    department: '',
    semester: '',
    universityId: '',
  })
  const [universities, setUniversities] = useState([])
  const [uniSearch, setUniSearch] = useState('')
  const [showUniList, setShowUniList] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetch('http://localhost:5000/api/universities')
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data)) setUniversities(data)
      })
      .catch(() => setUniversities([]))
  }, [])

  // any university whose name or short name contains the typed text
  const matchingUniversities = universities.filter((uni) =>
    (uni.name + ' ' + uni.shortName).toLowerCase().includes(uniSearch.toLowerCase().trim())
  )

  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!formData.universityId) {
      setError('Please select your university from the list.')
      return
    }

    if (!/^\d{3}-\d{3}-\d{3}$/.test(formData.studentId)) {
      setError('Student ID must look like 241-115-058.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.message)
      } else {
        setSuccess(true)
        setTimeout(() => navigate('/login'), 1500)
        return
      }
    } catch {
      setError('Cannot reach the server. Is it running?')
    }

    setSubmitting(false)
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      <AuthPanel />

      <div className="lg:w-7/12 flex items-center justify-center px-6 py-10">
        <form onSubmit={handleSubmit} className={'rise w-full max-w-lg p-8 ' + card}>
          <h2 className="text-2xl font-extrabold text-ink">Create your account</h2>
          <p className="text-sm text-slate-600 mt-1">Select your university and fill in your details.</p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Field label="Full name">
                <input name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="Your full name" className={inputClass} />
              </Field>
            </div>

            <div className="sm:col-span-2 relative">
              <Field label="University">
                <input
                  value={uniSearch}
                  onChange={(event) => {
                    setUniSearch(event.target.value)
                    setFormData({ ...formData, universityId: '' })
                    setShowUniList(true)
                  }}
                  onFocus={() => setShowUniList(true)}
                  onBlur={() => setTimeout(() => setShowUniList(false), 150)}
                  placeholder="Type to search your university"
                  autoComplete="off"
                  className={inputClass}
                />
              </Field>
              {showUniList && (
                <ul className="absolute z-20 w-full mt-1 max-h-56 overflow-y-auto bg-white border border-line rounded-xl shadow-lg">
                  {matchingUniversities.length === 0 && (
                    <li className="px-4 py-2.5 text-sm text-slate-500">No university found</li>
                  )}
                  {matchingUniversities.map((uni) => (
                    <li
                      key={uni.id}
                      onMouseDown={() => {
                        setUniSearch(uni.name)
                        setFormData({ ...formData, universityId: uni.id })
                        setShowUniList(false)
                      }}
                      className="px-4 py-2.5 text-sm cursor-pointer hover:bg-brand-50"
                    >
                      {uni.name} <span className="text-slate-400">({uni.shortName})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="sm:col-span-2">
              <Field label="Email">
                <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="you@example.com" className={inputClass} />
              </Field>
            </div>

            <Field label="Student ID">
              <input name="studentId" value={formData.studentId} onChange={handleChange} required maxLength="11" placeholder="241-115-058" className={inputClass} />
            </Field>

            <Field label="Semester">
              <input name="semester" type="number" min="1" max="12" value={formData.semester} onChange={handleChange} required placeholder="5" className={inputClass} />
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

            <Field label="Password">
              <input name="password" type="password" value={formData.password} onChange={handleChange} required minLength="6" placeholder="At least 6 characters" className={inputClass} />
            </Field>
          </div>

          <div className="mt-5 space-y-3">
            {error && <Alert>{error}</Alert>}
            {success && <Alert kind="success">Account created. Taking you to the login page...</Alert>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-5 bg-brand-900 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold rounded-xl py-3 transition-colors"
          >
            {submitting ? 'Creating account...' : 'Create account'}
          </button>

          <p className="text-sm text-slate-600 mt-5 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-700 font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Register