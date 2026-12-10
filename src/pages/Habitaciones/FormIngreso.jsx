import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';
import { useAuth } from '../../context/AuthContext';
import { useConfig } from '../../context/ConfigContext';
import { crearEstanciaSegura } from '../../services/estanciasService';
import { traducirError } from '../../utils/errores';
import {
  construirFechaBogota,
  formatearFechaBogotaStr,
  formatearHoraInput,
} from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';
import {
  calcularHoraSalidaPorDefecto,
  calcularTarifaBase,
} from '../../utils/tarifas';

export default function FormIngreso({ cabana, turnoAbierto, onExito }) {
  const { usuario } = useAuth();
  const { config } = useConfig();

  const [nombre, setNombre] = useState('');
  const [documento, setDocumento] = useState('');
  const [telefono, setTelefono] = useState('');
  const [placa, setPlaca] = useState('');
  const [tipoTarifa, setTipoTarifa] = useState('1hora');
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [fechaSalida, setFechaSalida] = useState('');
  const [horaSalida, setHoraSalida] = useState('');
  const [tarifa, setTarifa] = useState(() => calcularTarifaBase('1hora', config));
  const [enviando, setEnviando] = useState(false);

  // Recalcular hora de salida y tarifa sugeridas al cambiar el tipo de tarifa
  useEffect(() => {
    const ahora = new Date();
    const salida = calcularHoraSalidaPorDefecto(tipoTarifa, ahora, config);
    setFechaSalida(formatearFechaBogotaStr(salida));
    setHoraSalida(formatearHoraInput(salida));
    setTarifa(calcularTarifaBase(tipoTarifa, config));
  }, [tipoTarifa, config]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!turnoAbierto) {
      toast.error('Debes abrir un turno de caja antes de registrar un ingreso.');
      return;
    }
    if (!nombre.trim() || !documento.trim() || !telefono.trim()) {
      toast.error('Completa nombre, documento y teléfono del huésped.');
      return;
    }

    const entrada = new Date();
    const salidaDate = construirFechaBogota(fechaSalida, horaSalida);
    if (salidaDate <= entrada) {
      toast.error('La hora de salida debe ser posterior a la hora actual.');
      return;
    }

    setEnviando(true);
    try {
      await crearEstanciaSegura({
        numeroHabitacion: cabana.numero,
        huesped: { nombre, documento, telefono, placa },
        horaEntrada: entrada,
        horaSalida: salidaDate,
        tipoTarifa,
        tarifaBase: Number(tarifa) || 0,
        metodoPago,
        turnoId: turnoAbierto.id,
        uid: usuario.uid,
      });
      toast.success(`✅ Ingreso registrado en la cabaña ${cabana.numero}.`);
      onExito?.();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!turnoAbierto && (
        <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
          <div className="space-y-1">
            <p className="font-semibold">No hay un turno de caja abierto.</p>
            <p>
              Abre el turno antes de registrar ingresos.{' '}
              <Link to="/cierre" className="underline font-bold text-amber-900">
                Ir a Cierre de caja
              </Link>
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Nombre del huésped *
          </label>
          <input
            type="text"
            required
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Carlos Pérez"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Documento *
          </label>
          <input
            type="text"
            required
            value={documento}
            onChange={(e) => setDocumento(e.target.value)}
            placeholder="Cédula"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Teléfono *
          </label>
          <input
            type="tel"
            required
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="3001234567"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Placa del vehículo (opcional)
          </label>
          <input
            type="text"
            value={placa}
            onChange={(e) => setPlaca(e.target.value.toUpperCase())}
            placeholder="Ej. ABC123"
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm uppercase focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
          Tipo de tarifa
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: '1hora', label: '1 hora', precio: config.tarifa1hora },
            { id: '2horas', label: '2 horas', precio: config.tarifa2hora },
            { id: 'amanecida', label: 'Amanecida', precio: config.tarifaAmanecida },
          ].map((op) => (
            <button
              key={op.id}
              type="button"
              onClick={() => setTipoTarifa(op.id)}
              className={`p-2.5 rounded-xl border text-center transition ${
                tipoTarifa === op.id
                  ? 'bg-palmas-dark text-white border-palmas-dark'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <div className="text-xs font-bold">{op.label}</div>
              <div className="text-[11px] opacity-80">{formatearCOP(op.precio)}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Fecha salida
          </label>
          <input
            type="date"
            value={fechaSalida}
            onChange={(e) => setFechaSalida(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Hora salida
          </label>
          <input
            type="time"
            value={horaSalida}
            onChange={(e) => setHoraSalida(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Total a cobrar (COP)
          </label>
          <input
            type="number"
            min="0"
            step="1000"
            value={tarifa}
            onChange={(e) => setTarifa(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm font-bold outline-none focus:border-palmas-red"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Método de pago
          </label>
          <select
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white outline-none focus:border-palmas-red"
          >
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={enviando || !turnoAbierto}
        className="w-full py-3 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
      >
        {enviando && <Spinner size="sm" />}
        <span>Registrar ingreso · {formatearCOP(tarifa)}</span>
      </button>
    </form>
  );
}
