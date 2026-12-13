import * as THREE from 'three'

/**
 * Printed on the ribbon, listed from the printer slot outwards. Four frames leave
 * the far end plain red, where the ribbon joins the strip below the printer.
 */
const PHOTOS = [
  '/images/opt/brain-buzz-900.webp',
  '/images/opt/astral-escape-480.webp',
  '/images/opt/campus-showdown-480.webp',
  '/images/opt/the-energy-event-480.webp',
]

/** Duotone ink: shadows to highlights. */
const DARK = [26, 3, 3]
const INK = [204, 19, 11]

const WIDTH = 640
const HEIGHT = 2880
const FIRST_FRAME = 0.075
const FRAME_STEP = 0.178
const FRAME_HEIGHT = 0.16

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
    // object-fit: cover
    const scale = Math.max(WIDTH / image.width, height / image.height)
    const sw = WIDTH / scale
    const sh = height / scale
    context.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, top, WIDTH, height)

    const pixels = context.getImageData(0, top, WIDTH, height)
    const data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      const lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255
      const tone = Math.min(1, Math.max(0, (lum - 0.5) * 1.3 + 0.5))
      for (let c = 0; c < 3; c += 1) data[i + c] = DARK[c] + (INK[c] - DARK[c]) * tone
    }
    context.putImageData(pixels, 0, top)
  })

  const texture = new THREE.CanvasTexture(canvas)
  texture.flipY = false // glTF UV convention: canvas top = printer slot end
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
