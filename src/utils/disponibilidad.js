import { hayCruceHorarios } from '../services/disponibilidadService';

/**
 * Filtra las cabañas activas que no tienen cruce con estancias ni reservas activas
 * en el intervalo [inicioDate, finDate).
 */
export function filtrarCabanasDisponibles({
  habitaciones = [],
  estanciasActivas = [],
  reservas = [],
  inicioDate,
  finDate,
  excluirReservaId = null,
}) {
  return habitaciones.filter((hab) => {
    if (hab.activa === false) return false;
    const cruceEst = estanciasActivas.some(
      (e) =>
        e.habitacionId === hab.id &&
        hayCruceHorarios(inicioDate, finDate, e.horaEntrada, e.horaSalida)
    );
    if (cruceEst) return false;

    return !reservas.some((r) => {
      if (excluirReservaId && r.id === excluirReservaId) return false;
      if (!['pendiente', 'confirmada'].includes(r.estado)) return false;
      if (r.habitacionId !== hab.id) return false;
      return hayCruceHorarios(inicioDate, finDate, r.fechaHoraInicio, r.fechaHoraFin);
    });
  });
}
