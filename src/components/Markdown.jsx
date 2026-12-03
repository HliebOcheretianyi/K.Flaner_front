import ReactMarkdown from 'react-markdown'
import { Link } from 'react-router-dom'

function MarkdownLink({ href = '', children }) {
  if (href.startsWith('/')) {
    return (
      <Link className="text-link" to={href}>
        {children}
      </Link>
    )
  }
  return (
    <a className="text-link" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}

const COMPONENTS = { a: MarkdownLink }

/** Renders admin-edited Markdown from the backend. Raw HTML is not rendered. */
export default function Markdown({ children }) {
  return <ReactMarkdown components={COMPONENTS}>{children ?? ''}</ReactMarkdown>
}
