import { useEffect, useState } from 'react'

// Content changes rarely, so each resource is fetched once per page load and shared between pages.
// Requests are shared too, so components that re-render while loading never fire duplicates.
const requests = new Map()
const results = new Map()

/** Shared, cached fetch for code that needs a resource outside a hook (e.g. many issues at once). */
export function fetchOnce(key, load) {
  if (!requests.has(key)) {
    const request = load()
      .then((data) => {
        results.set(key, data)
        return data
      })
      .catch((error) => {
        requests.delete(key) // let the next visit retry
        throw error
      })
    requests.set(key, request)
  }
  return requests.get(key)
}

/** Loads `load()` once per `key`; returns `{data, loading, error}`. */
export function useResource(key, load) {
  const [state, setState] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    if (results.has(key)) return
    let cancelled = false
    fetchOnce(key, load)
      .then((data) => !cancelled && setState({ key, data, error: null }))
      .catch((error) => !cancelled && setState({ key, data: null, error }))
    return () => {
      cancelled = true
    }
  }, [key, load])

  const data = results.get(key) ?? (state.key === key ? state.data : null)
  const error = state.key === key ? state.error : null
  return { data, error, loading: !data && !error }
}
