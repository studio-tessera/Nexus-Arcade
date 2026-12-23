import { ArrowRight, Heart, Play, Search, X } from 'lucide-react';
import { GENRE_FILTERS, type GameEntry, type GenreCategory } from '../data/games';
import { nexusAudio } from '../utils/audio';
import { GameArtwork } from './GameArtwork';
import { ScrollReveal } from './ScrollReveal';
import { TiltCard } from './TiltCard';

export type StatusFilter = 'all' | 'live' | 'coming-soon';

interface GameGridProps {
  games: GameEntry[];
  hasRecentlyPlayed: boolean;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  genreFilter: GenreCategory;
  onGenreChange: (g: GenreCategory) => void;
  statusFilter: StatusFilter;
  onStatusChange: (s: StatusFilter) => void;
  showFavoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectGame: (game: GameEntry) => void;
  onPlayGame: (game: GameEntry) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
}

export function GameGrid({
  games,
  hasRecentlyPlayed,
  searchQuery,
  onSearchChange,
  genreFilter,
  onGenreChange,
  statusFilter,
  onStatusChange,
  showFavoritesOnly,
  onToggleFavoritesOnly,
  favorites,
  onToggleFavorite,
  onSelectGame,
  onPlayGame,
  searchInputRef,
}: GameGridProps) {
  const filteredGames = games.filter((game) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      game.title.toLowerCase().includes(q) ||
      game.genre.toLowerCase().includes(q) ||
      game.description.toLowerCase().includes(q) ||
      game.tags.some((t) => t.toLowerCase().includes(q));

    const matchesGenre = genreFilter === 'All' || game.filterGenres.includes(genreFilter);
    const isPlayable = game.status === 'live' && Boolean(game.gameUrl.trim());
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'live' && isPlayable) ||
      (statusFilter === 'coming-soon' && !isPlayable);
    const matchesFav = !showFavoritesOnly || favorites.includes(game.id);

    return matchesSearch && matchesGenre && matchesStatus && matchesFav;
  });

  return (
    <section
      className={`mx-auto w-full max-w-[1440px] px-5 pb-20 sm:px-8 ${
        hasRecentlyPlayed ? 'pt-10' : 'pt-28'
      }`}
    >
      <div className="mb-9 flex flex-col justify-between gap-4 border-b border-[#7E57A6]/25 pb-7 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#A584C8] uppercase">
            Curated Collection
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-5xl">
            Games Library
          </h1>
        </div>
        <p className="font-mono text-[11px] tracking-[0.18em] text-[#9C978E] uppercase">
          <span className="tabular-nums text-[#E6D5B8]">{filteredGames.length}</span> of{' '}
          <span className="tabular-nums text-[#F5F2EB]">{games.length}</span> Titles
        </p>
      </div>

      {/* Refined Obsidian Filter Bar */}
      <div className="glass-obsidian-subtle mb-10 space-y-4 rounded-sm border-[#7E57A6]/20 p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 md:max-w-md">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#A584C8]/80"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search titles, genres, controls..."
              aria-label="Search games"
              className="min-h-[42px] w-full rounded-sm border border-[#C9B38C]/22 bg-[#0A0A0D]/80 pr-9 pl-10 text-sm font-light text-[#F5F2EB] placeholder:text-[#9C978E]/60 focus:border-[#7E57A6] focus:outline-none focus:shadow-[0_0_14px_rgba(126,87,166,0.22)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-[#9C978E] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-sm border border-[#C9B38C]/20 bg-[#0A0A0D]/80 p-1">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'live', label: 'Live' },
                  { id: 'coming-soon', label: 'Soon' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    nexusAudio.playClick();
                    onStatusChange(opt.id);
                  }}
                  className={`font-mono min-h-[32px] cursor-pointer rounded-sm px-3.5 text-[10px] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors ${
                    statusFilter === opt.id
                      ? opt.id === 'live'
                        ? 'border border-[#7E57A6]/70 bg-[#3A2749]/55 text-[#A584C8]'
                        : 'bg-[#C9B38C] text-[#0A0A0D]'
                      : 'text-[#9C978E] hover:text-[#F5F2EB]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                nexusAudio.playClick();
                onToggleFavoritesOnly();
              }}
              aria-pressed={showFavoritesOnly}
              className={`font-mono flex min-h-[40px] cursor-pointer items-center gap-2 rounded-sm border px-4 text-[10px] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors ${
                showFavoritesOnly
                  ? 'border-[#7E57A6]/75 bg-[#3A2749]/30 text-[#A584C8]'
                  : 'border-[#C9B38C]/20 bg-[#0A0A0D]/80 text-[#9C978E] hover:border-[#7E57A6]/55 hover:text-[#F5F2EB]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${showFavoritesOnly ? 'fill-[#A584C8] text-[#A584C8]' : ''}`} />
              Favorites ({favorites.length})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#7E57A6]/18 pt-3.5">
          {GENRE_FILTERS.map((genre) => (
            <button
              key={genre}
              type="button"
              onClick={() => {
                nexusAudio.playClick();
                onGenreChange(genre);
              }}
              className={`font-mono min-h-[34px] cursor-pointer rounded-sm border px-3.5 text-[10px] font-medium tracking-[0.16em] whitespace-nowrap uppercase transition-colors ${
                genreFilter === genre
                  ? 'border-[#7E57A6] bg-[#3A2749]/38 text-[#A584C8] shadow-[0_0_12px_rgba(126,87,166,0.22)]'
                  : 'border-transparent text-[#9C978E] hover:border-[#7E57A6]/40 hover:text-[#F5F2EB]'
              }`}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {filteredGames.length === 0 ? (
        <div className="glass-obsidian-subtle rounded-sm py-20 text-center">
          <p className="font-display text-lg font-semibold tracking-wider text-[#F5F2EB]">
            No Matching Titles
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onGenreChange('All');
              onStatusChange('all');
              if (showFavoritesOnly) onToggleFavoritesOnly();
            }}
            className="font-mono mt-5 min-h-[42px] cursor-pointer border border-[#7E57A6]/70 bg-[#3A2749]/30 px-6 text-[11px] font-medium tracking-[0.18em] text-[#A584C8] uppercase transition-colors hover:bg-[#7E57A6] hover:text-[#0A0A0D]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredGames.map((game, idx) => {
            const isPlayable = game.status === 'live' && Boolean(game.gameUrl.trim());
            const isFav = favorites.includes(game.id);
            return (
              <ScrollReveal key={game.id} variant="zoom" delayMs={idx * 75}>
                <TiltCard maxTilt={5}>
                  <article className="glass-obsidian-subtle card-shine-hover group relative flex h-full flex-col overflow-hidden rounded-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-[#7E57A6]/85 hover:shadow-[0_18px_46px_rgba(126,87,166,0.28)]">
                    {/* Soft purple corner highlights on hover */}
                    <span aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-10 h-3.5 w-3.5 border-t border-l border-[#A584C8]/0 transition-all duration-300 group-hover:h-5 group-hover:w-5 group-hover:border-[#A584C8]/90" />
                    <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-0 z-10 h-3.5 w-3.5 border-r border-b border-[#A584C8]/0 transition-all duration-300 group-hover:h-5 group-hover:w-5 group-hover:border-[#A584C8]/90" />

                    {/* Crystal-clear Full-Bleed Card Artwork */}
                    <div
                      className="relative aspect-[16/10] cursor-pointer overflow-hidden"
                      onClick={() => {
                        nexusAudio.playClick();
                        onSelectGame(game);
                      }}
                    >
                      <GameArtwork game={game} slideIndex={0} mergeMode="card" className="h-full w-full" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          nexusAudio.playClick();
                          onToggleFavorite(game.id);
                        }}
                        aria-label={isFav ? `Unfavorite ${game.title}` : `Favorite ${game.title}`}
                        className="absolute top-3 right-3 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/35 bg-[#0A0A0D]/72 text-[#E6D5B8] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-[#7E57A6] hover:text-[#A584C8]"
                      >
                        <Heart className={`h-3.5 w-3.5 transition-transform duration-200 ${isFav ? 'scale-110 fill-[#A584C8] text-[#A584C8]' : ''}`} />
                      </button>
                    </div>

                    {/* Editorial Card Body */}
                    <div className="relative flex flex-1 flex-col px-6 pt-4 pb-6">
                      <div className="font-mono flex items-center gap-2 text-[10px] tracking-[0.18em] uppercase">
                        <span className="badge-emerald-tag truncate rounded-full px-2 py-0.5 text-[9.5px]">{game.genre}</span>
                        <span aria-hidden="true" className="text-[#7E57A6]/70">
                          ·
                        </span>
                        {isPlayable ? (
                          <span className="badge-emerald-live inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px]">
                            <span className="live-dot-pulse h-1.5 w-1.5 rounded-full bg-[#7E57A6] shadow-[0_0_8px_rgba(126,87,166,0.85)]" aria-hidden="true" />
                            Live
                          </span>
                        ) : (
                          <span className="text-[#9C978E]">Soon</span>
                        )}
                      </div>

                      <h2
                        onClick={() => onSelectGame(game)}
                        className="font-display mt-2 cursor-pointer text-lg font-semibold tracking-[0.06em] text-[#F5F2EB] transition-colors hover:text-[#E6D5B8]"
                      >
                        {game.title}
                      </h2>

                      <p className="mt-2 line-clamp-2 flex-1 text-sm font-light leading-relaxed text-[#9C978E]">
                        {game.description}
                      </p>

                      <div className="font-mono mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] tracking-[0.14em] text-[#9C978E]/85 uppercase">
                        {game.tags.map((tag, i) => (
                          <span key={tag} className="inline-flex items-center gap-2">
                            {i > 0 && <span aria-hidden="true" className="text-[#7E57A6]/65">·</span>}
                            <span>{tag}</span>
                          </span>
                        ))}
                      </div>

                      <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#7E57A6]/20 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            nexusAudio.playLaunch();
                            onPlayGame(game);
                          }}
                          className={`font-mono btn-kinetic btn-spring inline-flex min-h-[40px] cursor-pointer items-center gap-2 px-5 text-[10px] font-medium tracking-[0.2em] whitespace-nowrap uppercase ${
                            isPlayable
                              ? 'border border-[#C9B38C] bg-[#C9B38C] text-[#0A0A0D] hover:border-[#7E57A6] hover:bg-[#E6D5B8] hover:shadow-[0_0_20px_rgba(126,87,166,0.42)]'
                              : 'border border-[#C9B38C]/45 bg-[#0A0A0D]/55 text-[#E6D5B8] hover:border-[#7E57A6] hover:bg-[#C9B38C] hover:text-[#0A0A0D]'
                          }`}
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {isPlayable ? 'Play' : 'Coming Soon'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            nexusAudio.playClick();
                            onSelectGame(game);
                          }}
                          className="font-mono group/det inline-flex cursor-pointer items-center gap-1.5 border-b border-transparent pb-0.5 text-[10px] tracking-[0.2em] text-[#9C978E] uppercase transition-colors hover:border-[#7E57A6] hover:text-[#F5F2EB]"
                        >
                          Details
                          <ArrowRight className="h-3 w-3 text-[#A584C8] transition-transform group-hover/det:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </article>
                </TiltCard>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </section>
  );
}
