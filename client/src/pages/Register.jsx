import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'

const departments = ['CSE', 'EEE', 'BBA', 'English', 'Civil Engineering', 'Law']

function Register() {
  const navigate = useNavigate()
  const [success, setSuccess] = useState(false)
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

  const studentIdPattern = /^\d{3}-\d{3}-\d{3}$/
  if (!studentIdPattern.test(formData.studentId)) {
    alert('Student ID must look like 241-115-058')
    return
  }

  if (!formData.universityId) {
    alert('Please select your university from the list')
    return
  }

  try {
    const response = await fetch('http://localhost:5000/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    })

    const data = await response.json()

    if (!response.ok) {
      alert(data.message)
      return
    }

    setSuccess(true)
    setTimeout(() => navigate('/login'), 1500)
  } catch (error) {
    alert('Cannot reach the server. Is it running?')
  }
}

  const inputStyle =
    'w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-aqua-500 focus:ring-4 focus:ring-aqua-400/20 transition'
  const labelStyle = 'block text-xs font-semibold text-slate-700 mb-1'

  return (
    <div className="min-h-screen flex flex-col lg:flex-row font-sans">
      {/* Left brand panel */}
      <div className="relative overflow-hidden lg:w-5/12 bg-gradient-to-br from-sphere-950 via-sphere-900 to-sphere-700 text-white px-8 py-8 lg:px-14 flex flex-col justify-center">
        <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-aqua-400/30 blur-3xl"></div>
        <div className="absolute -bottom-32 -right-20 w-96 h-96 rounded-full bg-sphere-700/60 blur-3xl"></div>

        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-aqua-300 to-aqua-500 shadow-lg shadow-aqua-400/40"></div>
            <span className="font-display text-3xl font-extrabold tracking-tight">
              Uni<span className="text-aqua-400">Sphere</span>
            </span>
          </div>
          <h1 className="font-display text-3xl lg:text-4xl font-bold mt-8 leading-tight">
            Join your campus <span className="text-aqua-400">community.</span>
          </h1>
          <p className="mt-4 text-sphere-100/80 text-lg max-w-sm">
            Create your student account in under a minute.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:w-7/12 flex items-center justify-center bg-slate-100 px-6 py-6">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-lg bg-white rounded-2xl shadow-xl shadow-sphere-900/10 p-6"
        >
          <h2 className="font-display text-2xl font-bold text-sphere-950">Create account</h2>
          <p className="text-slate-500 text-sm mt-1 mb-4">Select your university and fill in your details</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelStyle}>Full name</label>
              <input
                name="fullName"
                placeholder="Your full name"
                value={formData.fullName}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div className="sm:col-span-2 relative">
              <label className={labelStyle}>University</label>
              <input
                placeholder="Type to search your university"
                value={uniSearch}
                onChange={(event) => {
                  setUniSearch(event.target.value)
                  setFormData({ ...formData, universityId: '' })
                  setShowUniList(true)
                }}
                onFocus={() => setShowUniList(true)}
                onBlur={() => setTimeout(() => setShowUniList(false), 150)}
                className={inputStyle}
              />
              {showUniList && (
                <ul className="absolute z-10 w-full mt-1 max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-lg shadow-lg">
                  {matchingUniversities.length === 0 && (
                    <li className="px-3 py-2 text-sm text-slate-500">No university found</li>
                  )}
                  {matchingUniversities.map((uni) => (
                    <li
                      key={uni.id}
                      onMouseDown={() => {
                        setUniSearch(uni.name)
                        setFormData({ ...formData, universityId: uni.id })
                        setShowUniList(false)
                      }}
                      className="px-3 py-2 text-sm cursor-pointer hover:bg-sphere-100"
                    >
                      {uni.name} <span className="text-slate-400">({uni.shortName})</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className={labelStyle}>University email</label>
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Student ID</label>
              <input
                name="studentId"
                placeholder="e.g. 241-115-058"
                maxLength="11"
                value={formData.studentId}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Semester</label>
              <input
                name="semester"
                type="number"
                min="1"
                max="12"
                placeholder="e.g. 5"
                value={formData.semester}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>

            <div>
              <label className={labelStyle}>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="">Select department</option>
                {departments.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelStyle}>Password</label>
              <input
                name="password"
                type="password"
                placeholder="At least 6 characters"
                value={formData.password}
                onChange={handleChange}
                className={inputStyle}
              />
            </div>
          </div>

          {success && (
            <p className="mt-4 bg-aqua-400/15 text-aqua-500 font-semibold rounded-xl px-4 py-3 text-center">
              Account created! Redirecting to login...
            </p>
          )}

          <button
            type="submit"
            className="w-full mt-5 bg-gradient-to-r from-sphere-700 to-sphere-900 hover:from-sphere-900 hover:to-sphere-950 text-white font-semibold rounded-xl py-2.5 shadow-lg shadow-sphere-700/30 transition"
          >
            Create account
          </button>

          <p className="text-sm text-slate-500 mt-4 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-sphere-700 font-semibold hover:underline">
              Log in
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Register