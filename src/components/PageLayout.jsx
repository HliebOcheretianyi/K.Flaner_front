import { Link } from 'react-router-dom'
import { SECTIONS } from '../site'
import AccountCorner from './AccountCorner'
import LampNav from './LampNav'
import './PageLayout.css'

function CompactNav({ current }) {
  const others = Object.entries(SECTIONS).filter(([key]) => key !== current)
  return (
    <nav className="compact-nav" aria-label="Розділи сайту">
      <Link className="compact-nav__home" to="/">
        ← Головна
      </Link>
      <ul className="compact-nav__list">
        {others.map(([key, section]) => (
          <li key={key}>
            <Link to={section.path} style={{ '--accent': section.color }}>
              <img src={section.dot} alt="" />
              {section.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** Inner page: lamp navigation on the left, a right-aligned content column on the right. */
export default function PageLayout({ section, title, children, wide = false }) {
  return (
    <div className="page">
      <LampNav current={section} />
      <CompactNav current={section} />
      <main className={`page__content ${wide ? 'page__content--wide' : ''}`}>
        {title && <h1 className="page__title">{title}</h1>}
        {children}
      </main>
      <AccountCorner placement="top" />
    </div>
  )
}
