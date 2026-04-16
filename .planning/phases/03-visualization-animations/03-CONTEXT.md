# Phase 3: Visualization & Animations - Context

**Gathered:** 2026-04-16
**Status:** Ready for planning

<domain>
## Phase Boundary

Transform the functional AI pipeline into a visually stunning, watchable orchestration experience. Add Framer Motion animations, animated agent card state transitions (glows, reveals, checkmarks), animated particle-stream connection lines between cards, SVG confidence ring and complexity gauge, 500ms inter-agent delay, character-by-character typing animation, cinematic page load, and mobile animation reduction. No final report panel — that's Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Agent Card State Effects
- **Processing glow**: Subtle pulse — soft colored box-shadow that gently fades in/out (1.5s cycle). Professional, Apple-style notification glow. Uses the agent's accent color (cyan/purple/amber/green)
- **Completion reveal**: Claude's Discretion — design something "crazy and jaw-dropping." Direction: holographic data cascade, glitch reveal, or matrix-style effect. Must be premium and make a hiring manager say "whoa." Not a standard slide-down
- **Completion indicator**: Animated SVG checkmark that draws itself on completion (signature-style). Satisfying micro-interaction in the agent's accent color
- **Waiting state**: Dimmed card — reduced opacity, muted border, no glow
- **Error state**: Claude's Discretion — design to fit the overall motion style. Red accent, could include shake or glitch

### Connection Line & Pipeline Flow
- **Line style**: Animated particle stream — dots/particles flowing downward between cards like data traveling through the pipeline. Matches the Three.js neural network background theme
- **Particle color**: Should transition through agent accent colors as data flows between them
- **500ms inter-agent delay (PIPE-09)**: Claude's Discretion — visual indicator during the delay. Direction: combine particle stream animation (data transfer) with a wake-up pulse on the next card
- **Flow direction**: Top-to-bottom, matching the vertical card stack layout

### Score Gauges & Data Visualization
- **Confidence ring**: Claude's Discretion on placement (inside estimator card vs standalone). SVG circular progress ring, color-coded: red <40, amber 40-70, green >70. Animated fill on appearance
- **Complexity gauge**: Claude's Discretion on style (segmented vs gradient). Horizontal bar visualization for complexity score (1-10). Animated fill
- **Score animation**: Claude's Discretion — count-up from 0 vs instant appearance. Pick what fits the overall premium feel
- **Typing animation (VIZ-05)**: Character-by-character typing animation for AI output text — makes it feel like the AI is "writing" the response live

### Page Load & Motion Style
- **Page load**: Cinematic reveal — full-screen brief dark moment, then elements fly in from edges with spring physics. Dramatic entrance that sets the tone
- **Motion personality**: Claude's Discretion — choose between snappy/precise (Linear/Vercel) or smooth/flowing (Apple). Pick what best fits "dark industrial precision"
- **Easing**: Only transform and opacity properties (GPU-accelerated) — NEVER width, height, or backdrop-filter (ANIM-05)
- **Mobile (below 768px)**: Claude's Discretion — balance visual impact with performance. Reduce particles to 50 (already done), simplify or cut non-essential animations as needed (RESP-02)
- **Framer Motion**: Needs to be installed — not currently in the project

### Claude's Discretion
- Completion reveal effect design (something wild and premium — holographic, glitch, matrix, or novel)
- Error state visual treatment (red, could include shake/glitch)
- 500ms delay visual indicator style
- Confidence ring placement (inside card vs standalone)
- Complexity gauge style (segmented vs gradient)
- Score count-up animation decision
- Motion personality (snappy vs flowing)
- Mobile animation reduction strategy
- Exact Framer Motion spring/easing configurations
- Particle stream implementation (CSS vs canvas vs SVG)

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — Design theme ("Dark Industrial Precision"), color palette, constraints, "£50,000 enterprise product" quality bar
- `.planning/REQUIREMENTS.md` — Phase 3 requirements: PIPE-09, VIZ-01..08, ANIM-01..05, RESP-02

### Phase 1 Foundation
- `.planning/phases/01-foundation-shell/01-CONTEXT.md` — Theme tokens, glassmorphism pattern, Three.js particle decisions, typography rules, GPU performance constraints
- `src/components/three/ParticleBackground.tsx` — Existing particle animation pattern (useRef + useFrame, no useState in R3F)

### Phase 2 Pipeline
- `.planning/phases/02-ai-pipeline/02-CONTEXT.md` — Agent accent colors, card layout decisions, Zustand store pattern, error/retry UX
- `src/components/pipeline/AgentCard.tsx` — Current card implementation with ACCENT_HEX map and getBorderStyle()
- `src/components/pipeline/PipelinePanel.tsx` — Current pipeline layout with static dividers between cards
- `src/store/pipeline-store.ts` — Zustand store with agent states, runPipeline orchestration

### Design System
- `tailwind.config.js` — Theme tokens: dark-bg, dark-surface, accent-cyan/green/purple/amber, text-primary/secondary, font-mono/sans

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `AgentCard.tsx`: Has ACCENT_HEX color map, getBorderStyle() per status, expand/collapse toggle — needs animation upgrade, not rewrite
- `PipelinePanel.tsx`: Vertical card stack with static `w-px h-6 bg-white/[0.08]` dividers — replace with particle stream connectors
- `pipeline-store.ts`: Agent status flow (waiting→processing→complete→error) and timing data (startTime/endTime) — add 500ms delay in runPipeline loop
- `ParticleBackground.tsx`: useFrame animation pattern with Float32Arrays — reference for particle stream implementation
- `tailwind.config.js`: All accent colors already defined, can extend with animation keyframes

### Established Patterns
- Glassmorphism card: `bg-dark-surface/80 backdrop-blur-xl rounded-2xl border border-white/[0.06]`
- Font usage: `font-mono` for headings/labels, `font-sans` for body
- Agent colors: parser=#00e5ff, specialist=#a855f7, estimator=#ff9f1c, drafter=#00ff88
- Responsive breakpoints: `lg:` at 1024px for layout, 768px for animation reduction

### Integration Points
- AgentCard.tsx: Add Framer Motion wrappers, replace static styles with animated variants
- PipelinePanel.tsx: Replace static dividers with ParticleStream component
- pipeline-store.ts: Add 500ms delay (`await new Promise(r => setTimeout(r, 500))`) between agent calls
- App.tsx: Wrap main content sections with Framer Motion stagger containers for cinematic page load
- New components needed: ConfidenceRing (SVG), ComplexityGauge, ParticleStream, TypingAnimation

</code_context>

<specifics>
## Specific Ideas

- The completion reveal should be "something very crazy" — not a standard animation. Think holographic unfold, data matrix cascade, or glitch reveal. Must make a hiring manager go "whoa, this person is a premium frontend engineer"
- Particle stream between cards should echo the Three.js neural network background — visual continuity between background and pipeline
- The overall feel is "mission control meets sci-fi" — watching AI agents process in real-time should feel like observing a space launch sequence
- Animated SVG checkmark on completion should feel satisfying — like iOS/Apple's success checkmarks that draw themselves

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-visualization-animations*
*Context gathered: 2026-04-16*
