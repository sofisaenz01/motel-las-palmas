import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { formatearCOP } from '../../utils/moneda';

const COLORES = ['#16A34A', '#2563EB'];

export default function GraficaPagos({ efectivo, transferencia }) {
  const total = (Number(efectivo) || 0) + (Number(transferencia) || 0);
  const data = [
    { name: 'Efectivo', value: Number(efectivo) || 0 },
    { name: 'Transferencia', value: Number(transferencia) || 0 },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <div className="mb-2">
        <h3 className="text-sm font-bold text-palmas-dark">
          Efectivo vs Transferencia (7 días)
        </h3>
        <p className="text-xs text-palmas-muted">Distribución por método de pago</p>
      </div>

      {total === 0 ? (
        <div className="h-60 flex items-center justify-center text-xs text-palmas-muted">
          Aún no hay ingresos registrados en los últimos 7 días.
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={52}
                outerRadius={80}
                paddingAngle={4}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORES[i % COLORES.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => formatearCOP(v)} />
              <Legend verticalAlign="bottom" height={30} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
