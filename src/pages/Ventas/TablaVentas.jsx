import { Receipt } from 'lucide-react';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import Skeleton from '../../components/Skeleton';
import { formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';

const ETIQUETAS_TIPO = {
  estancia: 'Estancia',
  extension: 'Extensión',
  ajuste: 'Ajuste',
};

export default function TablaVentas({ ventas, cargando }) {
  if (cargando) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100 space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  if (ventas.length === 0) {
    return (
      <EmptyState
        icon={Receipt}
        titulo="No hay ventas en este filtro"
        descripcion="Prueba ampliando el rango de fechas o cambiando el filtro de cabaña o pago."
      />
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-base font-bold text-palmas-dark">
          Movimientos ({ventas.length})
        </h2>
        <span className="text-xs text-palmas-muted">Solo lectura · Inmutable</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs uppercase text-palmas-muted">
            <tr>
              <th className="px-5 py-3">Fecha y hora</th>
              <th className="px-5 py-3">Cabaña</th>
              <th className="px-5 py-3">Tipo</th>
              <th className="px-5 py-3">Monto</th>
              <th className="px-5 py-3">Método de pago</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {ventas.map((v) => (
              <tr key={v.id} className="hover:bg-gray-50/70">
                <td className="px-5 py-3 whitespace-nowrap text-xs text-gray-700">
                  {formatearFechaHora(v.fecha)}
                </td>
                <td className="px-5 py-3 font-semibold text-palmas-dark">
                  Cabaña {v.numeroHabitacion}
                </td>
                <td className="px-5 py-3">
                  <Badge
                    variant={
                      v.tipo === 'estancia'
                        ? 'disponible'
                        : v.tipo === 'extension'
                        ? 'verde'
                        : 'amarillo'
                    }
                  >
                    {ETIQUETAS_TIPO[v.tipo] || v.tipo}
                  </Badge>
                </td>
                <td className="px-5 py-3 font-bold text-palmas-dark">
                  {formatearCOP(v.monto)}
                </td>
                <td className="px-5 py-3 capitalize text-gray-700">
                  {v.metodoPago}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
