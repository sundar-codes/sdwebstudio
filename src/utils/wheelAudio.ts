/**
 * Original procedural Web Audio synthesizer for The Wheel's mechanical rotation
 * and metallic locking sound effects. Only triggers on direct user actions.
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Generates a subtle mechanical brass-gear turn sound effect with gentle ratchet ticks.
 */
export function playWheelTurnSound(muted: boolean): void {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // 1. Subtle mechanical friction sweep (filtered noise)
    const duration = 0.55;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.4;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(340, now + 0.25);
    filter.frequency.exponentialRampToValueAtTime(130, now + duration);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration);

    // 2. Three subtle low ratchet tooth clicks during rotation
    [0.08, 0.22, 0.38].forEach((offset) => {
      const tickOsc = ctx.createOscillator();
      const tickGain = ctx.createGain();
      tickOsc.type = 'triangle';
      tickOsc.frequency.setValueAtTime(210, now + offset);
      tickOsc.frequency.exponentialRampToValueAtTime(95, now + offset + 0.045);

      tickGain.gain.setValueAtTime(0.05, now + offset);
      tickGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.05);

      tickOsc.connect(tickGain);
      tickGain.connect(ctx.destination);
      tickOsc.start(now + offset);
      tickOsc.stop(now + offset + 0.055);
    });
  } catch {
    // Gracefully ignore if browser restricts Web Audio
  }
}

/**
 * Generates a crisp metallic locking sound at completion of the wheel rotation.
 */
export function playWheelLockSound(muted: boolean): void {
  if (muted) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Primary low mechanical latch thud
    const bodyOsc = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    bodyOsc.type = 'sine';
    bodyOsc.frequency.setValueAtTime(190, now);
    bodyOsc.frequency.exponentialRampToValueAtTime(68, now + 0.14);

    bodyGain.gain.setValueAtTime(0.16, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    bodyOsc.connect(bodyGain);
    bodyGain.connect(ctx.destination);
    bodyOsc.start(now);
    bodyOsc.stop(now + 0.17);

    // Metallic golden ring overtones
    [540, 1180].forEach((freq, idx) => {
      const ringOsc = ctx.createOscillator();
      const ringGain = ctx.createGain();
      ringOsc.type = idx === 0 ? 'triangle' : 'sine';
      ringOsc.frequency.setValueAtTime(freq, now);
      ringOsc.frequency.exponentialRampToValueAtTime(freq * 0.985, now + 0.35);

      const peak = idx === 0 ? 0.08 : 0.045;
      ringGain.gain.setValueAtTime(peak, now);
      ringGain.gain.exponentialRampToValueAtTime(0.001, now + (idx === 0 ? 0.32 : 0.24));

      ringOsc.connect(ringGain);
      ringGain.connect(ctx.destination);
      ringOsc.start(now);
      ringOsc.stop(now + 0.36);
    });
  } catch {
    // Gracefully ignore if Web Audio is unavailable
  }
}
