import { Banknote, Calendar, CalendarDays, CreditCard, DollarSign } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { formatearCOP } from '../../utils/moneda';

export default function ResumenVentas({
  totalHoy,
  totalSemana,
  totalMes,
  totalEfectivoFiltro,
  totalTransferenciaFiltro,
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <StatCard
        titulo="Ventas hoy"
        valor={formatearCOP(totalHoy)}
        icon={DollarSign}
        colorIcono="bg-rose-50 text-palmas-red"
      />
      <StatCard
        titulo="Esta semana"
        valor={formatearCOP(totalSemana)}
        icon={Calendar}
        colorIcono="bg-gray-100 text-palmas-dark"
      />
      <StatCard
        titulo="Este mes"
        valor={formatearCOP(totalMes)}
        icon={CalendarDays}
        colorIcono="bg-purple-50 text-purple-600"
      />
      <StatCard
        titulo="Efectivo (filtro)"
        valor={formatearCOP(totalEfectivoFiltro)}
        icon={Banknote}
        colorIcono="bg-emerald-50 text-palmas-green"
      />
      <StatCard
        titulo="Transferencia (filtro)"
        valor={formatearCOP(totalTransferenciaFiltro)}
        icon={CreditCard}
        colorIcono="bg-blue-50 text-estado-disponible"
        className="col-span-2 lg:col-span-1"
      />
    </div>
  );
}
