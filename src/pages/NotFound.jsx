import { Link } from 'react-router-dom'
import PageLayout from '../components/PageLayout'

export default function NotFound() {
  return (
    <PageLayout title="Заблукали?">
      <p style={{ textAlign: 'center' }}>
        Такої сторінки немає. Пані Фланер радить повернутися на{' '}
        <Link className="text-link" to="/">
          головну
        </Link>
        .
      </p>
    </PageLayout>
  )
}
