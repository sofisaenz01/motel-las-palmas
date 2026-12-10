export default function OcupacionCircular({ ocupadas, activas }) {
  const total = activas > 0 ? activas : 16;
  const porcentaje = Math.round((ocupadas / total) * 100);
  const radio = 52;
  const circunferencia = 2 * Math.PI * radio;
  const progreso = circunferencia - (porcentaje / 100) * circunferencia;

  return (
    <div className="bg-white rounded-2xl shadow-card border border-gray-100 p-5 flex flex-col items-center justify-center text-center">
      <h3 className="text-sm font-bold text-palmas-dark mb-3">
        Tasa de ocupación actual
      </h3>

      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
          <circle
            cx="64"
            cy="64"
            r={radio}
            stroke="#E5E7EB"
            strokeWidth="12"
            fill="none"
          />
          <circle
            cx="64"
            cy="64"
            r={radio}
            stroke="#E11D48"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circunferencia}
            strokeDashoffset={progreso}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold text-palmas-dark">
            {porcentaje}%
          </span>
          <span className="text-xs text-palmas-muted font-medium">
            {ocupadas} de {total}
          </span>
        </div>
      </div>

      <p className="text-xs text-palmas-muted mt-3">
        Cabañas ocupadas sobre activas
      </p>
    </div>
  );
}
