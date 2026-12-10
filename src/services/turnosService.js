import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { crearErrorNegocio } from '../utils/errores';

/**
 * Escucha en tiempo real el turno abierto actual (si existe).
 */
export function escucharTurnoAbierto(onData, onError) {
  const q = query(
    collection(db, 'turnos'),
    where('estado', '==', 'abierto'),
    limit(1)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onData(null);
        return;
      }
      const docSnap = snapshot.docs[0];
      onData({ id: docSnap.id, ...docSnap.data() });
    },
    (err) => {
      console.error('Error escuchando turno abierto:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Abre un nuevo turno de caja si no hay ninguno abierto.
 */
export async function abrirTurno({ uid, email, efectivoInicial }) {
  const existentes = await getDocs(
    query(collection(db, 'turnos'), where('estado', '==', 'abierto'), limit(1))
  );
  if (!existentes.empty) {
    throw crearErrorNegocio('Ya existe un turno abierto en este momento.');
  }

  const montoInicial = Math.max(0, Number(efectivoInicial) || 0);
  const nuevoTurnoRef = doc(collection(db, 'turnos'));

  await runTransaction(db, async (transaction) => {
    transaction.set(nuevoTurnoRef, {
      empleadoId: uid,
      empleadoEmail: email || '',
      inicio: serverTimestamp(),
      fin: null,
      estado: 'abierto',
      efectivoInicial: montoInicial,
      totalEfectivoSistema: 0,
      totalTransferenciaSistema: 0,
      cantidadEstancias: 0,
      efectivoContado: 0,
      diferencia: 0,
      observaciones: '',
    });
  });

  return nuevoTurnoRef.id;
}

/**
 * Cierra el turno abierto calculando la diferencia exacta de caja.
 * Un turno cerrado es inmutable (no se reabre ni modifica).
 */
export async function cerrarTurno({ turnoId, efectivoContado, observaciones }) {
  const turnoRef = doc(db, 'turnos', turnoId);
  const contado = Math.max(0, Number(efectivoContado) || 0);

  return runTransaction(db, async (transaction) => {
    const snap = await transaction.get(turnoRef);
    if (!snap.exists()) {
      throw crearErrorNegocio('El turno seleccionado no existe.');
    }
    const turno = snap.data();
    if (turno.estado === 'cerrado') {
      throw crearErrorNegocio('Este turno ya fue cerrado y no puede modificarse.');
    }

    const esperado =
      Number(turno.efectivoInicial || 0) + Number(turno.totalEfectivoSistema || 0);
    const diferencia = contado - esperado;

    transaction.update(turnoRef, {
      estado: 'cerrado',
      fin: serverTimestamp(),
      efectivoContado: contado,
      diferencia,
      observaciones: String(observaciones || '').trim(),
    });

    return { esperado, contado, diferencia };
  });
}

/**
 * Obtiene el historial de cierres de caja recientes.
 */
export async function obtenerHistorialTurnos(limite = 30) {
  const q = query(
    collection(db, 'turnos'),
    orderBy('inicio', 'desc'),
    limit(limite)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
