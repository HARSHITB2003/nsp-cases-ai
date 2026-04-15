import { callGroq } from '../groq-client';
import type { ParsedEmail, ProductRecommendation, ComplexityEstimate } from './types';

const SYSTEM_PROMPT = `You are a manufacturing complexity analyst for NSP Cases, a professional flight case manufacturer. You assess how complex and costly a case build will be based on the requirements and recommended specifications.

Based on the parsed email and product recommendations provided, estimate the manufacturing complexity.

Return JSON with this exact schema:
{
  "complexity_score": "number - 1 to 10, where 1 is a standard off-the-shelf case and 10 is highly custom multi-piece build",
  "confidence_score": "number - 0 to 100, how confident you are in this estimate based on available information",
  "build_time_days": "number - estimated manufacturing time in working days",
  "cost_tier": "'budget' | 'standard' | 'premium' | 'custom' - pricing category",
  "factors": ["string - key factors driving complexity, e.g., 'custom CNC foam cutting', 'IP67 sealing', 'multiple units'"],
  "summary": "string - 1-2 sentence summary of the complexity assessment"
}

Rules:
- Standard rack cases with pick-and-pluck foam: complexity 1-3, budget/standard tier
- Custom foam cuts for specific equipment: complexity 4-6, standard/premium tier
- IP-rated, multi-piece, or unusual dimensions: complexity 7-9, premium/custom tier
- Lower confidence when equipment details are vague or dimensions are unknown
- Build time: simple cases 2-3 days, standard custom 5-7 days, complex custom 10-15 days
- Always return valid JSON matching the schema exactly`;

export async function estimateComplexity(
  parsedEmail: ParsedEmail,
  recommendations: ProductRecommendation
): Promise<ComplexityEstimate> {
  const userContent =
    'Email Analysis:\n' +
    JSON.stringify(parsedEmail, null, 0) +
    '\n\nProduct Recommendations:\n' +
    JSON.stringify(recommendations, null, 0);

  const raw = await callGroq(SYSTEM_PROMPT, userContent);
  const parsed = JSON.parse(raw) as ComplexityEstimate;

  if (typeof parsed.complexity_score !== 'number' || typeof parsed.confidence_score !== 'number') {
    throw new Error('Invalid complexity estimator response: missing required fields');
  }

  return parsed;
}
