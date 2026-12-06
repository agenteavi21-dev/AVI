import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu } from 'lucide-react';
import AviCore from '@/components/AviCore';
import ChatHistory from '@/components/ChatHistory';
import MessageInput from '@/components/MessageInput';
import MicButton from '@/components/MicButton';
import ProviderSelector from '@/components/ProviderSelector';
import SideMenu from '@/components/SideMenu';
import { askAvi, loadHistory, saveMessage } from '@/lib/conversation';
import { isSupabaseConfigured } from '@/lib/supabase';
import { FREE_PROVIDERS, getProvider, type ProviderId } from '@/lib/providers';
import type { ChatMessage } from '@/lib/types';

function localId(): string {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [provider, setProvider] = useState<ProviderId>('gemini');
  const [model, setModel] = useState<string>(
    () => getProvider('gemini')!.freeModels[0].id,
  );
  const initialLoad = useRef(false);

  useEffect(() => {
    if (initialLoad.current) return;
    initialLoad.current = true;
    loadHistory()
      .then(setMessages)
      .catch(() => setDbError('No se pudo cargar el historial'));
  }, []);

  const pushLocal = (role: 'user' | 'avi', content: string): ChatMessage => {
    const msg: ChatMessage = {
      id: localId(),
      role,
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);
    return msg;
  };

  const handleSend = useCallback(
    async (text: string) => {
      setDbError(null);
      pushLocal('user', text);
      saveMessage('user', text).catch(() =>
        setDbError('No se pudo guardar en la nube, se guardó localmente'),
      );

      setThinking(true);
      try {
        const history = messages.slice(-10).map((m) => ({ role: m.role, content: m.content }));
        let result = await askAvi(text, history, provider, model);

        // Free-limit failover: try the next provider with a key available.
        if (result.rateLimited) {
          const others = FREE_PROVIDERS.filter((p) => p.id !== provider);
          for (const other of others) {
            result = await askAvi(text, history, other.id, other.freeModels[0].id);
            if (result.reply) {
              setProvider(other.id);
              setModel(other.freeModels[0].id);
              setNotice(
                `Límite gratuito alcanzado en ${getProvider(provider)!.name}. Cambiado automáticamente a ${other.name}.`,
              );
              break;
            }
          }
        }

        if (result.reply) {
          pushLocal('avi', result.reply);
          saveMessage('avi', result.reply).catch(() => setDbError(null));
        } else if (result.missingKey) {
          pushLocal(
            'avi',
            `El proveedor ${getProvider(provider)!.name} aún no tiene su clave configurada en el servidor. Añade la clave en los secretos del proyecto para activarlo.`,
          );
        } else if (result.rateLimited) {
          pushLocal(
            'avi',
            'Se alcanzó el límite gratuito de todos los proveedores disponibles. Espera un momento e inténtalo de nuevo.',
          );
        } else {
          pushLocal(
            'avi',
            result.error
              ? `No pude responder: ${result.error}`
              : 'No pude responder en este momento. Inténtalo de nuevo.',
          );
        }
      } finally {
        setThinking(false);
      }
    },
    [messages, provider, model],
  );

  const handleTranscript = useCallback(
    (text: string) => {
      setListening(false);
      handleSend(text);
    },
    [handleSend],
  );

  const clearHistory = () => {
    setMessages([]);
  };

  const changeProvider = useCallback((p: ProviderId, m: string) => {
    setProvider(p);
    setModel(m);
    setNotice(null);
  }, []);

  const coreState = listening ? 'listening' : thinking ? 'thinking' : 'idle';

  return (
    <div className="grid-bg flex h-[100dvh] flex-col overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center gap-3 border-b border-cyan-400/20 bg-cyan-950/30 px-4 py-3 backdrop-blur-md">
        <button
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menú"
          className="rounded-lg p-2 text-cyan-300 transition hover:bg-cyan-400/10 hover:text-cyan-200 active:scale-95"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="font-display text-xl font-bold tracking-[0.4em] holo-text">
          AVI
        </h1>
        <span className="ml-auto flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-cyan-400/70">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          {getProvider(provider)!.name}
        </span>
      </header>

      {/* Main area */}
      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Core hero */}
        <section className="flex flex-col items-center justify-center gap-6 px-4 pt-8 pb-4 sm:pt-12">
          <AviCore state={coreState} />
          <MicButton onTranscript={handleTranscript} onStateChange={setListening} />
        </section>

        {/* History */}
        {messages.length > 0 && (
          <section className="flex min-h-0 flex-1 flex-col border-t border-cyan-400/15">
            <ChatHistory messages={messages} thinking={thinking} />
          </section>
        )}
      </main>

      {/* Input */}
      <div className="border-t border-cyan-400/20 bg-cyan-950/30 px-3 pt-2 backdrop-blur-md">
        <ProviderSelector
          provider={provider}
          model={model}
          onChange={changeProvider}
          disabled={thinking}
        />
      </div>
      <MessageInput onSend={handleSend} disabled={thinking} />

      {/* Status footer */}
      <footer className="border-t border-cyan-400/15 bg-night-950/80 px-4 py-1.5 text-center text-[10px] uppercase tracking-[0.2em] text-cyan-400/50">
        {dbError
          ? dbError
          : notice
            ? notice
            : isSupabaseConfigured
              ? 'Sincronizado con la nube · Claves protegidas en el servidor'
              : 'Modo local · Conexión preparada para Supabase'}
      </footer>

      <SideMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        messageCount={messages.length}
        onClearHistory={clearHistory}
      />
    </div>
  );
}
