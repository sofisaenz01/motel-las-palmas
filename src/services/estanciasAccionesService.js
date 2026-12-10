import {
  collection,
  doc,
  getDocs,
  increment,
  query,
  runTransaction,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { crearErrorNegocio } from '../utils/errores';
import { aDate, hoyBogotaStr } from '../utils/fecha';
import { calcularMontoHorasAdicionales, calcularTotalEstancia } from '../utils/tarifas';
import { hayCruceHorarios } from './estanciasService';

/**
 * Extiende el tiempo de una estancia activa, suma la venta tipo "extension"
 * y actualiza resumenDiario y turno actual de forma atómica.
 */
export async function extenderEstancia({
  estanciaId,
  horasAdicionales,
  metodoPago,
  config,
  turnoId,
}) {
  if (!turnoId) {
    throw crearErrorNegocio('Debes abrir un turno de caja para registrar una extensión.');
  }
  const horas = Math.max(1, Number(horasAdicionales) || 1);
  const montoExtra = calcularMontoHorasAdicionales(horas, config);
  const estRef = doc(db, 'estancias', estanciaId);
  const turnoRef = doc(db, 'turnos', turnoId);
  const nuevaVentaRef = doc(collection(db, 'ventas'));
  const resumenRef = doc(db, 'resumenDiario', hoyBogotaStr());

  return runTransaction(db, async (transaction) => {
    const estSnap = await transaction.get(estRef);
    const turnoSnap = await transaction.get(turnoRef);

    if (!estSnap.exists()) {
      throw crearErrorNegocio('La estancia ya no existe.');
    }
    const estancia = estSnap.data();
    if (estancia.estado !== 'activa') {
      throw crearErrorNegocio('Solo se puede extender una estancia activa.');
    }
    if (!turnoSnap.exists() || turnoSnap.data().estado !== 'abierto') {
      throw crearErrorNegocio('No hay un turno abierto válido para registrar la extensión.');
    }

    const salidaActual = aDate(estancia.horaSalida) || new Date();
    const nuevaSalida = new Date(salidaActual.getTime() + horas * 3600 * 1000);

    // Verificar que la extensión no choque con una reserva próxima en la misma cabaña
    const resSnap = await getDocs(
      query(
        collection(db, 'reservas'),
        where('habitacionId', '==', estancia.habitacionId),
        where('estado', 'in', ['pendiente', 'confirmada'])
      )
    );
    const resDocs = await Promise.all(resSnap.docs.map((d) => transaction.get(d.ref)));
    for (const d of resDocs) {
      if (!d.exists()) continue;
      const r = d.data();
      if (
        ['pendiente', 'confirmada'].includes(r.estado) &&
        hayCruceHorarios(salidaActual, nuevaSalida, r.fechaHoraInicio, r.fechaHoraFin)
      ) {
        throw crearErrorNegocio(
          `No es posible extender: la cabaña ${estancia.numeroHabitacion} tiene una reserva en ese horario.`
        );
      }
    }

    const ahoraTs = Timestamp.fromDate(new Date());
    const nuevoExtra = { horas, monto: montoExtra, fecha: ahoraTs };
    const extrasActualizados = [...(estancia.extras || []), nuevoExtra];
    const nuevoTotal = calcularTotalEstancia(estancia.tarifaBase, extrasActualizados);
    const pagoFinal = metodoPago || estancia.metodoPago;

    transaction.update(estRef, {
      horaSalida: Timestamp.fromDate(nuevaSalida),
      extras: extrasActualizados,
      total: nuevoTotal,
    });

    transaction.set(nuevaVentaRef, {
      estanciaId,
      numeroHabitacion: estancia.numeroHabitacion,
      monto: montoExtra,
      metodoPago: pagoFinal,
      tipo: 'extension',
      fecha: ahoraTs,
      turnoId,
    });

    transaction.set(
      resumenRef,
      {
        totalIngresos: increment(montoExtra),
        totalEfectivo: increment(pagoFinal === 'efectivo' ? montoExtra : 0),
        totalTransferencia: increment(pagoFinal === 'transferencia' ? montoExtra : 0),
      },
      { merge: true }
    );

    transaction.update(turnoRef, {
      totalEfectivoSistema: increment(pagoFinal === 'efectivo' ? montoExtra : 0),
      totalTransferenciaSistema: increment(pagoFinal === 'transferencia' ? montoExtra : 0),
    });

    return { nuevoTotal, nuevaSalida, montoExtra };
  });
}

/**
 * Edita hora de salida, tarifa o método de pago en una estancia activa.
 * Si cambia el monto total, crea una venta tipo "ajuste" con la diferencia
 * sin modificar la venta original.
 */
export async function actualizarEstancia({
  estanciaId,
  nuevaHoraSalida,
  nuevoTipoTarifa,
  nuevaTarifaBase,
  nuevoMetodoPago,
  turnoId,
}) {
  const estRef = doc(db, 'estancias', estanciaId);
  const salidaDate = aDate(nuevaHoraSalida);
  if (!salidaDate) {
    throw crearErrorNegocio('La hora de salida ingresada no es válida.');
  }

  return runTransaction(db, async (transaction) => {
    const estSnap = await transaction.get(estRef);
    if (!estSnap.exists()) {
      throw crearErrorNegocio('La estancia no existe.');
    }
    const estancia = estSnap.data();
    if (estancia.estado !== 'activa') {
      throw crearErrorNegocio('Solo se pueden editar estancias activas.');
    }

    const baseNueva = Math.max(0, Number(nuevaTarifaBase) || 0);
    const nuevoTotal = calcularTotalEstancia(baseNueva, estancia.extras || []);
    const anteriorTotal = Number(estancia.total) || 0;
    const diferencia = nuevoTotal - anteriorTotal;
    const pagoNuevo = nuevoMetodoPago || estancia.metodoPago;
    const pagoAnterior = estancia.metodoPago;
    const turnoDestinoId = turnoId || estancia.turnoId;
    const turnoRef = turnoDestinoId ? doc(db, 'turnos', turnoDestinoId) : null;
    const turnoSnap = turnoRef ? await transaction.get(turnoRef) : null;
    const resumenRef = doc(db, 'resumenDiario', hoyBogotaStr());

    transaction.update(estRef, {
      horaSalida: Timestamp.fromDate(salidaDate),
      tipoTarifa: nuevoTipoTarifa || estancia.tipoTarifa,
      tarifaBase: baseNueva,
      total: nuevoTotal,
      metodoPago: pagoNuevo,
    });

    if (diferencia !== 0) {
      if (!turnoSnap || !turnoSnap.exists() || turnoSnap.data().estado !== 'abierto') {
        throw crearErrorNegocio(
          'Necesitas un turno abierto para registrar el ajuste de tarifa.'
        );
      }
      const ajusteVentaRef = doc(collection(db, 'ventas'));
      transaction.set(ajusteVentaRef, {
        estanciaId,
        numeroHabitacion: estancia.numeroHabitacion,
        monto: diferencia,
        metodoPago: pagoNuevo,
        tipo: 'ajuste',
        fecha: Timestamp.fromDate(new Date()),
        turnoId: turnoDestinoId,
      });

      transaction.set(
        resumenRef,
        {
          totalIngresos: increment(diferencia),
          totalEfectivo: increment(pagoNuevo === 'efectivo' ? diferencia : 0),
          totalTransferencia: increment(pagoNuevo === 'transferencia' ? diferencia : 0),
        },
        { merge: true }
      );

      transaction.update(turnoRef, {
        totalEfectivoSistema: increment(pagoNuevo === 'efectivo' ? diferencia : 0),
        totalTransferenciaSistema: increment(pagoNuevo === 'transferencia' ? diferencia : 0),
      });
    } else if (pagoNuevo !== pagoAnterior && turnoSnap?.exists() && turnoSnap.data().estado === 'abierto') {
      // Rebalancea efectivo/transferencia si se corrigió el método de pago sin cambiar el valor
      const deltaEfec = pagoNuevo === 'efectivo' ? anteriorTotal : -anteriorTotal;
      const deltaTrans = pagoNuevo === 'transferencia' ? anteriorTotal : -anteriorTotal;
      transaction.set(
        resumenRef,
        {
          totalEfectivo: increment(deltaEfec),
          totalTransferencia: increment(deltaTrans),
        },
        { merge: true }
      );
      transaction.update(turnoRef, {
        totalEfectivoSistema: increment(deltaEfec),
        totalTransferenciaSistema: increment(deltaTrans),
      });
    }

    return { nuevoTotal, diferencia };
  });
}

/**
 * Libera una cabaña ocupada: finaliza la estancia y deja la cabaña en estado "limpieza".
 */
export async function finalizarEstancia({ estanciaId, numeroHabitacion }) {
  const habRef = doc(db, 'habitaciones', String(numeroHabitacion));
  const estRef = estanciaId ? doc(db, 'estancias', estanciaId) : null;

  return runTransaction(db, async (transaction) => {
    const habSnap = await transaction.get(habRef);
    const estSnap = estRef ? await transaction.get(estRef) : null;

    if (!habSnap.exists()) {
      throw crearErrorNegocio(`La cabaña ${numeroHabitacion} no existe.`);
    }
    if (estSnap && estSnap.exists()) {
      transaction.update(estRef, { estado: 'finalizada' });
    }
    transaction.update(habRef, {
      estado: 'limpieza',
      estadiaActualId: null,
    });
  });
}
