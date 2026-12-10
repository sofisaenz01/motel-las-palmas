import {
  aDate,
  construirFechaBogota,
  obtenerPartesBogota,
  parseHoraMinuto,
  sumarDiasBogotaStr,
} from './fecha';

export const ETIQUETAS_TARIFA = {
  '1hora': '1 hora',
  '2horas': '2 horas',
  amanecida: 'Amanecida',
};

/**
 * Calcula la tarifa base leyendo exclusivamente de configuracion/general normalizada.
 */
export function calcularTarifaBase(tipoTarifa, config) {
  if (!config) return 0;
  switch (tipoTarifa) {
    case '1hora':
      return Number(config.tarifa1hora) || 0;
    case '2horas':
      return Number(config.tarifa2hora) || 0;
    case 'amanecida':
      return Number(config.tarifaAmanecida) || 0;
    default:
      return 0;
  }
}

/**
 * Calcula el monto de horas adicionales según tarifaHoraAdicional.
 */
export function calcularMontoHorasAdicionales(horas, config) {
  const cantidad = Math.max(0, Number(horas) || 0);
  const valorHora = Number(config?.tarifaHoraAdicional) || 0;
  return cantidad * valorHora;
}

/**
 * Calcula el total de una estancia sumando tarifa base + extensiones.
 */
export function calcularTotalEstancia(tarifaBase, extras = []) {
  const base = Number(tarifaBase) || 0;
  const sumaExtras = Array.isArray(extras)
    ? extras.reduce((acc, item) => acc + (Number(item?.monto) || 0), 0)
    : 0;
  return base + sumaExtras;
}

/**
 * Calcula la hora de salida por defecto según el tipo de tarifa y hora de entrada.
 * Si es amanecida: sale a horaFinAmanecida del día siguiente, o del mismo día si entra de madrugada
 * antes de horaFinAmanecida.
 */
export function calcularHoraSalidaPorDefecto(tipoTarifa, horaEntrada, config) {
  const entrada = aDate(horaEntrada) || new Date();

  if (tipoTarifa === '1hora') {
    return new Date(entrada.getTime() + 60 * 60 * 1000);
  }
  if (tipoTarifa === '2horas') {
    return new Date(entrada.getTime() + 2 * 60 * 60 * 1000);
  }
  if (tipoTarifa === 'amanecida') {
    const partesEntrada = obtenerPartesBogota(entrada);
    const fin = parseHoraMinuto(config?.horaFinAmanecida, '08:00');
    const minutosEntrada = partesEntrada.hour * 60 + partesEntrada.minute;
    const minutosFin = fin.hora * 60 + fin.minuto;

    // Si ingresa de madrugada antes de horaFinAmanecida (ej. 02:00 AM < 08:00 AM),
    // la amanecida termina ese mismo día a horaFinAmanecida.
    const fechaSalidaStr =
      minutosEntrada < minutosFin
        ? partesEntrada.fechaStr
        : sumarDiasBogotaStr(partesEntrada.fechaStr, 1);

    return construirFechaBogota(fechaSalidaStr, fin.normalizada);
  }

  return new Date(entrada.getTime() + 60 * 60 * 1000);
}
