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
import { ScrollReveal } from './ScrollReveal';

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

const MARQUEE_ITEMS = [
  'INSTANT BROWSER PLAY',
  '06 PLAYABLE TITLES',
  'ZERO DOWNLOADS',
  'HANDCAM & TOUCH READY',
  '60 FPS ENGINE',
  'SOLO AI & LOCAL PVP',
] as const;

const PLATFORM_HIGHLIGHTS = [
  { value: '06', target: 6, pad: 2, suffix: '', label: 'CURATED ARCADE GAMES' },
  { value: '60 FPS', target: 60, pad: 0, suffix: ' FPS', label: 'HTML5 ENGINE' },
  { value: 'MULTI-INPUT', target: null, pad: 0, suffix: '', label: 'KEYBOARD, TOUCH & HANDCAM' },
  { value: '0 INSTALLS', target: null, pad: 0, suffix: '', label: 'PLAY DIRECTLY IN BROWSER' },
] as const;

const MANIFESTO_WORDS =
  'Built for instant adrenaline. Experience precision physics, hand-tracked controls, and next-gen browser gaming—no downloads, no limits.'.split(
    ' '
  );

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
  const [progressTick, setProgressTick] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [parallaxEnabled, setParallaxEnabled] = useState(false);
  const [heroCharFailed, setHeroCharFailed] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [highlightsVisible, setHighlightsVisible] = useState(false);
  const [manifestoVisible, setManifestoVisible] = useState(false);
  const [highlightCounts, setHighlightCounts] = useState<[number, number]>([0, 0]);

  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);
  const highlightsRef = useRef<HTMLDivElement | null>(null);
  const manifestoRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const startingShowcaseUntilRef = useRef<number>(0);
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const isRunning = autoScroll;
  const totalChapters = games.length + 1;

  useEffect(() => {
    setHeroCharFailed(false);
  }, [heroCharacterImage]);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setParallaxEnabled(finePointer && !reduced);
  }, []);

  // Scroll-velocity boost on the infinite marquee (pure playbackRate modulation, 0 React re-renders)
  useEffect(() => {
    if (prefersReduced) return;
    let lastScrollY = window.scrollY;
    let lastTime = performance.now();
    let targetRate = 1;
    let currentRate = 1;
    let rafId = 0;

    const handleScroll = () => {
      const now = performance.now();
      const dt = Math.max(16, now - lastTime);
      const dy = Math.abs(window.scrollY - lastScrollY);
      const velocity = dy / dt; // px per ms
      targetRate = Math.min(2.8, 1 + velocity * 0.9);
      lastScrollY = window.scrollY;
      lastTime = now;
    };

    const tick = () => {
      currentRate += (targetRate - currentRate) * 0.08;
      targetRate += (1 - targetRate) * 0.06;
      const track = marqueeTrackRef.current;
      if (track && typeof track.getAnimations === 'function') {
        const anims = track.getAnimations();
        if (anims[0] && anims[0].playState === 'running') {
          anims[0].playbackRate = currentRate;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  // Platform Highlights scroll-triggered staggered reveal & fast count-up (once)
  useEffect(() => {
    const node = highlightsRef.current;
    if (!node) return;
    if (prefersReduced) {
      setHighlightsVisible(true);
      setHighlightCounts([6, 60]);
      return;
    }

    let rafId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        setHighlightsVisible(true);
        observer.disconnect();

        const start = performance.now();
        const duration = 900;
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          setHighlightCounts([Math.round(eased * 6), Math.round(eased * 60)]);
          if (p < 1) {
            rafId = window.requestAnimationFrame(step);
          }
        };
        rafId = window.requestAnimationFrame(step);
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  // Manifesto kinetic word-by-word reveal on scroll (once)
  useEffect(() => {
    const node = manifestoRef.current;
    if (!node) return;
    if (prefersReduced) {
      setManifestoVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setManifestoVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReduced]);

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

  // Continuous loop: Hero -> Game 01 (Slide 1 -> Slide 2) -> ... -> Game 06 -> Game 01
  // Only stops when the player manually toggles the auto-scroll button off.
  useEffect(() => {
    if (!isRunning || games.length === 0) return;

    const timer = window.setTimeout(() => {
      if (activeChapter === 0) {
        scrollToChapter(1);
        return;
      }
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
    rawCharSrc === '/assets/aistudio/FC22A72F-9C97-4C2B-A47B-87B4B99BF20C_04da38a0.png' ||
    rawCharSrc === '/assets/aistudio/4ECAEC8D-FB94-4F5A-ACD1-8498DC217F6D_650827a0.png' ||
    rawCharSrc === './assets/aistudio/4ECAEC8D-FB94-4F5A-ACD1-8498DC217F6D_650827a0.png' ||
    rawCharSrc === './assets/aistudio/hero_character.webp';
  const activeCharSrc = isLegacySentinel ? HERO_CONFIG.heroCharacterImage : rawCharSrc;

  return (
    <div className="relative w-full bg-[#0A0A0D]">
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
                  transform: `translate3d(${parallax.x * -12}px, ${parallax.y * -9}px, 0) scale(1.06)`,
                  transition: 'transform 0.38s cubic-bezier(0.16, 1, 0.3, 1)',
                }
              : undefined
          }
        >
          {!backdropFailed ? (
            <img
              src={HERO_CONFIG.heroBackdropImage}
              alt=""
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setBackdropFailed(true)}
              className="animate-hero-bg-fade animate-hero-breathe h-full w-full object-cover opacity-95"
            />
          ) : (
            <div className="ambient-gold-halo h-full w-full bg-[#0A0A0D]" />
          )}
          <div className="hero-backdrop-merge absolute inset-0" />
        </div>

        {/* Soft warm champagne gold halo behind center letters & character */}
        <div
          aria-hidden="true"
          className="ambient-gold-halo pointer-events-none absolute inset-0 z-[1]"
        />

        {/* LAYER 2 (z-index: 2): Monumental tall edge-to-edge distressed NEXUS ARCADE down to character shoulders */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[88px] left-1/2 z-[2] w-[98%] -translate-x-1/2 text-center md:top-[116px] lg:top-[128px]"
        >
          <div
            style={
              parallaxEnabled
                ? {
                    transform: `translate3d(${parallax.x * 9}px, ${parallax.y * 6}px, 0)`,
                    transition: 'transform 0.34s cubic-bezier(0.16, 1, 0.3, 1)',
                  }
                : undefined
            }
          >
            <div className="animate-hero-title-in">
              <div
                className="hero-poster-distress-mask hero-poster-scale inline-block w-full origin-top"
                style={{
                  filter: 'drop-shadow(0 18px 36px rgba(0, 0, 0, 0.78))',
                }}
              >
                <div className="select-none flex w-full flex-col items-center justify-center gap-1 uppercase sm:gap-1.5 lg:flex-row lg:gap-0 lg:whitespace-nowrap">
                  <span className="inline-flex items-baseline leading-[0.8]">
                    {'NEXUS'.split('').map((char, idx) => (
                      <span
                        key={`nexus-${idx}`}
                        className="hero-wave-letter"
                        style={{ animationDelay: `${1.05 + idx * 0.09}s` }}
                      >
                        <span className="font-hero-poster hero-gold-sheen-layer inline-block text-[clamp(3.3rem,15.5vw,5.3rem)] leading-[0.8] tracking-[0.015em] md:text-[clamp(4.1rem,18.2vw,7.4rem)] lg:text-[clamp(6.4rem,14.8vw,17rem)]">
                          {char}
                        </span>
                      </span>
                    ))}
                  </span>
                  <span
                    className="hidden shrink-0 lg:inline-block lg:w-[clamp(2.2rem,4.2vw,5.2rem)]"
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-baseline leading-[0.8]">
                    {'ARCADE'.split('').map((char, idx) => (
                      <span
                        key={`arcade-${idx}`}
                        className="hero-wave-letter"
                        style={{ animationDelay: `${1.58 + idx * 0.09}s` }}
                      >
                        <span className="font-hero-poster hero-gold-sheen-layer inline-block text-[clamp(3.3rem,15.5vw,5.3rem)] leading-[0.8] tracking-[0.015em] md:text-[clamp(4.1rem,18.2vw,7.4rem)] lg:text-[clamp(6.4rem,14.8vw,17rem)]">
                          {char}
                        </span>
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Accessible H1 for screen readers & SEO without duplicating visual layer */}
        <h1 className="sr-only">NEXUS ARCADE — Curated Browser Gaming Platform</h1>

        {/* LAYER 3 (z-index: 3): Commanding character cutout anchored to bottom: 0 behind the frosted-glass bar */}
        <div
          className="animate-hero-char-rise pointer-events-none absolute bottom-0 left-1/2 z-[3] h-[56svh] max-h-[980px] -translate-x-1/2 md:h-[92vh]"
        >
          <div
            className="flex h-full items-end justify-center"
            style={
              parallaxEnabled
                ? {
                    transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 12}px, 0)`,
                    transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  }
                : undefined
            }
          >
            {!heroCharFailed && activeCharSrc ? (
              <img
                src={activeCharSrc}
                alt="NEXUS ARCADE cyber vanguard character"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onError={() => setHeroCharFailed(true)}
                className="animate-hero-char-float h-full w-auto max-w-none object-contain object-bottom"
                style={{
                  filter: 'drop-shadow(0 24px 48px rgba(0, 0, 0, 0.65))',
                }}
              />
            ) : null}
          </div>
        </div>

        {/* Mobile-only dark readability scrim behind hero text columns */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[3] h-[60%] bg-gradient-to-t from-[#0A0A0D]/95 via-[#0A0A0D]/62 to-transparent md:hidden"
        />

        {/* Left & Right Framing Editorial Columns (z-index: 4) */}
        <div className="relative z-[4] mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-end px-5 pt-[31svh] pb-5 sm:px-10 md:pt-28 md:pb-[210px] lg:flex-row lg:items-end lg:justify-between lg:pb-[132px]">
          {/* Left Framing Column */}
          <div className="animate-hero-left max-w-md space-y-2.5 md:space-y-3.5 lg:mb-6">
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
                  background: 'var(--accent-emerald)',
                  boxShadow: '0 0 14px var(--accent-emerald-glow)',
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
                className="font-mono btn-kinetic btn-spring group inline-flex min-h-[44px] cursor-pointer items-center gap-3 border border-[#C9B38C]/65 bg-[#0A0A0D]/55 px-6 text-[11px] font-medium tracking-[0.2em] whitespace-nowrap text-[#F5F2EB] uppercase backdrop-blur-md hover:border-[#7E57A6] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_24px_rgba(126,87,166,0.42)]"
              >
                Explore Library
                <ArrowRight className="animate-arrow-nudge h-3.5 w-3.5 text-[#A584C8] transition-colors group-hover:text-[#0A0A0D]" />
              </button>
            </div>
          </div>

          {/* Right Framing Column (no auto-scroll toggle on Hero) */}
          <div className="animate-hero-right mt-5 max-w-xs space-y-1.5 md:mt-8 md:space-y-3 lg:mt-0 lg:mb-6 lg:text-right">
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
          className="animate-hero-deck hero-deck-pos relative z-[4] mx-auto mb-5 max-w-[1440px] md:absolute md:bottom-[18px] md:left-1/2 md:mx-0 md:mb-0 md:-translate-x-1/2"
        >
          <div className="hero-glass-deck sheen-sweep relative overflow-hidden px-4 py-3 sm:px-7 sm:py-4 md:px-5 md:py-3.5">
            {/* Animated gold-to-purple top edge beam highlight */}
            <span
              aria-hidden="true"
              className="beam-divider pointer-events-none absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r from-[#7E57A6]/25 via-[#E6D5B8]/75 to-[#7E57A6]/80"
              style={{ boxShadow: '0 0 16px rgba(126, 87, 166, 0.35)' }}
            />

            {/* Subtle beveled corner notch accents (champagne gold & hair purple) */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-3.5 w-3.5 rounded-tl-[14px] border-t border-l border-[#E6D5B8]/60"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 right-0 h-3.5 w-3.5 rounded-tr-[14px] border-t border-r border-[#A584C8]/75"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-[14px] border-b border-l border-[#A584C8]/55"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-0 bottom-0 h-3.5 w-3.5 rounded-br-[14px] border-r border-b border-[#E6D5B8]/55"
            />

            <div className="relative z-10 flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:flex-nowrap lg:items-center lg:gap-5">
              <div className="grid min-w-0 flex-1 grid-cols-1 gap-3.5 md:grid-cols-3 md:gap-0 md:divide-x md:divide-[#7E57A6]/25">
                {/* Stat Module 1: Radar / Wireframe */}
                <div className="group flex min-w-0 items-center gap-3 md:pr-4 lg:gap-3.5 lg:pr-5">
                  <div className="hero-icon-orb animate-orb-pulse icon-spring flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#A584C8]">
                    <Globe className="h-5 w-5" strokeWidth={1.65} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display tabular-nums text-[16px] font-semibold tracking-[0.06em] text-[#F5F2EB] xl:text-[19px]">
                        {String(games.length).padStart(2, '0')}
                      </span>
                      <span className="text-[#7E57A6]/70" aria-hidden="true">·</span>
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
                <div className="group flex min-w-0 items-center gap-3 md:px-4 lg:gap-3.5 lg:px-5">
                  <div className="hero-icon-orb animate-orb-pulse icon-spring flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#A584C8]" style={{ animationDelay: '0.6s' }}>
                    <Gamepad2 className="h-5 w-5" strokeWidth={1.65} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display text-[16px] font-semibold tracking-[0.06em] text-[#F5F2EB] xl:text-[19px]">
                        INSTANT
                      </span>
                      <span className="text-[#7E57A6]/70" aria-hidden="true">·</span>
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
                <div className="group flex min-w-0 items-center gap-3 md:pl-4 lg:gap-3.5 lg:pl-5">
                  <div className="hero-icon-orb animate-orb-pulse icon-spring flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#A584C8]" style={{ animationDelay: '1.2s' }}>
                    <Layers className="h-5 w-5" strokeWidth={1.65} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
                      <span className="font-display text-[15px] font-semibold tracking-[0.05em] text-[#F5F2EB] xl:text-[18px]">
                        CROSS-DEVICE
                      </span>
                      <span className="text-[#7E57A6]/70" aria-hidden="true">·</span>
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
                className="btn-kinetic btn-spring animate-float-slow flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center self-end rounded-full border border-[#C9B38C]/55 bg-[#0A0A0D]/60 text-[#A584C8] shadow-[0_0_20px_rgba(126,87,166,0.28)] hover:border-[#7E57A6] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_28px_rgba(126,87,166,0.58)] lg:self-center"
              >
                <ArrowRight className="h-4.5 w-4.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================================
          TRANSITION STRIP: MARQUEE TICKER, PLATFORM HIGHLIGHTS & MANIFESTO
          (Strictly below Hero; excluded from chapterRefs so Hero & auto-scroll
           behavior remain untouched.)
          ================================================================== */}
      <section
        aria-label="Platform highlights"
        className="transition-strip animate-transition-ready relative z-[5] w-full overflow-x-clip bg-[#0A0A0D]"
      >
        {/* Seamless top ambient blend from hero bottom edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-12 h-12 bg-gradient-to-t from-[#0A0A0D] to-transparent"
        />

        {/* 1. Infinite Auto-Scrolling Marquee Ticker (Edge-to-Edge, pauses on hover, scroll-velocity boosted) */}
        <div className="marquee-viewport py-3.5 sm:py-4">
          <div ref={marqueeTrackRef} className="marquee-track">
            <div className="marquee-group">
              {MARQUEE_ITEMS.map((item, idx) => (
                <span key={`m1-${item}`} className="inline-flex items-center whitespace-nowrap">
                  <span
                    className={`font-mono text-[11px] font-medium tracking-[0.26em] uppercase sm:text-xs ${
                      idx % 2 === 0 ? 'text-[#C9B38C]' : 'text-[#B89B6A]'
                    }`}
                  >
                    {item}
                  </span>
                  <span
                    aria-hidden="true"
                    className="animate-diamond-sync mx-6 text-[11px] text-[#4DB6AC] sm:mx-8 sm:text-xs"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
            <div className="marquee-group" aria-hidden="true">
              {MARQUEE_ITEMS.map((item, idx) => (
                <span key={`m2-${item}`} className="inline-flex items-center whitespace-nowrap">
                  <span
                    className={`font-mono text-[11px] font-medium tracking-[0.26em] uppercase sm:text-xs ${
                      idx % 2 === 0 ? 'text-[#C9B38C]' : 'text-[#B89B6A]'
                    }`}
                  >
                    {item}
                  </span>
                  <span className="animate-diamond-sync mx-6 text-[11px] text-[#4DB6AC] sm:mx-8 sm:text-xs">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 2. Compact "Platform Highlights" Strip (4 minimal blocks, staggered blur-to-sharp reveal + count-up) */}
        <div ref={highlightsRef} className="w-full border-b border-white/[0.06]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 lg:grid-cols-4">
            {PLATFORM_HIGHLIGHTS.map((block, idx) => {
              const displayValue =
                block.target === null
                  ? block.value
                  : `${String(highlightCounts[idx as 0 | 1]).padStart(block.pad, '0')}${block.suffix}`;
              return (
                <div
                  key={block.label}
                  style={{ transitionDelay: `${idx * 105}ms` }}
                  className={`transition-highlight-item highlight-reveal flex flex-col items-center justify-center px-3 py-5 text-center sm:px-6 sm:py-7 ${
                    highlightsVisible ? 'is-visible' : ''
                  } ${idx % 2 === 1 ? 'border-l border-white/[0.06]' : ''} ${
                    idx >= 2 ? 'border-t border-white/[0.06] lg:border-t-0 lg:border-l' : ''
                  }`}
                >
                  <span className="transition-highlight-value font-display tabular-nums text-lg font-semibold tracking-[0.06em] text-[#C9B38C] sm:text-2xl md:tracking-[0.08em] lg:text-[1.7rem]">
                    {displayValue}
                  </span>
                  <span className="transition-highlight-label font-mono mt-1.5 text-[9.5px] font-medium tracking-[0.14em] text-[#F5F2EB]/85 uppercase sm:text-[10.5px] md:tracking-[0.18em]">
                    {block.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Short Manifesto / Vibe Line (Kinetic word-by-word masked bottom reveal) */}
        <div
          ref={manifestoRef}
          className={`mx-auto max-w-3xl px-5 py-6 text-center sm:px-6 sm:py-8 ${
            manifestoVisible ? 'manifesto-visible' : ''
          }`}
        >
          <div
            aria-hidden="true"
            className="mx-auto mb-4 flex items-center justify-center gap-3"
          >
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#26A69A]/70 sm:w-14" />
            <span className="animate-diamond-sync text-[10px] text-[#4DB6AC]">✦</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#26A69A]/70 sm:w-14" />
          </div>
          <p className="text-balance text-sm font-light leading-relaxed tracking-[0.01em] text-[#F5F2EB]/85 sm:text-[15.5px]">
            {MANIFESTO_WORDS.map((word, idx) => (
              <span key={`${word}-${idx}`} className="manifesto-word-mask">
                <span
                  className="manifesto-word"
                  style={{ transitionDelay: `${idx * 34}ms` }}
                >
                  {word}
                </span>
              </span>
            ))}
          </p>
        </div>

        {/* Seamless bottom ambient fade into Chapter 1 game preview */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-b from-transparent to-[#0A0A0D]"
        />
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
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current !== null) {
                const delta = e.changedTouches[0].clientX - touchStartX.current;
                if (Math.abs(delta) > 48) stepSlide(game.id, delta < 0 ? 1 : -1);
              }
              touchStartX.current = null;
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

            {/* Mobile-only lower scrim for crisp text legibility on portrait phones */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[62%] bg-gradient-to-t from-[#0A0A0D]/92 via-[#0A0A0D]/55 to-transparent md:hidden"
            />

            {/* Understated Editorial Typography inside Softly Faded Lower-Left Zone */}
            <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-5 pt-24 pb-20 sm:px-10 md:gap-8 md:pt-28 md:pb-14 lg:flex-row lg:items-end lg:justify-between lg:pb-16">
              <ScrollReveal variant="left" className="max-w-2xl space-y-4">
                {/* Unboxed metadata line */}
                <div className="font-mono flex flex-wrap items-center gap-3 text-[11px] tracking-[0.22em] uppercase">
                  <span className="tabular-nums text-[#E6D5B8]">
                    {String(chapterNum).padStart(2, '0')} / {String(games.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true" className="text-[#7E57A6]/70">
                    ·
                  </span>
                  <span className="badge-emerald-tag rounded-full px-2.5 py-0.5 text-[10px]">
                    {game.genre}
                  </span>
                  <span aria-hidden="true" className="text-[#7E57A6]/70">
                    ·
                  </span>
                  {isPlayable ? (
                    <span className="badge-emerald-live inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px]">
                      <span className="live-dot-pulse h-1.5 w-1.5 rounded-full bg-[#7E57A6] shadow-[0_0_10px_rgba(126,87,166,0.9)]" aria-hidden="true" />
                      Live Now
                    </span>
                  ) : (
                    <span className="text-[#9C978E]">Coming Soon</span>
                  )}
                </div>

                <h2 className="font-display text-balance text-3xl font-semibold tracking-[0.06em] text-[#F5F2EB] drop-shadow-[0_6px_22px_rgba(0,0,0,0.85)] sm:text-5xl lg:text-6xl">
                  {game.title}
                </h2>

                <p className="max-w-xl text-sm font-light leading-relaxed text-[#E6D5B8]/88 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-base">
                  {game.description}
                </p>

                {/* Unboxed control tags separated by middots */}
                <div className="font-mono flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] tracking-[0.18em] text-[#E6D5B8]/75 uppercase">
                  {game.tags.map((tag, ti) => (
                    <span key={tag} className="inline-flex items-center gap-2.5">
                      {ti > 0 && <span aria-hidden="true" className="text-[#7E57A6]/70">·</span>}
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
                    className={`font-mono btn-kinetic inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 px-7 text-[11px] font-medium tracking-[0.22em] whitespace-nowrap uppercase ${
                      isPlayable
                        ? 'border border-[#C9B38C] bg-[#C9B38C] text-[#0A0A0D] hover:border-[#7E57A6] hover:bg-[#E6D5B8] hover:shadow-[0_0_24px_rgba(126,87,166,0.46)]'
                        : 'border border-[#C9B38C]/60 bg-[#0A0A0D]/55 text-[#E6D5B8] backdrop-blur-md hover:border-[#7E57A6] hover:bg-[#C9B38C] hover:text-[#0A0A0D] hover:shadow-[0_0_22px_rgba(126,87,166,0.38)]'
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
                    className="font-mono group inline-flex cursor-pointer items-center gap-2 border-b border-[#7E57A6]/50 pb-1 text-[11px] tracking-[0.2em] text-[#C9B38C] uppercase transition-colors hover:border-[#A584C8] hover:text-[#F5F2EB]"
                  >
                    Preview Details
                    <ArrowRight className="animate-arrow-nudge h-3.5 w-3.5 text-[#A584C8] transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </ScrollReveal>

              {/* Minimal Horizontal Slide Indicator (1 · 2  |  1/2) + Purple Progress Hairline */}
              <ScrollReveal variant="right" delayMs={120} className="flex w-full max-w-[260px] flex-col gap-3">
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
                            ? 'text-[#A584C8]'
                            : 'text-[#9C978E]/60 hover:text-[#F5F2EB]'
                        }`}
                      >
                        {activeSlide === slot && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-[#7E57A6] shadow-[0_0_10px_rgba(126,87,166,0.92)]"
                          />
                        )}
                        {slot + 1}
                      </button>
                    ))}
                    <span aria-hidden="true" className="text-[#7E57A6]/65">·</span>
                    <span className="font-mono tabular-nums text-[10px] tracking-[0.16em] text-[#9C978E]">
                      {activeSlide + 1}/2
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => stepSlide(game.id, -1)}
                      aria-label={`Previous image for ${game.title}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/30 text-[#C9B38C] transition-all hover:border-[#7E57A6] hover:text-[#A584C8] hover:shadow-[0_0_14px_rgba(126,87,166,0.42)]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => stepSlide(game.id, 1)}
                      aria-label={`Next image for ${game.title}`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/30 text-[#C9B38C] transition-all hover:border-[#7E57A6] hover:text-[#A584C8] hover:shadow-[0_0_14px_rgba(126,87,166,0.42)]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Emerald teal hairline progress track */}
                <div className="grid grid-cols-2 gap-2">
                  {([0, 1] as const).map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setSlide(game.id, slot)}
                      aria-label={`Jump to slide ${slot + 1}`}
                      className="h-[2.5px] w-full cursor-pointer overflow-hidden rounded-full bg-[#C9B38C]/18"
                    >
                      {activeSlide === slot && isCurrent && isRunning ? (
                        <span
                          key={`${game.id}-${slot}-${progressTick}`}
                          style={{ animationDuration: `${SLIDE_DURATION_MS}ms` }}
                          className="animate-slide-progress block h-full w-full bg-gradient-to-r from-[#3A2749] via-[#7E57A6] to-[#A584C8] shadow-[0_0_8px_rgba(126,87,166,0.65)]"
                        />
                      ) : activeSlide === slot ? (
                        <span className="block h-full w-full bg-gradient-to-r from-[#7E57A6] to-[#A584C8] shadow-[0_0_8px_rgba(126,87,166,0.55)]" />
                      ) : activeSlide > slot ? (
                        <span className="block h-full w-full bg-[#7E57A6]/70" />
                      ) : null}
                    </button>
                  ))}
                </div>
              </ScrollReveal>
            </div>
          </section>
        );
      })}
    </div>
  );
}
