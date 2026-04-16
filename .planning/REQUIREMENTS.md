# Requirements: NSP Cases AI Enquiry Orchestration

**Defined:** 2026-04-15
**Core Value:** Process any customer enquiry through 4 sequential AI agents with a visually impressive real-time orchestration UI

## v1 Requirements

### Pipeline Core

- [x] **PIPE-01**: User can paste or type a customer enquiry email into the input textarea
- [x] **PIPE-02**: User can select from 4 pre-built sample enquiry emails (DJ, Medical, Film, Vague) via tabs
- [x] **PIPE-03**: User can click "Run Pipeline" to start the 4-agent sequential processing
- [x] **PIPE-04**: Agent 1 (Email Parser) extracts structured data from the enquiry email into JSON
- [x] **PIPE-05**: Agent 2 (Product Specialist) analyses parsed data and recommends case specifications
- [x] **PIPE-06**: Agent 3 (Complexity Estimator) scores manufacturing complexity and estimates build time/cost
- [x] **PIPE-07**: Agent 4 (Response Drafter) generates a professional reply email based on all previous agent outputs
- [x] **PIPE-08**: Each agent receives the output of all previous agents as context (sequential chaining)
- [x] **PIPE-09**: 500ms artificial delay between agents so the user can observe each stage processing

### AI Integration

- [x] **AI-01**: Groq API integration using Llama 3.3 70B model with JSON response mode
- [x] **AI-02**: Each agent has a domain-specific system prompt with strict JSON output schema
- [x] **AI-03**: API key loaded from VITE_GROQ_API_KEY environment variable (never hardcoded)
- [x] **AI-04**: Retry logic (max 3 attempts) on agent failures with exponential backoff
- [x] **AI-05**: JSON response validation after parsing (check required fields exist)
- [x] **AI-06**: Graceful handling of Groq 429 rate limit errors with user-facing cooldown message

### Pipeline Visualization

