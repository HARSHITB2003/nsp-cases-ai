# Phase 1: Foundation & Shell - Research

**Researched:** 2026-04-15
**Domain:** React + Vite + TypeScript greenfield scaffold, Three.js particle background, dark theme UI shell
**Confidence:** HIGH

## Summary

Phase 1 is a greenfield scaffold: create a React 19 + Vite 6 + TypeScript project with Tailwind CSS v3, build the "Dark Industrial Precision" themed two-column layout, implement a Three.js neural network particle background using @react-three/fiber v9, and wire up the email input panel (textarea + button). No AI pipeline logic -- purely visual shell and input mechanism.

The critical technical risks are (1) the R3F canvas blocking mobile scroll if pointer-events and the event system are not disabled, and (2) using useState inside R3F components which causes catastrophic re-renders. Both must be addressed during initial implementation, not as afterthoughts.

**Primary recommendation:** Scaffold Vite project, configure Tailwind v3 theme tokens, build layout components, implement isolated R3F particle background with useRef+useFrame pattern, and create the input panel -- in that order.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- ~100-150 particles on desktop, reduced to ~50 below 768px
- Very dark cyan/blue color: rgba(0, 229, 255, 0.15)
- Slow sinusoidal drift movement -- subtle, NOT distracting
- Connection lines between particles within threshold distance (neural network effect)
- Canvas fixed position behind everything, z-index behind all DOM content
- `pointer-events: none` on canvas wrapper -- CRITICAL for mobile scroll
- Disable R3F event system entirely (no raycasting needed)
- All particle animation via `useRef` + `useFrame` -- NEVER `useState` inside R3F components
- Background: #0a0a0f, Card surfaces: #12121a with backdrop-blur-xl, Primary accent: #00e5ff
- Text: #ffffff headings, #94a3b8 body/secondary
- Glassmorphism limited to max 4-5 elements per viewport
- JetBrains Mono + Outfit via Google Fonts `<link>` in index.html with preconnect
- Two-column desktop: 35% left / 65% right, collapse below 1024px, reduce sizes below 768px
- Header: "NSP" cyan + "CASES" white, subtitle, pulsing green dot, "Built by Harshit Baldota" top-right
- Footer: "Built by Harshit Baldota | AI Orchestration Demo for NSP Cases | 2025"
- Input panel: textarea (~200px+), "Run Pipeline" button cyan accent, disabled state (visual only)

### Claude's Discretion
- Exact particle connection threshold distance
- Textarea placeholder wording
- Exact padding/spacing values within the layout
- Loading/skeleton states for pipeline panel area (placeholder for Phase 2)
- Footer styling details
- Whether to use Tailwind config customization or CSS variables for theme tokens

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PIPE-01 | User can paste/type enquiry email into input textarea | Input panel component with controlled textarea |
| UI-01 | Dark Industrial Precision theme -- near-black bg, glassmorphism cards | Tailwind config theme tokens, CSS custom properties for colors |
| UI-02 | JetBrains Mono for headings/code, Outfit for body text | Google Fonts link in index.html with preconnect |
| UI-03 | Header with NSP CASES branding, subtitle, Built by credit | Header layout component |
| UI-04 | Powered by Agentic AI with pulsing green dot | CSS animation keyframe for pulse |
| UI-05 | Footer with credits | Footer layout component |
| UI-06 | Two-column desktop layout (35%/65%) | CSS Grid or Flexbox responsive layout |
| 3D-01 | Floating particle mesh background -- connected dots neural network | R3F Canvas with BufferGeometry particles + line connections |
| 3D-02 | Particles dark cyan, sinusoidal drift, connection lines within threshold | useFrame animation loop with sin/cos position updates |
| 3D-03 | Max 150 particles desktop, 50 mobile | Window width check or matchMedia to set particle count |
| 3D-04 | Canvas pointer-events:none, R3F events disabled | Canvas wrapper styling + R3F events={none} prop |
| RESP-01 | Below 1024px: single-column layout | Tailwind responsive breakpoint (lg:) |
| RESP-03 | Agent cards full-width on mobile with reduced padding | Tailwind responsive classes |
| RESP-04 | Font sizes scale down ~15% on mobile | Tailwind text size responsive variants |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React | ^19.0.0 | UI framework | Required for R3F v9 compatibility |
| React DOM | ^19.0.0 | DOM renderer | Paired with React 19 |
| Vite | ^6.0.0 | Build tool + dev server | Stable LTS, fast HMR |
| TypeScript | ^5.7.0 | Type safety | Engineering rigor for portfolio |
| Tailwind CSS | ^3.4.19 | Utility CSS | Brief specifies v3, stable |
| Three.js | ^0.172.0 | 3D engine | Required by R3F |
| @react-three/fiber | ^9.0.0 | React Three.js renderer | React 19 compatible |
| @react-three/drei | ^10.0.0 | R3F helpers | R3F v9 compatible |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @vitejs/plugin-react | ^4.0.0 | Vite React plugin | Always -- JSX, Fast Refresh |
| postcss | ^8.4.0 | CSS processing | Required by Tailwind v3 |
| autoprefixer | ^10.4.0 | Vendor prefixes | Required by Tailwind v3 |
| clsx | ^2.1.0 | Conditional classnames | Combining Tailwind classes conditionally |
| @types/three | latest | Three.js types | TypeScript support for Three.js |
| lucide-react | ^1.8.0 | Icons | Tree-shakeable SVG icons |

