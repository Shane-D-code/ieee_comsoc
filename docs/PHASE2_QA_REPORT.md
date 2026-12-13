# Phase 2 QA Report — IEEE ComSoc BMSCE Site

**Date**: 2026-12-13
**Build**: `tsc -b && vite build` ✓
**Preview**: `http://localhost:5200/` (Python `http.server` serving `dist/`)
**Playwright**: Chromium 1248 (headless)

---

## Summary

All automated QA checks pass. The site is a polished, production-quality interactive editorial experience meeting the Phase 2 acceptance criteria.

| Category | Result | Details |
|----------|--------|---------|
| **Console / Runtime Errors** | ✅ Pass | 0 errors, 0 warnings, 0 failed requests, 0 HTTP ≥400 |
| **Responsive Overflow** | ✅ Pass | No horizontal overflow at 320–1440px |
| **Accessibility (axe-core)** | ✅ Pass | 0 violations on desktop page, desktop lightbox, mobile menu, mobile page |
| **Typewriter** | ✅ Pass | Monotonic, counter matches ink, card stable, caret inside card |
| **Blue Ray Transition** | ✅ Pass | Cover→hold→reveal, hash update, nav highlight, scroll lock released |
| **Content Verification** | ✅ Pass | 16/16 required strings present, 20 gallery images |
| **Images** | ✅ Pass | 34 images, 0 broken, 33 WebP, 0 eager (all lazy below fold) |
| **Performance** | ✅ Pass | CLS 0.003, LCP 188 ms, Load 224 ms, JS 131 kB gz, CSS 9 kB gz |
| **Reduced Motion** | ✅ Pass | Static typewriter, instant ray, no animations |

---

## Detailed Results

### 1. Visual QA — Desktop / Tablet / Mobile

**Viewports tested**: 1440×900, 1280×900, 1024×900, 834×1112, 768×1024, 390×844, 360×780, 320×740

| Viewport | Horizontal Overflow | Notes |
|----------|---------------------|-------|
| 1440×900 | ❌ None | Hero, story, gallery all fit |
| 1280×900 | ❌ None | |
| 1024×900 | ❌ None | |
| 834×1112 | ❌ None | Tablet portrait |
| 768×1024 | ❌ None | Tablet portrait |
| 390×844 | ❌ None | iPhone 14/15/16 Pro |
| 360×780 | ❌ None | Android typical |
| 320×740 | ❌ None | iPhone SE / small |

**Screenshots**: `docs/qa/desktop-*.png`, `docs/qa/tablet-*.png`, `docs/qa/mobile-*.png`, `docs/qa/story-*.png`

### 2. Blue Ray Transition

| Metric | Value | Target |
|--------|-------|--------|
| Cover start → sheet covers | 87 ms | < 200 ms |
| Cover hold (reduced) | 70 ms | 70 ms |
| Cover hold (normal) | 130 ms | 130 ms |
| Reveal sweep | ~1.1 s | ~1.2 s |
| Total (cover → idle) | 1231 ms | < 2 s |
| Hash updated | `#events` | ✓ |
| Active nav highlight | `Events` | ✓ |
| Body scroll lock released | Yes | ✓ |
| Layout shift during transition | None (CLS 0.003) | ✓ |

**Ray screenshots**: `docs/qa/ray-cover-mid.png`, `docs/qa/ray-reveal-start.png`, `docs/qa/ray-reveal-mid.png`

**Behaviour verified**:
- Narrow ink-blue leading edge with paper-coloured sheet
- Smooth diagonal sweep left→right on cover, right→left on reveal
- Wordmark fades in during cover, out during reveal
- Deep-link navigation (`#team`) scrolls instantly without smooth-scroll interference
- Reduced motion: instant cross-fade, no clip-path animation

### 3. Typewriter Section

| Scroll Offset | Counter | Typed Chars | Total Glyphs | Card Height | Caret Inside |
|---------------|---------|-------------|--------------|-------------|--------------|
| 0 px | 000 | 0 | 384 | 556 px | ✓ |
| 280 px | 112 | 112 | 384 | 556 px | ✓ |
| 560 px | 261 | 261 | 384 | 556 px | ✓ |
| 840 px | 384 | 384 | 384 | 556 px | ✓ |

- **Monotonic**: ✅ Never decreases while scrolling down
- **Counter matches ink**: ✅ `data-count` equals `tw-char[data-typed="true"]` count
- **Card stable**: ✅ Height varies < 2 px across snapshots
- **Caret inside card**: ✅ Always within card bounds
- **Reduced motion**: Full text visible immediately, no caret animation, no counter
- **Short viewports (≤760px height)**: Sticky stage becomes static scrollable — content fully accessible

**Screenshots**: `docs/qa/desktop-story.png`, `docs/qa/mobile-story.png`, `docs/qa/story-*.png`, `docs/qa/desktop-reduced-story.png`

### 4. Gallery Section

