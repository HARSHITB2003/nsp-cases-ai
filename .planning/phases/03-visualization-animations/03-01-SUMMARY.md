---
phase: 03-visualization-animations
plan: 01
subsystem: ui
tags: [motion, framer-motion, animation, canvas, svg, particles, tailwind-keyframes]

# Dependency graph
requires:
  - phase: 02-ai-pipeline
    provides: AgentCard, PipelinePanel, pipeline-store with agent state machine
provides:
  - Animated agent card state transitions (waiting/processing/complete/error)
  - Canvas particle stream between cards
  - SVG animated checkmark on completion
  - 500ms inter-agent delay for watchability
  - useReducedMotion and useIsMobile hooks for accessibility
  - CSS keyframes for pulse-glow, scanline, shake
affects: [03-visualization-animations, 04-results-ship]

# Tech tracking
tech-stack:
  added: [motion@12.x]
  patterns: [motion-variants-for-state-machine, css-keyframes-for-infinite-animations, canvas-raf-for-particles, gpu-only-animation-constraint]

key-files:
  created:
    - src/components/pipeline/AnimatedCheckmark.tsx
    - src/components/pipeline/ParticleStream.tsx
    - src/hooks/useReducedMotion.ts
  modified:
    - src/components/pipeline/AgentCard.tsx
    - src/components/pipeline/PipelinePanel.tsx
    - src/store/pipeline-store.ts
    - tailwind.config.js
    - package.json

key-decisions:
  - "ACCENT_HEX exported from AgentCard (shared with PipelinePanel) rather than new file"
  - "CSS @keyframes for infinite glow (cheaper than JS-driven motion loops)"
  - "Canvas particles with rAF for stream effect, static line fallback on mobile"
  - "Completion reveal: scanline sweep + brightness/saturate filter animation"

patterns-established:
  - "Motion variants keyed to agent.status for state transitions"
  - "CSS --glow-color custom property for per-agent glow colors"
  - "useReducedMotion/useIsMobile hooks gate all heavy animations"
  - "GPU-only constraint: only transform, opacity, filter animated"

requirements-completed: [PIPE-09, VIZ-01, VIZ-02, VIZ-03, VIZ-04, VIZ-08, ANIM-02, ANIM-03, ANIM-05, RESP-02]

# Metrics
duration: 3min
completed: 2026-04-16
---

# Phase 3 Plan 1: Agent Card Animations Summary

**Motion-powered agent card state machine with pulsing glows, scanline completion reveal, SVG checkmarks, canvas particle streams, and 500ms pipeline delay**

## Performance

- **Duration:** 3 min
- **Started:** 2026-04-16T06:18:54Z
- **Completed:** 2026-04-16T06:21:28Z
- **Tasks:** 2
- **Files modified:** 8

## Accomplishments
- Agent cards visually transition through waiting (dimmed), processing (pulsing glow), complete (scanline + checkmark), and error (red shake) states
- Canvas-based particle stream flows between cards with color lerping from source to target agent accent colors
- 500ms delay between agents makes orchestration watchable
- All animations GPU-only (transform/opacity/filter), mobile gets simplified fallbacks

## Task Commits

Each task was committed atomically:

1. **Task 1: Install motion, hooks, Tailwind keyframes, pipeline delay** - `2c20e53` (feat)
2. **Task 2: Animated AgentCard, ParticleStream, AnimatedCheckmark** - `d2cbcb3` (feat)

## Files Created/Modified
- `src/hooks/useReducedMotion.ts` - useReducedMotion and useIsMobile hooks for accessibility
- `src/components/pipeline/AnimatedCheckmark.tsx` - SVG self-drawing checkmark via motion.path pathLength
- `src/components/pipeline/ParticleStream.tsx` - Canvas particle flow between cards with rAF loop
- `src/components/pipeline/AgentCard.tsx` - Motion variants, pulse-glow, scanline reveal, shake, AnimatePresence
- `src/components/pipeline/PipelinePanel.tsx` - Replaced static dividers with ParticleStream components
- `src/store/pipeline-store.ts` - Added 500ms setTimeout delay between agent calls
- `tailwind.config.js` - pulse-glow, scanline, shake keyframes and animations
- `package.json` - Added motion dependency

## Decisions Made
- Exported ACCENT_HEX from AgentCard for PipelinePanel import (simplest approach, avoids new shared file)
- Used CSS @keyframes for infinite processing glow (compositor thread, cheaper than JS motion loops)
- Canvas with requestAnimationFrame for particle stream (more flexible than CSS dots for color lerp)
- Completion reveal: holographic data cascade with scanline sweep + brightness/saturate filter transition

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
- Pre-existing TypeScript errors in ParticleBackground.tsx (R3F BufferAttribute args) and pipeline-store.ts (error.headers type) -- these exist on main branch before any changes and are out of scope for this plan.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness
- Agent card animation foundation complete
- Ready for Plan 2: SVG data visualizations (confidence ring, complexity gauge), typing animation, cinematic page load
- ACCENT_HEX is now exported and available for reuse in visualization components

---
*Phase: 03-visualization-animations*
*Completed: 2026-04-16*
