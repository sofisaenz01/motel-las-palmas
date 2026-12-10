# Motel Las Palmas - Sistema de Control

Aplicación web para la operación en tiempo real de las **16 cabañas independientes** de **Motel Las Palmas** (zona horaria fija `America/Bogota`, moneda `COP`).

## Requisitos previos
- Node.js 20+
- npm 10+
- Firebase CLI (`npm install -g firebase-tools`) para despliegue y reglas.

## 1. Instalación y ejecución en local
```bash
npm install
npm run dev
```
La aplicación se abrirá en `http://localhost:5173`.

> **Sonido de alertas**: puedes colocar un archivo personalizado en `public/alerta.mp3`. Si no existe, la aplicación genera automáticamente el tono de alerta usando Web Audio API.

## 2. Cargar las 16 cabañas (Script Seed)
El archivo [`scripts/seed.js`](scripts/seed.js) crea o completa de forma idempotente las cabañas `1` a `16` (`Triple Estandar` para las cabañas 1 y 6; `Doble Estandar` para las demás), **sin** crear el campo `piso` y **sin** sobrescribir estados activos (`ocupada`, `limpieza`, `reservada`).

1. Instala `firebase-admin`:
   ```bash
   npm install --prefix scripts firebase-admin
   ```
2. Descarga la llave privada de cuenta de servicio desde **Firebase Console → Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada** y guárdala en `scripts/serviceAccountKey.json` (no la subas al repositorio).
3. Ejecuta el seed:
   ```bash
   node scripts/seed.js
   ```

## 3. Editar tarifas y configuración desde Firebase Console
En Firestore, colección `configuracion`, documento `general`:
- `tarifa1hora`: tarifa de 1 hora (ej. `25000`)
- `tarifa2hora`: tarifa de 2 horas (ej. `30000`)
- `tarifaAmanecida`: tarifa de amanecida (ej. `50000`)
- `tarifaHoraAdicional`: valor de cada hora extra (ej. `15000`)
- `horaInicioAmanecida`: hora inicio amanecida (ej. `"18:00"`)
- `horaFinAmanecida`: hora fin amanecida (ej. `"08:00"` o `"8:00"`)
- `minutosamarillo`: umbral amarillo del semáforo en minutos (ej. `30`)
- `minutosrojo`: umbral rojo del semáforo y alerta sonora en minutos (ej. `10`)
- `toleranciaReservaMinutos`: minutos de espera antes de alertar `no_show` (ej. `15`)

## 4. Despliegue a Firebase Hosting y Firestore
1. Inicia sesión y selecciona el proyecto:
   ```bash
   firebase login
   firebase use palmasbd-9762d
   ```
2. Compila la aplicación y despliega Hosting, reglas e índices:
   ```bash
   npm run build
   firebase deploy --only hosting,firestore
   ```

## 5. Fase 2: Integración Google Forms + Zapier (`functions/`)
La carpeta [`functions/`](functions/index.js) deja listos los endpoints HTTP v2 y el job de expiración:

- `POST /verificarDisponibilidad`: recibe `{ numeroHabitacion o tipo, fechaHoraInicio, fechaHoraFin }` y responde `{ ok, disponible, habitacionesDisponibles }`.
- `POST /crearReservaFormulario`: crea una reserva con `origen: "google_forms"`, `estado: "pendiente"` y `tokenVerificacion` dentro de una transacción anti doble reserva.
- `GET /confirmarReserva?token=...`: confirma la reserva cuando el huésped hace clic en el enlace del correo.
- `expirarReservasPendientes`: cancela automáticamente reservas pendientes sin confirmar tras `minutosExpiracionPendiente` (por defecto 60 min).

### Configurar secreto y desplegar funciones
```bash
cd functions
npm install
firebase functions:secrets:set ZAPIER_API_KEY
cd ..
firebase deploy --only functions
```

### Flujo recomendado en Zapier
1. **Trigger**: Nueva respuesta en Google Forms (nombre, documento, teléfono, correo, fecha/hora inicio, duración/tipo, cabaña o tipo deseado).
2. **Action 1 (Webhooks by Zapier - POST)** a `/verificarDisponibilidad` con cabecera `x-api-key: <ZAPIER_API_KEY>`.
3. **Filter / Path**:
   - **Si `disponible == true`**:
     - **Action 2 (POST)** a `/crearReservaFormulario` con cabecera `x-api-key: <ZAPIER_API_KEY>`.
     - **Action 3 (Gmail/Email)**: enviar correo al huésped con el enlace `https://<tu-region>-palmasbd-9762d.cloudfunctions.net/confirmarReserva?token={{tokenVerificacion}}` para confirmar su reserva antes de que expire.
   - **Si `disponible == false`**:
     - **Action (Gmail/Email)**: enviar correo amable indicando que la cabaña no está disponible en ese horario e invitando a elegir otra hora.