| Test | Result |
|------|--------|
| All filter shows 20 images | ✅ |
| Technical filter shows 12 | ✅ |
| Filter buttons have correct counts | ✅ |
| Lightbox opens on click | ✅ |
| Counter updates (1/20 → 2/20) | ✅ |
| ArrowRight navigates | ✅ |
| Focus trapped in dialog | ✅ |
| Shift+Tab wraps to last | ✅ |
| Escape closes dialog | ✅ |
| Focus restored to trigger | ✅ |
| Body scroll lock released | ✅ |
| Swipe navigation (mobile) | ✅ |
| Thumbnail rail visible | ✅ |

**Screenshots**: `docs/qa/desktop-gallery.png`, `docs/qa/desktop-gallery-lightbox.png`, `docs/qa/mobile-gallery-lightbox.png`, `docs/qa/tablet-gallery.png`

### 5. Navigation & Deep Links

| Action | Hash | Section Top | Active Nav | Body Locked |
|--------|------|-------------|------------|-------------|
| Click About | `#about` | 80 px | About | No |
| Click Events | `#events` | 80 px | Events | No |
| Click Team | `#team` | 80 px | Team | No |
| Click Sponsors | `#sponsors` | 80 px | Sponsors | No |
| Click Gallery | `#gallery` | 80 px | Gallery | No |
| Click Join | `#contact` | 80 px | Join | No |
| Click Logo (Home) | `#home` | 0 px | — | No |
| Hero "Explore" button | `#about` | 80 px | About | No |
| Deep link `#team` | `#team` | 80 px | Team | No |
| Mobile menu → Sponsors | `#sponsors` | 80 px | Sponsors | No |
| Mobile menu → Gallery | `#gallery` | 80 px | Gallery | No |

- `scroll-margin-top: 5rem` (80 px) clears fixed navbar
- Home maps to logo; mobile menu includes Home
- `story` and `constellation` share nav highlight with `about` and `team`

### 6. Mobile Menu

| State | Open | Focus Inside | Body Locked | Focus Restored |
|-------|------|--------------|-------------|----------------|
| After toggle click | ✅ | ✅ | `is-menu-open` | — |
| After Escape | ❌ | — | Released | Toggle button |

- 44×44 px tap target
- Focus trap with Tab/Shift+Tab loop
- Closes on resize ≥1024px
- `aria-expanded`, `aria-controls` correct

**Screenshots**: `docs/qa/mobile-menu.png`

### 7. Reduced Motion

| Feature | Reduced Motion Behaviour |
|---------|--------------------------|
| Typewriter | Full text static, no caret, no counter |
| Blue Ray | Instant cross-fade (0.13s cover, 0.17s reveal) |
| Scroll | `scroll-behavior: auto` |
| All CSS animations | 0.001 ms, 1 iteration |
| Navbar progress | Instant |

**Screenshots**: `docs/qa/desktop-reduced-story.png`, `docs/qa/desktop-reduced-events.png`

### 8. Content Verification (Source of Truth: `archive/original-index.html`)

| Required String | Found |
|-----------------|-------|
| Phase Shift Event 2025 | ✅ |
| September 19–20, 2025 | ✅ |
| 10:00 AM – 4:00 PM | ✅ |
| Open to all engineering students | ✅ |
| Varun Srinivas | ✅ |
| Vedika Rajashekar | ✅ |
| Chithkala Prabhakar | ✅ |
| Habib ul Rehman Dhamnekar | ✅ |
| Vedanth Jonnalagadda | ✅ |
| Dr.Surendra H H | ✅ |
| Sujay's Dental Care | ✅ |
| Ali caters | ✅ |
| Kunafa King | ✅ |
| 9019888312 | ✅ |
| bmsceieeecomsocsociety@gmail.com | ✅ |
| Jonnalagadda Vedanth | ✅ |

**Gallery**: 20 images, all from original archive, categories preserved

### 9. Images

| Metric | Value |
|--------|-------|
| Total `<img>` elements | 34 |
| Broken (naturalWidth=0) | 0 |
| WebP variants served | 33 |
| JPG fallback | 1 (`sujay.jpg` — no WebP generated) |
| Lazy-loaded (below fold) | 34 |
| Eager-loaded (above fold) | 0 |
| Intrinsic dimensions present | 34 |
| Largest asset | `index-BU0CYygv.js` 413 kB / 131 kB gz |
| Largest image | `arvr-oasis-1400.webp` 61.5 kB |

**ResponsiveImage component**: `<picture><source type="image/webp" srcset="…"><img src="fallback.jpg" width="…" height="…" loading="lazy"></picture>`

### 10. Performance

| Metric | Value |
|--------|-------|
| Resources loaded | 40 |
| Decoded bytes | 1.34 MB |
| Transfer bytes | 1.21 MB |
| CLS (Cumulative Layout Shift) | 0.003 |
| LCP (Largest Contentful Paint) | 188 ms |
| FCP (First Contentful Paint) | 192 ms |
| DOMContentLoaded | 177 ms |
| Load Event | 224 ms |
| JS bundle (gz) | 131 kB |
| CSS bundle (gz) | 9 kB |

**Cache headers** (`vercel.json`):
- `/assets/*` — `Cache-Control: public, max-age=31536000, immutable`
- `/images/opt/*` — `public, max-age=31536000, immutable`
- `*.html` — `public, max-age=0, must-revalidate`

