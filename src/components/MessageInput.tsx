import { useState, type FormEvent } from 'react';
import { SendHorizonal } from 'lucide-react';

interface MessageInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
}

export default function MessageInput({ onSend, disabled }: MessageInputProps) {
  const [text, setText] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value || disabled) return;
    onSend(value);
    setText('');
  };

  return (
    <form
      onSubmit={submit}
      className="flex items-center gap-2 border-t border-cyan-400/20 bg-cyan-950/40 px-3 py-3 backdrop-blur-md"
    >
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Escribe un mensaje para AVI..."
        className="h-11 flex-1 rounded-xl border border-cyan-400/30 bg-night-900/70 px-4 text-[15px] text-cyan-50 placeholder:text-cyan-400/40 outline-none transition focus:border-cyan-300/70 focus:shadow-[0_0_18px_rgba(34,211,238,0.25)]"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        aria-label="Enviar mensaje"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/50 bg-cyan-400/15 text-cyan-200 transition hover:bg-cyan-400/25 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] active:scale-95 disabled:opacity-40 disabled:hover:shadow-none"
      >
        <SendHorizonal className="h-5 w-5" />
      </button>
    </form>
  );
}
