let _groq: any = null;
let _GroqModule: any = null;

async function getGroq() {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('Set VITE_GROQ_API_KEY in .env to use the pipeline.');
  }
  if (!_groq) {
    if (!_GroqModule) {
      _GroqModule = await import('groq-sdk');
    }
    const Groq = _GroqModule.default;
    _groq = new Groq({
      apiKey,
      dangerouslyAllowBrowser: true,
      maxRetries: 0,
    });
  }
  return _groq;
}

export async function callGroq(
  systemPrompt: string,
  userContent: string,
  maxRetries = 3
): Promise<string> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const groq = await getGroq();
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

      JSON.parse(content);
      return content;
    } catch (err) {
      lastError = err as Error;

      // Don't retry rate limits — bubble up for cooldown UI
      if (err != null && typeof err === 'object' && 'status' in err && (err as any).status === 429) {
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
