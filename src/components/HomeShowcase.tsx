import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Globe,
  Layers,
  Play,
} from 'lucide-react';
import { HERO_CONFIG, type GameEntry } from '../data/games';
import { nexusAudio } from '../utils/audio';
import { GameArtwork } from './GameArtwork';

interface HomeShowcaseProps {
  games: GameEntry[];
  heroCharacterImage: string;
  autoScroll: boolean;
  onStartShowcase: () => void;
  onActiveChapterChange: (chapter: number) => void;
  onExploreLibrary: () => void;
  onPlayGame: (game: GameEntry) => void;
  onInspectGame: (game: GameEntry) => void;
}

const SLIDE_DURATION_MS = 4000;

/**
 * NEXUS ARCADE Obsidian, Gold & Deep Emerald Homepage:
 * - Chapter 0: Calm 3-Layer Depth Hero Poster (no auto-scroll on load).
 * - Chapters 1..6: Full-screen seamless edge-merged 2-slide auto-scrolling game canvases.
 */
export function HomeShowcase({
  games,
  heroCharacterImage,
  autoScroll,
  onStartShowcase,
  onActiveChapterChange,
  onExploreLibrary,
  onPlayGame,
  onInspectGame,
}: HomeShowcaseProps) {
  const [activeChapter, setActiveChapter] = useState(0);
  const [slidesByGame, setSlidesByGame] = useState<Record<string, 0 | 1>>({});
  const [hoverPaused, setHoverPaused] = useState(false);
  const [progressTick, setProgressTick] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [parallaxEnabled, setParallaxEnabled] = useState(false);
  const [heroCharFailed, setHeroCharFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);

  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const startingShowcaseUntilRef = useRef<number>(0);
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isRunning = autoScroll && activeChapter > 0 && !hoverPaused && !prefersReduced;
  const totalChapters = games.length + 1;

  useEffect(() => {
    setHeroCharFailed(false);
  }, [heroCharacterImage]);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setParallaxEnabled(finePointer && !reduced);
  }, []);

  const scrollToChapter = useCallback(
    (idx: number) => {
      const wrapped = (idx + totalChapters) % totalChapters;
      setActiveChapter(wrapped);
      setProgressTick((t) => t + 1);
      const node = chapterRefs.current[wrapped];
      if (node) {
        node.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
      }
    },
    [prefersReduced, totalChapters]
  );

  // Sync active chapter when user scrolls manually; pause auto-scroll if returning to Hero
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        let bestIdx = -1;
        let bestRatio = 0;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio > bestRatio) {
            bestRatio = entry.intersectionRatio;
            bestIdx = Number((entry.target as HTMLElement).dataset.chapter);
          }
        }
        if (bestIdx >= 0) {
          if (bestIdx === 0 && Date.now() < startingShowcaseUntilRef.current) {
            return;
          }
          setActiveChapter(bestIdx);
          onActiveChapterChange(bestIdx);
        }
      },
      { threshold: [0.3, 0.55, 0.78] }
    );

    chapterRefs.current.forEach((node) => {
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [games.length, onActiveChapterChange]);

  // 2-slide horizontal loop (Slide 1 -> Slide 2) then vertical auto-scroll through Games 1..6 (loops back to Game 01)
  useEffect(() => {
    if (!isRunning || games.length === 0 || activeChapter === 0) return;

    const timer = window.setTimeout(() => {
      const game = games[activeChapter - 1];
      if (!game) {
        scrollToChapter(1);
        return;
      }
      const cur = slidesByGame[game.id] ?? 0;
      if (cur < 1) {
        setSlidesByGame((prev) => ({ ...prev, [game.id]: 1 }));
        setProgressTick((t) => t + 1);
      } else {
        const nextChapter = activeChapter >= games.length ? 1 : activeChapter + 1;
        setSlidesByGame((prev) => ({ ...prev, [game.id]: 0 }));
        scrollToChapter(nextChapter);
      }
    }, SLIDE_DURATION_MS);

    return () => window.clearTimeout(timer);
  }, [activeChapter, games, isRunning, progressTick, scrollToChapter, slidesByGame]);

  const handleHeroPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!parallaxEnabled) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const setSlide = (gameId: string, nextSlide: 0 | 1) => {
    nexusAudio.playClick();
    setSlidesByGame((prev) => ({ ...prev, [gameId]: nextSlide }));
    setProgressTick((t) => t + 1);
  };

  const stepSlide = (gameId: string, delta: -1 | 1) => {
    const cur = slidesByGame[gameId] ?? 0;
    setSlide(gameId, ((cur + delta + 2) % 2) as 0 | 1);
  };

  const handleContinueFromHero = () => {
    nexusAudio.playClick();
    startingShowcaseUntilRef.current = Date.now() + 1200;
    onStartShowcase();
    scrollToChapter(1);
  };

  const rawCharSrc = heroCharacterImage.trim();
  const isLegacySentinel =
    !rawCharSrc ||
    rawCharSrc === '/src/assets/images/hero_gold_sentinel_1798001038345.jpg' ||
    rawCharSrc === '/assets/aistudio/FC22A72F-9C97-4C2B-A47B-87B4B99BF20C_04da38a0.png';
  const activeCharSrc = isLegacySentinel ? HERO_CONFIG.heroCharacterImage : rawCharSrc;

  return (
    <div
      className="relative w-full bg-[#0A0A0D]"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      {/* ==================================================================
          CHAPTER 0: 3-LAYERED FLAGSHIP POSTER HERO (OBSIDIAN & GOLD)
          ================================================================== */}
      <section
        ref={(el) => {
          chapterRefs.current[0] = el;
        }}
        data-chapter={0}
        onMouseMove={handleHeroPointerMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#0A0A0D]"
      >
        {/* LAYER 1 (z-index: 1): Atmospheric obsidian sci-fi backdrop merged seamlessly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
          style={
            parallaxEnabled
              ? {
                  transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -8}px, 0) scale(1.05)`,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                }
              : undefined
          }
        >
          {!backdropFailed ? (
            <img
              src={HERO_CONFIG.heroBackdropImage}
              alt=""
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="h-full w-full object-cover opacity-85"
            />
          ) : (
            <div className="ambient-gold-halo h-full w-full bg-[#0A0A0D]" />
          )}
          <div className="hero-backdrop-merge absolute inset-0" />
        </div>

        {/* Soft warm halo behind center letters & character */}
        <div
          aria-hidden="true"
          className="ambient-gold-halo pointer-events-none absolute inset-0 z-[1]"
        />

        {/* Hidden inline SVG filter for authentic battle-worn pitted edges & micro-breaks */}
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute"
        >
          <defs>
            <filter
              id="nexus-distress-edges"
              x="-6%"
              y="-14%"
              width="112%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.055 0.14"
                numOctaves="3"
                seed="17"
                result="chipNoise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="chipNoise"
                scale="2.8"
                xChannelSelector="R"
                yChannelSelector="G"
                result="pittedEdges"
              />
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.34 0.22"
                numOctaves="2"
                seed="42"
                result="gritNoise"
              />
              <feColorMatrix
                in="gritNoise"
                type="matrix"
                values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -14 0 0 0 11.05"
                result="gritMask"
              />
              <feComposite
                in="pittedEdges"
                in2="gritMask"
                operator="in"
              />
            </filter>
          </defs>
        </svg>

        {/* LAYER 2 (z-index: 2): Monumental tall edge-to-edge distressed NEXUS ARCADE at top: 18% */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[18%] left-1/2 z-[2] w-[97%] -translate-x-1/2 text-center"
        >
          <div
            style={{
              filter:
                'drop-shadow(0 1px 0 rgba(245, 242, 235, 0.16)) drop-shadow(0 22px 48px rgba(0, 0, 0, 0.85))',
              ...(parallaxEnabled
                ? {
                    transform: `translate3d(${parallax.x * 8}px, ${parallax.y * 5}px, 0)`,
                    transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                  }
                : {}),
            }}
          >
            <div
              className="hero-poster-distress-mask inline-block w-full origin-top"
              style={{
                filter: 'url(#nexus-distress-edges)',
                transform: 'scaleY(1.42) scaleX(1.04)',
              }}
            >
              <div className="font-hero-poster select-none flex flex-col items-center justify-center gap-1 uppercase sm:gap-1.5 lg:flex-row lg:gap-0 lg:whitespace-nowrap">
                <span className="text-[clamp(4.2rem,19vw,7.5rem)] leading-[0.8] tracking-[0.01em] lg:text-[clamp(6.5rem,15.2vw,17.5rem)]">
                  NEXUS
                </span>
                <span className="hidden lg:inline lg:w-[0.22em]" aria-hidden="true" />
                <span className="text-[clamp(4.2rem,19vw,7.5rem)] leading-[0.8] tracking-[0.01em] lg:text-[clamp(6.5rem,15.2vw,17.5rem)]">
                  ARCADE
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Accessible H1 for screen readers & SEO without duplicating visual layer */}
        <h1 className="sr-only">NEXUS ARCADE — Curated Browser Gaming Platform</h1>

        {/* LAYER 3 (z-index: 3): Commanding character cutout anchored to bottom: 0 behind the frosted-glass bar */}
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 z-[3] h-[92vh] max-h-[980px] -translate-x-1/2"
        >
          <div
            className="flex h-full items-end justify-center"
            style={
              parallaxEnabled
                ? {
                    transform: `translate3d(${parallax.x * 16}px, ${parallax.y * 10}px, 0)`,
                    transition: 'transform 0.32s cubic-bezier(0.16, 1, 0.3, 1)',
                  }
                : undefined
            }
          >
            {!heroCharFailed && activeCharSrc ? (
              <img
                src={activeCharSrc}
                alt="NEXUS ARCADE cyber vanguard character"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroCharFailed(true)}
                className="h-full w-auto max-w-none object-contain object-bottom"
                style={{
                  filter: 'drop-shadow(0 24px 48px rgba(0, 0, 0, 0.65))',
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Left & Right Framing Editorial Columns (z-index: 4) */}
        <div className="relative z-[4] mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-6 pt-28 pb-[310px] sm:px-10 md:pb-[210px] lg:flex-row lg:items-end lg:justify-between lg:pb-[132px]">
          {/* Left Framing Column */}
          <div className="max-w-md space-y-3.5 lg:mb-6">
            <h2
              className="hero-subhead-geo text-[#E6D5B8] uppercase"
              style={{
                fontSize: 'clamp(1.6rem, 2.5vw, 2.4rem)',
                letterSpacing: '0.06em',
                lineHeight: 1.1,
              }}
            >
              NEXUS OF PLAY
              <span
                aria-hidden="true"
                style={{
                  width: '36px',
                  height: '4px',
                  background: '#C9B38C',
                  boxShadow: '0 0 12px rgba(201, 179, 140, 0.65)',
                  display: 'inline-block',
                  marginLeft: '12px',
                  verticalAlign: 'middle',
                }}
              />
            </h2>
            <p className="max-w-xs text-sm font-light leading-relaxed text-[#E6D5B8]/85 sm:text-[15px]">
              A curated collection of browser-native arcade, mythology, 3D sci-fi, story, and
              handcam titles—crafted for effortless play.
            </p>
            <div className="pt-1">
              <button
                type="button"
                onMouseEnter={() => nexusAudio.playHover()}
                onClick={() => {
                  nexusAudio.playLaunch();
                  onExploreLibrary();
                }}
                className="font-mono inline-flex min-h-[44px] cursor-pointer items-center gap-3 border border-[#C9B38C]/65 bg-[#0A0A0D]/55 px-6 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap text-[#F5F2EB] uppercase backdrop-blur-md transition-all hover:border-[#136A5F] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_20px_rgba(19,106,95,0.35)]"
              >
                Explore Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right Framing Column (no auto-scroll toggle on Hero) */}
          <div className="mt-8 max-w-xs space-y-3 lg:mt-0 lg:mb-6 lg:text-right">
            <p className="font-display text-sm font-semibold tracking-[0.22em] text-[#E6D5B8] uppercase sm:text-base">
              Play Beyond Limits
            </p>
            <p className="text-sm font-light leading-relaxed text-[#9C978E]">
              Browser-native across desktop and iPad, with seamless touch, keyboard, and AI
              handcam experiences.
            </p>
          </div>
        </div>

        {/* Bottom Floating True Frosted-Glass Control Deck (z-index: 4) */}
        <div
          className="absolute bottom-[18px] left-1/2 z-[4] max-w-[1440px] -translate-x-1/2"
          style={{ width: 'calc(100% - 48px)' }}
        >
          <div className="hero-glass-deck relative overflow-hidden px-5 py-3.5 sm:px-7 sm:py-4">
            {/* Soft warm-gold top edge highlight glow */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E6D5B8]/65 to-transparent"
              style={{ boxShadow: '0 0 14px rgba(230, 213, 184, 0.45)' }}
            />

            {/* Subtle beveled corner notch accents */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 rounded-tl-[14px] border-t border-l border-[#E6D5B8]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 rounded-tr-[14px] border-t border-r border-[#E6D5B8]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-[14px] border-b border-l border-[#E6D5B8]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 rounded-br-[14px] border-r border-b border-[#E6D5B8]/55"
            />

            <div className="flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-5">
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#C9B38C]/20">
                {/* Stat Module 1: Radar / Wireframe */}
                <div className="flex min-w-0 items-center gap-3 md:pr-4 lg:gap-3.5 lg:pr-5">
                  <div className="hero-icon-orb flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#E6D5B8]">
                    <Globe className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display tabular-nums text-[16px] font-semibold tracking-[0.06em] text-[#F5F2EB] xl:text-[19px]">
                        {String(games.length).padStart(2, '0')}
                      </span>
                      <span className="text-[#C9B38C]/50" aria-hidden="true">·</span>
                      <span className="font-mono truncate text-[9.5px] font-medium tracking-[0.14em] text-[#C9B38C] uppercase xl:text-[10px]">
                        Curated Titles
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-light text-[#E6D5B8]/70">
                      Arcade, mythology, 3D &amp; handcam
                    </p>
                  </div>
                </div>

                {/* Stat Module 2: Emblem / Controller */}
                <div className="flex min-w-0 items-center gap-3 md:px-4 lg:gap-3.5 lg:px-5">
                  <div className="hero-icon-orb flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#E6D5B8]">
                    <Gamepad2 className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display text-[16px] font-semibold tracking-[0.06em] text-[#F5F2EB] xl:text-[19px]">
                        INSTANT
                      </span>
                      <span className="text-[#C9B38C]/50" aria-hidden="true">·</span>
                      <span className="font-mono truncate text-[9.5px] font-medium tracking-[0.14em] text-[#C9B38C] uppercase xl:text-[10px]">
                        Browser-Native
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-light text-[#E6D5B8]/70">
                      Zero downloads required
                    </p>
                  </div>
                </div>

                {/* Stat Module 3: Multi-Device / Stack */}
                <div className="flex min-w-0 items-center gap-3 md:pl-4 lg:gap-3.5 lg:pl-5">
                  <div className="hero-icon-orb flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#E6D5B8]">
                    <Layers className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display text-[15px] font-semibold tracking-[0.05em] text-[#F5F2EB] xl:text-[18px]">
                        CROSS-DEVICE
                      </span>
                      <span className="text-[#C9B38C]/50" aria-hidden="true">·</span>
                      <span className="font-mono truncate text-[9.5px] font-medium tracking-[0.14em] text-[#C9B38C] uppercase xl:text-[10px]">
                        iPad &amp; Handcam
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-light text-[#E6D5B8]/70">
                      Touch, keyboard &amp; webcam ready
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onMouseEnter={() => nexusAudio.playHover()}
                onClick={handleContinueFromHero}
                aria-label="Continue to Game 01 and start showcase"
                title="Continue to Showcase"
                className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center self-end rounded-full border border-[#C9B38C]/55 bg-[#0A0A0D]/60 text-[#E6D5B8] shadow-[0_0_20px_rgba(201,179,140,0.22)] transition-all hover:border-[#136A5F] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_24px_rgba(19,106,95,0.45)] lg:self-center"
              >
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================
          CHAPTERS 1..6: FULL-SCREEN SEAMLESSLY MERGED GAME SHOWCASE
          (Zero split screens, zero hard rectangular cutoffs, 2 horizontal slides)
          ================================================================== */}
      {games.map((game, idx) => {
        const chapterNum = idx + 1;
        const activeSlide = slidesByGame[game.id] ?? 0;
        const isPlayable = game.status === 'live' && Boolean(game.gameUrl.trim());
        const isCurrent = activeChapter === chapterNum;

        return (
          <section
            key={game.id}
            ref={(el) => {
              chapterRefs.current[chapterNum] = el;
            }}
            data-chapter={chapterNum}
            aria-label={`${game.title} showcase chapter`}
            className="relative flex min-h-[100svh] w-full flex-col justify-end overflow-hidden bg-[#0A0A0D]"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0].clientX;
              setHoverPaused(true);
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current !== null) {
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                if (Math.abs(delta) > 48) stepSlide(game.id, delta < 0 ? 1 : -1);
              }
              touchStartX.current = null;
              setHoverPaused(false);
            }}
          >
            {/* Full-bleed Horizontal 2-Slide Canvas */}
            <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
              <div
                className="flex h-full w-[200%] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `translate3d(-${(activeSlide * 100) / 2}%, 0, 0)` }}
              >
                {([0, 1] as const).map((slideIdx) => (
                  <div key={slideIdx} className="h-full w-1/2 shrink-0">
                    <GameArtwork
                      game={game}
                      slideIndex={slideIdx}
                      mergeMode="full"
                      className="h-full w-full"
                      eager={idx === 0 && slideIdx === 0}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle top hairline separating chapters organically */}
            <div aria-hidden="true" className="gold-rule pointer-events-none absolute top-0 right-0 left-0 z-10 h-[1px] opacity-40" />

            {/* Understated Editorial Typography inside Softly Faded Lower-Left Zone */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-8 px-6 pt-28 pb-14 sm:px-10 lg:flex-row lg:items-end lg:justify-between lg:pb-16">
              <div className="max-w-2xl space-y-4">
                {/* Unboxed metadata line */}
                <div className="font-mono flex flex-wrap items-center gap-3 text-[11px] tracking-[0.22em] uppercase">
                  <span className="tabular-nums text-[#E6D5B8]">
                    {String(chapterNum).padStart(2, '0')} / {String(games.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-[#8C7248]">
                    ·
                  </span>
                  <span className="text-[#C9B38C]">{game.genre}</span>
                  <span aria-hidden="true" className="text-[#8C7248]">
                    ·
                  </span>
                  {isPlayable ? (
                    <span className="badge-emerald-live inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#136A5F] shadow-[0_0_8px_#136A5F]" aria-hidden="true" />
                      Live Now
                    </span>
                  ) : (
                    <span className="text-[#9C978E]">Coming Soon</span>
                  )}
                </div>

                <h2 className="font-display text-balance text-3xl font-semibold tracking-[0.06em] text-[#F5F2EB] sm:text-5xl lg:text-6xl">
                  {game.title}
                </h2>

                <p className="max-w-xl text-sm font-light leading-relaxed text-[#E6D5B8]/82 sm:text-base">
                  {game.description}
                </p>

                {/* Unboxed control tags separated by middots */}
                <div className="font-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] tracking-[0.18em] text-[#9C978E] uppercase">
                  {game.tags.map((tag, ti) => (
                    <span key={tag} className="inline-flex items-center gap-2.5">
                      {ti > 0 && <span aria-hidden="true" className="text-[#8C7248]">·</span>}
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>

                {/* Primary Launch & Details Actions */}
                <div className="flex flex-wrap items-center gap-5 pt-3">
                  <button
                    type="button"
                    onMouseEnter={() => nexusAudio.playHover()}
                    onClick={() => {
                      nexusAudio.playLaunch();
                      onPlayGame(game);
                    }}
                    className={`font-mono inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 px-7 text-[11px] font-medium tracking-[0.22em] whitespace-nowrap uppercase transition-all ${
                      isPlayable
                        ? 'bg-[#C9B38C] text-[#0A0A0D] hover:bg-[#E6D5B8]'
                        : 'border border-[#C9B38C]/60 bg-[#0A0A0D]/55 text-[#E6D5B8] backdrop-blur-md hover:border-[#E6D5B8] hover:bg-[#C9B38C] hover:text-[#0A0A0D]'
                    }`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {isPlayable ? 'Play' : 'Coming Soon'}
                  </button>

                  <button
                    type="button"
                    onMouseEnter={() => nexusAudio.playHover()}
                    onClick={() => {
                      nexusAudio.playClick();
                      onInspectGame(game);
                    }}
                    className="font-mono cursor-pointer border-b border-[#C9B38C]/35 pb-1 text-[11px] tracking-[0.2em] text-[#C9B38C] uppercase transition-colors hover:border-[#E6D5B8] hover:text-[#F5F2EB]"
                  >
                    Preview Details
                  </button>
                </div>
              </div>

              {/* Minimal Horizontal Slide Indicator (1 · 2  |  1/2) + Emerald/Gold Progress Hairline */}
              <div className="flex w-full max-w-[260px] flex-col gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3" role="tablist" aria-label={`${game.title} slides`}>
                    {([0, 1] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        role="tab"
                        aria-selected={activeSlide === slot}
                        onClick={() => setSlide(game.id, slot)}
                        className={`font-mono inline-flex cursor-pointer items-center gap-1.5 text-[11px] tracking-[0.18em] transition-colors ${
                          activeSlide === slot
                            ? 'text-[#E6D5B8]'
                            : 'text-[#9C978E]/60 hover:text-[#F5F2EB]'
                        }`}
                      >
                        {activeSlide === slot && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#136A5F] shadow-[0_0_8px_rgba(19,106,95,0.85)]"
                          />
                        )}
                        {slot + 1}
                      </button>
                    ))}
                    <span aria-hidden="true" className="text-[#8C7248]/70">·</span>
                    <span className="font-mono tabular-nums text-[10px] tracking-[0.16em] text-[#9C978E]">
                      {activeSlide + 1}/2
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepSlide(game.id, -1)}
                      aria-label={`Previous image for ${game.title}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/28 text-[#C9B38C] transition-all hover:border-[#136A5F] hover:text-[#F5F2EB] hover:shadow-[0_0_12px_rgba(19,106,95,0.35)]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepSlide(game.id, 1)}
                      aria-label={`Next image for ${game.title}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/28 text-[#C9B38C] transition-all hover:border-[#136A5F] hover:text-[#F5F2EB] hover:shadow-[0_0_12px_rgba(19,106,95,0.35)]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Emerald & champagne-gold hairline progress track */}
                <div className="grid grid-cols-2 gap-2">
                  {([0, 1] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSlide(game.id, slot)}
                      aria-label={`Jump to slide ${slot + 1}`}
                      className="h-[2px] w-full cursor-pointer overflow-hidden bg-[#C9B38C]/20"
                    >
                      {activeSlide === slot && isCurrent && isRunning ? (
                        <span
                          key={`${game.id}-${slot}-${progressTick}`}
                          style={{ animationDuration: `${SLIDE_DURATION_MS}ms` }}
                          className="animate-slide-progress block h-full w-full bg-gradient-to-r from-[#0B3A34] via-[#136A5F] to-[#E6D5B8]"
                        />
                      ) : activeSlide === slot ? (
                        <span className="block h-full w-full bg-gradient-to-r from-[#136A5F] to-[#C9B38C]" />
                      ) : activeSlide > slot ? (
                        <span className="block h-full w-full bg-[#136A5F]/65" />
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
