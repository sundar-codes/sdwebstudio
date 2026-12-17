import React, { useState } from 'react';
import { projects, Project } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';

export const SelectedWork: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <section id="work" className="py-20 sm:py-28 px-4 sm:px-8 border-t border-white/[0.05] relative">
      {/* Subtle Ambient Glow */}
      <div
        className="absolute top-1/3 left-1/4 w-[380px] h-[380px] bg-[#9986B3]/[0.03] rounded-full blur-[130px] pointer-events-none"
        aria-hidden="true"
      />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10 sm:mb-14">
          <div>
            <p className="font-sans text-[10px] tracking-[0.28em] uppercase text-[#C2A878] mb-2 font-medium">
              Selected Work
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl text-[#FDFCFB]">
              Selected <span className="text-[#9986B3] italic font-normal">projects.</span>
            </h2>
          </div>

          <p className="font-sans text-xs sm:text-sm text-[#9CA3AF] max-w-md leading-relaxed">
            Live client storefronts, retail billing systems, active builds in development, and archived experiments — each shown with verified visuals and accurate status.
          </p>
        </div>

        {/* Responsive Card Grid (2 columns on mobile, 3 columns on desktop; strictly sequential 01 -> 05) */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6 items-stretch">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={(proj) => setSelectedProject(proj)}
            />
          ))}
        </div>
      </div>

      {/* Case Study / Screenshot Gallery Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
