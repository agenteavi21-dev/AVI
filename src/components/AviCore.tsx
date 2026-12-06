interface AviCoreProps {
  state: 'idle' | 'listening' | 'thinking';
}

export default function AviCore({ state }: AviCoreProps) {
  const listening = state === 'listening';
  const thinking = state === 'thinking';

  return (
    <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
      {/* Outer rotating rings */}
      <div className="absolute inset-0 rounded-full border border-cyan-400/25 border-t-cyan-300/80 animate-spin-slow" />
      <div className="absolute inset-3 rounded-full border border-cyan-400/20 border-b-cyan-300/70 animate-spin-reverse" />

      {/* Pulsing rings */}
      <span
        className={`absolute inset-6 rounded-full border border-cyan-300/50 animate-pulse-ring ${
          thinking ? 'animation-duration-1.5s' : ''
        }`}
      />
      <span className="absolute inset-6 rounded-full border border-cyan-300/40 animate-pulse-ring-slow" />

      {/* Core */}
      <div
        className={`relative flex h-36 w-36 items-center justify-center rounded-full sm:h-44 sm:w-44 animate-core-breathe ${
          listening ? 'shadow-[0_0_70px_rgba(34,211,238,0.8)]' : 'shadow-[0_0_45px_rgba(34,211,238,0.45)]'
        }`}
        style={{
          background:
            'radial-gradient(circle at 35% 30%, rgba(165,243,252,0.95), rgba(34,211,238,0.55) 40%, rgba(8,51,107,0.9) 78%, rgba(2,6,23,0.95) 100%)',
        }}
      >
        <div className="absolute inset-2 rounded-full border border-white/20" />
        <div
          className="absolute inset-0 overflow-hidden rounded-full"
          aria-hidden="true"
        >
          <div className="h-1/3 w-full bg-gradient-to-b from-transparent via-cyan-200/15 to-transparent animate-scan-line" />
        </div>
        <span className="relative z-10 font-display text-3xl font-black tracking-[0.3em] text-white drop-shadow-[0_0_12px_rgba(34,211,238,0.9)] sm:text-4xl">
          AVI
        </span>
      </div>

      {/* Status label */}
      <span className="absolute -bottom-2 font-display text-[11px] uppercase tracking-[0.35em] holo-text">
        {listening ? 'Escuchando' : thinking ? 'Procesando' : 'En línea'}
      </span>
    </div>
  );
}
