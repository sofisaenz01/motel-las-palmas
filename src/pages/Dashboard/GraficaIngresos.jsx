import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatearCOP } from '../../utils/moneda';

export default function GraficaIngresos({ datos7Dias }) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-palmas-dark">
          Ingresos de los últimos 7 días
        </h3>
        <p className="text-xs text-palmas-muted">Consolidado diario en COP</p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos7Dias}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} />
            <YAxis
              tick={{ fontSize: 11, fill: '#6B7280' }}
              tickFormatter={(v) => (v >= 1000 ? `$${v / 1000}k` : `$${v}`)}
            />
            <Tooltip
              formatter={(value) => [formatearCOP(value), 'Ingresos']}
              contentStyle={{ borderRadius: '12px', borderColor: '#E5E7EB' }}
            />
            <Bar dataKey="ingresos" fill="#E11D48" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
