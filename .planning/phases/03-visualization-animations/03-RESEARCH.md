# Phase 3: Visualization & Animations - Research

**Researched:** 2026-04-16
**Domain:** Framer Motion animations, SVG data visualization, particle effects, cinematic UI
**Confidence:** HIGH

## Summary

Phase 3 transforms the functional pipeline into a visually stunning orchestration experience. The core technology is Motion (formerly Framer Motion), now at v12.38.0, which fully supports React 19. The package has been renamed from `framer-motion` to `motion` with imports from `motion/react`. All animations must use only `transform` and `opacity` properties (GPU-accelerated) per ANIM-05.

The phase involves five distinct animation domains: (1) agent card state transitions with glows/reveals, (2) particle stream connection lines between cards, (3) SVG data visualizations (confidence ring, complexity gauge), (4) typing animation for AI output, and (5) cinematic page load orchestration. Each domain uses different techniques -- Motion variants for card states, CSS keyframes for glows, SVG pathLength for checkmarks, and requestAnimationFrame/canvas for particle streams.

**Primary recommendation:** Install `motion` (not `framer-motion`), use Motion variants for card state machines, CSS @keyframes for continuous glows (cheaper than Motion for infinite loops), SVG with Motion's pathLength for checkmarks, and a lightweight canvas element for particle streams between cards.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Processing glow: Subtle pulse -- soft colored box-shadow, 1.5s cycle, agent's accent color
- Completion reveal: "Something crazy and jaw-dropping" -- holographic/glitch/matrix direction
- Completion indicator: Animated SVG checkmark that draws itself (signature-style)
- Waiting state: Dimmed card -- reduced opacity, muted border, no glow
- Connection lines: Animated particle stream -- dots flowing downward between cards
- Particle color: Transitions through agent accent colors as data flows
- Flow direction: Top-to-bottom matching vertical card stack
- Confidence ring: SVG circular progress ring, color-coded (red <40, amber 40-70, green >70)
- Complexity gauge: Horizontal bar visualization for complexity score (1-10)
- Typing animation: Character-by-character for AI output text
- Page load: Cinematic reveal -- dark moment, then elements fly in with spring physics
- GPU only: Only transform and opacity (ANIM-05) -- NEVER width, height, or backdrop-filter
- Framer Motion not yet installed

### Claude's Discretion
- Completion reveal effect design (holographic, glitch, matrix, or novel)
- Error state visual treatment (red, could include shake/glitch)
- 500ms delay visual indicator style
- Confidence ring placement (inside card vs standalone)
- Complexity gauge style (segmented vs gradient)
- Score count-up animation decision
- Motion personality (snappy vs flowing)
- Mobile animation reduction strategy
- Exact spring/easing configurations
- Particle stream implementation (CSS vs canvas vs SVG)

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PIPE-09 | 500ms artificial delay between agents | Add `await new Promise(r => setTimeout(r, 500))` in runPipeline loop + visual indicator during delay |
| VIZ-01 | Agent card status: waiting/processing/complete/error with visual states | Motion variants for state machine, CSS keyframes for processing glow |
| VIZ-02 | Unique glow colors per agent (cyan/purple/amber/green) | ACCENT_HEX map already exists; use for box-shadow glow |
| VIZ-03 | Animated vertical connection line between cards | Canvas-based particle stream component replacing static dividers |
| VIZ-04 | Agent card expands to show JSON output when complete | AnimatePresence + motion.div with opacity/translateY (not height) |
| VIZ-05 | Character-by-character typing animation | useEffect with setInterval, streaming chars from output string |
| VIZ-06 | Confidence score SVG circular progress ring | motion.circle with pathLength animation, color-coded |
| VIZ-07 | Complexity score horizontal gauge with 10 segments | motion.div segments with staggered fill animation |
| VIZ-08 | Per-agent error state with retry button | Already exists; add red shake/glitch animation |
| ANIM-01 | Staggered page load animations | Motion variants with stagger() for cinematic entrance |
| ANIM-02 | Processing card pulsing box-shadow glow (1.5s infinite) | CSS @keyframes (more efficient than Motion for infinite loops) |
| ANIM-03 | Complete card expand to reveal output | AnimatePresence with opacity + translateY transition |
| ANIM-04 | Run button hover/click/loading states | motion.button with whileHover, whileTap, animate |
| ANIM-05 | Only animate transform and opacity (GPU-accelerated) | Architecture constraint -- enforced across all animations |
| RESP-02 | Below 768px: reduced particles, simplified animations | prefers-reduced-motion media query + conditional animation configs |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| motion | 12.38.0 | React animation library | Renamed from framer-motion; full React 19 support; declarative variants, springs, AnimatePresence |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| (built-in CSS) | -- | @keyframes for infinite glows | Processing pulse glow (ANIM-02) -- cheaper than JS for infinite loops |
| (built-in SVG) | -- | Confidence ring, checkmark | pathLength animation via motion.circle/motion.path |
| (built-in Canvas) | -- | Particle stream between cards | requestAnimationFrame for flowing dots between agent cards |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| motion | react-spring | motion has better variants/AnimatePresence; react-spring better for physics-heavy |
| Canvas particles | CSS dots | CSS harder to coordinate color transitions; canvas more flexible |
| CSS @keyframes glow | motion animate loop | CSS is GPU-composited and cheaper for infinite animations |

