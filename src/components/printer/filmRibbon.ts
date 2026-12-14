/**
 * Draws the printer's ribbon as a waving film strip: one length per row of
 * photographs, joined by an S-shaped turn and finished with a loose tail.
 * Each length is painted flat once, then redrawn every frame in thin slices
 * along a travelling wave.
 */
import { RIBBON_RED } from './ribbon'

export interface FilmFrame {
  src: string
  caption: string
  ratio: number
}

export interface RibbonState {
  /** How far the film has travelled, per row, in CSS pixels. */
  travel: number[]
  /** Position of the wave, in radians. */
  phase: number
}

const SLICE = 4
const EDGE = 22
const GAP = 10
const MATTE = 3
const CAPTION = 38
const FILM_BACK = '#2a0302'

interface Row {
  frames: FilmFrame[]
  tile: HTMLCanvasElement
  length: number
  height: number
  top: number
}

export interface RibbonLayout {
  width: number
  height: number
  /** How far the first length rises above the canvas origin line. */
  overlap: number
  rows: Row[]
  amplitude: number
  wavelength: number
  scale: number
  turnHeight: number
  ratio: number
}

const mod = (value: number, size: number) => ((value % size) + size) % size

function wrapCaption(context: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = ['']
  for (const word of text.split(' ')) {
    const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word
    if (context.measureText(next).width <= width || !lines[lines.length - 1]) lines[lines.length - 1] = next
    else lines.push(word)
  }
  return lines.slice(0, 2)
}

/** Paint one flat length of film. Frames keep each photo's shape, so nothing is cropped. */
function paintTile(
  row: Row,
  frameHeight: number,
  ratio: number,
  images: Map<string, HTMLImageElement>,
  font: string,
) {
  const { tile, length, height } = row
  // A spare slice at the end repeats the start, so sampling never runs off the tile.
  tile.width = Math.ceil((length + SLICE * 2) * ratio)
  tile.height = Math.ceil(height * ratio)
  const context = tile.getContext('2d')
  if (!context) return
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.fillStyle = RIBBON_RED
  context.fillRect(0, 0, length + SLICE * 2, height)

  const holes = Math.max(1, Math.round(length / 24))
  const pitch = length / holes
  for (let copy = 0; copy < 2; copy += 1) {
    let x = copy * length + GAP / 2
    for (const frame of row.frames) {
      const width = frameHeight * frame.ratio
      context.fillStyle = FILM_BACK
      context.fillRect(x, EDGE + 4, width + MATTE * 2, frameHeight + MATTE * 2)
      const image = images.get(frame.src)
      if (image) context.drawImage(image, x + MATTE, EDGE + 4 + MATTE, width, frameHeight)
      context.fillStyle = '#FFF9F2'
      context.font = `12px ${font}`
      context.textBaseline = 'top'
      wrapCaption(context, frame.caption, width).forEach((line, index) => {
        context.fillText(line, x, EDGE + 4 + frameHeight + MATTE * 2 + 6 + index * 15)
      })
      x += width + MATTE * 2 + GAP
    }
    context.globalCompositeOperation = 'destination-out'
    context.fillStyle = '#000'
    for (let i = 0; i < holes; i += 1) {
      for (const y of [6, height - 16]) {
        context.beginPath()
        context.roundRect(copy * length + i * pitch + (pitch - 12) / 2, y, 12, 10, 2.5)
        context.fill()
      }
    }
    context.globalCompositeOperation = 'source-over'
  }
}

export function layoutRibbon(
  width: number,
  rows: FilmFrame[][],
  images: Map<string, HTMLImageElement>,
  font: string,
): RibbonLayout {
  const narrow = width < 700
  const amplitude = narrow ? 9 : 18
  const turnHeight = narrow ? 66 : 96
  const tailHeight = narrow ? 86 : 126
  const scale = Math.min(1, (width * 0.6) / 340)
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
  const overlap = amplitude * 2

  let top = overlap
  const laid = rows.map((frames) => {
    const shapes = frames.reduce((sum, frame) => sum + frame.ratio, 0)
    const spacing = frames.length * (GAP + MATTE * 2)
    const frameHeight = narrow ? 144 : Math.min(320, (width - spacing) / shapes)
    const row: Row = {
      frames,
      tile: document.createElement('canvas'),
      length: frameHeight * shapes + spacing,
      height: EDGE * 2 + 4 + frameHeight + MATTE * 2 + CAPTION,
      top,
    }
    paintTile(row, frameHeight, ratio, images, font)
    top += row.height + turnHeight
    return row
  })

  return {
    width,
    height: top - turnHeight + tailHeight + amplitude,
    overlap,
    rows: laid,
    amplitude,
    wavelength: narrow ? 380 : Math.max(560, width * 0.7),
    scale,
    turnHeight,
    ratio,
  }
}

/** Top edge of a row at horizontal position x. */
function edge(layout: RibbonLayout, index: number, x: number, phase: number): number {
  const { amplitude, wavelength, rows } = layout
  const angle = (x / wavelength) * Math.PI * 2
  const wave =
    0.76 * Math.sin(angle - phase - index * 2.1) + 0.24 * Math.sin(angle * 2.3 + phase * 1.6)
  // The first length only ever lifts, so it never parts from the printer's ribbon above.
  return rows[index].top + amplitude * (index === 0 ? wave - 1 : wave)
}

type Point = [number, number]

function holesAlong(context: CanvasRenderingContext2D, from: Point, c1: Point, c2: Point, to: Point, travel: number) {
  context.globalCompositeOperation = 'destination-out'
  context.strokeStyle = '#000'
  context.lineWidth = 9
  context.setLineDash([10, 11])
  context.lineDashOffset = -travel
  context.beginPath()
  context.moveTo(...from)
  context.bezierCurveTo(...c1, ...c2, ...to)
  context.stroke()
  context.setLineDash([])
  context.globalCompositeOperation = 'source-over'
}