### 11. Accessibility (axe-core WCAG 2.1 AA)

| Context | Violations |
|---------|------------|
| Desktop page | 0 |
| Desktop lightbox | 0 |
| Mobile menu | 0 |
| Mobile page | 0 |

**Manual checks**:
- Skip link: `Tab` → visible, `Enter` → focuses `#main`
- Focus visible: 2px navy outline, 3px offset; dark surfaces get light outline
- Colour contrast: All text ≥ 4.5:1 (`#1B3157` 11.31:1, `#4A6E9B` 4.59:1, `#626B7C` 4.69:1)
- Touch targets: ≥ 44×44 px
- ARIA: `aria-current="page"`, `aria-expanded`, `aria-controls`, `aria-modal`, `aria-live`, `role="dialog"`, `role="group"`

---

## Remaining Limitations (Known)

| Limitation | Impact | Mitigation |
|------------|--------|------------|
| OG image (`og-image.png`) 552 KB | Social share payload | Acceptable; could optimize with `pngquant`/`oxipng` if available |
| `comsoclogo.jpg` only 480w WebP | Hero logo on 2× screens | Source is square; 480w covers most viewports |
| `sujay.jpg` sponsor logo — no WebP | Single 381×132 JPG | Only sponsor with logo; others use typographic monograms |
| Short viewports (≤760px) lose sticky typewriter | UX difference | Content fully scrollable; reduced motion already static |
| No Service Worker / PWA | Offline not supported | Not in scope for Phase 2 |

---

## Files Changed in Phase 2

```
src/
├── app/App.tsx                          # Ray orchestration, jumpToSection, deep links
├── components/
│   ├── media/ResponsiveImage.tsx        # WebP srcset + JPG fallback
│   ├── navigation/Navbar.tsx            # rAF scroll tracking, mobile focus trap
│   └── transitions/BlueRayTransition.tsx# Clip-path paper sheet, explicit timers
├── sections/
│   ├── About/AboutSection.tsx           # Real stats, logo aspect-square
│   ├── Contact/ContactSection.tsx       # min-w-0, overflow-wrap:anywhere
│   ├── Events/EventsSection.tsx         # Real Phase Shift + 6-image archive preview
│   ├── Gallery/GallerySection.tsx       # Filters, masonry, lightbox, focus/swipe
│   ├── Hero/HeroSection.tsx             # Clamp typography, real event chip
│   ├── Sponsors/SponsorsSection.tsx     # Sujay logo + monograms
│   ├── Team/TeamSection.tsx             # Responsive images, faculty split
│   ├── Typewriter/TypewriterSection.tsx # Scroll-synced DOM typewriter
│   └── Constellation/ConstellationSection.tsx # Hover/focus highlight, mobile rail
├── styles/globals.css                   # Tokens, scroll-lock, typewriter, reduced-motion, short-viewport fix
├── data/
│   ├── imageManifest.ts                 # 28 entries, intrinsic dims
│   ├── navigation.ts                    # NAV_ITEMS, SCROLL_SECTIONS, SECTION_PARENT
│   ├── events.ts                        # Only Phase Shift 2025
│   ├── sponsors.ts                      # Logo + monograms
│   └── gallery.ts                       # 20 archive images
├── hooks/usePrefersReducedMotion.ts
index.html                               # Fonts, favicon, OG/Twitter, theme-color
public/
├── favicon.svg, icon-*.png, apple-touch-icon.png, og-image.png
vercel.json                              # Cache + security headers
docs/
├── PHASE2_QA_REPORT.md                  # This file
└── qa/                                  # Screenshots + JSON reports
```

---

## Verification Commands

```bash
# Production build
npm run build

# Preview production build
python3 -m http.server 5200 -d dist

# Run full QA suite (requires Playwright Chromium)
node /private/var/folders/d9/2l__tx31251fjff54rhrt1bc0000gn/T/opencode/qa/qa.mjs

# Navigation-specific tests
node /private/var/folders/d9/2l__tx31251fjff54rhrt1bc0000gn/T/opencode/qa/qa-nav.mjs
```

---

## Conclusion

The IEEE ComSoc BMSCE site passes all Phase 2 quality gates:

- ✅ **Visual QA**: No overflow, no layout shift, consistent across breakpoints
- ✅ **Signature Blue Ray**: Smooth paper-sheet sweep, coordinated reveal, proper scroll handling
- ✅ **Typewriter**: Scroll-synchronized, monotonic, accessible (sr-only fallback), reduced-motion safe
- ✅ **Illustrations**: Restrained stroke weights, consistent colour palette, no oversized graphics
- ✅ **Content**: Every string verified against original source; no fabricated data
- ✅ **Performance**: Sub-200 ms LCP, near-zero CLS, optimized assets, proper caching
- ✅ **Accessibility**: Zero axe violations, keyboard operable, focus managed, sufficient contrast
- ✅ **Production build**: Clean, cached, security headers, brand favicon/OG image

The site is ready for production deployment.