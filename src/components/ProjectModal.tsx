import React, { useEffect, useState } from 'react';
import { X, ExternalLink, CheckCircle2, Layers, Info } from 'lucide-react';
import { Project } from '../data/projects';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setActiveImageIdx(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const currentImage = project.images[activeImageIdx];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#0A0A0C] border border-white/10 shadow-2xl p-5 sm:p-8 text-[#FDFCFB]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/[0.07]">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="font-mono text-xs text-[#9CA3AF]/60">PROJECT {project.number}</span>
              <span className="text-white/20">•</span>
              <span className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#9986B3] font-medium">
                {project.category}
              </span>
            </div>
            <h3 id="project-modal-title" className="font-serif text-2xl sm:text-3xl text-[#FDFCFB]">
              {project.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center text-[#9CA3AF] hover:text-white hover:border-white/30 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Uncropped Screenshot Gallery (when screenshots exist) */}
        {project.images.length > 0 && (
          <div className="mt-6">
            <div className="w-full aspect-[16/10] max-h-[380px] rounded-2xl bg-[#050506] border border-white/[0.08] overflow-hidden flex items-center justify-center p-3">
              <img
                src={currentImage.src}
                alt={currentImage.alt}
                className="w-full h-full object-contain rounded-lg"
              />
            </div>

            {currentImage.caption && (
              <p className="mt-2 text-center font-sans text-[11px] text-[#9CA3AF]">
                {currentImage.caption}
              </p>
            )}

            {project.images.length > 1 && (
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {project.images.map((img, idx) => (
                  <button
                    key={img.src}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-sans transition-all border ${
                      activeImageIdx === idx
                        ? 'bg-[#C2A878] text-[#050506] border-[#C2A878] font-semibold'
                        : 'bg-white/[0.03] text-[#9CA3AF] border-white/10 hover:text-white'
                    }`}
                  >
                    {img.caption || `View ${idx + 1}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Status & Scope Disclosure */}
        <div className="mt-6 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="block font-sans text-[10px] uppercase tracking-[0.2em] text-[#9CA3AF]/70 mb-1">
              Project Status
            </span>
            <p className="font-sans text-xs sm:text-sm font-medium text-[#FDFCFB]">
              {project.status}
            </p>
            {project.statusNote && (
              <p className="font-sans text-xs text-[#9CA3AF] mt-1 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#C2A878] shrink-0 mt-0.5" />
                <span>{project.statusNote}</span>
              </p>
            )}
          </div>
        </div>

        {/* Overview & Verified Details */}
        <div className="mt-6 space-y-5">
          <div>
            <h4 className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#C2A878] mb-2 font-semibold">
              Overview
            </h4>
            <p className="font-sans text-sm text-[#9CA3AF] leading-relaxed">
              {project.description}
            </p>
          </div>

          <div>
            <h4 className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#C2A878] mb-3 font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Implementation & Capabilities</span>
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {project.details.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-2 text-xs text-white/85 font-sans bg-white/[0.02] border border-white/[0.05] rounded-xl px-3.5 py-2.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#9986B3] shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="font-sans text-[11px] uppercase tracking-[0.2em] text-[#9CA3AF] mb-2.5 font-medium">
              Technology Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-full text-xs font-sans bg-[#050506] border border-white/10 text-[#FDFCFB]/85"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Links */}
        {project.links.length > 0 && (
          <div className="mt-7 pt-5 border-t border-white/[0.07] flex flex-wrap gap-3">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-sans text-xs tracking-[0.15em] uppercase font-semibold transition-all duration-300 ${
                  link.variant === 'primary'
                    ? 'bg-[#FDFCFB] text-[#050506] hover:bg-[#9986B3]'
                    : 'border border-white/15 bg-white/[0.03] text-[#FDFCFB] hover:border-[#C2A878] hover:text-[#C2A878]'
                }`}
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
