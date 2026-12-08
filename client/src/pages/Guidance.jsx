
import { useEffect, useState } from 'react'
import { authHeader, getStudent } from '../auth'
import { card, inputClass } from '../helpers'
import { Icon } from '../components/ui'

const API = 'http://localhost:5000/api'

function Guidance() {
  const student = getStudent()

  const [activeTab, setActiveTab] = useState('seniors')
  const [seniors, setSeniors] = useState([])
  const [requests, setRequests] = useState([])
  const [messages, setMessages] = useState([])
  const [selectedRequest, setSelectedRequest] = useState(null)

  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  const [selectedSenior, setSelectedSenior] = useState(null)
  const [question, setQuestion] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function loadSeniors() {
    const response = await fetch(`${API}/guidance/seniors`, {
      headers: authHeader(),
    })

    if (!response.ok) {
      throw new Error('Could not load seniors')
    }

    setSeniors(await response.json())
  }

  async function loadRequests() {
    const response = await fetch(`${API}/guidance/requests`, {
      headers: authHeader(),
    })

    if (!response.ok) {
      throw new Error('Could not load mentorship requests')
    }

    setRequests(await response.json())
  }

  async function loadData() {
    try {
      setLoading(true)
      setFailed(false)

      await Promise.all([
        loadSeniors(),
        loadRequests(),
      ])
    } catch (error) {
      console.log(error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function sendRequest(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!selectedSenior || !question.trim()) {
      setError('Please select a senior and write your question.')
      return
    }

    try {
      setActionLoading(true)

      const response = await fetch(`${API}/guidance/requests`, {
        method: 'POST',
        headers: {
          ...authHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          seniorId: selectedSenior.id,
          question: question.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not send request')
      }

      setSuccess('Your mentorship request has been sent.')
      setQuestion('')
      setSelectedSenior(null)

      await loadRequests()
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function updateRequest(requestId, status) {
    setError('')
    setSuccess('')

    try {
      setActionLoading(true)

      const response = await fetch(`${API}/guidance/requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          ...authHeader(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not update request')
      }

      setSuccess(`Request ${status} successfully.`)
      await loadRequests()
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  async function openConversation(request) {
    setError('')
    setSuccess('')
    setSelectedRequest(request)
    setMessages([])

    try {
      const response = await fetch(
        `${API}/guidance/requests/${request.id}/messages`,
        { headers: authHeader() }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not load conversation')
      }

      setMessages(data)
      setActiveTab('conversations')
    } catch (error) {
      console.log(error)
      setError(error.message)
    }
  }

  async function sendMessage(event) {
    event.preventDefault()
    setError('')

    if (!message.trim() || !selectedRequest) return

    try {
      setActionLoading(true)

      const response = await fetch(
        `${API}/guidance/requests/${selectedRequest.id}/messages`,
        {
          method: 'POST',
          headers: {
            ...authHeader(),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: message.trim(),
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not send message')
      }

      setMessage('')

      // Reload messages after sending
      const messagesResponse = await fetch(
        `${API}/guidance/requests/${selectedRequest.id}/messages`,
        { headers: authHeader() }
      )

      const messagesData = await messagesResponse.json()

      if (!messagesResponse.ok) {
        throw new Error(messagesData.message || 'Message sent, but could not refresh conversation')
      }

      setMessages(messagesData)
    } catch (error) {
      console.log(error)
      setError(error.message)
    } finally {
      setActionLoading(false)
    }
  }

  function switchTab(tab) {
    setActiveTab(tab)
    setError('')
    setSuccess('')
  }

  const sentRequests = requests.filter(
    (item) => item.requestType === 'sent'
  )

  const receivedRequests = requests.filter(
    (item) => item.requestType === 'received'
  )

  const acceptedRequests = requests.filter(
    (item) => item.status === 'accepted'
  )

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">
          Senior–Junior Guidance
        </h1>
        <p className="text-slate-600 mt-1">
          Connect with seniors, ask questions and get academic guidance.
        </p>
      </header>

      {/* Navigation tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'seniors', label: 'Find Seniors', icon: 'users' },
          { id: 'requests', label: 'My Requests', icon: 'mail' },
          { id: 'conversations', label: 'Conversations', icon: 'message-circle' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => switchTab(tab.id)}
            className={
              'flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ' +
              (activeTab === tab.id
                ? 'bg-brand-900 text-white'
                : 'bg-white border border-line text-slate-600 hover:bg-brand-50')
            }
          >
            <Icon name={tab.icon} className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {success && (
        <p className="mt-4 rounded-xl bg-mint-100 px-4 py-3 text-sm text-mint-700">
          {success}
        </p>
      )}

      {loading && (
        <div className={'mt-5 p-5 animate-pulse ' + card}>
          Loading guidance data...
        </div>
      )}

      {failed && !loading && (
        <div className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Could not load guidance data. Check that the server is running and refresh.
        </div>
      )}

      {/* Find Seniors */}
      {!loading && !failed && activeTab === 'seniors' && (
        <section className="mt-5">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-ink">
              Find your seniors
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Students from your university and department in higher semesters.
            </p>
          </div>

          {seniors.length === 0 ? (
            <div className={'p-6 text-center ' + card}>
              <p className="font-bold text-ink">No seniors found</p>
              <p className="mt-1 text-sm text-slate-600">
                There are no students from higher semesters available right now.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {seniors.map((senior) => (
                <div key={senior.id} className={'p-5 ' + card}>
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-brand-100 text-brand-900 flex items-center justify-center font-bold">
                      {senior.fullName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <h3 className="font-bold text-ink">
                        {senior.fullName}
                      </h3>
                      <p className="text-sm text-slate-500">
                        Semester {senior.semester}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm text-slate-600">
                    {senior.department}
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSenior(senior)
                      setQuestion('')
                      setError('')
                      setSuccess('')
                    }}
                    className="mt-4 w-full rounded-xl bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold py-3 transition-colors"
                  >
                    Request Guidance
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* My Requests */}
      {!loading && !failed && activeTab === 'requests' && (
        <section className="mt-5 space-y-6">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Received requests
            </h2>

            <div className="mt-3 space-y-3">
              {receivedRequests.length === 0 ? (
                <div className={'p-5 text-sm text-slate-500 ' + card}>
                  You haven't received any requests yet.
                </div>
              ) : (
                receivedRequests.map((request) => (
                  <div key={request.id} className={'p-5 ' + card}>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-ink">
                          {request.juniorName}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span className="rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-semibold capitalize">
                        {request.status}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 whitespace-pre-wrap">
                      {request.question}
                    </p>

                    {request.status === 'pending' && (
                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => updateRequest(request.id, 'accepted')}
                          className="rounded-xl bg-brand-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        >
                          Accept
                        </button>

                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={() => updateRequest(request.id, 'rejected')}
                          className="rounded-xl border border-line px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}

                    {request.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => openConversation(request)}
                        className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
                      >
                        Open conversation
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-bold text-ink">
              Sent requests
            </h2>

            <div className="mt-3 space-y-3">
              {sentRequests.length === 0 ? (
                <div className={'p-5 text-sm text-slate-500 ' + card}>
                  You haven't sent any requests yet.
                </div>
              ) : (
                sentRequests.map((request) => (
                  <div key={request.id} className={'p-5 ' + card}>
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-bold text-ink">
                        {request.seniorName}
                      </h3>

                      <span className="rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-semibold capitalize">
                        {request.status}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 whitespace-pre-wrap">
                      {request.question}
                    </p>

                    {request.status === 'accepted' && (
                      <button
                        type="button"
                        onClick={() => openConversation(request)}
                        className="mt-4 text-sm font-semibold text-brand-700 hover:underline"
                      >
                        Open conversation
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      )}

      {/* Conversations */}
      {!loading && !failed && activeTab === 'conversations' && (
        <section className="mt-5">
          {acceptedRequests.length === 0 ? (
            <div className={'p-6 text-center ' + card}>
              <p className="font-bold text-ink">
                No conversations yet
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Conversations become available after a mentorship request is accepted.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className={'p-4 ' + card}>
                <h2 className="font-bold text-ink mb-3">
                  Your connections
                </h2>

                <div className="space-y-2">
                  {acceptedRequests.map((request) => {
                    const otherName =
                      request.requestType === 'sent'
                        ? request.seniorName
                        : request.juniorName

                    return (
                      <button
                        key={request.id}
                        type="button"
                        onClick={() => openConversation(request)}
                        className={
                          'w-full text-left rounded-xl p-3 transition-colors ' +
                          (selectedRequest?.id === request.id
                            ? 'bg-brand-100'
                            : 'hover:bg-brand-50')
                        }
                      >
                        <p className="font-semibold text-sm text-ink">
                          {otherName}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {request.question}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className={'p-4 flex flex-col min-h-80 ' + card}>
                {selectedRequest ? (
                  <>
                    <div className="border-b border-line pb-3">
                      <h2 className="font-bold text-ink">
                        {selectedRequest.requestType === 'sent'
                          ? selectedRequest.seniorName
                          : selectedRequest.juniorName}
                      </h2>

                      <p className="text-xs text-slate-500 mt-1">
                        Mentorship conversation
                      </p>
                    </div>

                    <div className="flex-1 min-h-48 max-h-80 overflow-y-auto py-4 space-y-3">
                      {messages.length === 0 ? (
                        <p className="text-center text-sm text-slate-400 py-8">
                          No messages yet. Start the conversation.
                        </p>
                      ) : (
                        messages.map((item) => (
                          <div
                            key={item.id}
                            className={
                              'max-w-[85%] rounded-2xl px-3 py-2 text-sm ' +
                              (Number(item.senderId) === Number(student?.id)
                                ? 'bg-brand-900 text-white ml-auto'
                                : 'bg-brand-100 text-ink mr-auto')
                            }
                          >
                            <p className="text-xs font-semibold opacity-70 mb-1">
                              {item.senderName}
                            </p>
                            <p className="whitespace-pre-wrap">
                              {item.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    <form
                      onSubmit={sendMessage}
                      className="flex gap-2 border-t border-line pt-3"
                    >
                      <input
                        value={message}
                        onChange={(event) => setMessage(event.target.value)}
                        placeholder="Write a message..."
                        className={inputClass + ' min-w-0 flex-1'}
                      />

                      <button
                        type="submit"
                        disabled={actionLoading || !message.trim()}
                        className="rounded-xl bg-brand-900 px-4 text-white disabled:opacity-50"
                        aria-label="Send message"
                      >
                        <Icon name="send" className="w-4 h-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="text-center text-sm text-slate-500 m-auto">
                    Select a connection to view messages.
                  </p>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Request guidance modal */}
      {selectedSenior && (
        <div className="fixed inset-0 z-[60] bg-ink/40 flex items-center justify-center p-4">
          <form
            onSubmit={sendRequest}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-ink">
                  Request guidance
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  To {selectedSenior.fullName} · Semester {selectedSenior.semester}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedSenior(null)}
                className="text-slate-400 hover:text-ink"
                aria-label="Close"
              >
                <Icon name="close" />
              </button>
            </div>

            <label className="block mt-5 text-sm font-semibold text-ink">
              Your question
            </label>

            <textarea
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Tell the senior what you need help with..."
              rows={5}
              className={inputClass + ' mt-2 resize-y'}
            />

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedSenior(null)}
                className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={actionLoading || !question.trim()}
                className="rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {actionLoading ? 'Sending...' : 'Send request'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}

export default Guidance
