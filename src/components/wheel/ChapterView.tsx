import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';
import { WheelChapter, WHEEL_PALETTE } from '../../data/wheelChapters';

interface ChapterViewProps {
  chapter: WheelChapter;
  isCurrent: boolean;
  prefersReducedMotion: boolean;
}

export const ChapterView: React.FC<ChapterViewProps> = ({
  chapter,
  isCurrent,
  prefersReducedMotion,
}) => {
  const zoneLayoutClass = (() => {
    switch (chapter.textZone) {
      case 'bottom-left':
        return 'md:items-start md:justify-end md:pb-24';
      case 'center-right':
        return 'md:items-end md:justify-center md:pb-20';
      case 'upper-left-lead':
        return 'md:items-start md:justify-center md:pb-20';
      case 'lower-center':
        return 'md:items-center md:justify-end md:pb-24 md:text-center';
    }
  })();

  const contentWidthClass =
    chapter.textZone === 'upper-left-lead'
      ? 'w-full max-w-[680px]'
      : chapter.textZone === 'lower-center'
        ? 'w-full max-w-[650px]'
        : 'w-full max-w-[600px]';

  const segmentColor = (tone?: 'ivory' | 'brass' | 'slate-light') => {
    if (tone === 'brass') return WHEEL_PALETTE.antiqueBrass;
    if (tone === 'slate-light') return WHEEL_PALETTE.secondaryText;
    return WHEEL_PALETTE.warmIvory;
  };

  const HeadingTag = chapter.index === 0 ? 'h1' : 'h2';

  return (
    <div
      className={`relative z-20 flex-1 w-full max-w-[1320px] mx-auto px-5 sm:px-8 md:px-12 pt-[198px] sm:pt-[220px] md:pt-16 pb-20 flex flex-col justify-start ${zoneLayoutClass}`}
    >
      <div
        className={`relative ${contentWidthClass} transition-all ${
          prefersReducedMotion ? 'duration-0' : 'duration-500 ease-out'
        } ${isCurrent ? 'opacity-100 translate-y-0' : 'opacity-15 translate-y-2'}`}
      >
        {/* Scene 01 Restrained Editorial Numeral Centerpiece */}
        {chapter.centerpieceNumeral && (
          <div
            data-testid="scene-centerpiece-35"
            aria-hidden="true"
            className="font-display font-bold leading-[0.82] tracking-[-0.06em] select-none pointer-events-none text-[5.5rem] sm:text-[8.5rem] lg:text-[10rem] mb-[-1.1rem] sm:mb-[-1.75rem] text-[#C5A46B]/18"
          >
            {chapter.centerpieceNumeral}
          </div>
        )}

        {/* Scene Identifier */}
        <div
          className={`flex items-baseline gap-3 mb-2.5 sm:mb-3.5 ${
            chapter.textZone === 'lower-center' ? 'md:justify-center' : ''
          }`}
        >
          <span
            className="font-ibm-mono text-sm font-medium tracking-tight"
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

        {/* Display Headline (Space Grotesk) */}
        <HeadingTag
          id={`wheel-scene-headline-${chapter.number}`}
          className="font-display font-bold leading-[0.98] tracking-[-0.03em] mb-3.5 sm:mb-5 text-[1.95rem] sm:text-[3.1rem] lg:text-[3.65rem]"
        >
          {chapter.headlineSegments.map((seg, i) => (
            <React.Fragment key={`${chapter.number}-seg-${i}`}>
              {seg.breakBefore && <br />}
              <span
                className={`${
                  seg.oversized
                    ? 'text-[2.15rem] sm:text-[3.45rem] lg:text-[4.15rem]'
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
        </HeadingTag>

        {/* Scene 04 Central Statement */}
        {chapter.centralPhrase && (
          <p
            className={`font-display font-semibold tracking-[0.08em] text-[15px] sm:text-lg mb-3.5 ${
              chapter.textZone === 'lower-center' ? 'md:mx-auto' : ''
            }`}
            style={{ color: WHEEL_PALETTE.antiqueBrass }}
          >
            {chapter.centralPhrase}
          </p>
        )}

        {/* Primary Story Copy (Satoshi — Full High-Contrast Warm Ivory) */}
        <div
          className={`font-satoshi text-[15px] sm:text-[17px] leading-[1.56] sm:leading-[1.62] font-normal max-w-[56ch] ${
            chapter.paragraphs.length > 3 ? 'space-y-2' : 'space-y-3'
          } ${chapter.textZone === 'lower-center' ? 'mx-auto' : ''}`}
          style={{ color: WHEEL_PALETTE.warmIvory }}
        >
          {chapter.paragraphs.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>

        {/* Closing Quote & Personal Reflections */}
        {(chapter.closingQuote || chapter.personalLines) && (
          <div
            className={`mt-4 pt-3.5 border-t border-[#F4F1EA]/12 space-y-1.5 font-satoshi ${
              chapter.textZone === 'lower-center' ? 'max-w-[54ch] mx-auto' : 'max-w-[54ch]'
            }`}
          >
            {chapter.closingQuote && (
              <p
                className="text-[14.5px] sm:text-[16.5px] leading-[1.5] italic"
                style={{ color: WHEEL_PALETTE.antiqueBrass }}
              >
                &ldquo;{chapter.closingQuote}&rdquo;
              </p>
            )}
            {chapter.personalLines && (
              <div className="pt-0.5 space-y-0.5 text-[13.5px] sm:text-[14.5px] leading-[1.5]">
                {chapter.personalLines.map((line) => (
                  <p key={line} style={{ color: WHEEL_PALETTE.secondaryText }}>
                    {line}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Scene 03: Typographic Stack Groups (No Rounded Pills) */}
        {chapter.craftGroups && (
          <div
            data-testid="wheel-tech-groups"
            className="mt-5 pt-4 border-t border-[#F4F1EA]/14 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6"
          >
            {chapter.craftGroups.map((group) => (
              <div
                key={group.label}
                className="sm:border-l sm:border-[#F4F1EA]/10 sm:first:border-l-0 sm:pl-5 sm:first:pl-0"
              >
                <h3
                  className="font-ibm-mono text-[11px] uppercase tracking-[0.16em] font-medium mb-1.5 sm:mb-2"
                  style={{ color: WHEEL_PALETTE.antiqueBrass }}
                >
                  {group.label}
                </h3>
                {/* Compact inline typographic ledger with subtle separators on mobile; stacked rows on desktop */}
                <ul className="flex flex-wrap items-center gap-x-2.5 gap-y-1 sm:block sm:space-y-0.5 font-satoshi text-[14px] sm:text-[14.5px] leading-[1.5]">
                  {group.items.map((item, idx) => (
                    <li
                      key={item}
                      className="inline-flex items-center sm:block"
                      style={{ color: WHEEL_PALETTE.warmIvory }}
                    >
                      <span>{item}</span>
                      {idx < group.items.length - 1 && (
                        <span
                          className="ml-2.5 sm:hidden text-[#C5A46B]/45 select-none"
                          aria-hidden="true"
                        >
                          /
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Scene 04: Final Statement */}
        {chapter.finalStatement && (
          <div className="mt-4 pt-3.5 border-t border-[#C5A46B]/25">
            <p
              className="font-display font-bold tracking-[0.04em] text-base sm:text-xl leading-snug"
              style={{ color: WHEEL_PALETTE.warmIvory }}
            >
              {chapter.finalStatement.map((line, i) => (
                <React.Fragment key={line}>
                  {i > 0 && <br />}
                  <span style={{ color: i > 0 ? WHEEL_PALETTE.antiqueBrass : WHEEL_PALETTE.warmIvory }}>
                    {line}
                  </span>
                </React.Fragment>
              ))}
            </p>
          </div>
        )}

        {/* Scene 04: Destination Links */}
        {chapter.actionLinks && (
          <nav
            aria-label="Destination links"
            className={`mt-4 pt-3.5 border-t border-[#F4F1EA]/12 flex flex-wrap items-center gap-x-6 gap-y-1.5 font-satoshi text-sm tracking-[0.04em] ${
              chapter.textZone === 'lower-center' ? 'justify-center' : 'justify-start'
            }`}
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
    </div>
  );
};
