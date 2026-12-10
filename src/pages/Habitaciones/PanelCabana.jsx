import { useState } from 'react';
import { CalendarCheck, CheckCircle2, Sparkles, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../../components/Badge';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import { useAuth } from '../../context/AuthContext';
import { crearEstanciaSegura } from '../../services/estanciasService';
import { marcarCabanaDisponible } from '../../services/habitacionesService';
import { actualizarEstadoReserva } from '../../services/reservasService';
import { traducirError } from '../../utils/errores';
import { aDate, formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';
import DetalleEstancia from './DetalleEstancia';
import FormIngreso from './FormIngreso';

const ETIQUETA_ESTADO = {
  disponible: 'Disponible',
  ocupada: 'Ocupada',
  limpieza: 'En limpieza',
  reservada: 'Reservada',
};

export default function PanelCabana({
  cabana,
  estancia,
  reserva,
  ahoraMs,
  turnoAbierto,
  onCerrar,
  onAbrirExtender,
  onSolicitarConfirmacionLiberar,
}) {
  const { usuario } = useAuth();
  const [procesando, setProcesando] = useState(false);

  if (!cabana) return null;

  const handleMarcarDisponible = async () => {
    setProcesando(true);
    try {
      await marcarCabanaDisponible(cabana.numero);
      toast.success(`✅ Cabaña ${cabana.numero} lista y disponible.`);
      onCerrar();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setProcesando(false);
    }
  };

  const handleCheckInReserva = async () => {
    if (!reserva) return;
    if (!turnoAbierto) {
      toast.error('Debes abrir un turno de caja antes de hacer check-in.');
      return;
    }
    setProcesando(true);
    try {
      const inicio = new Date();
      const finRes = aDate(reserva.fechaHoraFin);
      const duracionMs = Math.max(
        3600000,
        finRes && aDate(reserva.fechaHoraInicio)
          ? finRes.getTime() - aDate(reserva.fechaHoraInicio).getTime()
          : 3600000
      );
      const salida =
        finRes && finRes > inicio ? finRes : new Date(inicio.getTime() + duracionMs);

      await crearEstanciaSegura({
        numeroHabitacion: cabana.numero,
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
      toast.success(`✅ Check-in realizado en la cabaña ${cabana.numero}.`);
      onCerrar();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setProcesando(false);
    }
  };

  const handleCancelarReserva = async () => {
    if (!reserva) return;
    setProcesando(true);
    try {
      await actualizarEstadoReserva(reserva.id, cabana.numero, 'cancelada');
      toast.success(`✅ Reserva cancelada. Cabaña ${cabana.numero} disponible.`);
      onCerrar();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Modal
      abierto={Boolean(cabana)}
      onCerrar={onCerrar}
      titulo={`Cabaña ${cabana.numero}`}
      subtitulo={cabana.tipo}
      tamano="md"
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-palmas-muted uppercase">
            Estado actual
          </span>
          <Badge variant={cabana.estado}>
            {ETIQUETA_ESTADO[cabana.estado] || cabana.estado}
          </Badge>
        </div>

        {cabana.estado === 'disponible' && (
          <FormIngreso
            cabana={cabana}
            turnoAbierto={turnoAbierto}
            onExito={onCerrar}
          />
        )}

        {cabana.estado === 'ocupada' && estancia && (
          <DetalleEstancia
            estancia={estancia}
            ahoraMs={ahoraMs}
            turnoAbierto={turnoAbierto}
            onAbrirExtender={() => onAbrirExtender(estancia)}
            onSolicitarLiberar={() => onSolicitarConfirmacionLiberar(cabana)}
          />
        )}

        {cabana.estado === 'ocupada' && !estancia && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-800 space-y-3">
            <p>Esta cabaña figura ocupada sin estancia activa vinculada.</p>
            <button
              type="button"
              onClick={() => onSolicitarConfirmacionLiberar(cabana)}
              className="px-4 py-2 rounded-xl bg-palmas-red text-white text-xs font-semibold"
            >
              Liberar cabaña
            </button>
          </div>
        )}

        {cabana.estado === 'limpieza' && (
          <div className="p-5 rounded-2xl bg-orange-50 border border-orange-200 text-center space-y-4">
            <Sparkles className="w-8 h-8 text-estado-limpieza mx-auto" />
            <div>
              <p className="font-semibold text-palmas-dark">Cabaña en limpieza</p>
              <p className="text-xs text-palmas-muted mt-1">
                Cuando esté aseada y verificada, márcala como disponible.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button
                type="button"
                disabled={procesando}
                onClick={handleMarcarDisponible}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-sm font-semibold disabled:opacity-60"
              >
                {procesando ? <Spinner size="sm" /> : <CheckCircle2 className="w-4 h-4" />}
                <span>Marcar como disponible</span>
              </button>
              <button
                type="button"
                disabled={procesando}
                onClick={() => onSolicitarConfirmacionLiberar(cabana)}
                className="px-4 py-2.5 rounded-xl bg-white border border-orange-200 text-xs font-semibold text-gray-700 hover:bg-orange-100"
              >
                Liberar
              </button>
            </div>
          </div>
        )}

        {cabana.estado === 'reservada' && (
          <div className="space-y-4">
            {reserva ? (
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2 text-sm">
                <p className="font-bold text-purple-900">
                  Reserva de {reserva.huesped?.nombre}
                </p>
                <p className="text-xs text-purple-800">
                  Tel: {reserva.huesped?.telefono || '—'} · Doc:{' '}
                  {reserva.huesped?.documento || '—'}
                </p>
                <p className="text-xs text-purple-800">
                  Inicio: {formatearFechaHora(reserva.fechaHoraInicio)}
                </p>
                <p className="text-xs text-purple-800">
                  Fin: {formatearFechaHora(reserva.fechaHoraFin)}
                </p>
                <p className="text-xs font-semibold text-purple-900">
                  Tarifa: {formatearCOP(reserva.tarifa)} ({reserva.metodoPago})
                </p>
              </div>
            ) : (
              <p className="text-sm text-palmas-muted">
                Cabaña marcada como reservada.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {reserva && (
                <button
                  type="button"
                  disabled={procesando}
                  onClick={handleCheckInReserva}
                  className="sm:col-span-3 py-2.5 px-4 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {procesando ? <Spinner size="sm" /> : <CalendarCheck className="w-4 h-4" />}
                  <span>Check-in (Iniciar estancia)</span>
                </button>
              )}
              {reserva && (
                <button
                  type="button"
                  disabled={procesando}
                  onClick={handleCancelarReserva}
                  className="sm:col-span-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-palmas-red text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  Cancelar reserva
                </button>
              )}
              <button
                type="button"
                disabled={procesando}
                onClick={() => onSolicitarConfirmacionLiberar(cabana)}
                className="py-2.5 px-3 rounded-xl bg-gray-100 hover:bg-gray-200 text-palmas-dark text-xs font-semibold"
              >
                Liberar
              </button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
