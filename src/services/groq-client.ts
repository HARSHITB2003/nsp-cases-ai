import Groq from 'groq-sdk';

export const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true,
  maxRetries: 0,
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

      // Don't retry rate limits — bubble up for cooldown UI
      if (err instanceof Groq.APIError && err.status === 429) {
        throw err;
      }

      // Exponential backoff for retryable errors
      if (attempt < maxRetries - 1) {
        await new Promise(r => setTimeout(r, Math.pow(2, attempt) * 1000));
      }
    }
  }

  throw lastError;
}
