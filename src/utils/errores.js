/**
 * Traduce errores de Firebase y errores de negocio a mensajes claros en español.
 */
export function traducirError(error, respaldo = 'Ocurrió un error inesperado. Intenta de nuevo.') {
  if (!error) return respaldo;

  // Si es un error de negocio lanzado por nuestros servicios, ya viene en español legible
  if (error.esNegocio && error.message) {
    return error.message;
  }

  const codigo = error.code || '';
  switch (codigo) {
    case 'auth/invalid-email':
      return 'El correo electrónico no tiene un formato válido.';
    case 'auth/user-disabled':
      return 'Este usuario ha sido deshabilitado. Contacta al administrador.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'Correo o contraseña incorrectos. Verifica tus datos.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Espera unos minutos antes de intentar de nuevo.';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Verifica tu red e intenta nuevamente.';
    case 'permission-denied':
      return 'No tienes permiso para realizar esta acción o tu sesión expiró.';
    case 'unavailable':
      return 'El servicio no está disponible temporalmente. Intenta en unos segundos.';
    case 'aborted':
      return 'La operación chocó con otro cambio simultáneo. Por favor intenta de nuevo.';
    default:
      if (typeof error.message === 'string' && !error.message.includes('Firebase:')) {
        return error.message;
      }
      return respaldo;
  }
}

export function crearErrorNegocio(mensaje) {
  const err = new Error(mensaje);
  err.esNegocio = true;
  return err;
}
