
import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getStudent, authHeader } from '../auth'
import { Icon } from '../components/ui'

const API_URL = 'http://localhost:5000'

function SuperAdminDashboard() {
  const student = getStudent()

  const [universities, setUniversities] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [name, setName] = useState('')
  const [shortName, setShortName] = useState('')

  useEffect(() => {
    fetchUniversities()
  }, [])

  async function fetchUniversities() {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(
        `${API_URL}/api/super-admin/universities`,
        {
          headers: authHeader()
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load universities.')
      }

      setUniversities(data)
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleAddUniversity(event) {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const response = await fetch(
        `${API_URL}/api/super-admin/universities`,
        {
          method: 'POST',
          headers: {
            ...authHeader(),
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            shortName
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add university.')
      }

      setUniversities((previous) =>
        [...previous, data.university].sort((a, b) =>
          a.name.localeCompare(b.name)
        )
      )

      setName('')
      setShortName('')
      setSuccess(data.message)
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (student?.role !== 'super_admin') {
    return <Navigate to="/dashboard" replace />
  }

  const managementAreas = [
    {
      title: 'Manage University Admins',
      description: 'Create and assign administrators to universities.',
      icon: 'users',
    },
    {
      title: 'Platform Statistics',
      description: 'View platform-wide users, universities and resources.',
      icon: 'chart-no-axes-combined',
    },
  ]

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-brand-200 to-brand-100 p-8 md:p-10">
        <p className="text-sm font-bold text-brand-700">
          SUPER ADMINISTRATION
        </p>

        <h1 className="mt-3 text-3xl md:text-4xl font-extrabold text-ink">
          Welcome back, {student.fullName}!
        </h1>

        <p className="mt-3 text-slate-600 max-w-2xl">
          Manage universities, university administrators and the overall
          UniSphere platform from one place.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-brand-100 flex items-center justify-center">
                <Icon name="building-2" className="w-6 h-6 text-brand-700" />
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-ink">
                  Manage Universities
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Add and view universities on UniSphere.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-brand-50 px-5 py-3">
            <p className="text-xs text-slate-500">Total Universities</p>
            <p className="text-2xl font-extrabold text-brand-900">
              {universities.length}
            </p>
          </div>
        </div>

        <div className="mt-7 border-t border-line pt-6">
          <h3 className="font-bold text-ink">Add a New University</h3>

          <form onSubmit={handleAddUniversity} className="mt-4 space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  University Full Name
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Metropolitan University"
                  maxLength={150}
                  required
                  className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Short Name
                </label>

                <input
                  type="text"
                  value={shortName}
                  onChange={(event) => setShortName(event.target.value)}
                  placeholder="e.g. MU"
                  maxLength={20}
                  required
                  className="w-full rounded-xl border border-line px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10"
                />
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 rounded-xl p-3">
                {error}
              </p>
            )}

            {success && (
              <p className="text-sm text-green-700 bg-green-50 rounded-xl p-3">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? 'Adding...' : '+ Add University'}
            </button>
          </form>
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <h3 className="font-bold text-ink">
            Registered Universities
          </h3>

          {loading ? (
            <p className="mt-5 text-sm text-slate-500">
              Loading universities...
            </p>
          ) : universities.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">
              No universities found.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {universities.map((university) => (
                <div
                  key={university.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-line p-4"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {university.name}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {university.short_name}
                    </p>
                  </div>

                  <span className="rounded-lg bg-mint-100 px-3 py-1 text-xs font-semibold text-mint-700">
                    Registered
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-extrabold text-ink">
          Other Management Areas
        </h2>

        <div className="grid gap-5 md:grid-cols-2 mt-5">
          {managementAreas.map((area) => (
            <div
              key={area.title}
              className="rounded-2xl border border-line bg-white p-6"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-100 flex items-center justify-center">
                <Icon
                  name={area.icon}
                  className="w-6 h-6 text-brand-700"
                />
              </div>

              <h3 className="mt-5 font-bold text-ink">
                {area.title}
              </h3>

              <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                {area.description}
              </p>

              <p className="mt-4 text-xs font-semibold text-brand-700">
                Management section coming next
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default SuperAdminDashboard