function filmShade(context: CanvasRenderingContext2D, from: number, to: number) {
  const gradient = context.createLinearGradient(0, from, 0, to)
  gradient.addColorStop(0, '#650704')
  gradient.addColorStop(0.35, '#b9130d')
  gradient.addColorStop(0.75, '#c8150e')
  gradient.addColorStop(1, '#720905')
  return gradient
}

/** The strip curling from the left end of one row down into the next. */
function drawTurn(context: CanvasRenderingContext2D, layout: RibbonLayout, index: number, state: RibbonState) {
  const { scale: s, rows } = layout
  const upper = (x: number) => edge(layout, index, x, state.phase) + rows[index].height - 1
  const lower = (x: number) => edge(layout, index + 1, x, state.phase) + 1
  const sway = Math.sin(state.phase * 1.3) * 16 * s
  const mid = (upper(0) + lower(150 * s)) / 2

  context.fillStyle = filmShade(context, upper(0), lower(150 * s))
  context.beginPath()
  context.moveTo(0, upper(0))
  for (let x = 0; x <= 190 * s; x += 8) context.lineTo(x, upper(x))
  context.bezierCurveTo(190 * s + sway, mid, 340 * s + sway, mid, 340 * s, lower(340 * s))
  for (let x = 340 * s; x >= 150 * s; x -= 8) context.lineTo(x, lower(x))
  context.bezierCurveTo(150 * s + sway, mid, sway, mid, 0, upper(0))
  context.fill()

  for (const [a, b] of [[16, 166], [173, 323]]) {
    holesAlong(
      context,
      [a * s, upper(a * s)],
      [a * s + sway, mid],
      [b * s + sway, mid],
      [b * s, lower(b * s)],
      state.travel[index],
    )
  }
}

/** The loose end hanging from the right of the last row. */
function drawTail(context: CanvasRenderingContext2D, layout: RibbonLayout, state: RibbonState) {
  const { scale: s, width, rows, amplitude } = layout
  const index = rows.length - 1
  const base = (x: number) => edge(layout, index, x, state.phase) + rows[index].height - 1
  const drop = amplitude > 10 ? 112 : 76
  const sway = Math.sin(state.phase * 1.1) * 14 * s
  const tipX = width - 320 * s + sway
  const tipY = base(width) + drop

  context.fillStyle = filmShade(context, base(width), tipY + 30)
  context.beginPath()
  context.moveTo(width - 210 * s, base(width - 210 * s))
  for (let x = width - 210 * s; x <= width; x += 8) context.lineTo(x, base(x))
  context.lineTo(width, base(width))
  context.bezierCurveTo(width - 40 * s, base(width) + drop * 0.75, tipX + 150 * s, tipY - drop * 0.55, tipX, tipY)
  context.lineTo(tipX, tipY - drop * 0.5)
  context.bezierCurveTo(
    tipX + 90 * s, tipY - drop * 0.95,
    width - 245 * s, base(width - 210 * s) + drop * 0.4,
    width - 210 * s, base(width - 210 * s),
  )
  context.fill()

  holesAlong(
    context,
    [width - 18 * s, base(width - 18 * s)],
    [width - 56 * s, base(width) + drop * 0.66],
    [tipX + 146 * s, tipY - drop * 0.66],
    [tipX + 6 * s, tipY - 11],
    -state.travel[index],
  )
}

export function drawRibbon(context: CanvasRenderingContext2D, layout: RibbonLayout, state: RibbonState) {
  const { width, height, rows, ratio, amplitude } = layout
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)

  rows.forEach((row, index) => {
    // Alternate rows run opposite ways, as one continuous strip would.
    const travel = index % 2 === 0 ? state.travel[index] : -state.travel[index]
    for (let x = 0; x < width; x += SLICE) {
      context.drawImage(
        row.tile,
        mod(x + travel, row.length) * ratio, 0, SLICE * ratio, row.tile.height,
        x, edge(layout, index, x, state.phase), SLICE + 0.6, row.height,
      )
    }

    // Light and shadow follow the slope of the wave.
    const shade = context.createLinearGradient(0, 0, width, 0)
    for (let i = 0; i <= 32; i += 1) {
      const x = (i / 32) * width
      const slope = (edge(layout, index, x + 6, state.phase) - edge(layout, index, x - 6, state.phase)) / 12
      const strength = Math.max(-1, Math.min(1, slope / ((amplitude * 6) / layout.wavelength)))
      shade.addColorStop(
        i / 32,
        strength > 0 ? `rgba(40,0,0,${0.28 * strength})` : `rgba(255,235,225,${-0.16 * strength})`,
      )
    }
    context.globalCompositeOperation = 'source-atop'
    context.fillStyle = shade
    context.fillRect(0, row.top - amplitude * 2, width, row.height + amplitude * 3)
    context.globalCompositeOperation = 'source-over'
  })

  for (let index = 0; index < rows.length - 1; index += 1) drawTurn(context, layout, index, state)
  drawTail(context, layout, state)

  // A flat offset shadow behind everything: far cheaper than filtering the canvas each frame.
  context.globalCompositeOperation = 'destination-over'
  context.fillStyle = 'rgba(60,20,10,0.13)'
  rows.forEach((row, index) => {
    context.beginPath()
    for (let x = 0; x <= width; x += 24) context.lineTo(x + 8, edge(layout, index, x, state.phase) + 12)
    for (let x = width; x >= 0; x -= 24) context.lineTo(x + 8, edge(layout, index, x, state.phase) + row.height + 9)
    context.fill()
  })
  context.globalCompositeOperation = 'source-over'
}
