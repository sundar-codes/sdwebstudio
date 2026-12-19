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
  const zoneLayoutClass = (() => {
    switch (chapter.textZone) {
      case 'bottom-left':
        return 'md:items-start md:justify-end md:pb-6';
      case 'center-right':
        return 'md:items-end md:justify-center';
      case 'upper-left-lead':
        return 'md:items-start md:justify-center';
      case 'project-showcase':
        return 'md:items-stretch md:justify-start md:pt-24 md:pb-6';
      case 'bottom-right':
        return 'md:items-end md:justify-end md:pb-6';
      case 'lower-center':
        return 'md:items-center md:justify-end md:pb-4 md:text-center';
    }
  })();

  const isActivating = phase === 'activating' && !prefersReducedMotion;
  const contentWidthClass =
    chapter.textZone === 'project-showcase'
      ? 'w-full'
      : chapter.textZone === 'lower-center'
        ? 'w-full max-w-[660px]'
        : 'w-full max-w-[600px]';

  const segmentColor = (tone?: 'ivory' | 'brass' | 'slate-light') => {
    if (tone === 'brass') return WHEEL_PALETTE.antiqueBrass;
    if (tone === 'slate-light') return WHEEL_PALETTE.secondaryText;
    return WHEEL_PALETTE.warmIvory;
  };

  return (
    <section
      aria-labelledby="wheel-chapter-headline"
      className={`relative z-20 flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pt-[216px] sm:pt-[236px] md:pt-20 pb-4 flex flex-col justify-start ${zoneLayoutClass}`}
    >
      <div
        className={`${contentWidthClass} transition-all ${
          prefersReducedMotion ? 'duration-0' : 'duration-500 ease-out'
        } ${
          isActivating ? 'opacity-10 translate-y-2' : 'opacity-100 translate-y-0'
        }`}
      >
        {/* Chapter Header Identifier: Distinct numeric marker + IBM Plex Mono label */}
        <div
          className={`flex items-baseline gap-3 mb-3.5 sm:mb-4 ${
            chapter.textZone === 'lower-center' ? 'md:justify-center' : ''
          }`}
        >
          <span
            className="font-ibm-mono text-sm sm:text-base font-medium tracking-tight"
            style={{ color: WHEEL_PALETTE.antiqueBrass }}
          >
            {chapter.number}
          </span>
          <span className="w-4 h-[1px] bg-[#C5A46B]/45 self-center" aria-hidden="true" />
          <span
            className="font-ibm-mono text-[11px] sm:text-xs tracking-[0.16em] uppercase font-normal"
            style={{ color: WHEEL_PALETTE.secondaryText }}
          >
            {chapter.kicker}
          </span>
        </div>

        {/* Varied Editorial Headline & Primary Story Block */}
        <div
          className={
            chapter.textZone === 'project-showcase' ? 'max-w-[620px]' : ''
          }
        >
          <h1
            id="wheel-chapter-headline"
            className="font-display font-medium leading-[0.98] tracking-[-0.025em] mb-5 sm:mb-6 text-[2.5rem] sm:text-[3.75rem] lg:text-[4.5rem]"
          >
            {chapter.headlineSegments.map((seg, i) => (
              <React.Fragment key={`${chapter.number}-seg-${i}`}>
                {seg.breakBefore && <br />}
                <span
                  className={`${
                    seg.oversized
                      ? 'text-[2.85rem] sm:text-[4.35rem] lg:text-[5.25rem]'
                      : ''
                  } ${seg.italic ? 'italic' : ''} ${
                    seg.breakBefore && seg.indentClass
                      ? `inline-block ${seg.indentClass}`
                      : ''
                  }`}
                  style={{ color: segmentColor(seg.tone) }}
                >
                  {seg.text}
                </span>
              </React.Fragment>
            ))}
          </h1>

          <div
            className={`space-y-4 font-satoshi text-[16px] sm:text-[18px] leading-[1.68] font-normal max-w-[58ch] ${
              chapter.textZone === 'lower-center' ? 'mx-auto' : ''
            }`}
            style={{ color: WHEEL_PALETTE.warmIvory }}
          >
            {chapter.paragraphs.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
        </div>

        {/* Chapter 02: Craft & Engineering Stack (IBM Plex Mono labels + Satoshi readability) */}
        {chapter.craftGroups && (
          <div className="mt-7 pt-5 border-t border-[#F4F1EA]/15 grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-10 max-w-[620px]">
            {chapter.craftGroups.map((group) => (
              <div key={group.label}>
                <h2
                  className="font-ibm-mono text-[11px] uppercase tracking-[0.16em] font-medium mb-2.5"
                  style={{ color: WHEEL_PALETTE.antiqueBrass }}
                >
                  {group.label}
                </h2>
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-satoshi text-[15px] leading-relaxed">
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

        {/* Chapter 03: Five Portfolio Builds — Revealed Cleanly Only After Wheel Transition Completes */}
        {chapter.projectsShowcase && (
          <div
            data-testid="wheel-projects-showcase"
            className={`mt-8 sm:mt-10 pt-6 border-t border-[#F4F1EA]/15 transition-all ${
              prefersReducedMotion ? 'duration-0' : 'duration-500 ease-out delay-75'
            } ${
              isActivating
                ? 'opacity-0 translate-y-4 pointer-events-none'
                : 'opacity-100 translate-y-0'
            }`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
              {chapter.projectsShowcase.map((proj) => (
                <article
                  key={proj.id}
                  className="group flex flex-col justify-between bg-[#0B1016]/95 border border-[#F4F1EA]/10 hover:border-[#C5A46B]/45 transition-colors duration-300"
                >
                  <div>
                    <div className="aspect-[16/10] w-full bg-[#080B10] overflow-hidden border-b border-[#F4F1EA]/10 p-2 flex items-center justify-center">
                      <img
                        src={proj.image}
                        alt={proj.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                      />
                    </div>

                    <div className="p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span
                          className="font-ibm-mono text-[11px] tracking-[0.12em] uppercase"
                          style={{
                            color:
                              proj.status === 'Live'
                                ? WHEEL_PALETTE.antiqueBrass
                                : WHEEL_PALETTE.secondaryText,
                          }}
                        >
                          {proj.status}
                        </span>
                        <span
                          className="font-ibm-mono text-[11px]"
                          style={{ color: WHEEL_PALETTE.secondaryText }}
                        >
                          {proj.number}
                        </span>
                      </div>

                      <h2
                        className="font-display text-xl sm:text-2xl font-medium leading-tight tracking-tight mb-2"
                        style={{ color: WHEEL_PALETTE.warmIvory }}
                      >
                        {proj.title}
                      </h2>

                      <p
                        className="font-satoshi text-[15px] leading-[1.6]"
                        style={{ color: WHEEL_PALETTE.secondaryText }}
                      >
                        {proj.description}
                      </p>
                    </div>
                  </div>

                  {proj.url && (
                    <div className="px-4 sm:px-5 pb-4 pt-2 border-t border-[#F4F1EA]/10 flex items-center justify-end">
                      <a
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[36px] font-ibm-mono text-[11px] tracking-[0.12em] uppercase hover:underline transition-colors"
                        style={{ color: WHEEL_PALETTE.antiqueBrass }}
                      >
                        <span>{proj.linkLabel || 'Visit Site'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Chapter 05: Destinations */}
        {chapter.actionLinks && (
          <nav
            aria-label="Destination links"
            className="mt-7 pt-6 border-t border-[#F4F1EA]/15 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 font-satoshi text-sm tracking-[0.06em]"
          >
            {chapter.actionLinks.map((link) =>
              link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.warmIvory }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4" style={{ color: WHEEL_PALETTE.antiqueBrass }} />
                </a>
              ) : link.href.startsWith('mailto:') ? (
                <a
                  key={link.label}
                  href={link.href}
                  className="inline-flex items-center gap-1.5 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.warmIvory }}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4" style={{ color: WHEEL_PALETTE.antiqueBrass }} />
                </a>
              ) : (
                <Link
                  key={link.label}
                  to={link.href}
                  className="inline-flex items-center gap-1.5 min-h-[44px] border-b border-transparent hover:border-[#C5A46B] transition-colors"
                  style={{ color: WHEEL_PALETTE.secondaryText }}
                >
                  <ArrowLeft className="w-4 h-4" />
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
