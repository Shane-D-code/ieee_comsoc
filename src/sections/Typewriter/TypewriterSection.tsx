import { useCallback, useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { VisualTypewriter } from '../../components/typewriter'

const STORY_LINES = [
  'The IEEE Communication Society at BMS College of Engineering',
  'is a community built around signals, systems, and ideas.',
  '',
  'We bring together students drawn to wireless communications,',
  'networking, IoT, and emerging technologies —',
  'learning by building, questioning, and sharing.',
  '',
  'From workshops and technical talks to hackathons and conversations,',
  'we connect minds and advance technology, together.',
]

/** Newlines pace the typing but never receive ink; the counter counts glyphs. */
const VISIBLE_CHARS = STORY_LINES.reduce((total, line) => total + line.length, 0)

const LINE_STARTS: number[] = []
{
  let cursor = 0
  for (const line of STORY_LINES) {
    LINE_STARTS.push(cursor)
    cursor += line.length + 1
  }
}

export default function TypewriterSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = usePrefersReducedMotion()
  const soundEnabledRef = useRef(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  // Track scroll progress for the typewriter (0 to 1)
  const typewriterProgress = useTransform(scrollYProgress, [0, 1], [0, 1])

  // Progress bar for the left card
  const ruleScale = useTransform(scrollYProgress, [0.05, 0.92], [0, 1])
  const countRef = useRef<HTMLSpanElement>(null)

  // Sync sound state from typewriter
  const handleSoundToggle = useCallback((enabled: boolean) => {
    soundEnabledRef.current = enabled
  }, [])

  // We still keep the left card's TypewriterText for the progress indicator
  // but the MAIN story is now printed on the typewriter paper
  
  return (
    <section
      id="story"
      ref={sectionRef}
      aria-labelledby="story-title"
      data-typewriter
      className="relative bg-[#F9EEE2]"
      style={{ minHeight: reduced ? undefined : '200vh' }}
    >
      <div
        data-story-stage
        className={
          reduced
            ? 'py-24 md:py-32'
            : 'sticky top-0 flex min-h-[100svh] items-center overflow-hidden py-4 md:py-10 lg:py-16'
        }
      >
        <div className="container-shell grid gap-4 lg:grid-cols-[0.55fr_0.45fr] lg:items-center lg:gap-10">
          {/* LEFT COLUMN - Editorial introduction */}
          <div className="typewriter-story">
            <p className="section-label">A note from the chapter</p>
            <h2
              id="story-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl"
            >
              Written in
              <br />
              <span className="italic text-[#4A6E9B]">signal &amp; ink.</span>
            </h2>
            <p className="mt-6 hidden max-w-md text-sm leading-7 text-[#626B7C] md:block">
              Scroll to operate the typewriter. The story prints on the paper as you scroll.
            </p>

            {/* Progress indicator card - simplified */}
            <div className="mt-10 relative">
              <div className="border border-[#D9CFC0] bg-[#FFF9F2] p-4 shadow-[0_18px_50px_-30px_rgba(27,49,87,0.25)] sm:p-6 md:p-8">
                <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#E8DFD1] pb-3">
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.24em] text-[#4A6E9B]">
                    ComSoc / BMSCE
                  </span>
                  <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-[#626B7C]">
                    Bengaluru
                  </span>
                </div>

                {/* Progress bar */}
                <div className="flex items-center gap-4">
                  <div className="relative h-px flex-1 overflow-hidden bg-[#E8DFD1]">
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-full origin-left bg-[#4A6E9B]/70"
                      style={{ scaleX: reduced ? 1 : ruleScale }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-[0.55rem] uppercase tracking-[0.18em] text-[#626B7C]">
                    {reduced ? (
                      'Complete'
                    ) : (
                      <>
                        <span
                          ref={countRef}
                          data-count
                          className="tabular-nums text-[#1B3157]"
                        >
                          000
                        </span>
                        {' / '}
                        {String(VISIBLE_CHARS).padStart(3, '0')}
                      </>
                    )}
                  </span>
                </div>
                <p className="mt-3 font-mono text-[0.52rem] uppercase tracking-[0.22em] text-[#626B7C]">
                  {reduced ? 'IEEE ComSoc BMSCE' : 'Scroll to print'}
                </p>

                {/* Sound status */}
                <div className="mt-4 flex items-center gap-2 text-xs text-[#626B7C]">
                  <span className="font-mono uppercase tracking-[0.1em]">Sound:</span>
                  <span className={soundEnabledRef.current ? 'text-[#4A6E9B]' : 'text-[#626B7C]'}>
                    {soundEnabledRef.current ? 'On' : 'Off'}
                  </span>
                </div>
              </div>

              <div
                className="pointer-events-none absolute -bottom-2 -right-2 -z-10 h-full w-full border border-[#D9CFC0]/60 bg-[#F3EBDD]/50"
                aria-hidden="true"
              />
            </div>

            {/* Continue scroll indicator */}
            <div className="mt-8 flex items-center gap-2 text-[#626B7C] animate-bounce">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M12 5v14M19 12l-7 7-7-7" />
              </svg>
              <span className="font-mono text-xs uppercase tracking-[0.2em]">Keep scrolling</span>
            </div>
          </div>

          {/* RIGHT COLUMN - Visual Typewriter (scroll-driven) */}
          <div className="typewriter-visual relative">
            <VisualTypewriter
              scrollProgress={typewriterProgress}
              reducedMotion={reduced}
              onSoundToggle={handleSoundToggle}
            />
          </div>
        </div>
      </div>
    </section>
  )
}