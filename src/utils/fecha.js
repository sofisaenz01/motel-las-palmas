export const ZONA_HORARIA = 'America/Bogota';

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Convierte Timestamp de Firestore, Date, número o string a instancia Date válida.
 */
export function aDate(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
  if (typeof valor.toDate === 'function') return valor.toDate();
  if (typeof valor.seconds === 'number') return new Date(valor.seconds * 1000);
  const parsed = new Date(valor);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Extrae las partes de fecha/hora en la zona horaria fija America/Bogota.
 */
export function obtenerPartesBogota(fecha = new Date()) {
  const date = aDate(fecha) || new Date();
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const partes = formatter.formatToParts(date);
  const mapa = {};
  for (const p of partes) {
    if (p.type !== 'literal') mapa[p.type] = p.value;
  }
  const hour = mapa.hour === '24' ? '00' : mapa.hour;
  return {
    year: Number(mapa.year),
    month: Number(mapa.month),
    day: Number(mapa.day),
    hour: Number(hour),
    minute: Number(mapa.minute),
    second: Number(mapa.second),
    fechaStr: `${mapa.year}-${mapa.month}-${mapa.day}`,
    horaStr: `${hour}:${mapa.minute}`,
  };
}

export function hoyBogotaStr() {
  return obtenerPartesBogota(new Date()).fechaStr;
}

export function formatearFechaBogotaStr(fecha) {
  const d = aDate(fecha);
  if (!d) return '';
  return obtenerPartesBogota(d).fechaStr;
}

/**
 * Normaliza cadenas de hora como "8:00" o "08:00" a { hora, minuto, normalizada }.
 */
export function parseHoraMinuto(valor, defecto = '08:00') {
  const texto = String(valor || defecto).trim();
  const match = texto.match(/^(\d{1,2}):(\d{1,2})/);
  if (!match) {
    const [dh, dm] = defecto.split(':').map(Number);
    return { hora: dh, minuto: dm, normalizada: `${pad2(dh)}:${pad2(dm)}` };
  }
  const hora = Math.min(23, Math.max(0, Number(match[1])));
  const minuto = Math.min(59, Math.max(0, Number(match[2])));
  return { hora, minuto, normalizada: `${pad2(hora)}:${pad2(minuto)}` };
}

/**
 * Construye un Date exacto en America/Bogota (UTC-05:00 sin horario de verano).
 */
export function construirFechaBogota(fechaYYYYMMDD, horaHHMM) {
  const { normalizada } = parseHoraMinuto(horaHHMM, '00:00');
  return new Date(`${fechaYYYYMMDD}T${normalizada}:00-05:00`);
}

export function sumarDiasBogotaStr(fechaYYYYMMDD, dias) {
  const base = construirFechaBogota(fechaYYYYMMDD, '12:00');
  base.setUTCDate(base.getUTCDate() + dias);
  return obtenerPartesBogota(base).fechaStr;
}

export function ultimosNDiasBogota(n = 7) {
  const hoy = hoyBogotaStr();
  const lista = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    lista.push(sumarDiasBogotaStr(hoy, -i));
  }
  return lista;
}

/**
 * Devuelve los días YYYY-MM-DD desde el lunes de la semana actual hasta hoy (America/Bogota).
 */
export function diasSemanaActualBogota() {
  const hoy = hoyBogotaStr();
  const d = construirFechaBogota(hoy, '12:00');
  const diaSemana = d.getUTCDay(); // 0=domingo, 1=lunes...
  const diasDesdeLunes = diaSemana === 0 ? 6 : diaSemana - 1;
  const lista = [];
  for (let i = diasDesdeLunes; i >= 0; i -= 1) {
    lista.push(sumarDiasBogotaStr(hoy, -i));
  }
  return lista;
}

/**
 * Devuelve los días YYYY-MM-DD desde el día 1 del mes actual hasta hoy (America/Bogota).
 */
export function diasMesActualBogota() {
  const { year, month, day } = obtenerPartesBogota(new Date());
  const prefijo = `${year}-${pad2(month)}-`;
  const lista = [];
  for (let i = 1; i <= day; i += 1) {
    lista.push(`${prefijo}${pad2(i)}`);
  }
  return lista;
}

export function formatearHora(fecha) {
  const d = aDate(fecha);
  if (!d) return '--:--';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatearHoraInput(fecha) {
  const d = aDate(fecha);
  if (!d) return '';
  return obtenerPartesBogota(d).horaStr;
}

export function formatearFechaHora(fecha) {
  const d = aDate(fecha);
  if (!d) return '--';
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(d);
}

export function formatearFechaCorta(fechaYYYYMMDD) {
  if (!fechaYYYYMMDD) return '';
  const d = construirFechaBogota(fechaYYYYMMDD, '12:00');
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_HORARIA,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(d);
}
