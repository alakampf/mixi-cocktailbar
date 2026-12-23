import { create } from 'zustand';
import { CONFIG } from '../config';
import { BADGE, earned } from '../data/badges';
import { ING } from '../data/ingredients';
import { colorFamily } from '../engine/color';
import { uid } from '../engine/rng';
import type { BookEntry, Recipe, Settings, Stats, Taste, WorldId } from '../types';
import { blobToDataUrl, dataUrlToBlob, mergeStats, writeBackup, type Backup } from './backup';
import { deleteEntry, getPhoto, keepStorage, loadBook, putEntry, putPhoto, shrinkImage } from './db';
import { clearProgress, readProgress } from './progress';
import { configureSound } from './sound';
import { configureSpeech } from './speech';
import { load, remove, save } from './storage';

// Zentraler Zustand der App. Einstellungen und Fortschritt liegen im localStorage,
// Rezeptbuch und Fotos in IndexedDB. Nichts davon verlässt das Gerät.

const K_SETTINGS = 'mixi.settings.v1';
const K_STATS = 'mixi.stats.v1';
const K_RECIPE = 'mixi.recipe.v1';

export const DEFAULT_SETTINGS: Settings = {
  childName: CONFIG.childName,
  barName: CONFIG.barName,
  dedication: CONFIG.dedication,
  signature: CONFIG.signature,
  accent: 'mango',
  favoriteWorlds: [],
  allergies: [],
  excluded: [],
  pantry: [],
  jiggerSmall: CONFIG.jiggerSmall,
  jiggerLarge: CONFIG.jiggerLarge,
  hasBlender: true,
  volume: 0.7,
  speech: true,
  autoRead: true,
  introSeen: false,
};

const DEFAULT_STATS: Stats = {
  made: 0,
  shakes: 0,
  invented: 0,
  saved: 0,
  fruits: [],
  tropical: [],
  colors: [],
  worlds: [],
  maxGlasses: 0,
  toolsLearned: false,
  rulesLearned: false,
  menuMade: false,
  photos: 0,
  badges: [],
};

function initialSettings(): Settings {
  const s = { ...DEFAULT_SETTINGS, ...load<Partial<Settings>>(K_SETTINGS, {}) };
  // Der Name lässt sich auch über die Adresse vorgeben: …/?name=Felix
  try {
    const p = new URLSearchParams(window.location.search);
    const name = p.get('name')?.trim().slice(0, 24);
    if (name && !s.childName) s.childName = name;
  } catch {
    /* egal */
  }
  return s;
}

export interface Builder {
  picks: string[];
  tastes: Taste[];
  allowExtras: boolean;
  world?: WorldId;
  /** weiche Geschmacks-Hinweise, die das Kind bewusst übergangen hat */
  ignored: string[];
}

const EMPTY_BUILDER: Builder = { picks: [], tastes: [], allowExtras: true, ignored: [] };
export const MAX_PICKS = 6;

interface State {
  settings: Settings;
  stats: Stats;
  builder: Builder;
  recipe: Recipe | null;
  glasses: number;
  book: BookEntry[];
  bookLoaded: boolean;
  /** frisch verdiente Orden, die noch gefeiert werden */
  newBadges: string[];
  photoVersion: number;

  setSettings: (patch: Partial<Settings>) => void;
  resetBuilder: (world?: WorldId) => void;
  togglePick: (id: string) => boolean;
  removePick: (id: string) => void;
  replacePick: (from: string, to?: string) => void;
  toggleTaste: (t: Taste) => void;
  setBuilder: (patch: Partial<Builder>) => void;
  setRecipe: (r: Recipe | null, glasses?: number) => void;
  setGlasses: (n: number) => void;

  initBook: () => Promise<void>;
  saveRecipe: (r: Recipe, patch?: Partial<BookEntry>) => Promise<BookEntry>;
  updateEntry: (id: string, patch: Partial<BookEntry>) => Promise<void>;
  removeEntry: (id: string) => Promise<void>;
  setPhoto: (id: string, file: Blob) => Promise<void>;
  entryFor: (recipeId: string) => BookEntry | undefined;

