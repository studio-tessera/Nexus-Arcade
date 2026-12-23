import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  CopyPlus,
  Download,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Star,
  Trash2,
  Unlock,
  Upload,
  X,
} from 'lucide-react';
import {
  ADMIN_PASSCODE,
  GENRE_FILTERS,
  HERO_CONFIG,
  type GameEntry,
  type GenreCategory,
} from '../data/games';
import { nexusAudio } from '../utils/audio';
import { GameArtwork } from './GameArtwork';

interface AdminModalProps {
  games: GameEntry[];
  heroCharacterImage: string;
  unlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onSaveGames: (nextGames: GameEntry[]) => void;
  onSaveHeroCharacter: (url: string) => void;
  onResetDefaults: () => void;
  onNotify: (message: string, tone?: 'gold' | 'success' | 'warning' | 'error') => void;
  onClose: () => void;
}

const EDITABLE_GENRES = GENRE_FILTERS.filter(
  (g): g is Exclude<GenreCategory, 'All'> => g !== 'All'
);

function createEmptyGame(): GameEntry {
  return {
    id: `custom-${Date.now()}`,
    title: '',
    genre: 'Arcade / Action',
    filterGenres: ['Arcade', 'Action'],
    tags: ['Browser Play'],
    description: '',
    longDescription: '',
    coverImage: '',
    previewImages: ['', ''],
    previewVideo: '',
    gameUrl: '',
    status: 'coming-soon',
    controls: 'Arrow Keys / WASD · Touch Ready',
    featured: false,
    accent: 'gold',
    isCustom: true,
  };
}

function normalizePreviewImages(raw: unknown, fallbackCover: string): [string, string] {
  if (Array.isArray(raw)) {
    return [
      typeof raw[0] === 'string' ? raw[0] : fallbackCover,
      typeof raw[1] === 'string' ? raw[1] : '',
    ];
  }
  return [fallbackCover, ''];
}

function validateImportedGames(parsed: unknown): GameEntry[] | null {
  if (!Array.isArray(parsed) || parsed.length === 0) return null;
  const cleaned: GameEntry[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    if (typeof obj.id !== 'string' || typeof obj.title !== 'string') return null;
    const coverImage = typeof obj.coverImage === 'string' ? obj.coverImage : '';
    cleaned.push({
      id: obj.id,
      title: obj.title,
      genre: typeof obj.genre === 'string' ? obj.genre : 'Arcade',
      filterGenres: Array.isArray(obj.filterGenres)
        ? obj.filterGenres.filter((g): g is Exclude<GenreCategory, 'All'> =>
            EDITABLE_GENRES.includes(g as Exclude<GenreCategory, 'All'>)
          )
        : ['Arcade'],
      tags: Array.isArray(obj.tags)
        ? obj.tags.filter((t): t is string => typeof t === 'string')
        : ['Browser Play'],
      description: typeof obj.description === 'string' ? obj.description : '',
      longDescription:
        typeof obj.longDescription === 'string'
          ? obj.longDescription
          : typeof obj.description === 'string'
            ? obj.description
            : '',
      coverImage,
      previewImages: normalizePreviewImages(obj.previewImages, coverImage),
      previewVideo: typeof obj.previewVideo === 'string' ? obj.previewVideo : '',
      gameUrl: typeof obj.gameUrl === 'string' ? obj.gameUrl : '',
      status: obj.status === 'live' ? 'live' : 'coming-soon',
      controls: typeof obj.controls === 'string' ? obj.controls : 'Keyboard · Touch',
      featured: Boolean(obj.featured),
      accent: obj.accent === 'bronze' ? 'bronze' : 'gold',
      warmGrade: Boolean(obj.warmGrade),
      isCustom: Boolean(obj.isCustom),
    });
  }
  return cleaned;
}

