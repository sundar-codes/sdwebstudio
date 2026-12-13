import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';

export const StoryBridge: React.FC = () => {
  return (
    <section
      aria-label="Personal story introduction"
      className="py-12 sm:py-16 px-5 sm:px-8 border-t border-white/[0.05] relative"
    >
      <div className="max-w-5xl mx-auto">
        <div className="relative overflow-hidden rounded-3xl bg-[#0A0A0C] border border-[#C2A878]/25 p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Restrained warm gold corner aura */}
          <div
            className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#C2A878]/[0.08] blur-[70px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-xl">
            <div className="inline-flex items-center gap-2 text-[10px] font-sans tracking-[0.26em] uppercase text-[#C2A878] mb-2.5">
              <Compass className="w-3.5 h-3.5" />
              <span>The Mind Behind SD Web Studio</span>
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl text-[#FDFCFB] leading-snug mb-2">
              Want to know the mind behind the work?
            </h2>

            <p className="font-sans text-xs sm:text-sm text-[#9CA3AF] leading-relaxed">
              Explore <span className="text-[#FDFCFB]">The Wheel</span> — a six-chapter interactive 3D experience tracing the setbacks, adaptation, and thinking behind every build.
            </p>
          </div>

          <div className="relative z-10 shrink-0 w-full md:w-auto">
            <Link
              to="/the-wheel"
              className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full bg-[#C2A878] text-[#050506] hover:bg-[#DFCA9E] font-sans text-xs tracking-[0.16em] uppercase font-semibold transition-all duration-300 group shadow-lg shadow-[#C2A878]/10"
            >
              <span>Beyond the builds</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
