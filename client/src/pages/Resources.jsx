import { Link, useSearchParams } from 'react-router-dom'
import { useResources, matchesSearch } from '../useResources'
import { card, inputClass, departments, resourceTypes } from '../helpers'
import { Icon, ResourceRow } from '../components/ui'
import { useState } from 'react'

function Resources() {
  const { resources, loading, failed } = useResources()
  const [params, setParams] = useSearchParams()
  const [universityFilter, setUniversityFilter] = useState('')
  const [departmentFilter, setDepartmentFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  // the search text lives in the address bar, so the top search box and course links can set it
  const searchText = params.get('search') || ''

  function setSearchText(value) {
    setParams(value ? { search: value } : {}, { replace: true })
  }

  const universities = [...new Set(resources.map((item) => item.university))]

  const results = resources.filter((item) => {
    if (universityFilter && item.university !== universityFilter) return false
    if (departmentFilter && item.department !== departmentFilter) return false
    if (typeFilter && item.resourceType !== typeFilter) return false
    return matchesSearch(item, searchText)
  })

  const hasFilters = searchText.trim() !== '' || universityFilter || departmentFilter || typeFilter

  function clearFilters() {
    setSearchText('')
    setUniversityFilter('')
    setDepartmentFilter('')
    setTypeFilter('')
  }

  return (
    <>
      <header className="rise flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">Resources</h1>
          <p className="text-slate-600 mt-1">Approved notes, slides and questions shared by students.</p>
        </div>
        <Link
          to="/upload"
          className="self-start flex items-center gap-2 bg-brand-900 hover:bg-brand-700 text-white text-sm font-semibold rounded-xl px-5 py-3 transition-colors"
        >
          <Icon name="upload" className="w-4 h-4" />
          Upload a resource
        </Link>
      </header>

      <div className={'rise mt-6 p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ' + card} style={{ animationDelay: '80ms' }}>
        <input
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          placeholder="Search, like toc final 58"
          aria-label="Search resources"
          className={inputClass}
        />
        <select value={universityFilter} onChange={(event) => setUniversityFilter(event.target.value)} aria-label="Filter by university" className={inputClass}>
          <option value="">All universities</option>
          {universities.map((uni) => (
            <option key={uni} value={uni}>
              {uni}
            </option>
          ))}
        </select>
        <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} aria-label="Filter by department" className={inputClass}>
          <option value="">All departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept}
            </option>
          ))}
        </select>
        <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} aria-label="Filter by type" className={inputClass}>
          <option value="">All types</option>
          {resourceTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {!loading && !failed && (
        <div className="mt-5 flex items-center justify-between text-sm text-slate-600">
          <p>{results.length === 1 ? '1 resource' : results.length + ' resources'}</p>
          {hasFilters && (
            <button onClick={clearFilters} className="font-semibold text-brand-700 hover:underline">
              Clear filters
            </button>
          )}
        </div>
      )}

      {loading && (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className={'p-4 animate-pulse ' + card}>
              <div className="h-4 w-2/3 bg-brand-100 rounded"></div>
              <div className="h-3 w-1/2 bg-brand-100 rounded mt-3"></div>
            </div>
          ))}
        </div>
      )}

      {failed && (
        <p className="mt-5 bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3">
          Could not load resources. Check that the server is running, then refresh the page.
        </p>
      )}

      {!loading && !failed && results.length === 0 && (
        <p className={'mt-3 px-5 py-6 text-slate-600 ' + card}>
          {hasFilters
            ? 'No resources match. Try fewer words, or clear the filters.'
            : 'No resources have been approved yet.'}
        </p>
      )}

      {results.length > 0 && (
        <ul className="mt-3 space-y-3">
          {results.map((item, index) => (
            <ResourceRow key={item.id} item={item} query={searchText} index={index} />
          ))}
        </ul>
      )}
    </>
  )
}

export default Resources