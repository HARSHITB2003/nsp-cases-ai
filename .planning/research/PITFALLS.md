# Pitfalls Research

**Domain:** AI Orchestration Demo (React + Vite + Three.js + Groq)
**Researched:** 2026-04-15
**Confidence:** HIGH

## Critical Pitfalls

### Pitfall 1: Canvas Touch-Scroll Blocking

**What goes wrong:**
R3F's `<Canvas>` applies `touch-action: none` by default. Since the particle background is full-viewport, the entire page becomes unscrollable on iOS Safari and mobile Chrome.

**Why it happens:**
R3F assumes the canvas has interactive 3D objects (raycasting, drag, etc.) and blocks touch events to prevent scroll interference.

**How to avoid:**
- Set `pointer-events: none` on the canvas wrapper div
- Disable R3F's event system entirely (the background has no interactive objects)
- Test on real mobile devices, not just browser DevTools responsive mode

**Warning signs:**
Page scrolls fine on desktop but is frozen on mobile touch devices.

**Phase to address:** Phase 1 (Foundation/Setup)

---

### Pitfall 2: React State Driving Three.js Animations

**What goes wrong:**
Using `useState` for particle positions triggers full React reconciliation 60 times per second, re-rendering the entire component tree including glassmorphism cards with backdrop-filter.

**Why it happens:**
Developers unfamiliar with R3F's render loop try to use React's state model for frame-by-frame animation.

**How to avoid:**
- All Three.js mutations must use `useRef` + `useFrame`, never `setState`
- Keep the R3F Canvas completely isolated from the React DOM tree
- Never subscribe to Zustand store inside R3F components

**Warning signs:**
Sluggish animations, high CPU usage, React DevTools showing constant re-renders.

**Phase to address:** Phase 1 (Three.js setup)

---

### Pitfall 3: Groq JSON Mode Failures

**What goes wrong:**
Groq's JSON mode fails approximately 5-10% of the time — empty strings, malformed JSON, or 400 validation errors. In a 4-agent sequential pipeline, one failure breaks the entire chain.

**Why it happens:**
LLM outputs are probabilistic. JSON mode helps but doesn't guarantee valid output 100% of the time, especially with complex schemas.

**How to avoid:**
- Wrap every agent call in try/catch with retry (max 3 attempts)
- Validate JSON structure after parsing (check required fields exist)
- Show clear error state on the specific agent card that failed, with retry button
- Never let a single agent failure crash the entire app

**Warning signs:**
Pipeline works 90% of the time but occasionally shows blank outputs or console errors.

**Phase to address:** Phase 2 (Agent pipeline implementation)

---

### Pitfall 4: Groq Free Tier Rate Limits (6,000 TPM)

**What goes wrong:**
Running 3-4 sample emails back-to-back (12-16 API calls with long system prompts) hits the token-per-minute cap. Users get 429 errors and the demo appears broken.

**Why it happens:**
The 4-agent system prompts are verbose (~500-800 tokens each). Combined with input email and previous agent outputs, each pipeline run consumes ~4,000-6,000 tokens.

**How to avoid:**
- Cache agent results per sample email (same input = same output, skip API call)
- Implement exponential backoff on 429 errors with user-friendly "Rate limited" messaging
- Show a cooldown timer if rate limited ("Try again in X seconds")
- Consider trimming system prompts to reduce token usage

**Warning signs:**
First run works, second run fails with 429 status.

**Phase to address:** Phase 2 (API client layer)

---

### Pitfall 5: Glassmorphism Backdrop-Filter Performance

**What goes wrong:**
Having 7+ elements with `backdrop-filter: blur()` on screen simultaneously kills mobile GPU performance. Each blur layer triggers separate GPU compositing passes.

**Why it happens:**
Glassmorphism looks great in Figma but `backdrop-filter` is one of the most expensive CSS properties.

**How to avoid:**
- Limit to 4-5 blur elements visible per viewport at any time
- Keep blur radius at 8-12px (lower is cheaper)
- Never animate blur values
- Use solid semi-transparent backgrounds as fallback on mobile
- Test on real mobile devices — Chrome DevTools GPU emulation is unreliable for this

**Warning signs:**
Smooth on desktop, janky/laggy on mobile devices, especially older Android phones.

**Phase to address:** Phase 3 (UI/Animation polish)

---

### Pitfall 6: Framer Motion Layout Animation Paint Thrashing

**What goes wrong:**
Animating `width`, `height`, or `top`/`left` properties causes layout recalculation and paint thrashing. The pipeline card reveal looks smooth in isolation but causes jank when combined with glassmorphism and Three.js.

**Why it happens:**
Only `transform` and `opacity` are GPU-accelerated ("compositor-thread only"). Everything else triggers expensive layout/paint cycles.

