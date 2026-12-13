/**
 * Responsive image manifest — generated from the optimised WebP derivatives.
 * Each entry records the source dimensions and the widths that exist in
 * /public/images/opt. Regenerate from the original assets when they change.
 */

export type ImageInfo = {
  readonly width: number
  readonly height: number
  readonly variants: readonly number[]
}

export const imageManifest: Record<string, ImageInfo> = {
  'agm.jpg': { width: 919, height: 1247, variants: [480, 900] },
  'amp-up.jpg': { width: 1600, height: 1265, variants: [480, 900, 1400] },
  'arvr-oasis.jpg': { width: 1500, height: 1330, variants: [480, 900, 1400] },
  'astral-escape.jpg': { width: 1600, height: 1204, variants: [480, 900, 1400] },
  'brain-buzz.jpg': { width: 975, height: 577, variants: [480, 900] },
  'campus-showdown.jpg': { width: 1600, height: 847, variants: [480, 900, 1400] },
  'chairperson.jpg': { width: 1080, height: 1080, variants: [480, 900] },
  'chronoclash-2.0.jpg': { width: 1600, height: 1355, variants: [480, 900, 1400] },
  'chronoclash.jpg': { width: 1600, height: 1031, variants: [480, 900, 1400] },
  'circuit-sage.jpg': { width: 1600, height: 1160, variants: [480, 900, 1400] },
  'comsoclogo.jpg': { width: 720, height: 720, variants: [480] },
  'electrotitan.jpg': { width: 1267, height: 1600, variants: [480, 900] },
  'faculty-coordinator.jpg': { width: 1080, height: 1080, variants: [480, 900] },
  'gucci.jpg': { width: 1600, height: 917, variants: [480, 900, 1400] },
  'handover.jpg': { width: 1600, height: 897, variants: [480, 900, 1400] },
  'illuminate.jpg': { width: 1600, height: 1297, variants: [480, 900, 1400] },
  'inaugration.jpg': { width: 1599, height: 1548, variants: [480, 900, 1400] },
  'pace-up.jpg': { width: 1600, height: 699, variants: [480, 900, 1400] },
  'real-time-satellite.jpg': { width: 1600, height: 1004, variants: [480, 900, 1400] },
  'recruitment-drive.jpg': { width: 1600, height: 1344, variants: [480, 900, 1400] },
  'secretary.jpg': { width: 1080, height: 1080, variants: [480, 900] },
  'student-activities-coordinator.jpg': { width: 1080, height: 1080, variants: [480, 900] },
  'sujay.jpg': { width: 381, height: 132, variants: [] },
  'tech-talk.jpg': { width: 1600, height: 989, variants: [480, 900, 1400] },
  'techno-social.jpg': { width: 1600, height: 1248, variants: [480, 900, 1400] },
  'the-energy-event.jpg': { width: 1600, height: 1183, variants: [480, 900, 1400] },
  'treasurer.jpg': { width: 1080, height: 1080, variants: [480, 900] },
  'vice-chairperson.jpg': { width: 1080, height: 1080, variants: [480, 900] },
}

export function imageInfo(src: string): ImageInfo | undefined {
  const file = src.split('/').pop() ?? src
  return imageManifest[file]
}

export function imageBase(src: string): string {
  return (src.split('/').pop() ?? src).replace(/\.(jpe?g|png|webp)$/i, '')
}

export function webpSrcSet(src: string): string {
  const info = imageInfo(src)
  if (!info || info.variants.length === 0) return ''
  const base = imageBase(src)
  return info.variants.map((w) => `/images/opt/${base}-${w}.webp ${w}w`).join(', ')
}

export function fallbackSrc(src: string): string {
  return src.startsWith('/') ? src : `/images/${src}`
}
