const TIPOS = [
  { id: 'todos', label: 'Todos' },
  { id: 'Doble Estandar', label: 'Doble Estandar' },
  { id: 'Triple Estandar', label: 'Triple Estandar' },
];

const ESTADOS = [
  { id: 'todos', label: 'Todos', punto: null },
  { id: 'disponible', label: 'Disponible', punto: 'bg-estado-disponible' },
  { id: 'ocupada', label: 'Ocupada', punto: 'bg-estado-ocupadaVerde' },
  { id: 'limpieza', label: 'Limpieza', punto: 'bg-estado-limpieza' },
  { id: 'reservada', label: 'Reservada', punto: 'bg-estado-reservada' },
];

export default function FiltrosCabanas({
  filtroTipo,
  onCambiarTipo,
  filtroEstado,
  onCambiarEstado,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4 md:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-2 flex-wrap">
        <span className="text-xs font-semibold uppercase tracking-wide text-palmas-muted mr-1 text-center">
          Filtrar por tipo:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {TIPOS.map((t) => {
            const activo = filtroTipo === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onCambiarTipo(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activo
                    ? 'bg-palmas-dark text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-center gap-2 flex-wrap">
        <span className="text-xs font-semibold uppercase tracking-wide text-palmas-muted mr-1 text-center">
          Filtrar por estado:
        </span>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {ESTADOS.map((e) => {
            const activo = filtroEstado === e.id;
            return (
              <button
                key={e.id}
                type="button"
                onClick={() => onCambiarEstado(e.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  activo
                    ? 'bg-palmas-dark text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {e.punto && (
                  <span className={`w-2.5 h-2.5 rounded-full ${e.punto}`} />
                )}
                {e.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
