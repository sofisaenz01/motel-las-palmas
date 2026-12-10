import { useState } from 'react';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { actualizarEstancia } from '../../services/estanciasAccionesService';
import { traducirError } from '../../utils/errores';
import {
  construirFechaBogota,
  formatearFechaBogotaStr,
  formatearHoraInput,
} from '../../utils/fecha';
import { calcularTarifaBase } from '../../utils/tarifas';

export default function FormEditarEstancia({ estancia, turnoAbierto, onCancelar, onExito }) {
  const { config } = useConfig();
  const [guardando, setGuardando] = useState(false);
  const [tipoTarifa, setTipoTarifa] = useState(estancia.tipoTarifa || '1hora');
  const [tarifaBase, setTarifaBase] = useState(estancia.tarifaBase || 0);
  const [metodoPago, setMetodoPago] = useState(estancia.metodoPago || 'efectivo');
  const [fechaSalida, setFechaSalida] = useState(() =>
    formatearFechaBogotaStr(estancia.horaSalida)
  );
  const [horaSalida, setHoraSalida] = useState(() =>
    formatearHoraInput(estancia.horaSalida)
  );

  const handleCambioTipo = (nuevoTipo) => {
    setTipoTarifa(nuevoTipo);
    setTarifaBase(calcularTarifaBase(nuevoTipo, config));
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    const nuevaSalida = construirFechaBogota(fechaSalida, horaSalida);
    setGuardando(true);
    try {
      await actualizarEstancia({
        estanciaId: estancia.id,
        nuevaHoraSalida: nuevaSalida,
        nuevoTipoTarifa: tipoTarifa,
        nuevaTarifaBase: Number(tarifaBase) || 0,
        nuevoMetodoPago: metodoPago,
        turnoId: turnoAbierto?.id,
      });
      toast.success('✅ Estancia actualizada correctamente.');
      onExito();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleGuardar} className="space-y-3 border-t pt-3">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="block text-xs font-semibold mb-1">Fecha salida</label>
          <input
            type="date"
            value={fechaSalida}
            onChange={(e) => setFechaSalida(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Hora salida</label>
          <input
            type="time"
            value={horaSalida}
            onChange={(e) => setHoraSalida(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="block text-xs font-semibold mb-1">Tarifa</label>
          <select
            value={tipoTarifa}
            onChange={(e) => handleCambioTipo(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="1hora">1 hora</option>
            <option value="2horas">2 horas</option>
            <option value="amanecida">Amanecida</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Valor base</label>
          <input
            type="number"
            min="0"
            step="1000"
            value={tarifaBase}
            onChange={(e) => setTarifaBase(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Pago</label>
          <select
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="efectivo">Efectivo</option>
            <option value="transferencia">Transferencia</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancelar}
          disabled={guardando}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 text-gray-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-palmas-dark text-white"
        >
          {guardando && <Spinner size="sm" />}
          Guardar cambios
        </button>
      </div>
    </form>
  );
}