**Installation:**
```bash
npm create vite@6 . -- --template react-ts
npm install three @react-three/fiber @react-three/drei tailwindcss@3 postcss autoprefixer clsx lucide-react
npm install -D @types/three
npx tailwindcss init -p
```

## Architecture Patterns

### Recommended Project Structure (Phase 1 scope)
```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx
│   │   └── Footer.tsx
│   ├── input/
│   │   └── InputPanel.tsx
│   └── three/
│       └── ParticleBackground.tsx
├── App.tsx
├── main.tsx
└── index.css
```

### Pattern 1: R3F Canvas Isolation
**What:** The Three.js Canvas runs completely separate from React DOM. Fixed position behind everything. No shared state.
**When to use:** Always for decorative 3D backgrounds.
**Example:**
```typescript
// ParticleBackground.tsx
import { Canvas } from '@react-three/fiber'

export function ParticleBackground() {
  return (
    <div className="fixed inset-0 -z-10" style={{ pointerEvents: 'none' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 75 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true }}
        events={undefined} // disables R3F event system
      >
        <Particles />
      </Canvas>
    </div>
  )
}
```

### Pattern 2: useRef + useFrame for Animation
**What:** All per-frame mutations use refs, never React state.
**Example:**
```typescript
function Particles() {
  const meshRef = useRef<THREE.Points>(null!)
  const positionsRef = useRef<Float32Array>(/* initial positions */)

  useFrame(({ clock }) => {
    const positions = meshRef.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < count; i++) {
      // Sinusoidal drift
      positions[i * 3 + 1] += Math.sin(clock.elapsedTime + i) * 0.001
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true
  })

  return <points ref={meshRef}>...</points>
}
```

### Pattern 3: Tailwind Theme Extension
**What:** Extend Tailwind config with project theme tokens.
```javascript
// tailwind.config.js
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: { bg: '#0a0a0f', surface: '#12121a' },
        accent: { cyan: '#00e5ff', green: '#00ff88' },
        text: { primary: '#ffffff', secondary: '#94a3b8' },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Outfit', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
```

### Pattern 4: Responsive Two-Column Layout
```typescript
// App.tsx layout structure
<div className="min-h-screen bg-dark-bg font-sans text-text-primary">
  <ParticleBackground />
  <Header />
  <main className="mx-auto max-w-7xl px-4 py-6 lg:grid lg:grid-cols-[35%_65%] lg:gap-6">
    <InputPanel />
    <div>{/* Pipeline placeholder for Phase 2 */}</div>
  </main>
  <Footer />
</div>
```

### Anti-Patterns to Avoid
- **useState in R3F useFrame:** Causes 60fps React reconciliation. Use useRef exclusively.
- **Shared Zustand store between R3F and DOM:** Creates performance coupling. Keep canvas purely decorative.
- **Omitting pointer-events:none on canvas wrapper:** Blocks all mobile touch interaction.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Particle geometry | Manual vertex buffer creation | THREE.BufferGeometry with Float32Array | Standard pattern, handles memory correctly |
| Responsive breakpoint detection | Custom resize listener | Tailwind responsive prefixes (lg:, md:) | CSS-only, no JS overhead |
| Conditional class merging | String concatenation | clsx library | Handles falsy values, cleaner syntax |
| Icon SVGs | Inline SVG strings | lucide-react | Consistent sizing, tree-shakeable |
| Font loading | npm font packages | Google Fonts CDN link | Better caching, simpler setup |

## Common Pitfalls

### Pitfall 1: Canvas Blocks Mobile Scroll
**What goes wrong:** R3F Canvas applies `touch-action: none` by default. Full-viewport canvas makes entire page unscrollable on mobile.
**How to avoid:** Set `pointer-events: none` on wrapper div AND disable R3F event system.
**Warning signs:** Works on desktop, frozen on mobile touch.

### Pitfall 2: useState in Three.js Components
**What goes wrong:** React state updates inside useFrame cause full tree reconciliation at 60fps.
**How to avoid:** Only use `useRef` for mutable values in R3F components. Never call setState.
**Warning signs:** Sluggish animations, high CPU, constant re-renders in React DevTools.

### Pitfall 3: Glassmorphism GPU Overload
**What goes wrong:** Too many `backdrop-filter: blur()` elements tank mobile GPU performance.
**How to avoid:** Max 4-5 blur elements per viewport. Keep blur radius 8-12px.
**Warning signs:** Smooth on desktop, janky on mobile.

