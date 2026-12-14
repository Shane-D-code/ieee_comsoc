import { useCallback, useEffect, useRef, type RefObject } from 'react'
import type { TypewriterConfig, KeyMap } from './types'
import type { MotionValue } from 'motion/react'

/** Default typewriter configuration matching the original HTML */
export const DEFAULT_CONFIG: TypewriterConfig = {
  imageWidth: 576,
  imageHeight: 362,
  paperWidth: 297,
  paperHeight: 564,
  charWidth: 9.6,
  charsPerLine: Math.floor((297 - 48) / 9.6), // 25 characters per line
  lineHeight: 22,
}

/** Story content for the scroll-driven experience */
export const SCROLL_STORY = `The IEEE Communication Society at BMS College of Engineering is a community built around signals, systems, and ideas.

We bring together students drawn to wireless communications, networking, IoT, and emerging technologies — learning by building, questioning, and sharing.

From workshops and technical talks to hackathons and conversations, we connect minds and advance technology, together.`

/** Key layout matching the original HTML - detected from photograph */
const KEY_ROWS = [
  { chars: '1234567890-=`', y: 191, xs: [133, 159, 184, 210, 235, 261, 286, 312, 337, 363, 388, 414, 440] },
  { chars: 'QWERTYUIOP[]', y: 213, xs: [144, 170, 196, 221, 247, 273, 299, 324, 350, 376, 401, 426] },
  { chars: "ASDFGHJKL;\\'", y: 235, xs: [149, 175, 200, 226, 253, 278, 304, 331, 357, 382, 408, 434] },
  { chars: 'ZXCVBNM,./?', y: 257, xs: [159, 185, 212, 238, 264, 290, 316, 342, 368, 394, 420] },
]

/** Fallback key mappings for shifted characters */
const FALLBACK_MAP: Record<string, string> = {
  '>': '.',
  '<': ',',
  ':': ';',
  '!': '1',
  '"': "'",
  '(': '9',
  ')': '0',
  '&': '7',
  '_': '-',
  '+': '=',
  '·': '.',
  '—': '-',
  '@': '2',
  '#': '3',
  '$': '4',
  '%': '5',
  '*': '8',
}

const LETTERS = 'QWERTYUIOPASDFGHJKLZXCVBNM'

/**
 * Build the key map from the key rows configuration
 */
function buildKeyMap(keysContainer: HTMLElement, _config: TypewriterConfig): KeyMap {
  const keyMap: KeyMap = {}
  const keyWidth = 18
  const keyHeight = 10

  KEY_ROWS.forEach((row) => {
    row.xs.forEach((x, i) => {
      const char = row.chars[i]
      const key = document.createElement('div')
      key.className = 'vt-key'
      key.style.cssText = `left:${x - 1}px;top:${row.y - 1}px;width:${keyWidth + 2}px;height:${keyHeight + 4}px`

      const cap = document.createElement('div')
      cap.className = 'vt-cap'
      cap.style.backgroundPosition = `-${x - 1}px -${row.y - 1}px`
      key.appendChild(cap)
      keysContainer.appendChild(key)

      keyMap[char] = { element: key, centerX: x + keyWidth / 2 }
    })
  })

  // Space bar
  const spaceKey = document.createElement('div')
  spaceKey.className = 'vt-key'
  spaceKey.style.cssText = `left:158px;top:287px;width:274px;height:14px`
  const spaceCap = document.createElement('div')
  spaceCap.className = 'vt-cap'
  spaceCap.style.backgroundPosition = `-158px -287px`
  spaceKey.appendChild(spaceCap)
  keysContainer.appendChild(spaceKey)
  keyMap[' '] = { element: spaceKey, centerX: 159 + 272 / 2 }

  return keyMap
}

/**
 * Find the appropriate key for a character
 */
function findKey(char: string, keyMap: KeyMap): { element: HTMLElement; centerX: number } | null {
  const upper = char.toUpperCase()
  if (keyMap[upper]) return keyMap[upper]
  if (FALLBACK_MAP[upper] && keyMap[FALLBACK_MAP[upper]]) return keyMap[FALLBACK_MAP[upper]]
  // Random letter fallback
  const randomLetter = LETTERS[Math.floor(Math.random() * LETTERS.length)]
  return keyMap[randomLetter] || null
}

/**
 * Wrap text to fit within character limit per line
 */
function wrapText(text: string, charsPerLine: number): string[] {
  const lines: string[] = []
  text.split('\n').forEach((paragraph) => {
    const leading = paragraph.match(/^ */)?.[0] || ''
    const words = paragraph.trim().split(/\s+/).filter(Boolean)
    if (!words.length) {
      lines.push('')
      return
    }
    let current = leading
    let empty = true
    words.forEach((word) => {
      const candidate = empty ? current + word : current + ' ' + word
      if (candidate.length > charsPerLine && !empty) {
        lines.push(current)
        current = leading + word
      } else {
        current = candidate
      }
      empty = false
    })
    lines.push(current)
  })
  return lines
}

/**
 * Initialize Web Audio API for sound effects
 */
