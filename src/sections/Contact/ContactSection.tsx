import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react'

const EMAIL = 'bmsceieeecomsocsociety@gmail.com'
const PHONE = '9019888312'
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent(
  'IEEE ComSoc BMSCE — Membership enquiry',
)}`

export default function ContactSection() {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <p className="section-label">Join &amp; contact</p>
            <h2
              id="contact-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              Become part of
              <br />
              <span className="italic text-[#4A6E9B]">the network.</span>
            </h2>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
              Interested in wireless communications, networking, IoT or emerging technology?
              Reach out to the chapter and we’ll share the next opportunity to get involved.
            </p>

            <a
              href={MAILTO}
              className="group mt-10 inline-flex items-center gap-3 border border-[#1B3157] px-6 py-3.5 font-mono text-[0.64rem] uppercase tracking-[0.2em] text-[#1B3157] transition-colors hover:bg-[#1B3157] hover:text-[#F9EEE2]"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
              Email the chapter
              <ArrowUpRight
                className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="min-w-0 border border-[#D9CFC0] bg-[#FFF9F2]">
            <div className="divide-y divide-[#E8DFD1]">
              <ContactRow icon={Phone} label="Chairperson" value={PHONE} href={`tel:${PHONE}`} />
              <ContactRow icon={Mail} label="Email" value={EMAIL} href={MAILTO} />
              <ContactRow
                icon={MapPin}
                label="Campus"
                value="BMS College of Engineering, Bengaluru"
              />
            </div>
            <div className="flex items-center gap-3 border-t border-[#E8DFD1] px-6 py-4">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C69A61]" aria-hidden="true" />
              <p className="font-mono text-[0.54rem] uppercase tracking-[0.2em] text-[#626B7C]">
                Open to all engineering students
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <ContactLandscape />
        </div>
      </div>
    </section>
  )
}

function ContactRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Mail
  label: string
  value: string
  href?: string
}) {
  return (
    <div className="flex items-start gap-4 p-6">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#4A6E9B]" strokeWidth={1.5} aria-hidden="true" />
      <div className="min-w-0">
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.22em] text-[#626B7C]">{label}</p>
        {href ? (
          <a
            href={href}
            className="mt-2 block min-w-0 [overflow-wrap:anywhere] text-[#1B3157] transition-colors hover:text-[#4A6E9B]"
          >
            {value}
          </a>
        ) : (
          <p className="mt-2 text-[#1B3157]">{value}</p>
        )}
      </div>
    </div>
  )
}

function ContactLandscape() {
  return (
    <svg
      viewBox="0 0 1400 180"
      className="h-auto w-full"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <path
        d="M0 150 L80 110 L150 130 L240 85 L330 125 L430 95 L520 130 L620 88 L720 120 L820 92 L920 126 L1020 86 L1120 118 L1220 96 L1320 122 L1400 108"
        fill="none"
        stroke="#6689B5"
        strokeWidth="1.1"
        opacity="0.55"
      />
      <path
        d="M0 165 C120 158, 220 170, 340 160 C460 150, 560 168, 700 158 C840 148, 980 166, 1120 156 C1240 148, 1320 160, 1400 154"
        fill="none"
        stroke="#1B3157"
        strokeWidth="0.8"
        opacity="0.18"
      />
      <path
        d="M0 138 C100 132, 160 142, 260 130 C360 118, 430 138, 540 126 C650 114, 740 136, 860 124 C980 112, 1080 132, 1180 122 C1280 112, 1340 126, 1400 120"
        fill="none"
        stroke="#6689B5"
        strokeWidth="0.7"
        opacity="0.25"
      />
      {[240, 520, 820, 1120].map((cx, index) => (
        <circle
          key={cx}
          cx={cx}
          cy={[85, 130, 126, 118][index]}
          r="2.5"
          fill="#F9EEE2"
          stroke="#6689B5"
          strokeWidth="0.9"
        />
      ))}
      <text
        x="0"
        y="30"
        fontFamily="'IBM Plex Mono', monospace"
        fontSize="10"
        fill="#4A6E9B"
        letterSpacing="4"
        opacity="0.9"
      >
        OPEN CHANNEL
      </text>
      <line x1="120" y1="27" x2="1400" y2="27" stroke="#D9CFC0" strokeWidth="0.8" />
    </svg>
  )
}
