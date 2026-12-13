import React from 'react';
import { ExternalLink, Eye, CheckCircle2, Clock, Code2, Gamepad2, Globe } from 'lucide-react';
import { Project } from '../data/projects';
import { ProjectVisual } from './ProjectVisual';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const statusConfig: Record<
  Project['statusTone'],
  { pill: string; dot: string; icon: React.ComponentType<{ className?: string }> }
> = {
  live: {
    pill: 'bg-emerald-950/75 text-emerald-300 border-emerald-500/30',
    dot: 'bg-emerald-400',
    icon: CheckCircle2,
  },
  prototype: {
    pill: 'bg-amber-950/75 text-[#C2A878] border-[#C2A878]/35',
    dot: 'bg-[#C2A878]',
    icon: Clock,
  },
  development: {
    pill: 'bg-[#171224]/85 text-[#B4A2CC] border-[#9986B3]/35',
    dot: 'bg-[#9986B3]',
    icon: Code2,
  },
  experimental: {
    pill: 'bg-slate-900/85 text-slate-300 border-slate-500/35',
    dot: 'bg-slate-400',
    icon: Gamepad2,
  },
  studio: {
    pill: 'bg-[#19150c]/85 text-[#DFCA9E] border-[#C2A878]/35',
    dot: 'bg-[#C2A878]',
    icon: Globe,
  },
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const isWide = project.featuredLayout === 'wide';
  const badgeStyle = statusConfig[project.statusTone];
  const StatusIcon = badgeStyle.icon;

  return (
    <article
      className={`group relative flex flex-col bg-[#0A0A0C] border border-white/[0.08] hover:border-white/20 rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-black/60 ${
        isWide ? 'sm:col-span-2 lg:col-span-2 lg:grid lg:grid-cols-12' : ''
      }`}
    >
      {/* Visual Preview Container (uncropped aspect-[16/10]) */}
      <div
        className={`relative aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] ${
          isWide ? 'lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[300px] lg:border-b-0 lg:border-r' : ''
        }`}
      >
        <ProjectVisual project={project} />

        {/* Project Number & Status Pill */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-sans tracking-wider uppercase font-medium backdrop-blur-md border min-w-0 ${badgeStyle.pill}`}
          >
            <StatusIcon className="w-3 h-3 shrink-0" />
            <span className="truncate">{project.status}</span>
          </span>

          <span className="px-2 py-0.5 rounded-full bg-black/75 border border-white/10 font-mono text-[10px] text-[#9CA3AF] shrink-0">
            {project.number}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div
        className={`p-5 sm:p-6 flex flex-col flex-1 justify-between ${
          isWide ? 'lg:col-span-6 lg:p-7' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#9986B3] font-medium">
              {project.category}
            </span>
          </div>

          <h3 className="font-serif text-xl sm:text-2xl text-[#FDFCFB] font-medium mb-2.5 leading-snug">
            {project.name}
          </h3>

          <p className="font-sans text-xs sm:text-[13px] text-[#9CA3AF] leading-relaxed mb-4">
            {project.description}
          </p>

          {/* Compact key highlights on wide flagship card */}
          {isWide && (
            <ul className="hidden sm:grid grid-cols-2 gap-x-4 gap-y-1.5 mb-4 text-[11px] text-white/75 font-sans">
              {project.details.slice(0, 4).map((item) => (
                <li key={item} className="flex items-center gap-1.5 truncate">
                  <span className="w-1 h-1 rounded-full bg-[#C2A878] shrink-0" />
                  <span className="truncate">{item.replace(/\.$/, '')}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Tech Stack Chips */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-0.5 rounded-md text-[10px] font-sans text-[#9CA3AF] bg-[#050506] border border-white/[0.07]"
              >
                {tech}
              </span>
            ))}
          </div>

          {project.statusNote && (
            <p className="font-sans text-[11px] text-[#9CA3AF]/70 italic mb-3">
              {project.statusNote}
            </p>
          )}
        </div>

        {/* Footer Controls */}
        <div className="pt-3.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-sans tracking-wider uppercase font-medium transition-all duration-200 ${
                  link.variant === 'primary'
                    ? 'bg-[#FDFCFB] text-[#050506] hover:bg-[#9986B3]'
                    : 'border border-white/15 bg-white/[0.02] text-[#FDFCFB] hover:border-[#C2A878] hover:text-[#C2A878]'
                }`}
              >
                <span>{link.label}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-sans tracking-wider uppercase text-[#C2A878] hover:text-[#FDFCFB] hover:bg-white/[0.04] transition-colors ml-auto"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Details</span>
          </button>
        </div>
      </div>
    </article>
  );
};