export function initAudio(): AudioContext {
  const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ac = new AudioContextClass()

  // Create noise buffer for key clicks
  const buffer = ac.createBuffer(1, ac.sampleRate * 0.06, ac.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3)
  }
  ;(ac as AudioContext & { noiseBuffer: AudioBuffer }).noiseBuffer = buffer

  return ac
}

/**
 * Play key click sound
 */
function playClick(ac: AudioContext, isSpace: boolean): void {
  const t = ac.currentTime
  const noiseBuffer = (ac as AudioContext & { noiseBuffer: AudioBuffer }).noiseBuffer

  // Noise burst
  const noiseSource = ac.createBufferSource()
  noiseSource.buffer = noiseBuffer
  const noiseFilter = ac.createBiquadFilter()
  noiseFilter.type = 'bandpass'
  noiseFilter.frequency.value = (isSpace ? 900 : 1500) + Math.random() * 900
  const noiseGain = ac.createGain()
  noiseGain.gain.value = 0.55
  noiseSource.connect(noiseFilter).connect(noiseGain).connect(ac.destination)
  noiseSource.start(t)

  // Tone
  const osc = ac.createOscillator()
  const oscGain = ac.createGain()
  osc.frequency.setValueAtTime(isSpace ? 90 : 150, t)
  osc.frequency.exponentialRampToValueAtTime(50, t + 0.05)
  oscGain.gain.setValueAtTime(0.35, t)
  oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06)
  osc.connect(oscGain).connect(ac.destination)
  osc.start(t)
  osc.stop(t + 0.07)
}

/**
 * Play bell sound (end of line)
 */
function playBell(ac: AudioContext): void {
  const t = ac.currentTime
  ;[2350, 3520].forEach((freq, i) => {
    const osc = ac.createOscillator()
    const gain = ac.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(i === 0 ? 0.16 : 0.08, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 1)
    osc.connect(gain).connect(ac.destination)
    osc.start(t)
    osc.stop(t + 1.05)
  })
  for (let i = 0; i < 7; i++) {
    setTimeout(() => playClick(ac, true), i * 38)
  }
}

/**
 * Scroll progress phases for the typewriter experience
 */
export const SCROLL_PHASES = {
  PAPER_FEED: { start: 0, end: 0.14 },   // Paper feeds into position
  PRINTING: { start: 0.14, end: 0.85 },  // Story prints progressively
} as const

/** Every glyph of the wrapped story, with the line it belongs to. */
const STORY_GLYPHS = wrapText(SCROLL_STORY, DEFAULT_CONFIG.charsPerLine).flatMap(
  (line, lineIndex) => Array.from(line, (char) => ({ char, lineIndex })),
)
export const STORY_LENGTH = STORY_GLYPHS.length

/** Number of story glyphs on the paper at a given scroll progress. */
export function printedCount(progress: number): number {
  const { start, end } = SCROLL_PHASES.PRINTING
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)))
  return Math.round(t * STORY_LENGTH)
}

function createChar(char: string): HTMLSpanElement {
  const span = document.createElement('span')
  span.className = 'vt-char'
  span.textContent = char === ' ' ? '\u00a0' : char
  span.style.opacity = (0.72 + Math.random() * 0.26).toFixed(2)
  span.style.transform = `translateY(${(Math.random() - 0.5) * 1.4}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`
  return span
}

/**
 * Custom hook for the scroll-driven visual typewriter
 * 
 * This hook accepts scroll progress (0-1) and drives all animations from it.
 * No autoplay - everything is controlled by scroll.
 */
