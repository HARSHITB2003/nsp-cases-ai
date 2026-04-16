# NSP Cases — AI Enquiry Orchestration System

## What This Is

A full-stack web application for NSP Cases (a custom flight case manufacturer) that takes raw customer enquiry emails and processes them through a 4-agent AI orchestration pipeline. Each agent extracts information, analyses requirements, estimates complexity, and drafts a professional reply — all in real-time with stunning visual feedback. This is a job application portfolio piece designed to demonstrate agentic AI engineering and premium frontend design.

## Core Value

The pipeline must process any customer enquiry email through 4 sequential AI agents and produce accurate, structured output with a visually impressive real-time orchestration UI — making the hiring manager think "we NEED this person."

## Requirements

### Validated

- ✓ "Dark Industrial Precision" design — glassmorphism, agent-colored glows, near-black theme — Phase 1
- ✓ Three.js neural network particle background (react-three/fiber) — Phase 1
- ✓ Two-column desktop layout (35% input / 65% pipeline), single-column mobile — Phase 1
- ✓ Header with NSP Cases branding and "Built by Harshit Baldota" — Phase 1
- ✓ 4-agent sequential AI pipeline (Email Parser → Product Specialist → Complexity Estimator → Response Drafter) — Phase 2
- ✓ Each agent produces structured JSON output with strict schemas — Phase 2
- ✓ Groq API integration (Llama 3.3 70B, free tier, JSON mode) — Phase 2
- ✓ Real-time pipeline visualization with per-agent status (waiting/processing/complete/error) — Phase 2
- ✓ 4 sample enquiry emails (DJ, Medical, Film, Vague) as selectable tabs — Phase 2
- ✓ Error handling with red error state and retry button per agent card — Phase 2

### Active

- [ ] Framer Motion animations — typing effect, pulsing glows, staggered reveals
- [ ] Animated pipeline connection line that fills progressively as agents complete
- [ ] Confidence score ring (SVG circular progress) and complexity gauge
- [ ] Final report section with syntax-highlighted JSON, copy buttons, timing stats
- [ ] Mobile responsive (reduced particles, simplified animations below 768px)
- [ ] 500ms artificial delay between agents so users can see the orchestration
- [ ] Header with NSP Cases branding and "Built by Harshit Baldota"
- [ ] Professional README with architecture diagram and design decisions
- [ ] Vercel deployment with environment variable for API key

### Out of Scope

- Backend/server — client-side Groq calls only (demo project)
- Authentication/user accounts — single-page demo
- Database/persistence — no data storage needed
- Real email ingestion (Gmail/Outlook API) — demo uses manual input
- CRM integration — mentioned as future consideration only
- Production API key security — VITE_ prefix is acceptable for demo

## Context

- **Purpose**: Job application task for NSP Cases — must impress the hiring manager ("Rob")
- **Budget**: Zero — Groq API is free, Vercel free tier for deployment
- **Stack**: React + Vite, Tailwind CSS v3, Framer Motion, Three.js (react-three/fiber + drei), Groq API, Lucide React
- **Design**: "Dark Industrial Precision" — near-black (#0a0a0f), glassmorphism cards, 4 distinct agent glow colors (cyan, purple, amber, green)
- **Typography**: JetBrains Mono for headings/code, Outfit for body text (Google Fonts)
- **AI Model**: Llama 3.3 70B via Groq with JSON mode (`response_format: { type: "json_object" }`)
- **Agent system prompts**: Fully specified with exact JSON output schemas for each of the 4 agents
- **Domain**: Flight case manufacturing — IP ratings, foam types, shell materials, Penn Elcom hardware
- **Deployment target**: Vercel free tier, GitHub repo at HARSHITB2003/nsp-cases-ai

## Constraints

- **Budget**: Zero spend — Groq free tier only, Vercel free tier, no paid services
- **Tech Stack**: React + Vite (not Next.js) — client-side only, no SSR needed
- **API**: Groq API with Llama 3.3 70B — specific model and endpoint locked in
- **Performance**: Three.js particles capped at 150 (50 on mobile) to avoid jank
- **Timeline**: Job application — needs to ship fast and look polished
- **Design**: Exact color palette, typography, and visual effects specified in the brief

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Client-side API calls (VITE_ prefix) | Demo project, no backend needed, simplifies deployment | — Pending |
| Groq over OpenAI/Anthropic | Free tier, no credit card, fast inference, JSON mode support | — Pending |
| React + Vite over Next.js | No SSR/SSG needed, lighter weight for a single-page demo | — Pending |
| Sequential agent chaining (not parallel) | Each agent needs previous agent's output; visual storytelling of orchestration | — Pending |
| 500ms artificial delay between agents | Groq is too fast — users need to see the pipeline stages processing | — Pending |
| Tailwind extend (not CSS vars) for theme | Simpler setup, direct class usage, consistent with Tailwind patterns | Validated P1 |
| Google Fonts via CDN preconnect | Fast loading, no bundling overhead, standard web approach | Validated P1 |
| R3F events={undefined} | Disables raycasting for mobile safety — canvas behind content | Validated P1 |

---
*Last updated: 2026-04-15 after Phase 1 (Foundation & Shell)*
