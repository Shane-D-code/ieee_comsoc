import { motion } from 'motion/react'
import type { GalleryImage } from '../../data/gallery'
import { imageInfo } from '../../data/imageManifest'
import ResponsiveImage from '../media/ResponsiveImage'
import { PAPER, RIBBON_RED } from './ribbon'

const PER_ROW = 3

const HOLE = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16"><rect x="6" y="3" width="12" height="10" rx="2.5" fill="${PAPER}"/></svg>`,
)

/** One edge of the film: a run of sprocket holes. */
function Sprockets() {
  return (
    <div
      aria-hidden="true"
      className="h-4 w-full bg-repeat-x"
      style={{ backgroundImage: `url("data:image/svg+xml,${HOLE}")`, backgroundPosition: 'center' }}
    />
  )
}

const holes = { stroke: PAPER, strokeWidth: 9, strokeDasharray: '10 11' } as const

/** The strip turning back on itself from one row to the next. */
function Turn() {
  return (
    <svg viewBox="0 0 340 90" aria-hidden="true" className="-my-px block w-[60%] max-w-[340px]">
      <defs>
        <linearGradient id="film-turn" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d0805" />
          <stop offset="0.35" stopColor="#b8130d" />
          <stop offset="0.8" stopColor="#b8130d" />
          <stop offset="1" stopColor="#7a0a06" />
        </linearGradient>
      </defs>
      <path d="M0 0H190L340 90H150Z" fill="url(#film-turn)" />
      <path d="M18 2L162 88M178 2L322 88" fill="none" {...holes} />
    </svg>
  )
}

/** The loose end, folded away behind the last row. */
function Tail() {
  return (
    <svg viewBox="0 0 340 120" aria-hidden="true" className="-mt-px ml-auto block w-[60%] max-w-[340px]">
      <path d="M130 0H340L20 120V62Z" fill="#b8130d" />
      <path d="M130 0H340L322 7H142Z" fill="#6d0805" />
      <path d="M322 14L30 106M142 14L30 66" fill="none" {...holes} />
    </svg>
  )
}

function ratioOf(image: GalleryImage): number {
  const info = imageInfo(image.src)
  return info ? info.width / info.height : 4 / 3
}

/**
 * The printer's ribbon carried on down the page as a film strip, one length per
 * row of photographs. Frames take each photo's own shape, so nothing is cropped.
 * On narrow screens each length scrolls sideways. Sits flush under PrinterStage.
 */
export default function RibbonGallery({ images }: { images: GalleryImage[] }) {
  const rows: GalleryImage[][] = []
  for (let i = 0; i < images.length; i += PER_ROW) rows.push(images.slice(i, i + PER_ROW))

  return (
    <div className="drop-shadow-[10px_14px_14px_rgba(60,20,10,0.2)]">
      {rows.map((row, rowIndex) => (
        <div key={row[0].id}>
          {rowIndex > 0 && <Turn />}
          <div
            tabIndex={0}
            role="group"
            aria-label={`Photo strip ${rowIndex + 1} of ${rows.length}`}
            className="snap-x overflow-x-auto py-2 [scrollbar-width:none]"
            style={{ backgroundColor: RIBBON_RED }}
          >
            <div className="w-max min-w-full md:w-full">
              <Sprockets />
              <ul className="flex items-start gap-2 px-3 py-2 md:gap-3 md:px-4">
                {row.map((image, index) => {
                  const ratio = ratioOf(image)
                  return (
                    <motion.li
                      key={image.id}
                      className="shrink-0 snap-center md:min-w-0 md:shrink md:basis-0"
                      style={{ flexGrow: ratio }}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.08 }}
                    >
                      <figure>
                        <div className="border-[3px] border-[#2a0302] bg-[#2a0302]">
                          <div className="h-36 md:h-auto" style={{ aspectRatio: ratio }}>
                            <ResponsiveImage
                              src={image.src}
                              alt={image.alt}
                              sizes="(max-width: 767px) 330px, 40vw"
                              className="h-full w-full object-contain"
                            />
                          </div>
                        </div>
                        <figcaption className="mt-2 w-0 min-w-full text-xs leading-5 text-[#FFF9F2]">
                          {image.alt}
                        </figcaption>
                      </figure>
                    </motion.li>
                  )
                })}
              </ul>
              <Sprockets />
            </div>
          </div>
        </div>
      ))}
      <Tail />
    </div>
  )
}
