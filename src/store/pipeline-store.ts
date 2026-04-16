import { create } from 'zustand';
import type {
  AgentState,
  PipelineStatus,
  ParsedEmail,
  ProductRecommendation,
  ComplexityEstimate,
} from '../services/agents/types';
import { parseEmail } from '../services/agents/email-parser';
import { recommendProducts } from '../services/agents/product-specialist';
import { estimateComplexity } from '../services/agents/complexity-estimator';
import { draftResponse } from '../services/agents/response-drafter';

const INITIAL_AGENTS: AgentState[] = [
  {
    id: 'parser',
    name: 'Email Parser',
    role: 'Extracts structured data from enquiry emails',
    status: 'waiting',
    output: null,
    error: null,
    startTime: null,
    endTime: null,
  },
  {
    id: 'specialist',
    name: 'Product Specialist',
    role: 'Recommends case specifications and materials',
    status: 'waiting',
    output: null,
    error: null,
    startTime: null,
    endTime: null,
  },
  {
    id: 'estimator',
    name: 'Complexity Estimator',
    role: 'Scores manufacturing complexity and estimates costs',
    status: 'waiting',
    output: null,
    error: null,
    startTime: null,
    endTime: null,
  },
  {
    id: 'drafter',
    name: 'Response Drafter',
    role: 'Generates professional reply email',
    status: 'waiting',
    output: null,
    error: null,
    startTime: null,
    endTime: null,
  },
];

interface PipelineStore {
  inputText: string;
  pipelineStatus: PipelineStatus;
  agents: AgentState[];
  rateLimitReset: number | null;
  setInputText: (text: string) => void;
  runPipeline: () => Promise<void>;
  retryAgent: (index: number) => Promise<void>;
}

function updateAgent(
  agents: AgentState[],
  index: number,
  updates: Partial<AgentState>
): AgentState[] {
  const next = [...agents];
  next[index] = { ...next[index], ...updates };
  return next;
}

export const usePipelineStore = create<PipelineStore>()((set, get) => ({
  inputText: '',
  pipelineStatus: 'idle',
  agents: INITIAL_AGENTS.map(a => ({ ...a })),
  rateLimitReset: null,

  setInputText: (text: string) => set({ inputText: text }),

  runPipeline: async () => {
    // Check for API key
    if (!import.meta.env.VITE_GROQ_API_KEY) {
      const agents = INITIAL_AGENTS.map(a => ({ ...a }));
      agents[0] = {
        ...agents[0],
        status: 'error',
        error: 'Set VITE_GROQ_API_KEY in .env to use the pipeline.',
      };
      set({ pipelineStatus: 'error', agents });
      return;
    }

    // Reset all agents
    set({
      pipelineStatus: 'running',
      rateLimitReset: null,
      agents: INITIAL_AGENTS.map(a => ({ ...a })),
    });

    const agentFns = [
      async () => parseEmail(get().inputText),
      async () => recommendProducts(get().agents[0].output as ParsedEmail),
      async () =>
        estimateComplexity(
          get().agents[0].output as ParsedEmail,
          get().agents[1].output as ProductRecommendation
        ),
      async () =>
        draftResponse(
          get().agents[0].output as ParsedEmail,
          get().agents[1].output as ProductRecommendation,
          get().agents[2].output as ComplexityEstimate
        ),
    ];

    for (let i = 0; i < 4; i++) {
      // Set agent to processing
      set({ agents: updateAgent(get().agents, i, { status: 'processing', startTime: Date.now() }) });

      try {
        const result = await agentFns[i]();
        set({
          agents: updateAgent(get().agents, i, {
            status: 'complete',
            output: result,
            endTime: Date.now(),
          }),
        });

        // 500ms delay between agents for watchability (not after last agent)
        if (i < 3) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      } catch (err) {
        const error = err as Error;

        if (err != null && typeof err === 'object' && 'status' in err && (err as Record<string, unknown>).status === 429) {
          const retryAfter = parseInt(
            (String((err as Record<string, any>).headers?.['retry-after'] ?? '60')),
            10
          );
          set({
            rateLimitReset: Date.now() + retryAfter * 1000,
            agents: updateAgent(get().agents, i, {
              status: 'error',
              error: 'Rate limited',
              endTime: Date.now(),
            }),
            pipelineStatus: 'error',
          });
          return;
        }

        set({
          agents: updateAgent(get().agents, i, {
            status: 'error',
            error: error.message,
            endTime: Date.now(),
          }),
          pipelineStatus: 'error',
        });
        return;
      }
    }

    set({ pipelineStatus: 'complete' });
  },

  retryAgent: async (index: number) => {
    const { agents } = get();
    if (agents[index].status !== 'error') return;

    set({
      agents: updateAgent(agents, index, {
        status: 'processing',
        error: null,
        startTime: Date.now(),
        endTime: null,
      }),
      pipelineStatus: 'running',
    });

    const retryFns = [
      async () => parseEmail(get().inputText),
      async () => recommendProducts(get().agents[0].output as ParsedEmail),
      async () =>
        estimateComplexity(
          get().agents[0].output as ParsedEmail,
          get().agents[1].output as ProductRecommendation
        ),
      async () =>
        draftResponse(
          get().agents[0].output as ParsedEmail,
          get().agents[1].output as ProductRecommendation,
          get().agents[2].output as ComplexityEstimate
        ),
    ];

    try {
      const result = await retryFns[index]();
      const updatedAgents = updateAgent(get().agents, index, {
        status: 'complete',
        output: result,
        endTime: Date.now(),
      });
      const allComplete = updatedAgents.every(a => a.status === 'complete');
      set({
        agents: updatedAgents,
        pipelineStatus: allComplete ? 'complete' : 'running',
      });
    } catch (err) {
      const error = err as Error;

      if (err != null && typeof err === 'object' && 'status' in err && (err as Record<string, unknown>).status === 429) {
        const retryAfter = parseInt(
          (String((err as Record<string, any>).headers?.['retry-after'] ?? '60')),
          10
        );
        set({
          rateLimitReset: Date.now() + retryAfter * 1000,
          agents: updateAgent(get().agents, index, {
            status: 'error',
            error: 'Rate limited',
            endTime: Date.now(),
          }),
          pipelineStatus: 'error',
        });
        return;
      }

      set({
        agents: updateAgent(get().agents, index, {
          status: 'error',
          error: error.message,
          endTime: Date.now(),
        }),
        pipelineStatus: 'error',
      });
    }
  },
}));
