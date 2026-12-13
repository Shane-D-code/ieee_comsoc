import { motion } from 'motion/react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import type { NavTarget } from '../../data/navigation'

interface HeroSectionProps {
  onExplore: () => void
  onNavigate: (id: NavTarget) => void
}

export default function HeroSection({ onExplore, onNavigate }: HeroSectionProps) {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative min-h-[100svh] overflow-hidden bg-[#F9EEE2]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse 55% 45% at 72% 38%, rgba(102,137,181,0.10), transparent 70%),
            radial-gradient(ellipse 35% 30% at 20% 75%, rgba(217,196,165,0.22), transparent 70%)
          `,
        }}
      />

      <div className="container-shell relative flex min-h-[100svh] flex-col justify-center pb-16 pt-28 md:pt-32">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-8">
          <div className="max-w-3xl">
            <motion.button
              type="button"
              onClick={() => onNavigate('events')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group inline-flex items-center gap-3 border border-[#D9CFC0] bg-[#FFF9F2]/70 px-3.5 py-2 text-left backdrop-blur-sm transition-colors hover:border-[#4A6E9B]/60"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#C69A61]" aria-hidden="true" />
              <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#4A6E9B]">
                Phase Shift 2025
              </span>
              <span className="hidden font-mono text-[0.55rem] uppercase tracking-[0.16em] text-[#626B7C] sm:inline">
                19—20 Sep
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-[#4A6E9B] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </motion.button>

            <motion.h1
              id="hero-title"
              className="mt-7 font-display text-[clamp(3rem,11.5vw,7rem)] leading-[0.88] tracking-[-0.03em] text-[#1B3157]"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              IEEE
              <span className="mt-1 block italic text-[#4A6E9B] sm:mt-0 sm:ml-4 sm:inline">
                ComSoc
              </span>
            </motion.h1>

            <motion.div
              className="mt-8 flex items-center gap-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.45 }}
            >
              <span className="h-px w-12 shrink-0 bg-[#6689B5]/60" aria-hidden="true" />
              <p className="font-display text-xl leading-snug text-[#1B3157]/85 sm:text-2xl md:text-[1.7rem]">
                Connecting Minds, Advancing Technology.
              </p>
            </motion.div>

            <motion.p
              className="mt-7 max-w-xl text-[0.98rem] leading-8 text-[#42536C]"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              The IEEE Communication Society chapter at BMSCE — a community built around
              wireless systems, networks, and the ideas that carry signals forward.
            </motion.p>

            <motion.div
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                onClick={onExplore}
                className="group inline-flex items-center gap-3 border-b border-[#1B3157]/40 pb-2 font-mono text-[0.66rem] uppercase tracking-[0.24em] text-[#1B3157] transition-colors hover:border-[#1B3157]"
              >
                Explore the chapter
                <ArrowDown
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-1"
                  aria-hidden="true"
                />
              </button>
              <span className="hidden h-px w-14 bg-[#D9CFC0] sm:block" aria-hidden="true" />
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-[#626B7C]">
                Bengaluru · Student chapter
              </span>
            </motion.div>
          </div>

          <motion.div
            className="relative mx-auto hidden w-full max-w-[600px] md:block lg:max-w-none"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroInkIllustration />
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          aria-hidden="true"
        >
          <span className="font-mono text-[0.56rem] uppercase tracking-[0.35em] text-[#4A6E9B]">
            Scroll
          </span>
          <span className="h-10 w-px bg-gradient-to-b from-[#6689B5]/60 to-transparent" />
        </motion.div>
      </div>
    </section>
  )
}

function HeroInkIllustration() {
  return (
    <svg
      viewBox="0 0 760 560"
      role="img"
      aria-label="Ink illustration of mountains, clouds and a small communication tower"
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="inkWash" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6689B5" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#6689B5" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="inkWash2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1B3157" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#1B3157" stopOpacity="0.01" />
        </linearGradient>
        <filter id="cloudBlur" x="-10%" y="-20%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      <rect x="36" y="36" width="688" height="488" fill="none" stroke="#D9CFC0" strokeWidth="1" />
      <rect x="44" y="44" width="672" height="472" fill="none" stroke="#D9CFC0" strokeWidth="0.5" opacity="0.6" />

      <circle cx="545" cy="185" r="88" fill="#6689B5" opacity="0.07" />
      <circle cx="545" cy="185" r="54" fill="#6689B5" opacity="0.06" />
      <circle cx="545" cy="185" r="2.5" fill="#C69A61" opacity="0.7" />

      <path
        d="M70 410 L150 310 L220 355 L310 270 L390 340 L470 290 L560 345 L640 300 L700 340 L700 470 L70 470 Z"
        fill="url(#inkWash)"
      />
      <path
        d="M70 410 L150 310 L220 355 L310 270 L390 340 L470 290 L560 345 L640 300 L700 340"
        fill="none"
        stroke="#6689B5"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />

      <path
        d="M70 455 L165 365 L245 400 L340 330 L430 392 L525 345 L620 392 L700 365 L700 490 L70 490 Z"
        fill="url(#inkWash2)"
      />
      <path
        d="M70 455 L165 365 L245 400 L340 330 L430 392 L525 345 L620 392 L700 365"
        fill="none"
        stroke="#1B3157"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.35"
      />

      <path
        d="M90 470 C180 462, 260 476, 360 468 C460 460, 560 474, 680 466"
        fill="none"
        stroke="#1B3157"
        strokeWidth="0.8"
        opacity="0.25"
      />

      <g transform="translate(332, 292)" opacity="0.88">
        <rect x="28" y="126" width="88" height="28" fill="#F9EEE2" stroke="#1B3157" strokeWidth="0.8" />
        <rect x="40" y="98" width="64" height="30" fill="#FFF9F2" stroke="#1B3157" strokeWidth="0.8" />
        <rect x="52" y="74" width="40" height="26" fill="#F9EEE2" stroke="#1B3157" strokeWidth="0.8" />
        <path d="M18 126 L72 98 L126 126 Z" fill="none" stroke="#1B3157" strokeWidth="1" />
        <path d="M32 98 L72 74 L112 98 Z" fill="none" stroke="#1B3157" strokeWidth="0.9" />
        <path d="M46 74 L72 54 L98 74 Z" fill="none" stroke="#1B3157" strokeWidth="0.9" />
        <line x1="72" y1="54" x2="72" y2="40" stroke="#1B3157" strokeWidth="0.8" />
        <circle cx="72" cy="37" r="2" fill="none" stroke="#C69A61" strokeWidth="0.8" />
        <rect x="63" y="136" width="18" height="18" rx="9" fill="none" stroke="#6689B5" strokeWidth="0.8" />
        <path d="M18 126 Q10 122 8 128" fill="none" stroke="#6689B5" strokeWidth="0.9" />
        <path d="M126 126 Q134 122 136 128" fill="none" stroke="#6689B5" strokeWidth="0.9" />
      </g>

      <g transform="translate(545, 185)" fill="none" stroke="#6689B5" strokeLinecap="round">
        <path d="M-30 18 A35 35 0 0 1 30 18" strokeWidth="0.9" opacity="0.55" />
        <path d="M-48 30 A58 58 0 0 1 48 30" strokeWidth="0.8" opacity="0.35" />
        <path d="M-66 42 A80 80 0 0 1 66 42" strokeWidth="0.7" opacity="0.22" />
        <line x1="0" y1="10" x2="0" y2="60" strokeWidth="0.7" opacity="0.35" />
        <circle cx="0" cy="8" r="2.5" fill="#F9EEE2" strokeWidth="0.8" opacity="0.8" />
      </g>

      <g filter="url(#cloudBlur)" fill="#FFF9F2">
        <ellipse cx="170" cy="150" rx="70" ry="18" opacity="0.7" />
        <ellipse cx="220" cy="160" rx="50" ry="14" opacity="0.55" />
        <ellipse cx="600" cy="120" rx="60" ry="16" opacity="0.5" />
        <ellipse cx="640" cy="132" rx="42" ry="12" opacity="0.4" />
      </g>

      <path
        d="M90 430 C150 420, 190 442, 250 432 C310 422, 360 440, 420 428 C480 416, 540 436, 600 426 C640 420, 660 428, 690 424"
        fill="none"
        stroke="#6689B5"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <circle cx="250" cy="432" r="2" fill="#6689B5" opacity="0.45" />
      <circle cx="420" cy="428" r="2" fill="#6689B5" opacity="0.45" />
      <circle cx="600" cy="426" r="2" fill="#6689B5" opacity="0.45" />

      <text
        x="70"
        y="520"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="9"
        fill="#4A6E9B"
        letterSpacing="4"
        opacity="0.9"
      >
        SIGNALS ACROSS DISTANCE
      </text>
      <line x1="260" y1="517" x2="690" y2="517" stroke="#D9CFC0" strokeWidth="0.8" />
    </svg>
  )
}
