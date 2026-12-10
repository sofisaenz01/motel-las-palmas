export default function StatCard({
  titulo,
  valor,
  subtitulo,
  icon: Icon,
  colorIcono = 'bg-gray-100 text-palmas-dark',
  className = '',
}) {
  return (
    <div
      className={`bg-white rounded-2xl p-5 shadow-card border border-gray-100 flex items-start justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-palmas-muted">
          {titulo}
        </p>
        <p className="text-2xl font-bold text-palmas-dark mt-1 truncate">{valor}</p>
        {subtitulo && (
          <p className="text-xs text-palmas-muted mt-1">{subtitulo}</p>
        )}
      </div>
      {Icon && (
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${colorIcono}`}
        >
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
}
