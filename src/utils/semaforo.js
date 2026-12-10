import { aDate } from './fecha';

const pad2 = (n) => String(n).padStart(2, '0');

/**
 * Calcula el estado visual del semáforo y la cuenta regresiva en el cliente.
 * NUNCA devuelve signos negativos; cuando pasa la hora de salida muestra tiempo excedido positivo.
 */
export function calcularEstadoTiempo(horaSalida, config, ahoraMs = Date.now()) {
  const salidaDate = aDate(horaSalida);
  if (!salidaDate) {
    return {
      textoContador: '00:00:00',
      estadoSemaforo: 'verde',
      etiquetaEstado: 'EN CURSO',
      segundosRestantes: 0,
      excedido: false,
    };
  }

  const diffMs = salidaDate.getTime() - ahoraMs;
  const segundosRestantes = Math.floor(diffMs / 1000);

  if (segundosRestantes <= 0) {
    const excedidoSeg = Math.abs(segundosRestantes);
    const horas = Math.floor(excedidoSeg / 3600);
    const minutos = Math.floor((excedidoSeg % 3600) / 60);
    const segundos = excedidoSeg % 60;

    const textoExcedido =
      horas > 0
        ? `Excedido ${pad2(horas)}h ${pad2(minutos)}m ${pad2(segundos)}s`
        : `Excedido ${pad2(minutos)}m ${pad2(segundos)}s`;

    return {
      textoContador: textoExcedido,
      estadoSemaforo: 'vencido',
      etiquetaEstado: 'TIEMPO CUMPLIDO',
      segundosRestantes: 0,
      excedido: true,
    };
  }

  const horas = Math.floor(segundosRestantes / 3600);
  const minutos = Math.floor((segundosRestantes % 3600) / 60);
  const segundos = segundosRestantes % 60;
  const textoContador = `${pad2(horas)}:${pad2(minutos)}:${pad2(segundos)}`;

  const minutosRestantes = diffMs / 60000;
  const umbralAmarillo = Number(config?.minutosAmarillo) || 30;
  const umbralRojo = Number(config?.minutosRojo) || 10;

  let estadoSemaforo = 'verde';
  if (minutosRestantes <= umbralRojo) {
    estadoSemaforo = 'rojo';
  } else if (minutosRestantes <= umbralAmarillo) {
    estadoSemaforo = 'amarillo';
  }

  return {
    textoContador,
    estadoSemaforo,
    etiquetaEstado: estadoSemaforo === 'rojo' ? 'POR VENCER' : 'OCUPADA',
    segundosRestantes,
    excedido: false,
  };
}
