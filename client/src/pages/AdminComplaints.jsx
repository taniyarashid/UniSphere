
import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { getStudent, authHeader, logout } from '../auth'
import { card, timeAgo } from '../helpers'
import { Icon, Alert } from '../components/ui'

const filters = [
  { label: 'All', value: 'all' },
  { label: 'Submitted', value: 'submitted' },
  { label: 'Under Review', value: 'under_review' },
  { label: 'Resolved', value: 'resolved' },
]

function AdminComplaints() {
  const student = getStudent()

  const [complaints, setComplaints] = useState([])
  const [responses, setResponses] = useState({})
  const [statuses, setStatuses] = useState({})
  const [activeFilter, setActiveFilter] = useState('all')

  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [savingId, setSavingId] = useState(null)

  const isAdmin = student && student.role === 'university_admin'

  useEffect(() => {
    if (!isAdmin) return

    async function fetchComplaints() {
      try {
        const response = await fetch(
          'http://localhost:5000/api/admin/complaints',
          { headers: authHeader() }
        )

        if (response.status === 401) {
          logout()
          window.location.href = '/login'
          return
        }

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Could not load complaints')
        }

        setComplaints(data)

        const initialResponses = {}
        const initialStatuses = {}

        data.forEach((item) => {
          initialResponses[item.id] = item.response || ''
          initialStatuses[item.id] = item.status
        })

        setResponses(initialResponses)
        setStatuses(initialStatuses)
      } catch (error) {
        console.log(error)
        setIsError(true)
        setMessage(error.message || 'Cannot reach the server. Is it running?')
      } finally {
        setLoading(false)
      }
    }

    fetchComplaints()
  }, [isAdmin])

  if (!isAdmin) {
    return <Navigate to="/dashboard" />
  }

  function updateResponse(id, value) {
    setResponses((previous) => ({
      ...previous,
      [id]: value,
    }))
  }

  function updateStatus(id, value) {
    setStatuses((previous) => ({
      ...previous,
      [id]: value,
    }))
  }

  async function saveComplaint(id) {
    setMessage('')
    setSavingId(id)

    try {
      const response = await fetch(
        'http://localhost:5000/api/admin/complaints/' + id,
        {
          method: 'PATCH',
          headers: {
            ...authHeader(),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status: statuses[id],
            response: responses[id],
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update complaint')
      }

      setComplaints((previous) =>
        previous.map((item) =>
          item.id === id
            ? {
                ...item,
                status: statuses[id],
                response: responses[id].trim() || null,
              }
            : item
        )
      )

      setIsError(false)
      setMessage('Complaint updated successfully.')
    } catch (error) {
      console.log(error)
      setIsError(true)
      setMessage(error.message || 'Cannot reach the server. Is it running?')
    } finally {
      setSavingId(null)
    }
  }

  function statusStyle(status) {
    if (status === 'resolved') {
      return 'bg-green-100 text-green-700'
    }

    if (status === 'under_review') {
      return 'bg-amber-100 text-amber-700'
    }

    return 'bg-slate-100 text-slate-700'
  }

  function statusLabel(status) {
    if (status === 'under_review') return 'Under Review'
    if (status === 'resolved') return 'Resolved'
    return 'Submitted'
  }

  const filteredComplaints =
    activeFilter === 'all'
      ? complaints
      : complaints.filter((item) => item.status === activeFilter)

  const filterCounts = {
    all: complaints.length,
    submitted: complaints.filter((item) => item.status === 'submitted').length,
    under_review: complaints.filter((item) => item.status === 'under_review').length,
    resolved: complaints.filter((item) => item.status === 'resolved').length,
  }

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">
          Manage complaints
        </h1>
        <p className="text-slate-600 mt-1">
          Review confidential complaints submitted to {student.universityName}.
        </p>
      </header>

      {message && (
        <div className="mt-5 max-w-3xl">
          <Alert kind={isError ? 'error' : 'success'}>
            {message}
          </Alert>
        </div>
      )}

      {!loading && complaints.length > 0 && (
        <div className="mt-6 max-w-3xl">
          <p className="text-sm font-semibold text-slate-600 mb-3">
            Filter complaints
          </p>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={
                  'rounded-xl px-4 py-2.5 text-sm font-semibold transition ' +
                  (activeFilter === filter.value
                    ? 'bg-brand-900 text-white'
                    : 'bg-white border border-line text-slate-600 hover:bg-brand-50')
                }
              >
                {filter.label}
                <span className="ml-2 opacity-75">
                  {filterCounts[filter.value]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (
        <p className="mt-6 text-slate-500">Loading complaints...</p>
      )}

      {!loading && complaints.length === 0 && (
        <div className={'mt-6 max-w-3xl px-5 py-8 text-center ' + card}>
          <Icon
            name="shield"
            className="w-9 h-9 mx-auto text-slate-400"
          />
          <p className="font-semibold text-ink mt-3">
            No complaints submitted yet.
          </p>
          <p className="text-sm text-slate-500 mt-1">
            New complaints from your university will appear here.
          </p>
        </div>
      )}

      {!loading && complaints.length > 0 && filteredComplaints.length === 0 && (
        <div className={'mt-6 max-w-3xl px-5 py-8 text-center ' + card}>
          <Icon
            name="inbox"
            className="w-9 h-9 mx-auto text-slate-400"
          />
          <p className="font-semibold text-ink mt-3">
            No {filters.find((item) => item.value === activeFilter)?.label.toLowerCase()} complaints.
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Try selecting another filter.
          </p>
        </div>
      )}

      <ul className="mt-6 space-y-5 max-w-3xl">
        {filteredComplaints.map((item, index) => (
          <li
            key={item.id}
            className={'rise p-5 ' + card}
            style={{
              animationDelay: Math.min(index, 8) * 60 + 'ms',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">
                  Tracking code
                </p>
                <p className="font-bold text-brand-700">
                  {item.trackingCode}
                </p>
              </div>

              <span
                className={
                  'text-xs font-semibold px-3 py-1.5 rounded-full ' +
                  statusStyle(item.status)
                }
              >
                {statusLabel(item.status)}
              </span>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-500">
                Category
              </p>
              <p className="font-bold text-ink mt-1">
                {item.category}
              </p>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold text-slate-500">
                Complaint description
              </p>
              <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap break-words">
                {item.description}
              </p>
            </div>

            <p className="text-xs text-slate-500 mt-3">
              Submitted {timeAgo(item.createdAt)}
            </p>

            <div className="border-t border-line mt-5 pt-5">
              <label className="block text-sm font-bold text-ink mb-2">
                Update status
              </label>

              <select
                value={statuses[item.id] || item.status}
                onChange={(event) =>
                  updateStatus(item.id, event.target.value)
                }
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-brand-500/15"
              >
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="resolved">Resolved</option>
              </select>

              <label className="block text-sm font-bold text-ink mt-4 mb-2">
                Admin response
              </label>

              <textarea
                value={responses[item.id] ?? ''}
                onChange={(event) =>
                  updateResponse(item.id, event.target.value)
                }
                maxLength={5000}
                rows={4}
                placeholder="Write a response for the student..."
                className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm resize-y focus:outline-none focus:ring-4 focus:ring-brand-500/15"
              />

              <p className="text-xs text-slate-400 text-right mt-1">
                {(responses[item.id] || '').length}/5000
              </p>

              <button
                type="button"
                onClick={() => saveComplaint(item.id)}
                disabled={savingId === item.id}
                className="mt-3 flex items-center gap-2 text-sm font-semibold text-white bg-brand-900 hover:bg-brand-700 disabled:opacity-50 px-5 py-3 rounded-xl transition-colors"
              >
                <Icon name="check" className="w-4 h-4" />
                {savingId === item.id ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

export default AdminComplaints
