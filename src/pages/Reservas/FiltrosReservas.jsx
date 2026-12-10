import { Search } from 'lucide-react';

const FILTROS = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'proximas', label: 'Próximas' },
  { id: 'pendientes', label: 'Pendientes' },
  { id: 'canceladas', label: 'Canceladas' },
  { id: 'todas', label: 'Todas' },
];

export default function FiltrosReservas({
  filtroEstado,
  onCambiarFiltro,
  busqueda,
  onCambiarBusqueda,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div className="flex flex-wrap gap-2">
        {FILTROS.map((f) => {
          const activo = filtroEstado === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => onCambiarFiltro(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                activo
                  ? 'bg-palmas-dark text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      <div className="relative w-full md:w-72">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => onCambiarBusqueda(e.target.value)}
          placeholder="Buscar por huésped o cabaña..."
          className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
        />
      </div>
    </div>
  );
}
