import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { parseHoraMinuto } from '../utils/fecha';

export const CONFIG_POR_DEFECTO = {
  horaInicioAmanecida: '18:00',
  horaFinAmanecida: '08:00',
  minutosAmarillo: 30,
  minutosRojo: 10,
  tarifa1hora: 25000,
  tarifa2hora: 30000,
  tarifaAmanecida: 50000,
  tarifaHoraAdicional: 15000,
  toleranciaReservaMinutos: 15,
  minutosAnticipacionReserva: 60,
};

/**
 * Busca un campo tolerando variaciones de mayúsculas/minúsculas en Firestore.
 */
function leerCampoInsensible(data, posiblesClaves, defecto) {
  if (!data) return defecto;
  const mapaLower = {};
  for (const [k, v] of Object.entries(data)) {
    mapaLower[k.toLowerCase()] = v;
  }
  for (const clave of posiblesClaves) {
    if (data[clave] !== undefined && data[clave] !== null) return data[clave];
    const lower = clave.toLowerCase();
    if (mapaLower[lower] !== undefined && mapaLower[lower] !== null) {
      return mapaLower[lower];
    }
  }
  return defecto;
}

/**
 * Normaliza configuracion/general a camelCase internos con valores seguros.
 */
export function normalizarConfig(data = {}) {
  const rawInicio = leerCampoInsensible(
    data,
    ['horaInicioAmanecida', 'horainicioamanecida'],
    CONFIG_POR_DEFECTO.horaInicioAmanecida
  );
  const rawFin = leerCampoInsensible(
    data,
    ['horaFinAmanecida', 'horafinamanecida'],
    CONFIG_POR_DEFECTO.horaFinAmanecida
  );

  return {
    horaInicioAmanecida: parseHoraMinuto(rawInicio, CONFIG_POR_DEFECTO.horaInicioAmanecida)
      .normalizada,
    horaFinAmanecida: parseHoraMinuto(rawFin, CONFIG_POR_DEFECTO.horaFinAmanecida).normalizada,
    minutosAmarillo: Number(
      leerCampoInsensible(
        data,
        ['minutosAmarillo', 'minutosamarillo'],
        CONFIG_POR_DEFECTO.minutosAmarillo
      )
    ),
    minutosRojo: Number(
      leerCampoInsensible(
        data,
        ['minutosRojo', 'minutosrojo'],
        CONFIG_POR_DEFECTO.minutosRojo
      )
    ),
    tarifa1hora: Number(
      leerCampoInsensible(
        data,
        ['tarifa1hora', 'tarifa1Hora'],
        CONFIG_POR_DEFECTO.tarifa1hora
      )
    ),
    tarifa2hora: Number(
      leerCampoInsensible(
        data,
        ['tarifa2hora', 'tarifa2Hora', 'tarifa2horas'],
        CONFIG_POR_DEFECTO.tarifa2hora
      )
    ),
    tarifaAmanecida: Number(
      leerCampoInsensible(
        data,
        ['tarifaAmanecida', 'tarifaamanecida'],
        CONFIG_POR_DEFECTO.tarifaAmanecida
      )
    ),
    tarifaHoraAdicional: Number(
      leerCampoInsensible(
        data,
        ['tarifaHoraAdicional', 'tarifahoraadicional'],
        CONFIG_POR_DEFECTO.tarifaHoraAdicional
      )
    ),
    toleranciaReservaMinutos: Number(
      leerCampoInsensible(
        data,
        ['toleranciaReservaMinutos', 'toleranciareservaminutos'],
        CONFIG_POR_DEFECTO.toleranciaReservaMinutos
      )
    ),
    minutosAnticipacionReserva: Number(
      leerCampoInsensible(
        data,
        ['minutosAnticipacionReserva'],
        CONFIG_POR_DEFECTO.minutosAnticipacionReserva
      )
    ),
  };
}

/**
 * Lee configuracion/general de Firestore y devuelve la configuración normalizada.
 */
export async function getConfig() {
  try {
    const snap = await getDoc(doc(db, 'configuracion', 'general'));
    if (!snap.exists()) {
      return { ...CONFIG_POR_DEFECTO };
    }
    return normalizarConfig(snap.data());
  } catch (error) {
    console.error('Error al cargar configuracion/general:', error);
    return { ...CONFIG_POR_DEFECTO };
  }
}
