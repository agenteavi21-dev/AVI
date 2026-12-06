import { useEffect, useRef } from 'react';
import { Bot, User } from 'lucide-react';
import type { ChatMessage } from '@/lib/types';

interface ChatHistoryProps {
  messages: ChatMessage[];
  thinking: boolean;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function ChatHistory({ messages, thinking }: ChatHistoryProps) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, thinking]);

  return (
    <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        return (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 animate-fade-up ${
              isUser ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                isUser
                  ? 'border-cyan-400/30 bg-cyan-900/50'
                  : 'border-cyan-300/50 bg-cyan-400/15 shadow-[0_0_12px_rgba(34,211,238,0.35)]'
              }`}
            >
              {isUser ? (
                <User className="h-3.5 w-3.5 text-cyan-300" />
              ) : (
                <Bot className="h-3.5 w-3.5 text-cyan-200" />
              )}
            </div>
            <div
              className={`max-w-[80%] rounded-2xl border px-3.5 py-2 text-[15px] leading-relaxed ${
                isUser
                  ? 'rounded-tr-sm border-cyan-400/25 bg-cyan-900/50 text-cyan-50'
                  : 'rounded-tl-sm border-cyan-300/30 bg-cyan-400/10 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,0.12)]'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.content}</p>
              <span className="mt-1 block text-right text-[10px] text-cyan-400/50">
                {formatTime(msg.createdAt)}
              </span>
            </div>
          </div>
        );
      })}

      {thinking && (
        <div className="flex items-center gap-2.5 animate-fade-up">
          <div className="flex h-7 w-7 items-center justify-center rounded-full border border-cyan-300/50 bg-cyan-400/15">
            <Bot className="h-3.5 w-3.5 text-cyan-200" />
          </div>
          <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-cyan-300/30 bg-cyan-400/10 px-4 py-3">
            <span className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-cyan-300"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </span>
            <span className="text-xs uppercase tracking-[0.15em] text-cyan-300/80">
              AVI está pensando...
            </span>
          </div>
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
}
