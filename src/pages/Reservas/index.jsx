import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { useConfig } from '../../context/ConfigContext';
import { useOperacion } from '../../context/OperacionContext';
import { crearEstanciaSegura } from '../../services/estanciasService';
import { actualizarEstadoReserva } from '../../services/reservasService';
import { traducirError } from '../../utils/errores';
import {
  aDate,
  formatearFechaBogotaStr,
  hoyBogotaStr,
} from '../../utils/fecha';
import FiltrosReservas from './FiltrosReservas';
import FormReserva from './FormReserva';
import ListaReservas from './ListaReservas';

export default function Reservas() {
  const { usuario } = useAuth();
  const { config } = useConfig();
  const { reservas, cargandoOperacion, ahoraMs, turnoAbierto } = useOperacion();

  const [filtroEstado, setFiltroEstado] = useState('proximas');
  const [busqueda, setBusqueda] = useState('');
  const [modalFormAbierto, setModalFormAbierto] = useState(false);
  const [reservaAEditar, setReservaAEditar] = useState(null);
  const [reservaACancelar, setReservaACancelar] = useState(null);
  const [procesandoCancelacion, setProcesandoCancelacion] = useState(false);
  const [esperandoIds, setEsperandoIds] = useState(() => new Set());

  const hoy = hoyBogotaStr();

  const reservasFiltradas = useMemo(() => {
    const term = busqueda.trim().toLowerCase();
    return reservas
      .filter((r) => {
        if (filtroEstado === 'hoy') {
          if (formatearFechaBogotaStr(r.fechaHoraInicio) !== hoy) return false;
        } else if (filtroEstado === 'proximas') {
          const fin = aDate(r.fechaHoraFin);
          if (!['pendiente', 'confirmada'].includes(r.estado)) return false;
          if (fin && fin.getTime() < ahoraMs - 2 * 3600000) return false;
        } else if (filtroEstado === 'pendientes') {
          if (r.estado !== 'pendiente') return false;
        } else if (filtroEstado === 'canceladas') {
          if (r.estado !== 'cancelada') return false;
        }

        if (!term) return true;
        const nombre = (r.huesped?.nombre || '').toLowerCase();
        const cab = `cabaña ${r.numeroHabitacion}`;
        return (
          nombre.includes(term) ||
          cab.includes(term) ||
          String(r.numeroHabitacion) === term
        );
      })
      .sort((a, b) => aDate(a.fechaHoraInicio) - aDate(b.fechaHoraInicio));
  }, [reservas, filtroEstado, busqueda, hoy, ahoraMs]);

  const handleConfirmarCancelacion = async () => {
    if (!reservaACancelar) return;
    setProcesandoCancelacion(true);
    try {
      await actualizarEstadoReserva(
        reservaACancelar.id,
        reservaACancelar.numeroHabitacion,
        'cancelada'
      );
      toast.success(`✅ Reserva de la cabaña ${reservaACancelar.numeroHabitacion} cancelada.`);
      setReservaACancelar(null);
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setProcesandoCancelacion(false);
    }
  };

  const handleMarcarNoShow = async (reserva) => {
    try {
      await actualizarEstadoReserva(reserva.id, reserva.numeroHabitacion, 'no_show');
      toast.success(
        `✅ Reserva marcada como no_show. Cabaña ${reserva.numeroHabitacion} liberada.`
      );
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    }
  };

  const handleCheckIn = async (reserva) => {
    if (!turnoAbierto) {
      toast.error('Debes abrir un turno de caja antes de hacer check-in.');
      return;
    }
    try {
      const inicio = new Date();
      const finRes = aDate(reserva.fechaHoraFin);
      const duracion =
        finRes && aDate(reserva.fechaHoraInicio)
          ? Math.max(3600000, finRes.getTime() - aDate(reserva.fechaHoraInicio).getTime())
          : 3600000;
      const salida =
        finRes && finRes > inicio ? finRes : new Date(inicio.getTime() + duracion);

      await crearEstanciaSegura({
        numeroHabitacion: reserva.numeroHabitacion,
        huesped: reserva.huesped,
        horaEntrada: inicio,
        horaSalida: salida,
        tipoTarifa: reserva.tipoTarifa || '1hora',
        tarifaBase: Number(reserva.tarifa) || 0,
        metodoPago: reserva.metodoPago || 'efectivo',
        turnoId: turnoAbierto.id,
        uid: usuario.uid,
        reservaId: reserva.id,
      });
      toast.success(`✅ Check-in realizado en la cabaña ${reserva.numeroHabitacion}.`);
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-palmas-dark">Reservas</h1>
          <p className="text-sm text-palmas-muted mt-0.5">
            Gestión de reservas con validación anti doble reserva
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setReservaAEditar(null);
            setModalFormAbierto(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-palmas-red hover:bg-palmas-redHover text-white text-sm font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva reserva</span>
        </button>
      </div>

      <FiltrosReservas
        filtroEstado={filtroEstado}
        onCambiarFiltro={setFiltroEstado}
        busqueda={busqueda}
        onCambiarBusqueda={setBusqueda}
      />

      <ListaReservas
        reservas={reservasFiltradas}
        cargando={cargandoOperacion}
        toleranciaMinutos={config.toleranciaReservaMinutos}
        ahoraMs={ahoraMs}
        esperandoIds={esperandoIds}
        onIgnorarAlerta={(id) =>
          setEsperandoIds((prev) => new Set(prev).add(id))
        }
        onEditar={(r) => {
          setReservaAEditar(r);
          setModalFormAbierto(true);
        }}
        onCancelar={(r) => setReservaACancelar(r)}
        onMarcarNoShow={handleMarcarNoShow}
        onCheckIn={handleCheckIn}
      />

      <FormReserva
        abierto={modalFormAbierto}
        onCerrar={() => setModalFormAbierto(false)}
        reservaAEditar={reservaAEditar}
      />

      <ConfirmDialog
        abierto={Boolean(reservaACancelar)}
        onCerrar={() => setReservaACancelar(null)}
        onConfirmar={handleConfirmarCancelacion}
        cargando={procesandoCancelacion}
        titulo="Cancelar reserva"
        mensaje={`¿Seguro que deseas cancelar la reserva de ${
          reservaACancelar?.huesped?.nombre || ''
        } en la cabaña ${reservaACancelar?.numeroHabitacion || ''}?`}
        textoConfirmar="Sí, cancelar reserva"
      />
    </div>
  );
}
