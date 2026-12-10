import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useConfig } from '../../context/ConfigContext';
import { useOperacion } from '../../context/OperacionContext';
import { finalizarEstancia } from '../../services/estanciasAccionesService';
import { marcarCabanaDisponible } from '../../services/habitacionesService';
import { traducirError } from '../../utils/errores';
import FiltrosCabanas from './FiltrosCabanas';
import ModalExtender from './ModalExtender';
import PanelCabana from './PanelCabana';
import RejillaCabanas from './RejillaCabanas';

export default function Habitaciones() {
  const { config } = useConfig();
  const {
    habitaciones,
    cargandoOperacion,
    ahoraMs,
    mapaEstanciasPorId,
    mapaReservasPorId,
    turnoAbierto,
  } = useOperacion();

  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [cabanaSeleccionadaId, setCabanaSeleccionadaId] = useState(null);
  const [estanciaParaExtender, setEstanciaParaExtender] = useState(null);
  const [cabanaParaLiberar, setCabanaParaLiberar] = useState(null);
  const [liberando, setLiberando] = useState(false);

  const cabanasFiltradas = useMemo(() => {
    return habitaciones.filter((h) => {
      const okTipo = filtroTipo === 'todos' || h.tipo === filtroTipo;
      const okEstado = filtroEstado === 'todos' || h.estado === filtroEstado;
      return okTipo && okEstado;
    });
  }, [habitaciones, filtroTipo, filtroEstado]);

  const cabanaSeleccionada = useMemo(
    () => habitaciones.find((h) => h.id === cabanaSeleccionadaId) || null,
    [habitaciones, cabanaSeleccionadaId]
  );

  const confirmarLiberacion = async () => {
    if (!cabanaParaLiberar) return;
    setLiberando(true);
    try {
      if (cabanaParaLiberar.estado === 'ocupada') {
        await finalizarEstancia({
          estanciaId: cabanaParaLiberar.estadiaActualId,
          numeroHabitacion: cabanaParaLiberar.numero,
        });
        toast.success(`✅ Cabaña ${cabanaParaLiberar.numero} liberada. Quedó en limpieza.`);
      } else {
        await marcarCabanaDisponible(cabanaParaLiberar.numero);
        toast.success(`✅ Cabaña ${cabanaParaLiberar.numero} lista y disponible.`);
      }
      setCabanaParaLiberar(null);
      setCabanaSeleccionadaId(null);
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setLiberando(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="text-center">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-palmas-dark tracking-tight">
          Control de cabañas
        </h1>
        <p className="text-sm text-palmas-muted mt-1">
          16 cabañas independientes en tiempo real
        </p>
      </div>

      <FiltrosCabanas
        filtroTipo={filtroTipo}
        onCambiarTipo={setFiltroTipo}
        filtroEstado={filtroEstado}
        onCambiarEstado={setFiltroEstado}
      />

      <RejillaCabanas
        cabanas={cabanasFiltradas}
        cargando={cargandoOperacion}
        mapaEstanciasPorId={mapaEstanciasPorId}
        mapaReservasPorId={mapaReservasPorId}
        config={config}
        ahoraMs={ahoraMs}
        onSeleccionar={(c) => setCabanaSeleccionadaId(c.id)}
        onSolicitarSalidaRapida={(c) => setCabanaParaLiberar(c)}
      />

      <PanelCabana
        cabana={cabanaSeleccionada}
        estancia={
          cabanaSeleccionada?.estadiaActualId
            ? mapaEstanciasPorId[cabanaSeleccionada.estadiaActualId]
            : null
        }
        reserva={
          cabanaSeleccionada?.reservaActualId
            ? mapaReservasPorId[cabanaSeleccionada.reservaActualId]
            : null
        }
        ahoraMs={ahoraMs}
        turnoAbierto={turnoAbierto}
        onCerrar={() => setCabanaSeleccionadaId(null)}
        onAbrirExtender={(est) => setEstanciaParaExtender(est)}
        onSolicitarConfirmacionLiberar={(c) => setCabanaParaLiberar(c)}
      />

      <ModalExtender
        abierto={Boolean(estanciaParaExtender)}
        estancia={estanciaParaExtender}
        turnoAbierto={turnoAbierto}
        onCerrar={() => setEstanciaParaExtender(null)}
      />

      <ConfirmDialog
        abierto={Boolean(cabanaParaLiberar)}
        onCerrar={() => setCabanaParaLiberar(null)}
        onConfirmar={confirmarLiberacion}
        cargando={liberando}
        titulo={`Liberar cabaña ${cabanaParaLiberar?.numero || ''}`}
        mensaje={`¿Seguro que deseas liberar la cabaña ${cabanaParaLiberar?.numero || ''}?${
          cabanaParaLiberar?.estado === 'ocupada'
            ? ' Se finalizará la estancia actual y pasará a limpieza.'
            : ''
        }`}
        textoConfirmar="Sí, liberar"
      />
    </div>
  );
}