### Pitfall 4: FOUT (Flash of Unstyled Text)
**What goes wrong:** Google Fonts load after first paint, causing visible font swap.
**How to avoid:** Use `preconnect` links before font stylesheet link. Add `font-display: swap` (Google Fonts default). Consider a dark loading screen.

### Pitfall 5: White Flash on Load
**What goes wrong:** Default white background flashes before CSS loads.
**How to avoid:** Set `background-color: #0a0a0f` directly on `<body>` in index.html (inline style or `<style>` tag).

## Code Examples

### Google Fonts in index.html
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

### Pulsing Green Dot (CSS)
```css
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}
.pulse-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}
```

### Connection Lines Between Particles
```typescript
// Inside useFrame, after updating particle positions:
const linePositions: number[] = []
for (let i = 0; i < count; i++) {
  for (let j = i + 1; j < count; j++) {
    const dx = positions[i * 3] - positions[j * 3]
    const dy = positions[i * 3 + 1] - positions[j * 3 + 1]
    const dz = positions[i * 3 + 2] - positions[j * 3 + 2]
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
    if (dist < THRESHOLD) {
      linePositions.push(
        positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
        positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
      )
    }
  }
}
// Update line geometry buffer
```

### Disabling R3F Events
```typescript
<Canvas events={undefined}>
  {/* or use the events prop to pass a no-op event manager */}
</Canvas>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| R3F v8 + React 18 | R3F v9 + React 19 | Late 2024 | Must use v9 for React 19 compat |
| Tailwind v3 JS config | Tailwind v4 CSS-native config | 2025 | Stick with v3 per brief |
| framer-motion package | motion package (renamed) | 2025 | framer-motion still works, re-exports from motion |

## Open Questions

1. **R3F events={undefined} vs custom no-op**
   - What we know: Setting events prop disables the event system
   - What's unclear: Exact prop value for R3F v9 -- may be `events={() => ({})}` or similar
   - Recommendation: Test during implementation, fall back to `pointer-events: none` on wrapper as primary defense

2. **Connection line performance with O(n^2) distance checks**
   - What we know: 150 particles = 11,175 pair checks per frame
   - What's unclear: Whether this causes frame drops on mobile with 50 particles (1,225 checks)
   - Recommendation: Implement with simple loop first, optimize to spatial grid only if needed

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest (bundled with Vite ecosystem) |
| Config file | none -- Wave 0 |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PIPE-01 | Textarea accepts input | unit | `npx vitest run src/components/input/InputPanel.test.tsx -t "accepts input"` | Wave 0 |
| UI-01 | Dark theme colors applied | manual-only | Visual inspection | N/A |
| UI-02 | Correct fonts loaded | manual-only | Visual inspection | N/A |
| UI-03 | Header renders branding | unit | `npx vitest run src/components/layout/Header.test.tsx` | Wave 0 |
| UI-06 | Two-column on desktop, single on mobile | manual-only | Visual inspection at breakpoints | N/A |
| 3D-01 | Particle background renders | smoke | `npx vitest run src/components/three/ParticleBackground.test.tsx` | Wave 0 |
| 3D-04 | Canvas has pointer-events:none | unit | `npx vitest run src/components/three/ParticleBackground.test.tsx -t "pointer-events"` | Wave 0 |
| RESP-01 | Single column below 1024px | manual-only | Browser resize test | N/A |

### Sampling Rate
- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run`
- **Phase gate:** Full suite green + manual visual check at 1440px, 1024px, 768px, 375px

### Wave 0 Gaps
- [ ] `vitest` dev dependency installation
- [ ] `vitest.config.ts` -- basic config with jsdom environment
- [ ] `@testing-library/react` + `@testing-library/jest-dom` for component tests
- [ ] `src/components/layout/Header.test.tsx` -- covers UI-03
- [ ] `src/components/input/InputPanel.test.tsx` -- covers PIPE-01
- [ ] `src/components/three/ParticleBackground.test.tsx` -- covers 3D-01, 3D-04

## Sources

### Primary (HIGH confidence)
- `.planning/research/STACK.md` -- verified library versions, compatibility matrix
- `.planning/research/ARCHITECTURE.md` -- component structure, data flow, isolation patterns
- `.planning/research/PITFALLS.md` -- canvas scroll blocking, useState in R3F, glassmorphism performance

### Secondary (MEDIUM confidence)
- R3F v9 events prop API -- exact syntax needs implementation-time verification
- Three.js BufferGeometry particle + line pattern -- standard approach, specific R3F v9 API may vary

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all versions verified in STACK.md research
- Architecture: HIGH -- patterns well-documented in ARCHITECTURE.md
- Pitfalls: HIGH -- Phase 1 critical pitfalls clearly identified
- R3F v9 event disabling: MEDIUM -- exact API prop needs verification

**Research date:** 2026-04-15
**Valid until:** 2026-05-15 (stable stack, no fast-moving dependencies)
