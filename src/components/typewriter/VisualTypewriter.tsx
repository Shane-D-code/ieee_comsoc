import { useEffect, useRef } from 'react'
import { useScrollTypewriter, DEFAULT_CONFIG } from './useScrollTypewriter'
import type { MotionValue } from 'motion/react'
import './VisualTypewriter.css'

interface VisualTypewriterProps {
  /** Current scroll progress (0 to 1) */
  scrollProgress: MotionValue<number> | number
  /** Whether user prefers reduced motion */
  reducedMotion: boolean
  /** Callback when sound is toggled */
  onSoundToggle?: (enabled: boolean) => void
}

export function VisualTypewriter({
  scrollProgress,
  reducedMotion,
  onSoundToggle,
}: VisualTypewriterProps) {
  const {
    refs,
    state,
    toggleSound,
  } = useScrollTypewriter(scrollProgress, DEFAULT_CONFIG, reducedMotion)

  const { stage, sheet, text, keys, typebar, fit, wrap } = refs
  const uiRef = useRef<HTMLDivElement>(null)
  const soundButtonRef = useRef<HTMLButtonElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const resizeTimeoutRef = useRef<number | null>(null)

  // Sync sound button
  useEffect(() => {
    if (soundButtonRef.current) {
      soundButtonRef.current.textContent = state.soundEnabled ? 'Sound on' : 'Sound off'
      soundButtonRef.current.setAttribute('aria-pressed', String(state.soundEnabled))
      soundButtonRef.current.classList.toggle('vt-on', state.soundEnabled)
    }
    onSoundToggle?.(state.soundEnabled)
  }, [state.soundEnabled, onSoundToggle])

  // Handle responsive scaling - similar to original HTML
  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current || !fit.current) return
      
      const containerWidth = containerRef.current.offsetWidth
      const containerHeight = containerRef.current.offsetHeight
      
      // Original dimensions: 576x882, but the stage is 576x662 (paper area)
      // Max scale of 2.4 from original
      const scaleX = (containerWidth - 20) / 576
      const scaleY = (containerHeight * 0.9) / 662
      const scale = Math.min(scaleX, scaleY, 2.4)
      
      fit.current.style.transform = `scale(${scale.toFixed(3)})`
      fit.current.style.transformOrigin = '50% 100%'
    }

    const handleResize = () => {
      if (resizeTimeoutRef.current) window.clearTimeout(resizeTimeoutRef.current)
      resizeTimeoutRef.current = window.setTimeout(updateScale, 50)
    }

    // Initial scale
    updateScale()
    
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (resizeTimeoutRef.current) window.clearTimeout(resizeTimeoutRef.current)
    }
  }, [])

  // Handle sound toggle
  const handleSoundClick = () => {
    toggleSound()
  }

  return (
    <div 
      ref={containerRef}
      className="visual-typewriter-container" 
      role="application" 
      aria-label="Visual Typewriter"
    >
      {/* Paper grain overlay */}
      <div className="vt-grain" aria-hidden="true" />
      {/* Top fade gradient */}
      <div className="vt-fade" aria-hidden="true" />

      {/* Main typewriter container */}
      <div ref={fit} className="vt-fit" id="vt-fit">
        <div ref={stage} className="vt-stage" id="vt-stage">
          {/* Typewriter body photograph */}
          <div className="vt-photo" id="vt-photo" aria-hidden="true" />

          {/* Paper wrapper and sheet */}
          <div ref={wrap} className="vt-wrap" id="vt-wrap">
            <div ref={sheet} className="vt-sheet" id="vt-sheet">
              <div ref={text} className="vt-text" id="vt-txt" role="log" aria-live="polite" aria-label="Typed content" />
            </div>
          </div>

          {/* Keys and typebar overlay */}
          <div className="vt-overlay" id="vt-ov" aria-hidden="true">
            <div ref={keys} className="vt-keys" id="vt-keys" />
            <div ref={typebar} className="vt-typebar" id="vt-tb">
              <div className="vt-arm" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* UI Controls - Sound only */}
      <div ref={uiRef} className="vt-ui" id="vt-ui" role="group" aria-label="Typewriter controls">
        <button
          ref={soundButtonRef}
          id="vt-snd"
          onClick={handleSoundClick}
          aria-pressed={state.soundEnabled}
          className={state.soundEnabled ? 'vt-on' : ''}
        >
          {state.soundEnabled ? 'Sound on' : 'Sound off'}
        </button>
      </div>

      {/* Preload fonts */}
      <link
        href="https://fonts.googleapis.com/css2?family=Special+Elite&family=Space+Mono:wght@400;700&display=swap"
        rel="stylesheet"
      />
    </div>
  )
}