**Installation:**
```bash
npm install motion
```

**Version verification:** `motion@12.38.0` confirmed via npm registry 2026-04-16.

## Architecture Patterns

### Recommended Project Structure
```
src/
  components/
    pipeline/
      AgentCard.tsx          # MODIFY: Add motion wrappers, glow, reveal, checkmark
      PipelinePanel.tsx      # MODIFY: Replace dividers with ParticleStream
      ParticleStream.tsx     # NEW: Canvas particle flow between cards
      ConfidenceRing.tsx     # NEW: SVG circular progress
      ComplexityGauge.tsx    # NEW: Horizontal segmented bar
      TypingText.tsx         # NEW: Character-by-character typing
      AnimatedCheckmark.tsx  # NEW: SVG self-drawing checkmark
    layout/
      PageTransition.tsx     # NEW: Cinematic page load wrapper
  hooks/
    useReducedMotion.ts      # NEW: Media query hook for RESP-02
  store/
    pipeline-store.ts        # MODIFY: Add 500ms delay in runPipeline
```

### Pattern 1: Motion Variants for Agent Card States
**What:** Define named animation states matching AgentStatus type, use variant propagation from parent.
**When to use:** Card state transitions (waiting -> processing -> complete -> error)
**Example:**
```typescript
// Source: https://motion.dev/docs/react-animation
import { motion, AnimatePresence } from "motion/react"

const cardVariants = {
  waiting: { opacity: 0.5, scale: 1 },
  processing: { opacity: 1, scale: 1 },
  complete: { opacity: 1, scale: 1 },
  error: { opacity: 1, scale: 1 },
}

// Usage in AgentCard
<motion.div
  variants={cardVariants}
  animate={agent.status}
  transition={{ type: "tween", duration: 0.3 }}
  className={...}
>
```

### Pattern 2: CSS @keyframes for Infinite Glow (ANIM-02)
**What:** Processing pulse glow using pure CSS, not Motion, for performance.
**When to use:** Continuous/infinite animations that don't need JS orchestration.
**Example:**
```typescript
// In tailwind.config.js extend.keyframes + extend.animation
// keyframes: { 'pulse-glow': { '0%, 100%': { boxShadow: '0 0 15px 2px var(--glow-color)' }, '50%': { boxShadow: '0 0 25px 6px var(--glow-color)' } } }
// animation: { 'pulse-glow': 'pulse-glow 1.5s ease-in-out infinite' }

// In AgentCard when status === 'processing':
<div
  className="animate-pulse-glow"
  style={{ '--glow-color': hex + '40' } as React.CSSProperties}
/>
```
**Why CSS over Motion:** CSS @keyframes run on the compositor thread; Motion's animate loop runs in JS. For infinite animations, CSS is significantly cheaper.

