import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { crearErrorNegocio } from '../utils/errores';
import { aDate } from '../utils/fecha';

/**
 * Verifica si dos intervalos [inicioA, finA) y [inicioB, finB) se cruzan.
 */
export function hayCruceHorarios(inicioA, finA, inicioB, finB) {
  const aIni = aDate(inicioA)?.getTime();
  const aFin = aDate(finA)?.getTime();
  const bIni = aDate(inicioB)?.getTime();
  const bFin = aDate(finB)?.getTime();
  if (!aIni || !aFin || !bIni || !bFin) return false;
  return aIni < bFin && aFin > bIni;
}

/**
 * Lee bajo transacción las estancias activas y reservas activas de una cabaña
 * y valida que no exista cruce de horarios con [inicioDate, finDate).
 */
export async function validarDisponibilidadEnTransaccion(
  transaction,
  { habId, inicioDate, finDate, excluirReservaId = null, validarEstanciaActiva = false }
) {
  const estSnap = await getDocs(
    query(
      collection(db, 'estancias'),
      where('habitacionId', '==', habId),
      where('estado', '==', 'activa')
    )
  );
  const resSnap = await getDocs(
    query(
      collection(db, 'reservas'),
      where('habitacionId', '==', habId),
      where('estado', 'in', ['pendiente', 'confirmada'])
    )
  );

  const estDocs = await Promise.all(estSnap.docs.map((d) => transaction.get(d.ref)));
  const resDocs = await Promise.all(resSnap.docs.map((d) => transaction.get(d.ref)));

  for (const d of estDocs) {
    if (!d.exists()) continue;
    const e = d.data();
    if (e.estado !== 'activa') continue;
    if (validarEstanciaActiva) {
      throw crearErrorNegocio(`La cabaña ${habId} ya tiene una estancia activa.`);
    }
    if (hayCruceHorarios(inicioDate, finDate, e.horaEntrada, e.horaSalida)) {
      throw crearErrorNegocio(`La cabaña ${habId} no está disponible en ese horario.`);
    }
  }

  for (const d of resDocs) {
    if (!d.exists()) continue;
    if (excluirReservaId && d.id === excluirReservaId) continue;
    const r = d.data();
    if (
      ['pendiente', 'confirmada'].includes(r.estado) &&
      hayCruceHorarios(inicioDate, finDate, r.fechaHoraInicio, r.fechaHoraFin)
    ) {
      throw crearErrorNegocio(`La cabaña ${habId} no está disponible en ese horario.`);
    }
  }
}
