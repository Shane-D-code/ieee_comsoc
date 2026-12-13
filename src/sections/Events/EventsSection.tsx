import { motion } from 'motion/react'
import { ArrowUpRight, CalendarDays, Clock, MapPin, Ticket } from 'lucide-react'
import { featuredEvent } from '../../data/events'
import { galleryImages } from '../../data/gallery'
import ResponsiveImage from '../../components/media/ResponsiveImage'
import PrinterStage from '../../components/printer/PrinterStage'
import type { NavTarget } from '../../data/navigation'

const PREVIEW_IDS = [
  'inauguration',
  'arvr-oasis',
  'pace-up',
  'handover',
  'chronoclash',
  'agm',
]

const preview = PREVIEW_IDS.map((id) => galleryImages.find((image) => image.id === id)).filter(
  (image): image is (typeof galleryImages)[number] => Boolean(image),
)

const DETAILS = [
  { icon: CalendarDays, label: 'Date', value: featuredEvent.date },
  { icon: Clock, label: 'Time', value: featuredEvent.time },
  { icon: MapPin, label: 'Venue', value: featuredEvent.venue },
  { icon: Ticket, label: 'Registration', value: featuredEvent.registration },
]

interface EventsSectionProps {
  onNavigate: (id: NavTarget) => void
}

export default function EventsSection({ onNavigate }: EventsSectionProps) {
  return (
    <section id="events" aria-labelledby="events-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="section-label">Events</p>
            <h2
              id="events-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              Gatherings &amp;
              <br />
              <span className="italic text-[#4A6E9B]">signals.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
              Hands-on workshops and chapter moments — where ideas move from conversation
              into practice.
            </p>
          </div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[#626B7C]">
            1 published event · {galleryImages.length} archive moments
          </p>
        </div>

        <motion.article
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          data-surface="dark"
          className="mt-12 overflow-hidden border border-[#1B3157]/20 bg-[#1B3157] text-[#F9EEE2]"
        >
          <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
            <div className="p-6 sm:p-8 md:p-10 lg:p-12">
              <div className="flex flex-wrap items-center gap-3">
                <span className="border border-[#F9EEE2]/25 px-3 py-1 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#D7E3F2]">
                  Latest event
                </span>
                <span className="font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#A8BDD5]">
                  {featuredEvent.category}
                </span>
              </div>

              <h3 className="mt-6 font-display text-4xl leading-[1.02] sm:text-5xl md:text-[3.7rem]">
                {featuredEvent.title}
              </h3>
              <p className="mt-5 max-w-xl text-[0.98rem] leading-8 text-[#E3E9F2]/85">
                {featuredEvent.description}
              </p>

              <dl className="mt-9 grid gap-x-8 gap-y-6 border-t border-[#F9EEE2]/15 pt-7 sm:grid-cols-2">
                {DETAILS.map(({ icon: Icon, label, value }) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2 font-mono text-[0.55rem] uppercase tracking-[0.2em] text-[#A8BDD5]">
                      <Icon className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      {label}
                    </dt>
                    <dd className="mt-2 text-[0.98rem] text-[#F9EEE2]">{value}</dd>
                  </div>
                ))}
              </dl>

              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="group mt-9 inline-flex items-center gap-3 border-b border-[#F9EEE2]/35 pb-2 font-mono text-[0.64rem] uppercase tracking-[0.22em] text-[#F9EEE2] transition-colors hover:border-[#F9EEE2]"
              >
                Talk to the chapter
                <ArrowUpRight
                  className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>

            <div className="relative hidden min-h-[320px] flex-col justify-between border-l border-[#F9EEE2]/15 p-10 lg:flex">
              <div
                aria-hidden="true"
                className="absolute inset-0 opacity-[0.28]"
                style={{
                  background:
                    'radial-gradient(80% 70% at 80% 20%, rgba(102,137,181,0.55), transparent 70%)',
                }}
              />
              <div className="relative flex items-center justify-between font-mono text-[0.55rem] uppercase tracking-[0.24em] text-[#A8BDD5]">
                <span>Phase Shift</span>
                <span>2025</span>
              </div>

              <PhaseShiftMark />

              <div className="relative">
                <p className="font-display text-2xl italic text-[#D7E3F2]">
                  Two days. One signal.
                </p>
                <p className="mt-2 font-mono text-[0.56rem] uppercase tracking-[0.22em] text-[#A8BDD5]">
                  BMSCE · Bengaluru
                </p>
              </div>
            </div>
          </div>
        </motion.article>

        <div className="mt-16 grid items-center gap-8 border-t border-[#D9CFC0] pt-10 md:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col items-start gap-6">
            <div>
              <p className="section-label">From the archive</p>
              <h3 className="mt-4 font-display text-3xl leading-tight text-[#1B3157] md:text-4xl lg:text-5xl">
                Moments between the sessions
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="group inline-flex items-center gap-2 border-b border-[#1B3157]/35 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-[#1B3157] transition-colors hover:border-[#1B3157]"
            >
              Browse {galleryImages.length} archive moments
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
          <div className="mx-auto w-full max-w-[600px] md:mr-0">
            <PrinterStage />
          </div>
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
          {preview.map((image, index) => (
            <motion.li
              key={image.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5% 0px' }}
              transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.25) }}
            >
              <figure className="group h-full border border-[#D9CFC0] bg-[#FFF9F2] p-2">
                <div className="overflow-hidden bg-[#EDE4D4]">
                  <ResponsiveImage
                    src={image.src}
                    alt={image.alt}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 30vw"
                    className="aspect-[4/3] w-full object-cover grayscale-[10%] sepia-[6%] transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-3 px-1 pb-1 pt-3">
                  <span className="text-xs leading-5 text-[#42536C]">{image.alt}</span>
                  <span className="shrink-0 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-[#626B7C]">
                    {image.category}
                  </span>
                </figcaption>
              </figure>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function PhaseShiftMark() {
  return (
    <svg viewBox="0 0 320 200" className="relative my-8 h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="phaseLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#6689B5" stopOpacity="0.15" />
          <stop offset="50%" stopColor="#A8BDD5" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#6689B5" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      <motion.path
        d="M0 118 C34 118, 44 92, 70 92 C96 92, 108 146, 134 146 C160 146, 172 68, 198 68 C224 68, 236 124, 262 124 C288 124, 300 96, 320 96"
        fill="none"
        stroke="url(#phaseLine)"
        strokeWidth="1.4"
        initial={{ pathLength: 0.2, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      />
      <line x1="0" y1="118" x2="320" y2="118" stroke="#F9EEE2" strokeWidth="0.5" opacity="0.14" />
      <circle cx="198" cy="68" r="3" fill="#C69A61" />
      <circle cx="198" cy="68" r="9" fill="none" stroke="#C69A61" strokeWidth="0.6" opacity="0.4" />
      <text
        x="0"
        y="190"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="8"
        fill="#A8BDD5"
        letterSpacing="3"
      >
        SIGNAL / 19—20 SEP 2025
      </text>
    </svg>
  )
}
