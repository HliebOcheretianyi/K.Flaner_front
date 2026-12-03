import editor from '../assets/editor.png'
import facebook from '../assets/facebook.png'
import instagram from '../assets/instagram.png'
import telegram from '../assets/telegram.png'
import ContentStatus from '../components/ContentStatus'
import PageLayout from '../components/PageLayout'
import { useSiteInfo } from '../state/content'
import './Contacts.css'

// The design has icons for these three networks; any other link from the admin is shown as text.
const SOCIAL_ICONS = { instagram, facebook, telegram }

export default function Contacts() {
  const { data: site, loading, error } = useSiteInfo()

  return (
    <PageLayout section="contacts" title="Контакти">
      <ContentStatus loading={loading} error={error} what="контакти" />
      {site && (
        <div className="contacts">
          <div className="contacts__person">
            <div className="contacts__photo">
              <img src={editor} alt={site.chief_editor_name} />
            </div>
            <div className="contacts__details">
              <p>
                <strong>{site.chief_editor_name}</strong> — {site.chief_editor_role}
              </p>
              <p className="contacts__reach">
                <a href={`mailto:${site.email}`}>{site.email}</a>
                <br />
                <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
              </p>
            </div>
          </div>

          {site.socials.length > 0 && (
            <>
              <h2 className="contacts__socials-title">Наші соцмережі</h2>
              <ul className="contacts__socials">
                {site.socials.map((social) => {
                  const icon = SOCIAL_ICONS[social.name.toLowerCase()]
                  return (
                    <li key={social.url}>
                      <a href={social.url} target="_blank" rel="noreferrer" aria-label={social.name}>
                        {icon ? <img src={icon} alt="" /> : social.name}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </>
          )}
        </div>
      )}
    </PageLayout>
  )
}
