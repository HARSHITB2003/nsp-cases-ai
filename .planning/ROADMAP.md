# Roadmap: NSP Cases AI Enquiry Orchestration

## Overview

Build a visually impressive 4-agent AI orchestration demo for NSP Cases in 4 phases: scaffold the dark-themed shell with Three.js background, wire up the Groq-powered AI pipeline, layer on real-time visualization and animations, then polish the results panel and ship to Vercel. Each phase delivers a coherent, verifiable capability — foundation you can see, pipeline that runs, orchestration you can watch, and a finished product you can deploy.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3, 4): Planned milestone work
- Decimal phases (e.g., 2.1): Urgent insertions if needed

- [ ] **Phase 1: Foundation & Shell** - Dark theme, Three.js background, layout, branding, input panel
- [x] **Phase 2: AI Pipeline** - Groq integration, 4 agents, sequential chaining, sample emails, error handling (completed 2026-04-15)
- [ ] **Phase 3: Visualization & Animations** - Agent card states, glows, connection line, gauges, Framer Motion effects
- [ ] **Phase 4: Results, Polish & Ship** - Final report panel, copy buttons, mobile polish, Vercel deployment, README

## Phase Details

### Phase 1: Foundation & Shell
**Goal**: User sees a polished dark-themed application shell with Three.js particle background, two-column layout, branding, and a working input panel
**Depends on**: Nothing (first phase)
**Requirements**: PIPE-01, UI-01, UI-02, UI-03, UI-04, UI-05, UI-06, 3D-01, 3D-02, 3D-03, 3D-04, RESP-01, RESP-03, RESP-04
**Success Criteria** (what must be TRUE):
  1. User sees the dark industrial theme with glassmorphism cards, correct typography (JetBrains Mono headings, Outfit body), and NSP Cases branding in the header
  2. Three.js particle background renders with connected dots drifting smoothly, without blocking page scroll or touch events
  3. User can type or paste text into the email input textarea on the left panel
  4. Desktop shows two-column layout (35/65 split); below 1024px collapses to single column with appropriate mobile font sizes and card widths
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Scaffold Vite project, dark theme, layout shell, branding, input panel
- [ ] 01-02-PLAN.md — Three.js particle background with neural network effect

### Phase 2: AI Pipeline
**Goal**: User can run the full 4-agent pipeline end-to-end and get structured AI outputs from each agent
**Depends on**: Phase 1
**Requirements**: PIPE-02, PIPE-03, PIPE-04, PIPE-05, PIPE-06, PIPE-07, PIPE-08, AI-01, AI-02, AI-03, AI-04, AI-05, AI-06
**Success Criteria** (what must be TRUE):
  1. User can select any of 4 sample enquiry emails (DJ, Medical, Film, Vague) via tabs and click "Run Pipeline" to start processing
  2. All 4 agents execute sequentially — each receives previous agents' outputs as context — and produce valid structured JSON
  3. Groq API calls use Llama 3.3 70B with JSON mode, API key from environment variable (never hardcoded)
  4. On agent failure, retry logic fires up to 3 times with backoff; rate limit errors show a user-facing cooldown message
**Plans**: 2 plans

Plans:
- [ ] 02-01-PLAN.md — Groq client, agent types, 4 agent functions, Zustand pipeline store, sample emails
- [ ] 02-02-PLAN.md — Sample email tabs, agent cards UI, pipeline panel, App.tsx wiring, error/rate-limit UI

### Phase 3: Visualization & Animations
**Goal**: User can watch the pipeline orchestration in real-time with animated agent cards, connection lines, gauges, and smooth transitions
**Depends on**: Phase 2
**Requirements**: PIPE-09, VIZ-01, VIZ-02, VIZ-03, VIZ-04, VIZ-05, VIZ-06, VIZ-07, VIZ-08, ANIM-01, ANIM-02, ANIM-03, ANIM-04, ANIM-05, RESP-02
**Success Criteria** (what must be TRUE):
  1. Each agent card visually transitions through waiting (dimmed), processing (pulsing colored glow), complete (expanded with output), and error (red with retry button) states
  2. Animated connection line fills progressively between agent cards as each agent completes, with 500ms delay between agents making orchestration watchable
  3. Confidence score renders as an animated SVG ring (color-coded by value) and complexity score renders as a segmented horizontal gauge
  4. Page loads with staggered Framer Motion animations; all animations use only transform/opacity (GPU-accelerated); mobile below 768px gets reduced particles and simplified animations
**Plans**: 2 plans

Plans:
- [ ] 03-01-PLAN.md — Agent card state animations, particle stream connections, pipeline delay, checkmarks
- [ ] 03-02-PLAN.md — Score gauges, typing animation, cinematic page load, button effects

### Phase 4: Results, Polish & Ship
**Goal**: User gets a complete final report with copy functionality, the app is deployed live on Vercel with a professional README
**Depends on**: Phase 3
**Requirements**: OUT-01, OUT-02, OUT-03, OUT-04, OUT-05, OUT-06, DEPLOY-01, DEPLOY-02, DEPLOY-03
**Success Criteria** (what must be TRUE):
  1. After all 4 agents complete, a final report section slides up showing syntax-highlighted JSON output, summary badges (complexity tier, priority, confidence), and per-agent timing stats
  2. User can copy the full pipeline JSON output or just the draft email to clipboard with dedicated buttons
  3. Production build succeeds without errors and deploys to Vercel with VITE_GROQ_API_KEY configured
  4. Repository has a professional README with architecture table, setup instructions, design decisions, and live demo link
**Plans**: TBD

Plans:
- [ ] 04-01: Results panel, JSON viewer, copy buttons, and timing stats
- [ ] 04-02: Vercel deployment and README

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4

| Phase | Plans Complete | Status | Completed |
|-------|---------------|--------|-----------|
| 1. Foundation & Shell | 1/2 | In progress | - |
| 2. AI Pipeline | 2/2 | Complete   | 2026-04-15 |
| 3. Visualization & Animations | 0/2 | Not started | - |
| 4. Results, Polish & Ship | 0/2 | Not started | - |
