import { callGroq } from '../groq-client';
import type { ParsedEmail } from './types';

const SYSTEM_PROMPT = `You are an email parsing specialist for NSP Cases, a professional flight case manufacturer. Your job is to extract structured data from customer enquiry emails.

Analyze the email and extract all relevant information into the following JSON schema. Be thorough — identify every product mentioned, assess urgency from tone and deadlines, and capture any special requirements.

Return JSON with this exact schema:
{
  "sender": "string - the sender's name or email if identifiable, otherwise 'Unknown'",
  "subject": "string - a concise subject line summarizing the enquiry",
  "products": [
    {
      "name": "string - product/equipment name",
      "quantity": "number - quantity requested, default 1",
      "details": "string - any additional details about this item (optional)"
    }
  ],
  "urgency": "'low' | 'medium' | 'high' - based on tone, deadlines, and language used",
  "special_requests": ["string - any special requirements, constraints, or preferences mentioned"],
  "summary": "string - a 1-2 sentence summary of what the customer needs"
}

Rules:
- If no products are explicitly named, infer from context (e.g., "cases for my gear" → generic equipment cases)
- Default urgency to "medium" unless there are clear indicators of high (ASAP, urgent, deadline) or low (no rush, whenever)
- Always return valid JSON matching the schema exactly`;

export async function parseEmail(emailText: string): Promise<ParsedEmail> {
  const raw = await callGroq(SYSTEM_PROMPT, emailText);
  const parsed = JSON.parse(raw) as ParsedEmail;

  if (!parsed.sender || !parsed.products) {
    throw new Error('Invalid email parser response: missing required fields');
  }

  return parsed;
}
