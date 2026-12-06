import { X, MessageSquare, Trash2, Cpu, Info } from 'lucide-react';

interface SideMenuProps {
  open: boolean;
  onClose: () => void;
  messageCount: number;
  onClearHistory: () => void;
}

export default function SideMenu({ open, onClose, messageCount, onClearHistory }: SideMenuProps) {
  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[80vw] flex-col holo-panel border-r transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-4 py-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-cyan-300" />
            <span className="font-display text-lg font-bold tracking-[0.25em] holo-text">AVI</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar menú"
            className="rounded-lg p-1.5 text-cyan-300/70 transition hover:bg-cyan-400/10 hover:text-cyan-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          <div className="px-3 pb-1 pt-2 text-[10px] uppercase tracking-[0.25em] text-cyan-400/60">
            Sistema
          </div>
          <button
            onClick={onClose}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-cyan-100/90 transition hover:bg-cyan-400/10"
          >
            <MessageSquare className="h-4 w-4 text-cyan-400" />
            Conversación actual
          </button>
          <button
            onClick={() => {
              if (messageCount > 0 && window.confirm('¿Borrar todo el historial de esta sesión?')) {
                onClearHistory();
              }
              onClose();
            }}
            disabled={messageCount === 0}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-cyan-100/90 transition hover:bg-cyan-400/10 disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4 text-cyan-400" />
            Borrar historial
          </button>

          <div className="px-3 pb-1 pt-4 text-[10px] uppercase tracking-[0.25em] text-cyan-400/60">
            Estado
          </div>
          <div className="rounded-lg border border-cyan-400/15 bg-cyan-950/40 px-3 py-3 text-sm">
            <div className="flex items-center justify-between py-1">
              <span className="flex items-center gap-2 text-cyan-100/80">
                <Info className="h-4 w-4 text-cyan-400" />
                Mensajes
              </span>
              <span className="font-display text-cyan-300">{messageCount}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-cyan-100/80">Sistema</span>
              <span className="font-display text-cyan-300">En línea</span>
            </div>
          </div>
        </nav>

        <div className="border-t border-cyan-400/20 px-4 py-3 text-[10px] uppercase tracking-[0.2em] text-cyan-400/50">
          AVI · Asistente Personal
        </div>
      </aside>
    </>
  );
}
