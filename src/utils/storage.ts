import type { GameEntry } from '../data/games';

const KEYS = {
  INTRO_SEEN_SESSION: 'nexus_arcade_intro_seen_session',
  INTRO_SEEN_LOCAL: 'nexus_arcade_intro_seen',
  SOUND_MUTED: 'nexus_arcade_sound_muted',
  FAVORITES: 'nexus_arcade_favorites',
  CUSTOM_GAMES: 'nexus_arcade_games_override_v2',
  HERO_CHARACTER: 'nexus_arcade_hero_character_v2',
  NOTIFICATIONS: 'nexus_arcade_notify_emails',
  RECENTLY_PLAYED: 'nexus_arcade_recently_played',
} as const;

const LEGACY_KEYS = [
  'nexus_arcade_games_override',
  'nexus_arcade_hero_character',
] as const;

export function hasSeenIntro(): boolean {
  try {
    return sessionStorage.getItem(KEYS.INTRO_SEEN_SESSION) === '1';
  } catch {
    return false;
  }
}

export function markIntroSeen(): void {
  try {
    sessionStorage.setItem(KEYS.INTRO_SEEN_SESSION, '1');
    localStorage.setItem(KEYS.INTRO_SEEN_LOCAL, '1');
  } catch {
    // Ignore storage errors
  }
}

export function loadMutedPreference(): boolean {
  try {
    const val = localStorage.getItem(KEYS.SOUND_MUTED);
    return val === null ? true : val === '1';
  } catch {
    return true;
  }
}

export function saveMutedPreference(muted: boolean): void {
  try {
    localStorage.setItem(KEYS.SOUND_MUTED, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

export function loadGamesOverride(): GameEntry[] | null {
  try {
    for (const oldKey of LEGACY_KEYS) {
      localStorage.removeItem(oldKey);
    }
    const raw = localStorage.getItem(KEYS.CUSTOM_GAMES);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed as GameEntry[];
  } catch {
    return null;
  }
}

export function saveGamesOverride(games: GameEntry[]): void {
  try {
    localStorage.setItem(KEYS.CUSTOM_GAMES, JSON.stringify(games));
  } catch {
    // Ignore storage errors
  }
}

export function clearGamesOverride(): void {
  try {
    localStorage.removeItem(KEYS.CUSTOM_GAMES);
  } catch {
    // Ignore storage errors
  }
}

export function loadHeroCharacterOverride(): string | null {
  try {
    const val = localStorage.getItem(KEYS.HERO_CHARACTER);
    return val && val.trim() ? val.trim() : null;
  } catch {
    return null;
  }
}

export function saveHeroCharacterOverride(url: string): void {
  try {
    if (url.trim()) {
      localStorage.setItem(KEYS.HERO_CHARACTER, url.trim());
    } else {
      localStorage.removeItem(KEYS.HERO_CHARACTER);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearHeroCharacterOverride(): void {
  try {
    localStorage.removeItem(KEYS.HERO_CHARACTER);
  } catch {
    // Ignore storage errors
  }
}

export interface NotifyMap {
  [gameId: string]: string;
}

export function loadNotifications(): NotifyMap {
  try {
    const raw = localStorage.getItem(KEYS.NOTIFICATIONS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as NotifyMap) : {};
  } catch {
    return {};
  }
}

export function saveNotifications(map: NotifyMap): void {
  try {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function loadRecentlyPlayed(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.RECENTLY_PLAYED);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function saveRecentlyPlayed(ids: string[]): void {
  try {
    localStorage.setItem(KEYS.RECENTLY_PLAYED, JSON.stringify(ids.slice(0, 8)));
  } catch {
    // Ignore storage errors
  }
}

export function clearRecentlyPlayed(): void {
  try {
    localStorage.removeItem(KEYS.RECENTLY_PLAYED);
  } catch {
    // Ignore storage errors
  }
}
