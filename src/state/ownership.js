import { useEffect, useState } from 'react'
import { backend } from '../api/backend'
import { useAuth } from './AuthContext'
import { fetchOnce } from './useResource'

export const loadIssue = (number) => fetchOnce(`issue:${number}`, () => backend.issue(number))

/**
 * Product ids the signed-in user owns. `checked` stays false until the answer is known, so pages can
 * avoid showing "buy" to someone who already bought. Refetched on every mount: it changes after payment.
 */
export function useOwnedProductIds() {
  const { isAuthenticated, accessToken } = useAuth()
  const [state, setState] = useState({ ids: null, failed: false })

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    accessToken()
      .then((token) => backend.ownedProducts(token))
      .then(({ items }) => !cancelled && setState({ ids: new Set(items.map((item) => item.id)), failed: false }))
      .catch(() => !cancelled && setState({ ids: new Set(), failed: true }))
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, accessToken])

  if (!isAuthenticated) return { ids: new Set(), checked: true }
  return { ids: state.ids ?? new Set(), checked: state.ids !== null }
}

/** Numbers of the given issues the user owns (issue summaries don't carry the product id, so details are loaded). */
export function useOwnedIssueNumbers(issues) {
  const { ids, checked } = useOwnedProductIds()
  const [owned, setOwned] = useState({ key: '', numbers: new Set() })
  const key = checked && ids.size > 0 ? `${issues.map((issue) => issue.number).join(',')}|${[...ids].join(',')}` : ''

  useEffect(() => {
    if (!key) return
    let cancelled = false
    Promise.all(issues.map((issue) => loadIssue(issue.number).catch(() => null))).then((details) => {
      if (cancelled) return
      const numbers = details.filter((issue) => issue?.donation && ids.has(issue.donation.product_id))
      setOwned({ key, numbers: new Set(numbers.map((issue) => issue.number)) })
    })
    return () => {
      cancelled = true
    }
    // `key` already encodes `issues` and `ids`.
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps

  return owned.key === key && key ? owned.numbers : new Set()
}
