// Sintetizador imersivo via Web Audio API para simular controle remoto de Smart TV / Android TV

let sharedCtx: AudioContext | null = null;
let uiSoundsEnabled = true;
let lastHoverTimestamp = 0;
let lastVolumeTickTimestamp = 0;
let hoverToggle = false;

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

function resumeReady(ctx: AudioContext, allowSuspendedResume = true): boolean {
  if (ctx.state === 'suspended') {
    if (!allowSuspendedResume) return false;
    ctx.resume().catch(() => {
      // Ignora bloqueio antes da primeira interação do usuário
    });
  }
  return ctx.state === 'running' || allowSuspendedResume;
}

/**
 * Cria um micro-estalido filtrado para simular o clique físico da tecla emborrachada do controle remoto
 */
function triggerTactileClick(ctx: AudioContext, startTime: number, brightnessHz: number, level = 0.025): void {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(brightnessHz, startTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(120, brightnessHz * 0.36), startTime + 0.022);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(brightnessHz * 1.1, startTime);
  filter.Q.setValueAtTime(1.6, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(level, startTime + 0.003);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.024);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.028);
}

/**
 * Toque sutil com leve variação orgânica ao mover o cursor/foco pelos cards (com throttle)
 */
export function playNavHover(): void {
  if (!uiSoundsEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastHoverTimestamp < 62) return;
  lastHoverTimestamp = nowMs;

  const ctx = getAudioContext();
  if (!ctx || ctx.state !== 'running') {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return;
  }

  try {
    const t = ctx.currentTime;
    hoverToggle = !hoverToggle;
    const baseFreq = hoverToggle ? 700 : 640;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, t + 0.036);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.02, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.044);

    triggerTactileClick(ctx, t, baseFreq * 1.4, 0.012);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Som direcional para setas do controle remoto (avançar/voltar canal, estação ou episódio)
 */
export function playDpadStep(direction: 'prev' | 'next' = 'next'): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const startHz = direction === 'next' ? 540 : 720;
    const endHz = direction === 'next' ? 810 : 460;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(startHz, t);
    osc.frequency.exponentialRampToValueAtTime(endHz, t + 0.055);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.036, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.068);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.072);

    triggerTactileClick(ctx, t, direction === 'next' ? 1150 : 900, 0.02);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Clique tátil "OK / Selecionar" do controle remoto para botões e filtros
 */
export function playActionClick(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(780, t);
    osc.frequency.exponentialRampToValueAtTime(380, t + 0.055);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.062);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.066);

    triggerTactileClick(ctx, t, 1320, 0.022);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Acorde harmônico estilo Android TV ao sintonizar canal ou iniciar jogo
 */
export function playChannelSwitch(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    triggerTactileClick(ctx, t, 1180, 0.02);

    // D5 -> A5 -> D6 cristalino com filtro suave
    const notes = [
      { freq: 587.33, delay: 0, vol: 0.042, dur: 0.14 },
      { freq: 880.0, delay: 0.028, vol: 0.032, dur: 0.17 },
      { freq: 1174.66, delay: 0.062, vol: 0.018, dur: 0.19 },
    ];

    notes.forEach(({ freq, delay, vol, dur }) => {
      const start = t + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    });
  } catch {
    // Falha silenciosa
  }
}

/**
 * Chime vibrante ao iniciar reprodução (Play no Cinema, Rádio ou Jogo)
 */
export function playPlayStart(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    triggerTactileClick(ctx, t, 1280, 0.022);

    const notes = [
      { freq: 659.25, delay: 0.005, vol: 0.038, dur: 0.12 }, // E5
      { freq: 987.77, delay: 0.045, vol: 0.032, dur: 0.16 }, // B5
    ];

    notes.forEach(({ freq, delay, vol, dur }) => {
      const start = t + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    });
  } catch {
    // Falha silenciosa
  }
}

/**
 * Som do botão "Voltar / Pausar" do controle remoto
 */
export function playBackAction(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    triggerTactileClick(ctx, t, 880, 0.018);

    const notes = [
      { freq: 640, delay: 0, vol: 0.034, dur: 0.08 },
      { freq: 440, delay: 0.038, vol: 0.028, dur: 0.11 },
    ];

    notes.forEach(({ freq, delay, vol, dur }) => {
      const start = t + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.01);
    });
  } catch {
    // Falha silenciosa
  }
}

/**
 * Feedback suave com altura proporcional ao nível do controle de volume (0 a 1)
 */
export function playVolumeTick(level = 0.5): void {
  if (!uiSoundsEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastVolumeTickTimestamp < 48) return;
  lastVolumeTickTimestamp = nowMs;

  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, level));
    const freq = 340 + clamped * 620;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.024, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.042);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.046);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Som distinto para Silenciar / Ativar Som no controle remoto
 */
export function playMuteToggle(muted: boolean): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';

    if (muted) {
      osc.frequency.setValueAtTime(480, t);
      osc.frequency.exponentialRampToValueAtTime(190, t + 0.08);
    } else {
      osc.frequency.setValueAtTime(340, t);
      osc.frequency.exponentialRampToValueAtTime(680, t + 0.075);
    }

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.036, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.095);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Chime ascendente sutil ao abrir o Menu TV, Painel Admin ou redirecionamento
 */
export function playModalOpen(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    triggerTactileClick(ctx, t, 1200, 0.018);

    const notes = [523.25, 659.25, 783.99]; // C5 - E5 - G5 suave
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.034;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.03, start + 0.008);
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
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(540, t);
    osc.frequency.exponentialRampToValueAtTime(300, t + 0.09);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.036, t + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.105);
  } catch {
    // Falha silenciosa
  }
}

/**
 * Pulso duplo grave suave para erro ou ação bloqueada
 */
export function playErrorTone(): void {
  if (!uiSoundsEnabled) return;
  const ctx = getAudioContext();
  if (!ctx || !resumeReady(ctx)) return;

  try {
    const t = ctx.currentTime;
    [0, 0.085].forEach((offset, idx) => {
      const start = t + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 230 : 185, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.038, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.075);
    });
  } catch {
    // Falha silenciosa
  }
}
