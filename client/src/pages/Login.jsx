import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { inputClass, card } from '../helpers'
import { Field, Alert, AuthPanel } from '../components/ui'

function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.message)
      } else {
        localStorage.setItem('token', data.token)
        localStorage.setItem('student', JSON.stringify(data.student))
        navigate('/dashboard')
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
        <form onSubmit={handleSubmit} className={'rise w-full max-w-md p-8 ' + card}>
          <h2 className="text-2xl font-extrabold text-ink">Welcome back</h2>
          <p className="text-sm text-slate-600 mt-1">Log in to your UniSphere account.</p>

          <div className="mt-6 space-y-4">
            <Field label="Email">
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required placeholder="you@example.com" className={inputClass} />
            </Field>
            <Field label="Password">
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="Your password" className={inputClass} />
            </Field>
          </div>

          {error && (
            <div className="mt-4">
              <Alert>{error}</Alert>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full mt-6 bg-brand-900 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold rounded-xl py-3 transition-colors"
          >
            {submitting ? 'Logging in...' : 'Log in'}
          </button>

          <p className="text-sm text-slate-600 mt-5 text-center">
            New to UniSphere?{' '}
            <Link to="/register" className="text-brand-700 font-semibold hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Login