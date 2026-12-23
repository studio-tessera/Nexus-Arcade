import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Flag,
  Maximize2,
  RectangleHorizontal,
  RotateCw,
} from 'lucide-react';
import type { GameEntry } from '../data/games';
import { nexusAudio } from '../utils/audio';

interface GamePlayerModalProps {
  game: GameEntry;
  onReportIssue: (game: GameEntry) => void;
  onClose: () => void;
}

export function GamePlayerModal({ game, onReportIssue, onClose }: GamePlayerModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [theaterMode, setTheaterMode] = useState(false);
  const [iframeLoading, setIframeLoading] = useState(true);
  const [issueReported, setIssueReported] = useState(false);

  useEffect(() => {
    setIframeLoading(true);
    const timeout = window.setTimeout(() => setIframeLoading(false), 6500);
    return () => window.clearTimeout(timeout);
  }, [game.id, reloadNonce]);

  const exitFullscreen = useCallback(async () => {
    nexusAudio.playClick();
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if native fullscreen API is unavailable (e.g. iPad Safari)
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        void exitFullscreen();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [exitFullscreen, isFullscreen]);

  const handleEnterFullscreen = async () => {
    nexusAudio.playClick();
    setIsFullscreen(true);
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Keep edge-to-edge CSS fullscreen active even when native API is blocked/unsupported
    }
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${game.title}`}
      className={`fixed inset-0 flex h-[100dvh] w-screen flex-col overflow-hidden ${
        isFullscreen
          ? 'z-[90] bg-black p-0'
          : `z-[70] bg-[#0A0A0D] ${theaterMode ? 'p-0' : 'sm:p-3 lg:p-5'}`
      }`}
    >
      <div
        className={`relative flex h-full w-full flex-col overflow-hidden ${
          isFullscreen
            ? 'border-0 bg-black shadow-none'
            : `bg-[#0A0A0D] ${
                theaterMode
                  ? 'border-0'
                  : 'sm:border sm:border-[#7E57A6]/35 sm:shadow-[0_0_28px_rgba(126,87,166,0.14)]'
              }`
        }`}
      >
        {/* In true fullscreen, show ONLY a minimal floating Back button to exit */}
        {isFullscreen && (
          <button
            type="button"
            onClick={() => void exitFullscreen()}
            aria-label="Exit full screen"
            className="font-mono fixed top-[max(12px,env(safe-area-inset-top))] left-[max(12px,env(safe-area-inset-left))] z-30 flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C9B38C]/45 bg-[#0A0A0D]/72 px-4 text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-[#F5F2EB] uppercase backdrop-blur-md transition-all hover:border-[#7E57A6] hover:bg-[#0A0A0D]/90 hover:text-[#A584C8]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#A584C8]" />
            Back
          </button>
        )}

        {!isFullscreen && (
          <div
            className={`flex shrink-0 items-center justify-between gap-2 border-b border-[#7E57A6]/22 bg-[#121216] px-3 sm:px-5 ${
              theaterMode ? 'h-11' : 'h-14'
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  onClose();
                }}
                className="font-mono flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 border border-[#C9B38C]/28 px-3 text-[10px] tracking-[0.18em] whitespace-nowrap text-[#F5F2EB] uppercase transition-colors hover:border-[#7E57A6] hover:text-[#A584C8]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#A584C8]" />
                <span className="hidden sm:inline">Back</span>
              </button>
              <h2 className="font-display truncate text-xs font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase sm:text-sm">
                {game.title}
              </h2>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={game.gameUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono flex min-h-[36px] items-center gap-1.5 border border-[#C9B38C]/22 px-3 text-[10px] tracking-[0.16em] text-[#9C978E] uppercase transition-colors hover:border-[#7E57A6]/70 hover:text-[#A584C8]"
                title="Open in new tab"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden md:inline">New Tab</span>
              </a>

              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  setTheaterMode((p) => !p);
                }}
                className={`font-mono hidden min-h-[36px] cursor-pointer items-center gap-1.5 border px-3 text-[10px] tracking-[0.16em] uppercase transition-colors sm:flex ${
                  theaterMode
                    ? 'border-[#7E57A6]/75 bg-[#3A2749]/30 text-[#A584C8]'
                    : 'border-[#C9B38C]/22 text-[#9C978E] hover:border-[#7E57A6]/70 hover:text-[#F5F2EB]'
                }`}
                title="Theater Mode"
              >
                <RectangleHorizontal className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{theaterMode ? 'Standard' : 'Theater'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  setIframeLoading(true);
                  setReloadNonce((n) => n + 1);
                }}
                aria-label="Reload game"
                className="font-mono flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#C9B38C]/22 px-3 text-[10px] tracking-[0.16em] text-[#9C978E] uppercase transition-colors hover:border-[#7E57A6]/70 hover:text-[#A584C8]"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">Reload</span>
              </button>

              <button
                type="button"
                onClick={() => void handleEnterFullscreen()}
                aria-label="Enter full screen"
                className="font-mono flex min-h-[36px] cursor-pointer items-center gap-1.5 border border-[#C9B38C] bg-[#C9B38C] px-3.5 text-[10px] font-medium tracking-[0.18em] text-[#0A0A0D] uppercase transition-all hover:border-[#7E57A6] hover:bg-[#E6D5B8] hover:shadow-[0_0_16px_rgba(126,87,166,0.32)]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Fullscreen</span>
              </button>
            </div>
          </div>
        )}

        <div className="relative flex-1 overflow-hidden bg-black">
          {iframeLoading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-[#0A0A0D] px-6 text-center">
              <div className="animate-nexus-spin h-12 w-12 rounded-full border border-[#C9B38C]/20 border-t-[#7E57A6]" />
              <div>
                <p className="font-display text-sm font-semibold tracking-[0.2em] text-[#F5F2EB] uppercase">
                  Loading {game.title}
                </p>
                <p className="font-mono mt-2 text-[11px] text-[#9C978E]">
                  Use <span className="text-[#C9B38C]">New Tab</span> if embedding is restricted.
                </p>
              </div>
            </div>
          )}

          <iframe
            key={`${game.id}-${reloadNonce}`}
            src={game.gameUrl}
            title={game.title}
            onLoad={() => setIframeLoading(false)}
            allow="fullscreen; gamepad; camera; microphone; autoplay"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups allow-modals"
            className="h-full w-full border-0"
          />
        </div>

        {!isFullscreen && !theaterMode && (
          <div className="font-mono flex shrink-0 items-center justify-between gap-3 border-t border-[#C9B38C]/15 bg-[#121216] px-4 py-2.5 text-[10px] tracking-[0.14em] text-[#9C978E] uppercase">
            <span className="truncate">{game.controls}</span>
            <button
              type="button"
              disabled={issueReported}
              onClick={() => {
                nexusAudio.playClick();
                setIssueReported(true);
                onReportIssue(game);
              }}
              className={`flex shrink-0 cursor-pointer items-center gap-1.5 ${
                issueReported ? 'text-[#E6D5B8]' : 'hover:text-[#F5F2EB]'
              }`}
            >
              <Flag className="h-3 w-3" />
              {issueReported ? 'Logged' : 'Report Issue'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
