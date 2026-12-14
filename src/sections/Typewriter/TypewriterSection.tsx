import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion'
import { VisualTypewriter, initAudio, printedCount, STORY_LENGTH } from '../../components/typewriter'
import './TypewriterSection.css'

const pad = (n: number) => String(n).padStart(3, '0')

export default function TypewriterSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const reduced = usePrefersReducedMotion()
  const [soundEnabled, setSoundEnabled] = useState(false)

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })
  const ruleScale = useTransform(scrollYProgress, [0.14, 0.85], [0, 1])

  useMotionValueEvent(scrollYProgress, 'change', (progress) => {
    if (!reduced && countRef.current) countRef.current.textContent = pad(printedCount(progress))
  })

  useEffect(() => () => void audioContextRef.current?.close(), [])

  const toggleSound = () => {
    audioContextRef.current ??= initAudio()
    void audioContextRef.current.resume()
    setSoundEnabled((enabled) => !enabled)
  }

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-labelledby="story-title"
      data-typewriter
      className="relative bg-[#F9EEE2]"
      style={{ minHeight: reduced ? undefined : '220vh' }}
    >
      <div data-story-stage className={reduced ? 'story-stage' : 'story-stage story-stage--pinned'}>
        <div className="container-shell story-grid">
          <div className="story-intro">
            <p className="section-label">A note from the chapter</p>
            <h2
              id="story-title"
              className="mt-3 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:mt-5 lg:text-6xl"
            >
              Written in <br className="story-break" />
              <span className="italic text-[#4A6E9B]">signal &amp; ink.</span>
            </h2>
            <p className="story-lede mt-6 max-w-sm text-sm leading-7 text-[#626B7C]">
              Keep scrolling and the chapter&rsquo;s note types itself onto the page.
            </p>

            <div className="story-controls mt-4 border-t border-[#D9CFC0] pt-3 lg:mt-10 lg:max-w-sm lg:pt-5">
              <div className="flex items-center gap-4">
                <div className="relative h-px flex-1 overflow-hidden bg-[#D9CFC0]">
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-full origin-left bg-[#4A6E9B]"
                    style={{ scaleX: reduced ? 1 : ruleScale }}
                  />
                </div>
                <span className="shrink-0 font-mono text-[0.6rem] tracking-[0.18em] text-[#626B7C]">
                  <span ref={countRef} data-count className="tabular-nums text-[#1B3157]">
                    {reduced ? pad(STORY_LENGTH) : '000'}
                  </span>
                  {' / '}
                  {pad(STORY_LENGTH)}
                </span>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundEnabled}
                  className={`shrink-0 rounded-full border border-[#1B3157] px-4 py-2 font-mono text-[0.6rem] uppercase tracking-[0.16em] transition-colors ${
                    soundEnabled ? 'bg-[#1B3157] text-[#F9EEE2]' : 'text-[#1B3157] hover:bg-[#1B3157]/10'
                  }`}
                >
                  {soundEnabled ? 'Sound on' : 'Sound off'}
                </button>
              </div>
            </div>
          </div>

          <div className="story-machine">
            <VisualTypewriter
              scrollProgress={scrollYProgress}
              reducedMotion={reduced}
              audioContextRef={audioContextRef}
              soundEnabled={soundEnabled}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
