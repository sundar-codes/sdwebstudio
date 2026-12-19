/**
 * Real Web Audio mixer for The Wheel (/the-wheel):
 * - Plays visitor-supplied mechanical wheel adaptation SFX (`/audio/devine-wheel-adapting.mp3`)
 *   once per committed turn with zero overlap or looping.
 * - Streams & loops atmospheric background track (`/audio/wheel-ambient.mp3`) strictly after
 *   explicit user opt-in, ducking cleanly when the stronger wheel turn SFX plays.
 * - Fails silently with no replacement music or uncaught errors if an asset is removed.
 */

export const WHEEL_SFX_URL = '/audio/devine-wheel-adapting.mp3';
export const AMBIENT_MUSIC_URL = '/audio/wheel-ambient.mp3';

const AMBIENT_RESTING_GAIN = 0.22;
const AMBIENT_DUCKED_GAIN = 0.055;
const SFX_GAIN = 0.92;

let ctx: AudioContext | null = null;
let sfxGainNode: GainNode | null = null;
let ambientGainNode: GainNode | null = null;

let sfxBuffer: AudioBuffer | null = null;
let sfxLoadPromise: Promise<AudioBuffer | null> | null = null;
let sfxUnavailable = false;
let activeSfxSource: AudioBufferSourceNode | null = null;

let ambientBuffer: AudioBuffer | null = null;
let ambientLoadPromise: Promise<AudioBuffer | null> | null = null;
let ambientUnavailable = false;
let activeAmbientSource: AudioBufferSourceNode | null = null;

let audioEnabledState = false;
let duckRestoreTimer: number | null = null;

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!ctx) {
    ctx = new AudioCtx();
    sfxGainNode = ctx.createGain();
    sfxGainNode.gain.value = SFX_GAIN;
    sfxGainNode.connect(ctx.destination);

    ambientGainNode = ctx.createGain();
    ambientGainNode.gain.value = 0.0001;
    ambientGainNode.connect(ctx.destination);
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

async function loadAudioBuffer(url: string, context: AudioContext): Promise<AudioBuffer | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const ctype = res.headers.get('content-type') || '';
    if (ctype.includes('text/html')) return null;

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength < 64) return null;
    return await context.decodeAudioData(arrayBuf);
  } catch {
    return null;
  }
}

async function getSfxBuffer(): Promise<AudioBuffer | null> {
  if (sfxUnavailable) return null;
  if (sfxBuffer) return sfxBuffer;
  const context = ensureContext();
  if (!context) return null;

  if (!sfxLoadPromise) {
    sfxLoadPromise = loadAudioBuffer(WHEEL_SFX_URL, context).then((buf) => {
      if (!buf) {
        sfxUnavailable = true;
      } else {
        sfxBuffer = buf;
      }
      sfxLoadPromise = null;
      return buf;
    });
  }
  return sfxLoadPromise;
}

async function getAmbientBuffer(): Promise<AudioBuffer | null> {
  if (ambientUnavailable) return null;
  if (ambientBuffer) return ambientBuffer;
  const context = ensureContext();
  if (!context) return null;

  if (!ambientLoadPromise) {
    ambientLoadPromise = loadAudioBuffer(AMBIENT_MUSIC_URL, context).then((buf) => {
      if (!buf) {
        ambientUnavailable = true;
      } else {
        ambientBuffer = buf;
      }
      ambientLoadPromise = null;
      return buf;
    });
  }
  return ambientLoadPromise;
}

function startAmbientLoop(context: AudioContext, buf: AudioBuffer) {
  if (!ambientGainNode || activeAmbientSource) return;

  const src = context.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  src.connect(ambientGainNode);
  src.onended = () => {
    if (activeAmbientSource === src) {
      activeAmbientSource = null;
    }
  };

  const now = context.currentTime;
  ambientGainNode.gain.cancelScheduledValues(now);
  ambientGainNode.gain.setValueAtTime(Math.max(ambientGainNode.gain.value, 0.0001), now);
  ambientGainNode.gain.linearRampToValueAtTime(AMBIENT_RESTING_GAIN, now + 1.4);
  src.start(now);
  activeAmbientSource = src;
}

