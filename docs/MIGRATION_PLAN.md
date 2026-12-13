# Migration Plan - INK & SIGNAL

## Migration Overview
**Project**: IEEE ComSoc BMSCE Website  
**Direction**: INK & SIGNAL - Traditional ink landscape meets modern communication engineering  
**Framework**: React + Vite + TypeScript  
**Styling**: Tailwind CSS with custom design tokens  
**Animation**: Motion/react primary, GSAP secondary  
**Deployment**: Vercel  

## Phase 0: FOUNDATION (Milestone 0)

### Tasks
1. ✅ Inspect existing codebase (COMPLETE)
2. ✅ Inventory all assets (COMPLETE)
3. ✅ Document content (COMPLETE)
4. ✅ Identify existing issues (COMPLETE)
5. ✅ Create migration plan (COMPLETE)

### Deliverables
- `docs/EXISTING_SITE_AUDIT.md` - Created
- `docs/ASSET_INVENTORY.md` - Created
- `docs/MIGRATION_PLAN.md` - Created

### Risks Identified
- ⚠️ All content embedded in HTML - must extract into typed data files
- ⚠️ No existing React/Vite/TypeScript setup - fresh foundation needed
- ⚠️ 36 images must be optimized and some redesigned for SVG approach
- ⚠️ Sponsor logos missing - may need placeholders or redraw
- ⚠️ Current CSS uses SaaS dashboard colors - must fully retheme

### Preservation Requirements
- All 28 gallery photographs preserved with proper alt text
- 6 officer profiles with names/roles preserved
- 3 sponsor names preserved (logos may need creation)
- Event "Phase Shift Event 2025" preserved with all details
- Contact info: Chairperson-9019888312, bmsceieeecomsocsociety@gmail.com
- Footer: Jonnalagadda Vedanth, 2025 copyright
- Chapter: BMS College of Engineering, Student Chapter

## Phase 1: FOUNDATION AND HERO (Milestone 1)

### Tasks
1. Set up React + Vite + TypeScript project
2. Configure Tailwind CSS with Ink & Signal design tokens
3. Create design system (colour tokens, typography, textures)
4. Configure Motion/react for animation
5. Implement paper grain texture (SVG feTurbulence)
6. Build navigation component
7. Build loading screen
8. Build BeamScene (hero SVG composition)
9. Build PaperWindow transition system
10. Implement first transition into About section

### Components to Build
- `src/components/layout/Navbar.tsx`
- `src/components/layout/MobileMenu.tsx`
- `src/components/layout/Footer.tsx`
- `src/components/layout/SectionFrame.tsx`
- `src/components/layout/ScrollProgress.tsx`
- `src/motion/BeamScene.tsx` - Hero SVG composition
- `src/motion/PaperWindow.tsx` - Sliding paper window
- `src/motion/PageTransition.tsx` - Page transition
- `src/motion/CloudLayer.tsx` - Floating clouds
- `src/motion/MountainParallax.tsx` - Mountain parallax
- `src/motion/AnimatedHeadline.tsx` - Hero typography animation
- `src/components/home/HeroSection.tsx` - Complete hero

### Deliverables
- Vite + React + TypeScript project scaffold
- Tailwind CSS configured with custom tokens
- Motion/react configured with shared config
- BeamScene hero component with opening animation
- PaperWindow transition system
- Navigation with hide/reveal on scroll
- Reduced-motion support at foundation level

## Phase 2: CORE CONTENT (Milestone 2)

### Tasks
1. Events system with interactive explorer
2. Event modals with Motion layoutId transitions
3. Team section with member cards
4. Member profiles with expandable details
5. Typed data files (events.ts, members.ts, sponsors.ts, gallery.ts)

