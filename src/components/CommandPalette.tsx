import { useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Lock, Play, Search, Volume2, VolumeX, X } from 'lucide-react';
import type { GameEntry } from '../data/games';
import { nexusAudio } from '../utils/audio';
import type { PageRoute } from './Navbar';

interface CommandItem {
  id: string;
  group: 'Games' | 'Pages' | 'Actions';
  label: string;
  subtitle: string;
  keywords: string;
  action: () => void;
  icon: 'play' | 'nav' | 'admin' | 'sound';
}

interface CommandPaletteProps {
  open: boolean;
  games: GameEntry[];
  muted: boolean;
  onClose: () => void;
  onSelectGame: (game: GameEntry) => void;
  onPlayGame: (game: GameEntry) => void;
  onNavigatePage: (page: PageRoute) => void;
  onOpenAdmin: () => void;
  onToggleMute: () => void;
}

export function CommandPalette({
  open,
  games,
  muted,
  onClose,
  onSelectGame,
  onPlayGame,
  onNavigatePage,
  onOpenAdmin,
  onToggleMute,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allItems = useMemo<CommandItem[]>(() => {
    const gameItems: CommandItem[] = games.map((g) => {
      const isPlayable = g.status === 'live' && Boolean(g.gameUrl.trim());
      return {
        id: `game-${g.id}`,
        group: 'Games',
        label: g.title,
        subtitle: `${g.genre} · ${isPlayable ? 'Live' : 'Coming Soon'}`,
        keywords: `${g.title} ${g.genre} ${g.tags.join(' ')} ${g.description}`.toLowerCase(),
        icon: 'play',
        action: () => (isPlayable ? onPlayGame(g) : onSelectGame(g)),
      };
    });

    const pageItems: CommandItem[] = [
      { id: 'pg-home', label: 'Home', page: 'home' as PageRoute, subtitle: 'Layered hero and full-screen game showcase' },
      { id: 'pg-games', label: 'Games', page: 'games' as PageRoute, subtitle: 'Search and filter curated arcade library' },
      { id: 'pg-about', label: 'About', page: 'about' as PageRoute, subtitle: 'Tamanna Prakash and technical stack' },
      { id: 'pg-updates', label: 'Updates', page: 'updates' as PageRoute, subtitle: 'Development log and release notes' },
      { id: 'pg-faq', label: 'FAQ', page: 'faq' as PageRoute, subtitle: 'Browser, iPad, and handcam guidance' },
    ].map((item) => ({
      id: item.id,
      group: 'Pages',
      label: item.label,
      subtitle: item.subtitle,
      keywords: `${item.label} ${item.subtitle}`.toLowerCase(),
      icon: 'nav',
      action: () => onNavigatePage(item.page),
    }));

    const actionItems: CommandItem[] = [
      {
        id: 'act-admin',
        group: 'Actions',
        label: 'Open Games Manager',
        subtitle: 'Edit live URLs, hero character, preview slides, JSON',
        keywords: 'admin panel passcode settings edit json lock hero character',
        icon: 'admin',
        action: onOpenAdmin,
      },
      {
        id: 'act-sound',
        group: 'Actions',
        label: muted ? 'Unmute Sound Effects' : 'Mute Sound Effects',
        subtitle: 'Toggle synthesized Web Audio cues',
        keywords: 'sound audio mute unmute sfx volume',
        icon: 'sound',
        action: onToggleMute,
      },
    ];

    return [...gameItems, ...pageItems, ...actionItems];
  }, [games, muted, onNavigatePage, onOpenAdmin, onPlayGame, onSelectGame, onToggleMute]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems;
    return allItems.filter(
      (item) => item.label.toLowerCase().includes(q) || item.keywords.includes(q)
    );
  }, [allItems, query]);

  const safeActive = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;

  if (!open) return null;

  const execute = (item: CommandItem) => {
    nexusAudio.playClick();
    onClose();
    item.action();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length));
    } else if (e.key === 'Enter' && filtered[safeActive]) {
      e.preventDefault();
      execute(filtered[safeActive]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const renderIcon = (icon: CommandItem['icon']) => {
    if (icon === 'play') return <Play className="h-3.5 w-3.5 text-[#E6D5B8]" />;
    if (icon === 'admin') return <Lock className="h-3.5 w-3.5 text-[#C9B38C]" />;
    if (icon === 'sound')
      return muted ? (
        <Volume2 className="h-3.5 w-3.5 text-[#C9B38C]" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-[#9C978E]" />
      );
    return <Compass className="h-3.5 w-3.5 text-[#9C978E]" />;
  };

  const groups: CommandItem['group'][] = ['Games', 'Pages', 'Actions'];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      className="fixed inset-0 z-[80] flex items-start justify-center bg-[#0A0A0D]/86 px-4 pt-[12vh] backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="glass-obsidian animate-modal-enter w-full max-w-xl overflow-hidden rounded-sm"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-[#C9B38C]/18 bg-[#0A0A0D]/70 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#C9B38C]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Search games, pages, or actions..."
            aria-label="Quick search input"
            className="min-h-[36px] flex-1 bg-transparent text-sm font-light text-[#F5F2EB] placeholder:text-[#9C978E]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick search"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/20 text-[#9C978E] hover:border-[#C9B38C] hover:text-[#F5F2EB]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[58vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm font-light text-[#9C978E]">
              No matching results for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            groups.map((group) => {
              const itemsInGroup = filtered.filter((item) => item.group === group);
              if (itemsInGroup.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="font-mono px-3 py-1.5 text-[10px] font-medium tracking-[0.22em] text-[#9C978E]/75 uppercase">
                    {group}
                  </div>
                  {itemsInGroup.map((item) => {
                    const flatIndex = filtered.indexOf(item);
                    const isActive = flatIndex === safeActive;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                        onClick={() => execute(item)}
                        className={`flex min-h-[48px] w-full cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 text-left transition-colors ${
                          isActive
                            ? 'border-[#C9B38C]/45 bg-[#C9B38C]/10 text-[#F5F2EB]'
                            : 'border-transparent text-[#9C978E] hover:text-[#F5F2EB]'
                        }`}
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C9B38C]/22 bg-[#0A0A0D]/70">
                          {renderIcon(item.icon)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#F5F2EB]">
                            {item.label}
                          </span>
                          <span className="font-mono block truncate text-[10px] tracking-wide text-[#9C978E]">
                            {item.subtitle}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        <div className="font-mono flex items-center justify-between border-t border-[#C9B38C]/14 bg-[#0A0A0D]/70 px-4 py-2 text-[10px] tracking-wider text-[#9C978E]">
          <span>↑ ↓ navigate · Enter open</span>
          <span>Ctrl+K / Esc</span>
        </div>
      </div>
    </div>
  );
}
