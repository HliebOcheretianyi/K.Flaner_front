import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'
import { useCart } from '../state/CartContext'
import './Forms.css'

/**
 * Monobank returns here after payment. The final status reaches K.Flaner_back asynchronously
 * (payment-manager webhook → Kafka → consumer), so purchases appear in the account shortly after.
 */
export default function PaymentResult() {
  const { clear } = useCart()

  useEffect(() => {
    clear()
  }, [clear])

  return (
    <PageLayout title="Дякуємо!">
      <div className="panel" style={{ textAlign: 'center' }}>
        <p>
          Ваш внесок обробляється. Щойно оплату буде підтверджено, придбане з’явиться у{' '}
          <Link className="text-link" to="/account">
            кабінеті
          </Link>
          , а цифрові випуски надійдуть на вашу пошту.
        </p>
        <p className="form-note">
          Якщо оплату було скасовано, кошик можна зібрати знову на сторінках{' '}
          <Link to="/read">випусків</Link> чи <Link to="/merch">мерчу</Link>.
        </p>
      </div>
    </PageLayout>
  )
}