### Pattern 3: SVG pathLength for Checkmark (VIZ-01 complete indicator)
**What:** Motion's pathLength prop animates SVG stroke drawing.
**When to use:** Self-drawing SVG checkmark on agent completion.
**Example:**
```typescript
// Source: https://motion.dev/docs/react-svg-animation
<motion.svg viewBox="0 0 50 50" width={24} height={24}>
  <motion.path
    d="M14 27 L 22 35 L 38 16"
    fill="none"
    stroke={accentColor}
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
    initial={{ pathLength: 0 }}
    animate={{ pathLength: 1 }}
    transition={{ duration: 0.5, ease: "easeOut" }}
  />
</motion.svg>
```

### Pattern 4: AnimatePresence for Output Expand (ANIM-03)
**What:** Animate element mount/unmount for card output reveal.
**When to use:** Expanding card to show JSON output on completion.
**Example:**
```typescript
// Source: https://motion.dev/docs/react
<AnimatePresence>
  {expanded && (
    <motion.div
      key="output"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ type: "tween", duration: 0.25 }}
    >
      <pre>{JSON.stringify(agent.output, null, 2)}</pre>
    </motion.div>
  )}
</AnimatePresence>
```

### Pattern 5: Cinematic Page Load with Stagger (ANIM-01)
**What:** Parent variants with stagger() for cascading entrance.
**When to use:** Initial page load -- header, input panel, pipeline panel fly in.
**Example:**
```typescript
// Source: https://motion.dev/docs/stagger
import { stagger } from "motion/react"

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: stagger(0.15),
      when: "beforeChildren",
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100, damping: 15 },
  },
}
```

### Pattern 6: Particle Stream Between Cards (VIZ-03)
**What:** Small canvas element positioned between agent cards, rendering flowing dots.
**When to use:** Replace static dividers with animated data flow visualization.
**Implementation approach:**
```typescript
// ParticleStream component using a small <canvas> element
// - Positioned between cards (height ~40-60px, full width of card column)
// - requestAnimationFrame loop generates particles at top, moves them downward
// - Particle color transitions from source agent color to target agent color
// - Active only when source agent is complete and target is processing/waiting
// - On mobile (< 768px): reduce particle count or use simpler CSS dot animation

function ParticleStream({ fromColor, toColor, active }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // useEffect with rAF loop, cleanup on unmount
  // Particles: { x, y, speed, color, opacity }
  // Spawn at top, remove when past bottom
  // Color: lerp from fromColor to toColor based on y position
}
```

### Pattern 7: Confidence Ring SVG (VIZ-06)
**What:** SVG circle with animated stroke-dasharray via motion.circle.
**When to use:** Displaying confidence score as circular progress.
**Example:**
```typescript
// motion.circle with pathLength for smooth fill animation
const circumference = 2 * Math.PI * radius
const color = score < 40 ? '#ef4444' : score < 70 ? '#ff9f1c' : '#00ff88'

<svg viewBox="0 0 100 100">
  {/* Background ring */}
  <circle cx="50" cy="50" r="40" fill="none" stroke="white" strokeOpacity={0.1} strokeWidth={4} />
  {/* Animated fill ring */}
  <motion.circle
    cx="50" cy="50" r="40"
    fill="none" stroke={color} strokeWidth={4}
    strokeLinecap="round"
    initial={{ pathLength: 0 }}
    animate={{ pathLength: score / 100 }}
    transition={{ duration: 1, ease: "easeOut" }}
    style={{ rotate: -90, transformOrigin: "center" }}
  />
</svg>
```

