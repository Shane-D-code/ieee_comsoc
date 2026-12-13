import { useCallback, useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import {
  SCROLL_SECTIONS,
  SECTION_PARENT,
  type NavItem,
  type NavTarget,
} from '../../data/navigation'

interface NavbarProps {
  items: readonly NavItem[]
  onNavigate: (id: NavTarget) => void
}

const HOME_ITEM = { id: 'home', label: 'Home' } as const

export default function Navbar({ items, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState<NavTarget>('home')
  const [open, setOpen] = useState(false)

  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const mobileItems = [HOME_ITEM, ...items]

  // One rAF-throttled listener drives the background, active link and progress rule.
  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const y = window.scrollY
      setScrolled(y > 24)

      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`
      }

      const probe = y + window.innerHeight * 0.38
      let next: NavTarget = 'home'
      for (const id of SCROLL_SECTIONS) {
        const el = document.getElementById(id)
        if (!el) continue
        if (el.getBoundingClientRect().top + y <= probe) {
          next = SECTION_PARENT[id]
        }
      }
      setActiveSection((previous) => (previous === next ? previous : next))
    }

    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Mobile menu: scroll lock, initial focus, Escape and a simple focus loop.
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    if (!panel) return

    document.body.classList.add('is-menu-open')
    const focusables = panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )
    focusables[0]?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    const query = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (query.matches) setOpen(false)
    }
    query.addEventListener('change', onChange)

    return () => {
      document.body.classList.remove('is-menu-open')
      document.removeEventListener('keydown', onKey)
      query.removeEventListener('change', onChange)
    }
  }, [open])

  const handleNav = useCallback(
    (id: NavTarget) => {
      if (open) {
        setOpen(false)
        toggleRef.current?.focus()
        window.setTimeout(() => onNavigate(id), 80)
        return
      }
      onNavigate(id)
    },
    [onNavigate, open],
  )

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300',
        scrolled || open
          ? 'border-b border-[#D9CFC0]/70 bg-[#F9EEE2]/94 shadow-[0_1px_0_rgba(27,49,87,0.04)] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent',
      ].join(' ')}
    >
      <nav aria-label="Primary" className="container-shell flex items-center justify-between gap-6 py-4 md:py-5">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="group flex items-baseline gap-2 text-[#1B3157]"
          aria-label="IEEE ComSoc BMSCE — home"
        >
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.32em] text-[#4A6E9B]">IEEE</span>
          <span className="font-display text-xl tracking-wide md:text-2xl">ComSoc</span>
          <span className="hidden font-mono text-[0.58rem] uppercase tracking-[0.24em] text-[#626B7C] sm:inline">
            BMSCE
          </span>
        </button>

        <ul className="hidden items-center gap-7 lg:flex">
          {items.map((item) => {
            const isActive = activeSection === item.id
            if (item.id === 'contact') {
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className="rounded-full border border-[#1B3157]/35 px-5 py-2 font-mono text-[0.64rem] uppercase tracking-[0.2em] text-[#1B3157] transition-colors hover:bg-[#1B3157] hover:text-[#F9EEE2]"
                  >
                    {item.label}
                  </button>
                </li>
              )
            }
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className="relative py-1 font-mono text-[0.66rem] uppercase tracking-[0.2em] text-[#1B3157]/80 transition-colors hover:text-[#1B3157]"
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={[
                      'absolute -bottom-1 left-0 h-px bg-[#1B3157] transition-all duration-300',
                      isActive ? 'w-full opacity-100' : 'w-0 opacity-0',
                    ].join(' ')}
                  />
                </button>
              </li>
            )
          })}
        </ul>

        <button
          ref={toggleRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-[#1B3157] lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <span
        ref={progressRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-[#4A6E9B]/55"
      />

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="mobile-nav"
            className="border-t border-[#D9CFC0]/70 bg-[#F9EEE2]/98 backdrop-blur-md lg:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="container-shell flex flex-col py-4">
              {mobileItems.map((item) => {
                const isActive = activeSection === item.id
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.id)}
                      className="flex min-h-12 w-full items-center justify-between border-b border-[#D9CFC0]/50 py-4 text-left font-display text-2xl text-[#1B3157]"
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={[
                          'font-mono text-[0.6rem] uppercase tracking-[0.2em]',
                          isActive ? 'text-[#4A6E9B]' : 'text-[#626B7C]',
                        ].join(' ')}
                      >
                        {isActive ? '●' : '↗'}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