### Components to Build
- `src/data/events.ts` - Typed event data
- `src/data/members.ts` - Typed member data
- `src/data/sponsors.ts` - Typed sponsor data
- `src/data/gallery.ts` - Typed gallery data
- `src/components/events/EventsSection.tsx`
- `src/components/events/EventCard.tsx`
- `src/components/events/EventExplorer.tsx`
- `src/components/events/EventModal.tsx`
- `src/components/team/TeamSection.tsx`
- `src/components/team/MemberCard.tsx`
- `src/components/team/MemberModal.tsx`

### Deliverables
- Interactive event filter system (year, category)
- Event modal with escape close, keyboard accessibility, focus trap
- Team section with architectural portrait frames
- Member cards with role badges and hover effects
- All content in typed React data files

## Phase 3: ADVANCED INTERACTION (Milestone 3)

### Tasks
1. Interactive communication network (Constellation section)
2. Sponsor grid with elegant display
3. Gallery with masonry layout and lightbox
4. Contact section with form/info
5. Footer with back-to-top interaction

### Components to Build
- `src/data/timeline.ts` - Chapter milestones
- `src/components/network/NetworkSection.tsx`
- `src/components/network/NetworkGraph.tsx`
- `src/components/network/NetworkNode.tsx`
- `src/components/sponsors/SponsorsSection.tsx`
- `src/components/sponsors/SponsorCard.tsx`
- `src/components/gallery/GallerySection.tsx`
- `src/components/gallery/GalleryGrid.tsx`
- `src/components/gallery/GalleryLightbox.tsx`
- `src/components/contact/ContactSection.tsx`

### Deliverables
- Network graph with 40 max nodes, hover highlights
- Elegant sponsor grid with logo cards
- Masonry gallery with staggered reveals and lightbox
- Contact section with social links and CTA
- Back-to-top interaction reversing opening visual

## Phase 4: PRODUCTION POLISH (Milestone 4)

### Tasks
1. Mobile optimization across all breakpoints
2. Accessibility testing (a11y)
3. Reduced-motion support throughout
4. Performance optimization (Lighthouse 90+)
5. SEO configuration (meta tags, Open Graph, Twitter cards)
6. Security headers (CSP, HSTS, etc.)
7. Vercel deployment configuration
8. Production build verification

### Deliverables
- Lighthouse Performance: 90+
- Accessibility: 95+
- SEO: 100
- Best Practices: 95+
- CLS below 0.05
- Vercel production deployment
- Complete verification report

## Screen Size Breakpoints
- **Large desktop**: 1440px+ - Full visual experience
- **Standard laptop**: 1024px - Full experience, adjusted parallax
- **Tablet**: 768px - Simplified parallax, responsive grid
- **Mobile**: 375px - Touch-friendly, reduced animation, simplified layout
- **Small mobile**: 320px - Minimal, essential content only

## Key Migration Constraints
1. ❌ No Three.js, Spline, or heavy WebGL
2. ❌ No custom shaders or Lenis smooth-scrolling
3. ✅ Native browser vertical scrolling must remain intact
4. ✅ Content must not be invented - only preserved from existing
5. ✅ No lorem ipsum or fabricated placeholder content
6. ✅ No unapproved dependencies without review
7. ✅ Mobile is not an afterthought - must work first on mobile
8. ✅ Reduced-motion support must respect prefers-reduced-motion

## Success Criteria
- [ ] Old HTML website successfully migrated to React
- [ ] Complete chapter content preserved accurately
- [ ] Modular, typed React architecture
- [ ] Visual identity matches Ink & Signal direction
- [ ] Hero scene (BeamScene) implemented
- [ ] Paper-window transition system works
- [ ] All major sections functional (About, Events, Team, Network, Sponsors, Gallery, Contact)
- [ ] Interactive event and member details work
- [ ] Gallery lightbox functional
- [ ] Responsive layouts complete across all breakpoints
- [ ] Reduced-motion support working
- [ ] Accessibility tested and passing
- [ ] Images optimized (WebP/AVIF where possible)
- [ ] SEO and security configured
- [ ] Vercel deployment configured and working
- [ ] Production build completes successfully
- [ ] No unresolved console errors or broken assets