### Anti-Patterns to Avoid
- **Animating width/height:** NEVER animate CSS width, height, top, left, or backdrop-filter. These trigger layout/paint. Use transform (translate, scale) and opacity only.
- **Motion for infinite loops:** Don't use `animate={{ ... }} transition={{ repeat: Infinity }}` for glows. CSS @keyframes is composited and far cheaper.
- **useState in rAF loops:** Don't use React state inside requestAnimationFrame or useFrame. Use refs for mutable animation data.
- **Animating backdrop-filter:** The glassmorphism `backdrop-blur-xl` is already applied statically. Never animate it -- it's extremely expensive.
- **Heavy particle counts on mobile:** Cap canvas particles at 10-15 on mobile, or replace with a simple CSS animated dot.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Enter/exit animations | Manual DOM manipulation + CSS transitions | AnimatePresence from motion/react | Handles unmount animation, key-based transitions |
| Spring physics | Custom spring math | motion transition type: "spring" | Properly handles stiffness/damping/mass, interruption |
| Staggered reveals | Manual setTimeout chains | stagger() from motion/react | Handles dynamic children, reverse stagger, easing |
| SVG path drawing | Manual stroke-dasharray JS manipulation | motion.path with pathLength | Declarative, interruptible, composable with other animations |
| Reduced motion detection | Manual matchMedia | CSS `@media (prefers-reduced-motion)` + useReducedMotion hook | System-level preference, proper fallback |

**Key insight:** Motion handles animation interruption gracefully (e.g., user clicks while mid-animation). Hand-rolled CSS transitions cannot be interrupted mid-flight without jank.

## Common Pitfalls

### Pitfall 1: Import Path Wrong
**What goes wrong:** `import { motion } from "framer-motion"` fails or installs old package.
**Why it happens:** Package renamed from framer-motion to motion in 2025.
**How to avoid:** Always `import { motion, AnimatePresence } from "motion/react"`.
**Warning signs:** Deprecation warnings, React 19 compatibility errors.

### Pitfall 2: Box-Shadow Glow Not GPU-Accelerated
**What goes wrong:** box-shadow changes trigger paint, not just compositing.
**Why it happens:** box-shadow is a paint property, not a composite-only property.
**How to avoid:** Use CSS @keyframes (browser can optimize known infinite animations) rather than JS-driven box-shadow changes. Alternatively, use a pseudo-element with opacity transitions for the glow layer.
**Warning signs:** Jank on mobile during processing state, high paint time in DevTools.

### Pitfall 3: AnimatePresence Requires key Prop
**What goes wrong:** Exit animations don't play; elements just disappear.
**Why it happens:** AnimatePresence needs a unique `key` to track entering/exiting elements.
**How to avoid:** Always provide `key` on direct children of AnimatePresence.
**Warning signs:** Exit animations silently not working.

### Pitfall 4: Canvas Not Cleaned Up
**What goes wrong:** Memory leak and stacking rAF loops on re-render.
**Why it happens:** Canvas requestAnimationFrame not cancelled in cleanup.
**How to avoid:** Store rAF ID in ref, cancelAnimationFrame in useEffect cleanup. Also clear particles array on unmount.
**Warning signs:** Increasing CPU usage over time, particles doubling.

### Pitfall 5: Typing Animation Races with State
**What goes wrong:** Typing animation shows stale text or races with component unmount.
**Why it happens:** setInterval not cleaned up, or text changes mid-type.
**How to avoid:** Use useEffect with cleanup, track current index in ref, reset on text change.
**Warning signs:** Garbled text, memory leaks, console errors after unmount.

