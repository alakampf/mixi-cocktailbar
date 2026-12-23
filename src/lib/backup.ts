import { ALLERGEN_LABELS, ING } from '../data/ingredients';
import { BADGE } from '../data/badges';
import { WORLD } from '../data/worlds';
import { sanitizeItems } from '../engine/safety';
import type { BookEntry, Recipe, Settings, Stats } from '../types';

// Sicherung: eine Datei mit Rezeptbuch, Fotos, Orden und Einstellungen.
// Sie wird auf dem Gerät erstellt und nur dort gespeichert, wo die Erwachsenen sie ablegen.
// Beim Einlesen wird nichts blind übernommen: Unbekannte Zutaten und falsche Angaben fallen heraus.

const FORMAT = 'mixi-sicherung';

export interface Backup {
  settings: Partial<Settings>;
  stats: Partial<Stats>;
  book: BookEntry[];
  photos: Record<string, string>;
}

export function writeBackup(b: Backup): string {
  return JSON.stringify({ format: FORMAT, version: 1, ...b });
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max: number, fallback = ''): string => (typeof v === 'string' ? v.slice(0, max) : fallback);
const num = (v: unknown, lo: number, hi: number, fallback: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fallback;
const strings = (v: unknown, ok: (s: string) => boolean): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && ok(x)))] : []);
const oneOf = <T extends string>(v: unknown, list: readonly T[], fallback: T): T => (list.includes(v as T) ? (v as T) : fallback);
const color = (v: unknown): string | undefined => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : undefined);
const ID = /^[\w-]{1,60}$/;

const TASTES = ['suess', 'sauer', 'fruchtig', 'cremig', 'sprudelig', 'ueberraschend'] as const;
const GARNISHES = ['none', 'orange', 'zitrone', 'limette', 'erdbeere', 'ananas', 'minze', 'kiwi', 'apfel', 'melone', 'beeren', 'banane', 'zimt', 'stern', 'kokosrand'] as const;

function readRecipe(v: unknown): Recipe | null {
  if (!isObj(v) || !ID.test(str(v.id, 80)) || !Array.isArray(v.items)) return null;
  const raw = v.items
    .filter(isObj)
    .filter((i) => typeof i.id === 'string' && !!ING[i.id] && typeof i.amount === 'number' && i.amount > 0)
    .map((i) => ({ id: i.id as string, amount: i.amount as number, ...(i.inGlass === true && { inGlass: true }), ...(i.extra === true && { extra: true }) }));
  if (raw.length !== v.items.length || !raw.length) return null;
  const items = sanitizeItems(raw, true);
  const c = color(v.color);
  if (!items.length || !c) return null;
  const has = (id: unknown) => typeof id === 'string' && items.some((i) => i.id === id);
  const safety = isObj(v.safety) ? v.safety : {};
  return {
    id: v.id as string,
    baseId: typeof v.baseId === 'string' ? v.baseId.slice(0, 60) : undefined,
    source: oneOf(v.source, ['eigen', 'welt', 'ueberraschung'] as const, 'eigen'),
    world: typeof v.world === 'string' && v.world in WORLD ? (v.world as Recipe['world']) : undefined,
    name: str(v.name, 80, 'Mein Cocktail') || 'Mein Cocktail',
    story: str(v.story, 600),
    items,
    tastes: strings(v.tastes, (t) => (TASTES as readonly string[]).includes(t)) as Recipe['tastes'],
    glass: oneOf(v.glass, ['becher', 'lang', 'kelch'] as const, 'becher'),
    garnish: oneOf(v.garnish, GARNISHES, 'none'),
    deco: str(v.deco, 300),
    layer: has(v.layer) ? (v.layer as string) : undefined,
    color: c,
    color2: color(v.color2),
    method: oneOf(v.method, ['shake', 'build'] as const, 'shake'),
    difficulty: Math.round(num(v.difficulty, 1, 3, 1)) as 1 | 2 | 3,
    minutes: Math.round(num(v.minutes, 1, 60, 6)),
    notes: strings(v.notes, () => true).map((n) => n.slice(0, 300)).slice(0, 8),
    safety: { ok: true, checks: strings(safety.checks, () => true).map((n) => n.slice(0, 120)).slice(0, 12) },
    picks: Array.isArray(v.picks) ? strings(v.picks, (p) => !!ING[p]) : undefined,
    allowExtras: typeof v.allowExtras === 'boolean' ? v.allowExtras : undefined,
    createdAt: num(v.createdAt, 0, 8.64e15, 0),
  };
}

