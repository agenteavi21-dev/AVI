/**
 * Free-tier catalog (server copy — edge functions cannot share code).
 * Keep in sync with src/lib/providers.ts. Only free models listed here.
 */
export type ProviderId = 'gemini' | 'groq' | 'openrouter' | 'cloudflare';

export interface FreeModel {
  id: string;
  label: string;
}

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  secretName: string;
  freeModels: FreeModel[];
}

export const FREE_PROVIDERS: ProviderInfo[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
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
    secretName: 'GROQ_API_KEY',
    freeModels: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
    ],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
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
    secretName: 'CLOUDFLARE_API_TOKEN',
    freeModels: [
      { id: '@cf/meta/llama-3.1-8b-instruct', label: 'Llama 3.1 8B' },
      { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', label: 'Llama 3.3 70B Fast' },
    ],
  },
];
