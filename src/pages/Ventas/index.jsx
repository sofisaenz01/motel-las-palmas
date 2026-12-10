import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  obtenerResumenPorFechas,
  obtenerVentasPorRango,
} from '../../services/ventasService';
import { traducirError } from '../../utils/errores';
import { exportarVentasCSV } from '../../utils/exportarCsv';
import {
  diasMesActualBogota,
  diasSemanaActualBogota,
  hoyBogotaStr,
  sumarDiasBogotaStr,
} from '../../utils/fecha';
import FiltrosVentas from './FiltrosVentas';
import GraficaVentas from './GraficaVentas';
import ResumenVentas from './ResumenVentas';
import TablaVentas from './TablaVentas';

export default function Ventas() {
  const hoy = hoyBogotaStr();
  const [fechaDesde, setFechaDesde] = useState(() => sumarDiasBogotaStr(hoy, -6));
  const [fechaHasta, setFechaHasta] = useState(hoy);
  const [metodoPago, setMetodoPago] = useState('todos');
  const [cabana, setCabana] = useState('todas');

  const [ventasCrudas, setVentasCrudas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [totalesResumen, setTotalesResumen] = useState({
    hoy: 0,
    semana: 0,
    mes: 0,
  });

  useEffect(() => {
    const cargarResumenes = async () => {
      try {
        const [rHoy, rSemana, rMes] = await Promise.all([
          obtenerResumenPorFechas([hoy]),
          obtenerResumenPorFechas(diasSemanaActualBogota()),
          obtenerResumenPorFechas(diasMesActualBogota()),
        ]);
        setTotalesResumen({
          hoy: rHoy.totalIngresos,
          semana: rSemana.totalIngresos,
          mes: rMes.totalIngresos,
        });
      } catch {
        // Silencioso si no hay resumen aún
      }
    };
    cargarResumenes();
  }, [hoy]);

  useEffect(() => {
    if (!fechaDesde || !fechaHasta || fechaDesde > fechaHasta) return;
    let activo = true;
    setCargando(true);
    obtenerVentasPorRango({ fechaDesde, fechaHasta })
      .then((lista) => {
        if (activo) setVentasCrudas(lista);
      })
      .catch((error) => {
        if (activo) toast.error(traducirError(error, 'Error al consultar ventas.'));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [fechaDesde, fechaHasta]);

  const ventasFiltradas = useMemo(() => {
    return ventasCrudas.filter((v) => {
      const okPago = metodoPago === 'todos' || v.metodoPago === metodoPago;
      const okCabana =
        cabana === 'todas' || String(v.numeroHabitacion) === String(cabana);
      return okPago && okCabana;
    });
  }, [ventasCrudas, metodoPago, cabana]);

  const totalEfectivoFiltro = useMemo(
    () =>
      ventasFiltradas
        .filter((v) => v.metodoPago === 'efectivo')
        .reduce((s, v) => s + (Number(v.monto) || 0), 0),
    [ventasFiltradas]
  );

  const totalTransferenciaFiltro = useMemo(
    () =>
      ventasFiltradas
        .filter((v) => v.metodoPago === 'transferencia')
        .reduce((s, v) => s + (Number(v.monto) || 0), 0),
    [ventasFiltradas]
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-palmas-dark">
          Historial de ventas
        </h1>
        <p className="text-sm text-palmas-muted mt-0.5">
          Registro inmutable de estancias, extensiones y ajustes
        </p>
      </div>

      <ResumenVentas
        totalHoy={totalesResumen.hoy}
        totalSemana={totalesResumen.semana}
        totalMes={totalesResumen.mes}
        totalEfectivoFiltro={totalEfectivoFiltro}
        totalTransferenciaFiltro={totalTransferenciaFiltro}
      />

      <FiltrosVentas
        fechaDesde={fechaDesde}
        onFechaDesde={setFechaDesde}
        fechaHasta={fechaHasta}
        onFechaHasta={setFechaHasta}
        metodoPago={metodoPago}
        onMetodoPago={setMetodoPago}
        cabana={cabana}
        onCabana={setCabana}
        onExportar={() => {
          exportarVentasCSV(ventasFiltradas);
          toast.success('✅ Archivo CSV descargado.');
        }}
        deshabilitarExportar={ventasFiltradas.length === 0}
      />

      <GraficaVentas ventas={ventasFiltradas} />

      <TablaVentas ventas={ventasFiltradas} cargando={cargando} />
    </div>
  );
}
