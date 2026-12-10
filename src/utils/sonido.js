let audioCtx = null;

function obtenerAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Desbloquea el audio tras la primera interacción del usuario en el navegador.
 */
export function desbloquearAudio() {
  const ctx = obtenerAudioContext();
  if (ctx && ctx.state === 'suspended') {
    return ctx.resume().then(() => true).catch(() => false);
  }
  return Promise.resolve(Boolean(ctx));
}

function reproducirTonoWebAudio(fuerte = false) {
  const ctx = obtenerAudioContext();
  if (!ctx) return;

  const frecuencias = fuerte ? [880, 1046.5, 880, 1174.66] : [784, 987.77];
  const duracionNota = fuerte ? 0.18 : 0.16;

  frecuencias.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = fuerte ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + i * (duracionNota + 0.05));

    const inicio = ctx.currentTime + i * (duracionNota + 0.05);
    gain.gain.setValueAtTime(0.001, inicio);
    gain.gain.exponentialRampToValueAtTime(fuerte ? 0.35 : 0.22, inicio + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, inicio + duracionNota);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(inicio);
    osc.stop(inicio + duracionNota + 0.02);
  });
}

/**
 * Intenta reproducir /alerta.mp3; si no existe o falla, genera tono con Web Audio API.
 */
export async function reproducirAlertaSonora(fuerte = false) {
  try {
    const audio = new Audio('/alerta.mp3');
    audio.volume = fuerte ? 1.0 : 0.7;
    await audio.play();
    if (fuerte) {
      setTimeout(() => reproducirTonoWebAudio(true), 350);
    }
  } catch {
    reproducirTonoWebAudio(fuerte);
  }
}
