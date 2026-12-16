// Sintetizador leve via Web Audio API para feedback tátil estilo Android TV OS

let sharedCtx: AudioContext | null = null;
let uiSoundsEnabled = true;
let lastHoverTimestamp = 0;

export function setUiSoundsEnabled(enabled: boolean): void {
  uiSoundsEnabled = enabled;
}

export function getUiSoundsEnabled(): boolean {
  return uiSoundsEnabled;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedCtx;
}

function ensureResumed(ctx: AudioContext): boolean {
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignora bloqueio antes da primeira interação do usuário
    });
  }
  return ctx.state === 'running';
}

/**
 * Toque sutil ao passar o foco/mouse pelos itens do menu (com throttle para não poluir)
 */
export function playNavHover(): void {
  if (!uiSoundsEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastHoverTimestamp < 65) return;
  lastHoverTimestamp = nowMs;

  const ctx = getAudioContext();
  if (!ctx || !ensureResumed(ctx)) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, t);
    osc.frequency.exponentialRampToValueAtTime(460, t + 0.038);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.022, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.045);
  } catch {
    // Falha silenciosa se o navegador bloquear áudio
  }
}

/**
 * Clique suave estilo Android TV para botões, filtros e seleção de cards
 */
export function playActionClick(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, t);
    osc.frequency.exponentialRampToValueAtTime(380, t + 0.055);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.065);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Chime harmônico estilo Android TV ao trocar de canal / aba principal
 */
export function playChannelSwitch(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;

    // Nota base suave (D5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, t);
    gain1.gain.setValueAtTime(0.0001, t);
    gain1.gain.linearRampToValueAtTime(0.045, t + 0.008);
    gain1.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(t);
    osc1.stop(t + 0.15);

    // Harmônico cristalino (A5) ligeiramente defasado
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880, t + 0.028);
    gain2.gain.setValueAtTime(0.0001, t + 0.028);
    gain2.gain.linearRampToValueAtTime(0.035, t + 0.038);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(t + 0.028);
    osc2.stop(t + 0.2);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Chime ascendente sutil ao abrir o Menu TV ou Painel
 */
export function playModalOpen(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 suave
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.032, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  } catch {
    // Falha silenciosa
  }
}

/**
 * Som suave descendente ao fechar menu/modal
 */
export function playModalClose(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.085);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.038, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.1);
  } catch {
    // Falha silenciosa
  }
}