### Pitfall 6: Mobile Performance Budget Exceeded
**What goes wrong:** Combined Three.js particles + glassmorphism + Motion + canvas particles = jank on mid-range phones.
**Why it happens:** Too many concurrent animation layers.
**How to avoid:** Below 768px: disable particle streams (use static colored line), reduce Motion spring complexity, skip completion reveal effect. Use `prefers-reduced-motion` media query.
**Warning signs:** FPS drops below 30 on mobile, battery drain.

## Code Examples

### Completion Reveal Effect (Claude's Discretion -- Holographic Data Cascade)
```typescript
// Recommendation: "Holographic data cascade" effect
// Concept: On completion, card gets a brief glitch-distortion overlay,
// then content "materializes" with a scanline sweep and holographic shimmer

const completeRevealVariants = {
  hidden: {
    opacity: 0,
    scale: 0.95,
    filter: "brightness(2) saturate(0)",
  },
  visible: {
    opacity: 1,
    scale: 1,
    filter: "brightness(1) saturate(1)",
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1], // custom cubic-bezier
    },
  },
}

// Pair with CSS @keyframes for scanline sweep overlay:
// @keyframes scanline {
//   0% { transform: translateY(-100%) }
//   100% { transform: translateY(100%) }
// }
// A thin gradient line (2px, agent accent color, blurred) sweeps
// top-to-bottom over the card once on completion.
```

### Typing Animation Component (VIZ-05)
```typescript
import { useState, useEffect, useRef } from 'react'

export function TypingText({ text, speed = 15 }: { text: string; speed?: number }) {
  const [displayed, setDisplayed] = useState('')
  const indexRef = useRef(0)

  useEffect(() => {
    indexRef.current = 0
    setDisplayed('')

    const interval = setInterval(() => {
      indexRef.current++
      if (indexRef.current >= text.length) {
        setDisplayed(text)
        clearInterval(interval)
      } else {
        setDisplayed(text.slice(0, indexRef.current))
      }
    }, speed)

    return () => clearInterval(interval)
  }, [text, speed])

  return <span>{displayed}<span className="animate-pulse">|</span></span>
}
```

### useReducedMotion Hook (RESP-02)
```typescript
import { useState, useEffect } from 'react'

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return reduced
}
```

