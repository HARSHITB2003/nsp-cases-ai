# Architecture Research

**Domain:** AI Orchestration Demo (React + Vite + Three.js + Groq)
**Researched:** 2026-04-15
**Confidence:** HIGH

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                         │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
│  │ Header  │  │ Input    │  │ Pipeline │  │ Results     │  │
│  │         │  │ Panel    │  │ Panel    │  │ Panel       │  │
│  └─────────┘  └──────────┘  └──────────┘  └─────────────┘  │
│       │            │            │                │           │
├───────┴────────────┴────────────┴────────────────┴──────────┤
│                    ORCHESTRATION LAYER                        │
├─────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Zustand Pipeline Store                   │    │
│  │  (status, outputs, timing, runPipeline action)       │    │
│  └─────────────────────────────────────────────────────┘    │
├─────────────────────────────────────────────────────────────┤
│                    AI SERVICES LAYER                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Agent 1  │  │ Agent 2  │  │ Agent 3  │  │ Agent 4  │    │
│  │ Parser   │  │ Speclist │  │ Estimatr │  │ Drafter  │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Groq API Client                         │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              THREE.JS LAYER (Isolated)                        │
│  ┌─────────────────────────────────────────────────────┐    │
│  │   R3F Canvas — Particle Background (decorative)      │    │
│  │   Own render loop, no shared state with React DOM     │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Typical Implementation |
|-----------|----------------|------------------------|
| Header | Branding, status indicator | Static component with pulsing dot |
| InputPanel | Sample tabs, textarea, run button | Controlled input, dispatches to store |
| PipelinePanel | 4 agent cards, connection line, statuses | Subscribes to store slices via selectors |
| AgentCard | Individual agent status, output display | Framer Motion animated states |
| ResultsPanel | Final JSON output, copy buttons, stats | Slides in after pipeline completes |
| ParticleBackground | Decorative 3D background | R3F Canvas, fully isolated, pointer-events: none |
| Zustand Store | Pipeline state, orchestration actions | Single store with runPipeline async action |
| Agent Functions | AI calls with system prompts | Pure async functions returning typed JSON |
| Groq Client | API communication | Single client instance, retry logic |

## Recommended Project Structure

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.jsx
│   │   └── Footer.jsx
│   ├── pipeline/
│   │   ├── AgentCard.jsx
│   │   ├── ConnectionLine.jsx
│   │   ├── PipelinePanel.jsx
│   │   ├── ConfidenceRing.jsx
│   │   └── ComplexityGauge.jsx
│   ├── input/
│   │   ├── InputPanel.jsx
│   │   ├── SampleTabs.jsx
│   │   └── EmailTextarea.jsx
│   ├── results/
│   │   ├── ResultsPanel.jsx
│   │   ├── JsonViewer.jsx
│   │   └── CopyButton.jsx
│   └── three/
│       └── ParticleBackground.jsx
├── services/
│   ├── groq-client.js
│   └── agents/
│       ├── email-parser.js
│       ├── product-specialist.js
│       ├── complexity-estimator.js
│       └── response-drafter.js
├── store/
│   └── pipeline-store.js
├── data/
│   └── sample-emails.js
├── App.jsx
├── main.jsx
└── index.css
```

### Structure Rationale

- **components/**: Feature-grouped (pipeline, input, results, three) — each folder is a self-contained UI concern
- **services/**: AI logic isolated from components — agents are pure functions, groq-client handles API communication
- **store/**: Single Zustand store for pipeline orchestration — the "brain" that coordinates everything
- **data/**: Static content (sample emails) separated from logic

## Architectural Patterns

### Pattern 1: Zustand Store as Pipeline Orchestrator

**What:** A single Zustand store manages the entire pipeline lifecycle — agent statuses, outputs, timing, and the sequential execution flow.
**When to use:** When multiple UI components need to react to shared async state changes.
**Trade-offs:** Simple and lightweight vs. no built-in devtools like Redux. For this scope, simplicity wins.

### Pattern 2: Agents as Pure Functions

**What:** Each agent is an async function that takes input and returns typed JSON. System prompts are co-located with the function.
**When to use:** When AI calls are stateless and don't need class instances.
**Trade-offs:** Simple to test and reason about. No premature abstraction of a `createAgent` factory.

### Pattern 3: Canvas Isolation

**What:** The Three.js R3F Canvas runs its own render loop, completely separate from React DOM. No state sharing.
**When to use:** When 3D is decorative, not data-driven.
**Trade-offs:** Cannot animate Three.js objects based on pipeline state (acceptable — it's a background). Prevents catastrophic re-renders.

## Data Flow

### Pipeline Flow

```
[User clicks "Run Pipeline"]
    ↓
