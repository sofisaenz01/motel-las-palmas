import { Banknote, CalendarRange, CreditCard, DollarSign } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { formatearCOP } from '../../utils/moneda';

export default function TarjetasIngresos({ resumenHoy, totalSemana }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        titulo="Ingresos hoy"
        valor={formatearCOP(resumenHoy?.totalIngresos || 0)}
        subtitulo={`${resumenHoy?.cantidadEstancias || 0} estancias hoy`}
        icon={DollarSign}
        colorIcono="bg-rose-50 text-palmas-red"
      />
      <StatCard
        titulo="Esta semana"
        valor={formatearCOP(totalSemana)}
        subtitulo="Lunes a hoy"
        icon={CalendarRange}
        colorIcono="bg-gray-100 text-palmas-dark"
      />
      <StatCard
        titulo="Efectivo hoy"
        valor={formatearCOP(resumenHoy?.totalEfectivo || 0)}
        icon={Banknote}
        colorIcono="bg-emerald-50 text-palmas-green"
      />
      <StatCard
        titulo="Transferencia hoy"
        valor={formatearCOP(resumenHoy?.totalTransferencia || 0)}
        icon={CreditCard}
        colorIcono="bg-blue-50 text-estado-disponible"
      />
    </div>
  );
}
