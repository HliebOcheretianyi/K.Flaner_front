import ContentStatus from '../components/ContentStatus'
import PageLayout from '../components/PageLayout'
import PageSections from '../components/PageSections'
import { usePage } from '../state/content'
import './Join.css'

export default function Join() {
  const { data: page, loading, error } = usePage('join')

  return (
    <PageLayout section="join" title={page?.title ?? 'Як долучитися'}>
      <ContentStatus loading={loading} error={error} />
      {page && (
        <div className="join">
          <PageSections page={page} headingClass="join__heading" />
        </div>
      )}
    </PageLayout>
  )
}
