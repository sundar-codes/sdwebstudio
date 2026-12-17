import React from 'react';
import { ExternalLink, Eye, CheckCircle2, Clock, Archive } from 'lucide-react';
import { Project } from '../data/projects';
import { ProjectVisual } from './ProjectVisual';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
}

const statusConfig: Record<
  Project['statusTone'],
  { pill: string; icon: React.ComponentType<{ className?: string }> }
> = {
  live: {
    pill: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/35',
    icon: CheckCircle2,
  },
  'in-progress': {
    pill: 'bg-[#1a150b]/85 text-[#DFCA9E] border-[#C2A878]/40',
    icon: Clock,
  },
  archived: {
    pill: 'bg-slate-900/90 text-slate-300 border-slate-500/35',
    icon: Archive,
  },
};

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, onSelect }) => {
  const isWide = project.featuredLayout === 'wide';
  const badgeStyle = statusConfig[project.statusTone];
  const StatusIcon = badgeStyle.icon;

  return (
    <article
      className={`group relative flex flex-col bg-[#0A0A0C] border border-white/[0.08] hover:border-white/20 rounded-xl sm:rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-black/60 min-w-0 ${
        isWide ? 'col-span-2 lg:col-span-2 lg:grid lg:grid-cols-12' : 'col-span-1'
      }`}
    >
      {/* Interactive Visual Preview (opens full project details & screenshot gallery) */}
      <button
        type="button"
        onClick={() => onSelect(project)}
        aria-label={`Inspect screenshots and details for ${project.name}`}
        className={`relative block text-left aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C2A878]/60 ${
          isWide ? 'lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[300px] lg:border-b-0 lg:border-r' : ''
        }`}
      >
        <ProjectVisual project={project} />

        {/* Project Number & Status Pill */}
        <div className="absolute top-2 left-2 right-2 sm:top-3 sm:left-3 sm:right-3 flex items-center justify-between gap-1.5 pointer-events-none">
          <span
            className={`inline-flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8.5px] sm:text-[10px] font-sans tracking-wider uppercase font-medium backdrop-blur-md border min-w-0 ${badgeStyle.pill}`}
          >
            <StatusIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
            {project.status === 'Archived Prototype' ? (
              <>
                <span className="sm:hidden">Archived</span>
                <span className="hidden sm:inline">{project.status}</span>
              </>
            ) : (
              <span>{project.status}</span>
            )}
          </span>

          <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-black/75 border border-white/10 font-sans text-[9px] sm:text-[10px] tracking-wider text-[#9CA3AF] shrink-0">
            {project.number}
          </span>
        </div>

        {/* Multi-screenshot indicator (when project has multiple captures like Mourning Estate / Raakky) */}
        {project.images.length > 1 && (
          <div className="hidden sm:flex absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/75 border border-white/10 text-[9px] font-sans tracking-wider uppercase text-[#DFCA9E] pointer-events-none">
            {project.images.length} Screens
          </div>
        )}
      </button>

      {/* Card Content Body */}
      <div
        className={`p-3 sm:p-5 lg:p-6 flex flex-col flex-1 justify-between min-w-0 ${
          isWide ? 'p-4 sm:p-6 lg:col-span-6 lg:p-7' : ''
        }`}
      >
        <div className="min-w-0">
          <span className="block font-sans text-[9px] sm:text-[10px] uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#9986B3] font-medium mb-1 sm:mb-2 leading-tight">
            {project.category}
          </span>

          <h3
            className={`font-serif text-[#FDFCFB] font-medium mb-1.5 sm:mb-2.5 leading-snug ${
              isWide ? 'text-xl sm:text-2xl' : 'text-[15px] sm:text-xl'
            }`}
          >
            {project.name}
          </h3>

          <p
            className={`font-sans text-[#9CA3AF] leading-relaxed mb-3 sm:mb-4 ${
              isWide
                ? 'text-xs sm:text-[13px]'
                : 'text-[11px] sm:text-[13px] line-clamp-3 sm:line-clamp-none'
            }`}
          >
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
          <div className="flex flex-wrap gap-1 sm:gap-1.5 mb-3 sm:mb-4">
            {project.technologies.map((tech, idx) => (
              <span
                key={tech}
                className={`px-1.5 sm:px-2.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-sans text-[#9CA3AF] bg-[#050506] border border-white/[0.07] ${
                  !isWide && idx >= 3 ? 'hidden sm:inline-block' : ''
                }`}
              >
                {tech}
              </span>
            ))}
          </div>

          {project.statusNote && (
            <p className="font-sans text-[10px] sm:text-[11px] text-[#9CA3AF]/75 italic mb-2.5 sm:mb-3 line-clamp-2 sm:line-clamp-none">
              {project.statusNote}
            </p>
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-2.5 sm:pt-3.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-1.5 sm:gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[9px] sm:text-[11px] font-sans tracking-wider uppercase font-medium transition-all duration-200 ${
                  link.variant === 'primary'
                    ? 'bg-[#FDFCFB] text-[#050506] hover:bg-[#9986B3]'
                    : 'border border-white/15 bg-white/[0.02] text-[#FDFCFB] hover:border-[#C2A878] hover:text-[#C2A878]'
                }`}
              >
                <span>{link.label}</span>
                <ExternalLink className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />
              </a>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[9px] sm:text-[11px] font-sans tracking-wider uppercase text-[#C2A878] hover:text-[#FDFCFB] hover:bg-white/[0.04] transition-colors ml-auto"
          >
            <Eye className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>Details</span>
          </button>
        </div>
      </div>
    </article>
  );
};
