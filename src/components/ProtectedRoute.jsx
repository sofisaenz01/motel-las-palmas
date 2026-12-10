import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Spinner from './Spinner';

export default function ProtectedRoute({ children }) {
  const { usuario, cargandoAuth } = useAuth();

  if (cargandoAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-palmas-bg gap-3">
        <Spinner size="lg" className="text-palmas-red" />
        <p className="text-sm font-medium text-palmas-muted">Cargando Motel Las Palmas...</p>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
