export const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'events', label: 'Events' },
  { id: 'team', label: 'Team' },
  { id: 'sponsors', label: 'Sponsors' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Join' },
] as const

export type NavItem = (typeof NAV_ITEMS)[number]
export type NavTarget = NavItem['id'] | 'home'

/** Every scrollable landmark, in document order. */
export const SCROLL_SECTIONS = [
  'home',
  'about',
  'story',
  'events',
  'team',
  'constellation',
  'sponsors',
  'gallery',
  'contact',
] as const

/** Sub-sections share the highlight of their closest primary nav item. */
export const SECTION_PARENT: Record<(typeof SCROLL_SECTIONS)[number], NavTarget> = {
  home: 'home',
  about: 'about',
  story: 'about',
  events: 'events',
  team: 'team',
  constellation: 'team',
  sponsors: 'sponsors',
  gallery: 'gallery',
  contact: 'contact',
}
