const VARIANTES = {
  neutral: 'bg-gray-100 text-gray-700',
  disponible: 'bg-blue-50 text-blue-700 border border-blue-200',
  ocupada: 'bg-green-50 text-green-700 border border-green-200',
  limpieza: 'bg-orange-50 text-orange-700 border border-orange-200',
  reservada: 'bg-purple-50 text-purple-700 border border-purple-200',
  rojo: 'bg-rose-50 text-rose-700 border border-rose-200',
  amarillo: 'bg-amber-50 text-amber-700 border border-amber-200',
  verde: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export default function Badge({ children, variant = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        VARIANTES[variant] || VARIANTES.neutral
      } ${className}`}
    >
      {children}
    </span>
  );
}
