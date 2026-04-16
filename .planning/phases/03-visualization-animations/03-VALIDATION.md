---
phase: 03
slug: visualization-animations
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-16
---

# Phase 03 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest (if installed) or manual browser verification |
| **Config file** | vite.config.ts |
| **Quick run command** | `npx tsc --noEmit` |
| **Full suite command** | `npx tsc --noEmit && npm run build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit`
- **After each plan:** Run `npm run build` to verify production build
- **Visual verification:** Check animations in browser at localhost:2020

---

## Phase-Specific Checks

- All animations use only transform/opacity (grep for width/height/backdrop-filter in animation code)
- Framer Motion imported from `motion/react` not `framer-motion`
- Mobile breakpoint (768px) reduces/simplifies animations
- No useState inside R3F components (existing pattern)
