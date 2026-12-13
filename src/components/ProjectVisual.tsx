import React, { useState } from 'react';
import { Gamepad2, Flashlight, Cpu } from 'lucide-react';
import { Project } from '../data/projects';

interface ProjectVisualProps {
  project: Project;
  compact?: boolean;
}

export const ProjectVisual: React.FC<ProjectVisualProps> = ({ project, compact = false }) => {
  const [imgFailed, setImgFailed] = useState(false);

  // 1. Experimental game prototype visual when Unreal gameplay screenshots are not yet supplied
  if (project.images.length === 0 || imgFailed) {
    return (
      <div className="relative w-full h-full bg-[#07070A] flex flex-col justify-between p-5 sm:p-6 overflow-hidden select-none">
        {/* Atmospheric corridor / flashlight cone illumination */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 85% at 75% 30%, rgba(194, 168, 120, 0.14) 0%, rgba(153, 134, 179, 0.06) 45%, rgba(5, 5, 6, 0.96) 85%)',
          }}
          aria-hidden="true"
        />

        {/* Subtle architectural blueprint lines */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #9CA3AF 1px, transparent 1px), linear-gradient(to bottom, #9CA3AF 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center justify-between text-[10px] font-mono tracking-[0.2em] uppercase text-[#9CA3AF]/70">
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-[#C2A878]" />
            <span>UE5 / C++ Prototype</span>
          </span>
          <span className="text-[#9CA3AF]/50">Dev Build</span>
        </div>

        <div className="relative z-10 my-auto flex flex-col items-center text-center py-4">
          <div className="w-12 h-12 rounded-2xl border border-[#C2A878]/30 bg-[#C2A878]/10 flex items-center justify-center mb-3 text-[#C2A878]">
            {compact ? <Gamepad2 className="w-5 h-5" /> : <Flashlight className="w-5 h-5" />}
          </div>
          <p className="font-serif text-lg sm:text-xl text-[#FDFCFB] tracking-wide">
            {project.name}
          </p>
          <p className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CA3AF]/70 mt-1.5">
            {project.pendingAssetNote || 'Prototype visual — captures pending'}
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-[10px] font-mono text-[#9CA3AF]/60">
          <span>SYS: MOVEMENT · STAMINA · FLASHLIGHT</span>
          <span>AUDIO: ACTIVE</span>
        </div>
      </div>
    );
  }

  // 2. Portrait mobile app screenshots (e.g. Beegram) displayed uncropped in clean mobile frames
  const hasPortraitGallery = project.images[0]?.orientation === 'portrait';
  if (hasPortraitGallery) {
    const primary = project.images[0];
    const secondary = project.images[1];

    return (
      <div className="relative w-full h-full bg-[#08080C] flex items-center justify-center gap-3 sm:gap-4 p-3 sm:p-4 overflow-hidden">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#9986B3]/[0.08] via-transparent to-[#C2A878]/[0.06] pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative z-10 h-full max-h-full aspect-[9/16] rounded-xl overflow-hidden border border-white/15 bg-[#050506] shadow-xl">
          <img
            src={primary.src}
            alt={primary.alt}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain bg-[#050506] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </div>
        {secondary && (
          <div className="relative z-10 h-[88%] max-h-full aspect-[9/16] rounded-xl overflow-hidden border border-white/10 bg-[#050506] shadow-lg hidden sm:block">
            <img
              src={secondary.src}
              alt={secondary.alt}
              loading="lazy"
              className="w-full h-full object-contain bg-[#050506] transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          </div>
        )}
      </div>
    );
  }

  // 3. Landscape web/desktop screenshots displayed uncropped with object-contain
  const heroImage = project.images[0];
  return (
    <div className="relative w-full h-full bg-[#07070A] flex items-center justify-center p-2 sm:p-2.5 overflow-hidden">
      <img
        src={heroImage.src}
        alt={heroImage.alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain rounded-lg transition-transform duration-500 ease-out group-hover:scale-[1.015]"
      />
    </div>
  );
};
