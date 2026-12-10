import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Spinner from './Spinner';

export default function ConfirmDialog({
  abierto,
  onCerrar,
  onConfirmar,
  titulo = 'Confirmar acción',
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  peligro = true,
  cargando = false,
}) {
  return (
    <Modal abierto={abierto} onCerrar={cargando ? undefined : onCerrar} titulo={titulo} tamano="sm">
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              peligro ? 'bg-rose-50 text-palmas-red' : 'bg-amber-50 text-amber-600'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
          </div>
          <p className="text-sm text-gray-700 leading-relaxed pt-1">{mensaje}</p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCerrar}
            disabled={cargando}
            className="px-4 py-2 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            disabled={cargando}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white transition-colors disabled:opacity-60 ${
              peligro
                ? 'bg-palmas-red hover:bg-palmas-redHover'
                : 'bg-palmas-dark hover:bg-gray-800'
            }`}
          >
            {cargando && <Spinner size="sm" />}
            {textoConfirmar}
          </button>
        </div>
      </div>
    </Modal>
  );
}
