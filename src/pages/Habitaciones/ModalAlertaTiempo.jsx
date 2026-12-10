import { useState } from 'react';
import { BellRing, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../../components/Modal';
import Spinner from '../../components/Spinner';
import { useConfig } from '../../context/ConfigContext';
import { useOperacion } from '../../context/OperacionContext';
import { extenderEstancia } from '../../services/estanciasAccionesService';
import { traducirError } from '../../utils/errores';
import { formatearCOP } from '../../utils/moneda';
import ModalExtender from './ModalExtender';

export default function ModalAlertaTiempo() {
  const { config } = useConfig();
  const {
    alertaTiempoActual,
    cerrarAlertaActual,
    mapaEstanciasPorId,
    turnoAbierto,
  } = useOperacion();

  const [extendiendo1h, setExtendiendo1h] = useState(false);
  const [mostrarOtroTiempo, setMostrarOtroTiempo] = useState(false);

  const estancia = alertaTiempoActual
    ? mapaEstanciasPorId[alertaTiempoActual.estanciaId]
    : null;

  if (!alertaTiempoActual && !mostrarOtroTiempo) return null;

  const handleExtender1Hora = async () => {
    if (!estancia) {
      cerrarAlertaActual();
      return;
    }
    if (!turnoAbierto) {
      toast.error('Debes abrir un turno de caja para extender el tiempo.');
      return;
    }
    setExtendiendo1h(true);
    try {
      const res = await extenderEstancia({
        estanciaId: estancia.id,
        horasAdicionales: 1,
        metodoPago: estancia.metodoPago || 'efectivo',
        config,
        turnoId: turnoAbierto.id,
      });
      toast.success(
        `⏱️ Se extendió 1 hora en la cabaña ${estancia.numeroHabitacion}. Nuevo total: ${formatearCOP(
          res.nuevoTotal
        )}.`
      );
      cerrarAlertaActual();
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setExtendiendo1h(false);
    }
  };

  return (
    <>
      {alertaTiempoActual && !mostrarOtroTiempo && (
        <Modal
          abierto={true}
          onCerrar={cerrarAlertaActual}
          titulo={`⚠️ Cabaña ${alertaTiempoActual.numeroHabitacion} por terminar`}
          tamano="sm"
        >
          <div className="space-y-5">
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-palmas-red text-white flex items-center justify-center shrink-0 animate-bounce">
                <BellRing className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-palmas-dark leading-relaxed">
                La cabaña <strong>{alertaTiempoActual.numeroHabitacion}</strong> está por
                terminar. Llámala y pregunta si desea extender el tiempo.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                disabled={extendiendo1h}
                onClick={handleExtender1Hora}
                className="w-full py-2.5 px-4 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {extendiendo1h ? <Spinner size="sm" /> : <Clock className="w-4 h-4" />}
                <span>Extender 1 hora</span>
              </button>

              <button
                type="button"
                disabled={extendiendo1h || !estancia}
                onClick={() => setMostrarOtroTiempo(true)}
                className="w-full py-2.5 px-4 rounded-xl bg-palmas-dark hover:bg-gray-800 text-white text-sm font-semibold"
              >
                Extender otro tiempo
              </button>

              <button
                type="button"
                disabled={extendiendo1h}
                onClick={cerrarAlertaActual}
                className="w-full py-2.5 px-4 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold"
              >
                No extiende
              </button>
            </div>
          </div>
        </Modal>
      )}

      {mostrarOtroTiempo && estancia && (
        <ModalExtender
          abierto={true}
          estancia={estancia}
          turnoAbierto={turnoAbierto}
          onCerrar={() => {
            setMostrarOtroTiempo(false);
            cerrarAlertaActual();
          }}
        />
      )}
    </>
  );
}