**How to avoid:**
- Pipeline progress bar: use `scaleX` transform, not `width`
- Card reveals: use `opacity` + `translateY`, not height expansion
- Never animate `backdrop-filter`, `box-shadow`, or `border` properties
- Use `will-change: transform` sparingly on animated elements

**Warning signs:**
Animations look fine individually but stutter when multiple run simultaneously.

**Phase to address:** Phase 3 (Animation implementation)

---

### Pitfall 7: Exposed API Key in Client Bundle

**What goes wrong:**
`VITE_GROQ_API_KEY` is embedded in the production JS bundle and can be extracted from browser DevTools or the deployed source.

**Why it happens:**
Vite's `VITE_` prefix is designed for client-side access. It's a deliberate trade-off for demo simplicity.

**How to avoid:**
- Use a dedicated Groq API key (not shared with other projects)
- Document in README that this is a demo pattern
- Mention in the Loom video as a "production consideration"
- Optionally: add a simple Vercel serverless function as API proxy (free tier)

**Warning signs:**
N/A — this is an accepted trade-off, but should be acknowledged.

**Phase to address:** Phase 4 (Deployment)

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Client-side API key | No backend needed | Key exposure | Demo/portfolio projects only |
| No TypeScript | Faster initial dev | No type safety | Small demos with known schemas |
| Hardcoded prompts | Simple, all-in-one | Hard to iterate/test | MVP, before prompt management system |
| No response caching | Simpler code | Repeated API calls, rate limits | Never — always cache sample results |

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Groq API | Not handling 429 rate limits | Exponential backoff + user-facing cooldown message |
| Groq JSON mode | Trusting output is always valid JSON | try/catch JSON.parse + retry on failure |
| Google Fonts | Importing via npm package | Use `<link>` in index.html with `preconnect` |
| R3F Canvas | Leaving default event system on | Disable events for non-interactive backgrounds |

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Too many backdrop-filters | Mobile jank | Max 4-5 blur elements | 6+ blur elements on mobile |
| useState in useFrame | UI freezes | useRef for all Three.js mutations | Any frame-rate animation |
| Large Three.js particle count | Low FPS | Cap at 150 desktop, 50 mobile | >200 particles |
| Unoptimized Framer Motion | Stutter during pipeline | Only animate transform + opacity | Animating layout properties |

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Pipeline too fast (no delay) | Users miss the orchestration | 500ms artificial delay between agents |
| No loading state on button | Users click multiple times | Disable button + show "Processing..." text |
| Error with no recovery | Users must refresh page | Per-agent retry button + "Reset Pipeline" option |
| JSON output not copyable | Users can't use the results | One-click copy buttons for JSON and email |

## "Looks Done But Isn't" Checklist

- [ ] **Mobile scroll:** Test on real iOS Safari — canvas may block touch scrolling
- [ ] **Rate limits:** Run 4 sample emails in quick succession — does it handle 429s gracefully?
- [ ] **JSON failures:** Test with edge-case email (Sample 4 vague) — does retry logic work?
- [ ] **Three.js fallback:** Does the app work if WebGL is disabled/unavailable?
- [ ] **Copy buttons:** Test on mobile — clipboard API may need HTTPS or user gesture
- [ ] **Font loading:** Check for FOUT (flash of unstyled text) on slow connections
- [ ] **Dark mode only:** Ensure no white flashes during page load

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Canvas scroll blocking | LOW | Add pointer-events: none to wrapper |
| useState in Three.js | HIGH | Full rewrite of particle system to useRef pattern |
| No retry logic | MEDIUM | Wrap callAgent in retry utility |
| Glassmorphism jank | MEDIUM | Reduce blur count, add solid fallbacks |
| Rate limit with no handling | LOW | Add 429 detection + backoff logic |

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Canvas touch-scroll | Phase 1 (Foundation) | Test mobile scroll with canvas active |
| React state in Three.js | Phase 1 (Foundation) | Verify no useState in R3F components |
| Groq JSON failures | Phase 2 (Pipeline) | Run each sample 5x, check for errors |
| Rate limit handling | Phase 2 (Pipeline) | Run 4 samples rapidly, verify graceful degradation |
| Glassmorphism perf | Phase 3 (Polish) | Lighthouse mobile score > 70 |
| Animation paint thrash | Phase 3 (Polish) | Chrome DevTools paint flashing check |
| API key exposure | Phase 4 (Deploy) | Document in README as known trade-off |

## Sources

- react-three-fiber official docs (touch-action behavior)
- Groq API documentation (rate limits, JSON mode)
- Chrome DevTools documentation (compositor-thread animations)
- Framer Motion performance guide
- CSS backdrop-filter GPU compositing research

---
*Pitfalls research for: AI Orchestration Demo*
*Researched: 2026-04-15*
