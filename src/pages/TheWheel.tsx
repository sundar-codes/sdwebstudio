import React, {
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
import { WheelStageR3F, type WheelTransitionPhase } from '../components/wheel/WheelStageR3F';

const WHEEL_PRELOAD_FONTS = [
  '/fonts/ClashDisplay-Variable.woff2',
  '/fonts/Satoshi-Variable.woff2',
  '/fonts/IBMPlexMono-400.woff2',
];

export const TheWheel: React.FC = () => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [phase, setPhase] = useState<WheelTransitionPhase>('resting');
  const [wheelHighlighted, setWheelHighlighted] = useState(false);
  const [isMobileScrolled, setIsMobileScrolled] = useState(false);
  const [capabilities, setCapabilities] = useState<RenderCapabilities>(() =>
    evaluateRenderCapabilities()
  );

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const activeChapter = wheelChapters[chapterIndex];
  const { atmosphere } = activeChapter;

  // Preload self-hosted WOFF2 fonts dynamically only on /the-wheel to protect homepage first paint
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

  useEffect(() => {
    const onResize = () => {
      setCapabilities(evaluateRenderCapabilities(window.innerWidth));
    };
    const onScroll = () => {
      setIsMobileScrolled(window.scrollY > 48);
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  // Return cleanly to top of chapter headline on mobile/scrollable scenes when turning the wheel
  useEffect(() => {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      setIsMobileScrolled(false);
    }
  }, [chapterIndex]);

  useEffect(() => {
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = 'The Wheel — An Evolution in Progress | SD Web Studio';
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'The Wheel — an interactive six-chapter documentary on adaptation and web craftsmanship by SD Web Studio.'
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

  const desktopScrimGradient = (() => {
    const base = atmosphere.bgBase;
    if (atmosphere.quietScrimDirection === 'left') {
      return `linear-gradient(90deg, ${base}eb 0%, ${base}b3 46%, transparent 80%)`;
    }
    if (atmosphere.quietScrimDirection === 'right') {
      return `linear-gradient(270deg, ${base}eb 0%, ${base}b3 46%, transparent 80%)`;
    }
    if (atmosphere.quietScrimDirection === 'top-left') {
      // Protect top-left chapter typography & lower cards while keeping upper-right wheel completely open
      return `radial-gradient(ellipse 46% 42% at 75% 24%, transparent 0%, transparent 46%, ${base}cc 82%, ${base}f0 100%)`;
    }
    return `linear-gradient(to top, ${base}f2 10%, ${base}99 48%, transparent 84%)`;
  })();

  const progressFraction = ((chapterIndex + 1) / wheelChapters.length) * 100;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-[100dvh] flex flex-col relative overflow-x-clip font-satoshi transition-colors duration-700"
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

      {/* Chapter 01 Subtle Distant Mist Image */}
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

      {/* Chapter 05 Controlled Horizon */}
      {atmosphere.horizonGlow && (
        <div
          className="fixed inset-x-0 bottom-0 h-[32vh] pointer-events-none z-0 transition-opacity duration-700"
          style={{ background: atmosphere.horizonGlow }}
          aria-hidden="true"
        >
          <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#C5A46B]/30 to-transparent" />
        </div>
      )}

      {/* Single Demand-Rendered R3F 3D Wheel Stage */}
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
          highlighted={wheelHighlighted}
          mobileScrolledFade={isMobileScrolled}
          onPhaseChange={setPhase}
          onTurnStart={handleTurnStart}
          onTurnComplete={handleTurnComplete}
        />
      </WebGLErrorBoundary>

      {/* Quiet Contrast Scrims */}
      <div
        className="fixed inset-0 pointer-events-none z-[15] hidden md:block transition-all duration-700"
        style={{ background: desktopScrimGradient }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none z-[15] md:hidden transition-all duration-700"
        style={{
          background: `linear-gradient(to bottom, transparent 0%, transparent 172px, ${atmosphere.bgBase}db 218px, ${atmosphere.bgBase}f7 290px)`,
        }}
        aria-hidden="true"
      />

      {/* Safe-area-aware Minimal Top Bar */}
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
          onClick={() => setAudioEnabled((prev) => !prev)}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Disable mechanical audio' : 'Enable mechanical audio'}
          className="inline-flex items-center gap-1.5 min-h-[44px] pl-2 font-ibm-mono text-[11px] tracking-[0.12em] uppercase transition-colors hover:text-[#F4F1EA]"
          style={{
            color: audioEnabled ? WHEEL_PALETTE.antiqueBrass : WHEEL_PALETTE.secondaryText,
          }}
        >
          {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{audioEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </header>

      <div className="sr-only" aria-live="polite">
        {`Chapter ${activeChapter.number} of 05: ${activeChapter.headlinePlain}`}
      </div>

      {/* Foreground Narrative + Safe-Area Bottom Navigation */}
      <main className="relative z-20 flex-1 flex flex-col">
        <ChapterView
          chapter={activeChapter}
          phase={phase}
          prefersReducedMotion={capabilities.prefersReducedMotion}
        />

        <footer className="relative z-20 w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Interactive Controls with Subtle Highlight & Underline Micro-Interactions */}
          <div className="flex items-center gap-6">
            {chapterIndex > 0 && (
              <button
                type="button"
                onClick={handleTurnPrev}
                aria-label="Return to previous chapter"
                className="group inline-flex items-center gap-1.5 min-h-[44px] pr-2 font-satoshi text-sm hover:text-[#F4F1EA] transition-colors"
                style={{ color: WHEEL_PALETTE.secondaryText }}
              >
                <ChevronLeft className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                <span>Previous</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleTurnNext}
              onMouseEnter={() => setWheelHighlighted(true)}
              onMouseLeave={() => setWheelHighlighted(false)}
              onFocus={() => setWheelHighlighted(true)}
              onBlur={() => setWheelHighlighted(false)}
              className="group inline-flex items-center gap-2 min-h-[44px] font-satoshi text-[15px] font-medium border-b border-[#C5A46B]/80 hover:border-[#F4F1EA] pb-0.5 transition-colors duration-300"
              style={{ color: WHEEL_PALETTE.warmIvory }}
            >
              <span>
                {chapterIndex < wheelChapters.length - 1
                  ? 'Turn the wheel →'
                  : 'Turn again →'}
              </span>
            </button>
          </div>

          {/* Smooth Animated Chapter Progress Track */}
          <nav
            aria-label="Chapters"
            className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-5"
          >
            <div className="flex items-center gap-3">
              <span
                className="font-ibm-mono text-[11px] tracking-[0.14em] uppercase"
                style={{ color: WHEEL_PALETTE.secondaryText }}
              >
                {activeChapter.number} / 0{wheelChapters.length - 1} · {activeChapter.shortLabel}
              </span>

              {/* Continuous progress rail animation */}
              <div
                className="w-16 h-[2px] bg-[#CBD1D9]/20 overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className="h-full bg-[#C5A46B] transition-all duration-500 ease-out"
                  style={{ width: `${progressFraction}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {wheelChapters.map((chap, idx) => {
                const isCurrent = idx === chapterIndex;
                return (
                  <button
                    key={chap.index}
                    type="button"
                    onClick={() => goToChapter(idx)}
                    aria-label={`Chapter ${chap.number}: ${chap.headlinePlain}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className="min-h-[44px] min-w-[24px] flex items-center justify-center group"
                  >
                    <span
                      className={`block transition-all duration-300 ${
                        isCurrent
                          ? 'w-6 h-[3px] bg-[#C5A46B]'
                          : 'w-2.5 h-[2px] bg-[#CBD1D9]/45 group-hover:bg-[#F4F1EA]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </nav>
        </footer>
      </main>
    </div>
  );
};
