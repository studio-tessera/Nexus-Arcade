import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { AdminModal } from './components/AdminModal';
import { CommandPalette } from './components/CommandPalette';
import { ContinuePlayingStrip } from './components/ContinuePlayingStrip';
import { GameDetailModal } from './components/GameDetailModal';
import { GameGrid, type StatusFilter } from './components/GameGrid';
import { GamePlayerModal } from './components/GamePlayerModal';
import { HomeShowcase } from './components/HomeShowcase';
import { IntroSequence } from './components/IntroSequence';
import { Navbar, type PageRoute } from './components/Navbar';
import { AboutPage, FaqPage, SiteFooter, UpdatesPage } from './components/Pages';
import { ParticleCanvas } from './components/ParticleCanvas';
import { ToastContainer, type ToastItem, type ToastTone } from './components/ToastContainer';
import { gamesData, HERO_CONFIG, type GameEntry, type GenreCategory } from './data/games';
import { nexusAudio } from './utils/audio';
import {
  clearGamesOverride,
  clearHeroCharacterOverride,
  clearRecentlyPlayed,
  hasSeenIntro,
  loadFavorites,
  loadGamesOverride,
  loadHeroCharacterOverride,
  loadMutedPreference,
  loadNotifications,
  loadRecentlyPlayed,
  markIntroSeen,
  saveFavorites,
  saveGamesOverride,
  saveHeroCharacterOverride,
  saveMutedPreference,
  saveNotifications,
  saveRecentlyPlayed,
  type NotifyMap,
} from './utils/storage';

const VALID_PAGES: PageRoute[] = ['home', 'games', 'about', 'updates', 'faq'];

