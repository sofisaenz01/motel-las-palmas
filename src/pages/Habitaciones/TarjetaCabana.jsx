import { Car } from 'lucide-react';
import { calcularEstadoTiempo } from '../../utils/semaforo';
import { formatearHora } from '../../utils/fecha';

const ESTILOS_SEMAFORO = {
  verde: { borde: 'border-estado-ocupadaVerde', badge: null },
  amarillo: { borde: 'border-estado-ocupadaAmarillo', badge: null },
  rojo: { borde: 'border-estado-ocupadaRojo animate-pulsoSuave', badge: 'POR TERMINAR' },
  vencido: {
    borde: 'border-estado-vencida animate-pulsoSuave',
    badge: 'TIEMPO CUMPLIDO',
  },
};

export default function TarjetaCabana({
  cabana,
  estancia,
  reserva,
  config,
  ahoraMs,
  onSeleccionar,
  onSolicitarSalidaRapida,
}) {
  const { estado, numero, tipo } = cabana;

  const infoTiempo =
    estado === 'ocupada' && estancia
      ? calcularEstadoTiempo(estancia.horaSalida, config, ahoraMs)
      : null;

  let claseBorde = 'border-estado-disponible';
  if (estado === 'limpieza') claseBorde = 'border-estado-limpieza';
  if (estado === 'reservada') claseBorde = 'border-estado-reservada';
  if (estado === 'ocupada' && infoTiempo) {
    claseBorde = ESTILOS_SEMAFORO[infoTiempo.estadoSemaforo]?.borde || 'border-estado-ocupadaVerde';
  }

  const nombreHuesped =
    estado === 'ocupada'
      ? estancia?.huesped?.nombre
      : estado === 'reservada'
      ? reserva?.huesped?.nombre
      : '';

  const tienePlaca = Boolean(estado === 'ocupada' && estancia?.huesped?.placa);

  return (
    <div
      onClick={() => onSeleccionar(cabana)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSeleccionar(cabana);
        }
      }}
      className={`group relative bg-white rounded-2xl border-2 ${claseBorde} shadow-card hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between overflow-hidden min-h-[180px]`}
    >
      {/* Indicador de placa / estado vencido */}
      <div className="px-3.5 pt-3 flex items-center justify-between min-h-[26px]">
        {infoTiempo?.excedido ? (
          <span className="px-2 py-0.5 rounded-full bg-estado-vencida text-white text-[10px] font-bold tracking-wider">
            TIEMPO CUMPLIDO
          </span>
        ) : infoTiempo?.estadoSemaforo === 'rojo' ? (
          <span className="px-2 py-0.5 rounded-full bg-estado-ocupadaRojo text-white text-[10px] font-bold tracking-wider">
            POR VENCER
          </span>
        ) : (
          <span />
        )}
        {tienePlaca && (
          <span
            title={`Placa: ${estancia.huesped.placa}`}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-gray-100 text-palmas-dark text-[10px] font-bold"
          >
            <Car className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Centro: número grande, tipo y huésped */}
      <div className="px-4 py-2 text-center flex-1 flex flex-col items-center justify-center">
        <span className="text-4xl sm:text-5xl font-extrabold text-palmas-dark leading-none tracking-tight">
          {numero}
        </span>
        <span className="text-xs text-palmas-muted font-medium mt-1.5">{tipo}</span>
        {nombreHuesped && (
          <span className="text-[11px] font-bold uppercase tracking-wide text-gray-700 mt-1.5 truncate max-w-full px-2">
            {nombreHuesped}
          </span>
        )}
      </div>

      {/* Barra inferior de acción */}
      <div className="p-2.5 pt-1">
        {estado === 'ocupada' && infoTiempo ? (
          <div className="flex items-center gap-1.5">
            <div
              className={`flex-1 py-2 px-2 rounded-xl text-center font-mono text-xs sm:text-sm font-bold text-white truncate ${
                infoTiempo.excedido
                  ? 'bg-estado-vencida'
                  : infoTiempo.estadoSemaforo === 'rojo'
                  ? 'bg-estado-ocupadaRojo'
                  : 'bg-palmas-dark'
              }`}
            >
              {infoTiempo.textoContador}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSolicitarSalidaRapida(cabana);
              }}
              className="px-3 py-2 rounded-xl bg-gray-200 hover:bg-gray-300 text-palmas-dark text-xs font-bold transition-colors shrink-0"
            >
              SALIR
            </button>
          </div>
        ) : estado === 'disponible' ? (
          <div className="w-full py-2 rounded-xl bg-estado-disponible text-white text-xs font-bold text-center tracking-wider">
            DISPONIBLE
          </div>
        ) : estado === 'limpieza' ? (
          <div className="w-full py-2 rounded-xl bg-estado-limpieza text-white text-xs font-bold text-center tracking-wider">
            EN LIMPIEZA
          </div>
        ) : (
          <div className="w-full py-2 px-2 rounded-xl bg-estado-reservada text-white text-xs font-bold text-center tracking-wider truncate">
            RESERVADA {reserva ? `· ${formatearHora(reserva.fechaHoraInicio)}` : ''}
          </div>
        )}
      </div>
    </div>
  );
}
