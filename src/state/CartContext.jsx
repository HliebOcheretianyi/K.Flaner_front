import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const STORAGE_KEY = 'kflaner.cart'

const CartContext = createContext(null)

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? []
  } catch {
    return []
  }
}

/** Cart lines keep a snapshot of the product so the cart renders without refetching. */
export function CartProvider({ children }) {
  const [lines, setLines] = useState(loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  /**
   * `replace` swaps the line instead of adding to it: an issue is bought once, and re-adding it
   * means choosing a different contribution.
   */
  const add = useCallback((product, quantity = 1, { replace = false } = {}) => {
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id)
      if (!existing) return [...current, { product, quantity }]
      return current.map((line) => {
        if (line !== existing) return line
        return replace ? { product, quantity } : { ...line, quantity: line.quantity + quantity }
      })
    })
  }, [])

  const setQuantity = useCallback((productId, quantity) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((line) => line.product.id !== productId)
        : current.map((line) => (line.product.id === productId ? { ...line, quantity } : line)),
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const value = useMemo(() => {
    const count = lines.reduce((sum, line) => sum + line.quantity, 0)
    const total = lines.reduce((sum, line) => sum + line.product.price.amount * line.quantity, 0)
    // Issues sit in the cart at the chosen contribution; payment-manager only knows their base price.
    const baseTotal = lines.reduce(
      (sum, line) => sum + (line.product.basePrice ?? line.product.price.amount) * line.quantity,
      0,
    )
    return { lines, count, total, baseTotal, add, setQuantity, clear }
  }, [lines, add, setQuantity, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  return useContext(CartContext)
}