  track: (event: TrackEvent) => void;
  popBadge: () => void;
  /** Schreibt Rezeptbuch, Fotos, Orden und Einstellungen in einen Text (Sicherungsdatei). */
  exportAll: () => Promise<string>;
  /** Ergänzt die Daten aus einer Sicherung. Liefert die Zahl der neuen Rezepte. */
  importAll: (b: Backup) => Promise<number>;
  /** Löscht alle gespeicherten Daten auf diesem Gerät. */
  resetAll: () => Promise<void>;
}

export type TrackEvent =
  | { type: 'invented' }
  | { type: 'shake' }
  | { type: 'made'; recipe: Recipe; glasses: number }
  | { type: 'tools' }
  | { type: 'rules' }
  | { type: 'menu' };

const uniq = <T,>(list: T[]) => [...new Set(list)];

export const useStore = create<State>((set, get) => ({
  settings: initialSettings(),
  stats: { ...DEFAULT_STATS, ...load<Partial<Stats>>(K_STATS, {}) },
  builder: EMPTY_BUILDER,
  recipe: load<Recipe | null>(K_RECIPE, null),
  glasses: readProgress()?.glasses ?? 1,
  book: [],
  bookLoaded: false,
  newBadges: [],
  photoVersion: 0,

  setSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    save(K_SETTINGS, settings);
    configureSound(settings.volume);
    configureSpeech({ volume: settings.volume, enabled: settings.speech });
    set({ settings });
  },

  resetBuilder: (world) => set({ builder: { ...EMPTY_BUILDER, world } }),

  togglePick: (id) => {
    const b = get().builder;
    if (b.picks.includes(id)) {
      set({ builder: { ...b, picks: b.picks.filter((p) => p !== id) } });
      return true;
    }
    if (b.picks.length >= MAX_PICKS || !ING[id]) return false;
    set({ builder: { ...b, picks: [...b.picks, id] } });
    return true;
  },
  removePick: (id) => {
    const b = get().builder;
    set({ builder: { ...b, picks: b.picks.filter((p) => p !== id) } });
  },
  replacePick: (from, to) => {
    const b = get().builder;
    const picks = b.picks.filter((p) => p !== from);
    if (to && !picks.includes(to)) picks.push(to);
    set({ builder: { ...b, picks } });
  },
  toggleTaste: (t) => {
    const b = get().builder;
    const tastes = b.tastes.includes(t) ? b.tastes.filter((x) => x !== t) : [...b.tastes, t].slice(-2);
    set({ builder: { ...b, tastes } });
  },
  setBuilder: (patch) => set({ builder: { ...get().builder, ...patch } }),

  setRecipe: (recipe, glasses) => {
    save(K_RECIPE, recipe);
    set({ recipe, glasses: glasses ?? 1 });
  },
  setGlasses: (n) => set({ glasses: Math.max(1, Math.min(4, n)) }),

  initBook: async () => {
    if (get().bookLoaded) return;
    const book = await loadBook();
    set({ book, bookLoaded: true });
  },

  entryFor: (recipeId) => get().book.find((e) => e.recipe.id === recipeId),

  saveRecipe: async (recipe, patch) => {
    const existing = get().book.find((e) => e.recipe.id === recipe.id);
    if (existing) {
      if (patch) await get().updateEntry(existing.id, patch);
      return get().book.find((e) => e.id === existing.id)!;
    }
    const entry: BookEntry = {
      id: uid(),
      recipe,
      rating: 0,
      note: '',
      made: false,
      onMenu: true,
      hasPhoto: false,
      savedAt: Date.now(),
      ...patch,
    };
    await putEntry(entry);
    keepStorage();
    const book = [entry, ...get().book];
    set({ book });
    const stats = { ...get().stats, saved: Math.max(get().stats.saved, book.length) };
    commitStats(stats);
    return entry;
  },

  updateEntry: async (id, patch) => {
    const book = get().book.map((e) => (e.id === id ? { ...e, ...patch } : e));
    const entry = book.find((e) => e.id === id);
    set({ book });
    if (entry) await putEntry(entry);
  },

  removeEntry: async (id) => {
    set({ book: get().book.filter((e) => e.id !== id) });
    await deleteEntry(id);
  },

  setPhoto: async (id, file) => {
    const small = await shrinkImage(file);
    await putPhoto(id, small);
    await get().updateEntry(id, { hasPhoto: true });
    set({ photoVersion: get().photoVersion + 1 });
    commitStats({ ...get().stats, photos: get().stats.photos + 1 });
  },

  track: (event) => {
    const s = { ...get().stats };
    switch (event.type) {
      case 'invented':
        s.invented += 1;
        break;
      case 'shake':
        s.shakes += 1;
        break;
      case 'tools':
        s.toolsLearned = true;
        break;
      case 'rules':
        s.rulesLearned = true;
        break;
      case 'menu':
        s.menuMade = true;
        break;
      case 'made': {
        const r = event.recipe;
        s.made += 1;
        s.maxGlasses = Math.max(s.maxGlasses, event.glasses);
        const ids = r.items.map((i) => i.id);
        s.fruits = uniq([...s.fruits, ...ids.filter((id) => ING[id]?.cat === 'obst')]);
        s.tropical = uniq([...s.tropical, ...ids.filter((id) => ING[id]?.tags.includes('tropisch'))]);
        s.colors = uniq([...s.colors, colorFamily(r.color)]);
        if (r.world) s.worlds = uniq([...s.worlds, r.world]);
        break;
      }
    }
    commitStats(s);
  },

  popBadge: () => set({ newBadges: get().newBadges.slice(1) }),

  exportAll: async () => {
    const { settings, stats, book } = get();
    const photos: Record<string, string> = {};
    for (const e of book) {
      if (!e.hasPhoto) continue;
      const blob = await getPhoto(e.id);
      const url = blob ? await blobToDataUrl(blob) : null;
      if (url) photos[e.id] = url;
    }
    return writeBackup({ settings, stats, book, photos });
  },

  importAll: async (b) => {
    const known = new Set(get().book.map((e) => e.id));
    const recipes = new Set(get().book.map((e) => e.recipe.id));
    const fresh = b.book.filter((e) => !known.has(e.id) && !recipes.has(e.recipe.id));
    for (const e of fresh) {
      if (b.photos[e.id]) {
        await putPhoto(e.id, dataUrlToBlob(b.photos[e.id]));
        e.hasPhoto = true;
      }
      await putEntry(e);
    }
    const now = get().settings;
    // Allergien und ausgeschlossene Zutaten werden nur ergänzt, niemals still entfernt.
    get().setSettings({
      ...b.settings,
      allergies: uniq([...now.allergies, ...(b.settings.allergies ?? [])]),
      excluded: uniq([...now.excluded, ...(b.settings.excluded ?? [])]),
    });
    const stats = mergeStats(get().stats, b.stats);
    save(K_STATS, stats);
    set({ stats, book: [...fresh, ...get().book].sort((x, y) => y.savedAt - x.savedAt), photoVersion: get().photoVersion + 1 });
    return fresh.length;
  },

  resetAll: async () => {
    clearProgress();
    for (const e of get().book) await deleteEntry(e.id);
    remove(K_SETTINGS);
    remove(K_STATS);
    remove(K_RECIPE);
    const settings = { ...DEFAULT_SETTINGS };
    configureSound(settings.volume);
    configureSpeech({ volume: settings.volume, enabled: settings.speech });
    set({ settings, stats: { ...DEFAULT_STATS }, builder: EMPTY_BUILDER, recipe: null, glasses: 1, book: [], newBadges: [], photoVersion: get().photoVersion + 1 });
  },
}));

function commitStats(stats: Stats) {
  const all = earned(stats);
  const fresh = all.filter((b) => !stats.badges.includes(b) && BADGE[b]);
  const next = { ...stats, badges: uniq([...stats.badges, ...fresh]) };
  save(K_STATS, next);
  useStore.setState({ stats: next, newBadges: [...useStore.getState().newBadges, ...fresh] });
}

// Ton und Vorlesen gleich beim Start einstellen
{
  const s = useStore.getState().settings;
  configureSound(s.volume);
  configureSpeech({ volume: s.volume, enabled: s.speech });
}

export const jiggerOf = (s: Settings) => ({ small: s.jiggerSmall, large: s.jiggerLarge });
