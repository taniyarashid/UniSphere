import { useState, useEffect } from 'react'
import { card, typeStyle, timeAgo } from '../helpers'
import { authHeader } from '../auth'

const paths = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13',
  users: 'M16 19v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 10a3 3 0 100-6 3 3 0 000 6zM21 19v-1a4 4 0 00-3-3.9M15.5 4.2a3 3 0 010 5.6',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z',
  shield: 'M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6l8-3z',
  upload: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  download: 'M12 4v12M7 11l5 5 5-5M4 20h16',
  logout: 'M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  search: 'M21 21l-4.3-4.3M11 18a7 7 0 100-14 7 7 0 000 14z',
  file: 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5zM14 3v5h5M9 13h6M9 17h6',
  slides: 'M3 4h18v12H3zM8 20h8M12 16v4',
  question: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1-1.5 2M12 17h.01',
  building: 'M4 21V7l8-4 8 4v14M9 21v-6h6v6M9 10h.01M15 10h.01',
  check: 'M5 12l5 5 9-10',

  'chevron-left': 'M15 18l-6-6 6-6',
  'chevron-right': 'M9 18l6-6-6-6',
  'graduation-cap': 'M2 10l10-6 10 6-10 6-10-6zM6 12v5c4 3 8 3 12 0v-5M22 10v6',

}

export function Icon({ name, className = 'w-5 h-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 32 32" className="w-9 h-9" aria-hidden="true">
        <circle cx="16" cy="16" r="9" fill="#6c5ce7" />
        <ellipse cx="16" cy="16" rx="14" ry="5" fill="none" stroke="#2b2080" strokeWidth="1.8" transform="rotate(-25 16 16)" />
      </svg>
      <span className="text-xl font-extrabold tracking-tight text-brand-900">UniSphere</span>
    </span>
  )
}

// counts from 0 up to the number when it first appears
export function CountUp({ value }) {
  const [shown, setShown] = useState(0)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduceMotion) return

    const startTime = performance.now()
    let frame

    function tick(now) {
      const progress = Math.min((now - startTime) / 900, 1)
      setShown(Math.round(value * (1 - Math.pow(1 - progress, 3))))
      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reduceMotion])

  return <>{reduceMotion ? value : shown}</>
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// marks the typed words like a highlighter pen
export function Highlight({ text, query }) {
  const words = query.toLowerCase().split(' ').filter((word) => word !== '')

  if (words.length === 0) {
    return <>{text}</>
  }

  const pattern = new RegExp('(' + words.map(escapeRegex).join('|') + ')', 'gi')

  return (
    <>
      {String(text)
        .split(pattern)
        .map((part, index) =>
          index % 2 === 1 ? (
            <mark key={index} className="bg-yellow-200 text-ink rounded-sm px-0.5">
              {part}
            </mark>
          ) : (
            part
          )
        )}
    </>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-semibold text-slate-600 mb-1.5">{label}</span>
      {children}
    </label>
  )
}

export function Alert({ kind = 'error', children }) {
  const style = kind === 'error' ? 'bg-red-50 text-red-700' : 'bg-mint-100 text-mint-700'

  return (
    <p role={kind === 'error' ? 'alert' : 'status'} className={'text-sm font-medium rounded-xl px-4 py-3 ' + style}>
      {children}
    </p>
  )
}

