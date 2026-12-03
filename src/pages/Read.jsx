import { Link } from 'react-router-dom'
import ContentStatus from '../components/ContentStatus'
import PageLayout from '../components/PageLayout'
import { issueMonth, useIssues } from '../state/content'
import { useOwnedIssueNumbers } from '../state/ownership'
import './Read.css'

export default function Read() {
  const { data, loading, error } = useIssues()
  const issues = data?.items ?? []
  const owned = useOwnedIssueNumbers(issues)

  return (
    <PageLayout section="read" title="Читати">
      <ContentStatus loading={loading} error={error} what="випуски" />
      {data && issues.length === 0 && <p className="read__status">Випусків поки немає.</p>}

      <ul className="read__list">
        {issues.map((issue) => (
          <li key={issue.id}>
            <Link className="read__card" to={`/read/${issue.number}`} aria-label={issue.title}>
              {issue.cover_url ? (
                <img className="read__cover" src={issue.cover_url} alt="" />
              ) : (
                <span className="read__cover placeholder-image" />
              )}
              <span className="read__label">{issueMonth(issue.published_on)}</span>
              {owned.has(issue.number) && <span className="read__owned">Придбано</span>}
            </Link>
          </li>
        ))}
      </ul>
    </PageLayout>
  )
}