function parseRouteFromHash(): PageRoute {
  const clean = window.location.hash.replace(/^#/, '').toLowerCase();
  if (VALID_PAGES.includes(clean as PageRoute)) {
    return clean as PageRoute;
  }
  return 'home';
}

function hydrateGames(list: GameEntry[]): GameEntry[] {
  return list.map((g) => {
    const fallback = gamesData.find((base) => base.id === g.id);
    const previewImages: [string, string] = Array.isArray(g.previewImages)
      ? [
          g.previewImages[0] ?? g.coverImage ?? fallback?.previewImages[0] ?? '',
          g.previewImages[1] ?? fallback?.previewImages[1] ?? '',
        ]
      : [
          g.coverImage ?? fallback?.previewImages[0] ?? '',
          fallback?.previewImages[1] ?? '',
        ];
    return {
      ...g,
      accent: g.accent === 'bronze' || g.accent === 'gold' ? g.accent : (fallback?.accent ?? 'gold'),
      warmGrade: g.warmGrade ?? fallback?.warmGrade,
      previewImages,
    };
  });
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(() => parseRouteFromHash());
  const [showIntro, setShowIntro] = useState<boolean>(() => !hasSeenIntro());
  const [muted, setMuted] = useState<boolean>(() => {
    const initial = loadMutedPreference();
    nexusAudio.setMuted(initial);
    return initial;
  });
  // Wait on Hero until the player clicks somewhere or tries to scroll themselves
  const [autoScroll, setAutoScroll] = useState<boolean>(false);
  const [homeChapter, setHomeChapter] = useState<number>(0);

  const [games, setGames] = useState<GameEntry[]>(() => hydrateGames(loadGamesOverride() ?? gamesData));
  const [heroCharacterImage, setHeroCharacterImage] = useState<string>(
    () => loadHeroCharacterOverride() ?? HERO_CONFIG.heroCharacterImage
  );
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [recentlyPlayedIds, setRecentlyPlayedIds] = useState<string[]>(() => loadRecentlyPlayed());
  const [notifications, setNotifications] = useState<NotifyMap>(() => loadNotifications());
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Games Library Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState<GenreCategory>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Modals & Overlays
  const [detailGame, setDetailGame] = useState<GameEntry | null>(null);
  const [playingGame, setPlayingGame] = useState<GameEntry | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const hasAutoStartedRef = useRef<boolean>(false);

  const pushToast = useCallback((message: string, tone: ToastTone = 'gold') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigateTo = useCallback((page: PageRoute) => {
    setCurrentPage(page);
    if (window.location.hash !== `#${page}`) {
      window.history.pushState(null, '', `#${page}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Hash routing & game deep-links (#game=<id>)
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash;
      const gameMatch = hash.match(/^#game=(.+)$/);
      if (gameMatch) {
        const target = games.find((g) => g.id === decodeURIComponent(gameMatch[1]));
        if (target) {
          setCurrentPage('games');
          setDetailGame(target);
          setShowIntro(false);
        }
        return;
      }
      setCurrentPage(parseRouteFromHash());
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [games]);

  const recentlyPlayedGames = useMemo(() => {
    return recentlyPlayedIds
      .map((id) => games.find((g) => g.id === id))
      .filter((g): g is GameEntry => Boolean(g));
  }, [games, recentlyPlayedIds]);

  const handleIntroComplete = useCallback(() => {
    markIntroSeen();
    setShowIntro(false);
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      nexusAudio.setMuted(next);
      saveMutedPreference(next);
      if (!next) {
        nexusAudio.unlock();
        nexusAudio.playClick();
      }
      pushToast(next ? 'Sound effects muted.' : 'Sound effects enabled.', 'gold');
      return next;
    });
  }, [pushToast]);

  const handleToggleAutoScroll = useCallback(() => {
    hasAutoStartedRef.current = true;
    setAutoScroll((prev) => {
      const next = !prev;
      nexusAudio.playClick();
      pushToast(next ? 'Auto-scroll resumed.' : 'Auto-scroll paused.', 'gold');
      return next;
    });
  }, [pushToast]);

  const handleStartShowcase = useCallback(() => {
    hasAutoStartedRef.current = true;
    setHomeChapter(1);
    setAutoScroll(true);
  }, []);

  // Trigger auto-scroll on the player's first click/tap or scroll attempt on the homepage
  useEffect(() => {
    if (
      currentPage !== 'home' ||
      hasAutoStartedRef.current ||
      showIntro ||
      playingGame ||
      adminOpen ||
      detailGame ||
      commandOpen
    ) {
      return;
    }

    const triggerOnce = () => {
      if (hasAutoStartedRef.current) return;
      hasAutoStartedRef.current = true;
      setAutoScroll(true);
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.closest('[data-autoscroll-toggle]') ||
        target?.closest('[data-mute-toggle]') ||
        target?.closest('header')
      ) {
        return;
      }
      triggerOnce();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp' ||
        e.key === 'PageDown' ||
        e.key === 'PageUp' ||
        e.key === ' '
      ) {
        triggerOnce();
      }
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('wheel', triggerOnce, { passive: true });
    window.addEventListener('touchmove', triggerOnce, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('wheel', triggerOnce);
      window.removeEventListener('touchmove', triggerOnce);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentPage, showIntro, playingGame, adminOpen, detailGame, commandOpen]);

  const handleHomeChapterChange = useCallback((chapter: number) => {
    setHomeChapter(chapter);
  }, []);

  const handleToggleFavorite = useCallback(
    (id: string) => {
      const target = games.find((g) => g.id === id);
      setFavorites((prev) => {
        const removing = prev.includes(id);
        const next = removing ? prev.filter((item) => item !== id) : [...prev, id];
        saveFavorites(next);
        if (target) {
          pushToast(
            removing
              ? `Removed ${target.title} from saved.`
              : `Saved ${target.title}.`,
            removing ? 'gold' : 'success'
          );
        }
        return next;
      });
    },
    [games, pushToast]
  );

  const recordRecentlyPlayed = useCallback((gameId: string) => {
    setRecentlyPlayedIds((prev) => {
      const next = [gameId, ...prev.filter((id) => id !== gameId)].slice(0, 8);
      saveRecentlyPlayed(next);
      return next;
    });
  }, []);

  const handleClearRecentlyPlayed = useCallback(() => {
    clearRecentlyPlayed();
    setRecentlyPlayedIds([]);
    pushToast('Recently played cleared.', 'gold');
  }, [pushToast]);

  const handleNotify = useCallback(
    (gameId: string, email: string) => {
      const target = games.find((g) => g.id === gameId);
      setNotifications((prev) => {
        const next = { ...prev, [gameId]: email };
        saveNotifications(next);
        return next;
      });
      pushToast(target ? `Release reminder saved for ${target.title}.` : 'Reminder saved.', 'success');
    },
    [games, pushToast]
  );

  const handlePlayGame = useCallback(
    (game: GameEntry) => {
      const playable = game.status === 'live' && Boolean(game.gameUrl.trim());
      if (playable) {
        recordRecentlyPlayed(game.id);
        setDetailGame(null);
        setPlayingGame(game);
      } else {
        setDetailGame(game);
      }
    },
    [recordRecentlyPlayed]
  );

  const handleSaveGames = useCallback((nextGames: GameEntry[]) => {
    const hydrated = hydrateGames(nextGames);
    setGames(hydrated);
    saveGamesOverride(hydrated);
  }, []);

  const handleSaveHeroCharacter = useCallback((url: string) => {
    const next = url.trim() || HERO_CONFIG.heroCharacterImage;
    setHeroCharacterImage(next);
    saveHeroCharacterOverride(next);
  }, []);

  const handleResetDefaults = useCallback(() => {
    clearGamesOverride();
    clearHeroCharacterOverride();
    setGames(hydrateGames(gamesData));
    setHeroCharacterImage(HERO_CONFIG.heroCharacterImage);
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+K or '/' opens quick search, Escape closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isCmdK = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      const inInput =
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'SELECT';

      if (isCmdK) {
        e.preventDefault();
        setCommandOpen((p) => !p);
        return;
      }

      if (e.key === 'Escape') {
        if (commandOpen) setCommandOpen(false);
        else if (playingGame) setPlayingGame(null);
        else if (adminOpen) setAdminOpen(false);
        else if (detailGame) setDetailGame(null);
      } else if (
        e.key === '/' &&
        !inInput &&
        !commandOpen &&
        !adminOpen &&
        !detailGame &&
        !playingGame
      ) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, commandOpen, detailGame, playingGame]);

  useEffect(() => {
    document.body.style.overflow =
      detailGame || playingGame || adminOpen || showIntro || commandOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [adminOpen, commandOpen, detailGame, playingGame, showIntro]);

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#0A0A0D] text-[#F5F2EB]">
      <ParticleCanvas />

      {showIntro && <IntroSequence onComplete={handleIntroComplete} />}

      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        muted={muted}
        onToggleMute={handleToggleMute}
        onOpenAdmin={() => setAdminOpen(true)}
        adminUnlocked={adminUnlocked}
      />

      {/* Multi-Page Router */}
      <main key={currentPage} className="animate-page-enter relative z-10 flex-1">
        {currentPage === 'home' && (
          <HomeShowcase
            games={games}
            heroCharacterImage={heroCharacterImage}
            autoScroll={autoScroll}
            onStartShowcase={handleStartShowcase}
            onActiveChapterChange={handleHomeChapterChange}
            onExploreLibrary={() => navigateTo('games')}
            onPlayGame={handlePlayGame}
            onInspectGame={(g) => setDetailGame(g)}
          />
        )}

        {currentPage === 'games' && (
          <>
            <ContinuePlayingStrip
              games={recentlyPlayedGames}
              onPlayGame={handlePlayGame}
              onInspectGame={(g) => setDetailGame(g)}
              onClearHistory={handleClearRecentlyPlayed}
            />
            <GameGrid
              games={games}
              hasRecentlyPlayed={recentlyPlayedGames.length > 0}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              genreFilter={genreFilter}
              onGenreChange={setGenreFilter}
              statusFilter={statusFilter}
              onStatusChange={setStatusFilter}
              showFavoritesOnly={showFavoritesOnly}
              onToggleFavoritesOnly={() => setShowFavoritesOnly((p) => !p)}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
              onSelectGame={(g) => setDetailGame(g)}
              onPlayGame={handlePlayGame}
              searchInputRef={searchInputRef}
            />
          </>
        )}

        {currentPage === 'about' && <AboutPage onNavigate={navigateTo} />}
        {currentPage === 'updates' && <UpdatesPage />}
        {currentPage === 'faq' && <FaqPage />}
      </main>

      <SiteFooter onNavigate={navigateTo} />

      {/* Minimal Floating Auto-Scroll & Sound Toggle */}
      <div className="fixed right-4 bottom-4 z-30 flex items-center gap-2 sm:right-6 sm:bottom-6">
        {currentPage === 'home' && (
          <button
            type="button"
            data-autoscroll-toggle="true"
            onClick={handleToggleAutoScroll}
            aria-label={autoScroll ? 'Pause auto-scroll showcase' : 'Play auto-scroll showcase'}
            title={autoScroll ? 'Auto-scroll on' : 'Auto-scroll off'}
            className={`glass-obsidian font-mono flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-[10px] font-medium tracking-[0.18em] uppercase transition-all ${
              autoScroll
                ? 'border-[#7E57A6]/85 text-[#A584C8] shadow-[0_0_18px_rgba(126,87,166,0.42)] hover:border-[#C9B38C]/75'
                : 'border-[#C9B38C]/20 text-[#9C978E] hover:border-[#7E57A6]/75 hover:text-[#F5F2EB]'
            }`}
          >
            {autoScroll ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            <span>{autoScroll ? 'Pause' : 'Play'}</span>
          </button>
        )}

        <button
          type="button"
          data-mute-toggle="true"
          onClick={handleToggleMute}
          aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
          title={muted ? 'Sound off' : 'Sound on'}
          className={`glass-obsidian flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors ${
            muted
              ? 'border-[#C9B38C]/20 text-[#9C978E] hover:border-[#C9B38C]/45 hover:text-[#F5F2EB]'
              : 'border-[#C9B38C]/55 text-[#E6D5B8]'
          }`}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <CommandPalette
        open={commandOpen}
        games={games}
        muted={muted}
        onClose={() => setCommandOpen(false)}
        onSelectGame={(g) => setDetailGame(g)}
        onPlayGame={handlePlayGame}
        onNavigatePage={navigateTo}
        onOpenAdmin={() => setAdminOpen(true)}
        onToggleMute={handleToggleMute}
      />

      {detailGame && (
        <GameDetailModal
          game={detailGame}
          allGames={games}
          isFavorite={favorites.includes(detailGame.id)}
          notifiedEmail={notifications[detailGame.id]}
          onToggleFavorite={handleToggleFavorite}
          onNotify={handleNotify}
          onPlay={handlePlayGame}
          onSelectRelated={(g) => setDetailGame(g)}
          onShareCopied={(title) => pushToast(`Link copied for ${title}.`, 'success')}
          onClose={() => setDetailGame(null)}
        />
      )}

      {playingGame && (
        <GamePlayerModal
          game={playingGame}
          onReportIssue={(g) => pushToast(`Issue logged for ${g.title}.`, 'warning')}
          onClose={() => setPlayingGame(null)}
        />
      )}

      {adminOpen && (
        <AdminModal
          games={games}
          heroCharacterImage={heroCharacterImage}
          unlocked={adminUnlocked}
          onUnlock={() => setAdminUnlocked(true)}
          onLock={() => setAdminUnlocked(false)}
          onSaveGames={handleSaveGames}
          onSaveHeroCharacter={handleSaveHeroCharacter}
          onResetDefaults={handleResetDefaults}
          onNotify={pushToast}
          onClose={() => setAdminOpen(false)}
        />
      )}
    </div>
  );
}
