import * as THREE from 'three'
import { PAPER } from './ribbon'

/**
 * Printed on the ribbon. The sheet repeats end to end, so the frames and holes
 * are spaced to tile without a seam while the print scrolls along it.
 */
const PHOTOS = [
  '/images/opt/brain-buzz-900.webp',
  '/images/opt/astral-escape-480.webp',
  '/images/opt/campus-showdown-480.webp',
  '/images/opt/the-energy-event-480.webp',
  '/images/opt/chronoclash-2.0-480.webp',
]

/** Duotone ink: shadows to highlights. */
const DARK = [26, 3, 3]
const INK = [204, 19, 11]

const WIDTH = 640
const HEIGHT = 2880
const FRAME_STEP = 1 / PHOTOS.length
const FRAME_HEIGHT = 0.17
const FIRST_FRAME = (FRAME_STEP - FRAME_HEIGHT) / 2
/** Red margin down each side, punched with sprocket holes like the strip below. */
const MARGIN = 66
const HOLE = { width: 28, height: 24, pitch: 48, inset: 18 }

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error(`Could not load ${src}`))
    image.src = src
  })
}

/** A single missing photo leaves a plain inked frame instead of failing the scene. */
export async function createPaperTexture(): Promise<THREE.CanvasTexture> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('2D canvas unavailable')
  context.fillStyle = `rgb(${INK.join(',')})`
  context.fillRect(0, 0, WIDTH, HEIGHT)

  const images = await Promise.allSettled(PHOTOS.map(loadImage))
  images.forEach((result, index) => {
    if (result.status !== 'fulfilled') return
    const image = result.value
    const top = Math.round((FIRST_FRAME + index * FRAME_STEP) * HEIGHT)
    const height = Math.round(FRAME_HEIGHT * HEIGHT)
    // object-fit: cover, inside the film margins
    const frameWidth = WIDTH - MARGIN * 2
    const scale = Math.max(frameWidth / image.width, height / image.height)
    const sw = frameWidth / scale
    const sh = height / scale
    context.fillStyle = '#2a0302'
    context.fillRect(MARGIN - 6, top - 6, frameWidth + 12, height + 12)
    context.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, MARGIN, top, frameWidth, height)

    const pixels = context.getImageData(MARGIN, top, frameWidth, height)
    const data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255
      const tone = Math.min(1, Math.max(0, (lum - 0.5) * 1.3 + 0.5))
      for (let c = 0; c < 3; c += 1) data[i + c] = DARK[c] + (INK[c] - DARK[c]) * tone
    }
    context.putImageData(pixels, MARGIN, top)
  })

  context.fillStyle = PAPER
  for (let y = 12; y < HEIGHT; y += HOLE.pitch) {
    for (const x of [HOLE.inset, WIDTH - HOLE.inset - HOLE.width]) {
      context.beginPath()
      context.roundRect(x, y, HOLE.width, HOLE.height, 6)
      context.fill()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false // glTF UV convention: canvas top = printer slot end
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
