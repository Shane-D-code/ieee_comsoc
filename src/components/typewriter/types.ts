/** Typewriter page content configuration */
export interface TypewriterPage {
  id: string
  label: string
  content: string
}

/** Typewriter key position mapping */
export interface KeyPosition {
  char: string
  x: number
  y: number
  width: number
  height: number
}

/** Typewriter configuration */
export interface TypewriterConfig {
  /** Base width of the typewriter image in pixels */
  imageWidth: number
  /** Base height of the typewriter image in pixels */
  imageHeight: number
  /** Paper area width */
  paperWidth: number
  /** Paper area height */
  paperHeight: number
  /** Character width in pixels */
  charWidth: number
  /** Maximum characters per line */
  charsPerLine: number
  /** Line height in pixels */
  lineHeight: number
}

/** Typewriter state */
export interface TypewriterState {
  /** Current page being displayed */
  currentPage: string
  /** Whether typing is in progress */
  isTyping: boolean
  /** Whether sound is enabled */
  soundEnabled: boolean
  /** Reduced motion preference */
  reducedMotion: boolean
}

/** Key map for character to key element lookup */
export interface KeyMap {
  [char: string]: {
    element: HTMLElement
    centerX: number
  }
}