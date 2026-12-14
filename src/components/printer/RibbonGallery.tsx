import { useEffect, useRef } from 'react'
import type { GalleryImage } from '../../data/gallery'
import { fallbackSrc, imageInfo } from '../../data/imageManifest'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { drawRibbon, layoutRibbon, type FilmFrame, type RibbonLayout } from './filmRibbon'

const PER_ROW = 3
/** Film travel per pixel of page scroll. */
const SCROLL_GAIN = 0.55
/** Gentle movement while the page is still, in pixels and radians per second. */
const DRIFT = 9
const RIPPLE = 0.9

function frameOf(image: GalleryImage): FilmFrame {
  const info = imageInfo(image.src)
  const name = image.src.split('/').pop()?.replace(/\.[^.]+$/, '')
  const variant = info?.variants.includes(900) ? 900 : info?.variants[0]
  return {
    src: variant ? `/images/opt/${name}-${variant}.webp` : fallbackSrc(image.src),
    caption: image.alt,
    ratio: info ? info.width / info.height : 4 / 3,
  }
}

/**
 * The printer's ribbon carried on down the page as a waving film strip. The
 * photos travel along it with the page scroll and can be dragged sideways.
 * Sits flush under PrinterStage.
 */
export default function RibbonGallery({ images }: { images: GalleryImage[] }) {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!root || !canvas || !context) return

    const frames = images.map(frameOf)
    const rows: FilmFrame[][] = []
    for (let i = 0; i < frames.length; i += PER_ROW) rows.push(frames.slice(i, i + PER_ROW))

    const loaded = new Map<string, HTMLImageElement>()
    const drag = rows.map(() => 0)
    let layout: RibbonLayout | null = null
    let frameId = 0
    let visible = false
    let requested = false
    let disposed = false
    let scroll = window.scrollY
    let last = 0
    let elapsed = 0
    let drawnAt = 0
    let held: { row: number; x: number } | null = null

    const draw = () => {
      if (!layout) return
      const base = reduced ? 0 : scroll * SCROLL_GAIN + elapsed * DRIFT
      drawRibbon(context, layout, {
        travel: rows.map((_, index) => base + drag[index]),
        phase: reduced ? 0.6 : scroll * 0.007 + elapsed * RIPPLE,
      })
    }

    const build = () => {
      const width = root.clientWidth
      if (!width) return
      layout = layoutRibbon(width, rows, loaded, getComputedStyle(root).fontFamily)
      canvas.width = Math.ceil(width * layout.ratio)
      canvas.height = Math.ceil(layout.height * layout.ratio)
      canvas.style.height = `${layout.height}px`
      canvas.style.marginTop = `-${layout.overlap}px`
      draw()
    }

    const tick = (time: number) => {
      const delta = last ? Math.min((time - last) / 1000, 0.05) : 0
      last = time
      elapsed += delta
      // Ease towards the page position so the film glides rather than jumps.
      const gap = window.scrollY - scroll
      scroll += gap * (1 - Math.exp(-delta * 5))
      // Full rate while scrolling or dragging, about half for the idle drift.
      if (held || Math.abs(gap) > 1 || time - drawnAt > 30) {
        drawnAt = time
        draw()
      }
      frameId = requestAnimationFrame(tick)
    }

    const run = () => {
      cancelAnimationFrame(frameId)
      last = 0
      if (visible && !reduced) frameId = requestAnimationFrame(tick)
    }

    const load = () => {
      requested = true
      for (const frame of frames) {
        const image = new Image()
        image.onload = () => {
          if (disposed) return
          loaded.set(frame.src, image)
          build()
        }
        image.src = frame.src
      }
    }

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !requested) load()
      },
      { rootMargin: '700px 0px' },
    )
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) scroll = window.scrollY
      run()
    })
    const resize = new ResizeObserver(() => {
      if (root.clientWidth !== layout?.width) build()
    })

    const down = (event: PointerEvent) => {
      if (!layout) return
      const y = event.clientY - canvas.getBoundingClientRect().top
      const row = layout.rows.findIndex((item) => y >= item.top - layout!.overlap && y <= item.top + item.height)
      if (row < 0) return
      held = { row, x: event.clientX }
      canvas.setPointerCapture(event.pointerId)
    }
    const move = (event: PointerEvent) => {
      if (!held) return
      const dx = event.clientX - held.x
      held.x = event.clientX
      // Odd rows are drawn running the other way.
      drag[held.row] += held.row % 2 === 0 ? -dx : dx
      if (reduced) draw()
    }
    const up = () => {
      held = null
    }

    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    build()
    void document.fonts.ready.then(() => !disposed && build())
    nearby.observe(root)
    onScreen.observe(root)
    resize.observe(root)

    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      nearby.disconnect()
      onScreen.disconnect()
      resize.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
    }
  }, [images, reduced])

  return (
    <div ref={rootRef} className="relative">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="relative block w-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      <ul className="sr-only" aria-label="Photographs from the archive">
        {images.map((image) => (
          <li key={image.id}>{image.alt}</li>
        ))}
      </ul>
    </div>
  )
}