[Zustand: runPipeline(emailContent)]
    ↓
[Agent 1: emailParser(email)] → set status/output → 500ms delay
    ↓
[Agent 2: productSpecialist(parsed)] → set status/output → 500ms delay
    ↓
[Agent 3: complexityEstimator(parsed + specialist)] → set status/output → 500ms delay
    ↓
[Agent 4: responseDrafter(all previous)] → set status/output
    ↓
[Zustand: pipeline complete, timing calculated]
    ↓
[UI: ResultsPanel slides in, stats display]
```

### State Management

```
[Zustand Pipeline Store]
    ↓ (subscribe via selectors)
[AgentCard] ← reads: agents[id].status, agents[id].output
[PipelinePanel] ← reads: pipelineStatus, completedCount
[ConnectionLine] ← reads: completedCount (fills progressively)
[ResultsPanel] ← reads: allOutputs, timing, pipelineStatus
[InputPanel] ← reads: isRunning (disables button)
```

### Key Data Flows

1. **Email → Agents:** User input flows through store action → sequential agent calls → each output feeds into next agent
2. **Status → UI:** Store status updates trigger component re-renders via Zustand selectors (no prop drilling)
3. **Three.js:** Completely independent — own animation loop, no data from store

## Anti-Patterns

### Anti-Pattern 1: Prop Drilling Pipeline State

**What people do:** Pass pipeline status through 4+ levels of component props
**Why it's wrong:** Makes components coupled and hard to maintain
**Do this instead:** Use Zustand selectors — each component subscribes to exactly the state it needs

### Anti-Pattern 2: useState for Three.js Animations

**What people do:** Use React useState for particle positions, triggering 60fps re-renders
**Why it's wrong:** Causes the entire React tree to reconcile on every frame — catastrophic performance
**Do this instead:** Use useRef + useFrame inside R3F components. Never setState in animation loops.

### Anti-Pattern 3: Agent Logic in Components

**What people do:** Put API calls and prompt construction directly in React components
**Why it's wrong:** Mixes presentation with business logic, makes testing impossible
**Do this instead:** Keep agent functions in services/ — components only call store actions

### Anti-Pattern 4: Shared State Between R3F and DOM

**What people do:** Try to animate Three.js particles based on pipeline state via shared Zustand store
**Why it's wrong:** Bridges two render systems, creates performance coupling
**Do this instead:** Keep the canvas purely decorative. If visual feedback is needed, use CSS on the canvas wrapper.

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Groq API | Client-side fetch via groq-sdk | `dangerouslyAllowBrowser: true`, retry on 429/500, validate JSON response |
| Google Fonts | `<link>` in index.html | JetBrains Mono + Outfit, preconnect for performance |
| Vercel | Static deploy | Environment variable VITE_GROQ_API_KEY set in Vercel dashboard |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Components ↔ Store | Zustand selectors + actions | Components never call agents directly |
| Store ↔ Agents | Async function calls | Store's runPipeline orchestrates sequence |
| Agents ↔ Groq Client | Function calls with retry | Single client instance shared by all agents |
| R3F Canvas ↔ DOM | None (isolated) | Canvas is fixed position behind DOM, pointer-events: none |

## Sources

- Zustand official documentation (zustand.docs.pmnd.rs)
- react-three-fiber documentation (r3f.docs.pmnd.rs)
- Groq SDK GitHub repository
- Framer Motion documentation

---
*Architecture research for: AI Orchestration Demo*
*Researched: 2026-04-15*
