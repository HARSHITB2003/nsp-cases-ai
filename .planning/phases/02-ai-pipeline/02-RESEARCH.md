# Phase 2: AI Pipeline - Research

**Researched:** 2026-04-15
**Domain:** Groq LLM integration, sequential agent orchestration, Zustand state management
**Confidence:** HIGH

## Summary

Phase 2 wires up the core AI pipeline: 4 sequential agents (Email Parser, Product Specialist, Complexity Estimator, Response Drafter) calling the Groq API with Llama 3.3 70B in JSON mode, orchestrated through a Zustand store. The client-side Groq SDK (`groq-sdk@1.1.2`) supports browser usage with `dangerouslyAllowBrowser: true` and provides built-in retry for 429/500 errors (2 retries by default). The free tier allows 30 RPM and 12K TPM for this model, meaning a single pipeline run (~4 API calls) fits comfortably within rate limits, but rapid back-to-back runs will hit the 30 RPM cap.

The UI work includes sample email pill tabs above the textarea, a vertical stack of 4 agent cards with collapsible JSON output, and error/rate-limit handling. No animations (Phase 3) or final report panel (Phase 4). Zustand 5 (`zustand@5.0.12`) provides a clean async action pattern for the pipeline orchestrator.

**Primary recommendation:** Use `groq-sdk` (not raw fetch) for typed responses and built-in error classes. Keep agent functions as pure async functions in `src/services/agents/`. Zustand store owns all orchestration logic via a single `runPipeline` async action.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- 4 sample emails as pill-style tabs above textarea (DJ, Medical, Film, Vague)
- Selecting a tab replaces textarea content (user can still edit after)
- Zustand store for all pipeline state (agents array, pipeline status, input text)
- Pipeline orchestration logic lives in the store as a `runPipeline` async function
- Sequential chaining: await each agent, pass accumulated outputs as context (PIPE-08)
- Each agent's output stored immediately on completion
- Vertical stack of 4 agent cards in right panel, replacing placeholder div
- Each card: agent name (font-mono), role description, status indicator (text-based: waiting/processing/complete/error)
- Agent accent colors: Cyan (#00e5ff) Parser, Purple (#a855f7) Specialist, Amber (#ff9f1c) Estimator, Green (#00ff88) Drafter
- Completed cards show collapsible JSON output block (basic expand/collapse, no animation)
- Simple vertical connection indicators between cards (static lines)
- Cards use glassmorphism pattern (bg-dark-surface/80 backdrop-blur-xl border)
- Client-side Groq SDK with `dangerouslyAllowBrowser: true`
- Model: Llama 3.3 70B (`llama-3.3-70b-versatile`) with JSON mode
- API key from `import.meta.env.VITE_GROQ_API_KEY`
- Each agent has domain-specific system prompt with strict JSON output schema
- JSON response validation: check required fields exist after parsing
- Agent failure: red border on card with error message + "Retry" button
- Retry ONLY the failed agent, max 3 attempts with exponential backoff
- Rate limit (429): cooldown banner above pipeline panel with countdown timer
- "Run Pipeline" button shows loading state (disabled + "Processing..." text)

### Claude's Discretion
- Exact Groq SDK vs direct fetch approach (recommendation: use groq-sdk for typed errors and built-in retry)
- System prompt wording and exact JSON schemas for each agent
- Zustand store file organization (single file vs split)
- Sample email content (realistic flight case enquiries)
- Exact exponential backoff timing (recommendation: 1s, 2s, 4s)
- Whether to show elapsed time per agent during processing or only after completion

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PIPE-02 | Select from 4 sample enquiry emails via tabs | Sample email data module + SampleTabs component |
| PIPE-03 | Click "Run Pipeline" to start 4-agent processing | Zustand runPipeline action + button integration |
| PIPE-04 | Agent 1 (Email Parser) extracts structured data into JSON | Agent function with system prompt + Groq JSON mode |
| PIPE-05 | Agent 2 (Product Specialist) recommends case specs | Agent function receiving Agent 1 output |
| PIPE-06 | Agent 3 (Complexity Estimator) scores complexity | Agent function receiving Agents 1+2 outputs |
| PIPE-07 | Agent 4 (Response Drafter) generates reply email | Agent function receiving all previous outputs |
| PIPE-08 | Each agent receives all previous agents' outputs as context | Sequential chaining in runPipeline with accumulated context |
| AI-01 | Groq API with Llama 3.3 70B + JSON response mode | groq-sdk with response_format: { type: "json_object" } |
| AI-02 | Domain-specific system prompts with strict JSON schemas | Co-located prompts with agent functions |
| AI-03 | API key from VITE_GROQ_API_KEY env var | import.meta.env.VITE_GROQ_API_KEY, never hardcoded |
| AI-04 | Retry logic max 3 attempts with exponential backoff | Custom retry wrapper (SDK default is only 2) |
| AI-05 | JSON response validation (check required fields) | Validation function per agent schema |
| AI-06 | Graceful 429 rate limit handling with cooldown message | Detect APIError with status 429, show countdown banner |
</phase_requirements>

## Standard Stack

### Core (New for Phase 2)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| groq-sdk | 1.1.2 | Groq API client | Official TypeScript SDK. Typed responses (`Groq.Chat.ChatCompletion`), typed errors (`Groq.APIError`), built-in retry for 429/500. Supports browser with `dangerouslyAllowBrowser: true`. |
| zustand | 5.0.12 | State management | Lightweight (1.2KB), no boilerplate, async actions built-in, selector-based re-renders. Industry standard for React SPAs that need shared state without Redux overhead. |

### Already Installed (from Phase 1)
| Library | Version | Purpose |
|---------|---------|---------|
| react | ^19.1.0 | UI framework |
| vite | ^6.3.5 | Build tool |
| tailwindcss | ^3.4.19 | Styling |
| lucide-react | ^1.8.0 | Icons |
| clsx | ^2.1.1 | Conditional classnames |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| groq-sdk | Direct fetch() | Fetch is zero-dependency but loses typed errors, built-in retry, and TypeScript types. SDK is ~50KB, worth it. |
| zustand | React Context + useReducer | Context causes full-tree re-renders on any state change. Zustand selectors prevent this. |
| zustand | Redux Toolkit | Massive overkill for 1 store. RTK adds ~30KB and boilerplate for no benefit at this scale. |

**Installation:**
```bash
npm install groq-sdk zustand
```

## Architecture Patterns

### New Files for Phase 2
```
src/
├── components/
│   ├── input/
│   │   ├── InputPanel.tsx      # MODIFY: add sample tabs, connect to store
│   │   └── SampleTabs.tsx      # NEW: pill-style tab selector
│   └── pipeline/
│       ├── PipelinePanel.tsx    # NEW: vertical stack of agent cards
│       └── AgentCard.tsx        # NEW: individual agent status + output
├── services/
│   ├── groq-client.ts          # NEW: Groq SDK initialization + retry wrapper
│   └── agents/
│       ├── types.ts            # NEW: shared agent types, JSON schemas
│       ├── email-parser.ts     # NEW: Agent 1
│       ├── product-specialist.ts # NEW: Agent 2
│       ├── complexity-estimator.ts # NEW: Agent 3
│       └── response-drafter.ts # NEW: Agent 4
├── store/
│   └── pipeline-store.ts      # NEW: Zustand store with runPipeline
├── data/
│   └── sample-emails.ts       # NEW: 4 sample email objects
└── App.tsx                     # MODIFY: replace placeholder with PipelinePanel
```

### Pattern 1: Groq Client with Custom Retry
**What:** Single Groq client instance with a `callAgent` wrapper that adds retry logic beyond the SDK's built-in 2 retries.
**When to use:** Every agent call goes through this wrapper.
**Example:**
```typescript
// src/services/groq-client.ts
import Groq from 'groq-sdk';

export const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
});

export async function callGroq(
  systemPrompt: string,
  userContent: string,
  maxRetries = 3
): Promise<string> {
  let lastError: Error | null = null;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const completion = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userContent },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.3,
      });
      const content = completion.choices[0]?.message?.content;
      if (!content) throw new Error('Empty response from Groq');
      // Validate it parses as JSON
      JSON.parse(content);
      return content;
    } catch (err) {
      lastError = err as Error;
      if (err instanceof Groq.APIError && err.status === 429) {
        throw err; // Don't retry rate limits — bubble up for cooldown UI
      }
      if (attempt < maxRetries - 1) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
  }
  throw lastError;
}
```
Source: [Groq TypeScript SDK](https://github.com/groq/groq-typescript), [Groq Structured Outputs docs](https://console.groq.com/docs/structured-outputs)

### Pattern 2: Agent as Pure Async Function
**What:** Each agent is a standalone async function that takes typed input and returns typed JSON output. System prompt is co-located.
**When to use:** For all 4 agents.
**Example:**
```typescript
// src/services/agents/email-parser.ts
import { callGroq } from '../groq-client';
import type { ParsedEmail } from './types';

const SYSTEM_PROMPT = `You are an email parsing specialist for NSP Cases...
Return JSON with this exact schema:
{
  "sender": string,
  "subject": string,
  "products": [{ "name": string, "quantity": number }],
  "urgency": "low" | "medium" | "high",
  "special_requests": string[]
}`;

export async function parseEmail(emailText: string): Promise<ParsedEmail> {
  const raw = await callGroq(SYSTEM_PROMPT, emailText);
  const parsed = JSON.parse(raw) as ParsedEmail;
  // Validate required fields
  if (!parsed.sender || !parsed.products) {
    throw new Error('Invalid email parser response: missing required fields');
  }
  return parsed;
}
```

### Pattern 3: Zustand Store as Pipeline Orchestrator
**What:** Single store manages all pipeline state and the sequential execution flow.
**When to use:** This is the only store in the app.
**Example:**
```typescript
// src/store/pipeline-store.ts
import { create } from 'zustand';
import type { AgentState, PipelineStatus } from '../services/agents/types';
import { parseEmail } from '../services/agents/email-parser';
// ... other agent imports

interface PipelineStore {
  inputText: string;
  pipelineStatus: PipelineStatus;
  agents: AgentState[];
  rateLimitReset: number | null;
  setInputText: (text: string) => void;
  runPipeline: () => Promise<void>;
  retryAgent: (index: number) => Promise<void>;
}

export const usePipelineStore = create<PipelineStore>()((set, get) => ({
  inputText: '',
  pipelineStatus: 'idle',
  agents: [
    { id: 'parser', name: 'Email Parser', status: 'waiting', output: null, error: null },
    { id: 'specialist', name: 'Product Specialist', status: 'waiting', output: null, error: null },
    { id: 'estimator', name: 'Complexity Estimator', status: 'waiting', output: null, error: null },
    { id: 'drafter', name: 'Response Drafter', status: 'waiting', output: null, error: null },
  ],
  rateLimitReset: null,
  setInputText: (text) => set({ inputText: text }),
  runPipeline: async () => {
    // Reset all agents, set pipeline running
    // Sequential: await each agent, update status, accumulate outputs
    // On 429: set rateLimitReset timestamp, show cooldown
  },
  retryAgent: async (index) => {
    // Retry only the failed agent using preserved prior outputs
  },
}));
```
Source: [Zustand TypeScript Guide](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript)

### Anti-Patterns to Avoid
- **Agent logic in components:** Never put API calls or prompt construction in React components. Components call store actions only.
- **Prop drilling pipeline state:** Use Zustand selectors (`usePipelineStore(s => s.agents[0])`) not prop chains.
- **Retrying rate limits:** Do NOT retry on 429. Bubble up immediately and show cooldown timer. Retrying just makes it worse.
- **Sharing Groq client state:** The Groq client instance is stateless -- create it once at module level, not per-call.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| API error classification | Custom HTTP error parser | `Groq.APIError` class with `.status` | SDK provides typed error hierarchy with status codes |
| Retry with backoff | Custom promise retry util | Custom wrapper BUT use SDK's `Groq.APIError` for error type detection | SDK identifies retryable vs non-retryable errors |
| State management | React Context + useReducer | Zustand `create()` | Selector-based renders, async actions, zero boilerplate |
| JSON parsing + validation | Inline try/catch everywhere | Per-agent validate function | Centralizes schema validation, consistent error messages |
| Conditional CSS classes | String concatenation | `clsx()` (already installed) | Handles falsy values, arrays, objects cleanly |

## Common Pitfalls

### Pitfall 1: Groq JSON Mode Returns Invalid JSON (~5-10% failure rate)
**What goes wrong:** LLM outputs malformed JSON, empty strings, or JSON missing required fields even with `response_format: { type: "json_object" }`.
**Why it happens:** JSON mode guarantees syntactically valid JSON but NOT schema adherence. The LLM may omit fields or use wrong types.
**How to avoid:** Always `JSON.parse()` in try/catch, then validate required fields exist. Retry on parse failure (up to 3 times). Use low temperature (0.3) to reduce hallucination.
**Warning signs:** Pipeline works 90% of the time, fails randomly on specific emails.

### Pitfall 2: Rate Limit (429) After Rapid Pipeline Runs
**What goes wrong:** Free tier is 30 RPM / 12K TPM for `llama-3.3-70b-versatile`. Running pipeline twice in quick succession = 8 API calls in under a minute, which is fine for RPM but may hit TPM with verbose prompts.
**Why it happens:** Each agent call includes a system prompt (~500 tokens) + user context (growing with each agent). A full pipeline can consume 4,000-8,000 tokens.
**How to avoid:** On 429, extract `retry-after` header if available, otherwise default to 60s cooldown. Show countdown banner. Do NOT retry on 429 -- let the user wait.
**Warning signs:** First run succeeds, second run fails immediately.

### Pitfall 3: SDK Built-in Retry Conflicts with Custom Retry
**What goes wrong:** groq-sdk automatically retries 429 and 500 errors twice. If you add your own 3-retry wrapper, you get up to 6 retries on 500 errors and the SDK may silently retry 429s before you can show the cooldown UI.
**Why it happens:** Default `maxRetries` in groq-sdk is 2.
**How to avoid:** Set `maxRetries: 0` on the Groq client initialization to disable SDK-level retry. Handle ALL retries in your custom wrapper where you control the UX.
**Warning signs:** Rate limit errors take unexpectedly long to surface, or 500 errors retry more times than expected.

### Pitfall 4: Agent Context Grows Too Large
**What goes wrong:** Agent 4 receives the entire output of Agents 1-3 as context. If prompts are verbose, you may exceed the model's effective context window or generate excessively large requests.
**Why it happens:** Sequential chaining accumulates output. Each agent adds ~500-1500 tokens of output.
**How to avoid:** Keep agent JSON schemas concise. The accumulated context for Agent 4 should be under 4,000 tokens total. Use `JSON.stringify(output, null, 0)` (no pretty-printing) when passing to subsequent agents.
**Warning signs:** Agent 4 takes significantly longer or returns lower quality output.

### Pitfall 5: Missing API Key Crashes App on Load
**What goes wrong:** If `VITE_GROQ_API_KEY` is not set, the Groq client initializes with `undefined` and crashes on the first API call with an unhelpful error.
**Why it happens:** Vite doesn't error on missing env vars -- they're just `undefined`.
**How to avoid:** Check for the key at app startup or when "Run Pipeline" is clicked. Show a clear message: "Set VITE_GROQ_API_KEY in .env to use the pipeline."
**Warning signs:** White screen or console error about invalid API key.

## Code Examples

### Groq Client Initialization (Verified Pattern)
```typescript
// Source: https://github.com/groq/groq-typescript
import Groq from 'groq-sdk';

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
  maxRetries: 0, // Disable SDK retry -- we handle it ourselves
});
```

### Groq Chat Completion with JSON Mode
```typescript
// Source: https://console.groq.com/docs/structured-outputs
const completion = await groq.chat.completions.create({
  model: 'llama-3.3-70b-versatile',
  messages: [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ],
  response_format: { type: 'json_object' },
  temperature: 0.3,
});

const rawJson = completion.choices[0]?.message?.content ?? '';
const parsed = JSON.parse(rawJson);
```

### Groq Error Handling
```typescript
// Source: https://github.com/groq/groq-typescript
import Groq from 'groq-sdk';

try {
  const result = await groq.chat.completions.create({ ... });
} catch (err) {
  if (err instanceof Groq.APIError) {
    if (err.status === 429) {
      // Rate limited -- show cooldown UI
      const retryAfter = err.headers?.['retry-after'];
      // retryAfter is seconds until reset
    } else if (err.status >= 500) {
      // Server error -- retry with backoff
    } else {
      // Client error (400, 401, etc.) -- don't retry
    }
  }
}
```

### Zustand Store with Async Action
```typescript
// Source: https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript
import { create } from 'zustand';

interface StoreState {
  data: string | null;
  loading: boolean;
  fetchData: () => Promise<void>;
}

const useStore = create<StoreState>()((set) => ({
  data: null,
  loading: false,
  fetchData: async () => {
    set({ loading: true });
    const result = await someAsyncCall();
    set({ data: result, loading: false });
  },
}));

// Component usage with selector
const data = useStore((s) => s.data);
const fetchData = useStore((s) => s.fetchData);
```

### Zustand Selector for Agent Card
```typescript
// Efficient re-render: only re-renders when this specific agent changes
const agent = usePipelineStore((s) => s.agents[index]);
const pipelineStatus = usePipelineStore((s) => s.pipelineStatus);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Groq JSON mode only | Structured Outputs with `json_schema` | 2025 | Can enforce strict schema with `strict: true` -- BUT only for GPT-OSS models, NOT Llama 3.3. Use `json_object` mode for Llama. |
| groq-sdk maxRetries: 2 (default) | Disable with maxRetries: 0 for custom UX | Always available | Prevents SDK from silently retrying 429s |
| Zustand v4 | Zustand v5 (5.0.12) | 2024 | Same API surface, minor type improvements. `create<T>()((set) => ...)` pattern unchanged. |
| Groq 6K TPM free tier | 12K TPM for llama-3.3-70b-versatile | 2025-2026 | More headroom than previously documented. Still the main bottleneck for rapid runs. |

## Groq Rate Limits (Free Tier, llama-3.3-70b-versatile)

| Limit | Value | Impact |
|-------|-------|--------|
| Requests/Minute | 30 | 4 calls per pipeline run = ~7 full runs per minute max |
| Tokens/Minute | 12,000 | ~2-3 full pipeline runs per minute depending on prompt length |
| Requests/Day | 1,000 | ~250 pipeline runs per day max |
| Tokens/Day | 100,000 | ~25-50 pipeline runs per day depending on prompt verbosity |

Source: [Groq Rate Limits](https://console.groq.com/docs/rate-limits)

## Agent JSON Schema Recommendations

### Agent 1: Email Parser Output
```typescript
interface ParsedEmail {
  sender: string;
  subject: string;
  products: Array<{
    name: string;
    quantity: number;
    details?: string;
  }>;
  urgency: 'low' | 'medium' | 'high';
  special_requests: string[];
  summary: string;
}
```

### Agent 2: Product Specialist Output
```typescript
interface ProductRecommendation {
  recommendations: Array<{
    product_name: string;
    case_type: string;        // e.g., "rack mount", "custom foam", "wheeled"
    material: string;         // e.g., "aluminium", "polypropylene", "plywood"
    ip_rating?: string;       // e.g., "IP67", "IP65"
    foam_type: string;        // e.g., "PE", "custom CNC", "pick-and-pluck"
    hardware: string;         // e.g., "Penn Elcom butterfly latches"
    estimated_dimensions?: string;
  }>;
  notes: string;
}
```

### Agent 3: Complexity Estimator Output
```typescript
interface ComplexityEstimate {
  complexity_score: number;    // 1-10
  confidence_score: number;    // 0-100
  build_time_days: number;
  cost_tier: 'budget' | 'standard' | 'premium' | 'custom';
  factors: string[];           // e.g., ["custom foam CNC", "IP67 sealing", "multiple units"]
  summary: string;
}
```

### Agent 4: Response Drafter Output
```typescript
interface DraftResponse {
  email_subject: string;
  email_body: string;
  key_points: string[];
  tone: string;               // e.g., "professional", "consultative"
  follow_up_actions: string[];
}
```

## Open Questions

1. **Structured Outputs vs JSON Mode for Llama 3.3**
   - What we know: Structured Outputs (`json_schema` with `strict: true`) only works with GPT-OSS models on Groq, NOT Llama 3.3
   - What's unclear: Whether `strict: false` (best-effort schema) works with Llama 3.3
   - Recommendation: Use basic JSON mode (`type: "json_object"`) which works with all models. Enforce schema in code validation.

2. **Retry-After Header Availability**
   - What we know: Groq returns 429 errors with standard HTTP headers
   - What's unclear: Whether `retry-after` header is consistently present in Groq 429 responses
   - Recommendation: Check for the header, default to 60 seconds if absent

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | None detected -- no test framework installed |
| Config file | none -- see Wave 0 |
| Quick run command | N/A |
| Full suite command | N/A |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PIPE-02 | Sample email tab selection populates textarea | manual-only | Manual: click each tab, verify textarea content | N/A |
| PIPE-03 | Run Pipeline starts 4-agent processing | manual-only | Manual: click Run Pipeline with sample email | N/A |
| PIPE-04 | Email Parser returns valid JSON | manual-only | Manual: run pipeline, check Agent 1 output | N/A |
| PIPE-05 | Product Specialist returns valid JSON | manual-only | Manual: run pipeline, check Agent 2 output | N/A |
| PIPE-06 | Complexity Estimator returns valid JSON | manual-only | Manual: run pipeline, check Agent 3 output | N/A |
| PIPE-07 | Response Drafter returns valid JSON | manual-only | Manual: run pipeline, check Agent 4 output | N/A |
| PIPE-08 | Sequential chaining passes accumulated context | manual-only | Manual: verify Agent 4 output references Agent 1-3 data | N/A |
| AI-01 | Groq API uses Llama 3.3 70B + JSON mode | manual-only | Manual: check network tab for model param | N/A |
| AI-02 | Each agent has domain-specific system prompt | code-review | Review agent files in src/services/agents/ | N/A |
| AI-03 | API key from env var, never hardcoded | code-review | Grep for hardcoded keys | N/A |
| AI-04 | Retry 3x with exponential backoff | manual-only | Manual: test with invalid API key or throttled state | N/A |
| AI-05 | JSON validation after parsing | code-review | Review validation logic in agent functions | N/A |
| AI-06 | 429 rate limit shows cooldown message | manual-only | Manual: trigger rate limit by rapid runs | N/A |

**Justification for manual-only:** All pipeline requirements involve live Groq API calls. Unit testing would require mocking the entire Groq SDK, which adds complexity without proportional value for a demo/portfolio project. The recommended verification approach is manual end-to-end testing with each sample email.

### Sampling Rate
- **Per task commit:** Manual: run pipeline with DJ sample email, verify all 4 agents complete
- **Per wave merge:** Manual: run pipeline with all 4 sample emails, verify each produces valid output
- **Phase gate:** All 4 sample emails produce complete pipeline output; rate limit handling verified by rapid re-runs

### Wave 0 Gaps
None required -- manual testing is sufficient for this demo project's scope. No test framework needed for Phase 2.

## Sources

### Primary (HIGH confidence)
- [Groq TypeScript SDK](https://github.com/groq/groq-typescript) - Browser usage, error handling, TypeScript types
- [Groq Structured Outputs](https://console.groq.com/docs/structured-outputs) - JSON mode vs structured outputs, model support
- [Groq Rate Limits](https://console.groq.com/docs/rate-limits) - Free tier limits for llama-3.3-70b-versatile (12K TPM, 30 RPM)
- [Groq Model Deprecation](https://console.groq.com/docs/deprecations) - llama-3.3-70b-versatile NOT deprecated, is recommended replacement
- [Zustand TypeScript Guide](https://zustand.docs.pmnd.rs/learn/guides/beginner-typescript) - Store creation, async actions, selectors

### Secondary (MEDIUM confidence)
- [groq-sdk npm](https://www.npmjs.com/package/groq-sdk) - Version 1.1.2 confirmed
- [zustand npm](https://www.npmjs.com/package/zustand) - Version 5.0.12 confirmed

### Tertiary (LOW confidence)
- JSON mode failure rate (~5-10%) - based on community reports, not official documentation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - versions verified via npm, APIs verified via official docs
- Architecture: HIGH - patterns from existing project research + Zustand/Groq official docs
- Pitfalls: HIGH - rate limits verified with official Groq docs, SDK retry behavior confirmed
- Agent schemas: MEDIUM - domain-specific, will need iteration during implementation

**Research date:** 2026-04-15
**Valid until:** 2026-05-15 (Groq rate limits may change; check before deployment)
