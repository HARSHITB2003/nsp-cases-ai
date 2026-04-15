# Phase 1: Foundation & Shell - Context

**Gathered:** 2026-04-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Scaffold a React + Vite + TypeScript project with the "Dark Industrial Precision" theme, Three.js neural network particle background, two-column responsive layout, NSP Cases branding, and a working email input panel. No AI pipeline logic — just the visual shell and input mechanism.

</domain>

<decisions>
## Implementation Decisions

### Three.js Particle Background
- ~100-150 particles on desktop, reduced to ~50 below 768px
- Very dark cyan/blue color: rgba(0, 229, 255, 0.15)
- Slow sinusoidal drift movement — subtle, NOT distracting
- Connection lines appear between particles within a threshold distance (neural network effect)
- Canvas is fixed position behind everything, z-index behind all DOM content
- `pointer-events: none` on canvas wrapper — CRITICAL for mobile scroll
- Disable R3F event system entirely (no raycasting needed — purely decorative)
- All particle animation via `useRef` + `useFrame` — NEVER `useState` inside R3F components

### Theme & Glassmorphism
- Background: #0a0a0f (near-black with dark blue tint)
- Card surfaces: #12121a with `backdrop-blur-xl` (~24px), border: 1px solid rgba(255,255,255,0.06)
- Primary accent: Electric cyan (#00e5ff)
- Text primary: #ffffff for headings, #94a3b8 for body/secondary
- Glassmorphism limited to max 4-5 elements per viewport to prevent mobile GPU jank
- Cards have subtle rounded corners, no heavy shadows

### Typography
- Import JetBrains Mono and Outfit from Google Fonts via `<link>` in index.html (not npm)
- Use `preconnect` to fonts.googleapis.com and fonts.gstatic.com for performance
- JetBrains Mono: headings, code, JSON output, agent labels
- Outfit: body text, descriptions, UI labels

### Layout
- Two-column desktop: 35% input panel (left) / 65% pipeline panel (right)
- Below 1024px: collapse to single column, input on top, pipeline below
- Below 768px: reduce font sizes ~15%, full-width cards with reduced padding
- Max-width container centered on very large screens

### Header
- "NSP" in bold cyan (#00e5ff), "CASES" in white, separated
- "AI Enquiry Orchestrator" as subtitle in muted text (#94a3b8)
- "Powered by Agentic AI" with small pulsing green dot (#00ff88)
- "Built by Harshit Baldota" top-right, subtle and classy

### Footer
- "Built by Harshit Baldota | AI Orchestration Demo for NSP Cases | 2025"
- Small, muted text, centered

### Input Panel
- Email textarea: full-width within left panel, generous height (~200px+), dark themed
- Placeholder text indicating purpose (e.g. "Paste a customer enquiry email...")
- "Run Pipeline" button: cyan accent (#00e5ff), full-width below textarea
- Button disabled state for when pipeline is running (visual only — pipeline logic is Phase 2)
- Sample email tabs will be added in Phase 2 (just textarea + button in Phase 1)

### Claude's Discretion
- Exact particle connection threshold distance (tune for visual appeal)
- Textarea placeholder wording
- Exact padding/spacing values within the layout
- Loading/skeleton states for pipeline panel area (placeholder for Phase 2)
- Footer styling details
- Whether to use Tailwind config customization or CSS variables for theme tokens

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Brief
- `.planning/PROJECT.md` — Full project context, constraints, key decisions
- `.planning/REQUIREMENTS.md` — Phase 1 requirements: PIPE-01, UI-01..06, 3D-01..04, RESP-01/03/04

### Research
- `.planning/research/STACK.md` — Exact library versions (React 19, Vite 6, R3F v9, Drei v10, Tailwind v3, Framer Motion 12)
- `.planning/research/ARCHITECTURE.md` — Component structure, folder layout, Three.js isolation pattern
- `.planning/research/PITFALLS.md` — Pitfall 1 (canvas scroll blocking) and Pitfall 2 (useState in R3F) are Phase 1 critical

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project, no existing code

### Established Patterns
- None yet — Phase 1 establishes the patterns for all subsequent phases

### Integration Points
- Pipeline panel area will be empty/placeholder — Phase 2 adds agent cards and pipeline logic
- Sample email tabs added in Phase 2 above the textarea
- Framer Motion page-load animations added in Phase 3

</code_context>

<specifics>
## Specific Ideas

- The Three.js background should look like a neural network — connected nodes, not random floating dots
- The overall feel should be "£50,000 enterprise product" — premium, engineered, not hacky
- Glassmorphism should be subtle, not heavy (think Apple-style translucency, not over-the-top blur)
- The app should feel "dark industrial" — like a flight case manufacturer's engineering software

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation-shell*
*Context gathered: 2026-04-15*
