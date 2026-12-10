import { useEffect, useState } from 'react';
import { useOperacion } from '../../context/OperacionContext';
import { obtenerHistorialTurnos } from '../../services/turnosService';
import FormAbrirTurno from './FormAbrirTurno';
import FormCerrarTurno from './FormCerrarTurno';
import HistorialCierres from './HistorialCierres';
import TurnoActual from './TurnoActual';

export default function CierreCaja() {
  const { turnoAbierto } = useOperacion();
  const [historial, setHistorial] = useState([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [modalCerrarAbierto, setModalCerrarAbierto] = useState(false);

  const cargarHistorial = async () => {
    setCargandoHistorial(true);
    try {
      const lista = await obtenerHistorialTurnos(30);
      setHistorial(lista);
    } catch (error) {
      console.error('Error cargando historial de turnos:', error);
    } finally {
      setCargandoHistorial(false);
    }
  };

  useEffect(() => {
    cargarHistorial();
  }, [turnoAbierto?.id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-palmas-dark">Cierre de caja</h1>
        <p className="text-sm text-palmas-muted mt-0.5">
          Control del turno actual y cuadre de efectivo
        </p>
      </div>

      {turnoAbierto ? (
        <TurnoActual
          turno={turnoAbierto}
          onAbrirCierre={() => setModalCerrarAbierto(true)}
        />
      ) : (
        <FormAbrirTurno />
      )}

      <HistorialCierres turnos={historial} cargando={cargandoHistorial} />

      <FormCerrarTurno
        abierto={modalCerrarAbierto}
        onCerrar={() => {
          setModalCerrarAbierto(false);
          cargarHistorial();
        }}
        turno={turnoAbierto}
      />
    </div>
  );
}
