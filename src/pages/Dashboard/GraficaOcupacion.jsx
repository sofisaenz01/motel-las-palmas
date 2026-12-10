import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function GraficaOcupacion({ datos7Dias }) {
  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5">
      <div className="mb-4">
        <h3 className="text-sm font-bold text-palmas-dark">
          Estancias por día (últimos 7 días)
        </h3>
        <p className="text-xs text-palmas-muted">Movimiento diario de ocupación</p>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={datos7Dias}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6B7280' }} />
            <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6B7280' }} />
            <Tooltip
              formatter={(value) => [`${value} estancias`, 'Ocupación']}
              contentStyle={{ borderRadius: '12px', borderColor: '#E5E7EB' }}
            />
            <Line
              type="monotone"
              dataKey="estancias"
              stroke="#16A34A"
              strokeWidth={3}
              dot={{ r: 4, fill: '#16A34A' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
