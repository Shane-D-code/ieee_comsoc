import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { PrinterScene } from './createPrinterScene'
import { RIBBON_RED } from './ribbon'

const POSTER = '/images/printer-poster.webp'

/** Share of the scroll at which the ribbon reaches the bottom of the canvas. */
const ARRIVES_AT = 0.82

/** True when the visitor has asked the browser to save data. */
function savesData(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return Boolean(connection?.saveData)
}

/**
 * Scroll-driven 3D printer. Shows a still image for reduced motion, data saver,
 * missing WebGL or a failed load.
 */
export default function PrinterStage() {
  const reduced = usePrefersReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)
  const [arrived, setArrived] = useState(false)
  const still = reduced || failed || savesData()

  useEffect(() => {
    const root = rootRef.current
    const host = hostRef.current
    if (still || !root || !host) return

    let scene: PrinterScene | null = null
    let cancelled = false
    let loading = false
    let visible = false

    const onScroll = () => {
      const viewport = window.innerHeight
      const { top, height } = root.getBoundingClientRect()
      // Starts as the stage enters, completes by the time its lower edge is on screen.
      const start = viewport * 0.75
      const end = Math.min(viewport * 0.5, Math.max(viewport * 0.1, viewport * 0.92 - height))
      const progress = (start - top) / (start - end)
      setArrived(progress >= ARRIVES_AT)
      scene?.setProgress(progress)
    }

    const load = async () => {
      loading = true
      try {
        const { createPrinterScene } = await import('./createPrinterScene')
        if (cancelled) return
        const created = await createPrinterScene(host, () => setFailed(true))
        if (cancelled) {
          created.dispose()
          return
        }
        scene = created
        onScroll()
        scene.setActive(visible)
        setReady(true)
      } catch (error) {
        console.warn('Printer scene unavailable, showing the still image.', error)
        if (!cancelled) setFailed(true)
      }
    }

    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !loading) void load()
      },
      { rootMargin: '900px 0px' },
    )
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      onScroll()
      scene?.setActive(visible)
    })
    nearby.observe(root)
    onScreen.observe(root)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      cancelled = true
      nearby.disconnect()
      onScreen.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      scene?.dispose()
      setReady(false)
    }
  }, [still])

  return (
    <div
      ref={rootRef}
      role="img"
      aria-label="A vintage office printer feeding out a long red print of chapter photographs"
      data-printer={still ? 'still' : ready ? 'live' : 'loading'}
      className="relative aspect-[980/1202] w-full"
    >
      {still && (
        <img
          src={POSTER}
          alt=""
          width={980}
          height={1202}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-contain [mask-image:linear-gradient(to_right,black_88%,transparent)]"
        />
      )}
      <div
        ref={hostRef}
        className="absolute inset-0 [mask-image:linear-gradient(to_right,black_88%,transparent)]"
      />
      {/* flares the ribbon's edges out into the strip below */}
      <svg
        viewBox="0 0 980 1202"
        aria-hidden="true"
        className={[
          'pointer-events-none absolute inset-x-0 -bottom-px h-full w-full transition-opacity duration-500',
          still ? '' : arrived ? 'delay-500' : 'opacity-0',
        ].join(' ')}
      >
        <path
          fill={RIBBON_RED}
          d="M39 1150 C46 1182 30 1202 0 1202 L80 1202 L50 1190 Z M441 1150 C456 1184 490 1202 560 1202 L430 1202 L455 1185 Z"
        />
      </svg>
    </div>
  )
}
