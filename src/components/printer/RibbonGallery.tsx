import { motion } from 'motion/react'
import type { GalleryImage } from '../../data/gallery'
import ResponsiveImage from '../media/ResponsiveImage'
import { RIBBON_RED } from './ribbon'

const PER_ROW = 3

/** Pinched strip between two rows: the underside of the paper showing at a fold. */
function Fold() {
  return (
    <div
      aria-hidden="true"
      className="h-7 [clip-path:polygon(0_0,100%_0,calc(100%_-_14px)_50%,100%_100%,0_100%,14px_50%)] sm:h-10"
      style={{ background: `linear-gradient(to bottom, #a8100b, #5c0604 48%, #8c0d09 52%, ${RIBBON_RED})` }}
    />
  )
}

/**
 * The printer's ribbon carried on down the page: one red strip per row of
 * photographs, joined by folds. Sits flush under PrinterStage.
 */
export default function RibbonGallery({ images }: { images: GalleryImage[] }) {
  const rows: GalleryImage[][] = []
  for (let i = 0; i < images.length; i += PER_ROW) rows.push(images.slice(i, i + PER_ROW))

  return (
    <div className="drop-shadow-[10px_14px_14px_rgba(60,20,10,0.22)]">
      {rows.map((row, rowIndex) => (
        <div key={row[0].id}>
          {rowIndex > 0 && <Fold />}
          <div className="relative" style={{ backgroundColor: RIBBON_RED }}>
            {/* crease where the strip turns into this row */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-[linear-gradient(to_bottom,transparent,rgba(255,255,255,0.14)_45%,rgba(60,0,0,0.16)_60%,transparent)]"
            />
            <ul className="grid grid-cols-3 gap-2 px-2 py-5 sm:gap-4 sm:px-4 sm:py-7 md:gap-5 md:px-5">
              {row.map((image, index) => (
                <motion.li
                  key={image.id}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-5% 0px' }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                >
                  <figure className="group">
                    <div className="overflow-hidden bg-[#8c0d09]">
                      <ResponsiveImage
                        src={image.src}
                        alt={image.alt}
                        sizes="(max-width: 1024px) 33vw, 400px"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    <figcaption className="mt-3 hidden items-baseline justify-between gap-3 text-[#FFF9F2] sm:flex">
                      <span className="text-xs leading-5">{image.alt}</span>
                      <span className="hidden shrink-0 font-mono text-[0.5rem] uppercase tracking-[0.16em] lg:inline">
                        {image.category}
                      </span>
                    </figcaption>
                  </figure>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      ))}
      {/* the loose end of the strip */}
      <div
        aria-hidden="true"
        className="h-6 [clip-path:polygon(0_0,100%_0,100%_100%,50%_35%,0_100%)]"
        style={{ background: `linear-gradient(to bottom, ${RIBBON_RED}, #a8100b)` }}
      />
    </div>
  )
}
