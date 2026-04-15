import { callGroq } from '../groq-client';
import type {
  ParsedEmail,
  ProductRecommendation,
  ComplexityEstimate,
  DraftResponse,
} from './types';

const SYSTEM_PROMPT = `You are a professional email writer for NSP Cases, a professional flight case manufacturer. You draft reply emails to customer enquiries incorporating analysis from the technical team.

Based on the parsed email, product recommendations, and complexity assessment provided, draft a professional reply email.

Return JSON with this exact schema:
{
  "email_subject": "string - professional reply subject line, e.g., 'Re: Flight Case Enquiry - CDJ-3000 & DJM-V10'",
  "email_body": "string - the full email body with greeting, main content, and sign-off. Use newlines for formatting.",
  "key_points": ["string - the main points addressed in the reply"],
  "tone": "string - the tone used, e.g., 'professional', 'consultative', 'friendly-professional'",
  "follow_up_actions": ["string - suggested next steps, e.g., 'Schedule site visit for measurements', 'Send CAD drawings for approval'"]
}

Rules:
- Address the sender by name if known
- Reference specific products and recommended specifications naturally
- Include estimated build time and cost tier without exact pricing
- Mention NSP Cases' expertise and quality (Penn Elcom hardware, custom foam, etc.)
- Keep the tone professional but approachable
- Include 2-3 follow-up actions
- Sign off as "The NSP Cases Team"
- Always return valid JSON matching the schema exactly`;

export async function draftResponse(
  parsedEmail: ParsedEmail,
  recommendations: ProductRecommendation,
  complexity: ComplexityEstimate
): Promise<DraftResponse> {
  const userContent =
    'Email Analysis:\n' +
    JSON.stringify(parsedEmail, null, 0) +
    '\n\nProduct Recommendations:\n' +
    JSON.stringify(recommendations, null, 0) +
    '\n\nComplexity Assessment:\n' +
    JSON.stringify(complexity, null, 0);

  const raw = await callGroq(SYSTEM_PROMPT, userContent);
  const parsed = JSON.parse(raw) as DraftResponse;

  if (!parsed.email_subject || !parsed.email_body) {
    throw new Error('Invalid response drafter response: missing required fields');
  }

  return parsed;
}
