import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatearFechaBogotaStr, formatearFechaCorta } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';

export default function GraficaVentas({ ventas }) {
  const agrupado = {};
  for (const v of ventas) {
    const f = formatearFechaBogotaStr(v.fecha);
    if (!f) continue;
    agrupado[f] = (agrupado[f] || 0) + (Number(v.monto) || 0);
  }

  const datos = Object.keys(agrupado)
    .sort()
    .map((fecha) => ({
      fecha,
      label: formatearFechaCorta(fecha),
      total: agrupado[fecha],
    }));

  if (datos.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <h3 className="text-sm font-bold text-palmas-dark mb-4">
        Ventas por día en el rango seleccionado
      </h3>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} />
            <YAxis
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickFormatter={(v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)}
            />
            <Tooltip
              formatter={(value) => [formatearCOP(value), 'Ventas']}
              contentStyle={{ borderRadius: '12px', borderColor: '#E5E7EB' }}
            />
            <Bar dataKey="total" fill="#16A34A" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
