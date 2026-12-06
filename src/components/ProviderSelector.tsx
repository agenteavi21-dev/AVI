import { useState } from 'react';
import { ChevronDown, Check, Sparkles } from 'lucide-react';
import { FREE_PROVIDERS, getProvider, type ProviderId } from '@/lib/providers';

interface ProviderSelectorProps {
  provider: ProviderId;
  model: string;
  onChange: (provider: ProviderId, model: string) => void;
  disabled: boolean;
}

export default function ProviderSelector({
  provider,
  model,
  onChange,
  disabled,
}: ProviderSelectorProps) {
  const [open, setOpen] = useState(false);
  const current = getProvider(provider) ?? FREE_PROVIDERS[0];
  const currentModel =
    current.freeModels.find((m) => m.id === model) ?? current.freeModels[0];

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={disabled}
        aria-expanded={open}
        aria-label="Cambiar proveedor de IA"
        className="flex w-full items-center gap-2 rounded-xl border border-cyan-400/30 bg-night-900/70 px-3 py-2 text-left transition focus:outline-none focus:ring-1 focus:ring-cyan-300/60 disabled:opacity-50 hover:border-cyan-300/60"
      >
        <Sparkles className="h-4 w-4 shrink-0 text-cyan-300" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[11px] uppercase tracking-[0.15em] text-cyan-400/70">
            {current.name}
          </span>
          <span className="block truncate text-xs text-cyan-100">
            {currentModel.label}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 z-30 mb-2 w-full animate-fade-up rounded-xl border border-cyan-400/30 bg-night-900/95 shadow-[0_0_30px_rgba(34,211,238,0.2)] backdrop-blur-md">
          <div className="max-h-72 overflow-y-auto p-2">
            {FREE_PROVIDERS.map((p) => (
              <div key={p.id} className="mb-1 last:mb-0">
                <div className="px-2 pb-1 pt-1.5 text-[10px] uppercase tracking-[0.2em] text-cyan-400/60">
                  {p.name}
                  <span className="ml-2 normal-case tracking-normal text-cyan-400/40">
                    {p.description}
                  </span>
                </div>
                {p.freeModels.map((m) => {
                  const active = p.id === provider && m.id === model;
                  return (
                    <button
                      key={`${p.id}-${m.id}`}
                      type="button"
                      onClick={() => {
                        onChange(p.id, m.id);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                        active
                          ? 'bg-cyan-400/15 text-cyan-100 shadow-[inset_0_0_12px_rgba(34,211,238,0.15)]'
                          : 'text-cyan-100/80 hover:bg-cyan-400/10'
                      }`}
                    >
                      <span className="min-w-0 flex-1 truncate">{m.label}</span>
                      {active && <Check className="h-4 w-4 shrink-0 text-cyan-300" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="border-t border-cyan-400/20 px-3 py-2 text-[10px] uppercase tracking-[0.15em] text-cyan-400/50">
            Solo modelos gratuitos · Claves protegidas en el servidor
          </div>
        </div>
      )}
    </div>
  );
}
