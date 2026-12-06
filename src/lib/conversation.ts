
import { isSupabaseConfigured, supabase } from './supabase';
import type { ChatMessage, ConversationRow } from './types';

function getSessionId(): string {
  const KEY = 'avi_session_id';
  let id = localStorage.getItem(KEY);

  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }

  return id;
}

export const sessionId = getSessionId();

export async function loadHistory(): Promise<ChatMessage[]> {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from('conversations')
    .select('id, session_id, role, content, created_at')
    .eq('session_id', sessionId)
    .order('created_at', { ascending: true })
    .limit(200);

  if (error) throw new Error(error.message);

  return (data as ConversationRow[]).map((row) => ({
    id: row.id,
    role: row.role,
    content: row.content,
    createdAt: row.created_at,
  }));
}

export async function saveMessage(
  role: 'user' | 'avi',
  content: string,
): Promise<void> {
  if (!isSupabaseConfigured) return;

  const { error } = await supabase.from('conversations').insert({
    session_id: sessionId,
    role,
    content,
  });

  if (error) throw new Error(error.message);
}

export interface AviResult {
  reply: string | null;
  rateLimited: boolean;
  missingKey: boolean;
  error: string | null;
}

export async function askAvi(
  message: string,
  history: { role: 'user' | 'avi'; content: string }[],
  provider: string,
  model: string,
): Promise<AviResult> {
  if (!isSupabaseConfigured) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: 'Sin conexión al servidor',
    };
  }

  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/avi-chat`,
      {
        method: 'POST',
        headers: {
          apikey: import.meta.env.VITE_SUPABASE_ANON_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          history,
          provider,
          model,
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      return {
        reply: null,
        rateLimited: data.rateLimited === true,
        missingKey: data.missingKey === true,
        error: data.error || `Error del servidor: ${response.status}`,
      };
    }

    return {
      reply:
        typeof data.reply === 'string' && data.reply.length > 0
          ? data.reply
          : null,
      rateLimited: data.rateLimited === true,
      missingKey: data.missingKey === true,
      error: typeof data.error === 'string' ? data.error : null,
    };
  } catch (error) {
    return {
      reply: null,
      rateLimited: false,
      missingKey: false,
      error: 'No se pudo contactar al servidor',
    };
  }
}
