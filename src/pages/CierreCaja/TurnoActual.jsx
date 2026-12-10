import { Banknote, CreditCard, Lock, Users, Wallet } from 'lucide-react';
import StatCard from '../../components/StatCard';
import { formatearFechaHora } from '../../utils/fecha';
import { formatearCOP } from '../../utils/moneda';

export default function TurnoActual({ turno, onAbrirCierre }) {
  const efectivoEsperado =
    Number(turno.efectivoInicial || 0) + Number(turno.totalEfectivoSistema || 0);

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-palmas-green border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-palmas-green animate-pulse" />
            Turno abierto
          </span>
          <h2 className="text-lg font-bold text-palmas-dark mt-1.5">
            Turno en curso
          </h2>
          <p className="text-xs text-palmas-muted">
            Inicio: {formatearFechaHora(turno.inicio)} · Responsable:{' '}
            {turno.empleadoEmail || 'Turno activo'}
          </p>
        </div>

        <button
          type="button"
          onClick={onAbrirCierre}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-palmas-red hover:bg-palmas-redHover text-white text-sm font-semibold shadow-sm transition"
        >
          <Lock className="w-4 h-4" />
          <span>Cerrar turno</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          titulo="Efectivo inicial"
          valor={formatearCOP(turno.efectivoInicial)}
          icon={Wallet}
          colorIcono="bg-gray-100 text-palmas-dark"
        />
        <StatCard
          titulo="Efectivo vendido"
          valor={formatearCOP(turno.totalEfectivoSistema)}
          icon={Banknote}
          colorIcono="bg-emerald-50 text-palmas-green"
        />
        <StatCard
          titulo="Transferencias"
          valor={formatearCOP(turno.totalTransferenciaSistema)}
          icon={CreditCard}
          colorIcono="bg-blue-50 text-blue-600"
        />
        <StatCard
          titulo="Estancias del turno"
          valor={turno.cantidadEstancias || 0}
          subtitulo={`Esperado en caja: ${formatearCOP(efectivoEsperado)}`}
          icon={Users}
          colorIcono="bg-purple-50 text-purple-600"
        />
      </div>

      <div className="p-4 rounded-2xl bg-palmas-dark text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-xs text-gray-300 uppercase tracking-wide">
            Efectivo esperado en caja
          </p>
          <p className="text-xs text-gray-400">
            Efectivo inicial + ventas en efectivo
          </p>
        </div>
        <p className="text-2xl font-extrabold">{formatearCOP(efectivoEsperado)}</p>
      </div>
    </div>
  );
}
