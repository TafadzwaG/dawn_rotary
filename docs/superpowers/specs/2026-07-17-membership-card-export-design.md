# Membership Card Export — Design

**Date:** 2026-07-17  
**Status:** Approved in chat (awaiting written-spec confirmation)  
**Scope:** Member profile (`members/show`) membership card with PNG download and print

## Goal

From a member profile, staff can open a styled **Rotary Club of Harare Dawn** membership card, then **Download PNG** or **Print** (browser print → PDF if desired).

## Approach

**Client-side only** (no new PDF backend).

- Dialog/modal on the existing profile page
- Styled React card (dawn navy / gold / cream)
- PNG via `html-to-image` (or equivalent) capturing a dedicated DOM node
- Print via a print-optimized stylesheet / `window.print()` on the card (or a print-only iframe/window)

## Entry point

- Button **Membership card** in the profile action row (next to Back / Privacy / History / Edit)
- Visible to anyone who can view the profile (`members.view` already gates the page). Optional: also allow under `members.export` if we want stricter gating — **default: same as view** (no extra permission) so club officers who can open the profile can print a card.

## Card content (landscape, ~credit-card ratio)

| Element | Source |
|--------|--------|
| Brand strip / logo | Club name + `public/logo.svg` if usable |
| Photo or initials | `profile_photo_path` / computed initials |
| Full name | `full_name` |
| Official member ID | `official_member_id` |
| Club + district | `club`, `club.district` |
| Classification | `classification.name` |
| Member since | `member_since` |
| Status | `status_label` (subtle chip) |
| Optional footer | “Rotary Club of Harare Dawn” / district code |

**Excluded:** emergency contacts, private notes, non-primary contacts beyond what’s already shown on the profile hero (no extra PII on the card). Primary phone/email are **optional** on the card face — include **primary phone only** if present (useful on a physical card); omit email to reduce clutter.

## UX flow

1. Click **Membership card**
2. Dialog opens with live preview
3. **Download PNG** → file named `membership-card-{slug}-{official_id|id}.png`
4. **Print** → print dialog focused on the card (hide chrome/dialog chrome)
5. **Close**

## Technical notes

- New component: `resources/js/pages/members/partials/MembershipCardDialog.tsx` (card + dialog + export actions)
- Wire into `resources/js/pages/members/show.tsx`
- Dependency: `html-to-image` (PNG). Moment already available for date formatting if needed
- Use dawn CSS variables/colors consistent with other admin pages
- Handle missing photo gracefully (initials tile)
- Cross-origin images: if profile photos are same-origin/storage URLs that may taint canvas, prefer same-origin paths or allow CORS; fall back to initials-only capture if export fails

## Out of scope

- Server-generated PDF
- Bulk card export for member lists
- Editable card layout / custom fields UI
- QR code / barcode on card (future enhancement)

## Success criteria

- User can open preview from member show
- PNG downloads a sharp, branded card
- Print produces a clean single-card page without sidebar/app chrome
- Works on desktop; usable on mobile (preview + download; print best-effort)
