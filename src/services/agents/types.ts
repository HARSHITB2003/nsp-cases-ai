export type AgentId = 'parser' | 'specialist' | 'estimator' | 'drafter';
export type AgentStatus = 'waiting' | 'processing' | 'complete' | 'error';
export type PipelineStatus = 'idle' | 'running' | 'complete' | 'error';

export interface AgentState {
  id: AgentId;
  name: string;
  role: string;
  status: AgentStatus;
  output: unknown | null;
  error: string | null;
  startTime: number | null;
  endTime: number | null;
}

export interface ParsedEmail {
  sender: string;
  subject: string;
  products: Array<{ name: string; quantity: number; details?: string }>;
  urgency: 'low' | 'medium' | 'high';
  special_requests: string[];
  summary: string;
}

export interface ProductRecommendation {
  recommendations: Array<{
    product_name: string;
    case_type: string;
    material: string;
    ip_rating?: string;
    foam_type: string;
    hardware: string;
    estimated_dimensions?: string;
  }>;
  notes: string;
}

export interface ComplexityEstimate {
  complexity_score: number;
  confidence_score: number;
  build_time_days: number;
  cost_tier: 'budget' | 'standard' | 'premium' | 'custom';
  factors: string[];
  summary: string;
}

export interface DraftResponse {
  email_subject: string;
  email_body: string;
  key_points: string[];
  tone: string;
  follow_up_actions: string[];
}
