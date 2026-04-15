# Phase 2: AI Pipeline - Context

**Gathered:** 2026-04-15
**Status:** Ready for planning

<domain>
## Phase Boundary

Wire up the Groq-powered 4-agent sequential AI pipeline (Email Parser → Product Specialist → Complexity Estimator → Response Drafter), add sample email tabs to the input panel, display basic agent status/output cards in the pipeline panel, and handle errors/rate limits. No fancy animations or Framer Motion — that's Phase 3. No final report panel — that's Phase 4.

</domain>

<decisions>
## Implementation Decisions

### Sample Email Tabs
- 4 sample emails presented as pill-style tabs above the textarea (DJ, Medical, Film, Vague)
- Selecting a tab replaces textarea content with that sample email (user can still edit after)
- Default state: empty textarea with placeholder (preserves custom input capability from PIPE-01)
- Tab styling: pill buttons matching dark theme — active tab gets cyan accent border/bg

### Pipeline State Management
- Zustand store for all pipeline state (no prop drilling, no context boilerplate)
- Single store with: agents array (status, output, error, timing per agent), pipeline status (idle/running/complete/error), input text
- Pipeline orchestration logic lives in the store as a `runPipeline` async function
- Sequential chaining: await each agent in sequence, pass accumulated outputs from all previous agents as context (PIPE-08)
- Each agent's output stored immediately on completion (not batched at end)

### Agent Cards & Pipeline Panel
- Vertical stack of 4 agent cards in the right panel, replacing the placeholder div
- Each card shows: agent name (font-mono), role description, status indicator (waiting/processing/complete/error as text)
- Each agent has a distinct accent color: Cyan (#00e5ff) for Parser, Purple (#a855f7) for Specialist, Amber (#ff9f1c) for Estimator, Green (#00ff88) for Drafter
- Completed cards show collapsible JSON output block (basic expand/collapse, no animation yet)
- Simple vertical connection indicators between cards (static lines — animated fill is Phase 3)
- Cards use the established glassmorphism pattern from Phase 1 (bg-dark-surface/80 backdrop-blur-xl border)

### Groq API Integration
- Client-side Groq SDK or direct fetch to Groq REST API
- Model: Llama 3.3 70B with JSON mode (`response_format: { type: "json_object" }`)
- API key from `import.meta.env.VITE_GROQ_API_KEY` — never hardcoded
- Each agent has a domain-specific system prompt with strict JSON output schema
- JSON response validation: check required fields exist after parsing, throw typed error if missing

### Agent System Prompts
- Agent 1 (Email Parser): Extract sender, subject, product requirements, quantities, urgency, special requests → structured JSON
- Agent 2 (Product Specialist): Analyze parsed data, recommend case types, materials, IP ratings, foam types, Penn Elcom hardware → structured JSON
- Agent 3 (Complexity Estimator): Score manufacturing complexity (1-10), estimate build time, cost tier, confidence score (0-100) → structured JSON
- Agent 4 (Response Drafter): Generate professional reply email incorporating all previous agents' analysis → structured JSON with email body

### Error & Rate Limit Handling
- Agent failure: red border on card with error message text and a "Retry" button
- Retry: retry ONLY the failed agent (preserve prior agents' outputs), max 3 attempts with exponential backoff (AI-04)
- Rate limit (429): cooldown banner above pipeline panel with countdown timer showing when to retry (AI-06)
- Retry scope: failed agent only — no need to re-run successful upstream agents
- "Run Pipeline" button shows loading state (disabled + "Processing..." text) while pipeline is active

### Claude's Discretion
- Exact Groq SDK vs direct fetch approach (whichever is simpler for client-side)
- System prompt wording and exact JSON schemas for each agent
- Zustand store file organization (single file vs split)
- Sample email content (realistic flight case enquiries for each scenario)
- Exact exponential backoff timing (e.g., 1s, 2s, 4s)
- Whether to show elapsed time per agent during processing or only after completion

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### Project Context
- `.planning/PROJECT.md` — Full project context, constraints, agent pipeline description, key decisions
- `.planning/REQUIREMENTS.md` — Phase 2 requirements: PIPE-02..08, AI-01..06
- `.planning/ROADMAP.md` — Phase 2 goal, success criteria, plan structure

### Phase 1 Foundation
- `.planning/phases/01-foundation-shell/01-CONTEXT.md` — Theme tokens, layout decisions, glassmorphism pattern, typography rules
- `.planning/phases/01-foundation-shell/01-01-SUMMARY.md` — What was built in the scaffold
- `.planning/phases/01-foundation-shell/01-02-SUMMARY.md` — Three.js particle background implementation

### Research
- `.planning/research/STACK.md` — Library versions, Groq SDK details
- `.planning/research/ARCHITECTURE.md` — Component structure, folder layout
- `.planning/research/PITFALLS.md` — API key exposure patterns, rate limiting concerns

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `src/components/input/InputPanel.tsx`: Has textarea with controlled state — needs sample email tabs added above it and connection to Zustand store
- `src/App.tsx`: Right panel placeholder div at line 13 — replace with PipelinePanel component
- `tailwind.config.js`: Theme tokens already defined (dark-bg, dark-surface, accent-cyan/green/purple/amber, text-primary/secondary)

### Established Patterns
- Named exports for all components
- Glassmorphism card: `bg-dark-surface/80 backdrop-blur-xl rounded-2xl border border-white/[0.06] p-6`
- Font usage: `font-mono` for headings/labels, `font-sans` for body text
- Responsive: `lg:` prefix for desktop-only styles (breakpoint at 1024px)

### Integration Points
- `InputPanel.tsx` emailText state needs to move to or sync with Zustand store
- "Run Pipeline" button onClick needs to trigger `runPipeline()` from store
- Right panel placeholder in `App.tsx` replaced with `<PipelinePanel />` component
- New components needed: `PipelinePanel`, `AgentCard`, sample email tabs section
- New files: Zustand store, Groq client/agent functions, sample email data

</code_context>

<specifics>
## Specific Ideas

- The 4 sample emails should feel like real customer enquiries a flight case manufacturer would receive
- DJ email: "I need cases for 2x CDJ-3000 and a DJM-V10 mixer for touring"
- Medical email: "We need IP67-rated cases for sensitive medical equipment transport"
- Film email: "Camera department needs custom foam inserts for RED V-RAPTOR kit"
- Vague email: "Hi, I need some cases. Can you help?" (tests how agents handle ambiguity)
- Agent cards should feel like a "mission control" dashboard — each agent is a specialist doing its job
- The pipeline should feel sequential and deliberate — not instant (500ms delay is Phase 3, but the sequential nature should be visible)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-ai-pipeline*
*Context gathered: 2026-04-15*
