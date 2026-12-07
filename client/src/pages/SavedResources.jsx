
import { useEffect, useState } from 'react'
import { authHeader } from '../auth'
import { card } from '../helpers'
import { ResourceRow } from '../components/ui'

function SavedResources() {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  async function loadBookmarks() {
    try {
      setLoading(true)
      setFailed(false)

      const response = await fetch('http://localhost:5000/api/bookmarks', {
        headers: authHeader(),
      })

      if (!response.ok) {
        throw new Error('Could not load saved resources')
      }

      const data = await response.json()
      setResources(data.map((item) => ({ ...item, isBookmarked: true })))
    } catch (error) {
      console.log(error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookmarks()
  }, [])

  return (
    <>
      <header className="rise">
        <h1 className="text-3xl font-extrabold text-ink">Saved Resources</h1>
        <p className="text-slate-600 mt-1">
          Your bookmarked notes, slides and questions.
        </p>
      </header>

      {!loading && !failed && (
        <p className="mt-5 text-sm text-slate-600">
          {resources.length} saved {resources.length === 1 ? 'resource' : 'resources'}
        </p>
      )}

      {loading && (
        <div className="mt-5 p-5 animate-pulse rounded-2xl bg-white">
          Loading your saved resources...
        </div>
      )}

      {failed && (
        <p className="mt-5 bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">
          Could not load saved resources. Check that the server is running and refresh.
        </p>
      )}

      {!loading && !failed && resources.length === 0 && (
        <div className={'mt-5 p-6 text-center ' + card}>
          <p className="font-bold text-ink">No saved resources yet</p>
          <p className="text-sm text-slate-600 mt-1">
            Bookmark resources to find them here later.
          </p>
        </div>
      )}

      {!loading && !failed && resources.length > 0 && (
        <ul className="mt-3 space-y-3">
          {resources.map((item, index) => (
            <ResourceRow
  key={item.id}
  item={item}
  index={index}
  onBookmarkChange={(id, isBookmarked) => {
    if (!isBookmarked) {
      setResources((previous) => previous.filter((resource) => resource.id !== id))
    }
  }}
 />
          ))}
        </ul>
      )}
    </>
  )
}

export default SavedResources
