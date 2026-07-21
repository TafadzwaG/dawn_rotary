# Rotary Harare Dawn Landing Page Design

**Date:** 2026-07-17  
**Route:** `/`  
**Status:** Approved for implementation

## Goal

Hybrid public landing page for Rotary Club of Harare Dawn: club story and service highlights first, with clear member access (Log in / Dashboard) in the header.

## Decisions

| Topic | Choice |
| --- | --- |
| Primary purpose | Hybrid (showcase + member gateway) |
| Content depth | Full marketing (v1) |
| Visual direction | Dawn-inspired (warm light → blue, gold accent) |
| Get involved CTA | Facebook primary + on-page contact section |
| Architecture | Single Inertia React page (`welcome.tsx`) |

## Architecture

- Keep `routes/web.php` rendering `Inertia::render('welcome')` at `/`.
- Rewrite `resources/js/pages/welcome.tsx` as the club landing page.
- Brand asset: `public/images/rotary-harare-dawn.png`.
- Dawn palette tokens scoped via CSS (landing page wrapper + `@theme` utilities as needed).
- No CMS, contact form backend, donations, or member directory in v1.

## Page structure

1. Sticky header — logo, anchor nav, auth links  
2. Hero — brand-forward dawn atmosphere, headline, support line, CTAs  
3. About — club identity (est. 2000, Harare, Rotary)  
4. Focus areas — Health & mobility; Water & literacy; Youth & community dignity  
5. Projects — featured service highlights  
6. Meeting / community — fellowship note + Facebook as live hub  
7. Get involved / Contact — Facebook + editable email/phone placeholders  
8. Footer — brand, Rotary acknowledgment, Facebook, copyright  

## Visual design

- **Palette:** warm cream → pale sky wash; deep navy ink; Rotary blue `#1D4F91`; gold `#F7A81B`.
- **Typography:** distinctive display font for titles; refined sans for body (not Inter/Arial).
- **Hero:** full-bleed atmospheric background; logo/brand dominant; one headline; one sentence; two CTAs. No floating badges/cards on hero media.
- **Logo treatment:** logo includes a black plate — place on dark/navy surfaces (header / hero upper band) so it reads correctly.
- **Motion:** hero fade/rise on load; staggered section reveal on scroll; CTA hover underline/gold accent.

## Content sources

Public highlights (worded carefully, not claiming exclusive ownership of every figure):

- Club established 2000; Harare, Zimbabwe; Rotary International
- Wheelchair distribution partnership work
- Water / school support (borehole & reading initiatives)
- Pad Drive and children’s home support
- Dorothy Duncan / accessibility-related initiatives
- Facebook: https://www.facebook.com/hararedawn2017/

Contact email/phone are placeholders until club supplies confirmed details.

## Behaviour

- Anchor nav smooth-scrolls to sections.
- Facebook links open in a new tab with `rel="noopener noreferrer"`.
- Auth uses Inertia `<Link>` to `login` / `dashboard`.
- Mobile: compact nav (menu or stacked links); readable hero and sections.

## Out of scope (v1)

CMS, blog, donation payments, member directory, contact form API, real photo gallery.

## Success criteria

- `/` reads as Rotary Harare Dawn, not the Laravel default welcome page.
- Brand is hero-level; login is available but secondary.
- Facebook and contact CTAs are obvious on desktop and mobile.
