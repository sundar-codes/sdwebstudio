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

export const DesignADocumentary: React.FC<PrototypeProps> = ({
  chapter,
  chapterIndex,
  onNext,
  onPrev,
  onSelectChapter,
  onTurnStart,
  onTurnComplete,
}) => {
  const storyRef = useRef<HTMLDivElement>(null);
  const { palette } = chapter;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !storyRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.doc-fade',
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' }
      );
    }, storyRef);

    return () => ctx.revert();
  }, [chapterIndex]);

  // Distinct spatial layout composition per chapter across desktop viewport
  const layoutClass = (() => {
    switch (chapterIndex) {
      case 0:
        return 'md:justify-end md:items-start'; // Horizon lower-left anchor
      case 1:
        return 'md:justify-center md:items-start'; // Mid-left fracture anchor
      case 2:
        return 'md:justify-start md:items-end md:pt-20'; // Upper-right orbital anchor
      case 3:
        return 'md:justify-end md:items-stretch'; // Lower cinemascope split with ambient filmstrip
      case 4:
        return 'md:justify-center md:items-end'; // Right-meridian closeup balance
      case 5:
      default:
        return 'md:justify-end md:items-center md:text-center'; // Centered finale
    }
  })();

  const orbitalAngle = chapterIndex * 45;

  return (
    <div
      className="relative min-h-screen w-full text-[#FDFCFB] overflow-hidden transition-colors duration-1000 flex flex-col justify-between"
      style={{ backgroundColor: palette.bg }}
    >
      {/* Full-viewport atmospheric washes */}
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-1000 z-0"
        style={{
          background: `radial-gradient(circle at ${
            chapterIndex % 2 === 0 ? '68% 42%' : '32% 38%'
          }, ${palette.radialA} 0%, ${palette.radialB} 38%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Masked seamless ambient environmental study film frame (Chapters 01 & 04) */}
      {(chapterIndex === 1 || chapterIndex === 4) && chapter.plates[0] && (
        <div
          className="fixed inset-0 pointer-events-none z-0 opacity-20 mix-blend-lighten transition-opacity duration-1000"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 62% at 62% 50%, rgba(0,0,0,0.9) 0%, transparent 78%)',
            maskImage:
              'radial-gradient(ellipse 68% 62% at 62% 50%, rgba(0,0,0,0.9) 0%, transparent 78%)',
          }}
          aria-hidden="true"
        >
          <img
            src={chapter.plates[0].src}
            alt=""
            className="w-full h-full object-cover scale-105 filter saturate-50 contrast-125"
          />
        </div>
      )}

      {/* Subtle thin orbital telemetry trajectories */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-none z-0 opacity-[0.16] transition-transform duration-1000"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g
          transform={`rotate(${orbitalAngle * 0.45} 720 450)`}
          className="transition-transform duration-1000 origin-center"
        >
          <ellipse
            cx="720"
            cy="450"
            rx="540"
            ry="230"
            fill="none"
            stroke={palette.accent}
            strokeWidth="0.75"
            strokeDasharray="3 7"
          />
          <circle
            cx="720"
            cy="450"
            r="390"
            fill="none"
            stroke="#FDFCFB"
            strokeWidth="0.5"
            strokeOpacity="0.45"
          />
        </g>
        <line
          x1="0"
          y1={chapterIndex === 2 ? '260' : '580'}
          x2="1440"
          y2={chapterIndex === 2 ? '260' : '580'}
          stroke="#FDFCFB"
          strokeWidth="0.5"
          strokeOpacity="0.22"
        />
      </svg>

      {/* Full-Viewport 3D Golden Wheel Scene */}
      <div className="fixed inset-0 z-10 pointer-events-auto">
        <ExperimentalWheelStage
          chapterIndex={chapterIndex}
          accentHex={palette.accent}
          pose={chapter.documentaryPose}
          particleDensity={85}
          particleSpread={6.5}
          onTurnStart={onTurnStart}
          onTurnComplete={onTurnComplete}
          onWheelClick={onNext}
          className="w-full h-full"
        />
      </div>

      {/* Subtle Orbital Bearing Metadata Line */}
      <div className="relative z-20 w-full px-6 sm:px-12 pt-16 sm:pt-14 flex items-center justify-between text-[10px] font-sans tracking-[0.26em] uppercase text-[#9CA3AF]/75 pointer-events-none">
        <span>{chapter.marginNote}</span>
        <span style={{ color: palette.accent }}>{chapter.bearing}</span>
      </div>

      {/* Scene Editorial Layer — shifts position smoothly every chapter */}
      <main
        ref={storyRef}
        className={`relative z-20 flex-1 w-full max-w-[1380px] mx-auto px-6 sm:px-12 pt-[44vh] md:pt-10 pb-8 flex flex-col justify-end ${layoutClass} pointer-events-none`}
      >
        <div
          className={`pointer-events-auto w-full drop-shadow-[0_4px_28px_rgba(0,0,0,0.9)] ${
            chapterIndex === 5
              ? 'max-w-2xl mx-auto'
              : chapterIndex === 3
                ? 'max-w-5xl'
                : 'max-w-xl'
          }`}
        >
          <div className={chapterIndex === 3 ? 'md:max-w-xl md:ml-auto md:text-right' : ''}>
            <p
              className="doc-fade font-sans text-[10px] tracking-[0.3em] uppercase mb-3 transition-colors duration-700"
              style={{ color: palette.accent }}
            >
              Sequence {chapter.number} / {chapter.subline}
            </p>

            <h1 className="doc-fade font-serif text-3xl sm:text-5xl md:text-[3.35rem] leading-[1.06] tracking-tight text-[#FDFCFB] mb-4">
              {chapter.headline}
            </h1>

            <p
              className={`doc-fade font-sans text-sm sm:text-[15px] text-[#D1D5DB]/95 leading-[1.72] max-w-lg ${
                chapterIndex === 3 ? 'md:ml-auto' : ''
              }`}
            >
              {chapter.body}
            </p>
          </div>

          {/* Chapter 02: Orbital technology trajectory tags (unboxed hairline ledger) */}
          {chapterIndex === 2 && (
            <div className="doc-fade mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-sans tracking-[0.16em] uppercase text-[#FDFCFB]/75">
              <span>TypeScript</span>
              <span>React</span>
              <span>Firebase</span>
              <span>WebGL / Three.js</span>
              <span>Unreal Engine</span>
            </div>
          )}

          {/* Chapter 03: Borderless Atmospheric Filmstrip */}
          {chapterIndex === 3 && chapter.plates.length > 0 && (
            <div className="doc-fade mt-6 grid grid-cols-2 sm:grid-cols-5 gap-4 sm:gap-5 pt-5 border-t border-white/10">
              {chapter.plates.map((plate) => (
                <div key={plate.label} className="group">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-black/40 mb-2">
                    <img
                      src={plate.src}
                      alt={plate.label}
                      loading="lazy"
                      className="w-full h-full object-contain opacity-85 group-hover:opacity-100 transition-opacity duration-500"
                    />
                  </div>
                  <p className="font-serif text-sm text-[#FDFCFB] leading-tight">
                    {plate.label}
                  </p>
                  <p
                    className="font-sans text-[10px] tracking-[0.16em] uppercase mt-0.5"
                    style={{ color: palette.muted }}
                  >
                    {plate.status}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Minimal Documentary Scrubber Footer */}
      <footer
        className="relative z-20 w-full px-6 sm:px-12 pb-7 pt-5 flex flex-wrap items-center justify-between gap-4"
        style={{ background: `linear-gradient(to top, ${palette.bg}e6 0%, transparent 100%)` }}
      >
        <div className="flex items-center gap-4">
          {wheelPreviewChapters.map((chap, idx) => {
            const active = idx === chapterIndex;
            return (
              <button
                key={chap.number}
                type="button"
                onClick={() => onSelectChapter(idx)}
                aria-label={`Sequence ${chap.number}`}
                className="font-sans text-[11px] tracking-[0.2em] transition-colors py-1"
                style={{ color: active ? palette.accent : 'rgba(156,163,175,0.5)' }}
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
              ← Prev Scene
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="font-sans text-xs tracking-[0.24em] uppercase pb-0.5 border-b transition-colors"
            style={{ color: palette.accent, borderColor: palette.muted }}
          >
            {chapterIndex < wheelPreviewChapters.length - 1
              ? 'Advance Scene →'
              : 'Replay Sequence →'}
          </button>
        </div>
      </footer>
    </div>
  );
};
