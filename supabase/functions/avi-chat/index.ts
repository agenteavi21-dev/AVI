import { corsHeaders } from './cors.ts';
import { FREE_PROVIDERS, type ProviderId } from './catalog.ts';
import {
  callCloudflare,
  callGemini,
  callGroq,
  callOpenRouter,
  type AIMessage,
  type ProviderResult,
} from './providers.ts';

interface ChatRequest {
  message?: unknown;
  history?: unknown;
  provider?: unknown;
  model?: unknown;
}

const CALLERS: Record<
  ProviderId,
  (message: string, history: AIMessage[], model: string) => Promise<ProviderResult>
> = {
  gemini: callGemini,
  groq: callGroq,
  openrouter: callOpenRouter,
  cloudflare: callCloudflare,
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'Método no permitido' }), {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as ChatRequest;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = Array.isArray(body.history)
      ? (body.history as AIMessage[]).filter(
          (m) =>
            m &&
            typeof m.content === 'string' &&
            (m.role === 'user' || m.role === 'avi'),
        )
      : [];
    const providerId =
      typeof body.provider === 'string' && FREE_PROVIDERS.some((p) => p.id === body.provider)
        ? (body.provider as ProviderId)
        : 'gemini';
    const provider = FREE_PROVIDERS.find((p) => p.id === providerId)!;
    const model =
      typeof body.model === 'string' && provider.freeModels.some((m) => m.id === body.model)
        ? body.model
        : provider.freeModels[0].id;

    if (!message) {
      return new Response(JSON.stringify({ error: 'El campo "message" es obligatorio' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    if (message.length > 4000) {
      return new Response(JSON.stringify({ error: 'El mensaje es demasiado largo' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const result = await CALLERS[providerId](message, history.slice(-20), model);

    return new Response(
      JSON.stringify({
        reply: result.reply,
        provider: providerId,
        model,
        rateLimited: result.rateLimited,
        missingKey: result.missingKey,
        error: result.error ?? null,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (_err) {
    return new Response(JSON.stringify({ error: 'Error interno procesando la solicitud' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