// the soft panel on the left of the login and register pages
export function AuthPanel() {
  const points = [
    { icon: 'book', text: 'Notes, slides and past questions from universities across Bangladesh' },
    { icon: 'check', text: 'Every file is checked by an admin before it goes live' },
    { icon: 'shield', text: 'Private spaces that stay inside your own university' },
  ]

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-brand-200 to-brand-100 lg:w-5/12 px-8 py-10 lg:px-14 flex flex-col justify-center">
      <span className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-white/40" aria-hidden="true"></span>
      <span className="bob absolute right-10 bottom-10 w-16 h-16 rounded-2xl bg-white shadow-lg shadow-brand-900/10 hidden lg:flex items-center justify-center text-brand-700" aria-hidden="true">
        <Icon name="book" className="w-8 h-8" />
      </span>

      <div className="relative">
        <Logo />
        <h1 className="mt-8 text-3xl lg:text-4xl font-extrabold leading-tight text-ink max-w-md">
          Everything a university student needs, in one place.
        </h1>
        <ul className="mt-8 space-y-4 max-w-md">
          {points.map((point) => (
            <li key={point.text} className="flex items-start gap-3 text-slate-700">
              <span className="w-9 h-9 shrink-0 rounded-xl bg-white text-brand-700 flex items-center justify-center">
                <Icon name={point.icon} className="w-5 h-5" />
              </span>
              <span className="pt-1.5 text-sm">{point.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export function ResourceRow({ item, query = '', index = 0, onBookmarkChange }) {
  const type = typeStyle(item.resourceType)
  const [isBookmarked, setIsBookmarked] = useState(Boolean(item.isBookmarked))
const [bookmarkLoading, setBookmarkLoading] = useState(false)
const [bookmarkError, setBookmarkError] = useState('')

async function toggleBookmark() {
  setBookmarkLoading(true)
  setBookmarkError('')

  try {
    const response = await fetch(
      `http://localhost:5000/api/resources/${item.id}/bookmark`,
      {
        method: isBookmarked ? 'DELETE' : 'POST',
        headers: authHeader(),
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Could not update bookmark')
    }
    const newBookmarkState = !isBookmarked
    setIsBookmarked(newBookmarkState)

    if (onBookmarkChange) {
      onBookmarkChange(item.id, newBookmarkState)
    }
  } catch (error) {
    setBookmarkError(error.message)
  } finally {
    setBookmarkLoading(false)
  }
}

  return (
    <li
      className={'rise flex flex-col sm:flex-row sm:items-center gap-4 p-4 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-900/10 transition ' + card}
      style={{ animationDelay: Math.min(index, 8) * 60 + 'ms' }}
    >
      <div className="flex items-start gap-4 flex-1 min-w-0">
        <span className={'w-12 h-12 shrink-0 rounded-xl flex items-center justify-center ' + type.box}>
          <Icon name={type.icon} className="w-6 h-6" />
        </span>

        <div className="min-w-0">
          <p className="font-bold text-ink break-words">
            <Highlight text={item.title} query={query} />
          </p>
          <p className="text-sm text-slate-600 mt-1">
            <span className="inline-block rounded-md bg-brand-100 text-brand-900 text-xs font-bold px-1.5 py-0.5 mr-2">
              <Highlight text={item.course} query={query} />
            </span>
            {item.resourceType}, {item.department} semester {item.semester}, batch {item.batch}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">
            Shared by {item.uploadedBy} from {item.university}, {timeAgo(item.createdAt)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
  <button
    type="button"
    onClick={toggleBookmark}
    disabled={bookmarkLoading}
    aria-label={isBookmarked ? 'Remove bookmark' : 'Save bookmark'}
    title={isBookmarked ? 'Remove bookmark' : 'Save resource'}
    className={`w-10 h-10 flex items-center justify-center rounded-xl border transition-colors disabled:opacity-50 ${
  isBookmarked
    ? 'bg-brand-100 border-brand-200 text-brand-900'
    : 'border-line text-slate-500 hover:bg-brand-50 hover:text-brand-700'
}`}
  >
    <svg
      viewBox="0 0 24 24"
      className="w-5 h-5"
      fill={isBookmarked ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 4.75A1.75 1.75 0 017.75 3h8.5A1.75 1.75 0 0118 4.75V21l-6-4-6 4V4.75z" />
    </svg>
  </button>

  <a
    href={'http://localhost:5000/api/resources/' + item.id + '/download'}
    className="flex items-center justify-center gap-2 text-sm font-semibold bg-brand-900 text-white hover:bg-brand-700 px-4 py-2.5 rounded-xl transition-colors"
  >
    <Icon name="download" className="w-4 h-4" />
    Download
  </a>
</div>

{bookmarkError && (
  <p className="text-xs text-red-600" role="alert">
    {bookmarkError}
  </p>
)}
    </li>
  )
}