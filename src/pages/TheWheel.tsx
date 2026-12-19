import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { wheelChapters, WHEEL_PALETTE } from '../data/wheelChapters';
import { ChapterView } from '../components/wheel/ChapterView';
import { WebGLErrorBoundary } from '../components/wheel/WebGLErrorBoundary';
import { Logo } from '../components/Logo';
import { evaluateRenderCapabilities, RenderCapabilities } from '../utils/deviceTier';
import {
  cleanupWheelAudio,
  playWheelTurnSound,
  setWheelAudioEnabled,
} from '../utils/wheelAudio';
import { WheelStageR3F, type WheelTransitionPhase } from '../components/wheel/WheelStageR3F';

const WHEEL_PRELOAD_FONTS = [
  '/fonts/SpaceGrotesk-Variable.woff2',
  '/fonts/Satoshi-Variable.woff2',
  '/fonts/IBMPlexMono-400.woff2',
];

export const TheWheel: React.FC = () => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [phase, setPhase] = useState<WheelTransitionPhase>('resting');
  const [isMobileScrolledInsideScene, setIsMobileScrolledInsideScene] = useState(false);
  const [failedArtSlots, setFailedArtSlots] = useState<Record<string, boolean>>({});
  const [capabilities, setCapabilities] = useState<RenderCapabilities>(() =>
    evaluateRenderCapabilities()
  );

  const sectionRefs = useRef<(HTMLElement | null)[]>([]);
  const activeIndexRef = useRef(0);
  const audioEnabledRef = useRef(false);
  const programmaticScrollRef = useRef<{ targetIdx: number; until: number } | null>(null);
  const lastCommitTsRef = useRef(0);
  const isFirstChapterEffectRef = useRef(true);

  const activeChapter = wheelChapters[chapterIndex];
  const { atmosphere } = activeChapter;

  // Keep refs synchronized for async / passive listeners
  useEffect(() => {
    activeIndexRef.current = chapterIndex;
  }, [chapterIndex]);

  useEffect(() => {
    audioEnabledRef.current = audioEnabled;
  }, [audioEnabled]);

  // Dynamically preload self-hosted WOFF2 fonts only while /the-wheel is active
  useEffect(() => {
    const addedLinks: HTMLLinkElement[] = [];
    for (const href of WHEEL_PRELOAD_FONTS) {
      if (!document.head.querySelector(`link[rel="preload"][href="${href}"]`)) {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'font';
        link.type = 'font/woff2';
        link.crossOrigin = 'anonymous';
        link.href = href;
        document.head.appendChild(link);
        addedLinks.push(link);
      }
    }
    return () => {
      addedLinks.forEach((l) => l.remove());
    };
  }, []);

  // Gentle vertical proximity snapping purely during /the-wheel session without scroll hijacking
  useEffect(() => {
    const html = document.documentElement;
    const prevSnap = html.style.scrollSnapType;
    html.style.scrollSnapType = 'y proximity';

    return () => {
      html.style.scrollSnapType = prevSnap;
      cleanupWheelAudio();
    };
  }, []);

  // Metadata + initial scroll reset
  useEffect(() => {
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = 'The Wheel — An Evolution in Progress | SD Web Studio';
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'The Wheel — Sundar’s five-scene interactive story on growth, resilience, and engineering.'
      );
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, []);

  // Resize capability adaptation + natural native scroll progression with deadband hysteresis
  useEffect(() => {
    let rafId = 0;
    let settleTimer = 0;

    const evaluateActiveSceneFromScroll = () => {
      rafId = 0;
      const vh = Math.max(window.innerHeight, 360);
      const viewportCenter = vh * 0.5;
      const currentIdx = activeIndexRef.current;

      // Mobile guard: fade fixed wheel cleanly if user scrolls inside a mobile scene
      const activeSection = sectionRefs.current[currentIdx];
      if (activeSection) {
        const activeRect = activeSection.getBoundingClientRect();
        setIsMobileScrolledInsideScene(activeRect.top < -24 && activeRect.bottom > vh * 0.4);
      }

      const now = performance.now();
      const progLock = programmaticScrollRef.current;
      if (progLock) {
        if (now > progLock.until) {
          programmaticScrollRef.current = null;
        } else {
          const targetEl = sectionRefs.current[progLock.targetIdx];
          if (targetEl) {
            const tr = targetEl.getBoundingClientRect();
            const targetCenter = tr.top + tr.height * 0.5;
            if (Math.abs(targetCenter - viewportCenter) < vh * 0.14) {
              programmaticScrollRef.current = null;
            }
          }
          return;
        }
      }

      let bestIdx = currentIdx;
      let bestDist = Infinity;

      for (let i = 0; i < sectionRefs.current.length; i++) {
        const el = sectionRefs.current[i];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const mid = rect.top + rect.height * 0.5;
        const dist = Math.abs(mid - viewportCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (bestIdx === currentIdx) return;

      // Schmitt-trigger hysteresis: candidate must convincingly dominate the current scene
      // AND obey minimum dwell spacing so single gestures never flicker or double-trigger.
      const currentEl = sectionRefs.current[currentIdx];
      const candidateEl = sectionRefs.current[bestIdx];
      if (!currentEl || !candidateEl) return;

      const curRect = currentEl.getBoundingClientRect();
      const candRect = candidateEl.getBoundingClientRect();
      const curDist = Math.abs(curRect.top + curRect.height * 0.5 - viewportCenter);
      const candDist = Math.abs(candRect.top + candRect.height * 0.5 - viewportCenter);

      const hysteresisPx = vh * 0.11;
      const candCenterRatio =
        candRect.top <= viewportCenter && candRect.bottom >= viewportCenter;

      if (candCenterRatio && curDist - candDist > hysteresisPx && now - lastCommitTsRef.current > 220) {
        lastCommitTsRef.current = now;
        setChapterIndex(bestIdx);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(evaluateActiveSceneFromScroll);
      }
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(evaluateActiveSceneFromScroll, 140);
    };

    const onResize = () => {
      setCapabilities(evaluateRenderCapabilities(window.innerWidth));
      onScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    evaluateActiveSceneFromScroll();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Scroll smoothly to target scene when visitor uses tiny progress indicator or arrow keys
  const navigateToScene = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(wheelChapters.length - 1, targetIdx));
      if (clamped === activeIndexRef.current) return;

      lastCommitTsRef.current = performance.now();
      programmaticScrollRef.current = {
        targetIdx: clamped,
        until: performance.now() + 1100,
      };
      setChapterIndex(clamped);

      const el = sectionRefs.current[clamped];
      if (el) {
        el.scrollIntoView({
          behavior: capabilities.prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    },
    [capabilities.prefersReducedMotion]
  );

  // Silent keyboard navigation fallback (no visible keyboard instruction text)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        navigateToScene(activeIndexRef.current + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateToScene(activeIndexRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigateToScene]);

  const handleToggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      void setWheelAudioEnabled(next);
      return next;
    });
  }, []);

  // Play real wheel turn SFX only once per committed mechanical rotation (never on initial mount/idle)
  const handleTurnStart = useCallback(() => {
    if (isFirstChapterEffectRef.current) {
      isFirstChapterEffectRef.current = false;
      return;
    }
    if (audioEnabledRef.current) {
      void playWheelTurnSound(false);
    }
  }, []);

  // Release first-mount SFX guard after initial commit so first scroll triggers SFX when enabled
  useEffect(() => {
    isFirstChapterEffectRef.current = false;
  }, []);

  const desktopScrimGradient = (() => {
    const base = atmosphere.bgBase;
    if (atmosphere.quietScrimDirection === 'left') {
      return `linear-gradient(90deg, ${base}ef 0%, ${base}b8 48%, transparent 82%)`;
    }
    if (atmosphere.quietScrimDirection === 'right') {
      return `linear-gradient(270deg, ${base}ef 0%, ${base}b8 48%, transparent 82%)`;
    }
    return `linear-gradient(to top, ${base}f4 12%, ${base}99 52%, transparent 86%)`;
  })();

  const progressFraction = ((chapterIndex + 1) / wheelChapters.length) * 100;

  return (
    <div
      className="min-h-screen flex flex-col relative overflow-x-clip font-satoshi transition-colors duration-700"
      style={{
        backgroundColor: atmosphere.bgBase,
        color: WHEEL_PALETTE.warmIvory,
      }}
    >
      {/* Environmental Atmospheric Depth */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 65% at 50% 24%, ${atmosphere.ambientGlow} 0%, ${atmosphere.bgSecondary}e6 78%)`,
        }}
        aria-hidden="true"
      />

      {/* Configurable Subtle Background Artwork Slots (Scenes 00 & 02) */}
      {activeChapter.backgroundArtwork?.available &&
        !failedArtSlots[activeChapter.backgroundArtwork.slotPath] && (
          <div
            key={activeChapter.backgroundArtwork.slotPath}
            data-testid={`wheel-artwork-${activeChapter.number}`}
            className={`fixed inset-0 pointer-events-none z-[1] transition-opacity duration-700 ${
              activeChapter.backgroundArtwork.variant === 'portrait'
                ? 'opacity-[0.17]'
                : 'opacity-[0.15]'
            }`}
            style={{
              WebkitMaskImage:
                activeChapter.backgroundArtwork.variant === 'portrait'
                  ? 'radial-gradient(ellipse 52% 66% at 62% 48%, rgba(0,0,0,1) 0%, transparent 72%)'
                  : 'radial-gradient(ellipse 58% 68% at 58% 36%, rgba(0,0,0,1) 0%, transparent 74%)',
              maskImage:
                activeChapter.backgroundArtwork.variant === 'portrait'
                  ? 'radial-gradient(ellipse 52% 66% at 62% 48%, rgba(0,0,0,1) 0%, transparent 72%)'
                  : 'radial-gradient(ellipse 58% 68% at 58% 36%, rgba(0,0,0,1) 0%, transparent 74%)',
            }}
            aria-hidden="true"
          >
            <img
              src={activeChapter.backgroundArtwork.slotPath}
              alt={activeChapter.backgroundArtwork.alt}
              loading="lazy"
              onError={() => {
                const slot = activeChapter.backgroundArtwork?.slotPath;
                if (slot) setFailedArtSlots((prev) => ({ ...prev, [slot]: true }));
              }}
              className={`w-full h-full object-cover ${
                activeChapter.backgroundArtwork.variant === 'portrait'
                  ? 'object-[50%_22%] grayscale-[35%] contrast-[1.08] brightness-[0.82]'
                  : 'object-[50%_20%] grayscale-[25%] contrast-[1.14] brightness-[0.76]'
              }`}
            />
          </div>
        )}

      {/* Scene 04 Controlled Golden Horizon */}
      {atmosphere.horizonGlow && (
        <div
          className="fixed inset-x-0 bottom-0 h-[32vh] pointer-events-none z-0 transition-opacity duration-700"
          style={{ background: atmosphere.horizonGlow }}
          aria-hidden="true"
        >
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#C5A46B]/30 to-transparent" />
        </div>
      )}

      {/* Demand-Rendered 3D Wheel Stage */}
      <WebGLErrorBoundary
        fallback={
          <div
            className="fixed inset-x-0 top-[70px] md:top-1/2 md:-translate-y-1/2 flex justify-center pointer-events-none z-10"
            aria-hidden="true"
          >
            <div className="w-36 h-36 rounded-full border border-[#C5A46B]/30 flex items-center justify-center">
              <span className="font-ibm-mono text-base text-[#C5A46B]">
                {activeChapter.number}
              </span>
            </div>
          </div>
        }
      >
        <WheelStageR3F
          chapter={activeChapter}
          capabilities={capabilities}
          phase={phase}
          mobileScrolledFade={isMobileScrolledInsideScene}
          onPhaseChange={setPhase}
          onTurnStart={handleTurnStart}
        />
      </WebGLErrorBoundary>

      {/* Quiet Contrast Scrims protecting story readability */}
      <div
        className="fixed inset-0 pointer-events-none z-[15] hidden md:block transition-all duration-700"
        style={{ background: desktopScrimGradient }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none z-[15] md:hidden transition-all duration-700"
        style={{
          background: `linear-gradient(to bottom, transparent 0%, transparent 168px, ${atmosphere.bgBase}de 212px, ${atmosphere.bgBase}f7 288px)`,
        }}
        aria-hidden="true"
      />

      {/* Safe-Area Minimal Header Bar */}
      <header className="fixed top-0 inset-x-0 z-30 pt-[env(safe-area-inset-top)] px-5 sm:px-8 md:px-12 h-14 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] pr-2 font-satoshi text-[13px] tracking-[0.04em] hover:text-[#F4F1EA] transition-colors"
          style={{ color: WHEEL_PALETTE.secondaryText }}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Studio</span>
        </Link>

        <Link
          to="/"
          aria-label="SD Web Studio Home"
          className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] opacity-90 hover:opacity-100 transition-opacity"
        >
          <Logo size="sm" showText={false} />
        </Link>

        <button
          type="button"
          data-testid="wheel-audio-toggle"
          onClick={handleToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute sound and ambient music' : 'Enable sound and ambient music'}
          className="inline-flex items-center gap-2 min-h-[44px] pl-2 font-ibm-mono text-[11px] uppercase tracking-[0.14em] transition-colors"
          style={{
            color: audioEnabled ? WHEEL_PALETTE.antiqueBrass : WHEEL_PALETTE.secondaryText,
          }}
        >
          {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          <span>{audioEnabled ? 'Sound On' : 'Audio'}</span>
        </button>
      </header>

      <div className="sr-only" aria-live="polite">
        {`Scene ${activeChapter.number} of 0${wheelChapters.length - 1}: ${activeChapter.headlinePlain}`}
      </div>

      {/* Native Vertical Scroll Scenes (No Scroll Hijacking & No Visible Turn Button) */}
      <main className="relative z-20 flex-1 w-full">
        {wheelChapters.map((chap, idx) => (
          <section
            key={chap.number}
            id={`scene-${chap.number}`}
            ref={(el) => {
              sectionRefs.current[idx] = el;
            }}
            data-scene-index={idx}
            aria-labelledby={`wheel-scene-headline-${chap.number}`}
            className="min-h-[100dvh] w-full flex flex-col snap-start"
          >
            <ChapterView
              chapter={chap}
              isCurrent={idx === chapterIndex}
              prefersReducedMotion={capabilities.prefersReducedMotion}
            />
          </section>
        ))}
      </main>

      {/* Tiny Unobtrusive Fixed Chapter Progress Indicator with Bottom Contrast Fade */}
      <nav
        aria-label="Story scenes progress"
        className="fixed bottom-0 inset-x-0 z-30 pointer-events-none pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-5 px-5 sm:px-8 md:px-12"
        style={{
          background: `linear-gradient(to top, ${atmosphere.bgBase}f2 45%, ${atmosphere.bgBase}99 78%, transparent 100%)`,
        }}
      >
        <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 pointer-events-auto min-w-0">
            <span
              data-testid="scene-progress-label"
              className="font-ibm-mono text-[10.5px] sm:text-[11px] tracking-[0.12em] uppercase whitespace-nowrap"
              style={{ color: WHEEL_PALETTE.secondaryText }}
            >
              {activeChapter.number} / 0{wheelChapters.length - 1} · {activeChapter.shortLabel}
            </span>

            <div className="hidden xs:block sm:block w-12 sm:w-16 h-[2px] bg-[#CBD1D9]/20 overflow-hidden" aria-hidden="true">
              <div
                className="h-full bg-[#C5A46B] transition-all duration-500 ease-out"
                style={{ width: `${progressFraction}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-0.5 sm:gap-1 pointer-events-auto shrink-0">
            {wheelChapters.map((chap, idx) => {
              const isCurrent = idx === chapterIndex;
              return (
                <button
                  key={chap.index}
                  type="button"
                  onClick={() => navigateToScene(idx)}
                  aria-label={`Scene ${chap.number}: ${chap.headlinePlain}`}
                  aria-current={isCurrent ? 'step' : undefined}
                  className="min-h-[40px] min-w-[18px] sm:min-w-[20px] flex items-center justify-center group"
                >
                  <span
                    className={`block transition-all duration-300 ${
                      isCurrent
                        ? 'w-5 h-[2.5px] bg-[#C5A46B]'
                        : 'w-2 h-[1.5px] bg-[#CBD1D9]/45 group-hover:bg-[#F4F1EA]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};
