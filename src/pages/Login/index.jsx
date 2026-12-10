import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';
import Logo from '../../components/Logo';
import Spinner from '../../components/Spinner';
import { useAuth } from '../../context/AuthContext';
import { traducirError } from '../../utils/errores';

export default function Login() {
  const { usuario, iniciarSesion } = useAuth();
  const navigate = useNavigate();

  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [mostrarClave, setMostrarClave] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (usuario) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!correo.trim() || !contrasena) {
      setErrorMsg('Por favor ingresa tu correo y contraseña.');
      return;
    }

    setEnviando(true);
    try {
      await iniciarSesion(correo, contrasena);
      toast.success('¡Bienvenido a Motel Las Palmas!');
      navigate('/', { replace: true });
    } catch (error) {
      const msg = traducirError(error, 'No se pudo iniciar sesión.');
      setErrorMsg(msg);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-palmas-dark via-[#1f1218] to-[#0f2418]">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-white/20">
        <div className="flex flex-col items-center text-center mb-7">
          <Logo size="xl" className="mb-3" />
          <h1 className="text-xl font-bold text-palmas-dark">Sistema de Control</h1>
          <p className="text-sm text-palmas-muted mt-1">
            Ingresa con tu cuenta de turno para continuar
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="correo"
              className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1.5"
            >
              Correo electrónico
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="correo"
                type="email"
                autoComplete="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="turno@motellaspalmas.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red transition"
                disabled={enviando}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contrasena"
              className="block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="contrasena"
                type={mostrarClave ? 'text' : 'password'}
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-palmas-red/30 focus:border-palmas-red transition"
                disabled={enviando}
              />
              <button
                type="button"
                onClick={() => setMostrarClave((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-palmas-dark p-1"
                aria-label={mostrarClave ? 'Ocultar contraseña' : 'Ver contraseña'}
              >
                {mostrarClave ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-palmas-red">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full py-3 rounded-xl bg-palmas-red hover:bg-palmas-redHover text-white font-semibold text-sm shadow-md shadow-palmas-red/20 flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {enviando ? (
              <>
                <Spinner size="sm" />
                <span>Ingresando...</span>
              </>
            ) : (
              <span>Ingresar</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
