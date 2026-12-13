import { useCallback, useEffect, useRef, useState } from 'react'
import type { TypewriterPage, TypewriterConfig, KeyMap, TypewriterState } from './types'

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

/** Default pages matching the original HTML */
export const DEFAULT_PAGES: TypewriterPage[] = [
  {
    id: 'about',
    label: 'About',
    content: `IEEE COMSOC · BMSCE

We are the student chapter of the IEEE Communications Society at BMS College of Engineering.

Wireless. Networks. Signals.
Built by students, shared with everyone.`,
  },
  {
    id: 'events',
    label: 'Events',
    content: `UPCOMING EVENTS

01  5G & Beyond Workshop
    Hands-on SDR demos.

02  24-Hour Build Sprint
    Mentors from IEEE.

03  Signals in the Wild
    Industry talks.

(placeholder dates)`,
  },
  {
    id: 'join',
    label: 'Join',
    content: `JOIN THE CHAPTER

Open to all branches.
Build. Learn. Publish.

Find us at the next event
or write to the team.

- The ComSoc Team`,
  },
]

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
 * Sleep utility with reduced motion support
 */
function sleep(ms: number, reduced: boolean): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, reduced ? 0 : ms))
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
 * Custom hook for the visual typewriter functionality
 */
export function useTypewriter(
  config: TypewriterConfig = DEFAULT_CONFIG,
  pages: TypewriterPage[] = DEFAULT_PAGES
) {
  const stageRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const keysRef = useRef<HTMLDivElement>(null)
  const typebarRef = useRef<HTMLDivElement>(null)
  const fitRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  const [state, setState] = useState<TypewriterState>({
    currentPage: 'about',
    isTyping: false,
    soundEnabled: false,
    reducedMotion: false,
  })

  const keyMapRef = useRef<KeyMap>({})
  const audioContextRef = useRef<AudioContext | null>(null)
  const jobRef = useRef(0)
  const busyRef = useRef(false)
  const lineElRef = useRef<HTMLDivElement | null>(null)
  const shakeTimeoutRef = useRef<number | null>(null)
  const resizeTimeoutRef = useRef<number | null>(null)

  // Check for reduced motion preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const reduced = mediaQuery.matches
    setState((prev) => ({ ...prev, reducedMotion: reduced }))

    const handler = (e: MediaQueryListEvent) => {
      setState((prev) => ({ ...prev, reducedMotion: e.matches }))
    }
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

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

    if (!first && !state.reducedMotion) {
      playBell(audioContextRef.current!)
      line.animate(
        [{ transform: 'translateY(22px)' }, { transform: 'translateY(0)' }],
        { duration: 170, easing: 'ease-out' }
      )
    }
  }, [state.reducedMotion])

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

      if (state.reducedMotion) return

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
    [state.soundEnabled, state.reducedMotion]
  )

  // Type a single character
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

  // Eject current paper (animate out)
  const eject = useCallback(async () => {
    if (!textRef.current || !textRef.current.children.length) return Promise.resolve()
    if (state.soundEnabled) playBell(audioContextRef.current!)

    if (state.reducedMotion) return Promise.resolve()

    await new Promise<void>((resolve) => {
      const anim = textRef.current!.animate(
        [{ transform: 'translateY(0)' }, { transform: 'translateY(-108%)' }],
        { duration: 1000, easing: 'cubic-bezier(0.6, 0, 0.9, 0.4)', fill: 'forwards' }
      )
      anim.onfinish = () => resolve()
    })
  }, [state.soundEnabled, state.reducedMotion])

  // Insert new paper (animate in)
  const insert = useCallback(async () => {
    if (!textRef.current || !sheetRef.current) return Promise.resolve()

    textRef.current.innerHTML = ''
    lineElRef.current = null

    if (state.reducedMotion) return Promise.resolve()

    await new Promise<void>((resolve) => {
      const anim = sheetRef.current!.animate(
        [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }],
        { duration: 1300, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'forwards' }
      )
      anim.onfinish = () => resolve()
    })
  }, [state.reducedMotion])

  // Print a full page
  const printPage = useCallback(
    async (pageId: string) => {
      const page = pages.find((p) => p.id === pageId)
      if (!page || busyRef.current) return

      const myJob = ++jobRef.current
      busyRef.current = true
      setState((prev) => ({ ...prev, currentPage: pageId, isTyping: true }))

      await eject()
      if (myJob !== jobRef.current) return

      await insert()
      if (myJob !== jobRef.current) return

      await sleep(350, state.reducedMotion)
      if (myJob !== jobRef.current) return

      const lines = wrapText(page.content, config.charsPerLine)

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        for (let j = 0; j < line.length; j++) {
          if (myJob !== jobRef.current) return
          const char = line[j]
          typeChar(char)
          await sleep(
            52 +
              Math.random() * 58 +
              (char === ' ' ? 24 : 0) +
              (',.;'.includes(char) ? 120 : 0) +
              (Math.random() < 0.07 ? 140 : 0),
            state.reducedMotion
          )
        }
        if (i < lines.length - 1) {
          await sleep(190, state.reducedMotion)
          if (myJob !== jobRef.current) return
          newLine()
        }
      }

      busyRef.current = false
      setState((prev) => ({ ...prev, isTyping: false }))
    },
    [pages, config.charsPerLine, eject, insert, typeChar, newLine, state.reducedMotion]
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

  // Handle free typing when idle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        busyRef.current ||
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

  // Entrance animation
  useEffect(() => {
    if (state.reducedMotion) return
    if (!stageRef.current) return

    const anim = stageRef.current.animate(
      [{ transform: 'translateY(60%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 1200, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }
    )

    // Start printing after entrance
    const fontReady = document.fonts ? document.fonts.ready : Promise.resolve()
    fontReady.then(() => {
      setTimeout(() => {
        printPage('about')
      }, 900)
    })

    return () => anim.cancel()
  }, [printPage, state.reducedMotion])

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
    printPage,
    toggleSound,
  }
}