import { useState } from 'react';
import type { GameEntry } from '../data/games';

interface GameArtworkProps {
  game: GameEntry;
  slideIndex?: 0 | 1;
  className?: string;
  eager?: boolean;
  /** Seamlessly dissolves edges into #0A0A0D via multi-directional gradient masks */
  mergeMode?: 'full' | 'card' | 'banner' | 'none';
}

const LEGACY_TINTED_ASSETS = new Set([
  '/src/assets/images/cover_divyayudh_mythic_1797996614850.jpg',
  '/src/assets/images/cover_diary_story_1797996617017.jpg',
  './src/assets/images/cover_divyayudh_mythic_1797996614850.jpg',
  './src/assets/images/cover_diary_story_1797996617017.jpg',
]);

/**
 * Full-bleed game visual renderer with universal obsidian edge-merging and
 * warm obsidian/champagne-gold SVG fallback scenes for empty preview slots.
 */
export function GameArtwork({
  game,
  slideIndex = 0,
  className = '',
  eager = false,
  mergeMode = 'card',
}: GameArtworkProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const rawSrc =
    (game.previewImages && game.previewImages[slideIndex]?.trim()) ||
    (slideIndex === 0 ? game.coverImage?.trim() : '') ||
    '';

  const hasValidImage = Boolean(rawSrc) && failedSrc !== rawSrc;
  const applyGoldGrade = Boolean(game.warmGrade) || LEGACY_TINTED_ASSETS.has(rawSrc);

  const mergeOverlayClass =
    mergeMode === 'full'
      ? 'chapter-merge-overlay'
      : mergeMode === 'card'
        ? 'card-merge-overlay'
        : mergeMode === 'banner'
          ? 'banner-merge-overlay'
          : '';

  return (
    <div className={`relative overflow-hidden bg-[#0A0A0D] ${className}`}>
      {hasValidImage ? (
        <img
          src={rawSrc}
          alt={`${game.title} preview ${slideIndex + 1}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(rawSrc)}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] ${
            applyGoldGrade ? 'warm-gold-grade' : ''
          }`}
        />
      ) : (
        <ObsidianGoldScene game={game} slideIndex={slideIndex} />
      )}

      {/* Subtle warm bronze atmospheric glaze to unify contrast */}
      {applyGoldGrade && hasValidImage && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#0A0A0D]/40 via-[#8C7248]/14 to-[#C9B38C]/10 mix-blend-color"
        />
      )}

      {/* Universal multi-directional seamless merge into #0A0A0D */}
      {mergeOverlayClass && (
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${mergeOverlayClass}`} />
      )}
    </div>
  );
}

function ObsidianGoldScene({ game, slideIndex }: { game: GameEntry; slideIndex: 0 | 1 }) {
  const gold = '#C9B38C';
  const light = '#E6D5B8';
  const bronze = '#8C7248';

  if (game.id === 'air-hockey') {
    return <AirHockeyGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }
  if (game.id === 'ironman-rise-of-stark') {
    return <ExosuitGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }
  if (game.id === 'highway-runner') {
    return <HighwayGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }
  if (game.id === 'divyayudh') {
    return <MandalaGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }
  if (game.id === 'super-mario') {
    return <RuinsGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }
  if (game.id === 'diary-of-a-not-so-popular-kid') {
    return <JournalGoldScene slideIndex={slideIndex} gold={gold} light={light} bronze={bronze} />;
  }

  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="g-fallback" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor={bronze} stopOpacity="0.28" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#g-fallback)" />
      <circle cx="640" cy="360" r="210" fill="none" stroke={gold} strokeOpacity="0.32" strokeWidth="1.2" />
      <polygon points="640,180 820,360 640,540 460,360" fill="none" stroke={light} strokeOpacity="0.45" strokeWidth="1.4" />
    </svg>
  );
}

function AirHockeyGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="ah-glow" cx="54%" cy="46%" r="56%">
          <stop offset="0%" stopColor={bronze} stopOpacity="0.32" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#ah-glow)" />
      {slideIndex === 1 ? (
        <g>
          <rect x="170" y="130" width="940" height="460" rx="22" fill="#121216" stroke={gold} strokeOpacity="0.42" strokeWidth="1.6" />
          <line x1="640" y1="130" x2="640" y2="590" stroke={bronze} strokeOpacity="0.55" strokeWidth="1.4" strokeDasharray="12 10" />
          <circle cx="640" cy="360" r="90" fill="none" stroke={gold} strokeOpacity="0.5" strokeWidth="1.6" />
          <polyline points="270,320 620,170 930,420 1090,360" fill="none" stroke={light} strokeOpacity="0.65" strokeWidth="2.2" strokeDasharray="12 8" />
          <circle cx="620" cy="170" r="16" fill={light} fillOpacity="0.88" />
          <g transform="translate(930 420)">
            <circle r="52" fill="none" stroke={gold} strokeWidth="1.4" strokeDasharray="8 6" />
            <circle r="18" fill={gold} fillOpacity="0.85" />
          </g>
        </g>
      ) : (
        <g>
          {[0, 1, 2].map((tier) => (
            <g key={tier} transform={`translate(${245 + tier * 270} 230)`}>
              <rect width="230" height="260" fill="#121216" fillOpacity="0.8" stroke={tier === 2 ? light : bronze} strokeOpacity={tier === 2 ? 0.65 : 0.45} strokeWidth="1.3" />
              <circle cx="115" cy="128" r={36 + tier * 10} fill="none" stroke={gold} strokeOpacity="0.48" strokeWidth="1.3" />
              <circle cx="115" cy="128" r="8" fill={tier === 2 ? light : gold} />
              <line x1="40" y1="210" x2={90 + tier * 50} y2="210" stroke={tier === 2 ? light : gold} strokeWidth="2.2" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}

function ExosuitGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="exo-glow" cx="55%" cy="44%" r="54%">
          <stop offset="0%" stopColor={gold} stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#exo-glow)" />
      {slideIndex === 1 ? (
        <g>
          <g fill="#121216" stroke={bronze} strokeOpacity="0.3" strokeWidth="1">
            <rect x="110" y="210" width="110" height="510" />
            <rect x="260" y="135" width="130" height="585" />
            <rect x="850" y="170" width="125" height="550" />
            <rect x="1010" y="105" width="150" height="615" />
          </g>
          <path d="M80 600 Q540 340 1240 130" fill="none" stroke={light} strokeOpacity="0.65" strokeWidth="2.4" />
          <path d="M120 630 Q580 390 1240 175" fill="none" stroke={bronze} strokeOpacity="0.55" strokeWidth="1.2" strokeDasharray="12 10" />
        </g>
      ) : (
        <g transform="translate(640 355)">
          <circle r="220" fill="none" stroke={bronze} strokeOpacity="0.4" strokeWidth="1.2" />
          <polygon points="0,-240 208,-120 208,120 0,240 -208,120 -208,-120" fill="none" stroke={gold} strokeOpacity="0.48" strokeWidth="1.4" />
          <polygon points="0,-160 138,-80 138,80 0,160 -138,80 -138,-80" fill="#121216" fillOpacity="0.7" stroke={light} strokeOpacity="0.35" strokeWidth="1" />
          <polygon points="0,-38 30,8 0,48 -30,8" fill={light} fillOpacity="0.72" />
          <line x1="-260" y1="0" x2="260" y2="0" stroke={gold} strokeOpacity="0.22" strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

function HighwayGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="hw-sun" cx="50%" cy="36%" r="48%">
          <stop offset="0%" stopColor={light} stopOpacity="0.26" />
          <stop offset="55%" stopColor={bronze} stopOpacity="0.12" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#hw-sun)" />
      <polygon points="640,260 1280,720 0,720" fill="#121216" fillOpacity="0.7" />
      <g stroke={slideIndex === 1 ? light : gold} strokeOpacity="0.58" strokeWidth="1.8">
        <line x1="640" y1="260" x2="80" y2="720" />
        <line x1="640" y1="260" x2="360" y2="720" strokeDasharray="24 20" strokeOpacity="0.4" />
        <line x1="640" y1="260" x2="640" y2="720" strokeDasharray="28 18" strokeOpacity="0.32" />
        <line x1="640" y1="260" x2="920" y2="720" strokeDasharray="24 20" strokeOpacity="0.4" />
        <line x1="640" y1="260" x2="1200" y2="720" />
      </g>
      {[0.28, 0.54, 0.8].map((s, i) => (
        <rect
          key={i}
          x={640 - 390 * s}
          y={260 + 210 * s}
          width={780 * s}
          height={18 * s}
          fill="none"
          stroke={i === 1 ? light : bronze}
          strokeOpacity="0.5"
          strokeWidth="1.2"
        />
      ))}
    </svg>
  );
}

function MandalaGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="md-glow" cx="56%" cy="46%" r="52%">
          <stop offset="0%" stopColor={gold} stopOpacity="0.24" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#md-glow)" />
      <g transform="translate(680 355)" fill="none">
        <circle r="245" stroke={gold} strokeOpacity="0.45" strokeWidth="1.4" strokeDasharray="16 10" />
        <circle r="185" stroke={bronze} strokeOpacity="0.38" strokeWidth="1" />
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <rect
            key={deg}
            x="-122"
            y="-122"
            width="244"
            height="244"
            transform={`rotate(${deg + slideIndex * 18})`}
            stroke={deg % 60 === 0 ? light : bronze}
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
        ))}
        <circle r="38" fill="#121216" stroke={light} strokeWidth="2" />
      </g>
    </svg>
  );
}

function RuinsGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="rn-glow" cx="54%" cy="42%" r="55%">
          <stop offset="0%" stopColor={bronze} stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#rn-glow)" />
      {[
        { x: 180, y: 470, w: 220 },
        { x: 450, y: 380, w: 250 },
        { x: 750, y: slideIndex === 2 ? 260 : 320, w: 230 },
        { x: 1010, y: 450, w: 160 },
      ].map((p, i) => (
        <g key={i}>
          <rect x={p.x} y={p.y} width={p.w} height="34" fill="#121216" stroke={i % 2 === 0 ? gold : bronze} strokeOpacity="0.55" strokeWidth="1.3" />
          <line x1={p.x} y1={p.y + 4} x2={p.x + p.w} y2={p.y + 4} stroke={light} strokeOpacity="0.55" strokeWidth="1.5" />
        </g>
      ))}
      <polyline points="290,455 570,355 860,270 1090,425" fill="none" stroke={light} strokeOpacity="0.45" strokeWidth="1.6" strokeDasharray="10 10" />
    </svg>
  );
}

function JournalGoldScene({
  slideIndex,
  gold,
  light,
  bronze,
}: {
  slideIndex: number;
  gold: string;
  light: string;
  bronze: string;
}) {
  return (
    <svg viewBox="0 0 1280 720" className="h-full w-full bg-[#0A0A0D]" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="jr-glow" cx="56%" cy="46%" r="54%">
          <stop offset="0%" stopColor={gold} stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0A0A0D" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="1280" height="720" fill="url(#jr-glow)" />
      <g stroke={gold} strokeOpacity="0.5" strokeWidth="1.5" fill="none">
        <polyline points="240,360 490,220 790,220 1040,165" />
        <polyline points="240,360 490,490 790,360 1040,360" stroke={bronze} strokeOpacity="0.55" />
        <polyline points="490,490 790,525 1040,545" stroke={light} strokeOpacity="0.45" />
      </g>
      {[
        [240, 360], [490, 220], [490, 490], [790, 220], [790, 360], [790, 525], [1040, 165], [1040, 360], [1040, 545],
      ].map(([cx, cy], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={i % 2 === slideIndex % 2 ? 12 : 8}
          fill="#121216"
          stroke={i % 2 === slideIndex % 2 ? light : gold}
          strokeWidth="1.6"
        />
      ))}
    </svg>
  );
}
