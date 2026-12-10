import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { crearErrorNegocio } from '../utils/errores';
import { aDate } from '../utils/fecha';
import { validarDisponibilidadEnTransaccion } from './disponibilidadService';

/**
 * Escucha las reservas en tiempo real (máximo 200 más recientes/próximas).
 */
export function escucharReservas(onData, onError) {
  const q = query(
    collection(db, 'reservas'),
    orderBy('fechaHoraInicio', 'desc'),
    limit(200)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => {
      console.error('Error escuchando reservas:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Crea una reserva verificando dentro de una transacción que no haya cruces.
 */
export async function crearReservaSegura({
  numeroHabitacion,
  huesped,
  fechaHoraInicio,
  fechaHoraFin,
  tipoTarifa,
  tarifa,
  metodoPago,
  minutosAnticipacion = 60,
}) {
  const habId = String(numeroHabitacion);
  const inicioDate = aDate(fechaHoraInicio);
  const finDate = aDate(fechaHoraFin);

  if (!inicioDate || !finDate || finDate <= inicioDate) {
    throw crearErrorNegocio('La hora de fin debe ser posterior a la hora de inicio.');
  }

  const habRef = doc(db, 'habitaciones', habId);
  const nuevaResRef = doc(collection(db, 'reservas'));
  const tokenVerificacion =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

  return runTransaction(db, async (transaction) => {
    const habDoc = await transaction.get(habRef);
    if (!habDoc.exists()) {
      throw crearErrorNegocio(`La cabaña ${habId} no existe.`);
    }

    await validarDisponibilidadEnTransaccion(transaction, {
      habId,
      inicioDate,
      finDate,
    });

    transaction.set(nuevaResRef, {
      habitacionId: habId,
      numeroHabitacion: Number(numeroHabitacion),
      huesped: {
        nombre: String(huesped?.nombre || '').trim(),
        documento: String(huesped?.documento || '').trim(),
        telefono: String(huesped?.telefono || '').trim(),
        correo: String(huesped?.correo || '').trim(),
      },
      fechaHoraInicio: Timestamp.fromDate(inicioDate),
      fechaHoraFin: Timestamp.fromDate(finDate),
      tipoTarifa,
      tarifa: Number(tarifa) || 0,
      metodoPago,
      origen: 'plataforma',
      estado: 'confirmada',
      tokenVerificacion,
      fechaCreacion: serverTimestamp(),
    });

    const minutosParaInicio = (inicioDate.getTime() - Date.now()) / 60000;
    const habData = habDoc.data();
    const estaProxima = minutosParaInicio <= minutosAnticipacion && minutosParaInicio >= -60;
    if (estaProxima && String(habData.estado).toLowerCase() === 'disponible') {
      transaction.update(habRef, {
        estado: 'reservada',
        reservaActualId: nuevaResRef.id,
      });
    } else {
      transaction.update(habRef, { ultimaReservaActualizada: serverTimestamp() });
    }

    return nuevaResRef.id;
  });
}

/**
 * Edita una reserva existente validando cruces en transacción.
 */
export async function editarReservaSegura(
  reservaId,
  { numeroHabitacion, huesped, fechaHoraInicio, fechaHoraFin, tipoTarifa, tarifa, metodoPago }
) {
  const habId = String(numeroHabitacion);
  const inicioDate = aDate(fechaHoraInicio);
  const finDate = aDate(fechaHoraFin);

  if (!inicioDate || !finDate || finDate <= inicioDate) {
    throw crearErrorNegocio('La hora de fin debe ser posterior a la hora de inicio.');
  }

  const resRef = doc(db, 'reservas', reservaId);
  const habRef = doc(db, 'habitaciones', habId);

  return runTransaction(db, async (transaction) => {
    const resDoc = await transaction.get(resRef);
    const habDoc = await transaction.get(habRef);
    if (!resDoc.exists()) throw crearErrorNegocio('La reserva no existe.');
    if (!habDoc.exists()) throw crearErrorNegocio(`La cabaña ${habId} no existe.`);

    await validarDisponibilidadEnTransaccion(transaction, {
      habId,
      inicioDate,
      finDate,
      excluirReservaId: reservaId,
    });

    const anterior = resDoc.data();
    const habAnteriorRef =
      anterior.habitacionId !== habId ? doc(db, 'habitaciones', anterior.habitacionId) : null;
    const habAnteriorDoc = habAnteriorRef ? await transaction.get(habAnteriorRef) : null;

    transaction.update(resRef, {
      habitacionId: habId,
      numeroHabitacion: Number(numeroHabitacion),
      huesped: {
        nombre: String(huesped?.nombre || '').trim(),
        documento: String(huesped?.documento || '').trim(),
        telefono: String(huesped?.telefono || '').trim(),
        correo: String(huesped?.correo || '').trim(),
      },
      fechaHoraInicio: Timestamp.fromDate(inicioDate),
      fechaHoraFin: Timestamp.fromDate(finDate),
      tipoTarifa,
      tarifa: Number(tarifa) || 0,
      metodoPago,
    });

    if (habAnteriorDoc?.exists() && habAnteriorDoc.data().reservaActualId === reservaId) {
      transaction.update(habAnteriorRef, {
        estado: 'disponible',
        reservaActualId: null,
      });
    }
  });
}

/**
 * Cambia el estado de una reserva a cancelada o no_show y libera la cabaña si aplica.
 */
export async function actualizarEstadoReserva(reservaId, numeroHabitacion, nuevoEstado) {
  const resRef = doc(db, 'reservas', reservaId);
  const habRef = doc(db, 'habitaciones', String(numeroHabitacion));

  await runTransaction(db, async (transaction) => {
    const habDoc = await transaction.get(habRef);
    transaction.update(resRef, { estado: nuevoEstado });
    if (habDoc.exists() && habDoc.data().reservaActualId === reservaId) {
      transaction.update(habRef, { estado: 'disponible', reservaActualId: null });
    }
  });
}

/**
 * Promueve una cabaña disponible a estado "reservada" cuando su reserva está próxima.
 */
export async function marcarCabanaReservada(numeroHabitacion, reservaId) {
  await updateDoc(doc(db, 'habitaciones', String(numeroHabitacion)), {
    estado: 'reservada',
    reservaActualId: reservaId,
  });
}
