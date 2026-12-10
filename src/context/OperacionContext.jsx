import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { useConfig } from './ConfigContext';
import { escucharHabitaciones } from '../services/habitacionesService';
import { escucharEstanciasActivas } from '../services/estanciasService';
import { escucharReservas, marcarCabanaReservada } from '../services/reservasService';
import { escucharTurnoAbierto } from '../services/turnosService';
import { aDate } from '../utils/fecha';
import { calcularEstadoTiempo } from '../utils/semaforo';
import { desbloquearAudio, reproducirAlertaSonora } from '../utils/sonido';

const OperacionContext = createContext(null);

const leerSetSession = (clave) => {
  try {
    const raw = sessionStorage.getItem(clave);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
};

const guardarSetSession = (clave, set) => {
  try {
    sessionStorage.setItem(clave, JSON.stringify([...set]));
  } catch {
    // Ignorar si sessionStorage no está disponible
  }
};

export function OperacionProvider({ children }) {
  const { usuario } = useAuth();
  const { config } = useConfig();

  const [habitaciones, setHabitaciones] = useState([]);
  const [estanciasActivas, setEstanciasActivas] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [turnoAbierto, setTurnoAbierto] = useState(null);
  const [cargandoOperacion, setCargandoOperacion] = useState(true);
  const [ahoraMs, setAhoraMs] = useState(() => Date.now());
  const [sonidoActivo, setSonidoActivo] = useState(true);
  const [audioInteractuado, setAudioInteractuado] = useState(false);
  const [colaAlertas, setColaAlertas] = useState([]);

  // Escuchas en tiempo real mientras haya sesión activa
  useEffect(() => {
    if (!usuario) {
      setHabitaciones([]);
      setEstanciasActivas([]);
      setReservas([]);
      setTurnoAbierto(null);
      setCargandoOperacion(false);
      return;
    }

    setCargandoOperacion(true);
    let listos = { hab: false, est: false, res: false, tur: false };
    const marcarListo = (k) => {
      listos[k] = true;
      if (listos.hab && listos.est && listos.res && listos.tur) {
        setCargandoOperacion(false);
      }
    };

    const unsubHab = escucharHabitaciones((data) => {
      setHabitaciones(data);
      marcarListo('hab');
    });
    const unsubEst = escucharEstanciasActivas((data) => {
      setEstanciasActivas(data);
      marcarListo('est');
    });
    const unsubRes = escucharReservas((data) => {
      setReservas(data);
      marcarListo('res');
    });
    const unsubTur = escucharTurnoAbierto((data) => {
      setTurnoAbierto(data);
      marcarListo('tur');
    });

    return () => {
      unsubHab();
      unsubEst();
      unsubRes();
      unsubTur();
    };
  }, [usuario]);

  // Temporizador global único de 1 segundo para todas las tarjetas y alertas
  useEffect(() => {
    if (!usuario) return;
    const id = setInterval(() => setAhoraMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, [usuario]);

  // Desbloqueo de audio en la primera interacción del usuario
  useEffect(() => {
    const activar = () => {
      desbloquearAudio().then((ok) => {
        if (ok) setAudioInteractuado(true);
      });
    };
    window.addEventListener('pointerdown', activar, { once: true });
    window.addEventListener('keydown', activar, { once: true });
    return () => {
      window.removeEventListener('pointerdown', activar);
      window.removeEventListener('keydown', activar);
    };
  }, []);

  const mapaEstanciasPorId = useMemo(() => {
    const m = {};
    for (const e of estanciasActivas) m[e.id] = e;
    return m;
  }, [estanciasActivas]);

  const mapaReservasPorId = useMemo(() => {
    const m = {};
    for (const r of reservas) m[r.id] = r;
    return m;
  }, [reservas]);

  // Promueve cabañas disponibles a "reservada" cuando su reserva entra en la ventana próxima
  useEffect(() => {
    if (!usuario || habitaciones.length === 0 || reservas.length === 0) return;
    const ventanaMs = (Number(config.minutosAnticipacionReserva) || 60) * 60000;

    for (const r of reservas) {
      if (!['pendiente', 'confirmada'].includes(r.estado)) continue;
      const inicio = aDate(r.fechaHoraInicio);
      if (!inicio) continue;
      const diff = inicio.getTime() - ahoraMs;
      if (diff <= ventanaMs && diff >= -ventanaMs) {
        const hab = habitaciones.find((h) => h.id === String(r.numeroHabitacion));
        if (hab && hab.estado === 'disponible') {
          marcarCabanaReservada(hab.numero, r.id).catch(() => {});
        }
      }
    }
  }, [usuario, habitaciones, reservas, ahoraMs, config.minutosAnticipacionReserva]);

  // Control de alertas de tiempo (umbral rojo una vez + tiempo cumplido una vez por estancia)
  useEffect(() => {
    if (!usuario || estanciasActivas.length === 0) return;
    const yaAlertadasRojo = leerSetSession('palmas_alertas_rojo');
    const yaAlertadasCero = leerSetSession('palmas_alertas_cero');

    for (const est of estanciasActivas) {
      const info = calcularEstadoTiempo(est.horaSalida, config, ahoraMs);
      if (info.estadoSemaforo === 'rojo' && !yaAlertadasRojo.has(est.id)) {
        yaAlertadasRojo.add(est.id);
        guardarSetSession('palmas_alertas_rojo', yaAlertadasRojo);
        if (sonidoActivo) reproducirAlertaSonora(false);
        toast(`⚠️ La cabaña ${est.numeroHabitacion} está por terminar.`, { duration: 6000 });
        setColaAlertas((prev) =>
          prev.some((x) => x.estanciaId === est.id)
            ? prev
            : [...prev, { estanciaId: est.id, numeroHabitacion: est.numeroHabitacion, tipo: 'por_vencer' }]
        );
      } else if (info.excedido && !yaAlertadasCero.has(est.id)) {
        yaAlertadasCero.add(est.id);
        guardarSetSession('palmas_alertas_cero', yaAlertadasCero);
        if (sonidoActivo) reproducirAlertaSonora(true);
        toast.error(`⏰ ¡Tiempo cumplido en la cabaña ${est.numeroHabitacion}!`, { duration: 7000 });
      }
    }
  }, [usuario, estanciasActivas, ahoraMs, config, sonidoActivo]);

  const cerrarAlertaActual = () => {
    setColaAlertas((prev) => prev.slice(1));
  };

  const activarAudioManual = async () => {
    await desbloquearAudio();
    setAudioInteractuado(true);
    setSonidoActivo(true);
    await reproducirAlertaSonora(false);
  };

  return (
    <OperacionContext.Provider
      value={{
        habitaciones,
        estanciasActivas,
        reservas,
        turnoAbierto,
        cargandoOperacion,
        ahoraMs,
        mapaEstanciasPorId,
        mapaReservasPorId,
        sonidoActivo,
        setSonidoActivo,
        audioInteractuado,
        activarAudioManual,
        alertaTiempoActual: colaAlertas[0] || null,
        cerrarAlertaActual,
      }}
    >
      {children}
    </OperacionContext.Provider>
  );
}

export function useOperacion() {
  const ctx = useContext(OperacionContext);
  if (!ctx) throw new Error('useOperacion debe usarse dentro de OperacionProvider');
  return ctx;
}
