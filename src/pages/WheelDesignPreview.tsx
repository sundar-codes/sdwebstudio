import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { wheelPreviewChapters } from '../data/wheelPreviewChapters';
import { DesignADocumentary } from '../components/wheel-preview/DesignADocumentary';
import { DesignBExhibition } from '../components/wheel-preview/DesignBExhibition';
import { DesignCEditorial } from '../components/wheel-preview/DesignCEditorial';
import { playWheelTurnSound, playWheelLockSound } from '../utils/wheelAudio';

type DesignDirection = 'A' | 'B' | 'C';

const directions: { id: DesignDirection; label: string; reference: string }[] = [
  { id: 'A', label: 'Deconstructed Documentary', reference: 'The Karman Project' },
  { id: 'B', label: 'Digital Exhibition', reference: 'SCULTURA' },
  { id: 'C', label: 'Fractured Editorial', reference: 'Fragile Pressure' },
];

/**
 * Temporary evaluation route (/the-wheel/design-preview) allowing side-by-side comparison
 * of three distinct design compositions without altering the approved /the-wheel route.
 */
export const WheelDesignPreview: React.FC = () => {
  const [activeDirection, setActiveDirection] = useState<DesignDirection>('A');
  const [chapterIndex, setChapterIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const activeChapter = wheelPreviewChapters[chapterIndex];

  useEffect(() => {
    const prevTitle = document.title;
    document.title = `Design Preview (${activeDirection}) — The Wheel | SD Web Studio`;
    return () => {
      document.title = prevTitle;
    };
  }, [activeDirection]);

  const handleSelectDirection = (dir: DesignDirection) => {
    setActiveDirection(dir);
    setChapterIndex(0);
  };

  const handleNext = useCallback(() => {
    setChapterIndex((prev) => (prev < wheelPreviewChapters.length - 1 ? prev + 1 : 0));
  }, []);

  const handlePrev = useCallback(() => {
    setChapterIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const handleSelectChapter = useCallback((idx: number) => {
    setChapterIndex(Math.max(0, Math.min(wheelPreviewChapters.length - 1, idx)));
  }, []);

  // Silent keyboard navigation across all 3 prototypes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    touchStartXRef.current = null;
    if (Math.abs(diff) < 55) return;
    if (diff > 0) handleNext();
    else handlePrev();
  };

  const handleTurnStart = useCallback(() => {
    playWheelTurnSound(muted);
  }, [muted]);

  const handleTurnComplete = useCallback(() => {
    playWheelLockSound(muted);
  }, [muted]);

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-screen w-full overflow-x-clip"
    >
      {/* Discreet Dev-Only Design Prototype Switcher (fixed top utility strip, non-carded) */}
      <aside
        aria-label="Design exploration switcher"
        className="fixed top-0 inset-x-0 z-50 px-4 sm:px-8 py-3 flex items-center justify-between gap-4 bg-black/55 backdrop-blur-sm border-b border-white/[0.06]"
      >
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/the-wheel"
            className="inline-flex items-center gap-1.5 text-[10px] font-sans tracking-[0.18em] uppercase text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors shrink-0"
          >
            <ArrowLeft className="w-3 h-3" />
            <span className="hidden sm:inline">/the-wheel</span>
          </Link>
          <span className="text-white/15 hidden sm:inline">|</span>
          <span className="font-sans text-[9px] tracking-[0.22em] uppercase text-[#9CA3AF]/60 hidden md:inline">
            Preview Mode
          </span>
        </div>

        {/* Simple Prototype Direction Switcher: A / B / C */}
        <div className="flex items-center gap-3 sm:gap-6">
          {directions.map((dir) => {
            const isSelected = activeDirection === dir.id;
            return (
              <button
                key={dir.id}
                type="button"
                onClick={() => handleSelectDirection(dir.id)}
                aria-pressed={isSelected}
                title={`${dir.id} — ${dir.label} (${dir.reference})`}
                className={`text-[10px] sm:text-[11px] font-sans tracking-[0.16em] uppercase pb-0.5 transition-colors border-b ${
                  isSelected
                    ? 'text-[#DFCA9E] border-[#DFCA9E] font-medium'
                    : 'text-[#9CA3AF]/70 border-transparent hover:text-[#FDFCFB]'
                }`}
              >
                <span className="sm:hidden">{dir.id}</span>
                <span className="hidden sm:inline">
                  {dir.id} · {dir.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute preview sound' : 'Mute preview sound'}
          className="text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors shrink-0"
        >
          {muted ? (
            <VolumeX className="w-3.5 h-3.5" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-[#DFCA9E]" />
          )}
        </button>
      </aside>

      {/* Active Experimental Prototype Stage */}
      {activeDirection === 'A' && (
        <DesignADocumentary
          chapter={activeChapter}
          chapterIndex={chapterIndex}
          onNext={handleNext}
          onPrev={handlePrev}
          onSelectChapter={handleSelectChapter}
          onTurnStart={handleTurnStart}
          onTurnComplete={handleTurnComplete}
        />
      )}

      {activeDirection === 'B' && (
        <DesignBExhibition
          chapter={activeChapter}
          chapterIndex={chapterIndex}
          onNext={handleNext}
          onPrev={handlePrev}
          onSelectChapter={handleSelectChapter}
          onTurnStart={handleTurnStart}
          onTurnComplete={handleTurnComplete}
        />
      )}

      {activeDirection === 'C' && (
        <DesignCEditorial
          chapter={activeChapter}
          chapterIndex={chapterIndex}
          onNext={handleNext}
          onPrev={handlePrev}
          onSelectChapter={handleSelectChapter}
          onTurnStart={handleTurnStart}
          onTurnComplete={handleTurnComplete}
        />
      )}
    </div>
  );
};