### Run Button Animation (ANIM-04)
```typescript
import { motion } from "motion/react"

<motion.button
  whileHover={{ scale: 1.02 }}
  whileTap={{ scale: 0.98 }}
  transition={{ type: "spring", stiffness: 400, damping: 20 }}
  disabled={isRunning}
>
  {isRunning ? (
    <>
      <Spinner className="animate-spin" />
      Agents Processing...
    </>
  ) : (
    "Run Pipeline"
  )}
</motion.button>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `import from "framer-motion"` | `import from "motion/react"` | 2025 | Package renamed; old still works but deprecated |
| framer-motion v11 | motion v12 | 2025 | Full React 19 support, new stagger() API |
| `transition.staggerChildren` (number) | `stagger()` function in `delayChildren` | motion v12 | More flexible: from, ease, startDelay options |
| react-spring for physics | motion springs | 2024-2025 | motion now has excellent spring physics, simpler API |

**Deprecated/outdated:**
- `framer-motion` package name: Still works, but `motion` is the active package
- `staggerChildren` as a plain number: Replaced by `stagger()` function in `delayChildren`

## Open Questions

1. **Box-shadow performance on mobile**
   - What we know: box-shadow is a paint property, not composite-only
   - What's unclear: Whether CSS @keyframes box-shadow glow will jank on low-end mobile
   - Recommendation: Implement with CSS @keyframes first; if jank detected, switch to a pseudo-element with opacity-only transitions for the glow effect

2. **Canvas particle stream sizing**
   - What we know: Canvas needs explicit pixel dimensions, cards are responsive
   - What's unclear: Exact height/width coordination between card layout and canvas
   - Recommendation: Use ResizeObserver or parent container width, fixed height of 48px

3. **Completion reveal "wow factor" balance**
   - What we know: User wants "jaw-dropping" but GPU-only constraint limits options
   - What's unclear: How far to push effects without violating ANIM-05
   - Recommendation: Use filter (brightness/saturate) for initial flash (slightly outside strict transform/opacity but runs on GPU), then transform+opacity for the main animation. CSS @keyframes scanline for the sweep.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None detected -- no test framework installed |
| Config file | None |
| Quick run command | N/A |
| Full suite command | N/A |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PIPE-09 | 500ms delay between agents | manual-only | Visual inspection in browser | N/A |
| VIZ-01 | Card status visual states | manual-only | Visual inspection | N/A |
| VIZ-02 | Unique glow colors | manual-only | Visual inspection | N/A |
| VIZ-03 | Particle stream connections | manual-only | Visual inspection | N/A |
| VIZ-04 | Card expand on complete | manual-only | Visual inspection | N/A |
| VIZ-05 | Typing animation | manual-only | Visual inspection | N/A |
| VIZ-06 | Confidence ring | manual-only | Visual inspection | N/A |
| VIZ-07 | Complexity gauge | manual-only | Visual inspection | N/A |
| VIZ-08 | Error state with retry | manual-only | Visual inspection | N/A |
| ANIM-01 | Staggered page load | manual-only | Visual inspection | N/A |
| ANIM-02 | Processing glow pulse | manual-only | Visual inspection | N/A |
| ANIM-03 | Card expand animation | manual-only | Visual inspection | N/A |
| ANIM-04 | Button hover/click/loading | manual-only | Visual inspection | N/A |
| ANIM-05 | GPU-only properties | manual-only | Chrome DevTools Performance panel | N/A |
| RESP-02 | Mobile animation reduction | manual-only | Chrome DevTools device emulation | N/A |

**Justification for manual-only:** All requirements are purely visual/animation behavior. No unit-testable logic beyond the 500ms delay (which is a trivial setTimeout). Visual regression testing tools (Playwright screenshot comparison) would be overkill for a portfolio demo.

### Sampling Rate
- **Per task commit:** `npm run build` (ensures no type errors or build failures)
- **Per wave merge:** Manual visual inspection in Chrome DevTools (desktop + mobile emulation)
- **Phase gate:** Full build + visual walkthrough of all 4 agent states

### Wave 0 Gaps
- [ ] Install `motion` package: `npm install motion`
- [ ] Extend tailwind.config.js with animation keyframes for pulse-glow

## Sources

### Primary (HIGH confidence)
- [motion.dev/docs/react](https://motion.dev/docs/react) - Package name, import syntax, basic API
- [motion.dev/docs/react-transitions](https://motion.dev/docs/react-transitions) - Spring/tween config, orchestration
- [motion.dev/docs/stagger](https://motion.dev/docs/stagger) - stagger() function API
- [motion.dev/docs/react-svg-animation](https://motion.dev/docs/react-svg-animation) - SVG pathLength animation
- npm registry: `motion@12.38.0` verified 2026-04-16

### Secondary (MEDIUM confidence)
- [motion.dev/docs/react-upgrade-guide](https://motion.dev/docs/react-upgrade-guide) - framer-motion to motion migration
- [CSS-Tricks SVG Line Animation](https://css-tricks.com/svg-line-animation-works/) - stroke-dasharray/dashoffset technique

### Tertiary (LOW confidence)
- Particle stream canvas implementation - based on general canvas animation patterns, no specific library docs

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - motion@12.38.0 verified on npm, React 19 support confirmed
- Architecture: HIGH - patterns verified against official motion.dev docs
- Pitfalls: HIGH - well-documented issues (import path, AnimatePresence key, box-shadow paint)
- Particle stream: MEDIUM - implementation approach is sound but not from a specific documented pattern
- Completion reveal: MEDIUM - creative design, constrained by GPU-only rule

**Research date:** 2026-04-16
**Valid until:** 2026-05-16 (motion is stable, no breaking changes expected)
