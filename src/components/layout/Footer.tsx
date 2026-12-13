import { NAV_ITEMS, type NavTarget } from '../../data/navigation'

const FOOTER_NAV: readonly { id: NavTarget; label: string }[] = [
  { id: 'home', label: 'Home' },
  ...NAV_ITEMS,
]

interface FooterProps {
  onNavigate: (id: NavTarget) => void
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer data-surface="dark" className="bg-[#1B3157] text-[#F9EEE2]">
      <div className="container-shell py-14 md:py-16">
        <div className="grid gap-10 border-b border-[#F9EEE2]/12 pb-10 md:grid-cols-[1.2fr_0.8fr_1fr]">
          <div>
            <p className="font-display text-3xl tracking-tight">
              IEEE ComSoc <span className="text-[#A8BDD5]">BMSCE</span>
            </p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#D7DFEA]/80">
              The Communication Society student chapter at BMS College of Engineering, Bengaluru.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="mt-6 inline-flex items-center gap-2 border-b border-[#F9EEE2]/30 pb-1 font-mono text-[0.58rem] uppercase tracking-[0.2em] text-[#D7DFEA] transition-colors hover:border-[#F9EEE2] hover:text-[#F9EEE2]"
            >
              Back to top
              <span aria-hidden="true">↑</span>
            </button>
          </div>

          <div>
            <h2 className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-[#A8BDD5]">
              Explore
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              {FOOTER_NAV.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-[#F9EEE2]/80 transition-colors hover:text-[#F9EEE2]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-[0.6rem] uppercase tracking-[0.28em] text-[#A8BDD5]">
              Contact
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href="tel:9019888312"
                  className="text-[#F9EEE2]/80 transition-colors hover:text-[#F9EEE2]"
                >
                  Chairperson · 9019888312
                </a>
              </li>
              <li>
                <a
                  href="mailto:bmsceieeecomsocsociety@gmail.com"
                  className="break-words text-[#F9EEE2]/80 transition-colors hover:text-[#F9EEE2]"
                >
                  bmsceieeecomsocsociety@gmail.com
                </a>
              </li>
              <li className="flex gap-5 pt-2">
                <a
                  href="https://www.ieee.org"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="IEEE website (opens in a new tab)"
                  className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#A8BDD5] transition-colors hover:text-[#F9EEE2]"
                >
                  IEEE <span aria-hidden="true">↗</span>
                </a>
                <a
                  href="https://www.comsoc.org"
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="IEEE ComSoc website (opens in a new tab)"
                  className="font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#A8BDD5] transition-colors hover:text-[#F9EEE2]"
                >
                  ComSoc <span aria-hidden="true">↗</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-xs text-[#F9EEE2]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>IEEE ComSoc BMSCE 2025. All rights reserved.</p>
          <p>Designed, Built and Managed by Jonnalagadda Vedanth.</p>
        </div>
      </div>
    </footer>
  )
}