function readEntry(v: unknown): BookEntry | null {
  if (!isObj(v) || !ID.test(str(v.id, 80))) return null;
  const recipe = readRecipe(v.recipe);
  if (!recipe) return null;
  return {
    id: v.id as string,
    recipe,
    customName: str(v.customName, 40) || undefined,
    rating: Math.round(num(v.rating, 0, 5, 0)),
    note: str(v.note, 300),
    made: v.made === true,
    onMenu: v.onMenu === true,
    hasPhoto: false,
    savedAt: num(v.savedAt, 0, 8.64e15, 0),
  };
}

function readSettings(v: unknown): Partial<Settings> {
  if (!isObj(v)) return {};
  const out: Partial<Settings> = {};
  if (typeof v.childName === 'string') out.childName = v.childName.slice(0, 24);
  if (typeof v.barName === 'string') out.barName = v.barName.slice(0, 40);
  if (typeof v.dedication === 'string') out.dedication = v.dedication.slice(0, 240);
  if (typeof v.signature === 'string') out.signature = v.signature.slice(0, 60);
  out.accent = oneOf(v.accent, ['mango', 'berry', 'teal', 'lime', 'grape', 'sky'] as const, 'mango');
  out.favoriteWorlds = strings(v.favoriteWorlds, (w) => w in WORLD) as Settings['favoriteWorlds'];
  out.allergies = strings(v.allergies, (a) => a in ALLERGEN_LABELS) as Settings['allergies'];
  out.excluded = strings(v.excluded, (i) => !!ING[i]);
  out.pantry = strings(v.pantry, (i) => !!ING[i]);
  const small = Math.round(num(v.jiggerSmall, 5, 60, 15));
  out.jiggerSmall = small;
  out.jiggerLarge = Math.max(small + 5, Math.round(num(v.jiggerLarge, 10, 100, 30)));
  for (const k of ['hasBlender', 'speech', 'autoRead'] as const) if (typeof v[k] === 'boolean') out[k] = v[k] as boolean;
  if (typeof v.volume === 'number') out.volume = num(v.volume, 0, 1, 0.7);
  return out;
}

function readStats(v: unknown): Partial<Stats> {
  if (!isObj(v)) return {};
  const count = (x: unknown) => Math.round(num(x, 0, 1e6, 0));
  return {
    made: count(v.made),
    shakes: count(v.shakes),
    invented: count(v.invented),
    saved: count(v.saved),
    photos: count(v.photos),
    maxGlasses: Math.min(4, count(v.maxGlasses)),
    fruits: strings(v.fruits, (i) => !!ING[i]),
    tropical: strings(v.tropical, (i) => !!ING[i]),
    colors: strings(v.colors, (c) => c.length < 20),
    worlds: strings(v.worlds, (w) => w in WORLD) as Stats['worlds'],
    toolsLearned: v.toolsLearned === true,
    rulesLearned: v.rulesLearned === true,
    menuMade: v.menuMade === true,
    badges: strings(v.badges, (b) => !!BADGE[b]),
  };
}

/** Liest eine Sicherungsdatei. null, wenn es keine ist. */
export function readBackup(text: string): Backup | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObj(data) || data.format !== FORMAT) return null;
  const book = (Array.isArray(data.book) ? data.book : []).map(readEntry).filter((e): e is BookEntry => !!e);
  const photos: Record<string, string> = {};
  if (isObj(data.photos)) {
    for (const e of book) {
      const p = data.photos[e.id];
      if (typeof p === 'string' && /^data:image\/(jpeg|png|webp|heic|heif|gif);base64,[A-Za-z0-9+/=]+$/.test(p)) photos[e.id] = p;
    }
  }
  return { settings: readSettings(data.settings), stats: readStats(data.stats), book, photos };
}

/** Führt zwei Fortschritte zusammen, ohne dass etwas verloren geht. */
export function mergeStats(a: Stats, b: Partial<Stats>): Stats {
  const out = { ...a } as Record<string, unknown>;
  for (const [k, v] of Object.entries(b)) {
    const old = out[k];
    if (typeof v === 'number') out[k] = Math.max(v, (old as number) ?? 0);
    else if (typeof v === 'boolean') out[k] = v || !!old;
    else if (Array.isArray(v)) out[k] = [...new Set([...((old as string[]) ?? []), ...v])];
  }
  return out as unknown as Stats;
}

export function blobToDataUrl(blob: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(typeof r.result === 'string' ? r.result : null);
    r.onerror = () => resolve(null);
    r.readAsDataURL(blob);
  });
}

export function dataUrlToBlob(url: string): Blob {
  const [head, body] = url.split(',');
  const bin = atob(body);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: head.slice(5).split(';')[0] });
}
