import ContentStatus from '../components/ContentStatus'
import PageLayout from '../components/PageLayout'
import PageSections from '../components/PageSections'
import { usePage } from '../state/content'
import './About.css'

export default function About() {
  const { data: page, loading, error } = usePage('about')

  return (
    <PageLayout section="about" title={page?.title ?? 'Про нас'}>
      <ContentStatus loading={loading} error={error} />
      {page && (
        <div className="about">
          <PageSections page={page} headingClass="about__heading" />
        </div>
      )}
    </PageLayout>
  )
}
