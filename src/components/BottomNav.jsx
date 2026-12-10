import { NavLink } from 'react-router-dom';
import { ENLACES_NAV } from './Sidebar';

export default function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 z-30 px-1 py-1.5 flex items-center justify-around shadow-lg">
      {ENLACES_NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl text-[11px] font-medium transition-colors ${
              isActive ? 'text-palmas-red font-semibold' : 'text-gray-500 hover:text-palmas-dark'
            }`
          }
        >
          <Icon className="w-5 h-5" />
          <span className="truncate max-w-[68px]">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
