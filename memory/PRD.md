# Florida Premier Roofing - PRD

## Original Problem Statement
Build a premium, modern, fully responsive landing page for a Florida residential roofing company. Dark charcoal (#1A1A1A) + safety-orange (#FF6A00) theme. Sticky nav, hero lead form, services, why-choose-us, 4-step process, testimonials, before/after gallery, FAQ accordion, final CTA, footer. Awwwards-level design.

## User Choices
- Lead submission: **Database + Email notification** to khadijaashraf319@gmail.com
- Dynamic content management for **Services, FAQ, Before/After Gallery**
- Extras: Click-to-call, Google Maps for service areas, Admin panel

## Tech Stack
- Frontend: React 19, Tailwind CSS, framer-motion, Lenis (smooth scroll), sonner (toasts), lucide-react (icons), axios
- Backend: FastAPI, Motor (async MongoDB), JWT auth (PyJWT), httpx (async email)
- Email: Emergent Resend proxy

## Architecture
- Single-page landing at `/`
- Admin panel at `/admin` (protected) + `/admin/login`
- Backend routes all prefixed with `/api`
- MongoDB collections: leads, services, faqs, gallery, testimonials
- Default content auto-seeded on server startup

## Implemented (Dec 2025)
- Award-worthy landing page with Lenis smooth scroll, framer-motion animations
- Kinetic hero with line-by-line text reveal + premium lead form (5 fields)
- Manifesto section with numbered chapters + editorial slow marquee
- Services, WhyChooseUs (with stats), 4-step Process, Testimonials (5-star), Before/After Gallery with lightbox
- Service Areas section with Google Maps embed (dark filter) + 12 Florida cities grid
- FAQ accordion, Final CTA with quick-lead form, professional footer with floating mobile CTA
- Backend APIs: public reads + lead submission with Emergent Resend email notification
- JWT admin auth (24h expiry) + full CRUD for Leads/Services/FAQs/Gallery
- Admin dashboard with tabs, status management, modal editors
- All backend tests: 18/18 pass. All frontend tests: 15/15 pass.

## Test Credentials
See /app/memory/test_credentials.md
Admin: khadijaashraf319@gmail.com / psd_12345678

## Backlog / Next
- P1: Add data-testid on FAQ/testimonial/gallery cards (for future testing)
- P1: Unify lead schema so CTA form also captures address/issue
- P1: Add rate limiting on POST /api/leads (spam protection)
- P2: Add testimonial management to admin panel (currently only readable)
- P2: Add lead export to CSV
- P2: Real SEO meta tags + Open Graph images
- P2: Add photo upload capability for gallery (currently URL-based)
