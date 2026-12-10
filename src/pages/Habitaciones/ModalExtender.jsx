import { useState } from 'react';
import { Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { extenderEstancia } from '../../services/estanciasAccionesService';
import { traducirError } from '../../utils/errores';
import { formatearCOP } from '../../utils/moneda';
import { calcularMontoHorasAdicionales } from '../../utils/tarifas';

export default function ModalExtender({
  abierto,
  onCerrar,
  estancia,
  turnoAbierto,
}) {
  const { config } = useConfig();
  const [horas, setHoras] = useState(1);
  const [metodoPago, setMetodoPago] = useState(estancia?.metodoPago || 'efectivo');
  const [enviando, setEnviando] = useState(false);

  if (!estancia) return null;

  const montoExtra = calcularMontoHorasAdicionales(horas, config);

  const handleConfirmar = async (e) => {
    e.preventDefault();
    if (!turnoAbierto) {
      toast.error('Debes abrir un turno de caja para extender una estancia.');
      return;
    }
    setEnviando(true);
    try {
      const res = await extenderEstancia({
        estanciaId: estancia.id,
        horasAdicionales: horas,
        metodoPago,
        config,
        turnoId: turnoAbierto.id,
      });
      toast.success(
        `⏱️ Se extendió ${horas} ${horas === 1 ? 'hora' : 'horas'} en la cabaña ${
          estancia.numeroHabitacion
        }. Nuevo total: ${formatearCOP(res.nuevoTotal)}.`
      );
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
      titulo={`Extender cabaña ${estancia.numeroHabitacion}`}
      subtitulo={`Valor por hora adicional: ${formatearCOP(config.tarifaHoraAdicional)}`}
      tamano="sm"
    >
      <form onSubmit={handleConfirmar} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">
            Horas adicionales
          </label>
          <div className="grid grid-cols-4 gap-2 mb-2">
            {[1, 2, 3, 4].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHoras(h)}
                className={`py-2 rounded-xl text-sm font-bold border transition ${
                  Number(horas) === h
                    ? 'bg-palmas-dark text-white border-palmas-dark'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                +{h}h
              </button>
            ))}
          </div>
          <input
            type="number"
            min="1"
            max="12"
            value={horas}
            onChange={(e) => setHoras(Math.max(1, Number(e.target.value) || 1))}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Método de pago de la extensión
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

        <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-sm">
          <span className="text-gray-600 font-medium">Valor adicional:</span>
          <span className="text-lg font-extrabold text-palmas-dark">
            {formatearCOP(montoExtra)}
          </span>
        </div>

        <div className="flex justify-end gap-2">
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
            disabled={enviando || !turnoAbierto}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-palmas-green hover:bg-palmas-greenHover text-white disabled:opacity-60"
          >
            {enviando ? <Spinner size="sm" /> : <Clock className="w-4 h-4" />}
            <span>Confirmar extensión</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
