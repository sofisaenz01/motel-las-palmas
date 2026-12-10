import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { construirFechaBogota } from '../utils/fecha';

/**
 * Escucha en tiempo real los documentos de resumenDiario para una lista de fechas (ej. últimos 7 días).
 * Evita recorrer toda la colección de ventas desde el Dashboard.
 */
export function escucharResumenDias(fechasYYYYMMDD = [], onData) {
  const mapa = {};
  const unsubs = fechasYYYYMMDD.map((fecha) => {
    const ref = doc(db, 'resumenDiario', fecha);
    return onSnapshot(
      ref,
      (snap) => {
        mapa[fecha] = snap.exists()
          ? snap.data()
          : { totalIngresos: 0, totalEfectivo: 0, totalTransferencia: 0, cantidadEstancias: 0 };
        onData({ ...mapa });
      },
      (err) => {
        console.error(`Error leyendo resumenDiario/${fecha}:`, err);
      }
    );
  });

  return () => unsubs.forEach((u) => u());
}

/**
 * Lee resumenDiario de un rango de fechas (ej. mes actual) de forma puntual.
 */
export async function obtenerResumenPorFechas(fechasYYYYMMDD = []) {
  const docs = await Promise.all(
    fechasYYYYMMDD.map((f) => getDoc(doc(db, 'resumenDiario', f)))
  );
  return docs.reduce(
    (acc, snap) => {
      if (!snap.exists()) return acc;
      const d = snap.data();
      acc.totalIngresos += Number(d.totalIngresos) || 0;
      acc.totalEfectivo += Number(d.totalEfectivo) || 0;
      acc.totalTransferencia += Number(d.totalTransferencia) || 0;
      acc.cantidadEstancias += Number(d.cantidadEstancias) || 0;
      return acc;
    },
    { totalIngresos: 0, totalEfectivo: 0, totalTransferencia: 0, cantidadEstancias: 0 }
  );
}

/**
 * Consulta ventas filtradas por rango de fechas (America/Bogota), con límite seguro.
 * Los filtros adicionales de método de pago y cabaña se aplican en memoria sobre el rango consultado
 * para evitar explosión de índices compuestos.
 */
export async function obtenerVentasPorRango({ fechaDesde, fechaHasta, limite = 500 }) {
  const inicio = construirFechaBogota(fechaDesde, '00:00');
  const fin = construirFechaBogota(fechaHasta, '23:59');
  fin.setSeconds(59, 999);

  const q = query(
    collection(db, 'ventas'),
    where('fecha', '>=', Timestamp.fromDate(inicio)),
    where('fecha', '<=', Timestamp.fromDate(fin)),
    orderBy('fecha', 'desc'),
    limit(limite)
  );

  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
