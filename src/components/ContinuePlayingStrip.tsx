import { Play } from 'lucide-react';
import type { GameEntry } from '../data/games';
import { nexusAudio } from '../utils/audio';
import { GameArtwork } from './GameArtwork';

interface ContinuePlayingStripProps {
  games: GameEntry[];
  onPlayGame: (game: GameEntry) => void;
  onInspectGame: (game: GameEntry) => void;
  onClearHistory: () => void;
}

export function ContinuePlayingStrip({
  games,
  onPlayGame,
  onInspectGame,
  onClearHistory,
}: ContinuePlayingStripProps) {
  if (games.length === 0) return null;

  return (
    <section
      aria-label="Recently Played"
      className="mx-auto w-full max-w-[1440px] px-5 pt-24 pb-2 sm:px-8"
    >
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-[#7E57A6]/22 pb-3">
        <h2 className="font-display text-sm font-semibold tracking-[0.2em] text-[#E6D5B8] uppercase">
          Recently Played
        </h2>

        <button
          type="button"
          onClick={() => {
            nexusAudio.playClick();
            onClearHistory();
          }}
          className="font-mono cursor-pointer text-[10px] tracking-[0.2em] text-[#9C978E] uppercase transition-colors hover:text-[#A584C8]"
        >
          Clear History
        </button>
      </div>

      <div className="flex snap-x gap-4 overflow-x-auto pb-2">
        {games.map((game) => {
          const isPlayable = game.status === 'live' && Boolean(game.gameUrl.trim());
          return (
            <div
              key={game.id}
              className="glass-obsidian-subtle group flex w-[280px] shrink-0 snap-start items-center gap-3.5 rounded-sm p-2.5 transition-all hover:border-[#7E57A6]/70 hover:shadow-[0_0_18px_rgba(126,87,166,0.18)]"
            >
              <button
                type="button"
                onClick={() => onInspectGame(game)}
                className="h-14 w-24 shrink-0 cursor-pointer overflow-hidden"
              >
                <GameArtwork game={game} slideIndex={0} mergeMode="card" className="h-full w-full" />
              </button>
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => onInspectGame(game)}
                  className="font-display block w-full cursor-pointer truncate text-left text-xs font-semibold tracking-wider text-[#F5F2EB] hover:text-[#E6D5B8]"
                >
                  {game.title}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    nexusAudio.playLaunch();
                    onPlayGame(game);
                  }}
                  className="font-mono mt-1.5 inline-flex cursor-pointer items-center gap-1.5 text-[10px] tracking-[0.18em] text-[#A584C8] uppercase hover:text-[#F5F2EB]"
                >
                  <Play className="h-3 w-3 fill-current" />
                  {isPlayable ? 'Resume' : 'Preview'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
