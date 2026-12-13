import { motion } from 'motion/react'
import { Radio, Wifi, Users, Sparkles } from 'lucide-react'
import { members } from '../../data/members'
import { galleryImages } from '../../data/gallery'
import { featuredEvent } from '../../data/events'
import ResponsiveImage from '../../components/media/ResponsiveImage'

const PILLARS = [
  {
    icon: Radio,
    title: 'Technical talks',
    copy: 'Sessions on wireless communications, networking, IoT and emerging technologies.',
  },
  {
    icon: Wifi,
    title: 'Hands-on workshops',
    copy: 'Applied, build-first workshops that turn theory into working prototypes.',
  },
  {
    icon: Users,
    title: 'Industry interaction',
    copy: 'Opportunities to network with professionals and stay close to the field.',
  },
  {
    icon: Sparkles,
    title: 'Beyond the technical',
    copy: 'Hackathons, quizzes and non-technical events that keep the community connected.',
  },
]

const studentOfficers = members.filter((member) => member.role !== 'Faculty Coordinator').length

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
}

export default function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="section-label">About the chapter</p>
            <h2
              id="about-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              From ridgeline
              <br />
              <span className="italic text-[#4A6E9B]">to waveform.</span>
            </h2>
            <div className="mt-8 space-y-5 text-[1rem] leading-8 text-[#42536C]">
              <p>
                The IEEE Communication Society at BMS College of Engineering is a dynamic student
                chapter dedicated to advancing the field of communications technology. We bring
                together passionate students interested in wireless communications, networking, IoT
                and emerging technologies.
              </p>
              <p>
                Through workshops, technical talks, hackathons and industry interactions, we give our
                members the opportunity to sharpen their skills, network with professionals and stay
                current — alongside a full calendar of non-technical events.
              </p>
            </div>

            <div className="mt-10 flex flex-wrap gap-10 border-t border-[#D9CFC0] pt-8">
              <Stat number={studentOfficers} label="Student office bearers" />
              <Stat number={1} label="Published event" note={featuredEvent.title} />
              <Stat number={galleryImages.length} label="Archive moments" />
            </div>
          </motion.div>

          <motion.figure
            className="relative"
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative overflow-hidden border border-[#D9CFC0] bg-[#FFF9F2] p-3 shadow-[0_20px_50px_-30px_rgba(27,49,87,0.25)]">
              <div className="overflow-hidden bg-[#F3EBDD] p-6 sm:p-10">
                <ResponsiveImage
                  src="comsoclogo.jpg"
                  alt="IEEE Communication Society student chapter logo, BMS College of Engineering"
                  sizes="(max-width: 1024px) 80vw, 480px"
                  className="mx-auto aspect-square w-full max-w-[420px] object-contain"
                />
              </div>
              <span
                className="pointer-events-none absolute left-5 top-5 h-4 w-4 border-l border-t border-[#4A6E9B]/50"
                aria-hidden="true"
              />
              <span
                className="pointer-events-none absolute bottom-5 right-5 h-4 w-4 border-b border-r border-[#4A6E9B]/50"
                aria-hidden="true"
              />
            </div>
            <figcaption className="mt-4 flex items-center gap-3 font-mono text-[0.58rem] uppercase tracking-[0.26em] text-[#626B7C]">
              <span className="h-px w-8 bg-[#4A6E9B]/50" aria-hidden="true" />
              IEEE ComSoc · BMSCE Student Chapter
            </figcaption>
          </motion.figure>
        </div>

        <motion.div
          className="mt-20 border-y border-[#D9CFC0] py-8"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <WaveformMotif />
        </motion.div>

        <ul className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map(({ icon: Icon, title, copy }, index) => (
            <motion.li
              key={title}
              className="border-t border-[#D9CFC0] pt-5"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5% 0px' }}
              transition={{
                duration: 0.7,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <Icon className="h-5 w-5 text-[#4A6E9B]" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl text-[#1B3157]">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-[#626B7C]">{copy}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Stat({ number, label, note }: { number: number; label: string; note?: string }) {
  return (
    <div>
      <div className="font-display text-4xl text-[#1B3157]">{number}</div>
      <div className="mt-1 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#626B7C]">
        {label}
      </div>
      {note ? <div className="mt-1 text-xs text-[#4A6E9B]">{note}</div> : null}
    </div>
  )
}

function WaveformMotif() {
  return (
    <div className="grid items-center gap-6 md:grid-cols-[auto_1fr_auto]">
      <p className="font-mono text-[0.6rem] uppercase tracking-[0.3em] text-[#4A6E9B]">
        Signal &amp; landscape
      </p>
      <svg
        viewBox="0 0 1200 90"
        className="h-auto w-full"
        aria-hidden="true"
        preserveAspectRatio="none"
      >
        <path
          d="M0 55 C60 55, 80 20, 120 20 C160 20, 180 55, 240 55 C300 55, 320 70, 360 55 C400 40, 430 15, 480 30 C530 45, 560 75, 600 55 C640 35, 660 10, 700 25 C740 40, 770 75, 820 55 C870 35, 900 45, 940 55 C980 65, 1020 55, 1060 50 C1100 45, 1140 55, 1200 55"
          fill="none"
          stroke="#6689B5"
          strokeWidth="1.2"
          opacity="0.7"
        />
        <path
          d="M0 62 C70 62, 100 80, 150 72 C200 64, 240 40, 300 48 C360 56, 400 82, 460 72 C520 62, 560 30, 620 44 C680 58, 720 78, 780 66 C840 54, 880 42, 940 50 C1000 58, 1060 66, 1120 60 L1200 62"
          fill="none"
          stroke="#1B3157"
          strokeWidth="0.8"
          opacity="0.2"
        />
        {[120, 360, 600, 820, 1060].map((cx) => (
          <circle key={cx} cx={cx} cy={55} r="2.5" fill="#F9EEE2" stroke="#6689B5" strokeWidth="1" />
        ))}
      </svg>
      <p className="font-display text-lg italic text-[#1B3157]/70">Bengaluru</p>
    </div>
  )
}
