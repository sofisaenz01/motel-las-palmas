import { NavLink } from 'react-router-dom';
import {
  BedDouble,
  CalendarClock,
  LayoutDashboard,
  LogOut,
  Receipt,
  Vault,
  Volume2,
  VolumeX,
} from 'lucide-react';
import Logo from './Logo';

export const ENLACES_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/habitaciones', label: 'Cabañas', icon: BedDouble },
  { to: '/reservas', label: 'Reservas', icon: CalendarClock },
  { to: '/ventas', label: 'Ventas', icon: Receipt },
  { to: '/cierre', label: 'Cierre de caja', icon: Vault },
];

export default function Sidebar({
  usuarioEmail,
  turnoAbierto,
  sonidoActivo,
  onToggleSonido,
  onCerrarSesion,
}) {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:fixed md:inset-y-0 bg-palmas-dark text-white z-30">
      <div className="px-5 py-5 border-b border-white/10 flex flex-col items-center bg-white">
        <Logo size="md" />
      </div>

      <div className="px-4 py-3 border-b border-white/10">
        <div
          className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between ${
            turnoAbierto
              ? 'bg-palmas-green/20 text-emerald-300 border border-palmas-green/30'
              : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
          }`}
        >
          <span>{turnoAbierto ? 'Turno abierto' : 'Sin turno abierto'}</span>
          <span
            className={`w-2 h-2 rounded-full ${
              turnoAbierto ? 'bg-palmas-green animate-pulse' : 'bg-amber-400'
            }`}
          />
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {ENLACES_NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-palmas-red text-white shadow-sm'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon className="w-5 h-5 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <button
          type="button"
          onClick={onToggleSonido}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-medium text-gray-300 hover:bg-white/10 hover:text-white transition-colors"
        >
          <span className="flex items-center gap-2">
            {sonidoActivo ? (
              <Volume2 className="w-4 h-4 text-palmas-green" />
            ) : (
              <VolumeX className="w-4 h-4 text-gray-400" />
            )}
            Sonido de alertas
          </span>
          <span className={sonidoActivo ? 'text-emerald-400' : 'text-gray-500'}>
            {sonidoActivo ? 'Activo' : 'Silenciado'}
          </span>
        </button>

        {usuarioEmail && (
          <p className="px-3.5 text-[11px] text-gray-400 truncate" title={usuarioEmail}>
            {usuarioEmail}
          </p>
        )}

        <button
          type="button"
          onClick={onCerrarSesion}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/15 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
