# Research Summary

**Project:** NSP Cases AI Enquiry Orchestration System
**Domain:** AI Agent Pipeline Visualization (portfolio piece / demo)
**Researched:** 2026-04-15
**Confidence:** HIGH

## Executive Summary

Single-page AI orchestration demo visualizing a 4-agent sequential pipeline (Parser, Specialist, Estimator, Drafter) for flight case manufacturing enquiries via Groq's free-tier LLM API. The recommended stack is React 19 + Vite 6 + TypeScript + Tailwind CSS v3 + Framer Motion + react-three-fiber v9, all stable and version-compatible.

Three-layer architecture: Presentation (feature-grouped React components), Orchestration (single Zustand store), and AI Services (pure async agent functions + Groq client). Three.js Canvas runs fully isolated — own render loop, no shared state, pointer-events disabled.

## Recommended Stack

| Technology | Version | Rationale |
|-----------|---------|-----------|
| React | 19.x | Required for R3F v9 compatibility |
| Vite | 6.x LTS | Stable; Vite 8 too new (Rolldown engine untested) |
| TypeScript | 5.x | Type safety for agent schemas and Groq responses |
| Tailwind CSS | 3.4.x | Brief specifies v3; v4 config model change adds zero value |
| Framer Motion | 12.x | React 18+19 compatible, animation library |
| @react-three/fiber | 9.x | R3F for React 19 |
| @react-three/drei | 10.x | Helpers for R3F v9 |
| Zustand | 5.x | Lightweight state for pipeline orchestration |
| groq-sdk | 1.x | Official client, `dangerouslyAllowBrowser: true` for demo |
| lucide-react | latest | Icon library |

## Table Stakes Features

- 4-agent sequential pipeline with visible stage progression
- Per-agent status indicators (waiting/processing/complete/error)
- Structured JSON output display per agent
- Real-time progressive updates
- Error handling with visual feedback and retry buttons
- Sample enquiry emails (one-click)
- Mobile responsive layout
- Dark theme with glassmorphism cards
- Timing/performance stats per agent
- Copy-to-clipboard for outputs

## Key Differentiators

- Three.js animated particle background (premium first impression)
- Animated pipeline connection line filling as agents complete
- Agent-specific colored glows (cyan/purple/amber/green)
- Confidence score ring and complexity gauge (SVG)
- 500ms artificial delay between agents (makes orchestration watchable)
- Typing/stagger reveal animations via Framer Motion
- Domain-specific knowledge in agent prompts (IP ratings, foam types, Penn Elcom hardware)

## Architecture

**Zustand Pipeline Store** — Single source of truth. Contains `runPipeline` async action that sequences all 4 agents with status updates and 500ms delays.

**Agent Functions (x4)** — Pure async functions in services/ with co-located system prompts. Each returns typed JSON.

**Component Structure:**
```
src/
├── components/
│   ├── layout/        # Header, Footer
│   ├── pipeline/      # AgentCard, ConnectionLine, PipelinePanel, gauges
│   ├── input/         # InputPanel, SampleTabs, EmailTextarea
│   ├── results/       # ResultsPanel, JsonViewer, CopyButton
│   └── three/         # ParticleBackground
├── services/
│   ├── groq-client.js
│   └── agents/        # 4 agent functions
├── store/             # Zustand pipeline store
├── data/              # Sample emails
└── App.jsx
```

## Critical Pitfalls (Top 5)

1. **R3F Canvas blocks mobile touch-scroll** — Set `pointer-events: none`, disable R3F event system. Phase 1.
2. **React useState in Three.js at 60fps** — Use `useRef` + `useFrame` exclusively. Recovery cost HIGH. Phase 1.
3. **Groq JSON mode failures (~5-10%)** — Try/catch + 3x retry per agent. Per-agent error state + retry button. Phase 2.
4. **Groq rate limits (6,000 TPM)** — Cache sample email results. Exponential backoff on 429. Phase 2.
5. **Glassmorphism mobile jank** — Max 4-5 blur elements, 8-12px radius, solid fallbacks. Phase 3.

## Suggested Phase Structure

| Phase | Focus | Key Deliverable | Pitfalls Addressed |
|-------|-------|-----------------|-------------------|
| 1 | Foundation & Environment | Scaffold, dark theme, R3F Canvas isolation, responsive shell | Pitfalls 1, 2 |
| 2 | AI Pipeline Core | Groq client, 4 agents, Zustand orchestration, retry logic | Pitfalls 3, 4 |
| 3 | Pipeline Visualization | Framer Motion animations, connection line, glows, SVG gauges | Pitfalls 5, 6 |
| 4 | Results & Polish | Final output panel, copy buttons, JSON highlighting, mobile polish | — |
| 5 | Deployment & Docs | Vercel deploy, env vars, README, production verification | Pitfall 7 |

## Research Confidence

| Area | Level | Notes |
|------|-------|-------|
| Stack versions | HIGH | Verified via npm registries, GitHub issues |
| Features | HIGH | Cross-referenced LangSmith, AgentLens, CrewAI, portfolio guides |
| Architecture | HIGH | Zustand + pure functions + isolated R3F is well-established |
| Pitfalls | HIGH | Documented in official R3F docs, Groq API docs, Chrome DevTools guides |

## Gaps to Address During Planning

- Groq prompt engineering: optimal prompt structure for JSON reliability
- Mobile performance budget: combined Three.js + glassmorphism + Framer Motion on mid-range devices
- Groq model availability: Llama 3.3 70B may change; fallback to Llama 3.1 8B

---
*Research synthesized: 2026-04-15*
