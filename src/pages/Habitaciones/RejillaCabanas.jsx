import { BedDouble } from 'lucide-react';
import EmptyState from '../../components/EmptyState';
import { SkeletonRejillaCabanas } from '../../components/Skeleton';
import TarjetaCabana from './TarjetaCabana';

export default function RejillaCabanas({
  cabanas,
  cargando,
  mapaEstanciasPorId,
  mapaReservasPorId,
  config,
  ahoraMs,
  onSeleccionar,
  onSolicitarSalidaRapida,
}) {
  if (cargando) {
    return <SkeletonRejillaCabanas />;
  }

  if (cabanas.length === 0) {
    return (
      <EmptyState
        icon={BedDouble}
        titulo="No hay cabañas con ese filtro"
        descripcion="Prueba seleccionando 'Todos' en los filtros de tipo o estado para ver las 16 cabañas."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {cabanas.map((cabana) => (
        <TarjetaCabana
          key={cabana.id}
          cabana={cabana}
          estancia={cabana.estadiaActualId ? mapaEstanciasPorId[cabana.estadiaActualId] : null}
          reserva={cabana.reservaActualId ? mapaReservasPorId[cabana.reservaActualId] : null}
          config={config}
          ahoraMs={ahoraMs}
          onSeleccionar={onSeleccionar}
          onSolicitarSalidaRapida={onSolicitarSalidaRapida}
        />
      ))}
    </div>
  );
}
