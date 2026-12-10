import { CalendarClock } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import Skeleton from '../../components/Skeleton';
import FilaReserva from './FilaReserva';

export default function ListaReservas({
  reservas,
  cargando,
  toleranciaMinutos,
  ahoraMs,
  esperandoIds,
  onIgnorarAlerta,
  onEditar,
  onCancelar,
  onMarcarNoShow,
  onCheckIn,
}) {
  if (cargando) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-card space-y-2">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-72" />
          </div>
        ))}
      </div>
    );
  }

  if (reservas.length === 0) {
    return (
      <EmptyState
        icon={CalendarClock}
        titulo="No hay reservas en este filtro"
        descripcion="Crea una nueva reserva o cambia los filtros para ver otros registros."
      />
    );
  }

  return (
    <div className="space-y-3">
      {reservas.map((r) => (
        <FilaReserva
          key={r.id}
          reserva={r}
          toleranciaMinutos={toleranciaMinutos}
          ahoraMs={ahoraMs}
          esperandoIgnorado={esperandoIds.has(r.id)}
          onIgnorarAlerta={onIgnorarAlerta}
          onEditar={onEditar}
          onCancelar={onCancelar}
          onMarcarNoShow={onMarcarNoShow}
          onCheckIn={onCheckIn}
        />
      ))}
    </div>
  );
}
