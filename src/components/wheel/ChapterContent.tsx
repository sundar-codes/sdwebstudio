import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowUpRight, ArrowLeft } from 'lucide-react';
import { WheelChapter, wheelSkillGroups, creatorLinks } from '../../data/wheelChapters';
import { projects } from '../../data/projects';

interface ChapterContentProps {
  chapter: WheelChapter;
  replayToken: number;
}

export const ChapterContent: React.FC<ChapterContentProps> = ({ chapter, replayToken }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { palette } = chapter;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !containerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.chapter-reveal',
        { opacity: 0, y: 16 },
        {
          opacity: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [chapter.id, replayToken]);

  return (
    <article ref={containerRef} className="w-full max-w-[720px] mx-auto text-center">
      {/* Chapter Eyebrow — plain typography, zero pill enclosure */}
      <div className="chapter-reveal flex items-center justify-center gap-3 mb-3 sm:mb-4">
        <span className="w-5 h-[1px] bg-white/20" aria-hidden="true" />
        <span
          className="font-sans text-[11px] tracking-[0.26em] uppercase font-medium transition-colors duration-700"
          style={{ color: palette.accentHex }}
        >
          Chapter {chapter.number} — {chapter.label}
        </span>
        <span className="w-5 h-[1px] bg-white/20" aria-hidden="true" />
      </div>

      {/* Editorial Display Serif Headline */}
      <h2 className="chapter-reveal font-serif text-[1.7rem] sm:text-4xl md:text-[2.85rem] text-[#FDFCFB] leading-[1.1] tracking-tight mb-5 sm:mb-7">
        {chapter.headline}
      </h2>

      {/* Open Documentary Narrative Prose */}
      <div className="chapter-reveal space-y-3.5 sm:space-y-5 text-[14.5px] sm:text-base text-[#D1D5DB]/90 font-sans leading-[1.7] sm:leading-[1.78] max-w-[650px] mx-auto text-left sm:text-center">
        {chapter.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      {/* Editorial Pull-Quote (Chapters 01 and 05) */}
      {chapter.highlightQuote && (
        <blockquote className="chapter-reveal mt-8 sm:mt-10 pt-6 border-t border-white/[0.08] max-w-[600px] mx-auto">
          <p
            className="font-serif text-lg sm:text-xl md:text-[1.35rem] italic leading-relaxed transition-colors duration-700"
            style={{ color: palette.accentHex }}
          >
            {chapter.highlightQuote}
          </p>
        </blockquote>
      )}

      {/* CHAPTER 02: UNBOXED EDITORIAL STACK DISTINCTION */}
      {chapter.showSkills && (
        <div className="chapter-reveal mt-9 pt-8 border-t border-white/[0.08] text-left grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 max-w-[680px] mx-auto">
          {wheelSkillGroups.map((group) => (
            <div key={group.category}>
              <h3
                className="font-sans text-[11px] uppercase tracking-[0.22em] font-medium mb-4"
                style={{ color: palette.accentHex }}
              >
                {group.category}
              </h3>
              <ul className="space-y-2.5 border-l border-white/[0.09] pl-4">
                {group.items.map((skill) => (
                  <li
                    key={skill.name}
                    className="font-sans text-sm text-[#FDFCFB]/85 leading-snug"
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* CHAPTER 03: FIVE ACTUAL PROJECTS IN BORDERLESS EDITORIAL INDEX */}
      {chapter.showProjects && (
        <div className="chapter-reveal mt-9 pt-6 border-t border-white/[0.08] text-left max-w-[680px] mx-auto">
          <ul className="divide-y divide-white/[0.07]">
            {projects.map((proj) => {
              const primaryLink = proj.links[0];
              const thumb = proj.images[0];
              return (
                <li
                  key={proj.id}
                  className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-5"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {thumb && (
                      <div className="w-16 h-11 shrink-0 bg-[#050506] overflow-hidden flex items-center justify-center">
                        <img
                          src={thumb.src}
                          alt={thumb.alt}
                          loading="lazy"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    )}

                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-sans text-[11px] text-[#9CA3AF]/60">
                          {proj.number}
                        </span>
                        <h3 className="font-serif text-lg sm:text-xl text-[#FDFCFB] leading-snug">
                          {proj.name}
                        </h3>
                      </div>
                      <p className="font-sans text-xs text-[#9CA3AF] mt-0.5 leading-relaxed">
                        {proj.category} ·{' '}
                        <span style={{ color: palette.accentHex }}>{proj.status}</span>
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 pl-[78px] sm:pl-0">
                    {primaryLink ? (
                      <a
                        href={primaryLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-sans text-[11px] tracking-[0.18em] uppercase text-[#FDFCFB]/85 hover:text-[#DFCA9E] transition-colors border-b border-white/15 hover:border-[#DFCA9E] pb-0.5"
                      >
                        <span>{primaryLink.label}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="font-sans text-[11px] tracking-[0.14em] uppercase text-[#9CA3AF]/60">
                        No playable build
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* CHAPTER 05: UNDERSTATED EDITORIAL DESTINATIONS */}
      {chapter.isFinalChapter && (
        <div className="chapter-reveal mt-9 pt-8 border-t border-white/[0.08] flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-sans tracking-[0.16em] uppercase">
          <a
            href={creatorLinks.email}
            className="inline-flex items-center gap-1.5 text-[#FDFCFB] hover:text-[#DFC17B] transition-colors border-b border-white/15 hover:border-[#DFC17B] pb-0.5"
          >
            <span>Email</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <a
            href={creatorLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#FDFCFB] hover:text-[#DFC17B] transition-colors border-b border-white/15 hover:border-[#DFC17B] pb-0.5"
          >
            <span>GitHub</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <a
            href={creatorLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#FDFCFB] hover:text-[#DFC17B] transition-colors border-b border-white/15 hover:border-[#DFC17B] pb-0.5"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <a
            href={creatorLinks.resumePath}
            download="Sundaresan-S-Resume.pdf"
            className="inline-flex items-center gap-1.5 text-[#FDFCFB]/80 hover:text-[#DFC17B] transition-colors border-b border-white/15 hover:border-[#DFC17B] pb-0.5"
          >
            <span>Resume PDF</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[#9CA3AF] hover:text-[#FDFCFB] transition-colors pb-0.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>SD Web Studio</span>
          </Link>
        </div>
      )}
    </article>
  );
};
