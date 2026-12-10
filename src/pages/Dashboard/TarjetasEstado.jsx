import { BedDouble, CalendarClock, CheckCircle2, Sparkles } from 'lucide-react';
import StatCard from '../../components/StatCard';

export default function TarjetasEstado({ habitaciones }) {
  const conteos = habitaciones.reduce(
    (acc, h) => {
      acc[h.estado] = (acc[h.estado] || 0) + 1;
      return acc;
    },
    { disponible: 0, ocupada: 0, limpieza: 0, reservada: 0 }
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        titulo="Disponibles"
        valor={conteos.disponible}
        subtitulo="Listas para ingreso"
        icon={CheckCircle2}
        colorIcono="bg-blue-50 text-estado-disponible"
      />
      <StatCard
        titulo="Ocupadas"
        valor={conteos.ocupada}
        subtitulo="Estancias en curso"
        icon={BedDouble}
        colorIcono="bg-emerald-50 text-palmas-green"
      />
      <StatCard
        titulo="En limpieza"
        valor={conteos.limpieza}
        subtitulo="Pendientes de aseo"
        icon={Sparkles}
        colorIcono="bg-orange-50 text-estado-limpieza"
      />
      <StatCard
        titulo="Reservadas"
        valor={conteos.reservada}
        subtitulo="Próximas a llegar"
        icon={CalendarClock}
        colorIcono="bg-purple-50 text-estado-reservada"
      />
    </div>
  );
}
