const crypto = require('node:crypto');
const admin = require('firebase-admin');
const { onRequest } = require('firebase-functions/v2/https');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const { defineSecret } = require('firebase-functions/params');

admin.initializeApp();
const db = admin.firestore();

const ZAPIER_API_KEY = defineSecret('ZAPIER_API_KEY');

function verificarApiKey(req, res) {
  const recibida = req.get('x-api-key') || req.query.apiKey;
  const esperada = ZAPIER_API_KEY.value();
  if (!esperada || recibida !== esperada) {
    res.status(401).json({ ok: false, mensaje: 'API Key inválida o ausente.' });
    return false;
  }
  return true;
}

function hayCruce(inicioA, finA, inicioB, finB) {
  return inicioA < finB && finA > inicioB;
}

/**
 * POST /verificarDisponibilidad
 * Body: { numeroHabitacion?: number, tipo?: string, fechaHoraInicio: string, fechaHoraFin: string }
 */
exports.verificarDisponibilidad = onRequest(
  { secrets: [ZAPIER_API_KEY], cors: true },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, mensaje: 'Método no permitido' });
    }
    if (!verificarApiKey(req, res)) return;

    try {
      const { numeroHabitacion, tipo, fechaHoraInicio, fechaHoraFin } = req.body || {};
      const inicio = new Date(fechaHoraInicio);
      const fin = new Date(fechaHoraFin);

      if (Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime()) || fin <= inicio) {
        return res.status(400).json({ ok: false, mensaje: 'Rango de fechas inválido.' });
      }

      const resultado = await db.runTransaction(async (tx) => {
        let habQuery = db.collection('habitaciones').where('activa', '==', true);
        if (numeroHabitacion) {
          habQuery = db
            .collection('habitaciones')
            .where('numero', '==', Number(numeroHabitacion));
        } else if (tipo) {
          habQuery = habQuery.where('tipo', '==', tipo);
        }

        const [habSnap, estSnap, resSnap] = await Promise.all([
          tx.get(habQuery),
          tx.get(db.collection('estancias').where('estado', '==', 'activa')),
          tx.get(
            db.collection('reservas').where('estado', 'in', ['pendiente', 'confirmada'])
          ),
        ]);

        const estancias = estSnap.docs.map((d) => d.data());
        const reservas = resSnap.docs.map((d) => d.data());

        const disponibles = [];
        for (const docSnap of habSnap.docs) {
          const hab = docSnap.data();
          const habId = String(hab.numero);

          const chocaEst = estancias.some(
            (e) =>
              e.habitacionId === habId &&
              hayCruce(inicio, fin, e.horaEntrada.toDate(), e.horaSalida.toDate())
          );
          const chocaRes = reservas.some(
            (r) =>
              r.habitacionId === habId &&
              hayCruce(inicio, fin, r.fechaHoraInicio.toDate(), r.fechaHoraFin.toDate())
          );

          if (!chocaEst && !chocaRes) {
            disponibles.push({ numero: hab.numero, tipo: hab.tipo });
          }
        }

        disponibles.sort((a, b) => a.numero - b.numero);
        return {
          disponible: disponibles.length > 0,
          habitacionesDisponibles: disponibles,
        };
      });

      return res.json({ ok: true, ...resultado });
    } catch (error) {
      console.error('Error verificarDisponibilidad:', error);
      return res.status(500).json({ ok: false, mensaje: 'Error interno al verificar.' });
    }
  }
);

/**
 * POST /crearReservaFormulario
 * Crea reserva pendiente con tokenVerificacion dentro de transacción anti doble reserva.
 */
