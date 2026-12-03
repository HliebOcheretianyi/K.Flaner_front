import { Link, useNavigate } from 'react-router-dom'
import { backend } from '../api/backend'
import flaneur from '../assets/flaneur.svg'
import wordmark from '../assets/logo-wordmark.png'
import AccountCorner from '../components/AccountCorner'
import { HOME_NAV_ORDER, SECTIONS } from '../site'
import { useSiteInfo } from '../state/content'
import './Home.css'

export default function Home() {
  const navigate = useNavigate()
  const { data: site } = useSiteInfo()

  async function openLatestIssue() {
    try {
      const issue = await backend.latestIssue()
      navigate(`/read/${issue.number}`)
    } catch {
      navigate('/read')
    }
  }

  return (
    <div className="home">
      <nav className="home__nav" aria-label="Розділи сайту">
        {HOME_NAV_ORDER.map((key) => {
          const section = SECTIONS[key]
          return (
            <Link key={key} className="home__pill" to={section.path}>
              <img src={section.pill} alt="" />
              <span>{section.label}</span>
            </Link>
          )
        })}
      </nav>

      <Link className="home__wordmark" to="/flaner" aria-label="Лист від К. Фланер">
        <img src={wordmark} alt="К. Фланер" />
      </Link>

      <p className="home__tagline">{site?.tagline}</p>

      <button type="button" className="home__cta" onClick={openLatestIssue}>
        Новий випуск
      </button>

      <img className="home__flaneur" src={flaneur} alt="" />
      <AccountCorner />
    </div>
  )
}
