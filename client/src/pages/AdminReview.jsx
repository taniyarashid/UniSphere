import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { getStudent, authHeader, logout } from '../auth'
import { card, typeStyle, timeAgo } from '../helpers'
import { Icon, Alert } from '../components/ui'

function AdminReview() {
  const student = getStudent()
  const [pending, setPending] = useState([])
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [loading, setLoading] = useState(true)

  const isAdmin = student && (student.role === 'university_admin' || student.role === 'super_admin')

  useEffect(() => {
    if (!isAdmin) return

    fetch('http://localhost:5000/api/admin/resources/pending', { headers: authHeader() })
      .then((response) => {
        if (response.status === 401) {
          logout()
          window.location.href = '/login'
        }
        return response.json()
      })
      .then((data) => {
        if (Array.isArray(data)) setPending(data)
        setLoading(false)
      })
      .catch(() => {
        setIsError(true)
        setMessage('Cannot reach the server. Is it running?')
        setLoading(false)
      })
  }, [isAdmin])

  if (!isAdmin) {
    return <Navigate to="/dashboard" />
  }

  async function review(id, status) {
    setMessage('')

    try {
      const response = await fetch('http://localhost:5000/api/admin/resources/' + id, {
        method: 'PATCH',
        headers: { ...authHeader(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      const data = await response.json()

      setIsError(!response.ok)
      setMessage(data.message)

      if (response.ok) {
        setPending(pending.filter((item) => item.id !== id))
      }
    } catch {
      setIsError(true)
      setMessage('Cannot reach the server. Is it running?')
    }
  }

  // the file needs the login token, so a normal link will not work
  async function openFile(id) {
    const newTab = window.open('', '_blank')

    try {
      const response = await fetch('http://localhost:5000/api/admin/resources/' + id + '/file', {
        headers: authHeader(),
      })

      if (!response.ok) {
        newTab.close()
        setIsError(true)
        setMessage('Could not open the file.')
        return
      }

      const blob = await response.blob()
      newTab.location.href = URL.createObjectURL(blob)
    } catch {
      newTab.close()
      setIsError(true)
      setMessage('Cannot reach the server. Is it running?')
    }
  }

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">Review uploads</h1>
        <p className="text-slate-600 mt-1">Pending resources from {student.universityName}</p>
      </header>

      {message && (
        <div className="mt-5 max-w-3xl">
          <Alert kind={isError ? 'error' : 'success'}>{message}</Alert>
        </div>
      )}

      {loading && <p className="mt-6 text-slate-500">Loading...</p>}

      {!loading && pending.length === 0 && (
        <p className={'mt-6 max-w-3xl px-5 py-6 text-slate-600 ' + card}>Nothing is waiting for review.</p>
      )}

      <ul className="mt-6 space-y-4 max-w-3xl">
        {pending.map((item, index) => {
          const type = typeStyle(item.resourceType)
          return (
            <li key={item.id} className={'rise p-5 ' + card} style={{ animationDelay: Math.min(index, 8) * 60 + 'ms' }}>
              <div className="flex items-start gap-4">
                <span className={'w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ' + type.box}>
                  <Icon name={type.icon} className="w-6 h-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-ink break-words">{item.title}</p>
                  <p className="text-sm text-slate-600 mt-1">
                    {item.course}, {item.resourceType}, {item.department} semester {item.semester}, batch {item.batch}
                  </p>
                  {item.description && <p className="text-sm text-slate-600 mt-2">{item.description}</p>}
                  <p className="text-xs text-slate-500 mt-2">
                    Uploaded by {item.uploadedBy} ({item.uploaderStudentId}), {timeAgo(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                <button onClick={() => openFile(item.id)} className="text-sm font-semibold text-brand-700 bg-brand-100 hover:bg-brand-200 px-4 py-2.5 rounded-xl transition-colors">
                  View file
                </button>
                <button onClick={() => review(item.id, 'approved')} className="flex items-center gap-2 text-sm font-semibold text-white bg-brand-900 hover:bg-brand-700 px-4 py-2.5 rounded-xl transition-colors">
                  <Icon name="check" className="w-4 h-4" />
                  Approve
                </button>
                <button onClick={() => review(item.id, 'rejected')} className="text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-xl transition-colors">
                  Reject
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default AdminReview