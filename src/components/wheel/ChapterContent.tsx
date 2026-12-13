import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  Github,
  Linkedin,
  Mail,
  FileDown,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import {
  WheelChapter,
  wheelSkillGroups,
  creatorLinks,
} from '../../data/wheelChapters';
import { projects } from '../../data/projects';

interface ChapterContentProps {
  chapter: WheelChapter;
  replayToken: number;
}

export const ChapterContent: React.FC<ChapterContentProps> = ({ chapter, replayToken }) => {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !panelRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      );
    }, panelRef);

    return () => ctx.revert();
  }, [chapter.id, replayToken]);

  const { palette } = chapter;

  return (
    <div ref={panelRef} className="flex flex-col justify-center">
      {/* Chapter Eyebrow */}
      <div className="flex items-center gap-3 mb-4">
        <span
          className="px-3 py-1 rounded-full font-mono text-[11px] tracking-[0.22em] uppercase border"
          style={{
            color: palette.accentHex,
            borderColor: palette.borderHex,
            backgroundColor: 'rgba(255,255,255,0.03)',
          }}
        >
          Chapter {chapter.number}
        </span>
        <span className="font-sans text-xs tracking-[0.22em] uppercase text-[#9CA3AF]">
          {chapter.label}
        </span>
      </div>

      {/* Editorial Headline */}
      <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl text-[#FDFCFB] leading-[1.15] tracking-tight mb-5">
        {chapter.headline}
      </h2>

      {/* Narrative Paragraphs */}
      <div className="space-y-3.5 text-sm sm:text-[15px] text-[#D1D5DB]/90 font-sans leading-relaxed max-w-2xl">
        {chapter.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      {/* Central Highlight Statement (Chapters 01 and 05) */}
      {chapter.highlightQuote && (
        <blockquote
          className="mt-6 p-4 sm:p-5 rounded-2xl border-l-2 bg-white/[0.025]"
          style={{ borderLeftColor: palette.accentHex }}
        >
          <p
            className="font-serif text-base sm:text-lg italic leading-snug"
            style={{ color: palette.accentHex }}
          >
            “{chapter.highlightQuote}”
          </p>
        </blockquote>
      )}

      {chapter.editableNote && (
        <p className="mt-3 font-mono text-[10px] tracking-wider uppercase text-[#9CA3AF]/50">
          {chapter.editableNote}
        </p>
      )}

      {/* CHAPTER 02: REFINED SKILLS MATRIX */}
      {chapter.showSkills && (
        <div className="mt-7 pt-6 border-t border-white/[0.08]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#9CA3AF] font-semibold">
              Verified Technical Stack
            </h3>
            <div className="flex items-center gap-3 text-[10px] font-sans text-[#9CA3AF]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Production / Deployed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                Learning / Experimental
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {wheelSkillGroups.map((group) => (
              <div
                key={group.category}
                className="rounded-2xl p-4 border border-white/[0.08] bg-black/30"
              >
                <h4
                  className="font-sans text-[10px] uppercase tracking-[0.2em] font-semibold mb-3"
                  style={{ color: palette.accentHex }}
                >
                  {group.category}
                </h4>
                <ul className="space-y-2">
                  {group.items.map((skill) => (
                    <li
                      key={skill.name}
                      className="flex items-center justify-between gap-2 text-xs font-sans text-[#FDFCFB]/90"
                    >
                      <span>{skill.name}</span>
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                          skill.tier === 'production' ? 'bg-emerald-400' : 'bg-[#D4AF37]'
                        }`}
                        title={
                          skill.tier === 'production'
                            ? 'Production project experience'
                            : 'Experimental / ongoing learning'
                        }
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CHAPTER 03: ACTUAL FEATURED BUILDS */}
      {chapter.showProjects && (
        <div className="mt-7 pt-6 border-t border-white/[0.08]">
          <h3 className="font-sans text-[11px] uppercase tracking-[0.22em] text-[#9CA3AF] font-semibold mb-3.5">
            Selected Builds &amp; Prototypes
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {projects.map((proj) => {
              const primaryLink = proj.links[0];
              const thumb = proj.images[0];
              return (
                <div
                  key={proj.id}
                  className="rounded-2xl border border-white/[0.08] bg-black/35 p-3.5 flex items-center gap-3.5 hover:border-white/20 transition-colors"
                >
                  <div className="w-16 h-12 rounded-lg bg-[#050506] border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                    {thumb ? (
                      <img
                        src={thumb.src}
                        alt={thumb.alt}
                        loading="lazy"
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Cpu className="w-4 h-4 text-[#F59E0B]" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serif text-sm text-[#FDFCFB] truncate">{proj.name}</h4>
                      {primaryLink && (
                        <a
                          href={primaryLink.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${proj.name}`}
                          className="text-[#F59E0B] hover:text-white transition-colors shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                    <p className="font-sans text-[10px] text-[#9CA3AF] truncate mt-0.5">
                      {proj.category}
                    </p>
                    <p className="font-mono text-[9px] text-white/60 truncate mt-1 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5 text-[#F59E0B]" />
                      <span>{proj.status}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CHAPTER 05: VERIFIED LINKS, RESUME & STUDIO RETURN */}
      {chapter.isFinalChapter && (
        <div className="mt-7 pt-6 border-t border-white/[0.1] flex flex-wrap items-center gap-3">
          <a
            href={creatorLinks.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-[#EAB308] text-xs font-sans text-[#FDFCFB] transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>

          <a
            href={creatorLinks.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-[#EAB308] text-xs font-sans text-[#FDFCFB] transition-colors"
          >
            <Linkedin className="w-3.5 h-3.5" />
            <span>LinkedIn</span>
          </a>

          <a
            href={creatorLinks.email}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.05] border border-white/15 hover:border-[#EAB308] text-xs font-sans text-[#FDFCFB] transition-colors"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </a>

          <a
            href={creatorLinks.resumePath}
            download="Sundaresan-S-Resume.pdf"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#EAB308] text-[#050506] hover:bg-[#FACC15] text-xs font-sans font-semibold tracking-wider uppercase transition-colors"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Resume PDF</span>
          </a>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-white/15 hover:border-white/40 text-xs font-sans text-[#9CA3AF] hover:text-white transition-colors sm:ml-auto"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to SD Web Studio</span>
          </Link>
        </div>
      )}
    </div>
  );
};
