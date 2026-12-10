import { AlertTriangle, CalendarCheck, Edit3, XCircle } from 'lucide-react';
import Badge from '../../components/Badge';
import { aDate, formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';
import { ETIQUETAS_TARIFA } from '../../utils/tarifas';

const COLOR_ESTADO = {
  pendiente: 'amarillo',
  confirmada: 'verde',
  completada: 'disponible',
  cancelada: 'rojo',
  no_show: 'neutral',
};

const ETIQUETA_ESTADO = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
  no_show: 'No se presentó',
};

export default function FilaReserva({
  reserva,
  toleranciaMinutos,
  ahoraMs,
  esperandoIgnorado,
  onIgnorarAlerta,
  onEditar,
  onCancelar,
  onMarcarNoShow,
  onCheckIn,
}) {
  const activa = ['pendiente', 'confirmada'].includes(reserva.estado);
  const inicio = aDate(reserva.fechaHoraInicio);
  const vencidaTolerancia =
    activa &&
    inicio &&
    !esperandoIgnorado &&
    ahoraMs > inicio.getTime() + (Number(toleranciaMinutos) || 15) * 60000;

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-4 sm:p-5 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-extrabold text-palmas-dark">
              Cabaña {reserva.numeroHabitacion}
            </span>
            <Badge variant={COLOR_ESTADO[reserva.estado] || 'neutral'}>
              {ETIQUETA_ESTADO[reserva.estado] || reserva.estado}
            </Badge>
            <Badge
              variant={reserva.origen === 'google_forms' ? 'reservada' : 'neutral'}
            >
              {reserva.origen === 'google_forms' ? 'Google Forms' : 'Plataforma'}
            </Badge>
          </div>

          <p className="text-sm font-semibold text-gray-800">
            {reserva.huesped?.nombre} ·{' '}
            <span className="text-palmas-muted font-normal">
              Tel: {reserva.huesped?.telefono || '—'} · Doc:{' '}
              {reserva.huesped?.documento || '—'}
            </span>
          </p>

          <p className="text-xs text-palmas-muted">
            Inicio: <strong>{formatearFechaHora(reserva.fechaHoraInicio)}</strong> ·
            Fin: <strong>{formatearFechaHora(reserva.fechaHoraFin)}</strong> ·{' '}
            {ETIQUETAS_TARIFA[reserva.tipoTarifa] || reserva.tipoTarifa} (
            {formatearCOP(reserva.tarifa)} · {reserva.metodoPago})
          </p>
        </div>

        {activa && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onCheckIn(reserva)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-xs font-semibold"
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              Check-in
            </button>
            <button
              type="button"
              onClick={() => onEditar(reserva)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-palmas-dark text-xs font-semibold"
            >
              <Edit3 className="w-3.5 h-3.5" />
              Editar
            </button>
            <button
              type="button"
              onClick={() => onCancelar(reserva)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-palmas-red text-xs font-semibold"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancelar
            </button>
          </div>
        )}
      </div>

      {vencidaTolerancia && (
        <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-amber-900 font-medium">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Pasaron más de {toleranciaMinutos} minutos desde la hora de reserva y el
              huésped no ha llegado.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onMarcarNoShow(reserva)}
              className="px-3 py-1.5 rounded-lg bg-palmas-red text-white text-xs font-semibold hover:bg-palmas-redHover"
            >
              Marcar no_show y liberar
            </button>
            <button
              type="button"
              onClick={() => onIgnorarAlerta(reserva.id)}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 text-xs font-semibold hover:bg-amber-100"
            >
              Seguir esperando
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