export function useScrollTypewriter(
  scrollProgress: MotionValue<number> | number, // 0 to 1
  config: TypewriterConfig = DEFAULT_CONFIG,
  reducedMotion: boolean = false,
  audioContextRef: RefObject<AudioContext | null>,
  soundEnabled: boolean = false,
) {
  const stageRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const keysRef = useRef<HTMLDivElement>(null)
  const typebarRef = useRef<HTMLDivElement>(null)

  const keyMapRef = useRef<KeyMap>({})
  const lineElRef = useRef<HTMLDivElement | null>(null)
  const shakeTimeoutRef = useRef<number | null>(null)
  /** How many story glyphs are currently on the paper. */
  const printedRef = useRef(0)

  // Initialize key map when keys container is available
  useEffect(() => {
    if (keysRef.current && Object.keys(keyMapRef.current).length === 0) {
      keyMapRef.current = buildKeyMap(keysRef.current, config)
    }
  }, [config])

  /** The audio context to play through, or null while sound is off. */
  const audio = useCallback(
    () => (soundEnabled ? audioContextRef.current : null),
    [soundEnabled, audioContextRef],
  )

  // Create a new line element
  const newLine = useCallback((first = false) => {
    if (!textRef.current) return
    const line = document.createElement('div')
    line.className = 'vt-line'
    textRef.current.appendChild(line)
    lineElRef.current = line

    if (!first && !reducedMotion) {
      const ac = audio()
      if (ac) playBell(ac)
      line.animate(
        [{ transform: 'translateY(22px)' }, { transform: 'translateY(0)' }],
        { duration: 170, easing: 'ease-out' }
      )
    }
  }, [reducedMotion, audio])

  // Trigger key press animation and typebar strike
  const hitKey = useCallback(
    (char: string) => {
      const keyInfo = findKey(char, keyMapRef.current)
      if (!keyInfo) return

      // Key press animation
      keyInfo.element.classList.add('vt-dn')
      setTimeout(() => keyInfo.element.classList.remove('vt-dn'), 75)

      // Sound
      const ac = audio()
      if (ac) playClick(ac, char === ' ')

      if (reducedMotion) return

      // Typebar animation
      const cx = 215 + (keyInfo.centerX - 133) / 307 * 160 - 177
      if (typebarRef.current) {
        const arm = typebarRef.current.querySelector('.vt-arm') as HTMLElement
        if (arm) {
          arm.style.left = `${cx}px`
          arm.animate(
            [
              { transform: 'scaleY(0) rotate(0deg)' },
              { transform: `scaleY(1) rotate(${(keyInfo.centerX - 286) / 60}deg)`, offset: 0.45 },
              { transform: 'scaleY(0) rotate(0deg)' },
            ],
            { duration: 115 }
          )
        }
      }

      // Stage shake
      if (stageRef.current) {
        const sx = ((Math.random() - 0.5) * 1.4).toFixed(2)
        const sy = (Math.random() * 0.9).toFixed(2)
        stageRef.current.style.setProperty('--sx', `${sx}px`)
        stageRef.current.style.setProperty('--sy', `${sy}px`)

        if (shakeTimeoutRef.current) window.clearTimeout(shakeTimeoutRef.current)
        shakeTimeoutRef.current = window.setTimeout(() => {
          stageRef.current!.style.setProperty('--sx', '0px')
          stageRef.current!.style.setProperty('--sy', '0px')
        }, 45)
      }
    },
    [audio, reducedMotion]
  )

  // Type a single character (keyboard input)
  const typeChar = useCallback(
    (char: string) => {
      if (!lineElRef.current) newLine(true)
      if (lineElRef.current && lineElRef.current.children.length >= config.charsPerLine) {
        newLine()
      }
      const span = createChar(char)
      span.dataset.free = 'true'
      lineElRef.current?.appendChild(span)
      hitKey(char)
    },
    [config.charsPerLine, hitKey, newLine]
  )

  // Visitors can type on the machine while it is on screen. Form fields,
  // controls and the Space/Enter keys are left to the page.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1 || e.key === ' ') return
      if (e.target !== document.body) return
      const box = stageRef.current?.getBoundingClientRect()
      if (!box || box.bottom < window.innerHeight * 0.5 || box.top > window.innerHeight * 0.5) return
      typeChar(e.key)
      e.preventDefault()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [typeChar])

  // Bring the paper in line with the scroll position, in either direction
  const applyScrollProgress = useCallback((progress: number) => {
    const sheet = sheetRef.current
    const text = textRef.current
    if (!sheet || !text) return

    const { PAPER_FEED } = SCROLL_PHASES
    const value = reducedMotion ? 1 : progress
    const feed = Math.min(1, Math.max(0, value / PAPER_FEED.end))
    // Keep a strip of paper showing so the machine never looks empty
    sheet.style.transform = `translateY(${(1 - feed) * 72}%)`

    const target = printedCount(value)
    let printed = printedRef.current
    if (target === printed) return
    text.querySelectorAll('[data-free]').forEach((el) => el.remove())

    while (printed > target) {
      printed -= 1
      const line = text.children[STORY_GLYPHS[printed].lineIndex]
      line?.lastElementChild?.remove()
    }
    // Only the most recent few strikes animate and click
    const strikeFrom = target - 3
    while (printed < target) {
      const { char, lineIndex } = STORY_GLYPHS[printed]
      while (text.children.length <= lineIndex) {
        newLine(text.children.length === 0 || printed < strikeFrom)
      }
      text.children[lineIndex].appendChild(createChar(char))
      if (printed >= strikeFrom && !reducedMotion) hitKey(char)
      printed += 1
    }
    // Drop lines that are now below the last printed glyph
    const lastLine = target === 0 ? -1 : STORY_GLYPHS[target - 1].lineIndex
    while (text.children.length > lastLine + 1) text.lastElementChild?.remove()
    lineElRef.current = text.lastElementChild as HTMLDivElement | null
    printedRef.current = target
  }, [hitKey, newLine, reducedMotion])

  // Handle scroll progress - works with both MotionValue and plain number
  useEffect(() => {
    if (typeof scrollProgress === 'object' && 'on' in scrollProgress) {
      applyScrollProgress(scrollProgress.get())
      return scrollProgress.on('change', applyScrollProgress)
    }
    applyScrollProgress(scrollProgress)
  }, [scrollProgress, applyScrollProgress])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (shakeTimeoutRef.current) window.clearTimeout(shakeTimeoutRef.current)
    }
  }, [])

  return {
    refs: {
      stage: stageRef,
      sheet: sheetRef,
      text: textRef,
      keys: keysRef,
      typebar: typebarRef,
    },
    typeChar,
    newLine,
  }
}