export function AdminModal({
  games,
  heroCharacterImage,
  unlocked,
  onUnlock,
  onLock,
  onSaveGames,
  onSaveHeroCharacter,
  onResetDefaults,
  onNotify,
  onClose,
}: AdminModalProps) {
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [draftGames, setDraftGames] = useState<GameEntry[]>(() =>
    games.map((g) => ({
      ...g,
      previewImages: normalizePreviewImages(g.previewImages, g.coverImage),
    }))
  );
  const [draftHeroChar, setDraftHeroChar] = useState(heroCharacterImage);
  const [selectedId, setSelectedId] = useState<string>(games[0]?.id ?? '');
  const [addingNew, setAddingNew] = useState(false);
  const [newGame, setNewGame] = useState<GameEntry>(createEmptyGame);
  const [copied, setCopied] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedGame = draftGames.find((g) => g.id === selectedId) ?? draftGames[0];

  const handlePasscodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.trim() === ADMIN_PASSCODE) {
      nexusAudio.playSuccess();
      setAuthError('');
      setPasscode('');
      onUnlock();
      onNotify('Games Manager unlocked.', 'gold');
    } else {
      nexusAudio.playGlitch();
      setAuthError('Incorrect passcode. Default passcode is commented in src/data/games.ts.');
    }
  };

  const updateSelected = (patch: Partial<GameEntry>) => {
    if (!selectedGame) return;
    setDraftGames((prev) =>
      prev.map((g) => (g.id === selectedGame.id ? { ...g, ...patch } : g))
    );
  };

  const updatePreviewSlide = (slot: 0 | 1, value: string) => {
    if (!selectedGame) return;
    const nextSlides: [string, string] = [
      selectedGame.previewImages[0] ?? '',
      selectedGame.previewImages[1] ?? '',
    ];
    nextSlides[slot] = value;
    updateSelected({
      previewImages: nextSlides,
      ...(slot === 0 ? { coverImage: value } : {}),
    });
  };

  const toggleFeaturedById = (id: string) => {
    nexusAudio.playClick();
    setDraftGames((prev) =>
      prev.map((g) => (g.id === id ? { ...g, featured: !g.featured } : g))
    );
  };

  const moveGame = (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= draftGames.length) return;
    nexusAudio.playClick();
    const copy = [...draftGames];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIndex, 0, moved);
    setDraftGames(copy);
    onSaveGames(copy);
    onNotify(`Reordered "${moved.title}".`, 'gold');
  };

  const handleDuplicate = (game: GameEntry) => {
    nexusAudio.playClick();
    const clone: GameEntry = {
      ...game,
      id: `${game.id}-copy-${Date.now().toString(36)}`,
      title: `${game.title} (Copy)`,
      previewImages: [game.previewImages[0] ?? '', game.previewImages[1] ?? ''] as [string, string],
      isCustom: true,
    };
    const idx = draftGames.findIndex((g) => g.id === game.id);
    const updated = [...draftGames];
    updated.splice(idx + 1, 0, clone);
    setDraftGames(updated);
    onSaveGames(updated);
    setSelectedId(clone.id);
    onNotify(`Duplicated "${game.title}".`, 'success');
  };

  const handlePersist = () => {
    nexusAudio.playSuccess();
    onSaveGames(draftGames);
    onSaveHeroCharacter(draftHeroChar);
    onNotify('All changes saved to localStorage.', 'success');
  };

  const handleAddNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGame.title.trim()) return;
    const slug = newGame.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const entry: GameEntry = {
      ...newGame,
      id: `${slug || 'game'}-${Date.now().toString(36)}`,
      longDescription: newGame.longDescription.trim() || newGame.description.trim(),
      previewImages: [newGame.coverImage, newGame.previewImages[1] ?? ''],
      isCustom: true,
    };
    const updated = [...draftGames, entry];
    setDraftGames(updated);
    onSaveGames(updated);
    setSelectedId(entry.id);
    setAddingNew(false);
    setNewGame(createEmptyGame());
    nexusAudio.playSuccess();
    onNotify(`Added "${entry.title}" to library.`, 'success');
  };

  const handleDeleteGame = (id: string) => {
    if (draftGames.length <= 1) return;
    const target = draftGames.find((g) => g.id === id);
    const updated = draftGames.filter((g) => g.id !== id);
    setDraftGames(updated);
    onSaveGames(updated);
    setSelectedId(updated[0]?.id ?? '');
    nexusAudio.playClick();
    if (target) onNotify(`Removed "${target.title}".`, 'warning');
  };

  const applyImportJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const valid = validateImportedGames(parsed);
      if (!valid) {
        setImportError('Invalid JSON array. Each entry requires string id and title.');
        return;
      }
      setImportError('');
      setDraftGames(valid);
      onSaveGames(valid);
      setSelectedId(valid[0].id);
      setShowImport(false);
      setImportText('');
      nexusAudio.playSuccess();
      onNotify(`Imported ${valid.length} games.`, 'success');
    } catch {
      setImportError('Could not parse JSON syntax.');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') applyImportJson(reader.result);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const exportJson = JSON.stringify(draftGames, null, 2);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Games Manager Admin Panel"
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#0A0A0D]/90 p-3 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="glass-obsidian animate-modal-enter relative my-auto w-full max-w-5xl overflow-hidden rounded-sm bg-[#0A0A0D]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#C9B38C]/18 bg-[#121216] px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            {unlocked ? (
              <Unlock className="h-4 w-4 text-[#E6D5B8]" />
            ) : (
              <Lock className="h-4 w-4 text-[#C9B38C]" />
            )}
            <h2 className="font-display text-sm font-semibold tracking-[0.18em] text-[#F5F2EB] uppercase sm:text-base">
              Games Manager
            </h2>
          </div>

          <div className="flex items-center gap-2.5">
            {unlocked && (
              <button
                type="button"
                onClick={() => {
                  nexusAudio.playClick();
                  onLock();
                }}
                className="font-mono min-h-[34px] cursor-pointer border border-[#C9B38C]/25 px-3 text-[10px] tracking-[0.18em] text-[#9C978E] uppercase hover:border-[#C9B38C] hover:text-[#F5F2EB]"
              >
                Lock
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                nexusAudio.playClick();
                onClose();
              }}
              aria-label="Close Admin Panel"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C9B38C]/25 text-[#9C978E] hover:border-[#E6D5B8] hover:text-[#F5F2EB]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {!unlocked ? (
          <form onSubmit={handlePasscodeSubmit} className="mx-auto max-w-sm px-6 py-14 text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-[#C9B38C]/35 bg-[#121216]">
              <Lock className="h-5 w-5 text-[#E6D5B8]" />
            </div>
            <h3 className="font-display text-lg font-semibold tracking-[0.14em] text-[#F5F2EB] uppercase">
              Enter Passcode
            </h3>
            <p className="mt-2.5 text-xs font-light leading-relaxed text-[#9C978E]">
              Manage live URLs, status, the hero character cutout, all 3 preview slides per game,
              and JSON exports. (Default: <span className="font-mono text-[#E6D5B8]">1234</span>)
            </p>
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="PASSCODE"
              autoFocus
              className="font-mono mt-6 min-h-[44px] w-full border border-[#C9B38C]/25 bg-[#121216] px-4 text-center text-sm tracking-[0.3em] text-[#F5F2EB] focus:border-[#E6D5B8] focus:outline-none"
            />
            {authError && <p className="font-mono mt-2.5 text-xs text-rose-300">{authError}</p>}
            <button
              type="submit"
              className="font-mono mt-4 min-h-[44px] w-full cursor-pointer bg-[#C9B38C] px-6 text-[11px] font-medium tracking-[0.22em] text-[#0A0A0D] uppercase transition-colors hover:bg-[#E6D5B8]"
            >
              Unlock
            </button>
          </form>
        ) : (
          <div className="max-h-[78vh] space-y-6 overflow-y-auto bg-[#0A0A0D] p-5 sm:p-6">
            {/* Top Action Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#C9B38C]/15 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAddingNew((p) => !p)}
                  className="font-mono flex min-h-[38px] cursor-pointer items-center gap-1.5 bg-[#C9B38C] px-4 text-[10px] font-medium tracking-[0.18em] text-[#0A0A0D] uppercase hover:bg-[#E6D5B8]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {addingNew ? 'Cancel' : 'Add Game'}
                </button>
                <button
                  type="button"
                  onClick={handlePersist}
                  className="font-mono flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#E6D5B8]/55 bg-[#C9B38C]/12 px-4 text-[10px] font-medium tracking-[0.18em] text-[#E6D5B8] uppercase hover:bg-[#C9B38C]/22"
                >
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => setShowImport((p) => !p)}
                  className="font-mono flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#C9B38C]/25 px-3.5 text-[10px] tracking-[0.16em] text-[#9C978E] uppercase hover:border-[#C9B38C] hover:text-[#F5F2EB]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                </button>
              </div>

              {confirmReset ? (
                <div className="font-mono flex items-center gap-2 border border-rose-400/45 bg-rose-500/10 px-3 py-1.5 text-[10px] uppercase">
                  <span className="text-rose-200">Reset all?</span>
                  <button
                    type="button"
                    onClick={() => {
                      nexusAudio.playClick();
                      setConfirmReset(false);
                      onResetDefaults();
                      onNotify('Restored default configuration.', 'warning');
                      onClose();
                    }}
                    className="cursor-pointer bg-rose-500 px-2.5 py-1 font-medium text-white"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer border border-[#C9B38C]/25 px-2 py-1 text-[#F5F2EB]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="font-mono flex min-h-[38px] cursor-pointer items-center gap-1.5 border border-[#C9B38C]/22 px-3.5 text-[10px] tracking-[0.16em] text-[#9C978E] uppercase hover:border-rose-400/50 hover:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Defaults
                </button>
              )}
            </div>

            {/* Hero Character Cutout Configuration Slot */}
            <div className="border border-[#C9B38C]/20 bg-[#121216]/70 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden border border-[#C9B38C]/25 bg-[#0A0A0D]">
                  <img
                    src={draftHeroChar.trim() || HERO_CONFIG.heroCharacterImage}
                    alt="Hero character cutout preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain object-bottom mix-blend-lighten"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-medium tracking-[0.2em] text-[#E6D5B8] uppercase">
                      Hero Character Cutout (heroCharacterImage)
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDraftHeroChar(HERO_CONFIG.heroCharacterImage);
                        onSaveHeroCharacter(HERO_CONFIG.heroCharacterImage);
                        onNotify('Restored default hero character.', 'gold');
                      }}
                      className="font-mono cursor-pointer text-[10px] tracking-[0.16em] text-[#9C978E] uppercase hover:text-[#E6D5B8]"
                    >
                      Use Default
                    </button>
                  </div>
                  <input
                    type="text"
                    value={draftHeroChar}
                    onChange={(e) => setDraftHeroChar(e.target.value)}
                    placeholder="Paste transparent PNG or dark-background portrait URL..."
                    className="font-mono min-h-[38px] w-full border border-[#C9B38C]/22 bg-[#0A0A0D] px-3 text-xs text-[#F5F2EB] placeholder:text-[#9C978E]/50 focus:border-[#C9B38C] focus:outline-none"
                  />
                  <p className="text-[11px] font-light text-[#9C978E]">
                    Click Save Changes above to persist your custom black-and-gold character cutout
                    in front of the Hero title.
                  </p>
                </div>
              </div>
            </div>

            {showImport && (
              <div className="space-y-3 border border-[#C9B38C]/35 bg-[#121216] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#E6D5B8] uppercase">
                    Import gamesData JSON
                  </h3>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-mono cursor-pointer border border-[#C9B38C]/30 px-3 py-1.5 text-[10px] tracking-wider text-[#F5F2EB] uppercase hover:border-[#E6D5B8]"
                  >
                    Load .json File
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder='Paste JSON array: [{"id":"game","title":"Title", ...}]'
                  className="font-mono w-full border border-[#C9B38C]/20 bg-[#0A0A0D] p-3 text-xs text-[#F5F2EB] focus:border-[#C9B38C] focus:outline-none"
                />
                {importError && <p className="font-mono text-xs text-rose-300">{importError}</p>}
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowImport(false)}
                    className="font-mono cursor-pointer border border-[#C9B38C]/20 px-3 py-1.5 text-[10px] text-[#9C978E] uppercase"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => applyImportJson(importText)}
                    className="font-mono cursor-pointer bg-[#C9B38C] px-4 py-1.5 text-[10px] font-medium text-[#0A0A0D] uppercase"
                  >
                    Apply Import
                  </button>
                </div>
              </div>
            )}

            {addingNew && (
              <form
                onSubmit={handleAddNew}
                className="space-y-4 border border-[#C9B38C]/35 bg-[#121216] p-4"
              >
                <h3 className="font-display text-sm font-semibold tracking-[0.14em] text-[#E6D5B8] uppercase">
                  New Game Entry
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="Title *" value={newGame.title} onChange={(v) => setNewGame({ ...newGame, title: v })} required />
                  <Field label="Genre" value={newGame.genre} onChange={(v) => setNewGame({ ...newGame, genre: v })} />
                  <Field label="Live Game URL" value={newGame.gameUrl} onChange={(v) => setNewGame({ ...newGame, gameUrl: v })} placeholder="https://..." />
                  <Field label="Slide 1 / Cover URL" value={newGame.coverImage} onChange={(v) => setNewGame({ ...newGame, coverImage: v })} placeholder="Empty uses gold SVG scene" />
                </div>
                <TextAreaField label="Description" value={newGame.description} onChange={(v) => setNewGame({ ...newGame, description: v })} />
                <div className="flex justify-end">
                  <button type="submit" className="font-mono min-h-[40px] cursor-pointer bg-[#C9B38C] px-5 text-[10px] font-medium tracking-[0.18em] text-[#0A0A0D] uppercase">
                    Create Entry
                  </button>
                </div>
              </form>
            )}

            {/* Main Games Editor */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="space-y-1.5 lg:col-span-4">
                <p className="font-mono mb-2 text-[10px] tracking-[0.2em] text-[#9C978E] uppercase">
                  Titles Order ({draftGames.length})
                </p>
                {draftGames.map((g, idx) => {
                  const active = g.id === selectedGame?.id;
                  const playable = g.status === 'live' && Boolean(g.gameUrl.trim());
                  return (
                    <div
                      key={g.id}
                      className={`flex items-center gap-1 border px-2.5 py-2 transition-colors ${
                        active
                          ? 'border-[#C9B38C] bg-[#121216] text-[#F5F2EB]'
                          : 'border-[#C9B38C]/15 bg-[#0A0A0D] text-[#9C978E]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedId(g.id)}
                        className="min-w-0 flex-1 cursor-pointer text-left"
                      >
                        <div className="truncate text-xs font-medium text-[#F5F2EB]">{g.title}</div>
                        <div className={`font-mono text-[9px] tracking-[0.16em] uppercase ${playable ? 'text-[#E6D5B8]' : 'text-[#9C978E]'}`}>
                          {playable ? 'Live' : 'Coming Soon'}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFeaturedById(g.id)}
                        aria-label={`Toggle featured for ${g.title}`}
                        className={`flex h-7 w-7 cursor-pointer items-center justify-center ${
                          g.featured ? 'text-[#E6D5B8]' : 'text-[#9C978E]/40'
                        }`}
                      >
                        <Star className={`h-3.5 w-3.5 ${g.featured ? 'fill-[#E6D5B8]' : ''}`} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGame(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="flex h-7 w-6 cursor-pointer items-center justify-center text-[#9C978E] disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveGame(idx, 1)}
                        disabled={idx === draftGames.length - 1}
                        aria-label="Move down"
                        className="flex h-7 w-6 cursor-pointer items-center justify-center text-[#9C978E] disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {selectedGame && (
                <div className="space-y-4 lg:col-span-8">
                  <div className="space-y-4 border border-[#C9B38C]/18 bg-[#121216]/60 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold tracking-[0.1em] text-[#F5F2EB] uppercase">
                        Edit: {selectedGame.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateSelected({
                              status: selectedGame.status === 'live' ? 'coming-soon' : 'live',
                            })
                          }
                          className={`font-mono cursor-pointer border px-3 py-1.5 text-[10px] font-medium tracking-[0.16em] uppercase ${
                            selectedGame.status === 'live'
                              ? 'border-[#E6D5B8]/65 bg-[#C9B38C]/18 text-[#E6D5B8]'
                              : 'border-[#C9B38C]/22 bg-[#0A0A0D] text-[#9C978E]'
                          }`}
                        >
                          {selectedGame.status === 'live' ? 'Live' : 'Coming Soon'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(selectedGame)}
                          className="font-mono flex h-8 cursor-pointer items-center gap-1 border border-[#C9B38C]/22 bg-[#0A0A0D] px-2.5 text-[10px] text-[#9C978E] uppercase hover:border-[#C9B38C] hover:text-[#F5F2EB]"
                        >
                          <CopyPlus className="h-3.5 w-3.5" />
                          Duplicate
                        </button>
                        {draftGames.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleDeleteGame(selectedGame.id)}
                            aria-label={`Delete ${selectedGame.title}`}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center border border-[#C9B38C]/22 bg-[#0A0A0D] text-[#9C978E] hover:border-rose-400 hover:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field label="Title" value={selectedGame.title} onChange={(v) => updateSelected({ title: v })} />
                      <Field label="Genre Display" value={selectedGame.genre} onChange={(v) => updateSelected({ genre: v })} />
                    </div>

                    <Field
                      label="Live Game URL (Netlify / GitHub Pages embed)"
                      value={selectedGame.gameUrl}
                      onChange={(v) => updateSelected({ gameUrl: v })}
                      placeholder="https://your-game.netlify.app"
                    />

                    {/* 2 Preview Images */}
                    <div className="space-y-2 border border-[#C9B38C]/18 bg-[#0A0A0D]/70 p-3.5">
                      <p className="font-mono text-[10px] tracking-[0.2em] text-[#C9B38C] uppercase">
                        2 Showcase Preview Images (previewImages)
                      </p>
                      <Field
                        label="Slide 1 URL (also card cover)"
                        value={selectedGame.previewImages[0]}
                        onChange={(v) => updatePreviewSlide(0, v)}
                        placeholder="Leave empty for built-in obsidian-gold scene 1"
                      />
                      <Field
                        label="Slide 2 URL"
                        value={selectedGame.previewImages[1]}
                        onChange={(v) => updatePreviewSlide(1, v)}
                        placeholder="Leave empty for built-in obsidian-gold scene 2"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Field
                        label="Tags (comma-separated)"
                        value={selectedGame.tags.join(', ')}
                        onChange={(v) =>
                          updateSelected({
                            tags: v.split(',').map((t) => t.trim()).filter(Boolean),
                          })
                        }
                      />
                      <Field
                        label="Controls Hint"
                        value={selectedGame.controls}
                        onChange={(v) => updateSelected({ controls: v })}
                      />
                    </div>

                    <TextAreaField
                      label="Description"
                      value={selectedGame.description}
                      onChange={(v) => updateSelected({ description: v })}
                    />
                  </div>

                  {/* Live 2-Slide Preview Strip */}
                  <div className="border border-[#C9B38C]/18 bg-[#121216]/60 p-4">
                    <p className="font-mono mb-3 text-[10px] tracking-[0.2em] text-[#C9B38C] uppercase">
                      Live 2-Slide Preview
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {([0, 1] as const).map((slot) => (
                        <div key={slot} className="overflow-hidden border border-[#C9B38C]/15">
                          <div className="aspect-video">
                            <GameArtwork
                              game={selectedGame}
                              slideIndex={slot}
                              mergeMode="card"
                              className="h-full w-full"
                            />
                          </div>
                          <div className="font-mono bg-[#0A0A0D] px-2 py-1 text-[9px] tracking-wider text-[#9C978E] uppercase">
                            Slide {slot + 1}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Export JSON */}
            <div className="border border-[#C9B38C]/18 bg-[#121216]/60 p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-mono text-[11px] font-medium tracking-[0.18em] text-[#F5F2EB] uppercase">
                    Export gamesData JSON
                  </h4>
                  <p className="font-mono mt-0.5 text-[10px] text-[#9C978E]">
                    Paste into src/data/games.ts to save permanently.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(exportJson);
                        setCopied(true);
                        onNotify('gamesData JSON copied.', 'success');
                        window.setTimeout(() => setCopied(false), 2000);
                      } catch {
                        onNotify('Copy blocked — use Download.', 'warning');
                      }
                    }}
                    className="font-mono flex min-h-[34px] cursor-pointer items-center gap-1.5 border border-[#C9B38C]/25 bg-[#0A0A0D] px-3 text-[10px] text-[#E6D5B8] uppercase hover:border-[#E6D5B8]"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const blob = new Blob([exportJson], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'gamesData.json';
                      a.click();
                      URL.revokeObjectURL(url);
                      onNotify('Downloaded gamesData.json.', 'gold');
                    }}
                    className="font-mono flex min-h-[34px] cursor-pointer items-center gap-1.5 bg-[#C9B38C] px-3 text-[10px] font-medium text-[#0A0A0D] uppercase hover:bg-[#E6D5B8]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>
              <pre className="font-mono max-h-40 overflow-auto border border-[#C9B38C]/15 bg-[#0A0A0D] p-3 text-[11px] text-[#E6D5B8]/85">
                {exportJson}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="font-mono mb-1 block text-[10px] tracking-[0.16em] text-[#9C978E] uppercase">
        {label}
      </span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        className="font-mono min-h-[38px] w-full border border-[#C9B38C]/20 bg-[#0A0A0D] px-3 text-xs text-[#F5F2EB] placeholder:text-[#9C978E]/50 focus:border-[#C9B38C] focus:outline-none"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="block">
      <span className="font-mono mb-1 block text-[10px] tracking-[0.16em] text-[#9C978E] uppercase">
        {label}
      </span>
      <textarea
        rows={2}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-[#C9B38C]/20 bg-[#0A0A0D] px-3 py-2 text-xs font-light text-[#F5F2EB] focus:border-[#C9B38C] focus:outline-none"
      />
    </label>
  );
}
