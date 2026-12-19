import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, Volume2, VolumeX } from 'lucide-react';
import { wheelChapters, WHEEL_PALETTE } from '../data/wheelChapters';
import { ChapterView } from '../components/wheel/ChapterView';
import { WebGLErrorBoundary } from '../components/wheel/WebGLErrorBoundary';
import { Logo } from '../components/Logo';
import { evaluateRenderCapabilities, RenderCapabilities } from '../utils/deviceTier';
import { playWheelTurnSound, playWheelLockSound } from '../utils/wheelAudio';
import type { WheelTransitionPhase } from '../components/wheel/WheelStageR3F';

// Lazy-load heavy 3D R3F scene chunk only when /the-wheel mounts
const WheelStageR3F = lazy(() =>
  import('../components/wheel/WheelStageR3F').then((m) => ({
    default: m.WheelStageR3F,
  }))
);

export const TheWheel: React.FC = () => {
  const [chapterIndex, setChapterIndex] = useState(0);
  // Phase 9: Audio is strictly opt-in (starts muted until explicitly enabled by user)
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [phase, setPhase] = useState<WheelTransitionPhase>('resting');
  const [capabilities, setCapabilities] = useState<RenderCapabilities>(() =>
    evaluateRenderCapabilities()
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeChapter = wheelChapters[chapterIndex];
  const { atmosphere } = activeChapter;

  // Track viewport resizes cleanly across mobile, tablet and desktop tiers
  useEffect(() => {
    const onResize = () => {
      setCapabilities(evaluateRenderCapabilities(window.innerWidth));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Dedicated SEO page title & meta description
  useEffect(() => {
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = 'The Wheel — An Evolution in Progress | SD Web Studio';
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'The Wheel — a responsive, performance-engineered 3D interactive storytelling experience by SD Web Studio.'
      );
    }

    window.scrollTo({ top: 0 });
    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) metaDesc.setAttribute('content', prevDesc);
    };
  }, []);

  const goToChapter = useCallback((nextIdx: number) => {
    setChapterIndex((current) => {
      const clamped = Math.max(0, Math.min(wheelChapters.length - 1, nextIdx));
      return clamped === current ? current : clamped;
    });
  }, []);

  const handleTurnNext = useCallback(() => {
    setChapterIndex((current) =>
      current < wheelChapters.length - 1 ? current + 1 : 0
    );
  }, []);

  const handleTurnPrev = useCallback(() => {
    setChapterIndex((current) => (current > 0 ? current - 1 : current));
  }, []);

  // Accessible keyboard arrows (no noisy hint text rendered in UI)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleTurnNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleTurnPrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTurnNext, handleTurnPrev]);

  // Safe touch swipe navigation: fires only on intentional horizontal swipes so normal scroll never breaks
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = touchStartRef.current.x - e.changedTouches[0].clientX;
    const dy = touchStartRef.current.y - e.changedTouches[0].clientY;
    touchStartRef.current = null;

    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.9) {
      if (dx > 0) handleTurnNext();
      else handleTurnPrev();
    }
  };

  const handleTurnStart = useCallback(() => {
    playWheelTurnSound(!audioEnabled);
  }, [audioEnabled]);

  const handleTurnComplete = useCallback(() => {
    playWheelLockSound(!audioEnabled);
  }, [audioEnabled]);

  // Quiet shadow gradient scrim keeping typography legible against surrounding light/atmosphere
  const desktopScrimGradient = (() => {
    const base = atmosphere.bgBase;
    if (atmosphere.quietScrimDirection === 'left') {
      return `linear-gradient(90deg, ${base}e8 0%, ${base}a6 42%, transparent 78%)`;
    }
    if (atmosphere.quietScrimDirection === 'right') {
      return `linear-gradient(270deg, ${base}e8 0%, ${base}a6 42%, transparent 78%)`;
    }
    return `linear-gradient(to top, ${base}f0 10%, ${base}8c 48%, transparent 82%)`;
  })();

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-[100dvh] flex flex-col relative overflow-x-clip transition-colors duration-700"
      style={{
        backgroundColor: atmosphere.bgBase,
        color: WHEEL_PALETTE.warmIvory,
      }}
    >
      {/* LAYER 0: Deep Environmental Lighting Grading (No heavy full-screen CSS filters) */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-opacity duration-700"
        style={{
          background: `radial-gradient(ellipse 75% 65% at 50% 24%, ${atmosphere.ambientGlow} 0%, ${atmosphere.bgSecondary}e6 78%)`,
        }}
        aria-hidden="true"
      />

      {/* Optional Subtle Environmental Backdrop Study (Chapter 01 sky mist) */}
      {atmosphere.ambientImage && (
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-[0.14] transition-opacity duration-700"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 56% 52% at 22% 28%, rgba(0,0,0,1) 0%, transparent 74%)',
            maskImage:
              'radial-gradient(ellipse 56% 52% at 22% 28%, rgba(0,0,0,1) 0%, transparent 74%)',
          }}
          aria-hidden="true"
        >
          <img
            src={atmosphere.ambientImage.src}
            alt=""
            loading="lazy"
            className={`w-full h-full object-cover ${atmosphere.ambientImage.positionClass}`}
          />
        </div>
      )}

      {/* Chapter 05 Controlled Golden Horizon */}
      {atmosphere.horizonGlow && (
        <div
          className="fixed inset-x-0 bottom-0 h-[34vh] pointer-events-none z-0 transition-opacity duration-700"
          style={{ background: atmosphere.horizonGlow }}
          aria-hidden="true"
        >
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#C5A46B]/30 to-transparent" />
        </div>
      )}

      {/* LAYER 1: SINGLE DEMAND-RENDERED R3F 3D WHEEL STAGE */}
      <WebGLErrorBoundary
        fallback={
          <div
            className="fixed inset-x-0 top-[76px] md:top-1/2 md:-translate-y-1/2 flex justify-center pointer-events-none z-10"
            aria-hidden="true"
          >
            <div className="w-36 h-36 rounded-full border border-[#C5A46B]/30 flex items-center justify-center">
              <span className="font-serif text-lg text-[#C5A46B]">{activeChapter.number}</span>
            </div>
          </div>
        }
      >
        <Suspense fallback={null}>
          <WheelStageR3F
            chapter={activeChapter}
            capabilities={capabilities}
            onPhaseChange={setPhase}
            onTurnStart={handleTurnStart}
            onTurnComplete={handleTurnComplete}
          />
        </Suspense>
      </WebGLErrorBoundary>

      {/* LAYER 1.5: Quiet Text Zone Scrim (separates story foreground from any wheel/environment glow) */}
      <div
        className="fixed inset-0 pointer-events-none z-[15] hidden md:block transition-all duration-700"
        style={{ background: desktopScrimGradient }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none z-[15] md:hidden transition-all duration-700"
        style={{
          background: `linear-gradient(to bottom, transparent 0%, transparent 180px, ${atmosphere.bgBase}d8 228px, ${atmosphere.bgBase}f5 300px)`,
        }}
        aria-hidden="true"
      />

      {/* Minimal Top Navigation Bar */}
      <header className="fixed top-0 inset-x-0 z-30 h-14 px-5 sm:px-8 md:px-12 flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] pr-2 text-xs font-sans tracking-[0.16em] uppercase hover:text-[#F2EFE8] transition-colors"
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

        {/* Opt-in Mechanical Audio Toggle (44x44 min touch target) */}
        <button
          type="button"
          onClick={() => setAudioEnabled((prev) => !prev)}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Disable mechanical audio' : 'Enable mechanical audio'}
          className="inline-flex items-center gap-1.5 min-h-[44px] pl-2 text-xs font-sans tracking-[0.14em] uppercase transition-colors hover:text-[#F2EFE8]"
          style={{
            color: audioEnabled ? WHEEL_PALETTE.antiqueBrass : WHEEL_PALETTE.secondaryText,
          }}
        >
          {audioEnabled ? (
            <Volume2 className="w-4 h-4" />
          ) : (
            <VolumeX className="w-4 h-4" />
          )}
          <span className="hidden sm:inline">{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      {/* Screen reader live chapter announcement */}
      <div className="sr-only" aria-live="polite">
        {`Chapter ${activeChapter.number} of 05: ${activeChapter.headline}`}
      </div>

      {/* LAYER 2: Primary Story Foreground */}
      <main className="relative z-20 flex-1 flex flex-col">
        <ChapterView
          chapter={activeChapter}
          phase={phase}
          prefersReducedMotion={capabilities.prefersReducedMotion}
        />

        {/* Bottom Interactive Controls & Non-Colour Chapter Progression */}
        <div className="relative z-20 w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pb-6 sm:pb-8 pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Primary Wheel Rotation Action */}
          <div className="flex items-center gap-5">
            {chapterIndex > 0 && (
              <button
                type="button"
                onClick={handleTurnPrev}
                aria-label="Return to previous chapter"
                className="inline-flex items-center gap-1 min-h-[44px] pr-2 font-sans text-xs tracking-[0.18em] uppercase hover:text-[#F2EFE8] transition-colors"
                style={{ color: WHEEL_PALETTE.secondaryText }}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleTurnNext}
              className="inline-flex items-center gap-2 min-h-[44px] font-sans text-xs sm:text-[13px] tracking-[0.22em] uppercase font-semibold border-b border-[#C5A46B] pb-0.5 hover:opacity-90 transition-opacity"
              style={{ color: WHEEL_PALETTE.warmIvory }}
            >
              <span>
                {chapterIndex < wheelChapters.length - 1
                  ? 'Turn the Wheel →'
                  : 'Turn Again (Restart) →'}
              </span>
            </button>
          </div>

          {/* Non-Colour Accessible Chapter Progress Indicator */}
          <nav
            aria-label="Chapters"
            className="flex items-center justify-between sm:justify-end gap-4"
          >
            <span
              className="font-sans text-xs tracking-[0.18em] uppercase"
              style={{ color: WHEEL_PALETTE.secondaryText }}
            >
              {activeChapter.number} / 0{wheelChapters.length - 1} · {activeChapter.shortLabel}
            </span>

            <div className="flex items-center gap-1.5">
              {wheelChapters.map((chap, idx) => {
                const isCurrent = idx === chapterIndex;
                return (
                  <button
                    key={chap.index}
                    type="button"
                    onClick={() => goToChapter(idx)}
                    aria-label={`Jump to chapter ${chap.number}: ${chap.headline}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className="min-h-[44px] min-w-[20px] flex items-center justify-center group"
                  >
                    <span
                      className={`block transition-all duration-300 ${
                        isCurrent
                          ? 'w-6 h-[3px] bg-[#C5A46B]'
                          : 'w-2.5 h-[2px] bg-[#C1C7CE]/45 group-hover:bg-[#F2EFE8]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </main>
    </div>
  );
};
