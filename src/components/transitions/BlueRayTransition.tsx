import { useEffect } from 'react'
import { motion } from 'motion/react'

export type RayPhase = 'idle' | 'cover' | 'reveal'

interface BlueRayTransitionProps {
  phase: RayPhase
  reduced: boolean
  onCovered: () => void
  onDone: () => void
}

/**
 * A narrow ink-blue edge leading a paper-coloured sheet across the viewport.
 * The sheet covers the scroll jump, then leaves from the opposite edge.
 * Timing is explicit so the hand-off never depends on animation callbacks.
 */
const SHEET = {
  hidden: 'polygon(-36% 0%, -24% 0%, -40% 100%, -52% 100%)',
  covered: 'polygon(-12% 0%, 118% 0%, 104% 100%, -26% 100%)',
  gone: 'polygon(112% 0%, 126% 0%, 116% 100%, 102% 100%)',
} as const

const RIM_LEFT = {
  hidden: 'polygon(-36% 0%, -32% 0%, -48% 100%, -52% 100%)',
  covered: 'polygon(-12% 0%, -8% 0%, -22% 100%, -26% 100%)',
  gone: 'polygon(112% 0%, 116% 0%, 106% 100%, 102% 100%)',
} as const

const RIM_RIGHT = {
  hidden: 'polygon(-28% 0%, -24% 0%, -40% 100%, -44% 100%)',
  covered: 'polygon(114% 0%, 118% 0%, 104% 100%, 100% 100%)',
  gone: 'polygon(122% 0%, 126% 0%, 116% 100%, 112% 100%)',
} as const

export default function BlueRayTransition({
  phase,
  reduced,
  onCovered,
  onDone,
}: BlueRayTransitionProps) {
  useEffect(() => {
    if (phase === 'cover') {
      const timer = window.setTimeout(onCovered, reduced ? 90 : 450)
      return () => window.clearTimeout(timer)
    }
    if (phase === 'reveal') {
      const timer = window.setTimeout(onDone, reduced ? 170 : 570)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [phase, reduced, onCovered, onDone])

  if (phase === 'idle') return null

  if (reduced) {
    return (
      <div
        aria-hidden="true"
        data-ray={phase}
        className="pointer-events-none fixed inset-0 z-[120]"
      >
        <motion.div
          className="absolute inset-0 bg-[#F9EEE2]"
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === 'cover' ? 1 : 0 }}
          transition={{ duration: phase === 'cover' ? 0.13 : 0.17, ease: 'easeInOut' }}
        >
          <RayMark phase={phase} />
        </motion.div>
      </div>
    )
  }

  const cover = phase === 'cover'
  const sheetClip = cover ? SHEET.covered : SHEET.gone
  const leftClip = cover ? RIM_LEFT.covered : RIM_LEFT.gone
  const rightClip = cover ? RIM_RIGHT.covered : RIM_RIGHT.gone
  const duration = cover ? 0.44 : 0.56

  return (
    <div
      aria-hidden="true"
      data-ray={phase}
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      <motion.div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 110% at 18% 0%, #FFF9F2 0%, #F9EEE2 52%, #F1E5D5 100%)',
          willChange: 'clip-path',
        }}
        initial={{ clipPath: SHEET.hidden }}
        animate={{ clipPath: sheetClip }}
        transition={{ duration, ease: [0.76, 0, 0.24, 1] }}
      >
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />
      </motion.div>

      {/* The left rim becomes the leading edge as the sheet leaves to the right. */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to left, rgba(74,110,155,0) 0%, #4A6E9B 58%, #D7E3F2 100%)',
          willChange: 'clip-path',
        }}
        initial={{ clipPath: RIM_LEFT.hidden }}
        animate={{ clipPath: leftClip }}
        transition={{ duration, ease: [0.76, 0, 0.24, 1] }}
      />

      <motion.div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, rgba(74,110,155,0) 0%, #4A6E9B 58%, #D7E3F2 100%)',
          willChange: 'clip-path',
        }}
        initial={{ clipPath: RIM_RIGHT.hidden }}
        animate={{ clipPath: rightClip }}
        transition={{ duration, ease: [0.76, 0, 0.24, 1] }}
      />

      <div className="absolute inset-0 flex items-center justify-center">
        <RayMark phase={phase} />
      </div>
    </div>
  )
}

function RayMark({ phase }: { phase: Exclude<RayPhase, 'idle'> }) {
  const shown = phase === 'cover'
  return (
    <motion.div
      className="flex flex-col items-center text-[#1B3157]"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: shown ? 1 : 0, y: shown ? 0 : -6 }}
      transition={{ duration: 0.22, delay: shown ? 0.16 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.34em] text-[#4A6E9B]">IEEE</span>
        <span className="font-display text-2xl tracking-wide">ComSoc</span>
      </div>
      <span className="mt-3 h-px w-14 bg-[#4A6E9B]/45" aria-hidden="true" />
      <span className="mt-3 font-mono text-[0.54rem] uppercase tracking-[0.28em] text-[#626B7C]">
        BMSCE · Bengaluru
      </span>
    </motion.div>
  )
}
