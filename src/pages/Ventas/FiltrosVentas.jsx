import { Download } from 'lucide-react';

export default function FiltrosVentas({
  fechaDesde,
  onFechaDesde,
  fechaHasta,
  onFechaHasta,
  metodoPago,
  onMetodoPago,
  cabana,
  onCabana,
  onExportar,
  deshabilitarExportar,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4 flex flex-wrap items-end gap-3 justify-between">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Desde
          </label>
          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => onFechaDesde(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Hasta
          </label>
          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => onFechaHasta(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Método de pago
          </label>
          <select
            value={metodoPago}
            onChange={(e) => onMetodoPago(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:border-palmas-red"
          >
            <option value="todos">Todos</option>
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Cabaña
          </label>
          <select
            value={cabana}
            onChange={(e) => onCabana(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:border-palmas-red"
          >
            <option value="todas">Todas</option>
            {Array.from({ length: 16 }, (_, i) => i + 1).map((num) => (
              <option key={num} value={String(num)}>
                Cabaña {num}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        disabled={deshabilitarExportar}
        onClick={onExportar}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-palmas-dark hover:bg-gray-800 text-white text-sm font-semibold transition disabled:opacity-50"
      >
        <Download className="w-4 h-4" />
        <span>Exportar a CSV</span>
      </button>
    </div>
  );
}
