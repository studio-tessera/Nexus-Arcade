/**
 * ============================================================================
 * NEXUS ARCADE — CENTRALIZED GAME LIBRARY & FLAGSHIP CONFIGURATION
 * ============================================================================
 * HOW TO SWAP THE HERO CHARACTER CUTOUT:
 *   Change `HERO_CONFIG.heroCharacterImage` below (or edit it directly inside
 *   the passcode-protected Admin Panel). Transparent PNGs blend seamlessly in
 *   front of the display title, and dark-background portraits merge via soft
 *   edge masks and light blending.
 *
 * HOW TO ADD A NEW GAME:
 *   Add one entry to `gamesData` below. Home showcase chapters, Games library,
 *   Command Palette, and Admin Panel read automatically from this array.
 */

export type GameStatus = 'live' | 'coming-soon';

export type GenreCategory =
  | 'All'
  | 'Action'
  | 'Arcade'
  | 'Sports'
  | 'Story'
  | 'Runner';

export interface GameEntry {
  id: string;
  title: string;
  genre: string;
  filterGenres: Exclude<GenreCategory, 'All'>[];
  tags: string[];
  description: string;
  longDescription: string;
  coverImage: string;
  /** 2 distinct preview slots [img1, img2] for full-screen Home chapters */
  previewImages: [string, string];
  previewVideo: string;
  gameUrl: string;
  status: GameStatus;
  controls: string;
  featured: boolean;
  accent?: 'gold' | 'bronze';
  /** Applies subtle obsidian-and-gold tone harmonization for legacy artwork */
  warmGrade?: boolean;
  isCustom?: boolean;
}

/**
 * Hero layered poster asset configuration.
 * Replace `heroCharacterImage` with your own transparent black-and-gold PNG anytime.
 */
export const HERO_CONFIG = {
  heroBackdropImage: './src/assets/images/hero_obsidian_backdrop_1798001036539.jpg',
  heroCharacterImage: './assets/aistudio/hero_character_orig.webp',
};

/**
 * Default passcode for the Admin Panel lock icon in the navigation bar.
 * CHANGE THIS VALUE before deploying publicly.
 */
export const ADMIN_PASSCODE = '1234';

export const GENRE_FILTERS: GenreCategory[] = [
  'All',
  'Arcade',
  'Action',
  'Sports',
  'Runner',
  'Story',
];

