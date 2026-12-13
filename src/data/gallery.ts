/**
 * Gallery data — the twenty event photographs from the original site.
 * Captions are preserved verbatim from the original gallery.
 */

export type GalleryImage = {
  id: string
  src: string
  alt: string
  category: string
}

export const galleryImages: GalleryImage[] = [
  { id: 'inauguration', src: 'inaugration.jpg', alt: 'Inauguration of IEEE ComSoc chapter at BMSCE', category: 'Inauguration' },
  { id: 'arvr-oasis', src: 'arvr-oasis.jpg', alt: 'AR-VR oasis', category: 'Technical' },
  { id: 'techno-social', src: 'techno-social.jpg', alt: 'Techno Social', category: 'Social' },
  { id: 'pace-up', src: 'pace-up.jpg', alt: 'Pace up, talk on internship', category: 'Workshop' },
  { id: 'electrotitan', src: 'electrotitan.jpg', alt: 'Electrotitan', category: 'Technical' },
  { id: 'handover', src: 'handover.jpg', alt: 'Handover ceremony', category: 'Ceremony' },
  { id: 'chronoclash', src: 'chronoclash.jpg', alt: 'Chronoclash, mystery room', category: 'Technical' },
  { id: 'recruitment-drive', src: 'recruitment-drive.jpg', alt: 'Recruitment drive', category: 'Outreach' },
  { id: 'brain-buzz', src: 'brain-buzz.jpg', alt: 'Brain Buzz, quiz on electric vehicles', category: 'Quiz' },
  { id: 'amp-up', src: 'amp-up.jpg', alt: 'Amp-Up forum', category: 'Technical' },
  { id: 'tech-talk', src: 'tech-talk.jpg', alt: 'Tech talk showdown', category: 'Technical' },
  { id: 'illuminate', src: 'illuminate.jpg', alt: 'Illuminate the enigma', category: 'Technical' },
  { id: 'circuit-surge', src: 'circuit-sage.jpg', alt: 'Circuit surge', category: 'Technical' },
  { id: 'gucci-green', src: 'gucci.jpg', alt: 'Gucci gone green', category: 'Social' },
  { id: 'satellite-tracking', src: 'real-time-satellite.jpg', alt: 'Real time satellite tracking for weather images', category: 'Technical' },
  { id: 'astral-escape', src: 'astral-escape.jpg', alt: 'Astral Escape: mission to the unknown', category: 'Technical' },
  { id: 'energy-arena', src: 'the-energy-event.jpg', alt: 'The energy arena', category: 'Technical' },
  { id: 'chronoclash-2', src: 'chronoclash-2.0.jpg', alt: 'Chronoclash 2.0', category: 'Technical' },
  { id: 'campus-showdown', src: 'campus-showdown.jpg', alt: 'Campus showdown', category: 'Technical' },
  { id: 'agm', src: 'agm.jpg', alt: 'Annual general meeting', category: 'Meeting' },
]
