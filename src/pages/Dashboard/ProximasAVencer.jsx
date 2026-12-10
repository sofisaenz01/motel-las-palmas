import { AlertTriangle, PhoneCall } from 'lucide-react';
import Badge from '../../components/Badge';
import { calcularEstadoTiempo } from '../../utils/semaforo';

export default function ProximasAVencer({
  estanciasActivas,
  config,
  ahoraMs,
  onExtender,
}) {
  const lista = estanciasActivas
    .map((est) => ({
      estancia: est,
      tiempo: calcularEstadoTiempo(est.horaSalida, config, ahoraMs),
    }))
    .filter((item) =>
      ['amarillo', 'rojo', 'vencido'].includes(item.tiempo.estadoSemaforo)
    )
    .sort((a, b) => {
      if (a.tiempo.excedido && !b.tiempo.excedido) return -1;
      if (!a.tiempo.excedido && b.tiempo.excedido) return 1;
      return a.tiempo.segundosRestantes - b.tiempo.segundosRestantes;
    });

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-palmas-dark flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-palmas-red" />
          Próximas a vencer
        </h3>
        <span className="text-xs font-semibold text-palmas-muted">
          {lista.length}
        </span>
      </div>

      {lista.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-xs text-palmas-muted text-center">
          No hay cabañas en amarillo ni en rojo en este momento.
        </div>
      ) : (
        <div className="space-y-2.5">
          {lista.map(({ estancia, tiempo }) => (
            <div
              key={estancia.id}
              className="p-3 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-palmas-dark">
                    Cabaña {estancia.numeroHabitacion}
                  </span>
                  <Badge
                    variant={
                      tiempo.estadoSemaforo === 'vencido'
                        ? 'rojo'
                        : tiempo.estadoSemaforo
                    }
                  >
                    {tiempo.excedido ? 'TIEMPO CUMPLIDO' : tiempo.textoContador}
                  </Badge>
                </div>
                <p className="text-xs text-palmas-muted truncate mt-0.5">
                  {estancia.huesped?.nombre} · Tel: {estancia.huesped?.telefono || '—'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onExtender(estancia)}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-palmas-dark hover:bg-gray-800 text-white text-xs font-semibold transition"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Llamar / extender</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
