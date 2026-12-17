import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ExperimentalWheelStage } from '../wheel/ExperimentalWheelStage';
import { WheelPreviewChapter, wheelPreviewChapters } from '../../data/wheelPreviewChapters';

interface PrototypeProps {
  chapter: WheelPreviewChapter;
  chapterIndex: number;
  onNext: () => void;
  onPrev: () => void;
  onSelectChapter: (idx: number) => void;
  onTurnStart: () => void;
  onTurnComplete: () => void;
}

export const DesignBExhibition: React.FC<PrototypeProps> = ({
  chapter,
  chapterIndex,
  onNext,
  onPrev,
  onSelectChapter,
  onTurnStart,
  onTurnComplete,
}) => {
  const roomRef = useRef<HTMLDivElement>(null);
  const { palette } = chapter;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !roomRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.exhibit-fade',
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.78, stagger: 0.09, ease: 'power3.out' }
      );
    }, roomRef);

    return () => ctx.revert();
  }, [chapterIndex]);

  return (
    <div
      className="relative min-h-screen w-full text-[#FDFCFB] overflow-hidden transition-colors duration-1000 flex flex-col justify-between"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Overhead Architectural Museum Spotlight Cone */}
      <div
        className="fixed inset-x-0 top-0 h-[78vh] pointer-events-none z-0 transition-all duration-1000"
        style={{
          background: `conic-gradient(from 160deg at ${
            chapterIndex === 1 ? '62%' : chapterIndex === 2 ? '40%' : '50%'
          } -8%, transparent 0deg, ${palette.radialA} 24deg, ${palette.radialB} 44deg, transparent 62deg)`,
        }}
        aria-hidden="true"
      />

      {/* Gallery Floor Reflection Plane & Architectural Horizon */}
      <div
        className="fixed inset-x-0 bottom-0 h-[28vh] pointer-events-none z-0 transition-all duration-1000"
        style={{
          background: `linear-gradient(to top, rgba(0,0,0,0.85) 0%, ${palette.fogTint} 48%, transparent 100%)`,
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-x-0 bottom-[26vh] h-[1px] bg-gradient-to-r from-transparent via-white/[0.11] to-transparent pointer-events-none z-0"
        aria-hidden="true"
      />

      {/* Colossal Wall Roman Numeral Elevation Behind Sculpture */}
      <div
        className="fixed inset-0 flex items-center justify-center pointer-events-none z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        <span
          className="font-serif text-[28vw] md:text-[22vw] leading-none tracking-tight text-white/[0.032] transition-all duration-1000"
          style={{
            transform:
              chapterIndex === 1
                ? 'translate(-18%, -6%)'
                : chapterIndex === 2
                  ? 'translate(22%, 4%)'
                  : 'translate(0, -4%)',
          }}
        >
          {chapter.roman}
        </span>
      </div>

      {/* Central Sculptural 3D Wheel Installation — camera shifts per exhibition room */}
      <div className="fixed inset-0 z-10 pointer-events-auto">
        <ExperimentalWheelStage
          chapterIndex={chapterIndex}
          accentHex={palette.accent}
          pose={chapter.exhibitionPose}
          particleDensity={55}
          particleSpread={4.8}
          onTurnStart={onTurnStart}
          onTurnComplete={onTurnComplete}
          onWheelClick={onNext}
          className="w-full h-full"
        />
      </div>

      {/* Gallery Room Designation Header */}
      <div className="relative z-20 w-full max-w-[1380px] mx-auto px-6 sm:px-12 pt-16 sm:pt-14 flex items-baseline justify-between pointer-events-none">
        <div className="flex items-baseline gap-3">
          <span
            className="font-serif text-lg sm:text-xl transition-colors duration-700"
            style={{ color: palette.accent }}
          >
            {chapter.roman}
          </span>
          <span className="font-sans text-[10px] tracking-[0.28em] uppercase text-[#9CA3AF]">
            {chapter.roomTitle}
          </span>
        </div>
        <span className="hidden sm:inline font-sans text-[10px] tracking-[0.24em] uppercase text-[#9CA3AF]/60">
          Exhibition 0{chapterIndex + 1} / 06
        </span>
      </div>

      {/* Room Content Layer — Placed into the gallery environment without boxes */}
      <main
        ref={roomRef}
        className="relative z-20 flex-1 w-full max-w-[1380px] mx-auto px-6 sm:px-12 pt-[44vh] md:pt-8 pb-6 flex flex-col justify-end pointer-events-none drop-shadow-[0_4px_26px_rgba(0,0,0,0.92)]"
      >
        {/* ROOM IV (Index 4): Symmetrical split periphery around centered frontal sculpture */}
        {chapterIndex === 4 ? (
          <div className="pointer-events-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-end pb-4">
            <div className="md:col-span-5">
              <p
                className="exhibit-fade font-sans text-[10px] tracking-[0.28em] uppercase mb-3"
                style={{ color: palette.accent }}
              >
                Wall Inscription — {chapter.number}
              </p>
              <h1 className="exhibit-fade font-serif text-3xl sm:text-5xl text-[#FDFCFB] leading-[1.06]">
                {chapter.headline}
              </h1>
            </div>
            <div className="hidden md:block md:col-span-2" />
            <div className="md:col-span-5 md:text-right">
              <p className="exhibit-fade font-sans text-sm sm:text-[15px] text-[#D1D5DB]/85 leading-[1.75] md:ml-auto max-w-md">
                {chapter.body}
              </p>
            </div>
          </div>
        ) : chapterIndex === 1 ? (
          /* ROOM II (Index 1): Angled exhibition inscription top-right */
          <div className="pointer-events-auto w-full md:ml-auto md:max-w-lg md:self-end md:my-auto pb-4">
            <p
              className="exhibit-fade font-sans text-[10px] tracking-[0.28em] uppercase mb-3"
              style={{ color: palette.accent }}
            >
              Exhibit {chapter.number} · {chapter.subline}
            </p>
            <h1 className="exhibit-fade font-serif text-3xl sm:text-5xl text-[#FDFCFB] leading-[1.06] mb-4">
              {chapter.headline}
            </h1>
            <p className="exhibit-fade font-sans text-sm sm:text-[15px] text-[#D1D5DB]/85 leading-[1.75]">
              {chapter.body}
            </p>
          </div>
        ) : chapterIndex === 3 ? (
          /* ROOM IV (Index 3): Artifact Hall floor projections */
          <div className="pointer-events-auto w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
              <div>
                <p
                  className="exhibit-fade font-sans text-[10px] tracking-[0.28em] uppercase mb-2"
                  style={{ color: palette.accent }}
                >
                  Gallery Hall {chapter.number} · {chapter.subline}
                </p>
                <h1 className="exhibit-fade font-serif text-3xl sm:text-4xl md:text-5xl text-[#FDFCFB] leading-[1.06]">
                  {chapter.headline}
                </h1>
              </div>
              <p className="exhibit-fade font-sans text-xs sm:text-sm text-[#D1D5DB]/80 max-w-md leading-relaxed">
                {chapter.body}
              </p>
            </div>

            <div className="exhibit-fade grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-6 pt-4 border-t border-white/10">
              {chapter.plates.map((plate, i) => (
                <div key={plate.label} className="group">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-black/50 mb-2">
                    <img
                      src={plate.src}
                      alt={plate.label}
                      loading="lazy"
                      className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif text-sm text-[#FDFCFB] truncate">
                      {plate.label}
                    </span>
                    <span className="font-sans text-[9px] text-[#9CA3AF]/60">
                      0{i + 1}
                    </span>
                  </div>
                  <span
                    className="block font-sans text-[9px] tracking-[0.16em] uppercase mt-0.5"
                    style={{ color: palette.muted }}
                  >
                    {plate.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ROOM I (00), ATELIER (02), SANCTUARY (05): Wide exhibition wall plaque */
          <div
            className={`pointer-events-auto w-full ${
              chapterIndex === 5
                ? 'max-w-2xl mx-auto text-center pb-2'
                : 'max-w-3xl pb-2'
            }`}
          >
            <p
              className="exhibit-fade font-sans text-[10px] tracking-[0.3em] uppercase mb-3"
              style={{ color: palette.accent }}
            >
              Installation {chapter.number} — {chapter.subline}
            </p>
            <h1 className="exhibit-fade font-serif text-3xl sm:text-5xl md:text-[3.4rem] text-[#FDFCFB] leading-[1.06] mb-4">
              {chapter.headline}
            </h1>
            <p
              className={`exhibit-fade font-sans text-sm sm:text-[15px] text-[#D1D5DB]/85 leading-[1.75] ${
                chapterIndex === 5 ? 'max-w-xl mx-auto' : 'max-w-xl'
              }`}
            >
              {chapter.body}
            </p>
          </div>
        )}
      </main>

      {/* Architectural Room Passage Controls */}
      <footer className="relative z-20 w-full max-w-[1380px] mx-auto px-6 sm:px-12 pb-7 pt-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {wheelPreviewChapters.map((chap, idx) => {
            const active = idx === chapterIndex;
            return (
              <button
                key={chap.roman}
                type="button"
                onClick={() => onSelectChapter(idx)}
                aria-label={`Enter room ${chap.roman}`}
                className="font-serif text-xs tracking-[0.14em] transition-colors py-1"
                style={{ color: active ? palette.accent : 'rgba(156,163,175,0.45)' }}
              >
                {chap.roman}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-6">
          {chapterIndex > 0 && (
            <button
              type="button"
              onClick={onPrev}
              className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors"
            >
              ← Prior Room
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="font-sans text-xs tracking-[0.24em] uppercase pb-0.5 border-b transition-colors"
            style={{ color: palette.accent, borderColor: palette.muted }}
          >
            {chapterIndex < wheelPreviewChapters.length - 1
              ? 'Enter Next Room →'
              : 'Return to Prologue →'}
          </button>
        </div>
      </footer>
    </div>
  );
};
