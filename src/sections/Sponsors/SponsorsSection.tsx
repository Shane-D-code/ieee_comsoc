import { motion } from 'motion/react'
import { ArrowUpRight, Handshake } from 'lucide-react'
import { sponsors } from '../../data/sponsors'
import ResponsiveImage from '../../components/media/ResponsiveImage'

const EMAIL = 'bmsceieeecomsocsociety@gmail.com'
const SPONSOR_MAIL = `mailto:${EMAIL}?subject=${encodeURIComponent(
  'IEEE ComSoc BMSCE — Sponsorship enquiry',
)}`

export default function SponsorsSection() {
  return (
    <section id="sponsors" aria-labelledby="sponsors-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="section-label">Support</p>
            <h2
              id="sponsors-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              Our sponsors
            </h2>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
              We thank the partners who support IEEE ComSoc BMSCE and make our events possible.
            </p>
          </div>
          <Handshake
            className="hidden h-8 w-8 text-[#6689B5] md:block"
            strokeWidth={1.2}
            aria-hidden="true"
          />
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sponsors.map((sponsor, index) => (
            <motion.article
              key={sponsor.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5% 0px' }}
              transition={{ duration: 0.55, delay: index * 0.07 }}
              className="flex min-h-[280px] flex-col border border-[#D9CFC0] bg-[#FFF9F2] p-7"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="font-mono text-[0.56rem] uppercase tracking-[0.22em] text-[#4A6E9B]">
                  {sponsor.category}
                </p>
                <span className="font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#626B7C]">
                  {String(index + 1).padStart(2, '0')}
                </span>
              </div>

              <div className="mt-8 flex flex-1 items-center">
                {sponsor.image ? (
                  <ResponsiveImage
                    src={sponsor.image}
                    alt={`${sponsor.name} logo`}
                    sizes="(max-width: 640px) 70vw, 320px"
                    className="max-h-20 w-auto max-w-full object-contain mix-blend-multiply"
                  />
                ) : (
                  <div className="flex items-center gap-5">
                    <span
                      aria-hidden="true"
                      className="flex h-16 w-16 items-center justify-center rounded-full border border-[#6689B5]/55 font-display text-2xl italic text-[#4A6E9B]"
                    >
                      {sponsor.monogram}
                    </span>
                    <span className="h-px w-10 bg-[#D9CFC0]" aria-hidden="true" />
                  </div>
                )}
              </div>

              <div className="mt-8 border-t border-[#E8DFD1] pt-5">
                <h3 className="font-display text-3xl leading-tight text-[#1B3157]">
                  {sponsor.name}
                </h3>
                <p className="mt-2 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#626B7C]">
                  Partner · IEEE ComSoc BMSCE
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-[#D9CFC0] pt-6 text-sm text-[#42536C] sm:flex-row sm:items-center sm:justify-between">
          <p>Interested in supporting the chapter's next event?</p>
          <a
            href={SPONSOR_MAIL}
            className="group inline-flex items-center gap-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[#1B3157] underline decoration-[#D9CFC0] underline-offset-4 transition-colors hover:decoration-[#1B3157]"
          >
            Write to the chapter
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </section>
  )
}
