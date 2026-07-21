# Membership Card Export Implementation Plan

> **For agentic workers:** Implement task-by-task. Steps use checkbox syntax.

**Goal:** Add a dawn-branded membership card dialog on the member profile with PNG download and print.

**Architecture:** Client-side only. `MembershipCardDialog` renders a fixed-size card from profile props; `html-to-image` captures PNG; print opens a minimal print window with the same card markup.

**Tech Stack:** React, Inertia, shadcn Dialog, `html-to-image`, moment, Tailwind dawn tokens

## Global Constraints

- Fields only from already-visible profile data; primary phone optional; no email on card
- No new backend routes or permissions (same as profile view)
- Do not use `public/logo.svg` (Laravel default); use text/wordmark branding

---

### Task 1: Install html-to-image

**Files:**
- Modify: `package.json`

- [x] Install `html-to-image`

### Task 2: MembershipCardDialog component

**Files:**
- Create: `resources/js/pages/members/partials/MembershipCardDialog.tsx`

- [x] Dialog with open trigger props or controlled open
- [x] Landscape card (~856×540 preview scale of credit-card ratio)
- [x] Download PNG + Print actions
- [x] Graceful photo/canvas failure → initials

### Task 3: Wire into member show

**Files:**
- Modify: `resources/js/pages/members/show.tsx`

- [x] Add Membership card button in action row
- [x] Pass member + primary phone into dialog
