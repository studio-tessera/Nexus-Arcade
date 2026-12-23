import { useMemo, useState } from 'react';
import {
  Bell,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Heart,
  Keyboard,
  MousePointer2,
  Play,
  Share2,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import type { GameEntry } from '../data/games';
import { nexusAudio } from '../utils/audio';
import { GameArtwork } from './GameArtwork';

interface GameDetailModalProps {
  game: GameEntry;
  allGames: GameEntry[];
  isFavorite: boolean;
  notifiedEmail?: string;
  onToggleFavorite: (id: string) => void;
  onNotify: (gameId: string, email: string) => void;
  onPlay: (game: GameEntry) => void;
  onSelectRelated: (game: GameEntry) => void;
  onShareCopied: (title: string) => void;
  onClose: () => void;
}

function getCompatibilityBadges(game: GameEntry) {
  const haystack = `${game.controls} ${game.tags.join(' ')} ${game.description}`.toLowerCase();
  const badges: { label: string; icon: typeof Keyboard }[] = [];
  if (/wasd|arrow|key|space|keyboard|shift|a \/ d|j light/.test(haystack)) {
    badges.push({ label: 'Keyboard', icon: Keyboard });
  }
  if (/touch|mobile|swipe|tap|tablet|ipad|drag/.test(haystack)) {
    badges.push({ label: 'Touch / iPad', icon: Smartphone });
  }
  if (/mouse|click|aim/.test(haystack)) {
    badges.push({ label: 'Mouse', icon: MousePointer2 });
  }
  if (/webcam|handcam|gesture|camera|mediapipe/.test(haystack)) {
    badges.push({ label: 'Handcam / AI', icon: Camera });
  }
  if (/pvp|2 player|two player|multiplayer|versus/.test(haystack)) {
    badges.push({ label: 'PvP', icon: Users });
  }
  if (badges.length === 0) {
    badges.push({ label: 'Keyboard + Mouse', icon: Gamepad2 });
  }
  return badges;
}

export function GameDetailModal({
  game,
  allGames,
  isFavorite,
  notifiedEmail,
  onToggleFavorite,
  onNotify,
  onPlay,
  onSelectRelated,
  onShareCopied,
  onClose,
}: GameDetailModalProps) {
  const [email, setEmail] = useState(notifiedEmail ?? '');
  const [emailError, setEmailError] = useState('');
  const [copied, setCopied] = useState(false);
  const [slideIdx, setSlideIdx] = useState<0 | 1>(0);

  const isPlayable = game.status === 'live' && Boolean(game.gameUrl.trim());
  const compatBadges = useMemo(() => getCompatibilityBadges(game), [game]);

  const relatedGames = useMemo(() => {
    const others = allGames.filter((g) => g.id !== game.id);
    const sameGenre = others.filter((g) =>
      g.filterGenres.some((fg) => game.filterGenres.includes(fg))
    );
    const rest = others.filter((g) => !sameGenre.includes(g));
    return [...sameGenre, ...rest].slice(0, 3);
  }, [allGames, game]);

  const handleNotifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Enter a valid email address.');
      return;
    }
    setEmailError('');
    nexusAudio.playSuccess();
    onNotify(game.id, trimmed);
  };

  const handleCopyShare = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#game=${encodeURIComponent(game.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const temp = document.createElement('input');
      temp.value = shareUrl;
      document.body.appendChild(temp);
      temp.select();
      document.execCommand('copy');
      document.body.removeChild(temp);
    }
    setCopied(true);
    nexusAudio.playSuccess();
    onShareCopied(game.title);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const stepSlide = (delta: -1 | 1) => {
    nexusAudio.playClick();
    setSlideIdx((prev) => ((prev + delta + 2) % 2) as 0 | 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${game.title} details`}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#0A0A0D]/88 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="glass-obsidian animate-modal-enter relative my-auto w-full max-w-3xl overflow-hidden rounded-sm border-[#7E57A6]/40 bg-[#0A0A0D] shadow-[0_24px_80px_rgba(0,0,0,0.75),0_0_32px_rgba(126,87,166,0.16)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated gold-to-purple top edge beam sheen */}
        <span
          aria-hidden="true"
          className="beam-divider pointer-events-none absolute inset-x-0 top-0 z-20 h-[1.5px] bg-gradient-to-r from-[#7E57A6]/30 via-[#E6D5B8]/65 to-[#7E57A6]/85"
        />

        <button
          type="button"
          onClick={() => {
            nexusAudio.playClick();
            onClose();
          }}
          aria-label="Close game details"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/35 bg-[#0A0A0D]/75 text-[#F5F2EB] backdrop-blur-md transition-all duration-200 hover:scale-110 hover:border-[#7E57A6] hover:text-[#A584C8]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Crystal-Clear Full-Bleed Preview Banner */}
        <div className="relative aspect-video w-full bg-[#0A0A0D]">
          {game.previewVideo ? (
            <video
              src={game.previewVideo}
              poster={game.coverImage || undefined}
              controls
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <>
              <GameArtwork
                game={game}
                slideIndex={slideIdx}
                mergeMode="banner"
                className="h-full w-full"
                eager
              />
              <button
                type="button"
                onClick={() => stepSlide(-1)}
                aria-label="Previous preview"
                className="absolute top-1/2 left-4 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/35 bg-[#0A0A0D]/65 text-[#E6D5B8] backdrop-blur-md transition-all hover:scale-110 hover:border-[#7E57A6] hover:text-[#A584C8] hover:shadow-[0_0_12px_rgba(126,87,166,0.38)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => stepSlide(1)}
                aria-label="Next preview"
                className="absolute top-1/2 right-4 z-10 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/35 bg-[#0A0A0D]/65 text-[#E6D5B8] backdrop-blur-md transition-all hover:scale-110 hover:border-[#7E57A6] hover:text-[#A584C8] hover:shadow-[0_0_12px_rgba(126,87,166,0.38)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          {/* Title rests inside softly faded lower edge */}
          <div className="pointer-events-none absolute right-6 bottom-4 left-6 flex flex-wrap items-end justify-between gap-4 sm:right-8 sm:left-8">
            <div>
              <div className="font-mono flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase">
                <span className="badge-emerald-tag rounded-full px-2.5 py-0.5 text-[9.5px]">{game.genre}</span>
                <span aria-hidden="true" className="text-[#7E57A6]/70">
                  ·
                </span>
                {isPlayable ? (
                  <span className="badge-emerald-live inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[9.5px]">
                    <span className="live-dot-pulse h-1.5 w-1.5 rounded-full bg-[#7E57A6] shadow-[0_0_8px_rgba(126,87,166,0.9)]" aria-hidden="true" />
                    Live
                  </span>
                ) : (
                  <span className="text-[#9C978E]">Coming Soon</span>
                )}
              </div>
              <h2 className="font-display mt-1.5 text-2xl font-semibold tracking-[0.06em] text-[#F5F2EB] sm:text-3xl">
                {game.title}
              </h2>
            </div>

            {!game.previewVideo && (
              <div className="pointer-events-auto flex items-center gap-2">
                {([0, 1] as const).map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSlideIdx(i)}
                    aria-label={`View slide ${i + 1}`}
                    className={`h-[2.5px] cursor-pointer rounded-full transition-all ${
                      slideIdx === i
                        ? 'w-7 bg-gradient-to-r from-[#7E57A6] to-[#A584C8] shadow-[0_0_8px_rgba(126,87,166,0.65)]'
                        : 'w-3 bg-[#C9B38C]/35 hover:bg-[#7E57A6]/60'
                    }`}
                  />
                ))}
                <span className="font-mono ml-1 tabular-nums text-[9.5px] text-[#9C978E]">
                  {slideIdx + 1}/2
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[54vh] space-y-6 overflow-y-auto bg-[#0A0A0D] px-6 pt-3 pb-7 sm:px-8">
          <p className="text-sm font-light leading-relaxed text-[#E6D5B8]/85 sm:text-[15px]">
            {game.longDescription}
          </p>

          {/* Compatibility & Controls */}
          <div className="space-y-4 border-y border-[#7E57A6]/22 py-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#9C978E] uppercase">
                Compatibility
              </span>
              {compatBadges.map(({ label, icon: Icon }) => (
                <span
                  key={label}
                  className="font-mono inline-flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-[#E6D5B8] uppercase"
                >
                  <Icon className="h-3.5 w-3.5 text-[#A584C8]" />
                  {label}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#9C978E] uppercase">
                  Controls
                </div>
                <p className="mt-1.5 text-xs font-light leading-relaxed text-[#F5F2EB]">
                  {game.controls}
                </p>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.2em] text-[#9C978E] uppercase">
                  Features
                </div>
                <p className="font-mono mt-1.5 text-[11px] leading-relaxed text-[#A584C8]">
                  {game.tags.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {!isPlayable && (
            <div className="border border-[#7E57A6]/28 bg-[#121216]/70 p-4">
              {notifiedEmail ? (
                <div className="font-mono flex items-center gap-2.5 text-[11px] text-[#E6D5B8]">
                  <Check className="h-4 w-4 shrink-0 text-[#A584C8]" />
                  <span>
                    Saved locally: launch alert active for <strong>{notifiedEmail}</strong>.
                  </span>
                </div>
              ) : (
                <form onSubmit={handleNotifySubmit} className="space-y-2.5">
                  <label
                    htmlFor={`notify-${game.id}`}
                    className="font-mono flex items-center gap-2 text-[10px] tracking-[0.2em] text-[#E6D5B8] uppercase"
                  >
                    <Bell className="h-3.5 w-3.5 text-[#C9B38C]" />
                    Release Reminder
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id={`notify-${game.id}`}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[42px] flex-1 border border-[#C9B38C]/22 bg-[#0A0A0D] px-3.5 text-sm font-light text-[#F5F2EB] placeholder:text-[#9C978E]/60 focus:border-[#C9B38C] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="font-mono min-h-[42px] cursor-pointer bg-[#C9B38C] px-5 text-[10px] font-medium tracking-[0.2em] whitespace-nowrap text-[#0A0A0D] uppercase transition-colors hover:bg-[#E6D5B8]"
                    >
                      Notify Me
                    </button>
                  </div>
                  {emailError && <p className="font-mono text-xs text-rose-300">{emailError}</p>}
                </form>
              )}
            </div>
          )}

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  onToggleFavorite(game.id);
                }}
                className={`font-mono flex min-h-[42px] cursor-pointer items-center gap-2 border px-4 text-[10px] tracking-[0.18em] whitespace-nowrap uppercase transition-colors ${
                  isFavorite
                    ? 'border-[#7E57A6]/75 bg-[#3A2749]/30 text-[#A584C8]'
                    : 'border-[#C9B38C]/25 text-[#9C978E] hover:border-[#7E57A6]/70 hover:text-[#F5F2EB]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#A584C8] text-[#A584C8]' : ''}`} />
                {isFavorite ? 'Saved' : 'Save'}
              </button>

              <button
                type="button"
                onClick={handleCopyShare}
                className="font-mono flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#C9B38C]/25 px-4 text-[10px] tracking-[0.18em] whitespace-nowrap text-[#9C978E] uppercase transition-colors hover:border-[#7E57A6]/70 hover:text-[#F5F2EB]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#A584C8]" /> : <Share2 className="h-3.5 w-3.5 text-[#A584C8]/80" />}
                {copied ? 'Copied' : 'Share'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  onClose();
                }}
                className="font-mono min-h-[42px] cursor-pointer px-4 text-[10px] tracking-[0.2em] text-[#9C978E] uppercase hover:text-[#F5F2EB]"
              >
                Close
              </button>
              {isPlayable ? (
                <button
                  type="button"
                  onClick={() => {
                    nexusAudio.playLaunch();
                    onPlay(game);
                  }}
                  className="font-mono flex min-h-[42px] cursor-pointer items-center gap-2 border border-[#C9B38C] bg-[#C9B38C] px-6 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap text-[#0A0A0D] uppercase transition-all hover:border-[#7E57A6] hover:bg-[#E6D5B8] hover:shadow-[0_0_18px_rgba(126,87,166,0.34)]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Launch
                </button>
              ) : (
                <span className="font-mono flex min-h-[42px] items-center border border-[#C9B38C]/25 px-5 text-[10px] tracking-[0.2em] text-[#9C978E] uppercase">
                  Coming Soon
                </span>
              )}
            </div>
          </div>

          {relatedGames.length > 0 && (
            <div className="border-t border-[#7E57A6]/22 pt-5">
              <h3 className="font-mono mb-3 text-[10px] tracking-[0.22em] text-[#9C978E] uppercase">
                More from the Collection
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {relatedGames.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => {
                      nexusAudio.playClick();
                      setSlideIdx(0);
                      onSelectRelated(rel);
                    }}
                    className="group flex cursor-pointer items-center gap-3 border border-[#C9B38C]/15 bg-[#121216]/60 p-2 text-left transition-colors hover:border-[#7E57A6]/70 hover:shadow-[0_0_16px_rgba(126,87,166,0.16)]"
                  >
                    <div className="h-12 w-16 shrink-0 overflow-hidden">
                      <GameArtwork game={rel} slideIndex={0} mergeMode="card" className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display truncate text-[11px] font-semibold tracking-wider text-[#F5F2EB] group-hover:text-[#E6D5B8]">
                        {rel.title}
                      </div>
                      <div className="font-mono truncate text-[9px] tracking-wider text-[#9C978E] uppercase">
                        {rel.genre}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
