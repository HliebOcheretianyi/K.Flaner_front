import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { backend } from '../api/backend'
import arrowBack from '../assets/arrow-back.svg'
import manhole100 from '../assets/manhole-100.svg'
import manhole150 from '../assets/manhole-150.svg'
import manhole70 from '../assets/manhole-70.svg'
import AccountCorner from '../components/AccountCorner'
import Markdown from '../components/Markdown'
import Modal from '../components/Modal'
import { useAuth } from '../state/AuthContext'
import { useCart } from '../state/CartContext'
import { formatPrice, startCheckout } from '../state/checkout'
import { useIssues, usePage } from '../state/content'
import { loadIssue, useOwnedIssueNumbers, useOwnedProductIds } from '../state/ownership'
import { useResource } from '../state/useResource'
import './Issue.css'

// The design draws three different manhole covers; amounts from the admin reuse them in turn.
const COVERS = [
  { art: manhole70, className: 'issue__manhole--70' },
  { art: manhole100, className: 'issue__manhole--100' },
  { art: manhole150, className: 'issue__manhole--150' },
]

export default function Issue() {
  const { number } = useParams()
  return <IssuePage key={number} number={number} />
}

function Gallery({ issue }) {
  const pictures = [issue.cover_url, ...issue.images].filter(Boolean)
  const [active, setActive] = useState(0)

  if (pictures.length === 0) {
    return (
      <div className="issue__gallery">
        <div className="issue__thumbs">
          <span className="placeholder-image" />
          <span className="placeholder-image" />
          <span className="placeholder-image" />
        </div>
        <div className="issue__cover placeholder-image" role="img" aria-label={issue.title} />
      </div>
    )
  }

  return (
    <div className="issue__gallery">
      {pictures.length > 1 && (
        <div className="issue__thumbs">
          {pictures.map((url, index) => (
            <button
              key={url}
              type="button"
              className={index === active ? 'is-active' : ''}
              onClick={() => setActive(index)}
              aria-label={`Зображення ${index + 1}`}
            >
              <img src={url} alt="" />
            </button>
          ))}
        </div>
      )}
      <img className="issue__cover" src={pictures[active]} alt={issue.title} />
    </div>
  )
}

function Contribution({ issue }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, accessToken } = useAuth()
  const cart = useCart()
  const { donation } = issue
  const inCart = cart.lines.find((line) => line.product.id === donation.product_id)
  // Start from the amount already in the cart, so the page shows what the reader picked before.
  const [preset, setPreset] = useState(() =>
    inCart && donation.suggested_amounts.includes(inCart.product.price.amount)
      ? inCart.product.price.amount
      : (donation.suggested_amounts[0] ?? donation.min_amount),
  )
  const [custom, setCustom] = useState(() =>
    inCart && !donation.suggested_amounts.includes(inCart.product.price.amount)
      ? String(inCart.product.price.amount / 100)
      : '',
  )
  const [choosing, setChoosing] = useState(false)
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState(null)

  // A typed amount wins over the manholes; it must not undercut the product price in payment-manager.
  const customAmount = custom.trim() === '' ? null : Math.round(Number(custom.replace(',', '.')) * 100)
  const customInvalid = customAmount !== null && !(customAmount >= donation.min_amount)
  const selected = customAmount !== null && !customInvalid ? customAmount : preset

  function choosePreset(amount) {
    setPreset(amount)
    setCustom('')
  }

  async function payNow() {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: location.pathname } })
      return
    }
    setPaying(true)
    setError(null)
    try {
      await startCheckout(accessToken, [{ id: donation.product_id, quantity: 1 }], selected)
    } catch (err) {
      setError(err.message)
      setPaying(false)
    }
  }

  function addToCartAndContinue() {
    cart.add(
      {
        id: donation.product_id,
        name: issue.title,
        price: { amount: selected, currency: donation.currency },
        basePrice: donation.min_amount,
      },
      1,
      { replace: true },
    )
    setChoosing(false)
    navigate('/read')
  }

  // Prices make no sense for something already chosen; offer the cart or a way out instead.
  if (inCart) {
    return (
      <section className="issue__contribution issue__contribution--in-cart">
        <h2 className="issue__contribution-title">Випуск у кошику</h2>
        <p className="issue__in-cart">Ваш внесок: {formatPrice(inCart.product.price.amount)}</p>
        <div className="issue__in-cart-actions">
          <Link className="pill-button issue__pay" to="/cart">
            Перейти до кошика
          </Link>
          <button
            type="button"
            className="pill-button modal__secondary"
            onClick={() => cart.setQuantity(donation.product_id, 0)}
          >
            Прибрати з кошика
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="issue__contribution" aria-labelledby="contribution-heading">
      <h2 id="contribution-heading" className="issue__contribution-title">
        Оберіть суму внеску
      </h2>
      <div className="issue__manholes" role="radiogroup" aria-labelledby="contribution-heading">
        {donation.suggested_amounts.map((amount, index) => {
          const cover = COVERS[index % COVERS.length]
          const checked = customAmount === null && amount === preset
          return (
            <button
              key={amount}
              type="button"
              role="radio"
              aria-checked={checked}
              className={`issue__manhole ${cover.className} ${checked ? 'is-selected' : ''}`}
              onClick={() => choosePreset(amount)}
            >
              <img src={cover.art} alt="" />
              <span>{amount / 100}</span>
            </button>
          )
        })}
      </div>

      <label className="issue__custom">
        <span>або своя сума</span>
        <span className="issue__custom-input">
          <input
            type="number"
            inputMode="decimal"
            min={donation.min_amount / 100}
            step="1"
            placeholder={`від ${donation.min_amount / 100}`}
            value={custom}
            onChange={(event) => setCustom(event.target.value)}
            aria-invalid={customInvalid}
            aria-describedby="custom-hint"
          />
          грн
        </span>
      </label>
      <p id="custom-hint" className={customInvalid ? 'form-error issue__custom-hint' : 'form-note issue__custom-hint'}>
        Мінімальний внесок — {formatPrice(donation.min_amount)}
      </p>

      <button
        type="button"
        className="pill-button issue__pay"
        onClick={() => setChoosing(true)}
        disabled={customInvalid}
      >
        Оплатити
      </button>

      <Modal open={choosing} onClose={() => !paying && setChoosing(false)} title={issue.title}>
        <p className="issue__modal-amount">
          Ваш внесок: <strong>{formatPrice(selected)}</strong>
        </p>
        <div className="modal__actions">
          <button type="button" className="pill-button issue__pay" onClick={payNow} disabled={paying}>
            {paying ? 'Переходимо до оплати…' : 'Перейти до оплати'}
          </button>
          <button
            type="button"
            className="pill-button modal__secondary"
            onClick={addToCartAndContinue}
            disabled={paying}
          >
            Додати до кошика й продовжити
          </button>
          {!isAuthenticated && <p className="form-note">Для оплати потрібно увійти.</p>}
          {error && <p className="form-error">{error}</p>}
        </div>
      </Modal>
    </section>
  )
}

