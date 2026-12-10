import { useState } from 'react';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import { cerrarTurno } from '../../services/turnosService';
import { traducirError } from '../../utils/errores';
import { formatearCOP } from '../../utils/moneda';

export default function FormCerrarTurno({ abierto, onCerrar, turno }) {
  const [efectivoContado, setEfectivoContado] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [pedirConfirmacion, setPedirConfirmacion] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (!turno) return null;

  const esperado =
    Number(turno.efectivoInicial || 0) + Number(turno.totalEfectivoSistema || 0);
  const contadoNum = Number(efectivoContado) || 0;
  const hayValor = efectivoContado !== '';
  const diferencia = contadoNum - esperado;

  const handleConfirmarCierre = async () => {
    setEnviando(true);
    try {
      const res = await cerrarTurno({
        turnoId: turno.id,
        efectivoContado: contadoNum,
        observaciones,
      });
      toast.success(
        `✅ Turno cerrado. Diferencia: ${formatearCOP(res.diferencia)}.`
      );
      setPedirConfirmacion(false);
      onCerrar();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Modal
        abierto={abierto}
        onCerrar={enviando ? undefined : onCerrar}
        titulo="Cerrar turno de caja"
        subtitulo="Verifica el efectivo físico antes de confirmar el cierre"
        tamano="md"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!hayValor || contadoNum < 0) {
              toast.error('Ingresa el efectivo contado en caja.');
              return;
            }
            setPedirConfirmacion(true);
          }}
          className="space-y-4"
        >
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-palmas-muted">Efectivo inicial (base):</span>
              <span className="font-semibold">{formatearCOP(turno.efectivoInicial)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-palmas-muted">Ventas en efectivo:</span>
              <span className="font-semibold">
                {formatearCOP(turno.totalEfectivoSistema)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-gray-200 font-bold text-palmas-dark">
              <span>Efectivo esperado en caja:</span>
              <span>{formatearCOP(esperado)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Efectivo contado en caja *
            </label>
            <input
              type="number"
              min="0"
              step="500"
              required
              value={efectivoContado}
              onChange={(e) => setEfectivoContado(e.target.value)}
              placeholder="Ej. 250000"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base font-bold outline-none focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red"
            />
          </div>

          {hayValor && (
            <div
              className={`p-3.5 rounded-xl border text-sm font-bold flex items-center justify-between ${
                diferencia >= 0
                  ? 'bg-emerald-50 border-emerald-200 text-palmas-green'
                  : 'bg-rose-50 border-rose-200 text-palmas-red'
              }`}
            >
              <span>
                {diferencia === 0
                  ? 'Caja cuadrada exacto'
                  : diferencia > 0
                  ? 'Sobrante en caja'
                  : 'Faltante en caja'}
              </span>
              <span>{formatearCOP(diferencia)}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Observaciones (opcional)
            </label>
            <textarea
              rows={3}
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Novedades del turno, billetes, gastos menores..."
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCerrar}
              className="px-4 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-palmas-red hover:bg-palmas-redHover text-white"
            >
              <Lock className="w-4 h-4" />
              <span>Cerrar turno</span>
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        abierto={pedirConfirmacion}
        onCerrar={() => setPedirConfirmacion(false)}
        onConfirmar={handleConfirmarCierre}
        cargando={enviando}
        titulo="Confirmar cierre de caja"
        mensaje={`¿Seguro que deseas cerrar este turno con ${formatearCOP(
          contadoNum
        )} contados? Un turno cerrado no se puede reabrir ni modificar.`}
        textoConfirmar="Sí, cerrar turno"
      />
    </>
  );
}
