import { useEffect, useMemo, useState } from 'react';
import { useConfig } from '../../context/ConfigContext';
import { useOperacion } from '../../context/OperacionContext';
import { escucharResumenDias } from '../../services/ventasService';
import {
  diasSemanaActualBogota,
  formatearFechaCorta,
  hoyBogotaStr,
  ultimosNDiasBogota,
} from '../../utils/fecha';
import ModalExtender from '../Habitaciones/ModalExtender';
import GraficaIngresos from './GraficaIngresos';
import GraficaOcupacion from './GraficaOcupacion';
import GraficaPagos from './GraficaPagos';
import OcupacionCircular from './OcupacionCircular';
import ProximasAVencer from './ProximasAVencer';
import ProximasReservas from './ProximasReservas';
import TarjetasEstado from './TarjetasEstado';
import TarjetasIngresos from './TarjetasIngresos';

export default function Dashboard() {
  const { config } = useConfig();
  const {
    habitaciones,
    estanciasActivas,
    reservas,
    turnoAbierto,
    ahoraMs,
  } = useOperacion();

  const [resumenPorDia, setResumenPorDia] = useState({});
  const [estanciaAExtender, setEstanciaAExtender] = useState(null);

  const hoyStr = hoyBogotaStr();
  const ultimos7 = useMemo(() => ultimosNDiasBogota(7), []);
  const semanaActual = useMemo(() => diasSemanaActualBogota(), []);
  const fechasEscucha = useMemo(
    () => Array.from(new Set([...ultimos7, ...semanaActual])),
    [ultimos7, semanaActual]
  );

  useEffect(() => {
    const unsub = escucharResumenDias(fechasEscucha, (mapa) => {
      setResumenPorDia(mapa);
    });
    return () => unsub();
  }, [fechasEscucha]);

  const resumenHoy = resumenPorDia[hoyStr] || {
    totalIngresos: 0,
    totalEfectivo: 0,
    totalTransferencia: 0,
    cantidadEstancias: 0,
  };

  const totalSemana = useMemo(
    () =>
      semanaActual.reduce(
        (acc, f) => acc + (Number(resumenPorDia[f]?.totalIngresos) || 0),
        0
      ),
    [semanaActual, resumenPorDia]
  );

  const datos7Dias = useMemo(
    () =>
      ultimos7.map((f) => ({
        fecha: f,
        label: formatearFechaCorta(f),
        ingresos: Number(resumenPorDia[f]?.totalIngresos) || 0,
        estancias: Number(resumenPorDia[f]?.cantidadEstancias) || 0,
        efectivo: Number(resumenPorDia[f]?.totalEfectivo) || 0,
        transferencia: Number(resumenPorDia[f]?.totalTransferencia) || 0,
      })),
    [ultimos7, resumenPorDia]
  );

  const efectivo7 = datos7Dias.reduce((s, d) => s + d.efectivo, 0);
  const transferencia7 = datos7Dias.reduce((s, d) => s + d.transferencia, 0);

  const cabanasActivas = habitaciones.filter((h) => h.activa !== false).length;
  const cabanasOcupadas = habitaciones.filter((h) => h.estado === 'ocupada').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-palmas-dark">Dashboard</h1>
        <p className="text-sm text-palmas-muted mt-0.5">
          Resumen en tiempo real de Motel Las Palmas
        </p>
      </div>

      <TarjetasEstado habitaciones={habitaciones} />

      <TarjetasIngresos resumenHoy={resumenHoy} totalSemana={totalSemana} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <OcupacionCircular ocupadas={cabanasOcupadas} activas={cabanasActivas} />
        <div className="lg:col-span-2">
          <GraficaIngresos datos7Dias={datos7Dias} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GraficaPagos efectivo={efectivo7} transferencia={transferencia7} />
        <GraficaOcupacion datos7Dias={datos7Dias} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ProximasAVencer
          estanciasActivas={estanciasActivas}
          config={config}
          ahoraMs={ahoraMs}
          onExtender={(est) => setEstanciaAExtender(est)}
        />
        <ProximasReservas reservas={reservas} ahoraMs={ahoraMs} />
      </div>

      <ModalExtender
        abierto={Boolean(estanciaAExtender)}
        estancia={estanciaAExtender}
        turnoAbierto={turnoAbierto}
        onCerrar={() => setEstanciaAExtender(null)}
      />
    </div>
  );
}
