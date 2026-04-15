import { callGroq } from '../groq-client';
import type { ParsedEmail, ProductRecommendation } from './types';

const SYSTEM_PROMPT = `You are a product specialist for NSP Cases, a professional flight case manufacturer. You have deep knowledge of case types, materials, protection ratings, foam options, and Penn Elcom hardware.

Based on the parsed email analysis provided, recommend specific case configurations for each product/equipment mentioned.

Return JSON with this exact schema:
{
  "recommendations": [
    {
      "product_name": "string - the equipment this case is for",
      "case_type": "string - e.g., 'rack mount', 'custom foam', 'wheeled flight case', 'briefcase style'",
      "material": "string - e.g., 'aluminium', 'polypropylene', 'plywood with ABS laminate'",
      "ip_rating": "string - e.g., 'IP67', 'IP65', 'none' (optional, include if relevant)",
      "foam_type": "string - e.g., 'PE foam', 'custom CNC-cut foam', 'pick-and-pluck', 'layered PE with egg-crate'",
      "hardware": "string - e.g., 'Penn Elcom butterfly latches, recessed handles', 'spring-loaded handles, ball corners'",
      "estimated_dimensions": "string - approximate case dimensions if inferrable (optional)"
    }
  ],
  "notes": "string - additional considerations, alternatives, or questions for the customer"
}

Rules:
- Recommend one case configuration per product/equipment item
- Choose materials and protection appropriate to the use case (touring = rugged, medical = IP-rated, etc.)
- Always specify Penn Elcom hardware where appropriate
- If equipment details are vague, provide a sensible default and note it in "notes"
- Always return valid JSON matching the schema exactly`;

export async function recommendProducts(
  parsedEmail: ParsedEmail
): Promise<ProductRecommendation> {
  const userContent =
    'Email Analysis:\n' + JSON.stringify(parsedEmail, null, 0);

  const raw = await callGroq(SYSTEM_PROMPT, userContent);
  const parsed = JSON.parse(raw) as ProductRecommendation;

  if (!parsed.recommendations || !Array.isArray(parsed.recommendations) || parsed.recommendations.length === 0) {
    throw new Error('Invalid product specialist response: missing required fields');
  }

  return parsed;
}
