import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { Project } from '../data/projects';

interface ProjectVisualProps {
  project: Project;
}

export const ProjectVisual: React.FC<ProjectVisualProps> = ({ project }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const heroImage = project.images[0];

  if (!heroImage || imgFailed) {
    return (
      <div className="relative w-full h-full bg-[#07070A] flex flex-col items-center justify-center p-4 text-center">
        <ImageOff className="w-5 h-5 text-[#9CA3AF]/50 mb-2" />
        <p className="font-serif text-sm text-[#FDFCFB]/80">{project.name}</p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#07070A] flex items-center justify-center p-1.5 sm:p-2.5 overflow-hidden">
      <img
        src={heroImage.src}
        alt={heroImage.alt}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="w-full h-full object-contain rounded-md sm:rounded-lg transition-transform duration-500 ease-out group-hover:scale-[1.015]"
      />
    </div>
  );
};
