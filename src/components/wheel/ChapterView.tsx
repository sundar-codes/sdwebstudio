import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';
import { WheelChapter, WHEEL_PALETTE } from '../../data/wheelChapters';
import type { WheelTransitionPhase } from './WheelStageR3F';

interface ChapterViewProps {
  chapter: WheelChapter;
  phase: WheelTransitionPhase;
  prefersReducedMotion: boolean;
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  phase,
  prefersReducedMotion,
}) => {
  // Desktop positioning per chapter to stay cleanly outside the resting Wheel's negative space
  const zoneLayoutClass = (() => {
    switch (chapter.textZone) {
      case 'bottom-left':
        return 'md:items-start md:justify-end md:pb-6';
      case 'center-right':
        return 'md:items-end md:justify-center';
      case 'mid-left':
        return 'md:items-start md:justify-center';
      case 'upper-right-wide':
        return 'md:items-stretch md:justify-end md:pb-4';
      case 'bottom-right':
        return 'md:items-end md:justify-end md:pb-6';
      case 'lower-center':
        return 'md:items-center md:justify-end md:pb-4 md:text-center';
    }
  })();

  const isActivating = phase === 'activating' && !prefersReducedMotion;
  const contentWidthClass =
    chapter.textZone === 'upper-right-wide'
      ? 'w-full'
      : chapter.textZone === 'lower-center'
        ? 'w-full max-w-[600px]'
        : 'w-full max-w-[540px]';

  return (
    <section
      aria-labelledby="wheel-chapter-headline"
      className={`relative z-20 flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pt-[232px] sm:pt-[248px] md:pt-20 pb-4 flex flex-col justify-start ${zoneLayoutClass}`}
    >
      <div
        className={`${contentWidthClass} transition-all ${
          prefersReducedMotion ? 'duration-0' : 'duration-500 ease-out'
        } ${
          isActivating ? 'opacity-10 translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        {/* Dedicated upper-right alignment for Chapter 03 eyebrow, headline & prose so bottom row spans cleanly */}
        <div
          className={
            chapter.textZone === 'upper-right-wide'
              ? 'md:max-w-[520px] md:ml-auto'
              : ''
          }
        >
          <div
            className={`flex items-center gap-3 mb-3 ${
              chapter.textZone === 'lower-center' ? 'md:justify-center' : ''
            }`}
          >
            <span
              className="font-sans text-xs tracking-[0.22em] uppercase font-medium"
              style={{ color: WHEEL_PALETTE.antiqueBrass }}
            >
              {chapter.sceneTitle}
            </span>
          </div>

          <h1
            id="wheel-chapter-headline"
            className="font-serif text-[1.75rem] sm:text-4xl lg:text-[3rem] leading-[1.1] tracking-tight mb-4 sm:mb-5"
            style={{ color: WHEEL_PALETTE.warmIvory }}
          >
            {chapter.headline}
          </h1>

          <div
            className={`space-y-3.5 text-[15px] sm:text-[17px] leading-[1.72] font-sans ${
              chapter.textZone === 'lower-center' ? 'mx-auto' : ''
            }`}
            style={{ color: WHEEL_PALETTE.warmIvory }}
          >
            {chapter.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>

        {/* Chapter 02: Unboxed Craft & Technical Study Distinction */}
        {chapter.craftGroups && (
          <div className="mt-6 pt-5 border-t border-[#F2EFE8]/15 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
            {chapter.craftGroups.map((group) => (
              <div key={group.label}>
                <h2
                  className="font-sans text-[11px] uppercase tracking-[0.2em] font-medium mb-2.5"
                  style={{ color: WHEEL_PALETTE.antiqueBrass }}
                >
                  {group.label}
                </h2>
                <ul className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-sm font-sans leading-relaxed">
                  {group.items.map((item) => (
                    <li key={item} style={{ color: WHEEL_PALETTE.secondaryText }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Chapter 03: Quiet Borderless Artifact Filmstrip Below Upper Text */}
        {chapter.artifacts && (
          <div className="mt-6 sm:mt-8 pt-5 border-t border-[#F2EFE8]/15 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-5">
            {chapter.artifacts.map((artifact) => (
              <div key={artifact.title} className="group min-w-0">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#090C10] mb-2">
                  <img
                    src={artifact.src}
                    alt={`${artifact.title} (${artifact.status})`}
                    loading="lazy"
                    className="w-full h-full object-contain opacity-90 group-hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-1.5">
                  <p
                    className="font-serif text-sm sm:text-[15px] leading-snug truncate"
                    style={{ color: WHEEL_PALETTE.warmIvory }}
                  >
                    {artifact.title}
                  </p>
                  {artifact.url && (
                    <a
                      href={artifact.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${artifact.title}`}
                      className="shrink-0 hover:underline focus-visible:outline-2"
                      style={{ color: WHEEL_PALETTE.antiqueBrass }}
                    >
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
                <p
                  className="font-sans text-[11px] tracking-[0.14em] uppercase mt-0.5"
                  style={{ color: WHEEL_PALETTE.secondaryText }}
                >
                  {artifact.status}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Chapter 05: Unboxed Continuation & Contact Links */}
        {chapter.actionLinks && (
          <nav
            aria-label="Destination links"
            className="mt-6 pt-5 border-t border-[#F2EFE8]/15 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-sans tracking-[0.18em] uppercase"
          >
            {chapter.actionLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.warmIvory }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" style={{ color: WHEEL_PALETTE.antiqueBrass }} />
                </a>
              ) : link.href.startsWith('mailto:') ? (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-flex items-center gap-1 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.warmIvory }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" style={{ color: WHEEL_PALETTE.antiqueBrass }} />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className="inline-flex items-center gap-1.5 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.secondaryText }}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </Link>
              )
            )}
          </nav>
        )}
      </div>
    </section>
  );
};
