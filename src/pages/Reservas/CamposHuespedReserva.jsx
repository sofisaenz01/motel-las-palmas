export default function CamposHuespedReserva({
  nombre,
  onNombre,
  documento,
  onDocumento,
  telefono,
  onTelefono,
  correo,
  onCorreo,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">
          Nombre del huésped *
        </label>
        <input
          type="text"
          required
          value={nombre}
          onChange={(e) => onNombre(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">
          Documento *
        </label>
        <input
          type="text"
          required
          value={documento}
          onChange={(e) => onDocumento(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">
          Teléfono *
        </label>
        <input
          type="tel"
          required
          value={telefono}
          onChange={(e) => onTelefono(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-700 mb-1">
          Correo electrónico
        </label>
        <input
          type="email"
          value={correo}
          onChange={(e) => onCorreo(e.target.value)}
          placeholder="opcional@correo.com"
          className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none focus:border-palmas-red"
        />
      </div>
    </div>
  );
}