function Download({ issue }) {
  const { accessToken } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function download() {
    setBusy(true)
    setError(null)
    try {
      await backend.downloadIssue(await accessToken(), issue.number)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="issue__contribution">
      <h2 className="issue__contribution-title">Випуск уже ваш</h2>
      <p className="issue__owned-note">Дякуємо за внесок! Файл також надіслано на вашу пошту.</p>
      <button type="button" className="pill-button issue__pay" onClick={download} disabled={busy}>
        {busy ? 'Завантаження…' : 'Завантажити PDF'}
      </button>
      {error && <p className="form-error">{error}</p>}
    </section>
  )
}

/** What the buyer can do: download if already theirs, otherwise contribute. */
function Purchase({ issue }) {
  const owned = useOwnedProductIds()
  const { data: list } = useIssues()
  const ownedNumbers = useOwnedIssueNumbers(list?.items ?? [])

  // Until we know what the user owns, don't offer to sell them something they may already have.
  if (!owned.checked) return <p className="issue__status form-note">Перевіряємо ваші покупки…</p>

  const isOwned = Boolean(issue.donation) && owned.ids.has(issue.donation.product_id)
  if (isOwned && issue.has_pdf) return <Download issue={issue} />
  if (isOwned) {
    return <p className="issue__status">Випуск уже ваш — файл з’явиться тут, щойно редакція його завантажить.</p>
  }
  if (!issue.donation) return <p className="issue__status form-note">Цей випуск поки недоступний для придбання.</p>

  const otherOwned = [...ownedNumbers].filter((n) => n !== issue.number).sort((a, b) => a - b)
  return (
    <>
      {otherOwned.length > 0 && (
        <p className="issue__other-owned">
          У вас уже є{' '}
          {otherOwned.map((n, index) => (
            <span key={n}>
              {index > 0 && ', '}
              <Link className="text-link" to={`/read/${n}`}>
                №{n}
              </Link>
            </span>
          ))}
          . Кожен випуск купується окремо.
        </p>
      )}
      <Contribution issue={issue} />
    </>
  )
}

function IssuePage({ number }) {
  const { data: issue, loading, error } = useResource(`issue:${number}`, () => loadIssue(number))
  const { data: purchaseInfo } = usePage('issue-purchase')

  return (
    <div className="issue">
      <header className="issue__header">
        <Link className="issue__back" to="/read">
          <img src={arrowBack} alt="" />
          Назад
        </Link>
        <h1 className="issue__title">{issue?.title ?? (loading ? '' : 'Випуск')}</h1>
      </header>

      {loading && <p className="issue__status">Завантаження…</p>}
      {error && <p className="issue__status form-error">Випуск не знайдено: {error.message}</p>}

      {issue && (
        <>
          <div className="issue__body">
            <Gallery issue={issue} />

            <div className="issue__info">
              {issue.description && (
                <>
                  <h2 className="issue__heading">Опис</h2>
                  <div className="issue__description">
                    <Markdown>{issue.description}</Markdown>
                  </div>
                </>
              )}

              {purchaseInfo && (
                <>
                  <h2 className="issue__heading issue__heading--right">{purchaseInfo.title}</h2>
                  <div className="issue__howto">
                    {purchaseInfo.sections.map((section, index) => (
                      <Markdown key={index}>{section.body}</Markdown>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <Purchase issue={issue} />
        </>
      )}

      <AccountCorner placement="top" />
    </div>
  )
}