export const gamesData: GameEntry[] = [
  {
    id: 'super-mario',
    title: 'Super Mario',
    genre: 'Arcade / Platformer',
    filterGenres: ['Arcade'],
    tags: ['Keyboard + Touch', 'Precision Physics'],
    description:
      'Elevated stone sky-islands with tuned jump arcs and responsive touch controls.',
    longDescription:
      'Sprint, chain double-jumps, and traverse suspended skyward ruins engineered for instant browser play. Tuned with crisp frame timing, full desktop keyboard bindings, and an adaptive touch layout for phones and iPads.',
    coverImage: './src/assets/images/super_mario_preview_1.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/super_mario_preview_hero_1.jpg',
      './src/assets/images/super_mario_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://kingdomsurvivortp.netlify.app/',
    status: 'live',
    controls: 'Arrow Keys / WASD Move · Space Jump · Touch Pad',
    featured: true,
    accent: 'gold',
  },
  {
    id: 'highway-runner',
    title: 'Highway Runner',
    genre: 'Arcade / Endless Runner',
    filterGenres: ['Arcade', 'Runner'],
    tags: ['Reflex', 'Mobile Ready'],
    description:
      'Carve elevated nocturnal expressways and chain overdrive boost gates.',
    longDescription:
      'Pilot an obsidian hover-bike across gilded skyline highways stretching toward a warm twilight horizon. Thread shifting barriers, trigger velocity boosts, and push personal distance records with instant restarts.',
    coverImage: './src/assets/images/highway_runner_preview_1.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/highway_runner_preview_hero_1.jpg',
      './src/assets/images/highway_runner_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://top-players.github.io/Highway-Runner/',
    status: 'live',
    controls: 'Left / Right or Swipe Steer · Up Boost · Down Slide',
    featured: true,
    accent: 'bronze',
  },
  {
    id: 'air-hockey',
    title: 'Air Hockey',
    genre: 'Arcade / Sports',
    filterGenres: ['Arcade', 'Sports'],
    tags: ['PvP', '3 AI Tiers', 'Practice + Handcam'],
    description:
      'Precision table duels with local PvP, 3 AI tiers, practice mode, and handcam tracking.',
    longDescription:
      'Compete in local 2-player PvP matches, sharpen bank shots in Practice Mode, climb three calibrated AI difficulty tiers (Rookie, Pro, Apex), or activate real-time MediaPipe webcam hand tracking to play with natural hand motion.',
    coverImage: './src/assets/images/cover_hockey_gold_1798001040272.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/air_hockey_preview_1.jpg',
      './src/assets/images/air_hockey_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://tamannaprakashh.github.io/Air-Hockey/',
    status: 'live',
    controls: 'Mouse / Touch Striker · WASD (P2) · Optional Handcam Mode',
    featured: true,
    accent: 'gold',
  },
  {
    id: 'ironman-rise-of-stark',
    title: 'Ironman: Rise of Stark',
    genre: 'Action / 3D Sci-Fi',
    filterGenres: ['Action'],
    tags: ['Suit Garage', 'Open City', '3D'],
    description:
      'Tune modular flight armor in the hangar, then patrol an open skyline.',
    longDescription:
      'Configure thruster balance, shielding, and chassis output inside an interactive 3D suit bay before ascending into a nocturnal city sandbox. Built for fluid WebGL flight directly in desktop and iPad browsers.',
    coverImage: './src/assets/images/cover_exosuit_gold_1798001037462.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/cover_exosuit_gold_1798001037462.jpg',
      './src/assets/images/ironman_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://ironmanriseofstark.netlify.app',
    status: 'live',
    controls: 'WASD + Mouse Flight · Space Ascend · Shift Overdrive',
    featured: true,
    accent: 'gold',
  },
  {
    id: 'divyayudh',
    title: 'Divyayudh',
    genre: 'Action / Mythology',
    filterGenres: ['Action'],
    tags: ['Epic Combat', 'Boss Duels'],
    description:
      'Wield celestial astras and timed mandala parries against mythic guardians.',
    longDescription:
      'Command radiant geometric bows, protective mandala rings, and precision parry counters across shattered obsidian arenas. Built around measured hitstop impact, clear attack telegraphs, and escalating boss phases.',
    coverImage: './src/assets/images/cover_divyayudh_mythic_1797996614850.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/divyayudh_preview_1.jpg',
      './src/assets/images/divyayudh_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://tamannaprakashh.github.io/Divyayudh/',
    status: 'live',
    controls: 'WASD Move · Mouse Aim / Click Strike · Shift Dash · E Burst',
    featured: true,
    accent: 'gold',
  },
  {
    id: 'diary-of-a-not-so-popular-kid',
    title: 'The Diary of a Not So Popular Kid',
    genre: 'Story / Interactive',
    filterGenres: ['Story'],
    tags: ['Narrative Choice', 'Touch Friendly'],
    description:
      'Late-night journal choices that reshape friendships and unlock endings.',
    longDescription:
      'An atmospheric interactive fiction anthology covering one unforgettable semester. Every margin note and hallway decision branches the narrative, uncovers hidden diary entries, and unlocks multiple endings.',
    coverImage: './src/assets/images/cover_diary_story_1797996617017.jpg',
    // Replace these 2 slots with custom screenshots anytime
    previewImages: [
      './src/assets/images/cover_diary_story_1797996617017.jpg',
      './src/assets/images/diary_preview_2.jpg',
    ],
    previewVideo: '',
    gameUrl: 'https://thediaryofawimpykid.netlify.app',
    status: 'live',
    controls: 'Click / Tap Choices · Space Advance · Keys 1–4',
    featured: false,
    accent: 'bronze',
  },
];

