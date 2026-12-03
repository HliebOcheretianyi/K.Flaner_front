import { Link } from 'react-router-dom'
import arrow from '../assets/letter-arrow.svg'
import building from '../assets/letter-building.png'
import paper from '../assets/letter-paper.png'
import salute from '../assets/letter-salute.svg'
import signature from '../assets/signature.png'
import ContentStatus from '../components/ContentStatus'
import Markdown from '../components/Markdown'
import { usePage } from '../state/content'
import './Letter.css'

export default function Letter() {
  const { data: page, loading, error } = usePage('letter')

  return (
    <div className="letter">
      <div className="letter__canvas">
        <img className="letter__salute" src={salute} alt="" />
        <img className="letter__building" src={building} alt="" />
        <img className="letter__paper letter__paper--top" src={paper} alt="" />
        <img className="letter__paper letter__paper--bottom" src={paper} alt="" />

        <article className="letter__text">
          <ContentStatus loading={loading} error={error} what="лист" />
          {page?.sections.map((section, index) => (
            <Markdown key={index}>{section.body}</Markdown>
          ))}
        </article>

        <img className="letter__signature" src={signature} alt="К. Фланер" />

        <Link className="letter__home" to="/">
          Головна
          <img src={arrow} alt="" />
        </Link>
      </div>
    </div>
  )
}
