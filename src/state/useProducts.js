import { useEffect, useState } from 'react'
import { payments } from '../api/payments'

let cache = null

// payment-manager products carry no category, so issues are recognised by name.
export function isIssue(product) {
  return /випуск/i.test(product.name)
}

export function useProducts() {
  const [state, setState] = useState(() =>
    cache ? { products: cache, loading: false, error: null } : { products: [], loading: true, error: null },
  )

  useEffect(() => {
    if (cache) return
    let cancelled = false
    payments
      .listProducts()
      .then((products) => {
        cache = products
        if (!cancelled) setState({ products, loading: false, error: null })
      })
      .catch((error) => !cancelled && setState({ products: [], loading: false, error }))
    return () => {
      cancelled = true
    }
  }, [])

  return state
}