export interface UpdateEntry {
  id: string;
  date: string;
  category: string;
  release: string;
  title: string;
  summary: string;
}

export const NEWS_UPDATES: UpdateEntry[] = [
  {
    id: 'obsidian-edition',
    date: 'December 2026',
    category: 'Design Edition',
    release: 'Edition 4.0',
    title: 'Obsidian & Gold flagship redesign with layered hero depth',
    summary:
      'Transitioned NEXUS ARCADE into a restrained dark-gold showcase with Cinzel typography, seamless edge-dissolved imagery across every page, a parallax 3-layer opening poster, and streamlined navigation.',
  },
  {
    id: 'air-hockey-cv',
    date: 'December 2026',
    category: 'New Title',
    release: 'Edition 3.6',
    title: 'Air Hockey joins the lineup with 3 AI tiers and Handcam',
    summary:
      'Added full browser-native Air Hockey featuring local PvP, Practice Mode, calibrated Rookie, Pro, and Apex AI opponents, and optional MediaPipe webcam hand-tracking support.',
  },
  {
    id: 'divyayudh-tuning',
    date: 'November 2026',
    category: 'Game Devlog',
    release: 'Edition 3.2',
    title: 'Divyayudh parry timing and telegraph clarity',
    summary:
      'Refined astral strike silhouettes and radial parry windows so boss encounters remain effortless to read across widescreen monitors and iPads.',
  },
  {
    id: 'player-theater',
    date: 'October 2026',
    category: 'Player Framework',
    release: 'Edition 2.8',
    title: 'Theater Mode, instant reload, and fullscreen playback',
    summary:
      'Upgraded the embedded HTML5 iframe player with distraction-free Theater Mode, boot transition, Recently Played memory, and external tab fallback.',
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'browser-play',
    question: 'Do I need to download or install anything to play?',
    answer:
      'No installs or store downloads are required. Every live game launches directly inside the embedded HTML5 player with Fullscreen, Theater Mode, and instant reload controls.',
  },
  {
    id: 'mobile-ipad',
    question: 'Does NEXUS ARCADE support phones and iPads?',
    answer:
      'Yes. Layouts, navigation, preview swipe gestures, and compatible game controls adapt gracefully across phone portrait, iPad portrait and landscape, and widescreen desktop displays.',
  },
  {
    id: 'handcam-tracking',
    question: 'How does webcam and handcam control work in Air Hockey?',
    answer:
      'Air Hockey includes optional browser-based MediaPipe computer-vision hand tracking. When enabled with camera permission, your hand guides the striker in real time—or you can switch seamlessly to mouse, touch, or keyboard play.',
  },
  {
    id: 'upcoming-links',
    question: 'When will Coming Soon titles become playable?',
    answer:
      'Each entry is being finalized for standalone web hosting. Once a live URL is added in the Admin Panel and switched to Live, the title unlocks immediately across the showcase and library.',
  },
  {
    id: 'auto-scroll',
    question: 'Can I pause or jump between chapters in the Home showcase?',
    answer:
      'Yes. Click the arrow button on the Hero glass bar to begin the 2-slide auto-scrolling showcase across Games 1–6. You can pause or resume anytime via the floating control while inside the game chapters, hover or touch any chapter to pause, or scroll back to the Hero to stop automatically.',
  },
];

export const CREATOR_STACK = [
  { name: 'HTML5', role: 'Web Core' },
  { name: 'CSS3', role: 'Visual Craft' },
  { name: 'JavaScript', role: 'Interactive Logic' },
  { name: 'Python', role: 'AI & Automation' },
  { name: 'Three.js', role: '3D WebGL' },
  { name: 'MediaPipe', role: 'Handcam Vision' },
  { name: 'Firebase', role: 'Cloud Architecture' },
  { name: 'Gemini API', role: 'AI Experiences' },
];
