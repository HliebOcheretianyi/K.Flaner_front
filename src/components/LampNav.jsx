import { Link } from 'react-router-dom'
import { SECTIONS } from '../site'
import { LAMP_BARS, LAMP_HOME, LAMP_LAYERS, LAMP_SLOT_SECTIONS, LAMP_SLOTS } from './lampGeometry'
import './LampNav.css'

function Rotated({ layer, className, children }) {
  const { width, height, deg } = layer.rotate
  return (
    <div className={`lamp__rotated ${className ?? ''}`} style={{ inset: layer.inset }}>
      <div className="lamp__rotated-inner" style={{ width, height, transform: `rotate(${deg}deg)` }}>
        {children}
      </div>
    </div>
  )
}

function Graphic({ src, pad }) {
  return (
    <div className="lamp__graphic" style={{ inset: pad ?? 0 }}>
      <img src={src} alt="" />
    </div>
  )
}

function Layer({ layer }) {
  const graphic = <Graphic src={layer.src} pad={layer.pad} />
  if (layer.rotate) return <Rotated layer={layer}>{graphic}</Rotated>
  return (
    <div className="lamp__layer" style={{ inset: layer.inset }}>
      {graphic}
    </div>
  )
}

function Bar({ bar }) {
  if (bar.rotate) {
    return (
      <Rotated layer={bar}>
        <div className="lamp__bar" />
      </Rotated>
    )
  }
  return <div className="lamp__layer lamp__bar" style={{ inset: bar.inset }} />
}

// Pages outside the five sections (login, cart…) give up the "Контакти" wire to "Читати".
function slotSections(current) {
  const replaced = current && current in SECTIONS ? current : 'contacts'
  return LAMP_SLOT_SECTIONS.map((key) => (key === replaced ? 'read' : key))
}

/** Street-lamp navigation shown on every inner page; `current` is the active section key. */
export default function LampNav({ current }) {
  return (
    <nav className="lamp" aria-label="Розділи сайту">
      {LAMP_LAYERS.map((layer) => (
        <Layer key={layer.name} layer={layer} />
      ))}
      {LAMP_BARS.map((bar, index) => (
        <Bar key={index} bar={bar} />
      ))}

      {slotSections(current).map((key, index) => {
        const section = SECTIONS[key]
        const slot = LAMP_SLOTS[index]
        return (
          <div key={key}>
            <div className="lamp__layer" style={{ inset: slot.dot }}>
              <img className="lamp__dot" src={section.dot} alt="" />
            </div>
            <Rotated layer={key === 'read' ? slot.readLabel : slot.label}>
              <Link className="lamp__link" to={section.path} style={{ '--accent': section.color }}>
                {section.label}
              </Link>
            </Rotated>
          </div>
        )
      })}

      <Rotated layer={LAMP_HOME.label}>
        <Link className="lamp__link lamp__link--home" to="/">
          Головна
        </Link>
      </Rotated>
      <Rotated layer={LAMP_HOME.arrow}>
        <Graphic src={LAMP_HOME.arrowSrc} pad={LAMP_HOME.arrow.pad} />
      </Rotated>
    </nav>
  )
}
