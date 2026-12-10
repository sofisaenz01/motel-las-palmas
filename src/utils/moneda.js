/**
 * Formatea un valor numérico en pesos colombianos (COP) con formato "$25.000".
 */
export function formatearCOP(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return '$0';
  const redondeado = Math.round(numero);
  const signo = redondeado < 0 ? '-' : '';
  const absoluto = Math.abs(redondeado);
  return `${signo}$${absoluto.toLocaleString('es-CO')}`;
}
