// shared class names and small helper functions

export const card = 'bg-white rounded-2xl border border-line shadow-sm shadow-brand-900/5'

export const inputClass =
  'w-full bg-white border border-line rounded-xl px-4 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:border-brand-500 focus:ring-4 focus:ring-brand-500/15 transition'

export const departments = ['CSE', 'EEE', 'BBA', 'English', 'Civil Engineering', 'Law']
export const resourceTypes = ['Notes', 'Slides', 'Question', 'Other']

const types = {
  Notes: { icon: 'file', box: 'bg-brand-100 text-brand-700' },
  Slides: { icon: 'slides', box: 'bg-mint-100 text-mint-700' },
  Question: { icon: 'question', box: 'bg-peach-100 text-peach-700' },
  Other: { icon: 'book', box: 'bg-slate-100 text-slate-600' },
}

export function typeStyle(type) {
  return types[type] || types.Other
}

export function timeAgo(value) {
  const minutes = Math.floor((Date.now() - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return minutes + 'm ago'
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return hours + 'h ago'
  const days = Math.floor(hours / 24)
  if (days < 30) return days + 'd ago'
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}