import { Link } from 'react-router-dom'
import ContentStatus from '../components/ContentStatus'
import PageLayout from '../components/PageLayout'
import PageSections from '../components/PageSections'
import { usePage } from '../state/content'
import { useCart } from '../state/CartContext'
import { formatPrice } from '../state/checkout'
import { isIssue, useProducts } from '../state/useProducts'
import './Merch.css'

function ProductCard({ product }) {
  const { lines, add, setQuantity } = useCart()
  const inCart = lines.find((line) => line.product.id === product.id)

  return (
    <li className="merch-card">
      <div className="merch-card__image placeholder-image" role="img" aria-label={product.name} />
      <h3 className="merch-card__name">{product.name}</h3>
      {inCart ? (
        <>
          <Link className="merch-card__in-cart" to="/cart">
            У кошику · {inCart.quantity}
          </Link>
          <button
            type="button"
            className="pill-button merch-card__add merch-card__remove"
            onClick={() => setQuantity(product.id, 0)}
          >
            Прибрати з кошика
          </button>
        </>
      ) : (
        <>
          <p className="merch-card__price">{formatPrice(product.price.amount)}</p>
          <button type="button" className="pill-button merch-card__add" onClick={() => add(product)}>
            До кошика
          </button>
        </>
      )}
    </li>
  )
}

export default function Merch() {
  const { data: page, loading: pageLoading, error: pageError } = usePage('merch')
  const { products, loading, error } = useProducts()
  const merch = products.filter((product) => !isIssue(product))
  const [intro, ...rest] = page?.sections ?? []

  return (
    <PageLayout section="merch" title={page?.title ?? 'Мерч'}>
      <ContentStatus loading={pageLoading} error={pageError} />
      {page && (
        <div className="merch">
          <PageSections page={{ sections: intro ? [intro] : [], gallery: page.gallery }} />

          {loading && <p className="merch__status">Завантажуємо товари…</p>}
          {error && <p className="merch__status form-error">Не вдалося завантажити товари: {error.message}</p>}
          <ul className="merch__grid">
            {merch.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </ul>

          <hr className="merch__rule" />

          <PageSections
            page={{ sections: rest, gallery: [] }}
            headingClass="merch__howto-heading"
            sectionClass={(section) => (section.heading ? 'merch__howto' : '')}
          />
        </div>
      )}
    </PageLayout>
  )
}
