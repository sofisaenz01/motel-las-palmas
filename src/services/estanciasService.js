import {
  collection,
  doc,
  increment,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { crearErrorNegocio } from '../utils/errores';
import { aDate, hoyBogotaStr } from '../utils/fecha';
import {
  hayCruceHorarios,
  validarDisponibilidadEnTransaccion,
} from './disponibilidadService';

export { hayCruceHorarios };

/**
 * Escucha todas las estancias activas en tiempo real.
 */
export function escucharEstanciasActivas(onData, onError) {
  const q = query(collection(db, 'estancias'), where('estado', '==', 'activa'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    (err) => {
      console.error('Error escuchando estancias activas:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Registra un ingreso de forma atómica dentro de runTransaction verificando
 * que no existan estancias activas ni reservas activas cruzadas en ese horario.
 */
export async function crearEstanciaSegura({
  numeroHabitacion,
  huesped,
  horaEntrada,
  horaSalida,
  tipoTarifa,
  tarifaBase,
  metodoPago,
  turnoId,
  uid,
  reservaId = null,
}) {
  if (!turnoId) {
    throw crearErrorNegocio('Debes abrir un turno de caja antes de registrar un ingreso.');
  }

  const habId = String(numeroHabitacion);
  const entradaDate = aDate(horaEntrada) || new Date();
  const salidaDate = aDate(horaSalida);
  if (!salidaDate || salidaDate <= entradaDate) {
    throw crearErrorNegocio('La hora de salida debe ser posterior a la hora de entrada.');
  }

  const habRef = doc(db, 'habitaciones', habId);
  const turnoRef = doc(db, 'turnos', turnoId);
  const nuevaEstanciaRef = doc(collection(db, 'estancias'));
  const nuevaVentaRef = doc(collection(db, 'ventas'));
  const resumenRef = doc(db, 'resumenDiario', hoyBogotaStr());
  const monto = Number(tarifaBase) || 0;

  return runTransaction(db, async (transaction) => {
    const habDoc = await transaction.get(habRef);
    const turnoDoc = await transaction.get(turnoRef);

    if (!habDoc.exists()) {
      throw crearErrorNegocio(`La cabaña ${habId} no existe.`);
    }
    if (!turnoDoc.exists() || turnoDoc.data().estado !== 'abierto') {
      throw crearErrorNegocio('No hay un turno abierto válido para registrar la venta.');
    }

    await validarDisponibilidadEnTransaccion(transaction, {
      habId,
      inicioDate: entradaDate,
      finDate: salidaDate,
      excluirReservaId: reservaId,
      validarEstanciaActiva: true,
    });

    const reservaDoc = reservaId
      ? await transaction.get(doc(db, 'reservas', reservaId))
      : null;

    const ahoraTs = Timestamp.fromDate(new Date());

    transaction.set(nuevaEstanciaRef, {
      habitacionId: habId,
      numeroHabitacion: Number(numeroHabitacion),
      huesped: {
        nombre: String(huesped?.nombre || '').trim(),
        documento: String(huesped?.documento || '').trim(),
        telefono: String(huesped?.telefono || '').trim(),
        placa: String(huesped?.placa || '').trim().toUpperCase(),
      },
      horaEntrada: Timestamp.fromDate(entradaDate),
      horaSalida: Timestamp.fromDate(salidaDate),
      tipoTarifa,
      tarifaBase: monto,
      extras: [],
      total: monto,
      metodoPago,
      estado: 'activa',
      reservaId: reservaId || null,
      turnoId,
      creadaPor: uid,
      fechaCreacion: serverTimestamp(),
    });

    transaction.set(nuevaVentaRef, {
      estanciaId: nuevaEstanciaRef.id,
      numeroHabitacion: Number(numeroHabitacion),
      monto,
      metodoPago,
      tipo: 'estancia',
      fecha: ahoraTs,
      turnoId,
    });

    transaction.update(habRef, {
      estado: 'ocupada',
      estadiaActualId: nuevaEstanciaRef.id,
      reservaActualId: null,
    });

    if (reservaDoc && reservaDoc.exists()) {
      transaction.update(reservaDoc.ref, { estado: 'completada' });
    }

    transaction.set(
      resumenRef,
      {
        totalIngresos: increment(monto),
        totalEfectivo: increment(metodoPago === 'efectivo' ? monto : 0),
        totalTransferencia: increment(metodoPago === 'transferencia' ? monto : 0),
        cantidadEstancias: increment(1),
      },
      { merge: true }
    );

    transaction.update(turnoRef, {
      totalEfectivoSistema: increment(metodoPago === 'efectivo' ? monto : 0),
      totalTransferenciaSistema: increment(metodoPago === 'transferencia' ? monto : 0),
      cantidadEstancias: increment(1),
    });

    return nuevaEstanciaRef.id;
  });
}
