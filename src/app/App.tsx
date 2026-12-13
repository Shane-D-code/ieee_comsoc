import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { MotionConfig } from 'motion/react'
import Navbar from '../components/navigation/Navbar'
import BlueRayTransition, { type RayPhase } from '../components/transitions/BlueRayTransition'
import Footer from '../components/layout/Footer'
import HeroSection from '../sections/Hero/HeroSection'
import AboutSection from '../sections/About/AboutSection'
import TypewriterSection from '../sections/Typewriter/TypewriterSection'
import EventsSection from '../sections/Events/EventsSection'
import TeamSection from '../sections/Team/TeamSection'
import ConstellationSection from '../sections/Constellation/ConstellationSection'
import SponsorsSection from '../sections/Sponsors/SponsorsSection'
import GallerySection from '../sections/Gallery/GallerySection'
import ContactSection from '../sections/Contact/ContactSection'
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion'
import { NAV_ITEMS, type NavTarget } from '../data/navigation'

// Sections do not depend on the ray phase; memo keeps navigation transitions cheap.
const MemoHero = memo(HeroSection)
const MemoAbout = memo(AboutSection)
const MemoStory = memo(TypewriterSection)
const MemoEvents = memo(EventsSection)
const MemoTeam = memo(TeamSection)
const MemoConstellation = memo(ConstellationSection)
const MemoSponsors = memo(SponsorsSection)
const MemoGallery = memo(GallerySection)
const MemoContact = memo(ContactSection)

function focusSection(id: string) {
  const element = document.getElementById(id)
  if (!element) return
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1')
  element.focus({ preventScroll: true })
}

const NAV_OFFSET = 80

/**
 * Jump without the CSS smooth-scroll easing. `scrollIntoView` follows
 * `html { scroll-behavior: smooth }`, so the sheet could reveal mid-scroll.
 */
function jumpToSection(id: string) {
  const element = document.getElementById(id)
  if (!element) return
  const top = id === 'home' ? 0 : element.getBoundingClientRect().top + window.scrollY - NAV_OFFSET
  // `behavior: 'instant'` bypasses the CSS smooth-scroll easing even while the
  // page is locked, so the sheet reveals on the destination, never mid-scroll.
  window.scrollTo({ top: Math.max(0, Math.round(top)), left: 0, behavior: 'instant' })
}

export default function App() {
  const reduced = usePrefersReducedMotion()
  const [phase, setPhase] = useState<RayPhase>('idle')
  const pendingTarget = useRef<string | null>(null)
  const lockRef = useRef(false)
  const holdTimer = useRef<number | null>(null)

  const navigateTo = useCallback((id: NavTarget) => {
    if (lockRef.current) return
    lockRef.current = true
    pendingTarget.current = id
    setPhase('cover')
  }, [])

  const handleCovered = useCallback(() => {
    const target = pendingTarget.current
    if (target) {
      jumpToSection(target)
      window.history.replaceState(null, '', `#${target}`)
      window.requestAnimationFrame(() => focusSection(target))
    }
    holdTimer.current = window.setTimeout(
      () => setPhase('reveal'),
      reduced ? 70 : 130,
    )
  }, [reduced])

  const handleDone = useCallback(() => {
    if (holdTimer.current) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
    }
    lockRef.current = false
    pendingTarget.current = null
    setPhase('idle')
  }, [])

  const explore = useCallback(() => navigateTo('about'), [navigateTo])

  // Lock the page only while the transition is mounted.
  const transitioning = phase !== 'idle'
  useEffect(() => {
    if (!transitioning) return
    document.body.classList.add('is-locked')
    return () => document.body.classList.remove('is-locked')
  }, [transitioning])

  // Guard against a stuck overlay if a timer is ever interrupted.
  useEffect(() => {
    if (!transitioning) return
    const safety = window.setTimeout(() => {
      lockRef.current = false
      pendingTarget.current = null
      setPhase('idle')
    }, 2600)
    return () => window.clearTimeout(safety)
  }, [transitioning])

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current)
    }
  }, [])

  // Respect deep links without a long smooth-scroll on first paint.
  useEffect(() => {
    const id = window.location.hash.replace('#', '')
    if (!id) return
    const element = document.getElementById(id)
    if (!element) return
    jumpToSection(id)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Navbar items={NAV_ITEMS} onNavigate={navigateTo} />
      <BlueRayTransition
        phase={phase}
        reduced={reduced}
        onCovered={handleCovered}
        onDone={handleDone}
      />

      <main id="main" tabIndex={-1}>
        <MemoHero onExplore={explore} onNavigate={navigateTo} />
        <MemoAbout />
        <MemoStory />
        <MemoEvents onNavigate={navigateTo} />
        <MemoTeam />
        <MemoConstellation />
        <MemoSponsors />
        <MemoGallery />
        <MemoContact />
      </main>

      <Footer onNavigate={navigateTo} />
    </MotionConfig>
  )
}
