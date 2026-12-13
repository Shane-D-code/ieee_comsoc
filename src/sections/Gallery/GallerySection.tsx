import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { galleryImages } from '../../data/gallery'
import ResponsiveImage from '../../components/media/ResponsiveImage'

const ALL = 'All'

export default function GallerySection() {
  const [category, setCategory] = useState(ALL)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(
    () =>
      category === ALL
        ? galleryImages
        : galleryImages.filter((image) => image.category === category),
    [category],
  )

  const categories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const image of galleryImages) {
      counts.set(image.category, (counts.get(image.category) ?? 0) + 1)
    }
    return [ALL, ...Array.from(counts.keys())].map((name) => ({
      name,
      count: name === ALL ? galleryImages.length : (counts.get(name) ?? 0),
    }))
  }, [])

  const currentIndex = selectedId
    ? filtered.findIndex((image) => image.id === selectedId)
    : -1
  const current = currentIndex >= 0 ? filtered[currentIndex] : null

  const restoreRef = useRef<HTMLElement | null>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const thumbRefs = useRef(new Map<string, HTMLButtonElement>())
  const touchX = useRef<number | null>(null)

  const close = useCallback(() => setSelectedId(null), [])

  const open = useCallback((id: string, trigger: HTMLElement) => {
    restoreRef.current = trigger
    setSelectedId(id)
  }, [])

  const step = useCallback(
    (delta: number) => {
      setSelectedId((active) => {
        if (!active || filtered.length < 2) return active
        const index = filtered.findIndex((image) => image.id === active)
        if (index < 0) return active
        return filtered[(index + delta + filtered.length) % filtered.length].id
      })
    },
    [filtered],
  )

  const chooseCategory = useCallback((next: string) => {
    setSelectedId(null)
    setCategory(next)
  }, [])

  const isOpen = selectedId !== null

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('is-locked')
    closeRef.current?.focus({ preventScroll: true })

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
        return
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
        return
      }
      if (event.key !== 'Tab') return
      const dialog = dialogRef.current
      if (!dialog) return
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)
      if (focusables.length === 0) return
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
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.classList.remove('is-locked')
      restoreRef.current?.focus?.({ preventScroll: true })
    }
  }, [close, isOpen, step])

  useEffect(() => {
    if (!selectedId) return
    const thumb = thumbRefs.current.get(selectedId)
    if (!thumb) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    thumb.scrollIntoView({
      behavior: reduce ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'center',
    })
  }, [selectedId])

  const onTouchStart = (event: React.TouchEvent) => {
    touchX.current = event.touches[0]?.clientX ?? null
  }

  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchX.current === null) return
    const delta = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current
    touchX.current = null
    if (Math.abs(delta) < 52) return
    step(delta > 0 ? -1 : 1)
  }

  return (
    <section id="gallery" aria-labelledby="gallery-title" className="bg-[#F9EEE2] py-24 md:py-32">
      <div className="container-shell">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="section-label">Archive</p>
            <h2
              id="gallery-title"
              className="mt-5 font-display text-4xl leading-[1.05] text-[#1B3157] md:text-5xl lg:text-6xl"
            >
              Moments in frame
            </h2>
            <p className="mt-6 max-w-xl text-[0.98rem] leading-8 text-[#42536C]">
              Photographs from IEEE ComSoc BMSCE activities throughout the year — twenty
              moments from the chapter archive.
            </p>
          </div>
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[#626B7C]">
            {filtered.length} {filtered.length === 1 ? 'photograph' : 'photographs'}
          </p>
        </div>

        <div
          className="mt-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Filter gallery by category"
        >
          {categories.map(({ name, count }) => {
            const active = category === name
            return (
              <button
                key={name}
                type="button"
                onClick={() => chooseCategory(name)}
                aria-pressed={active}
                className={[
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.16em] transition-colors',
                  active
                    ? 'border-[#1B3157] bg-[#1B3157] text-[#F9EEE2]'
                    : 'border-[#D9CFC0] text-[#4F5C6E] hover:border-[#4A6E9B] hover:text-[#1B3157]',
                ].join(' ')}
              >
                {name}
                <span
                  className={[
                    'tabular-nums text-[0.55rem]',
                    active ? 'text-[#D7E3F2]' : 'text-[#626B7C]',
                  ].join(' ')}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <ul data-gallery-grid className="mt-9 columns-2 gap-3 md:columns-3 md:gap-4 lg:columns-4">
          {filtered.map((image, index) => (
            <motion.li
              key={image.id}
              className="mb-3 break-inside-avoid md:mb-4"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-4% 0px' }}
              transition={{ duration: 0.45, delay: Math.min(index * 0.02, 0.2) }}
            >
              <button
                type="button"
                onClick={(event) => open(image.id, event.currentTarget)}
                aria-label={`Open image: ${image.alt}`}
                aria-haspopup="dialog"
                data-gallery-id={image.id}
                className="group block w-full overflow-hidden border border-[#D9CFC0] bg-[#FFF9F2] p-2 text-left transition-colors hover:border-[#4A6E9B]/60"
              >
                <span className="block overflow-hidden bg-[#EDE4D4]">
                  <ResponsiveImage
                    src={image.src}
                    alt={image.alt}
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="h-auto w-full object-cover grayscale-[10%] sepia-[6%] transition-transform duration-700 group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
                  />
                </span>
                <span className="flex items-start justify-between gap-3 px-1 pb-1 pt-3">
                  <span className="text-[0.74rem] leading-5 text-[#42536C]">{image.alt}</span>
                  <span className="shrink-0 pt-0.5 font-mono text-[0.48rem] uppercase tracking-[0.14em] text-[#626B7C]">
                    {image.category}
                  </span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            ref={dialogRef}
            data-surface="dark"
            className="fixed inset-0 z-[110] flex flex-col bg-[#13233F]/95 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={`Image viewer: ${current.alt}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) close()
            }}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <p
                  className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-[#D9CFC0]/85"
                  aria-live="polite"
                >
                  {currentIndex + 1} / {filtered.length}
                </p>
                <p className="mt-1 truncate font-mono text-[0.52rem] uppercase tracking-[0.18em] text-[#A8BDD5]">
                  {current.category}
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close image viewer"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#F9EEE2] transition-colors hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center px-3 sm:px-6">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                disabled={filtered.length < 2}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#F9EEE2] transition-colors hover:bg-white/10 disabled:opacity-30 sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <motion.figure
                key={current.id}
                className="mx-1 flex min-w-0 flex-1 flex-col items-center sm:mx-3"
                initial={{ opacity: 0.35 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <ResponsiveImage
                  src={current.src}
                  alt={current.alt}
                  sizes="(max-width: 1024px) 90vw, 1100px"
                  loading="eager"
                  fetchPriority="high"
                  className="max-h-[66svh] w-auto max-w-full border border-[#F9EEE2]/10 object-contain"
                />
                <figcaption
                  id="gallery-caption"
                  className="mt-4 max-w-2xl text-center font-display text-lg leading-snug text-[#F9EEE2]/90"
                >
                  {current.alt}
                </figcaption>
              </motion.figure>

              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                disabled={filtered.length < 2}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#F9EEE2] transition-colors hover:bg-white/10 disabled:opacity-30 sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className="shrink-0 border-t border-[#F9EEE2]/10 px-4 py-3 sm:px-6">
              <div
                className="flex gap-2 overflow-x-auto pb-1"
                role="group"
                aria-label="Choose another photograph"
              >
                {filtered.map((image) => {
                  const active = image.id === current.id
                  return (
                    <button
                      key={image.id}
                      ref={(element) => {
                        if (element) thumbRefs.current.set(image.id, element)
                        else thumbRefs.current.delete(image.id)
                      }}
                      type="button"
                      onClick={() => setSelectedId(image.id)}
                      aria-label={`Show image: ${image.alt}`}
                      aria-current={active ? 'true' : undefined}
                      className={[
                        'relative block h-12 w-16 shrink-0 overflow-hidden border transition-colors sm:h-14 sm:w-20',
                        active
                          ? 'border-[#D7E3F2]'
                          : 'border-transparent opacity-60 hover:opacity-100',
                      ].join(' ')}
                    >
                      <ResponsiveImage
                        src={image.src}
                        alt=""
                        sizes="80px"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
