import { CalendarClock } from 'lucide-react';
import Badge from '../../components/Badge';
import { aDate, formatearHora } from '../../utils/fecha';

export default function ProximasReservas({ reservas, ahoraMs }) {
  const limiteMs = ahoraMs + 12 * 3600 * 1000;

  const proximas = reservas
    .filter((r) => {
      if (!['pendiente', 'confirmada'].includes(r.estado)) return false;
      const inicio = aDate(r.fechaHoraInicio);
      if (!inicio) return false;
      const ms = inicio.getTime();
      return ms >= ahoraMs - 60 * 60000 && ms <= limiteMs;
    })
    .sort((a, b) => aDate(a.fechaHoraInicio) - aDate(b.fechaHoraInicio));

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 flex flex-col">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-palmas-dark flex items-center gap-2">
          <CalendarClock className="w-4 h-4 text-estado-reservada" />
          Próximas reservas (siguientes 12h)
        </h3>
        <span className="text-xs font-semibold text-palmas-muted">
          {proximas.length}
        </span>
      </div>

      {proximas.length === 0 ? (
        <div className="flex-1 flex items-center justify-center py-8 text-xs text-palmas-muted text-center">
          No hay reservas programadas para las próximas horas.
        </div>
      ) : (
        <div className="space-y-2.5">
          {proximas.map((r) => (
            <div
              key={r.id}
              className="p-3 rounded-xl border border-gray-100 bg-gray-50 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-palmas-dark">
                    Cabaña {r.numeroHabitacion}
                  </span>
                  <Badge variant={r.estado === 'confirmada' ? 'verde' : 'amarillo'}>
                    {r.estado}
                  </Badge>
                </div>
                <p className="text-xs text-palmas-muted truncate mt-0.5">
                  {r.huesped?.nombre} · {r.huesped?.telefono || 'Sin teléfono'}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-estado-reservada">
                  {formatearHora(r.fechaHoraInicio)}
                </span>
                <p className="text-[10px] text-palmas-muted uppercase">
                  {r.origen === 'google_forms' ? 'Google Forms' : 'Plataforma'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
