import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../state/AuthContext'
import { useCart } from '../state/CartContext'
import { formatPrice, startCheckout } from '../state/checkout'
import './Cart.css'
import './Forms.css'

export default function Cart() {
  const { lines, total, baseTotal, setQuantity } = useCart()
  const { isAuthenticated, accessToken } = useAuth()
  const navigate = useNavigate()
  const [donation, setDonation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  const donationAmount = Math.round(Number(donation || 0) * 100)
  const donationTooLow = donation.trim() !== '' && donationAmount < total
  const payable = Math.max(total, donationAmount)
  // payment-manager prices the cart itself; anything above that is sent as an override.
  const overrideAmount = payable > baseTotal ? payable : undefined

  async function checkout() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/cart' } })
      return
    }
    setBusy(true)
    setError(null)
    try {
      const items = lines.map((line) => ({ id: line.product.id, quantity: line.quantity }))
      await startCheckout(accessToken, items, overrideAmount)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <PageLayout title="Кошик">
      <div className="panel cart">
        {lines.length === 0 ? (
          <p className="cart__empty">
            Кошик порожній. Зазирніть до <Link to="/read">випусків</Link> чи <Link to="/merch">мерчу</Link>.
          </p>
        ) : (
          <>
            <ul className="panel__list">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="panel__row">
                  <span className="cart__name">{product.name}</span>
                  {product.basePrice !== undefined ? (
                    <span className="cart__qty">
                      <span className="form-note">внесок</span>
                      <button type="button" aria-label="Прибрати" onClick={() => setQuantity(product.id, 0)}>
                        ×
                      </button>
                    </span>
                  ) : (
                    <span className="cart__qty">
                      <button type="button" aria-label="Менше" onClick={() => setQuantity(product.id, quantity - 1)}>
                        −
                      </button>
                      {quantity}
                      <button type="button" aria-label="Більше" onClick={() => setQuantity(product.id, quantity + 1)}>
                        +
                      </button>
                    </span>
                  )}
                  <span className="cart__price">{formatPrice(product.price.amount * quantity)}</span>
                </li>
              ))}
            </ul>

            <p className="cart__total">
              Разом: <strong>{formatPrice(payable)}</strong>
            </p>

            <label className="form__field cart__donation">
              Хочете внести більше? Уся сума йде фонду «Вільні».
              <input
                type="number"
                inputMode="decimal"
                min={total / 100}
                step="1"
                placeholder={`від ${total / 100} грн`}
                value={donation}
                onChange={(event) => setDonation(event.target.value)}
                aria-invalid={donationTooLow}
                aria-describedby="cart-minimum"
              />
            </label>

            <div className="panel__actions">
              <p id="cart-minimum" className={`cart__minimum ${donationTooLow ? 'form-error' : 'form-note'}`}>
                Мінімальна сума — {formatPrice(total)}: це вартість товарів у кошику разом з обраними
                внесками за випуски. Якщо введете більшу суму, різниця стане додатковим внеском для
                фонду «Вільні».
              </p>
              <button
                type="button"
                className="pill-button cart__pay"
                onClick={checkout}
                disabled={busy || donationTooLow}
              >
                {busy ? 'Переходимо до оплати…' : 'Оплатити'}
              </button>
              {!isAuthenticated && <p className="form-note">Для оплати потрібно увійти.</p>}
              {error && <p className="form-error">{error}</p>}
            </div>
          </>
        )}
      </div>
    </PageLayout>
  )
}
