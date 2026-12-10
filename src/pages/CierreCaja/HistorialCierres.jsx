import { Vault } from 'lucide-react';
import Badge from '../../components/Badge';
import EmptyState from '../../components/EmptyState';
import Skeleton from '../../components/Skeleton';
import { formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';

export default function HistorialCierres({ turnos, cargando }) {
  const cerrados = turnos.filter((t) => t.estado === 'cerrado');

  if (cargando) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-card border border-gray-100 space-y-3">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (cerrados.length === 0) {
    return (
      <EmptyState
        icon={Vault}
        titulo="Sin cierres registrados"
        descripcion="Cuando se cierre el primer turno, aparecerá aquí con su cuadre de caja."
      />
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-bold text-palmas-dark">
          Historial de cierres anteriores
        </h2>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-xs uppercase text-palmas-muted">
            <tr>
              <th className="px-4 py-3">Cierre</th>
              <th className="px-4 py-3">Responsable</th>
              <th className="px-4 py-3">Base</th>
              <th className="px-4 py-3">Efectivo sis.</th>
              <th className="px-4 py-3">Transfer.</th>
              <th className="px-4 py-3">Contado</th>
              <th className="px-4 py-3">Diferencia</th>
              <th className="px-4 py-3">Observaciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {cerrados.map((t) => {
              const diff = Number(t.diferencia) || 0;
              return (
                <tr key={t.id} className="hover:bg-gray-50/70">
                  <td className="px-4 py-3 whitespace-nowrap text-xs">
                    <div className="font-semibold text-palmas-dark">
                      {formatearFechaHora(t.fin)}
                    </div>
                    <div className="text-palmas-muted">
                      Inicio: {formatearFechaHora(t.inicio)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-700">
                    {t.empleadoEmail || '—'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatearCOP(t.efectivoInicial)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatearCOP(t.totalEfectivoSistema)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {formatearCOP(t.totalTransferenciaSistema)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-semibold">
                    {formatearCOP(t.efectivoContado)}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <Badge variant={diff >= 0 ? 'verde' : 'rojo'}>
                      {formatearCOP(diff)}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600 max-w-xs truncate">
                    {t.observaciones || '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
