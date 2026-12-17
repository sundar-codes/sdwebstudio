import React, { useState, useEffect, useCallback, lazy, Suspense, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { wheelChapters } from '../data/wheelChapters';
import { ChapterContent } from '../components/wheel/ChapterContent';
import { WebGLErrorBoundary } from '../components/wheel/WebGLErrorBoundary';
import { Logo } from '../components/Logo';
import { playWheelTurnSound, playWheelLockSound } from '../utils/wheelAudio';

// Lazy-load Three.js 3D experience so the main homepage bundle stays minimal
const GoldenWheelCanvas = lazy(() =>
  import('../components/wheel/GoldenWheelCanvas').then((m) => ({
    default: m.GoldenWheelCanvas,
  }))
);

export const TheWheel: React.FC = () => {
  const [chapterIndex, setChapterIndex] = useState(0);
  const [muted, setMuted] = useState(false);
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
        'The Wheel — a six-chapter interactive documentary tracing the curiosity, resilience and builds behind SD Web Studio.'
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

  // Silent keyboard navigation (Left / Right arrows)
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
    playWheelTurnSound(muted);
  }, [muted]);

  const handleWheelTurnComplete = useCallback(() => {
    playWheelLockSound(muted);
  }, [muted]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="min-h-screen text-[#FDFCFB] flex flex-col relative overflow-x-clip transition-colors duration-1000"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Subtle Chapter Atmospheric Lighting */}
      <div
        className="fixed top-[-12%] left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-[160px] pointer-events-none transition-all duration-1000"
        style={{ backgroundColor: palette.glowPrimary }}
        aria-hidden="true"
      />
      <div
        className="fixed bottom-[-18%] right-[-8%] w-[440px] h-[440px] rounded-full blur-[150px] pointer-events-none transition-all duration-1000"
        style={{ backgroundColor: palette.glowSecondary }}
        aria-hidden="true"
      />

      {/* Minimal Top Navigation — No boxes, no pill clutter */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.18em] uppercase text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Studio</span>
          </Link>
        </div>

        <Link
          to="/"
          aria-label="SD Web Studio Home"
          className="inline-flex items-center gap-2.5 opacity-80 hover:opacity-100 transition-opacity"
        >
          <Logo size="sm" showText={false} />
        </Link>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Sound muted' : 'Sound enabled on interaction'}
          className="inline-flex items-center gap-1.5 text-[11px] font-sans tracking-[0.16em] uppercase text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-[#9CA3AF]/70" />
          ) : (
            <Volume2 className="w-4 h-4 transition-colors duration-500" style={{ color: palette.accentHex }} />
          )}
          <span className="sr-only">{muted ? 'Unmute' : 'Mute'}</span>
        </button>
      </header>

      {/* Single Cinematic Vertical Documentary Composition */}
      <main className="relative z-10 flex-1 w-full max-w-4xl mx-auto px-5 sm:px-8 pt-2 sm:pt-4 pb-16 sm:pb-20 flex flex-col items-center justify-center">
        {/* TOP FOCAL ANCHOR: Centered 3D Golden Wheel directly on atmospheric background */}
        <div className="w-full flex flex-col items-center mb-3 sm:mb-6">
          <h1 className="sr-only">The Wheel — An Evolution in Progress</h1>

          <WebGLErrorBoundary
            fallback={
              <div className="w-full max-w-[248px] sm:max-w-[360px] md:max-w-[400px] aspect-square mx-auto flex flex-col items-center justify-center text-center">
                <span className="font-serif text-4xl text-[#C9AE74]">0{chapterIndex}</span>
                <p className="font-sans text-xs tracking-[0.2em] uppercase text-[#9CA3AF] mt-3">
                  3D Canvas Unavailable
                </p>
              </div>
            }
          >
            <Suspense
              fallback={
                <div className="w-full max-w-[248px] sm:max-w-[360px] md:max-w-[400px] aspect-square mx-auto flex items-center justify-center">
                  <div className="w-8 h-8 rounded-full border border-t-[#C9AE74] border-white/10 animate-spin" />
                </div>
              }
            >
              <GoldenWheelCanvas
                chapterIndex={chapterIndex}
                replayToken={0}
                palette={palette}
                onTurnStart={handleWheelTurnStart}
                onTurnComplete={handleWheelTurnComplete}
                onWheelClick={handleTurnNext}
              />
            </Suspense>
          </WebGLErrorBoundary>
        </div>

        {/* STORYTELLING CONTENT DIRECTLY ON PAGE — NO BORDER, NO CARD */}
        <ChapterContent chapter={activeChapter} replayToken={0} />

        {/* MINIMAL EDITORIAL CONTINUATION & CHAPTER PROGRESS */}
        <div className="mt-7 sm:mt-12 flex flex-col items-center gap-5 sm:gap-6">
          <div className="flex items-center justify-center gap-6">
            {chapterIndex > 0 && (
              <button
                type="button"
                onClick={handleTurnPrev}
                className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#9CA3AF]/75 hover:text-[#FDFCFB] transition-colors"
              >
                ← Back
              </button>
            )}

            <button
              type="button"
              onClick={handleTurnNext}
              className="group inline-flex items-center gap-2 font-sans text-xs sm:text-[13px] tracking-[0.24em] uppercase font-medium pb-1 border-b transition-all duration-300 hover:opacity-90"
              style={{
                color: palette.accentHex,
                borderBottomColor: palette.mutedAccentHex,
              }}
            >
              <span>TURN THE WHEEL →</span>
            </button>
          </div>

          {/* Subtle Clickable Chapter Hairline Progress Indicator */}
          <nav
            aria-label="Chapter progress"
            className="flex items-center justify-center gap-2.5"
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
                  className="py-2 px-0.5 focus:outline-none group"
                >
                  <span
                    className={`block h-[2px] rounded-full transition-all duration-500 ${
                      isCurrent ? 'w-7' : 'w-3 bg-white/20 group-hover:bg-white/45'
                    }`}
                    style={isCurrent ? { backgroundColor: palette.accentHex } : undefined}
                  />
                </button>
              );
            })}
          </nav>
        </div>
      </main>
    </div>
  );
};
