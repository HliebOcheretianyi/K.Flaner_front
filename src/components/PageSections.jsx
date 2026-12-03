import Markdown from './Markdown'
import './PageSections.css'

/** Sections of an admin-edited page: optional heading, Markdown body, optional picture; then the gallery. */
export default function PageSections({ page, headingClass = '', sectionClass = () => '' }) {
  return (
    <>
      {page.sections.map((section, index) => (
        <section key={index} className={`page-section ${sectionClass(section, index)}`}>
          {section.heading && <h2 className={`page-section__heading ${headingClass}`}>{section.heading}</h2>}
          <div className="page-section__body">
            <Markdown>{section.body}</Markdown>
          </div>
          {section.image_url && <img className="page-section__image" src={section.image_url} alt="" />}
        </section>
      ))}
      {page.gallery.length > 0 && (
        <ul className="page-gallery">
          {page.gallery.map((image) => (
            <li key={image.image_url}>
              <img src={image.image_url} alt={image.caption} />
              {image.caption && <span>{image.caption}</span>}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
