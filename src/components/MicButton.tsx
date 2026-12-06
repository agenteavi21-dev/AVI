import { useEffect, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

interface MicButtonProps {
  onTranscript: (text: string) => void;
  onStateChange: (listening: boolean) => void;
}

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};

export default function MicButton({ onTranscript, onStateChange }: MicButtonProps) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recognition, setRecognition] = useState<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    const Ctor = (w.SpeechRecognition ?? w.webkitSpeechRecognition) as
      | (new () => SpeechRecognitionLike)
      | undefined;

    if (!Ctor) {
      setSupported(false);
      return;
    }

    const rec = new Ctor();
    rec.lang = 'es-ES';
    rec.continuous = false;
    rec.interimResults = false;

    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) onTranscript(transcript);
    };
    rec.onend = () => {
      setListening(false);
      onStateChange(false);
    };
    rec.onerror = () => {
      setListening(false);
      onStateChange(false);
    };

    setRecognition(rec);
  }, [onTranscript, onStateChange]);

  const toggle = () => {
    if (!recognition) return;
    setError(null);
    if (listening) {
      recognition.stop();
      setListening(false);
    } else {
      try {
        recognition.start();
        setListening(true);
        onStateChange(true);
      } catch {
        setError('No se pudo iniciar el micrófono');
        setListening(false);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={toggle}
        disabled={!supported}
        aria-label={listening ? 'Detener micrófono' : 'Activar micrófono'}
        className={`relative flex h-14 w-14 items-center justify-center rounded-full border transition-all duration-300 active:scale-95 ${
          listening
            ? 'border-cyan-300 bg-cyan-400/20 shadow-[0_0_30px_rgba(34,211,238,0.7)]'
            : 'border-cyan-400/40 bg-cyan-950/40 shadow-[0_0_16px_rgba(34,211,238,0.25)] hover:border-cyan-300/70 hover:shadow-[0_0_24px_rgba(34,211,238,0.45)]'
        } ${!supported ? 'opacity-40' : ''}`}
      >
        {listening && (
          <span className="absolute inset-0 rounded-full border border-cyan-300/60 animate-pulse-ring" />
        )}
        {listening ? (
          <Mic className="h-6 w-6 text-cyan-200" />
        ) : (
          <MicOff className="h-6 w-6 text-cyan-400/80" />
        )}
      </button>
      <span className="text-[10px] uppercase tracking-[0.2em] text-cyan-400/70">
        {!supported ? 'No disponible' : listening ? 'Escuchando' : 'Micrófono'}
      </span>
      {error && <span className="text-[10px] text-red-400">{error}</span>}
    </div>
  );
}
