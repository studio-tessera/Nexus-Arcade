import { useEffect, useState } from 'react';
import { Lock, Menu, Volume2, VolumeX, X } from 'lucide-react';
import { nexusAudio } from '../utils/audio';

export type PageRoute = 'home' | 'games' | 'about' | 'updates' | 'faq';

interface NavbarProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenAdmin: () => void;
  adminUnlocked: boolean;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'games', label: 'Games' },
  { id: 'about', label: 'About' },
  { id: 'updates', label: 'Updates' },
  { id: 'faq', label: 'FAQ' },
];

export function Navbar({
  currentPage,
  onNavigate,
  muted,
  onToggleMute,
  onOpenAdmin,
  adminUnlocked,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const top = window.scrollY;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.max(0, (top / total) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [currentPage]);

  const handleNav = (page: PageRoute) => {
    nexusAudio.playClick();
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="glass-nav fixed top-0 right-0 left-0 z-40 w-full">
      {/* Hairline champagne-gold to emerald scroll progress bar */}
      <div aria-hidden="true" className="pointer-events-none fixed top-0 right-0 left-0 z-50 h-[1.5px]">
        <div
          className="h-full origin-left bg-gradient-to-r from-[#8C7248] via-[#C9B38C] to-[#7E57A6]"
          style={{ transform: `scaleX(${scrollPct / 100})` }}
        />
      </div>

      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          aria-label="NEXUS ARCADE home"
          className="font-display shrink-0 cursor-pointer text-sm font-semibold tracking-[0.22em] whitespace-nowrap text-[#F5F2EB] transition-all duration-200 hover:scale-105 hover:text-[#E6D5B8] sm:text-base"
        >
          NEXUS <span className="text-[#C9B38C]">ARCADE</span>
        </button>

        {/* Zone 2: Full-width Evenly Spaced Bold Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden flex-1 items-center justify-evenly px-6 md:flex lg:px-12"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => nexusAudio.playHover()}
                onClick={() => handleNav(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`font-mono group relative shrink-0 cursor-pointer py-1.5 text-[11.5px] font-bold tracking-[0.2em] whitespace-nowrap uppercase transition-all duration-200 hover:-translate-y-0.5 ${
                  active ? 'text-[#E6D5B8]' : 'text-[#C8C3B8] hover:text-[#F5F2EB]'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7E57A6] to-transparent"
                    style={{ boxShadow: '0 0 12px rgba(126, 87, 166, 0.85)' }}
                  />
                ) : (
                  <span className="absolute right-0 bottom-0 left-0 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#A584C8] to-transparent transition-transform duration-300 group-hover:scale-x-100" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Subtle Utility Actions (Sound Mute + Admin Lock) */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Sound off' : 'Sound on'}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              muted
                ? 'border-[#C9B38C]/20 text-[#9C978E] hover:border-[#7E57A6]/70 hover:text-[#A584C8]'
                : 'border-[#C9B38C]/55 bg-[#3A2749]/25 text-[#A584C8]'
            }`}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              onOpenAdmin();
            }}
            aria-label="Open Admin Panel"
            title="Admin Panel"
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              adminUnlocked
                ? 'border-[#7E57A6]/75 bg-[#3A2749]/30 text-[#A584C8]'
                : 'border-[#C9B38C]/20 text-[#9C978E] hover:border-[#7E57A6]/70 hover:text-[#F5F2EB]'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              nexusAudio.playClick();
              setMobileOpen((p) => !p);
            }}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/25 text-[#F5F2EB] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#7E57A6]/25 bg-[#0A0A0D]/95 px-5 py-4 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`font-mono flex min-h-[44px] w-full cursor-pointer items-center justify-between border-b border-[#C9B38C]/10 px-2 text-left text-xs tracking-[0.2em] uppercase last:border-b-0 ${
                    active ? 'text-[#A584C8]' : 'text-[#9C978E] hover:text-[#F5F2EB]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && <span className="h-1 w-4 rounded-full bg-[#7E57A6] shadow-[0_0_8px_rgba(126,87,166,0.85)]" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
