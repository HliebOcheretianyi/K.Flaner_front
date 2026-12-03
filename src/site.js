import dotAbout from './assets/lamp/dot-about.svg'
import dotContacts from './assets/lamp/dot-contacts.svg'
import dotJoin from './assets/lamp/dot-join.svg'
import dotMerch from './assets/lamp/dot-merch.svg'
import dotRead from './assets/lamp/dot-read.svg'
import pillAbout from './assets/nav-about.svg'
import pillContacts from './assets/nav-contacts.svg'
import pillJoin from './assets/nav-join.svg'
import pillMerch from './assets/nav-merch.svg'
import pillRead from './assets/nav-read.svg'

export const SECTIONS = {
  about: { path: '/about', label: 'Про нас', color: '#4a8d5c', dot: dotAbout, pill: pillAbout },
  read: { path: '/read', label: 'Читати', color: '#8aa3b6', dot: dotRead, pill: pillRead },
  merch: { path: '/merch', label: 'Мерч', color: '#8e3a21', dot: dotMerch, pill: pillMerch },
  join: { path: '/join', label: 'Як долучитися', color: '#d1ad66', dot: dotJoin, pill: pillJoin },
  contacts: { path: '/contacts', label: 'Контакти', color: '#8e8e8e', dot: dotContacts, pill: pillContacts },
}

export const HOME_NAV_ORDER = ['about', 'read', 'merch', 'join', 'contacts']

