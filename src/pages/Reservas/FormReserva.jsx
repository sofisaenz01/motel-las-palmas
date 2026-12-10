import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { useOperacion } from '../../context/OperacionContext';
import { filtrarCabanasDisponibles } from '../../utils/disponibilidad';
import {
  crearReservaSegura,
  editarReservaSegura,
} from '../../services/reservasService';
import { traducirError } from '../../utils/errores';
import {
  construirFechaBogota,
  formatearFechaBogotaStr,
  formatearHoraInput,
  hoyBogotaStr,
} from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';
import {
  calcularHoraSalidaPorDefecto,
  calcularTarifaBase,
} from '../../utils/tarifas';
import CamposHuespedReserva from './CamposHuespedReserva';

export default function FormReserva({ abierto, onCerrar, reservaAEditar }) {
  const { config } = useConfig();
  const { habitaciones, estanciasActivas, reservas } = useOperacion();

  const [nombre, setNombre] = useState('');
  const [documento, setDocumento] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [fechaInicio, setFechaInicio] = useState(() => hoyBogotaStr());
  const [horaInicio, setHoraInicio] = useState('19:00');
  const [tipoTarifa, setTipoTarifa] = useState('2horas');
  const [tarifa, setTarifa] = useState(0);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [numeroHabitacion, setNumeroHabitacion] = useState('');
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    if (reservaAEditar) {
      setNombre(reservaAEditar.huesped?.nombre || '');
      setDocumento(reservaAEditar.huesped?.documento || '');
      setTelefono(reservaAEditar.huesped?.telefono || '');
      setCorreo(reservaAEditar.huesped?.correo || '');
      setFechaInicio(formatearFechaBogotaStr(reservaAEditar.fechaHoraInicio));
      setHoraInicio(formatearHoraInput(reservaAEditar.fechaHoraInicio));
      setTipoTarifa(reservaAEditar.tipoTarifa || '2horas');
      setTarifa(Number(reservaAEditar.tarifa) || 0);
      setMetodoPago(reservaAEditar.metodoPago || 'efectivo');
      setNumeroHabitacion(String(reservaAEditar.numeroHabitacion));
    } else {
      setNombre('');
      setDocumento('');
      setTelefono('');
      setCorreo('');
      setFechaInicio(hoyBogotaStr());
      setHoraInicio('19:00');
      setTipoTarifa('2horas');
      setTarifa(calcularTarifaBase('2horas', config));
      setMetodoPago('efectivo');
      setNumeroHabitacion('');
    }
  }, [abierto, reservaAEditar, config]);

  const { inicioDate, finDate } = useMemo(() => {
    const ini = construirFechaBogota(fechaInicio || hoyBogotaStr(), horaInicio || '19:00');
    const fin = calcularHoraSalidaPorDefecto(tipoTarifa, ini, config);
    return { inicioDate: ini, finDate: fin };
  }, [fechaInicio, horaInicio, tipoTarifa, config]);

  const cabanasDisponibles = useMemo(
    () =>
      filtrarCabanasDisponibles({
        habitaciones,
        estanciasActivas,
        reservas,
        inicioDate,
        finDate,
        excluirReservaId: reservaAEditar?.id || null,
      }),
    [habitaciones, estanciasActivas, reservas, inicioDate, finDate, reservaAEditar]
  );

  useEffect(() => {
    if (cabanasDisponibles.length === 0) {
      setNumeroHabitacion('');
      return;
    }
    if (!cabanasDisponibles.some((c) => String(c.numero) === String(numeroHabitacion))) {
      setNumeroHabitacion(String(cabanasDisponibles[0].numero));
    }
  }, [cabanasDisponibles, numeroHabitacion]);

  const handleCambioTarifa = (nuevoTipo) => {
    setTipoTarifa(nuevoTipo);
    setTarifa(calcularTarifaBase(nuevoTipo, config));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!numeroHabitacion) {
      toast.error('❌ No hay cabañas disponibles en ese horario.');
      return;
    }
    setEnviando(true);
    try {
      const payload = {
        numeroHabitacion: Number(numeroHabitacion),
        huesped: { nombre, documento, telefono, correo },
        fechaHoraInicio: inicioDate,
        fechaHoraFin: finDate,
        tipoTarifa,
        tarifa: Number(tarifa) || 0,
        metodoPago,
        minutosAnticipacion: config.minutosAnticipacionReserva,
      };
      if (reservaAEditar) {
        await editarReservaSegura(reservaAEditar.id, payload);
        toast.success(`✅ Reserva actualizada para la cabaña ${numeroHabitacion}.`);
      } else {
        await crearReservaSegura(payload);
        toast.success(`✅ Reserva creada para la cabaña ${numeroHabitacion}.`);
      }
      onCerrar();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      abierto={abierto}
      onCerrar={enviando ? undefined : onCerrar}
      titulo={reservaAEditar ? 'Editar reserva' : 'Nueva reserva'}
      subtitulo="Solo se muestran las cabañas disponibles en el horario elegido"
      tamano="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <CamposHuespedReserva
          nombre={nombre}
          onNombre={setNombre}
          documento={documento}
          onDocumento={setDocumento}
          telefono={telefono}
          onTelefono={setTelefono}
          correo={correo}
          onCorreo={setCorreo}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Fecha inicio *
            </label>
            <input
              type="date"
              required
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Hora inicio *
            </label>
            <input
              type="time"
              required
              value={horaInicio}
              onChange={(e) => setHoraInicio(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Duración / tarifa
            </label>
            <select
              value={tipoTarifa}
              onChange={(e) => handleCambioTarifa(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
            >
              <option value="1hora">1 hora ({formatearCOP(config.tarifa1hora)})</option>
              <option value="2horas">2 horas ({formatearCOP(config.tarifa2hora)})</option>
              <option value="amanecida">
                Amanecida ({formatearCOP(config.tarifaAmanecida)})
              </option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Cabaña disponible ({cabanasDisponibles.length})
            </label>
            <select
              required
              value={numeroHabitacion}
              onChange={(e) => setNumeroHabitacion(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white font-semibold"
            >
              {cabanasDisponibles.length === 0 ? (
                <option value="">Sin cabañas disponibles</option>
              ) : (
                cabanasDisponibles.map((c) => (
                  <option key={c.id} value={c.numero}>
                    Cabaña {c.numero} ({c.tipo})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Tarifa (COP)
            </label>
            <input
              type="number"
              min="0"
              step="1000"
              value={tarifa}
              onChange={(e) => setTarifa(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Método de pago
            </label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white"
            >
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={enviando}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={enviando || cabanasDisponibles.length === 0}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-palmas-red hover:bg-palmas-redHover text-white disabled:opacity-60"
          >
            {enviando && <Spinner size="sm" />}
            <span>{reservaAEditar ? 'Guardar cambios' : 'Crear reserva'}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
