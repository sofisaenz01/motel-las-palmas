import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Volume2, VolumeX } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useOperacion } from '../context/OperacionContext';
import ModalAlertaTiempo from '../pages/Habitaciones/ModalAlertaTiempo';
import BottomNav from './BottomNav';
import Logo from './Logo';
import Sidebar from './Sidebar';

export default function Layout() {
  const { usuario, cerrarSesion } = useAuth();
  const {
    turnoAbierto,
    sonidoActivo,
    setSonidoActivo,
    audioInteractuado,
    activarAudioManual,
  } = useOperacion();
  const navigate = useNavigate();
  const [avisoCerrado, setAvisoCerrado] = useState(false);

  const handleLogout = async () => {
    await cerrarSesion();
    toast.success('Sesión cerrada.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-palmas-bg flex flex-col md:flex-row">
      <Sidebar
        usuarioEmail={usuario?.email}
        turnoAbierto={turnoAbierto}
        sonidoActivo={sonidoActivo}
        onToggleSonido={() => setSonidoActivo((v) => !v)}
        onCerrarSesion={handleLogout}
      />

      {/* Encabezado móvil */}
      <header className="md:hidden bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between sticky top-0 z-20">
        <Logo size="sm" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSonidoActivo((v) => !v)}
            className="p-2 rounded-xl bg-gray-100 text-palmas-dark"
            aria-label="Activar o silenciar sonido"
          >
            {sonidoActivo ? (
              <Volume2 className="w-4 h-4 text-palmas-green" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-500" />
            )}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-xl bg-rose-50 text-palmas-red"
            aria-label="Cerrar sesión"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 md:pl-64 pb-20 md:pb-8">
        <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-4">
          {!audioInteractuado && !avisoCerrado && (
            <div className="bg-palmas-dark text-white rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-card">
              <p className="text-xs sm:text-sm">
                🔔 Haz clic en <strong>Activar alertas sonoras</strong> para escuchar los
                avisos cuando una cabaña esté por terminar.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={activarAudioManual}
                  className="px-3.5 py-1.5 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white text-xs font-semibold"
                >
                  Activar alertas sonoras
                </button>
                <button
                  type="button"
                  onClick={() => setAvisoCerrado(true)}
                  className="px-2.5 py-1.5 rounded-xl text-xs text-gray-300 hover:text-white"
                >
                  Omitir
                </button>
              </div>
            </div>
          )}

          <Outlet />
        </div>
      </main>

      <BottomNav />
      <ModalAlertaTiempo />
    </div>
  );
}
