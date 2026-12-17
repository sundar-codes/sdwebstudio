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

export const DesignCEditorial: React.FC<PrototypeProps> = ({
  chapter,
  chapterIndex,
  onNext,
  onPrev,
  onSelectChapter,
  onTurnStart,
  onTurnComplete,
}) => {
  const spreadRef = useRef<HTMLDivElement>(null);
  const { palette } = chapter;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !spreadRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.ed-fracture',
        { opacity: 0, x: chapterIndex % 2 === 0 ? -24 : 24, y: 12 },
        {
          opacity: 1,
          x: 0,
          y: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
        }
      );
    }, spreadRef);

    return () => ctx.revert();
  }, [chapterIndex]);

  // Dramatic off-grid numeral coordinates per spread
  const numeralPlacement = (() => {
    switch (chapterIndex) {
      case 0:
        return 'top-8 left-4 sm:top-4 sm:left-8';
      case 1:
        return 'bottom-12 right-2 sm:bottom-6 sm:right-10';
      case 2:
        return 'bottom-14 left-3 sm:bottom-6 sm:left-10';
      case 3:
        return 'top-12 right-3 sm:top-6 sm:right-10';
      case 4:
        return 'top-1/2 -translate-y-1/2 left-2 sm:left-8';
      case 5:
      default:
        return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
    }
  })();

  // Intentional diagonal guide geometry per spread
  const diagonalLine = (() => {
    switch (chapterIndex) {
      case 0:
        return { x1: 0, y1: 760, x2: 1440, y2: 140 };
      case 1:
        return { x1: 120, y1: 0, x2: 1320, y2: 900 };
      case 2:
        return { x1: 0, y1: 420, x2: 1440, y2: 420 };
      case 3:
        return { x1: 1440, y1: 120, x2: 240, y2: 900 };
      case 4:
        return { x1: 0, y1: 180, x2: 1440, y2: 780 };
      case 5:
      default:
        return { x1: 720, y1: 0, x2: 720, y2: 900 };
    }
  })();

  return (
    <div
      className="relative min-h-screen w-full text-[#FDFCFB] overflow-hidden transition-colors duration-700 flex flex-col justify-between"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Diagonal Structural Tension Grid Line */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-[0.18]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <line
          x1={diagonalLine.x1}
          y1={diagonalLine.y1}
          x2={diagonalLine.x2}
          y2={diagonalLine.y2}
          stroke={palette.accent}
          strokeWidth="1"
        />
        <line
          x1="0"
          y1="820"
          x2="1440"
          y2="820"
          stroke="#FDFCFB"
          strokeWidth="0.5"
          strokeOpacity="0.12"
        />
      </svg>

      {/* Atmospheric ambient shadow wash */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 60% 60% at ${
            chapterIndex % 2 === 0 ? '72% 48%' : '28% 52%'
          }, ${palette.radialA} 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Colossal Off-Grid Typography Numeral */}
      <div
        className={`fixed pointer-events-none z-0 select-none transition-all duration-700 ${numeralPlacement}`}
        aria-hidden="true"
      >
        <span
          className="font-serif italic text-[6.5rem] sm:text-[13rem] md:text-[17rem] leading-none tracking-tighter opacity-[0.09] transition-colors duration-700"
          style={{ color: palette.accent }}
        >
          {chapter.number}
        </span>
      </div>

      {/* 3D Golden Wheel Embedded Into Asymmetric Grid */}
      <div className="fixed inset-0 z-10 pointer-events-auto">
        <ExperimentalWheelStage
          chapterIndex={chapterIndex}
          accentHex={palette.accent}
          pose={chapter.editorialPose}
          particleDensity={45}
          particleSpread={4.2}
          onTurnStart={onTurnStart}
          onTurnComplete={onTurnComplete}
          onWheelClick={onNext}
          className="w-full h-full"
        />
      </div>

      {/* Top Margin Publication Metadata */}
      <div className="relative z-20 w-full px-6 sm:px-10 pt-16 sm:pt-14 flex items-center justify-between text-[10px] font-sans tracking-[0.26em] uppercase text-[#9CA3AF]/70 pointer-events-none">
        <span>ISSUE 03 // ADAPTATION</span>
        <span style={{ color: palette.accent }}>FOLIO {chapter.number}</span>
      </div>

      {/* Spread Typography & Asymmetric Fragment Compositions */}
      <main
        ref={spreadRef}
        className="relative z-20 flex-1 w-full max-w-[1400px] mx-auto px-6 sm:px-12 pt-[40vh] md:pt-6 pb-8 flex flex-col justify-center pointer-events-none drop-shadow-[0_4px_26px_rgba(0,0,0,0.92)]"
      >
        {/* SPREAD 00: Asymmetric Left Slice against Right-Edge Cropped Wheel */}
        {chapterIndex === 0 && (
          <div className="pointer-events-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="md:col-span-8 md:pb-12">
              <p
                className="ed-fracture font-sans text-[11px] tracking-[0.26em] uppercase mb-3"
                style={{ color: palette.accent }}
              >
                {chapter.number} — {chapter.subline}
              </p>
              <h1 className="ed-fracture font-serif text-4xl sm:text-6xl md:text-[5.25rem] leading-[0.94] tracking-tight text-[#FDFCFB]">
                NOT A
                <span className="block italic pl-8 sm:pl-20 md:pl-32 text-[#FDFCFB]/90">
                  STRAIGHT LINE.
                </span>
              </h1>
            </div>
            <div className="md:col-span-5 md:col-start-2">
              <p className="ed-fracture font-sans text-sm text-[#D1D5DB]/90 leading-[1.7] max-w-md border-l border-white/15 pl-4">
                {chapter.body}
              </p>
            </div>
          </div>
        )}

        {/* SPREAD 01: Fractured Headline + Cropped Atmospheric Study Plate */}
        {chapterIndex === 1 && (
          <div className="pointer-events-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 md:col-start-5">
              <h1 className="ed-fracture font-serif text-3xl sm:text-5xl md:text-[4.4rem] leading-[0.96] tracking-tight text-[#FDFCFB]">
                <span className="block">THE CHAPTER THAT</span>
                <span
                  className="block italic sm:-ml-12 md:-ml-20 mt-1"
                  style={{ color: palette.accent }}
                >
                  CHANGED DIRECTION.
                </span>
              </h1>
            </div>

            {chapter.plates[0] && (
              <div className="ed-fracture md:col-span-4 md:col-start-8 overflow-hidden aspect-[16/9] opacity-75">
                <img
                  src={chapter.plates[0].src}
                  alt={chapter.plates[0].label}
                  className="w-full h-full object-cover object-left-bottom filter grayscale contrast-125"
                />
              </div>
            )}

            <div className="md:col-span-5 md:col-start-7">
              <p className="ed-fracture font-sans text-sm text-[#D1D5DB]/90 leading-[1.7]">
                {chapter.body}
              </p>
            </div>
          </div>
        )}

        {/* SPREAD 02: Opposing Edge Alignment below Top-Cropped Wheel */}
        {chapterIndex === 2 && (
          <div className="pointer-events-auto w-full flex flex-col gap-6 md:gap-8 md:pt-24">
            <h1 className="ed-fracture font-serif text-4xl sm:text-6xl md:text-[4.8rem] leading-[0.96] tracking-tight w-full">
              <span className="block text-left">LEARNING</span>
              <span
                className="block italic text-right"
                style={{ color: palette.accent }}
              >
                NEVER STOPS.
              </span>
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              <p className="ed-fracture md:col-span-5 font-sans text-sm text-[#D1D5DB]/90 leading-[1.7]">
                {chapter.body}
              </p>
              <div className="ed-fracture md:col-span-5 md:col-start-8 text-left md:text-right font-sans text-[11px] tracking-[0.2em] uppercase text-[#9CA3AF] space-y-1.5 border-t md:border-t-0 md:border-r border-white/15 pt-3 md:pt-0 md:pr-4">
                <p className="text-[#FDFCFB]">HTML · CSS · TypeScript · React</p>
                <p>Firebase · Tailwind · Vite</p>
                <p>Supabase · Three.js · Unreal Engine</p>
              </div>
            </div>
          </div>
        )}

        {/* SPREAD 03: Staggered Editorial Collage of Real Screenshots */}
        {chapterIndex === 3 && (
          <div className="pointer-events-auto w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
            <div className="md:col-span-6">
              <p
                className="ed-fracture font-sans text-[10px] tracking-[0.28em] uppercase mb-2"
                style={{ color: palette.accent }}
              >
                Spread 03 — Artifacts
              </p>
              <h1 className="ed-fracture font-serif text-4xl sm:text-5xl md:text-[4.3rem] leading-[0.98] text-[#FDFCFB] mb-4">
                IDEAS BECOME{' '}
                <span className="italic" style={{ color: palette.accent }}>
                  REAL.
                </span>
              </h1>
              <p className="ed-fracture font-sans text-sm text-[#D1D5DB]/85 leading-[1.68] max-w-md">
                {chapter.body}
              </p>
            </div>

            <div className="ed-fracture md:col-span-9 grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4 items-end">
              {chapter.plates.map((plate, idx) => (
                <div
                  key={plate.label}
                  className={idx % 2 === 1 ? 'sm:translate-y-4' : 'sm:-translate-y-2'}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-black/50 mb-1.5">
                    <img
                      src={plate.src}
                      alt={plate.label}
                      loading="lazy"
                      className="w-full h-full object-cover filter saturate-75 hover:saturate-100 transition-all duration-500"
                    />
                  </div>
                  <p className="font-serif text-xs sm:text-sm text-[#FDFCFB] truncate">
                    {plate.label}
                  </p>
                  <p
                    className="font-sans text-[9px] tracking-[0.16em] uppercase"
                    style={{ color: palette.muted }}
                  >
                    {plate.status}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SPREAD 04: Offset Right Shoulder Type Counterbalanced by Left Wheel */}
        {chapterIndex === 4 && (
          <div className="pointer-events-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-6 md:col-start-6">
              <p
                className="ed-fracture font-sans text-[10px] tracking-[0.28em] uppercase mb-3"
                style={{ color: palette.accent }}
              >
                Method — {chapter.subline}
              </p>
              <h1 className="ed-fracture font-serif text-4xl sm:text-5xl md:text-[4.6rem] leading-[0.98] text-[#FDFCFB] mb-6">
                ADAPTATION
                <span className="block italic pl-6 sm:pl-14" style={{ color: palette.accent }}>
                  IS A PRACTICE.
                </span>
              </h1>
              <div className="ed-fracture flex flex-col sm:flex-row gap-5 sm:items-start">
                <p className="font-sans text-sm text-[#D1D5DB]/90 leading-[1.72] max-w-sm">
                  {chapter.body}
                </p>
                {chapter.plates[0] && (
                  <div className="w-36 aspect-[16/10] shrink-0 overflow-hidden opacity-80">
                    <img
                      src={chapter.plates[0].src}
                      alt={chapter.plates[0].label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SPREAD 05: Typography Overlapping Central Wheel Installation */}
        {chapterIndex === 5 && (
          <div className="pointer-events-auto w-full text-center flex flex-col items-center justify-center">
            <h1 className="ed-fracture font-serif text-5xl sm:text-7xl md:text-[6.2rem] leading-[0.92] tracking-tight text-[#FDFCFB] mix-blend-difference">
              STILL IN
              <span className="block italic" style={{ color: palette.accent }}>
                MOTION.
              </span>
            </h1>
            <p className="ed-fracture mt-6 font-sans text-sm sm:text-[15px] text-[#D1D5DB]/90 leading-[1.75] max-w-md mx-auto">
              {chapter.body}
            </p>
          </div>
        )}
      </main>

      {/* Editorial Colophon Spread Navigation */}
      <footer className="relative z-20 w-full px-6 sm:px-10 pb-7 pt-2 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          {wheelPreviewChapters.map((chap, idx) => {
            const active = idx === chapterIndex;
            return (
              <button
                key={chap.number}
                type="button"
                onClick={() => onSelectChapter(idx)}
                aria-label={`Spread ${chap.number}`}
                className="font-serif italic text-xs transition-colors py-1"
                style={{ color: active ? palette.accent : 'rgba(156,163,175,0.45)' }}
              >
                {chap.number}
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
              ← Prev Spread
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="font-sans text-xs tracking-[0.24em] uppercase pb-0.5 border-b transition-colors"
            style={{ color: palette.accent, borderColor: palette.muted }}
          >
            {chapterIndex < wheelPreviewChapters.length - 1
              ? 'Next Spread →'
              : 'Reset Publication →'}
          </button>
        </div>
      </footer>
    </div>
  );
};
