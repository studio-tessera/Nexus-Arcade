import { useCallback, useEffect, useState } from 'react';
import { nexusAudio } from '../utils/audio';

interface IntroSequenceProps {
  onComplete: () => void;
}

export function IntroSequence({ onComplete }: IntroSequenceProps) {
  const [exiting, setExiting] = useState(false);

  const finish = useCallback(() => {
    setExiting(true);
    window.setTimeout(() => onComplete(), 420);
  }, [onComplete]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const quick = window.setTimeout(() => onComplete(), 160);
      return () => window.clearTimeout(quick);
    }

    const tExit = window.setTimeout(() => finish(), 1900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.clearTimeout(tExit);
      window.removeEventListener('keydown', onKey);
    };
  }, [finish, onComplete]);

  return (
    <div
      role="dialog"
      aria-label="NEXUS ARCADE opening"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0A0A0D] transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div aria-hidden="true" className="ambient-gold-halo pointer-events-none absolute inset-0" />
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#C9B38C] to-transparent" />
        <h1 className="font-display hero-gold-text mt-6 text-3xl font-bold tracking-[0.26em] uppercase sm:text-5xl">
          NEXUS ARCADE
        </h1>
        <p className="font-mono mt-3 text-[10px] tracking-[0.34em] text-[#9C978E] uppercase">
          Enter the Next Dimension
        </p>
        <div className="mt-6 h-[1px] w-16 bg-gradient-to-r from-transparent via-[#8C7248] to-transparent" />
      </div>

      <button
        type="button"
        onClick={() => {
          nexusAudio.playClick();
          finish();
        }}
        className="font-mono absolute top-6 right-6 cursor-pointer border-b border-[#C9B38C]/35 pb-0.5 text-[10px] tracking-[0.24em] text-[#9C978E] uppercase transition-colors hover:border-[#E6D5B8] hover:text-[#F5F2EB]"
      >
        Skip
      </button>
    </div>
  );
}
