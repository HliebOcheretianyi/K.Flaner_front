import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { backend } from '../api/backend'
import PageLayout from '../components/PageLayout'
import { useAuth } from '../state/AuthContext'
import { formatPrice } from '../state/checkout'
import './Forms.css'

/** Owned products, each paired with the downloadable issue it unlocks (if any). */
async function loadPurchases(token) {
  const [{ items }, { items: summaries }] = await Promise.all([
    backend.ownedProducts(token),
    backend.issues(),
  ])
  // Summaries don't say which product sells an issue, so the details are needed to match them up.
  const issues = await Promise.all(summaries.map((summary) => backend.issue(summary.number)))
  const issueByProduct = new Map(
    issues.filter((issue) => issue.donation && issue.has_pdf).map((issue) => [issue.donation.product_id, issue]),
  )
  return items.map((product) => ({ product, issue: issueByProduct.get(product.id) }))
}

function DownloadButton({ issue }) {
  const { accessToken } = useAuth()
  const [state, setState] = useState({ busy: false, error: null })

  async function download() {
    setState({ busy: true, error: null })
    try {
      await backend.downloadIssue(await accessToken(), issue.number)
      setState({ busy: false, error: null })
    } catch (error) {
      setState({ busy: false, error })
    }
  }

  return (
    <>
      <button type="button" className="account__download" onClick={download} disabled={state.busy}>
        {state.busy ? 'Завантаження…' : 'PDF ↓'}
      </button>
      {state.error && <span className="form-error">{state.error.message}</span>}
    </>
  )
}

export default function Account() {
  const { isAuthenticated, user, logout, accessToken } = useAuth()
  const [owned, setOwned] = useState({ items: [], loading: true, error: null })

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    accessToken()
      .then(loadPurchases)
      .then((items) => !cancelled && setOwned({ items, loading: false, error: null }))
      .catch((error) => !cancelled && setOwned({ items: [], loading: false, error }))
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, accessToken])

  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <PageLayout title="Мій кабінет">
      <div className="panel">
        {user && (
          <p>
            {user.first_name} {user.last_name}
            <br />
            <span className="form-note">{user.email}</span>
          </p>
        )}

        <h2 className="panel__heading">Мої покупки</h2>
        {owned.loading && <p>Завантаження…</p>}
        {owned.error && <p className="form-error">{owned.error.message}</p>}
        {!owned.loading && !owned.error && owned.items.length === 0 && (
          <p className="form-note">Тут з’являться випуски й мерч після успішної оплати.</p>
        )}
        <ul className="panel__list">
          {owned.items.map(({ product, issue }) => (
            <li key={product.id} className="panel__row">
              <span>
                {issue ? <Link to={`/read/${issue.number}`}>{issue.title}</Link> : product.name}
              </span>
              <span className="form-note">{formatPrice(product.price_amount)}</span>
              {issue && <DownloadButton issue={issue} />}
            </li>
          ))}
        </ul>

        <div className="panel__actions">
          <button type="button" className="pill-button" style={{ color: '#fff' }} onClick={logout}>
            Вийти
          </button>
        </div>
      </div>
    </PageLayout>
  )
}
