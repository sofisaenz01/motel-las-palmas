import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Modal({
  abierto,
  onCerrar,
  titulo,
  subtitulo,
  children,
  tamano = 'md',
}) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onCerrar?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  const anchos = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-palmas-dark/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onCerrar}
    >
      <div
        className={`w-full ${anchos[tamano] || anchos.md} bg-white rounded-2xl shadow-2xl border border-gray-100 max-h-[90vh] flex flex-col overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-lg font-bold text-palmas-dark">{titulo}</h2>
            {subtitulo && <p className="text-xs text-palmas-muted mt-0.5">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onCerrar}
            className="p-1.5 rounded-xl text-gray-400 hover:text-palmas-dark hover:bg-gray-100 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