- [x] **VIZ-01**: Each agent card shows status: waiting (dimmed), processing (pulsing glow), complete (solid glow), error (red)
- [x] **VIZ-02**: Agent cards have unique glow colors — Cyan (#00e5ff), Purple (#a855f7), Amber (#ff9f1c), Green (#00ff88)
- [x] **VIZ-03**: Animated vertical connection line between agent cards that fills progressively as agents complete
- [x] **VIZ-04**: Each agent card expands to show structured JSON output when complete
- [x] **VIZ-05**: Character-by-character typing animation for AI output text
- [x] **VIZ-06**: Confidence score displayed as animated SVG circular progress ring (color shifts: red <40, amber 40-70, green >70)
- [x] **VIZ-07**: Complexity score displayed as animated horizontal gauge with 10 segments
- [x] **VIZ-08**: Per-agent error state with retry button on failure

### Design & Theme

- [x] **UI-01**: "Dark Industrial Precision" theme — near-black background (#0a0a0f), glassmorphism cards (#12121a with backdrop-blur)
- [x] **UI-02**: JetBrains Mono for headings/code, Outfit for body text (Google Fonts)
- [x] **UI-03**: Header with "NSP CASES" branding (NSP in cyan, CASES in white), "AI Enquiry Orchestrator" subtitle, "Built by Harshit Baldota" top-right
- [x] **UI-04**: "Powered by Agentic AI" with pulsing green dot indicator
- [x] **UI-05**: Footer: "Built by Harshit Baldota | AI Orchestration Demo for NSP Cases | 2025"
- [x] **UI-06**: Two-column desktop layout (35% input panel / 65% pipeline panel)

### Three.js Background

- [x] **3D-01**: Floating particle mesh background using @react-three/fiber — connected dots like a neural network
- [x] **3D-02**: Particles in dark cyan/blue (rgba(0, 229, 255, 0.15)), slow sinusoidal drift, connection lines when particles are within threshold distance
- [x] **3D-03**: Max 150 particles on desktop, 50 on mobile for performance
- [x] **3D-04**: Canvas set to pointer-events: none with R3F event system disabled (prevents mobile scroll blocking)

### Animations

- [x] **ANIM-01**: Staggered page load animations with Framer Motion (opacity + translateY, cubic-bezier easing)
- [x] **ANIM-02**: Processing agent card: pulsing box-shadow glow animation (1.5s infinite)
- [x] **ANIM-03**: Complete agent card: smooth expand to reveal output (opacity + translateY, not height)
- [x] **ANIM-04**: Run button: hover scale(1.02) + glow, click scale(0.98), loading state with spinner + "Agents Processing..."
- [x] **ANIM-05**: Only animate transform and opacity properties (GPU-accelerated) — never width, height, or backdrop-filter

### Results & Output

- [ ] **OUT-01**: Final report section slides up after all 4 agents complete
- [ ] **OUT-02**: Syntax-highlighted JSON output (color-coded keys, values, strings, numbers)
- [ ] **OUT-03**: Copy Full JSON button (copies entire pipeline output to clipboard)
- [ ] **OUT-04**: Copy Draft Email button (copies just the response drafter's email output)
- [ ] **OUT-05**: Pipeline timing stats: total time, per-agent breakdown
- [ ] **OUT-06**: Summary badges: complexity tier, priority level, confidence score

### Responsive Design

- [x] **RESP-01**: Below 1024px: single-column layout (input on top, pipeline below)
- [x] **RESP-02**: Below 768px: reduced Three.js particles (50), simplified animations
- [x] **RESP-03**: Agent cards full-width on mobile with reduced padding
- [x] **RESP-04**: Font sizes scale down ~15% on mobile

### Deployment

- [ ] **DEPLOY-01**: Vercel deployment with VITE_GROQ_API_KEY environment variable configured
- [ ] **DEPLOY-02**: Production build works without errors (vite build)
- [ ] **DEPLOY-03**: Professional README.md with architecture table, setup instructions, design decisions, live demo link

## v2 Requirements

### API Security
- **SEC-01**: Move Groq API key to Vercel serverless function proxy
- **SEC-02**: Rate limiting on the proxy endpoint

### Enhanced Features
- **ENH-01**: Response caching for repeated enquiries
- **ENH-02**: Email ingestion via Gmail/Outlook API webhook
- **ENH-03**: CRM integration (HubSpot/Salesforce) for automatic record creation
- **ENH-04**: PDF export of pipeline results
- **ENH-05**: Settings panel for model/temperature configuration

## Out of Scope

| Feature | Reason |
|---------|--------|
| Backend server | Client-side Groq calls sufficient for demo; no SSR needed |
| Authentication/user accounts | Single-page demo, no user management |
| Database/persistence | No data storage needed for demo |
| Real email ingestion | Demo uses manual input; email integration is v2 |
| CRM integration | Mentioned as future consideration only |
| Mobile native app | Web-first portfolio piece |
| Tailwind CSS v4 | Brief specifies v3; v4 config model change adds zero value |
| Next.js | Vite specified; no SSR/SSG needed for SPA |
| Dark/light mode toggle | Dark-only by design (industrial theme) |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| PIPE-01 | Phase 1 | Pending |
| PIPE-02 | Phase 2 | Complete |
| PIPE-03 | Phase 2 | Complete |
| PIPE-04 | Phase 2 | Complete |
| PIPE-05 | Phase 2 | Complete |
| PIPE-06 | Phase 2 | Complete |
| PIPE-07 | Phase 2 | Complete |
| PIPE-08 | Phase 2 | Complete |
| PIPE-09 | Phase 3 | Complete |
| AI-01 | Phase 2 | Complete |
| AI-02 | Phase 2 | Complete |
| AI-03 | Phase 2 | Complete |
| AI-04 | Phase 2 | Complete |
| AI-05 | Phase 2 | Complete |
| AI-06 | Phase 2 | Complete |
| VIZ-01 | Phase 3 | Complete |
| VIZ-02 | Phase 3 | Complete |
| VIZ-03 | Phase 3 | Complete |
| VIZ-04 | Phase 3 | Complete |
| VIZ-05 | Phase 3 | Complete |
| VIZ-06 | Phase 3 | Complete |
| VIZ-07 | Phase 3 | Complete |
| VIZ-08 | Phase 3 | Complete |
| UI-01 | Phase 1 | Pending |
| UI-02 | Phase 1 | Pending |
| UI-03 | Phase 1 | Pending |
| UI-04 | Phase 1 | Pending |
| UI-05 | Phase 1 | Pending |
| UI-06 | Phase 1 | Pending |
| 3D-01 | Phase 1 | Complete |
| 3D-02 | Phase 1 | Complete |
| 3D-03 | Phase 1 | Complete |
| 3D-04 | Phase 1 | Complete |
| ANIM-01 | Phase 3 | Complete |
| ANIM-02 | Phase 3 | Complete |
| ANIM-03 | Phase 3 | Complete |
| ANIM-04 | Phase 3 | Complete |
| ANIM-05 | Phase 3 | Complete |
| OUT-01 | Phase 4 | Pending |
| OUT-02 | Phase 4 | Pending |
| OUT-03 | Phase 4 | Pending |
| OUT-04 | Phase 4 | Pending |
| OUT-05 | Phase 4 | Pending |
| OUT-06 | Phase 4 | Pending |
| RESP-01 | Phase 1 | Pending |
| RESP-02 | Phase 3 | Complete |
| RESP-03 | Phase 1 | Pending |
| RESP-04 | Phase 1 | Pending |
| DEPLOY-01 | Phase 4 | Pending |
| DEPLOY-02 | Phase 4 | Pending |
| DEPLOY-03 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 47 total
- Mapped to phases: 47
- Unmapped: 0

---
*Requirements defined: 2026-04-15*
*Last updated: 2026-04-15 after roadmap creation (4-phase coarse structure)*
