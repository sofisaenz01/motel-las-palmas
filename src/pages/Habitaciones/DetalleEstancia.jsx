import { useState } from 'react';
import { Car, Clock, Edit3, LogOut, Phone, User } from 'lucide-react';
import Badge from '../../components/Badge';
import { useConfig } from '../../context/ConfigContext';
import { formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';
import { calcularEstadoTiempo } from '../../utils/semaforo';
import { ETIQUETAS_TARIFA } from '../../utils/tarifas';
import FormEditarEstancia from './FormEditarEstancia';

export default function DetalleEstancia({
  estancia,
  ahoraMs,
  turnoAbierto,
  onAbrirExtender,
  onSolicitarLiberar,
}) {
  const { config } = useConfig();
  const [editando, setEditando] = useState(false);

  const infoTiempo = calcularEstadoTiempo(estancia.horaSalida, config, ahoraMs);

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-palmas-dark text-white flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-gray-300">
            {infoTiempo.excedido ? 'Tiempo cumplido' : 'Tiempo restante'}
          </p>
          <p className="text-2xl font-mono font-extrabold mt-0.5">
            {infoTiempo.textoContador}
          </p>
        </div>
        <Badge
          variant={
            infoTiempo.estadoSemaforo === 'vencido'
              ? 'rojo'
              : infoTiempo.estadoSemaforo
          }
        >
          {infoTiempo.etiquetaEstado}
        </Badge>
      </div>

      <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-sm">
        <div className="flex items-center gap-2 font-semibold text-palmas-dark">
          <User className="w-4 h-4 text-palmas-muted" />
          <span>{estancia.huesped?.nombre || 'Sin nombre'}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600">
          <div>Doc: {estancia.huesped?.documento || '—'}</div>
          <div className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5" />
            {estancia.huesped?.telefono || '—'}
          </div>
          {estancia.huesped?.placa && (
            <div className="flex items-center gap-1 font-semibold text-palmas-dark">
              <Car className="w-3.5 h-3.5" />
              Placa: {estancia.huesped.placa}
            </div>
          )}
        </div>
      </div>

      {!editando ? (
        <>
          <div className="p-4 rounded-2xl border border-gray-200 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-palmas-muted">Entrada:</span>
              <span className="font-medium">{formatearFechaHora(estancia.horaEntrada)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-palmas-muted">Salida programada:</span>
              <span className="font-semibold">{formatearFechaHora(estancia.horaSalida)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-palmas-muted">Tarifa:</span>
              <span className="font-medium">
                {ETIQUETAS_TARIFA[estancia.tipoTarifa] || estancia.tipoTarifa} (
                {formatearCOP(estancia.tarifaBase)})
              </span>
            </div>
            {estancia.extras?.length > 0 && (
              <div className="flex justify-between text-xs text-palmas-green font-semibold">
                <span>Extensiones ({estancia.extras.length}):</span>
                <span>
                  +
                  {formatearCOP(
                    estancia.extras.reduce((s, x) => s + (Number(x.monto) || 0), 0)
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-palmas-muted">Método de pago:</span>
              <span className="capitalize font-medium">{estancia.metodoPago}</span>
            </div>
            <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
              <span className="font-bold text-palmas-dark">Total pagado:</span>
              <span className="text-lg font-extrabold text-palmas-dark">
                {formatearCOP(estancia.total)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setEditando(true)}
              className="py-2.5 px-3 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-palmas-dark flex items-center justify-center gap-1.5"
            >
              <Edit3 className="w-4 h-4" />
              Editar datos
            </button>
            <button
              type="button"
              onClick={onAbrirExtender}
              className="py-2.5 px-3 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Clock className="w-4 h-4" />
              Extender tiempo
            </button>
          </div>

          <button
            type="button"
            onClick={onSolicitarLiberar}
            className="w-full py-3 rounded-xl bg-palmas-red hover:bg-palmas-redHover text-white text-sm font-semibold flex items-center justify-center gap-2 transition"
          >
            <LogOut className="w-4 h-4" />
            Liberar cabaña
          </button>
        </>
      ) : (
        <FormEditarEstancia
          estancia={estancia}
          turnoAbierto={turnoAbierto}
          onCancelar={() => setEditando(false)}
          onExito={() => setEditando(false)}
        />
      )}
    </div>
  );
}
