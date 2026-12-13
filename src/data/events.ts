/**
 * Events data — preserved from the original website.
 *
 * The source publishes one event. Archive photographs live in the gallery;
 * they are moments, not separate events, and never receive invented dates.
 */

export type ChapterEvent = {
  id: string
  title: string
  category: string
  description: string
  date?: string
  time?: string
  venue?: string
  registration?: string
}

export const featuredEvent: ChapterEvent = {
  id: 'phase-shift-2025',
  title: 'Phase Shift Event 2025',
  date: 'September 19–20, 2025',
  time: '10:00 AM – 4:00 PM',
  venue: 'BMSCE',
  category: 'Workshop',
  registration: 'Open to all engineering students',
  description:
    'Join us for an intensive hands-on workshop on technology and non-technical events.',
}
