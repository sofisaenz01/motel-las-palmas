import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Escucha en tiempo real las 16 cabañas ordenadas numéricamente por `numero` (1 a 16).
 */
export function escucharHabitaciones(onData, onError) {
  const colRef = collection(db, 'habitaciones');
  return onSnapshot(
    colRef,
    (snapshot) => {
      const lista = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          numero: Number(data.numero ?? d.id),
          estado: String(data.estado || 'disponible').toLowerCase(),
        };
      });
      // Orden numérico estricto para que la 2 vaya antes que la 10
      lista.sort((a, b) => a.numero - b.numero);
      onData(lista);
    },
    (err) => {
      console.error('Error escuchando habitaciones:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Marca una cabaña en limpieza o reservada como disponible.
 */
export async function marcarCabanaDisponible(numeroHabitacion) {
  const habRef = doc(db, 'habitaciones', String(numeroHabitacion));
  await updateDoc(habRef, {
    estado: 'disponible',
    estadiaActualId: null,
    reservaActualId: null,
  });
}
