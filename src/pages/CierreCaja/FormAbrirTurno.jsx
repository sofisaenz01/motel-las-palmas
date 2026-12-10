import { useState } from 'react';
import { LockOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import Spinner from '../../components/Spinner';
import { useAuth } from '../../context/AuthContext';
import { abrirTurno } from '../../services/turnosService';
import { traducirError } from '../../utils/errores';
import { formatearCOP } from '../../utils/moneda';

export default function FormAbrirTurno() {
  const { usuario } = useAuth();
  const [efectivoInicial, setEfectivoInicial] = useState('0');
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const monto = Number(efectivoInicial);
    if (Number.isNaN(monto) || monto < 0) {
      toast.error('Ingresa un monto de efectivo inicial válido.');
      return;
    }

    setEnviando(true);
    try {
      await abrirTurno({
        uid: usuario.uid,
        email: usuario.email,
        efectivoInicial: monto,
      });
      toast.success(`✅ Turno abierto con base de ${formatearCOP(monto)}.`);
    } catch (error) {
      toast.error(`❌ ${traducirError(error)}`);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-6 max-w-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-palmas-green/10 text-palmas-green flex items-center justify-center">
          <LockOpen className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-palmas-dark">Abrir turno de caja</h2>
          <p className="text-xs text-palmas-muted">
            Debes abrir turno para registrar ingresos y extensiones.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Efectivo inicial en caja (base)
          </label>
          <input
            type="number"
            min="0"
            step="1000"
            required
            value={efectivoInicial}
            onChange={(e) => setEfectivoInicial(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-base font-bold outline-none focus:ring-2 focus:ring-palmas-green/30 focus:border-palmas-green"
          />
          <p className="text-xs text-palmas-muted mt-1">
            Valor formateado: <strong>{formatearCOP(efectivoInicial)}</strong>
          </p>
        </div>

        <button
          type="submit"
          disabled={enviando}
          className="w-full py-3 rounded-xl bg-palmas-green hover:bg-palmas-greenHover text-white font-semibold text-sm flex items-center justify-center gap-2 transition disabled:opacity-60"
        >
          {enviando && <Spinner size="sm" />}
          <span>Abrir turno</span>
        </button>
      </form>
    </div>
  );
}
