import { useState, useEffect } from 'react'
import { authHeader, logout } from './auth'

// loads the approved resources once
export function useResources() {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    fetch('http://localhost:5000/api/resources', { headers: authHeader() })
      .then((response) => {
        if (response.status === 401) {
          logout()
          window.location.href = '/login'
        }
        return response.json()
      })
      .then((data) => {
        if (Array.isArray(data)) setResources(data)
        setLoading(false)
      })
      .catch(() => {
        setFailed(true)
        setLoading(false)
      })
  }, [])

  return { resources, loading, failed }
}

// every typed word must appear somewhere in the resource details
export function matchesSearch(item, searchText) {
  const words = searchText.toLowerCase().split(' ').filter((word) => word !== '')
  const details = (
    item.title + ' ' + item.course + ' ' + item.resourceType + ' batch ' + item.batch + ' ' +
    item.department + ' semester ' + item.semester
  ).toLowerCase()
  return words.every((word) => details.includes(word))
}