import { useCallback, useEffect, useRef, useState } from 'react'
import type { TypewriterConfig, KeyMap, TypewriterState } from './types'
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
export const SCROLL_STORY = `The IEEE Communication Society at BMS College of Engineering

is a community built around signals, systems, and ideas.

We bring together students drawn to wireless communications,

networking, IoT, and emerging technologies —

learning by building, questioning, and sharing.

From workshops and technical talks to hackathons and conversations,

we connect minds and advance technology, together.`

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
function initAudio(): AudioContext {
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
  SETTLE: { start: 0, end: 0.1 },       // 0-10%: Typewriter settles
  PAPER_FEED: { start: 0.1, end: 0.25 }, // 10-25%: Paper feeds into position
  PRINTING: { start: 0.25, end: 0.8 },   // 25-80%: Story prints progressively
  COMPLETE: { start: 0.8, end: 1.0 },    // 80-100%: Final reveal
} as const

/**
 * Custom hook for the scroll-driven visual typewriter
 * 
 * This hook accepts scroll progress (0-1) and drives all animations from it.
 * No autoplay - everything is controlled by scroll.
 */
export function useScrollTypewriter(
  scrollProgress: MotionValue<number> | number, // 0 to 1
  config: TypewriterConfig = DEFAULT_CONFIG,
  reducedMotion: boolean = false
) {
  const stageRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const keysRef = useRef<HTMLDivElement>(null)
  const typebarRef = useRef<HTMLDivElement>(null)
  const fitRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const [state, setState] = useState<TypewriterState>({
    currentPage: 'story',
    isTyping: false,
    soundEnabled: false,
    reducedMotion,
  })

  const keyMapRef = useRef<KeyMap>({})
  const audioContextRef = useRef<AudioContext | null>(null)
  const lineElRef = useRef<HTMLDivElement | null>(null)
  const shakeTimeoutRef = useRef<number | null>(null)
  const resizeTimeoutRef = useRef<number | null>(null)
  
  // Track which characters have been "printed" to avoid re-triggering animations
  const printedCharsRef = useRef<Set<number>>(new Set())
  const lastLineCountRef = useRef(0)
  const lastCharIndexRef = useRef(-1)

  // Initialize key map when keys container is available
  useEffect(() => {
    if (keysRef.current && Object.keys(keyMapRef.current).length === 0) {
      keyMapRef.current = buildKeyMap(keysRef.current, config)
    }
  }, [config])

  // Handle resize - scale the typewriter to fit viewport
  useEffect(() => {
    const resize = () => {
      if (!fitRef.current) return
      const scale = Math.min(
        (window.innerWidth - 20) / config.imageWidth,
        2.4,
        window.innerHeight * 0.9 / 662
      )
      fitRef.current.style.transform = `translateX(-50%) scale(${scale.toFixed(3)})`
    }

    // Debounce resize
    const handleResize = () => {
      if (resizeTimeoutRef.current) window.clearTimeout(resizeTimeoutRef.current)
      resizeTimeoutRef.current = window.setTimeout(resize, 50)
    }

    window.addEventListener('resize', handleResize)
    resize()

    return () => {
      window.removeEventListener('resize', handleResize)
      if (resizeTimeoutRef.current) window.clearTimeout(resizeTimeoutRef.current)
    }
  }, [config.imageWidth])

  // Create a new line element
  const newLine = useCallback((first = false) => {
    if (!textRef.current) return
    const line = document.createElement('div')
    line.className = 'vt-line'
    textRef.current.appendChild(line)
    lineElRef.current = line

    if (!first && !reducedMotion) {
      playBell(audioContextRef.current!)
      line.animate(
        [{ transform: 'translateY(22px)' }, { transform: 'translateY(0)' }],
        { duration: 170, easing: 'ease-out' }
      )
    }
  }, [reducedMotion])

  // Trigger key press animation and typebar strike
  const hitKey = useCallback(
    (char: string) => {
      const keyInfo = findKey(char, keyMapRef.current)
      if (!keyInfo) return

      // Key press animation
      keyInfo.element.classList.add('vt-dn')
      setTimeout(() => keyInfo.element.classList.remove('vt-dn'), 75)

      // Sound
      if (state.soundEnabled && audioContextRef.current) {
        playClick(audioContextRef.current, char === ' ')
      }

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
    [state.soundEnabled, reducedMotion]
  )

  // Type a single character (for manual/keyboard input)
  const typeChar = useCallback(
    (char: string) => {
      if (!lineElRef.current) newLine(true)
      if (lineElRef.current && lineElRef.current.children.length >= config.charsPerLine) {
        newLine()
      }

      const span = document.createElement('span')
      span.className = 'vt-char'
      span.textContent = char === ' ' ? '\u00a0' : char
      span.style.opacity = (0.72 + Math.random() * 0.26).toFixed(2)
      span.style.transform = `translateY(${(Math.random() - 0.5) * 1.4}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`
      lineElRef.current?.appendChild(span)

      hitKey(char)
    },
    [config.charsPerLine, hitKey, newLine]
  )

  // Toggle sound
  const toggleSound = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = initAudio()
    }
    audioContextRef.current.resume()
    setState((prev) => {
      const enabled = !prev.soundEnabled
      return { ...prev, soundEnabled: enabled }
    })
  }, [])

  // Handle free typing when idle (keyboard input)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        (e.target instanceof HTMLButtonElement && e.key === ' ')
      )
        return

      if (e.key === 'Enter') {
        newLine()
        e.preventDefault()
      } else if (e.key.length === 1) {
        typeChar(e.key)
        e.preventDefault()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [newLine, typeChar])

  // Helper to run the scroll-driven animation logic
  const applyScrollProgress = useCallback((progress: number) => {
    if (reducedMotion) return

    const { SETTLE, PAPER_FEED, PRINTING, COMPLETE } = SCROLL_PHASES

    // Phase 1: Settle (0-10%) - Typewriter enters
    if (progress < SETTLE.end) {
      const settleProgress = progress / SETTLE.end
      if (stageRef.current) {
        stageRef.current.style.transform = `translateY(${60 * (1 - settleProgress)}%)`
        stageRef.current.style.opacity = String(settleProgress)
      }
      // Reset paper position
      if (sheetRef.current) {
        sheetRef.current.style.transform = 'translateY(100%)'
      }
      if (textRef.current) {
        textRef.current.innerHTML = ''
        lineElRef.current = null
        printedCharsRef.current.clear()
        lastCharIndexRef.current = -1
        lastLineCountRef.current = 0
      }
      return
    }

    // Phase 2: Paper Feed (10-25%) - Paper feeds in
    if (progress < PAPER_FEED.end) {
      const paperProgress = (progress - PAPER_FEED.start) / (PAPER_FEED.end - PAPER_FEED.start)
      if (stageRef.current) {
        stageRef.current.style.transform = 'none'
        stageRef.current.style.opacity = '1'
      }
      if (sheetRef.current) {
        // Paper feeds from bottom (100%) to top (0%)
        const translateY = 100 * (1 - paperProgress)
        sheetRef.current.style.transform = `translateY(${translateY}%)`
      }
      // Ensure text is cleared during paper feed
      if (textRef.current && textRef.current.children.length === 0) {
        lineElRef.current = null
        printedCharsRef.current.clear()
        lastCharIndexRef.current = -1
        lastLineCountRef.current = 0
      }
      return
    }

    // Phase 3: Printing (25-80%) - Print story character by character
    if (progress < PRINTING.end) {
      // Ensure paper is fully in position
      if (sheetRef.current) {
        sheetRef.current.style.transform = 'translateY(0%)'
      }
      if (stageRef.current) {
        stageRef.current.style.transform = 'none'
        stageRef.current.style.opacity = '1'
      }

      // Ensure first line exists
      if (!lineElRef.current) {
        newLine(true)
      }

      // Calculate how many characters should be printed based on scroll progress
      const printProgress = (progress - PRINTING.start) / (PRINTING.end - PRINTING.start)
      const wrappedLines = wrapText(SCROLL_STORY, config.charsPerLine)
      const totalChars = wrappedLines.join('\n').length
      const targetCharCount = Math.floor(printProgress * totalChars)

      // Print characters up to targetCharCount
      let charIndex = 0
      for (let lineIdx = 0; lineIdx < wrappedLines.length; lineIdx++) {
        const line = wrappedLines[lineIdx]
        for (let charIdx = 0; charIdx < line.length; charIdx++) {
          if (charIndex >= targetCharCount) break
          
          // Only print if not already printed
          if (!printedCharsRef.current.has(charIndex)) {
            const char = line[charIdx]
            
            // Check if we need a new line
            if (lineElRef.current && lineElRef.current.children.length >= config.charsPerLine) {
              newLine()
            }
            
            // Create and append character
            const span = document.createElement('span')
            span.className = 'vt-char'
            span.textContent = char === ' ' ? '\u00a0' : char
            span.style.opacity = (0.72 + Math.random() * 0.26).toFixed(2)
            span.style.transform = `translateY(${(Math.random() - 0.5) * 1.4}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`
            lineElRef.current?.appendChild(span)
            
            // Trigger key animation
            hitKey(char)
            
            printedCharsRef.current.add(charIndex)
            lastCharIndexRef.current = charIndex
          }
          charIndex++
        }
        if (charIndex >= targetCharCount) break
        
        // Add newline between lines (but not after the last line)
        if (lineIdx < wrappedLines.length - 1) {
          charIndex++ // Account for newline character
        }
      }

      // Update line count
      lastLineCountRef.current = wrappedLines.length
      return
    }

    // Phase 4: Complete (80-100%) - Final reveal
    if (progress >= COMPLETE.start) {
      // Ensure everything is fully printed
      if (sheetRef.current) {
        sheetRef.current.style.transform = 'translateY(0%)'
      }
      if (stageRef.current) {
        stageRef.current.style.transform = 'none'
        stageRef.current.style.opacity = '1'
      }
      
      // Ensure all characters are printed
      const wrappedLines = wrapText(SCROLL_STORY, config.charsPerLine)
      let charIndex = 0
      for (let lineIdx = 0; lineIdx < wrappedLines.length; lineIdx++) {
        const line = wrappedLines[lineIdx]
        for (let charIdx = 0; charIdx < line.length; charIdx++) {
          if (!printedCharsRef.current.has(charIndex)) {
            if (!lineElRef.current) newLine(true)
            if (lineElRef.current && lineElRef.current.children.length >= config.charsPerLine) {
              newLine()
            }
            
            const char = line[charIdx]
            const span = document.createElement('span')
            span.className = 'vt-char'
            span.textContent = char === ' ' ? '\u00a0' : char
            span.style.opacity = (0.72 + Math.random() * 0.26).toFixed(2)
            span.style.transform = `translateY(${(Math.random() - 0.5) * 1.4}px) rotate(${(Math.random() - 0.5) * 1.6}deg)`
            lineElRef.current?.appendChild(span)
            
            printedCharsRef.current.add(charIndex)
          }
          charIndex++
        }
        if (lineIdx < wrappedLines.length - 1) {
          charIndex++
        }
      }
    }
  }, [config.charsPerLine, hitKey, newLine, reducedMotion])

  // Handle scroll progress - works with both MotionValue and plain number
  useEffect(() => {
    // If it's a MotionValue, use useMotionValueEvent pattern
    if (typeof scrollProgress === 'object' && 'on' in scrollProgress) {
      const motionValue = scrollProgress as MotionValue<number>
      
      // Initial application
      applyScrollProgress(motionValue.get())
      
      // Subscribe to changes
      const unsubscribe = motionValue.on('change', (latest: number) => {
        applyScrollProgress(latest)
      })
      
      return () => unsubscribe()
    } else {
      // Plain number - just apply once (will re-run when number changes)
      applyScrollProgress(scrollProgress as number)
    }
  }, [scrollProgress, applyScrollProgress])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (shakeTimeoutRef.current) window.clearTimeout(shakeTimeoutRef.current)
      if (resizeTimeoutRef.current) window.clearTimeout(resizeTimeoutRef.current)
      if (audioContextRef.current) audioContextRef.current.close()
    }
  }, [])

  return {
    refs: {
      stage: stageRef,
      sheet: sheetRef,
      text: textRef,
      keys: keysRef,
      typebar: typebarRef,
      fit: fitRef,
      wrap: wrapRef,
    },
    state,
    toggleSound,
    typeChar,
    newLine,
  }
}