import { useEffect, useRef, type RefObject } from 'react'
import { useScrollTypewriter, DEFAULT_CONFIG } from './useScrollTypewriter'
import type { MotionValue } from 'motion/react'
import './VisualTypewriter.css'

interface VisualTypewriterProps {
  /** Current scroll progress (0 to 1) */
  scrollProgress: MotionValue<number> | number
  /** Whether user prefers reduced motion */
  reducedMotion: boolean
  /** Audio context created by the sound button */
  audioContextRef: RefObject<AudioContext | null>
  soundEnabled: boolean
}

/** Part of the 576px artwork that must stay visible: the photo minus its soft edges. */
const FIT_WIDTH = 540
const FIT_HEIGHT = 816

export function VisualTypewriter({
  scrollProgress,
  reducedMotion,
  audioContextRef,
  soundEnabled,
}: VisualTypewriterProps) {
  const { refs } = useScrollTypewriter(
    scrollProgress,
    DEFAULT_CONFIG,
    reducedMotion,
    audioContextRef,
    soundEnabled,
  )
  const { stage, sheet, text, keys, typebar } = refs
  const containerRef = useRef<HTMLDivElement>(null)

  // Scale the machine to the space its column actually has
  useEffect(() => {
    const box = containerRef.current
    if (!box) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      const scale = Math.min(width / FIT_WIDTH, height / FIT_HEIGHT, 1.25)
      box.style.setProperty('--vt-scale', scale.toFixed(3))
    })
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      className="visual-typewriter-container"
      role="group"
      aria-label="Typewriter printing the chapter's note"
    >
      <div className="vt-fit">
        <div ref={stage} className="vt-stage">
          {/* Typewriter body photograph */}
          <div className="vt-photo" aria-hidden="true" />

          {/* Paper wrapper and sheet */}
          <div className="vt-wrap">
            <div ref={sheet} className="vt-sheet">
              <div ref={text} className="vt-text" role="log" aria-label="Typed content" />
            </div>
          </div>

          {/* Keys and typebar overlay */}
          <div className="vt-overlay" aria-hidden="true">
            <div ref={keys} className="vt-keys" />
            <div ref={typebar} className="vt-typebar">
              <div className="vt-arm" />
            </div>
          </div>
        </div>
      </div>

      {/* Preload fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Special+Elite&family=Space+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />
    </div>
  )
}
