/**
 * Script de carga inicial (seed) idempotente para las 16 cabañas de Motel Las Palmas.
 *
 * Requisitos:
 * 1. Instalar firebase-admin en la carpeta scripts (o global):
 *    npm install --prefix scripts firebase-admin
 * 2. Descargar la llave de cuenta de servicio desde Firebase Console
 *    (Configuración del proyecto -> Cuentas de servicio -> Generar nueva clave privada)
 *    y guardarla como scripts/serviceAccountKey.json (o definir GOOGLE_APPLICATION_CREDENTIALS).
 * 3. Ejecutar:
 *    node scripts/seed.js
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import admin from 'firebase-admin';

// Configuración editable de las 16 cabañas (SIN campo piso)
const CABANAS_INICIALES = [
  { numero: 1, tipo: 'Triple Estandar' },
  { numero: 2, tipo: 'Doble Estandar' },
  { numero: 3, tipo: 'Doble Estandar' },
  { numero: 4, tipo: 'Doble Estandar' },
  { numero: 5, tipo: 'Doble Estandar' },
  { numero: 6, tipo: 'Triple Estandar' },
  { numero: 7, tipo: 'Doble Estandar' },
  { numero: 8, tipo: 'Doble Estandar' },
  { numero: 9, tipo: 'Doble Estandar' },
  { numero: 10, tipo: 'Doble Estandar' },
  { numero: 11, tipo: 'Doble Estandar' },
  { numero: 12, tipo: 'Doble Estandar' },
  { numero: 13, tipo: 'Doble Estandar' },
  { numero: 14, tipo: 'Doble Estandar' },
  { numero: 15, tipo: 'Doble Estandar' },
  { numero: 16, tipo: 'Doble Estandar' },
];

const ESTADOS_PROTEGIDOS = new Set(['ocupada', 'limpieza', 'reservada']);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const localKeyPath = path.join(__dirname, 'serviceAccountKey.json');

if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
} else if (fs.existsSync(localKeyPath)) {
  const serviceAccount = JSON.parse(fs.readFileSync(localKeyPath, 'utf8'));
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
} else {
  console.error(
    'No se encontró serviceAccountKey.json en scripts/ ni la variable GOOGLE_APPLICATION_CREDENTIALS.'
  );
  process.exit(1);
}

const db = admin.firestore();

async function ejecutarSeed() {
  console.log('Iniciando seed idempotente de las 16 cabañas...');

  for (const cabana of CABANAS_INICIALES) {
    const docId = String(cabana.numero);
    const ref = db.collection('habitaciones').doc(docId);
    const snap = await ref.get();
    const existente = snap.exists ? snap.data() : {};

    const estadoNormalizado = existente.estado
      ? String(existente.estado).trim().toLowerCase()
      : '';

    // Nunca pisar el estado si está ocupada, en limpieza o reservada
    const estadoFinal = ESTADOS_PROTEGIDOS.has(estadoNormalizado)
      ? estadoNormalizado
      : 'disponible';

    const payload = {
      numero: cabana.numero,
      tipo: cabana.tipo,
      estado: estadoFinal,
      activa: existente.activa !== undefined ? Boolean(existente.activa) : true,
      estadiaActualId:
        existente.estadiaActualId !== undefined ? existente.estadiaActualId : null,
      reservaActualId:
        existente.reservaActualId !== undefined ? existente.reservaActualId : null,
    };

    await ref.set(payload, { merge: true });
    console.log(`Cabaña ${docId} (${cabana.tipo}) -> estado: ${estadoFinal}`);
  }

  console.log('Seed completado con éxito.');
}

ejecutarSeed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Error ejecutando seed:', err);
    process.exit(1);
  });
