export default function EmptyState({ icon: Icon, titulo, descripcion, accion }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 text-center flex flex-col items-center justify-center">
      {Icon && (
        <div className="w-12 h-12 rounded-2xl bg-gray-100 text-palmas-muted flex items-center justify-center mb-3">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h3 className="text-base font-semibold text-palmas-dark">{titulo}</h3>
      {descripcion && (
        <p className="text-sm text-palmas-muted mt-1 max-w-sm">{descripcion}</p>
      )}
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}