function stopAmbientLoop() {
  if (duckRestoreTimer !== null) {
    window.clearTimeout(duckRestoreTimer);
    duckRestoreTimer = null;
  }

  const context = ctx;
  const src = activeAmbientSource;
  if (!context || !ambientGainNode || !src) return;

  const now = context.currentTime;
  ambientGainNode.gain.cancelScheduledValues(now);
  ambientGainNode.gain.setValueAtTime(ambientGainNode.gain.value, now);
  ambientGainNode.gain.linearRampToValueAtTime(0.0001, now + 0.45);

  window.setTimeout(() => {
    if (!audioEnabledState && activeAmbientSource === src) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped source
      }
      activeAmbientSource = null;
    }
  }, 480);
}

/**
 * Toggles explicit visitor-initiated audio playback and starts/fades ambient background music.
 * Pre-fetches the wheel SFX buffer cleanly in parallel so transitions sound crisp immediately.
 */
export async function setWheelAudioEnabled(enabled: boolean): Promise<boolean> {
  audioEnabledState = enabled;

  if (!enabled) {
    stopAmbientLoop();
    if (activeSfxSource) {
      try {
        activeSfxSource.stop();
        activeSfxSource.disconnect();
      } catch {
        // Safe cleanup
      }
      activeSfxSource = null;
    }
    return false;
  }

  const context = ensureContext();
  if (!context) return false;

  // Warm wheel SFX alongside ambient track load
  void getSfxBuffer();

  const buf = await getAmbientBuffer();
  if (!audioEnabledState) return false;
  if (!buf) {
    return false;
  }

  startAmbientLoop(context, buf);
  return true;
}

/**
 * Plays `/audio/devine-wheel-adapting.mp3` once cleanly, stopping any overlapping
 * prior instance and temporarily ducking background ambient music for the transition duration.
 */
export async function playWheelTurnSound(muted: boolean): Promise<void> {
  if (muted || !audioEnabledState || sfxUnavailable) return;

  const context = ensureContext();
  if (!context || !sfxGainNode) return;

  const buf = await getSfxBuffer();
  if (!buf || !audioEnabledState) return;

  // Prevent multiple overlapping instances
  if (activeSfxSource) {
    try {
      activeSfxSource.stop();
      activeSfxSource.disconnect();
    } catch {
      // Safe stop
    }
    activeSfxSource = null;
  }

  const now = context.currentTime;
  const source = context.createBufferSource();
  source.buffer = buf;
  source.loop = false;
  source.connect(sfxGainNode);
  source.onended = () => {
    if (activeSfxSource === source) {
      activeSfxSource = null;
    }
  };

  // Duck background ambient music cleanly while SFX plays
  if (ambientGainNode && activeAmbientSource) {
    if (duckRestoreTimer !== null) {
      window.clearTimeout(duckRestoreTimer);
      duckRestoreTimer = null;
    }
    ambientGainNode.gain.cancelScheduledValues(now);
    ambientGainNode.gain.setValueAtTime(ambientGainNode.gain.value, now);
    ambientGainNode.gain.linearRampToValueAtTime(AMBIENT_DUCKED_GAIN, now + 0.12);

    const holdMs = Math.max(500, Math.round(buf.duration * 1000) - 180);
    duckRestoreTimer = window.setTimeout(() => {
      if (!audioEnabledState || !ctx || !ambientGainNode || !activeAmbientSource) return;
      const t = ctx.currentTime;
      ambientGainNode.gain.cancelScheduledValues(t);
      ambientGainNode.gain.setValueAtTime(ambientGainNode.gain.value, t);
      ambientGainNode.gain.linearRampToValueAtTime(AMBIENT_RESTING_GAIN, t + 0.9);
      duckRestoreTimer = null;
    }, holdMs);
  }

  source.start(now);
  activeSfxSource = source;
}

/**
 * No-op compatibility export retained for `/the-wheel/design-preview` stage hooks.
 */
export function playWheelLockSound(_muted: boolean): void {
  // Real metallic lock tail is integrated directly inside devine-wheel-adapting.mp3
}

/**
 * Stops playback and resets mixer cleanly on unmount of `/the-wheel`.
 */
export function cleanupWheelAudio(): void {
  audioEnabledState = false;
  if (duckRestoreTimer !== null) {
    window.clearTimeout(duckRestoreTimer);
    duckRestoreTimer = null;
  }
  if (activeSfxSource) {
    try {
      activeSfxSource.stop();
      activeSfxSource.disconnect();
    } catch {
      // Safe stop
    }
    activeSfxSource = null;
  }
  if (activeAmbientSource) {
    try {
      activeAmbientSource.stop();
      activeAmbientSource.disconnect();
    } catch {
      // Safe stop
    }
    activeAmbientSource = null;
  }
  if (ctx && ctx.state === 'running') {
    ctx.suspend().catch(() => {});
  }
}
