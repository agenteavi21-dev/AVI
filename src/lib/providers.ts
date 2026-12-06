export type ProviderId = 'gemini' | 'groq' | 'openrouter' | 'cloudflare';

export interface FreeModel {
  id: string;
  label: string;
}

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  description: string;
  /** Secret name the edge function reads (Deno.env.get). */
  secretName: string;
  freeModels: FreeModel[];
}

/**
 * Free-tier catalog shared by the frontend (selector) and the
 * `avi-chat` edge function (routing). Only free models listed here.
 * Future providers (openai, grok, claude) can be appended in `FUTURE_PROVIDERS`.
 */
export const FREE_PROVIDERS: ProviderInfo[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Nivel gratuito de Google AI Studio',
    secretName: 'GEMINI_API_KEY',
    freeModels: [
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
      { id: 'gemini-2.0-flash-lite', label: 'Gemini 2.0 Flash Lite' },
      { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash' },
    ],
  },
  {
    id: 'groq',
    name: 'Groq',
    description: 'Inferencia ultrarrápida con nivel gratuito',
    secretName: 'GROQ_API_KEY',
    freeModels: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    description: 'Modelos con sufijo :free (sin coste)',
    secretName: 'OPENROUTER_API_KEY',
    freeModels: [
      { id: 'meta-llama/llama-3.3-70b-instruct:free', label: 'Llama 3.3 70B (free)' },
      { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash (free)' },
      { id: 'deepseek/deepseek-chat-v3-0324:free', label: 'DeepSeek V3 (free)' },
    ],
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare Workers AI',
    description: 'Nivel gratuito de Cloudflare AI',
    secretName: 'CLOUDFLARE_API_TOKEN',
    freeModels: [
      { id: '@cf/meta/llama-3.1-8b-instruct', label: 'Llama 3.1 8B' },
      { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', label: 'Llama 3.3 70B Fast' },
    ],
  },
];

/** Reserved slots for future integrations (not callable yet). */
export const FUTURE_PROVIDERS = ['openai', 'grok', 'claude'] as const;

export type FutureProviderId = (typeof FUTURE_PROVIDERS)[number];

export function getProvider(id: string): ProviderInfo | undefined {
  return FREE_PROVIDERS.find((p) => p.id === id);
}
