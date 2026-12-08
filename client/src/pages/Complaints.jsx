
import { useState } from 'react'
import { authHeader } from '../auth'
import { card, inputClass } from '../helpers'
import { Icon } from '../components/ui'

const API = 'http://localhost:5000/api'

const categories = [
  'Academic',
  'Faculty',
  'Administration',
  'Infrastructure',
  'Harassment',
  'Other'
]

const statusLabels = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  resolved: 'Resolved'
}

function Complaints() {
  const [activeTab, setActiveTab] = useState('submit')

  const [category, setCategory] = useState('Academic')
  const [description, setDescription] = useState('')
  const [generatedCode, setGeneratedCode] = useState('')

  const [myComplaints, setMyComplaints] = useState([])

  const [loading, setLoading] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [historyError, setHistoryError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setGeneratedCode('')

    if (!description.trim()) {
      setError('Please describe your complaint.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/complaints`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeader()
        },
        body: JSON.stringify({
          category,
          description: description.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not submit complaint')
      }

      setGeneratedCode(data.trackingCode)
      setSuccess(data.message)
      setDescription('')
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadMyComplaints() {
    setHistoryError('')
    setHistoryLoading(true)

    try {
      const response = await fetch(`${API}/complaints/my`, {
        headers: authHeader()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load your complaints')
      }

      setMyComplaints(data)
    } catch (error) {
      setHistoryError(error.message)
    } finally {
      setHistoryLoading(false)
    }
  }

  function switchTab(tab) {
    setActiveTab(tab)
    setError('')
    setSuccess('')
    setGeneratedCode('')

    if (tab === 'history') {
      loadMyComplaints()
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

  return (
    <div className="space-y-6 rise">
      <div>
        <p className="text-sm font-semibold text-brand-700">
          Student Support
        </p>

        <h1 className="text-2xl font-extrabold text-ink mt-1">
          Confidential Complaints
        </h1>

        <p className="text-sm text-slate-500 mt-2 max-w-2xl">
          Share your concerns safely. Your complaints are linked privately
          to your account so you can check their progress anytime.
        </p>
      </div>

      <div className={card + ' p-2 flex flex-wrap gap-2 max-w-2xl'}>
        <button
          type="button"
          onClick={() => switchTab('submit')}
          className={
            'flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ' +
            (activeTab === 'submit'
              ? 'bg-brand-900 text-white'
              : 'text-slate-600 hover:bg-brand-50')
          }
        >
          <Icon name="message-square" className="inline w-4 h-4 mr-2" />
          Submit Complaint
        </button>

        <button
          type="button"
          onClick={() => switchTab('history')}
          className={
            'flex-1 rounded-xl px-4 py-3 text-sm font-bold transition ' +
            (activeTab === 'history'
              ? 'bg-brand-900 text-white'
              : 'text-slate-600 hover:bg-brand-50')
          }
        >
          <Icon name="history" className="inline w-4 h-4 mr-2" />
          My Complaints
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-mint-100 border border-mint-700/20 p-4 text-sm text-mint-700">
          {success}
        </div>
      )}

      {activeTab === 'submit' && (
        <div className={card + ' p-6 max-w-2xl'}>
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center">
              <Icon name="shield" className="w-5 h-5" />
            </div>

            <div>
              <h2 className="font-bold text-ink">
                Submit a concern
              </h2>
              <p className="text-xs text-slate-500">
                Your identity is not shown to university admins.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-ink mb-2">
                Complaint category
              </label>

              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className={inputClass}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ink mb-2">
                Describe your complaint
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain your concern clearly..."
                rows={6}
                maxLength={5000}
                className={inputClass + ' resize-y'}
              />

              <p className="text-xs text-slate-400 text-right mt-1">
                {description.length}/5000
              </p>
            </div>

            <div className="rounded-xl bg-brand-50 p-4">
              <p className="text-sm font-semibold text-brand-900">
                <Icon name="info" className="inline w-4 h-4 mr-2" />
                Before submitting
              </p>

              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Your account is linked privately to your complaint so
                you can access your complaint history. Your identity is
                not included in the information shown to university admins.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-900 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl py-3 font-bold text-sm transition"
            >
              {loading ? 'Submitting...' : 'Submit Complaint'}
            </button>
          </form>

          {generatedCode && (
            <div className="mt-6 rounded-2xl border border-mint-700/30 bg-mint-100 p-5">
              <p className="text-sm font-bold text-mint-700">
                Your complaint has been submitted!
              </p>

              <p className="text-xs text-slate-600 mt-2">
                Your reference code:
              </p>

              <div className="flex items-center gap-2 mt-2">
                <p className="flex-1 bg-white rounded-xl p-3 text-center font-extrabold tracking-wider text-lg text-ink">
                  {generatedCode}
                </p>

                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(generatedCode)}
                  className="bg-white rounded-xl p-3 text-brand-900 hover:bg-brand-50"
                  title="Copy reference code"
                >
                  <Icon name="copy" />
                </button>
              </div>

              <p className="text-xs text-slate-600 mt-3">
                You can also find this complaint later in My Complaints.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="max-w-3xl space-y-5">
          <div>
            <h2 className="font-bold text-ink text-lg">
              My complaint history
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              View the status and responses for complaints submitted from your account.
            </p>
          </div>

          {historyError && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
              {historyError}
            </div>
          )}

          {historyLoading && (
            <p className="text-sm text-slate-500">
              Loading your complaints...
            </p>
          )}

          {!historyLoading && !historyError && myComplaints.length === 0 && (
            <div className={card + ' p-8 text-center'}>
              <Icon name="inbox" className="w-9 h-9 mx-auto text-slate-400" />
              <p className="font-semibold text-ink mt-3">
                No complaints found.
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Complaints you submit from now on will appear here.
              </p>
            </div>
          )}

          {!historyLoading && myComplaints.map((item) => (
            <div key={item.trackingCode} className={card + ' p-5 space-y-4'}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Reference code
                  </p>
                  <p className="font-extrabold text-brand-700 mt-1">
                    {item.trackingCode}
                  </p>
                </div>

                <span className={
                  'rounded-full px-3 py-1.5 text-xs font-bold ' +
                  statusStyle(item.status)
                }>
                  {statusLabels[item.status] || item.status}
                </span>
              </div>

              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="font-semibold text-ink mt-1">
                  {item.category}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Description</p>
                <p className="text-sm text-ink mt-1 whitespace-pre-wrap">
                  {item.description}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Submitted on</p>
                <p className="text-sm text-ink mt-1">
                  {new Date(item.createdAt).toLocaleString()}
                </p>
              </div>

              <div className="border-t border-line pt-4">
                <p className="text-sm font-bold text-ink">
                  Admin Response
                </p>
                <p className="text-sm text-slate-600 mt-2 whitespace-pre-wrap">
                  {item.response || 'No response has been added yet.'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Complaints
