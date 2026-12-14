import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import type { PrinterScene } from './createPrinterScene'

/** Printed and open: for visitors who get no animation. */
const POSTER = '/images/printer-poster.webp'
/** Lid shut, nothing printed: matches the first live frame, shown while it loads. */
const IDLE_POSTER = '/images/printer-idle.webp'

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
      // Starts as soon as the stage appears, completes by the time its lower edge is on screen.
      const start = viewport * 0.95
      const end = Math.min(viewport * 0.5, Math.max(viewport * 0.1, viewport * 0.92 - height))
      const progress = (start - top) / (start - end)
      scene?.setProgress(progress)
      scene?.setFlow(window.scrollY)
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
      { rootMargin: '1500px 0px' },
    )
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      onScroll()
      scene?.setActive(visible)
    })
    nearby.observe(root)
    onScreen.observe(root)

    // Otherwise fetch it in the background, once the page itself has loaded.
    let timer = 0
    const warmUp = () => {
      timer = window.setTimeout(() => {
        if (!loading) void load()
      }, 800)
    }
    if (document.readyState === 'complete') warmUp()
    else window.addEventListener('load', warmUp, { once: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('load', warmUp)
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
      {(still || !ready) && (
        <img
          src={still ? POSTER : IDLE_POSTER}
          alt=""
          width={980}
          height={1202}
          decoding="async"
          fetchPriority="low"
          className="absolute inset-0 h-full w-full object-contain [mask-image:linear-gradient(to_right,black_88%,transparent)]"
        />
      )}
      <div
        ref={hostRef}
        className="absolute inset-0 [mask-image:linear-gradient(to_right,black_88%,transparent)]"
      />
    </div>
  )
}
