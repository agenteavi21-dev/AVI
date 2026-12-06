/**
 * AI provider calls for AVI. Only free models are used.
 *
 * API keys are NEVER in this file: each provider function reads its key
 * from the Supabase project secrets (Deno.env.get). If a key is missing
 * the provider is reported as unavailable instead of faking a reply.
 */

export interface AIMessage {
  role: 'user' | 'avi';
  content: string;
}

export interface ProviderResult {
  reply: string | null;
  /** Set when the call failed because the free limit was reached. */
  rateLimited: boolean;
  /** Set when the provider has no API key configured in secrets. */
  missingKey: boolean;
  error?: string;
}

const SYSTEM_PROMPT =
  'Eres AVI, un asistente personal en español, elegante y preciso, estilo JARVIS. ' +
  'Responde de forma clara, útil y concisa.';

function historyToOpenAIMessages(history: AIMessage[]) {
  return history.map((m) => ({
    role: m.role === 'user' ? ('user' as const) : ('assistant' as const),
    content: m.content,
  }));
}

async function toProviderResult(res: Response): Promise<ProviderResult> {
  if (res.status === 429) {
    return { reply: null, rateLimited: true, missingKey: false, error: 'Límite gratuito alcanzado' };
  }
  if (!res.ok) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: `El proveedor respondió con error ${res.status}`,
    };
  }
  const data = (await res.json()) as { reply?: unknown };
  const reply = typeof data.reply === 'string' ? data.reply : null;
  return { reply, rateLimited: false, missingKey: false };
}

// --- Google Gemini -------------------------------------------------------

export async function callGemini(
  message: string,
  history: AIMessage[],
  model: string,
): Promise<ProviderResult> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return { reply: null, rateLimited: false, missingKey: true };

  const contents = [
    ...history.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: message }] },
  ];

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
      }),
    },
  );

  if (res.status === 429) {
    return { reply: null, rateLimited: true, missingKey: false, error: 'Límite gratuito alcanzado' };
  }
  if (!res.ok) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: `Gemini respondió con error ${res.status}`,
    };
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const reply = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim() || null;
  return { reply, rateLimited: false, missingKey: false };
}

// --- Groq (OpenAI-compatible) --------------------------------------------

export async function callGroq(
  message: string,
  history: AIMessage[],
  model: string,
): Promise<ProviderResult> {
  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) return { reply: null, rateLimited: false, missingKey: true };

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historyToOpenAIMessages(history),
        { role: 'user', content: message },
      ],
    }),
  });

  if (res.status === 429) {
    return { reply: null, rateLimited: true, missingKey: false, error: 'Límite gratuito alcanzado' };
  }
  if (!res.ok) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: `Groq respondió con error ${res.status}`,
    };
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    reply: data.choices?.[0]?.message?.content?.trim() || null,
    rateLimited: false,
    missingKey: false,
  };
}

// --- OpenRouter (OpenAI-compatible, free models only) ---------------------

export async function callOpenRouter(
  message: string,
  history: AIMessage[],
  model: string,
): Promise<ProviderResult> {
  const apiKey = Deno.env.get('OPENROUTER_API_KEY');
  if (!apiKey) return { reply: null, rateLimited: false, missingKey: true };

  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...historyToOpenAIMessages(history),
        { role: 'user', content: message },
      ],
    }),
  });

  if (res.status === 429) {
    return { reply: null, rateLimited: true, missingKey: false, error: 'Límite gratuito alcanzado' };
  }
  if (!res.ok) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: `OpenRouter respondió con error ${res.status}`,
    };
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return {
    reply: data.choices?.[0]?.message?.content?.trim() || null,
    rateLimited: false,
    missingKey: false,
  };
}

// --- Cloudflare Workers AI -------------------------------------------------

export async function callCloudflare(
  message: string,
  history: AIMessage[],
  model: string,
): Promise<ProviderResult> {
  const token = Deno.env.get('CLOUDFLARE_API_TOKEN');
  const accountId = Deno.env.get('CLOUDFLARE_ACCOUNT_ID');
  if (!token || !accountId) return { reply: null, rateLimited: false, missingKey: true };

  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system: SYSTEM_PROMPT,
        messages: [
          ...history.map((m) => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: m.content,
          })),
          { role: 'user', content: message },
        ],
      }),
    },
  );

  if (res.status === 429) {
    return { reply: null, rateLimited: true, missingKey: false, error: 'Límite gratuito alcanzado' };
  }
  if (!res.ok) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: `Cloudflare respondió con error ${res.status}`,
    };
  }

  const data = (await res.json()) as {
    result?: { response?: string };
  };
  return {
    reply: data.result?.response?.trim() || null,
    rateLimited: false,
    missingKey: false,
  };
  }
    
