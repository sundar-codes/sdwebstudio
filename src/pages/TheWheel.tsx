import React, { useState, useEffect, useCallback, lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { wheelChapters } from '../data/wheelChapters';
import { ChapterContent } from '../components/wheel/ChapterContent';
import { WebGLErrorBoundary } from '../components/wheel/WebGLErrorBoundary';
import { Logo } from '../components/Logo';
import { playWheelTurnSound, playWheelLockSound } from '../utils/wheelAudio';

// Lazy-load Three.js 3D model stage so homepage bundle stays minimal
const GoldenWheelCanvas = lazy(() =>
  import('../components/wheel/GoldenWheelCanvas').then((m) => ({
    default: m.GoldenWheelCanvas,
  }))
);

export const TheWheel: React.FC = () => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [replayToken, setReplayToken] = useState(0);
  const [isTurning, setIsTurning] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const activeChapter = wheelChapters[chapterIndex];
  const { palette } = activeChapter;

  // Dedicated SEO page title & meta description while on /the-wheel
  useEffect(() => {
    const prevTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const prevDesc = metaDesc?.getAttribute('content') || '';

    document.title = 'The Wheel — An Evolution in Progress | SD Web Studio';
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Explore The Wheel — an interactive six-chapter 3D story of adaptation, resilience, and engineering behind SD Web Studio.'
      );
    }

    window.scrollTo({ top: 0 });

    return () => {
      document.title = prevTitle;
      if (metaDesc && prevDesc) {
        metaDesc.setAttribute('content', prevDesc);
      }
    };
  }, []);

  const goToChapter = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(wheelChapters.length - 1, nextIdx));
      if (clamped === chapterIndex) return;
      setChapterIndex(clamped);
    },
    [chapterIndex]
  );

  const handleTurnNext = useCallback(() => {
    if (chapterIndex < wheelChapters.length - 1) {
      goToChapter(chapterIndex + 1);
    } else {
      goToChapter(0);
    }
  }, [chapterIndex, goToChapter]);

  const handleTurnPrev = useCallback(() => {
    if (chapterIndex > 0) {
      goToChapter(chapterIndex - 1);
    }
  }, [chapterIndex, goToChapter]);

  const handleReplay = useCallback(() => {
    setReplayToken((t) => t + 1);
  }, []);

  // Keyboard navigation (Left / Right arrows)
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

  // Mobile swipe navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    touchStartXRef.current = null;
    if (Math.abs(diff) < 55) return;
    if (diff > 0) handleTurnNext();
    else handleTurnPrev();
  };

  const handleWheelTurnStart = useCallback(() => {
    setIsTurning(true);
    playWheelTurnSound(muted);
  }, [muted]);

  const handleWheelTurnComplete = useCallback(() => {
    setIsTurning(false);
    playWheelLockSound(muted);
  }, [muted]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-screen text-[#FDFCFB] flex flex-col relative overflow-x-hidden transition-colors duration-700"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Dynamic Chapter Ambient Lighting */}
      <div
        className="fixed top-[-10%] left-[-10%] w-[520px] h-[520px] rounded-full blur-[150px] pointer-events-none transition-all duration-700"
        style={{ backgroundColor: palette.glowPrimary }}
        aria-hidden="true"
      />
      <div
        className="fixed bottom-[-15%] right-[-10%] w-[480px] h-[480px] rounded-full blur-[150px] pointer-events-none transition-all duration-700"
        style={{ backgroundColor: palette.glowSecondary }}
        aria-hidden="true"
      />

      {/* Top Navigation & Controls Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.06]">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/[0.04] border border-white/10 hover:border-white/25 text-xs font-sans text-[#9CA3AF] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Studio</span>
          </Link>

          <Link to="/" aria-label="SD Web Studio Home" className="hidden sm:inline-flex">
            <Logo size="sm" showText={false} />
          </Link>
        </div>

        {/* Title Center */}
        <div className="text-center order-last sm:order-none w-full sm:w-auto">
          <h1 className="font-serif text-base sm:text-lg tracking-[0.22em] uppercase text-[#FDFCFB]">
            The Wheel
          </h1>
          <p
            className="font-mono text-[9px] tracking-[0.28em] uppercase transition-colors duration-500"
            style={{ color: palette.accentHex }}
          >
            An Evolution in Progress
          </p>
        </div>

        {/* Audio Mute & Replay Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay chapter transition"
            title="Replay chapter transition"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/[0.04] border border-white/10 hover:border-white/25 text-[11px] font-sans text-[#9CA3AF] hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Replay</span>
          </button>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute mechanical audio' : 'Mute mechanical audio'}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/[0.04] border border-white/10 hover:border-white/25 text-[11px] font-sans text-[#9CA3AF] hover:text-white transition-colors"
          >
            {muted ? (
              <VolumeX className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" style={{ color: palette.accentHex }} />
            )}
            <span className="hidden md:inline">{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </header>

      {/* Main Interactive Stage */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-10 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 lg:gap-10 items-center">
          {/* LEFT / TOP: 3D GOLDEN WHEEL STAGE & WHEEL TURN CONTROLS */}
          <div className="md:col-span-5 flex flex-col items-center">
            <div
              className="w-full max-w-[340px] sm:max-w-[400px] md:max-w-[440px] rounded-3xl border transition-colors duration-700 overflow-hidden relative"
              style={{
                borderColor: palette.borderHex,
                backgroundColor: 'rgba(0,0,0,0.28)',
              }}
            >
              <WebGLErrorBoundary
                fallback={
                  <div className="w-full aspect-square max-h-[300px] sm:max-h-[380px] md:max-h-[440px] flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-24 h-24 rounded-full border-2 border-[#C2A878]/60 flex items-center justify-center mb-4">
                      <span className="font-serif text-2xl text-[#C2A878]">0{chapterIndex}</span>
                    </div>
                    <p className="font-sans text-xs uppercase tracking-[0.2em] text-[#C2A878]">
                      3D Canvas Unavailable
                    </p>
                    <p className="font-sans text-xs text-[#9CA3AF] mt-2 max-w-xs">
                      Chapter navigation and storytelling remain fully accessible below.
                    </p>
                  </div>
                }
              >
                <Suspense
                  fallback={
                    <div className="w-full aspect-square max-h-[300px] sm:max-h-[380px] md:max-h-[440px] flex flex-col items-center justify-center gap-3">
                      <div className="w-10 h-10 rounded-full border-2 border-t-[#C2A878] border-white/10 animate-spin" />
                      <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-[#9CA3AF]">
                        Loading 3D Wheel
                      </span>
                    </div>
                  }
                >
                  <GoldenWheelCanvas
                    chapterIndex={chapterIndex}
                    replayToken={replayToken}
                    palette={palette}
                    onTurnStart={handleWheelTurnStart}
                    onTurnComplete={handleWheelTurnComplete}
                  />
                </Suspense>
              </WebGLErrorBoundary>
            </div>

            {/* Wheel Navigation Controls */}
            <div className="mt-5 w-full max-w-[340px] sm:max-w-[400px] md:max-w-[440px] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleTurnPrev}
                disabled={chapterIndex === 0}
                aria-label="Previous chapter"
                className={`inline-flex items-center gap-1.5 px-4 py-3 rounded-full border text-xs font-sans tracking-wider uppercase transition-all ${
                  chapterIndex === 0
                    ? 'border-white/5 text-[#9CA3AF]/30 cursor-not-allowed'
                    : 'border-white/15 bg-white/[0.03] text-[#FDFCFB] hover:border-white/35'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={handleTurnNext}
                className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full font-sans text-xs tracking-[0.18em] uppercase font-semibold text-[#050506] shadow-xl transition-all duration-300 hover:brightness-110 active:scale-[0.98]"
                style={{ backgroundColor: palette.accentHex }}
              >
                <RotateCw
                  className={`w-4 h-4 transition-transform duration-500 ${
                    isTurning ? 'rotate-180' : ''
                  }`}
                />
                <span>
                  {chapterIndex < wheelChapters.length - 1 ? 'Turn the Wheel' : 'Restart Wheel'}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Direct Accessible Chapter Jump Indicators */}
            <nav
              aria-label="Story chapters"
              className="mt-5 flex flex-wrap items-center justify-center gap-2"
            >
              {wheelChapters.map((chap, idx) => {
                const isCurrent = idx === chapterIndex;
                return (
                  <button
                    key={chap.id}
                    type="button"
                    onClick={() => goToChapter(idx)}
                    aria-label={`Chapter ${chap.number}: ${chap.label}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`px-3 py-1.5 rounded-full font-mono text-[11px] transition-all duration-300 border ${
                      isCurrent
                        ? 'text-[#050506] font-bold shadow'
                        : 'text-[#9CA3AF] bg-white/[0.02] border-white/10 hover:text-white hover:border-white/25'
                    }`}
                    style={
                      isCurrent
                        ? {
                            backgroundColor: palette.accentHex,
                            borderColor: palette.accentHex,
                          }
                        : undefined
                    }
                  >
                    {chap.number}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* RIGHT / BOTTOM: EDITORIAL STORY PANEL */}
          <div className="md:col-span-7">
            <div
              className="rounded-3xl border p-6 sm:p-9 lg:p-10 transition-colors duration-700 shadow-2xl"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderHex,
              }}
            >
              <ChapterContent chapter={activeChapter} replayToken={replayToken} />
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Progress Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 py-4 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-[#9CA3AF]/65">
        <span>
          CHAPTER {activeChapter.number} / 0{wheelChapters.length - 1} — {activeChapter.label.toUpperCase()}
        </span>
        <span className="hidden sm:inline">
          Use ← / → keys or swipe to turn the wheel • {palette.label}
        </span>
      </footer>
    </div>
  );
};
