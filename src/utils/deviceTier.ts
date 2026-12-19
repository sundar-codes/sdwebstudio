export type DeviceRenderTier = 'low' | 'balanced' | 'high';

export interface RenderCapabilities {
  tier: DeviceRenderTier;
  isMobileViewport: boolean;
  webglSupported: boolean;
  prefersReducedMotion: boolean;
  maxDpr: number;
  enableShadows: boolean;
  enableEnvMap: boolean;
  meshQuality: 'mobile' | 'desktop';
}

export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * Evaluates screen size, CPU threads, device memory, data-saver flags,
 * and motion preferences to adapt Three.js quality cleanly across phones and desktops.
 */
export function evaluateRenderCapabilities(viewportWidth?: number): RenderCapabilities {
  const width =
    viewportWidth ?? (typeof window !== 'undefined' ? window.innerWidth : 1280);
  const isMobileViewport = width < 768;
  const webglSupported = detectWebGLSupport();
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cores =
    typeof navigator !== 'undefined' && navigator.hardwareConcurrency
      ? navigator.hardwareConcurrency
      : 4;
  const memory =
    typeof navigator !== 'undefined' && 'deviceMemory' in navigator
      ? (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 4
      : 4;
  const saveData =
    typeof navigator !== 'undefined' && 'connection' in navigator
      ? Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData)
      : false;

  let tier: DeviceRenderTier = 'high';
  if (saveData || cores <= 2 || memory <= 2) {
    tier = 'low';
  } else if (isMobileViewport || cores <= 4 || memory <= 4) {
    tier = 'balanced';
  }

  const maxDpr = tier === 'low' ? 1.0 : tier === 'balanced' ? 1.25 : 1.5;

  return {
    tier,
    isMobileViewport,
    webglSupported,
    prefersReducedMotion,
    maxDpr,
    // Floating sculpture in dark space has no shadow-receiving floor plane; skip costly real-time shadow maps
    enableShadows: false,
    enableEnvMap: tier !== 'low',
    meshQuality: isMobileViewport || tier === 'low' ? 'mobile' : 'desktop',
  };
}