exports.crearReservaFormulario = onRequest(
  { secrets: [ZAPIER_API_KEY], cors: true },
  async (req, res) => {
    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, mensaje: 'Método no permitido' });
    }
    if (!verificarApiKey(req, res)) return;

    try {
      const {
        numeroHabitacion,
        huesped,
        fechaHoraInicio,
        fechaHoraFin,
        tipoTarifa = '2horas',
        tarifa = 0,
        metodoPago = 'efectivo',
      } = req.body || {};

      const habId = String(numeroHabitacion);
      const inicio = new Date(fechaHoraInicio);
      const fin = new Date(fechaHoraFin);

      if (!numeroHabitacion || Number.isNaN(inicio.getTime()) || Number.isNaN(fin.getTime()) || fin <= inicio) {
        return res.status(400).json({ ok: false, mensaje: 'Datos de reserva inválidos.' });
      }

      const tokenVerificacion = crypto.randomUUID();
      const nuevaResRef = db.collection('reservas').doc();

      await db.runTransaction(async (tx) => {
        const habRef = db.collection('habitaciones').doc(habId);
        const [habDoc, estSnap, resSnap] = await Promise.all([
          tx.get(habRef),
          tx.get(
            db
              .collection('estancias')
              .where('habitacionId', '==', habId)
              .where('estado', '==', 'activa')
          ),
          tx.get(
            db
              .collection('reservas')
              .where('habitacionId', '==', habId)
              .where('estado', 'in', ['pendiente', 'confirmada'])
          ),
        ]);

        if (!habDoc.exists) {
          throw new Error(`La cabaña ${habId} no existe.`);
        }

        for (const d of estSnap.docs) {
          const e = d.data();
          if (hayCruce(inicio, fin, e.horaEntrada.toDate(), e.horaSalida.toDate())) {
            throw new Error(`La cabaña ${habId} no está disponible en ese horario.`);
          }
        }
        for (const d of resSnap.docs) {
          const r = d.data();
          if (hayCruce(inicio, fin, r.fechaHoraInicio.toDate(), r.fechaHoraFin.toDate())) {
            throw new Error(`La cabaña ${habId} no está disponible en ese horario.`);
          }
        }

        tx.set(nuevaResRef, {
          habitacionId: habId,
          numeroHabitacion: Number(numeroHabitacion),
          huesped: {
            nombre: String(huesped?.nombre || '').trim(),
            documento: String(huesped?.documento || '').trim(),
            telefono: String(huesped?.telefono || '').trim(),
            correo: String(huesped?.correo || '').trim(),
          },
          fechaHoraInicio: admin.firestore.Timestamp.fromDate(inicio),
          fechaHoraFin: admin.firestore.Timestamp.fromDate(fin),
          tipoTarifa,
          tarifa: Number(tarifa) || 0,
          metodoPago,
          origen: 'google_forms',
          estado: 'pendiente',
          tokenVerificacion,
          fechaCreacion: admin.firestore.FieldValue.serverTimestamp(),
        });
      });

      return res.status(201).json({
        ok: true,
        mensaje: 'Reserva pendiente creada. Falta confirmación del huésped.',
        reservaId: nuevaResRef.id,
        tokenVerificacion,
      });
    } catch (error) {
      return res.status(409).json({ ok: false, mensaje: error.message });
    }
  }
);

/**
 * GET /confirmarReserva?token=...
 * Cambia una reserva pendiente a confirmada cuando el huésped abre el enlace.
 */
exports.confirmarReserva = onRequest(async (req, res) => {
  const token = String(req.query.token || '').trim();
  if (!token) {
    return res.status(400).send('Token de confirmación inválido.');
  }

  try {
    const snap = await db
      .collection('reservas')
      .where('tokenVerificacion', '==', token)
      .limit(1)
      .get();

    if (snap.empty) {
      return res.status(404).send('No se encontró ninguna reserva con ese enlace.');
    }

    const docSnap = snap.docs[0];
    const data = docSnap.data();

    if (data.estado === 'cancelada') {
      return res.status(410).send('Esta reserva expiró o fue cancelada.');
    }

    if (data.estado === 'pendiente') {
      await docSnap.ref.update({ estado: 'confirmada' });
    }

    return res.status(200).send(
      `<h1>¡Reserva confirmada en Motel Las Palmas!</h1><p>Cabaña ${data.numeroHabitacion} reservada para ${data.huesped?.nombre}.</p>`
    );
  } catch (error) {
    console.error('Error confirmarReserva:', error);
    return res.status(500).send('Ocurrió un error al confirmar la reserva.');
  }
});

/**
 * Job programado cada 15 minutos: expira reservas "pendiente" de Google Forms
 * que superen el tiempo configurable sin confirmar (por defecto 60 minutos).
 */
exports.expirarReservasPendientes = onSchedule('every 15 minutes', async () => {
  const cfgSnap = await db.collection('configuracion').doc('general').get();
  const minutosExpiracion = Number(cfgSnap.data()?.minutosExpiracionPendiente) || 60;
  const limite = new Date(Date.now() - minutosExpiracion * 60000);

  const pendientes = await db
    .collection('reservas')
    .where('estado', '==', 'pendiente')
    .where('origen', '==', 'google_forms')
    .where('fechaCreacion', '<=', admin.firestore.Timestamp.fromDate(limite))
    .get();

  const batch = db.batch();
  pendientes.docs.forEach((d) => {
    batch.update(d.ref, { estado: 'cancelada' });
  });
  if (!pendientes.empty) {
    await batch.commit();
  }
});
