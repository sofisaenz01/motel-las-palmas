import { formatearFechaHora } from './fecha';

/**
 * Exporta el listado de ventas filtradas a un archivo CSV compatible con Excel (UTF-8 BOM).
 */
export function exportarVentasCSV(ventas = []) {
  const encabezados = ['Fecha y Hora', 'Cabaña', 'Tipo', 'Monto (COP)', 'Método de Pago'];
  const etiquetasTipo = {
    estancia: 'Estancia',
    extension: 'Extensión',
    ajuste: 'Ajuste',
  };
  const etiquetasPago = {
    efectivo: 'Efectivo',
    transferencia: 'Transferencia',
  };

  const filas = ventas.map((v) => [
    `"${formatearFechaHora(v.fecha)}"`,
    `"Cabaña ${v.numeroHabitacion}"`,
    `"${etiquetasTipo[v.tipo] || v.tipo}"`,
    Number(v.monto) || 0,
    `"${etiquetasPago[v.metodoPago] || v.metodoPago}"`,
  ]);

  const contenido = [encabezados.join(','), ...filas.map((f) => f.join(','))].join('\n');
  const blob = new Blob(['\uFEFF' + contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  const fechaArchivo = new Date().toISOString().slice(0, 10);
  enlace.href = url;
  enlace.setAttribute('download', `ventas-las-palmas-${fechaArchivo}.csv`);
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}
