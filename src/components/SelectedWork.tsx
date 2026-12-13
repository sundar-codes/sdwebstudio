import React, { useState } from 'react';
import { projects, Project } from '../data/projects';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';

export const SelectedWork: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Order for clean 3-column desktop architecture:
  // Row 1: Project 01 (2-col flagship) + Project 05 (Studio card)
  // Row 2: Project 02 + Project 03 + Project 04
  const orderedProjects = [
    projects[0], // 01 Raakky Chicken (wide)
    projects[4], // 05 SD Web Studio
    projects[1], // 02 SD POS / Murugan Stores
    projects[2], // 03 Beegram
    projects[3], // 04 Mourning Estate / Aftermath
  ];

  return (
    <section id="work" className="py-20 sm:py-28 px-5 sm:px-8 border-t border-white/[0.05] relative">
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
              Projects &amp; <span className="text-[#9986B3] italic font-normal">experiments.</span>
            </h2>
          </div>

          <p className="font-sans text-xs sm:text-sm text-[#9CA3AF] max-w-md leading-relaxed">
            Deployed client applications, retail systems, progressive web concepts, and interactive prototypes — presented with accurate scope and status.
          </p>
        </div>

        {/* Responsive Card Grid (1 col narrow mobile, 2 col tablet/large mobile, 3 col desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {orderedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={(proj) => setSelectedProject(proj)}
            />
          ))}
        </div>
      </div>

      {/* Case Study / Details Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};
