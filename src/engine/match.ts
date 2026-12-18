import { ING, INGREDIENTS } from '../data/ingredients';
import { LINES } from '../data/lines';

// Texteingabe und Spracheingabe: erkennt Zutaten trotz Tippfehlern
// und lehnt alles ab, was nicht in einen Kinder-Cocktail gehört.

export type MatchResult =
  | { status: 'ok'; id: string; exact: boolean }
  | { status: 'blocked'; reason: 'alkohol' | 'koffein' | 'suess' | 'unpassend' | 'heiss'; word: string }
  | { status: 'unknown'; word: string };

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z\s-]/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type BlockReason = 'alkohol' | 'koffein' | 'suess' | 'unpassend' | 'heiss';

const BLOCK: Record<BlockReason, string[]> = {
  alkohol: [
    'alkohol', 'bier', 'weissbier', 'weizenbier', 'malzbier', 'radler', 'wein', 'rotwein', 'weisswein', 'rosewein', 'gluehwein',
    'sekt', 'prosecco', 'champagner', 'rum', 'wodka', 'vodka', 'gin', 'whisky', 'whiskey', 'likoer', 'eierlikoer', 'schnaps',
    'tequila', 'aperol', 'campari', 'bitter', 'cocktailbitter', 'korn', 'obstler', 'cachaca', 'martini', 'wermut', 'amaretto',
    'sherry', 'portwein', 'cognac', 'brandy', 'absinth', 'cidre', 'cider', 'most', 'met', 'baileys', 'ouzo', 'grappa', 'weinbrand',
    'punsch mit schuss', 'rumaroma', 'vanilleextrakt',
  ],
  koffein: [
    'kaffee', 'espresso', 'cappuccino', 'cola', 'coca cola', 'pepsi', 'energy', 'energydrink', 'energy drink', 'red bull', 'redbull',
    'monster', 'mate', 'schwarztee', 'gruener tee', 'gruentee', 'eistee', 'tee', 'kakao', 'guarana', 'matcha', 'koffein',
  ],
  suess: [
    'zucker', 'gummibaerchen', 'gummibaeren', 'bonbon', 'bonbons', 'schokolade', 'schoko', 'nutella', 'limo', 'limonade', 'fanta',
    'sprite', 'zitronenlimonade', 'brause', 'marshmallow', 'marshmallows', 'kekse', 'keks', 'suessigkeiten', 'lolli', 'karamell',
    'sahne', 'schlagsahne', 'eiscreme', 'vanilleeis', 'speiseeis', 'streusel', 'zuckerstreusel', 'sirup',
  ],
  unpassend: [
    'chili', 'pfeffer', 'tabasco', 'senf', 'ketchup', 'salz', 'essig', 'zwiebel', 'knoblauch', 'oel', 'ei', 'eier', 'rohes ei',
    'mayo', 'mayonnaise', 'wurst', 'kaese', 'nudeln', 'pommes', 'pizza', 'brot', 'butter', 'ingwer', 'meerrettich', 'wasabi',
    'nuesse', 'nuss', 'erdnuss', 'erdnuesse',
  ],
  heiss: ['heisse schokolade', 'heisser kakao', 'heisses wasser', 'heisse milch', 'heisser tee', 'kochendes wasser', 'suppe'],
};

const BLOCK_INDEX: [string, BlockReason][] = [];
for (const [reason, words] of Object.entries(BLOCK)) for (const w of words) BLOCK_INDEX.push([w, reason as BlockReason]);

function blockedReason(n: string): BlockReason | null {
  const tokens = n.split(' ');
  for (const [w, reason] of BLOCK_INDEX) {
    if (n === w) return reason;
    if (w.includes(' ')) {
      if (n.includes(w)) return reason;
      continue;
    }
    if (tokens.includes(w)) return reason;
    // lange, eindeutige Wörter auch als Wortteil erkennen (z. B. „weisswein“ in „weissweinschorle“)
    if (w.length >= 5 && tokens.some((t) => t.includes(w))) return reason;
  }
  return null;
}

// ── Suchindex der bekannten Zutaten ───────────────────────────

const INDEX: [string, string][] = [];
for (const ing of INGREDIENTS) {
  const forms = new Set<string>([ing.name, ing.id, ...(ing.syn ?? [])]);
  if (ing.noun && !ing.noun[0].includes(' ')) forms.add(ing.noun[0]);
  if (ing.noun && !ing.noun[1].includes(' ')) forms.add(ing.noun[1]);
  for (const f of forms) {
    const n = normalize(f);
    if (n) INDEX.push([n, ing.id]);
  }
}

function distance(a: string, b: string): number {
  // Damerau-Levenshtein (mit Buchstabendrehern)
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 9;
  const d: number[][] = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[m][n];
}

const FILLER = /^(ein|eine|einen|etwas|bisschen|ein bisschen|viel|viele|ganz viel|noch|bitte|frische|frischer|frisches|kalte|kaltes|kalter|paar|ein paar|den|die|das|der)\s+/;

/** Erkennt eine einzelne Zutat. */
export function matchOne(input: string): MatchResult {
  let n = normalize(input);
  for (let i = 0; i < 3; i++) n = n.replace(FILLER, '');
  if (!n) return { status: 'unknown', word: input.trim() };
  const squashed = n.replace(/\s/g, '');

  // 1. genau bekannt
  for (const [form, id] of INDEX) if (form === n || form.replace(/\s/g, '') === squashed) return { status: 'ok', id, exact: true };

  // 2. heiß, Alkohol, Koffein und Co.
  if (/\bheiss/.test(n)) return { status: 'blocked', reason: 'heiss', word: input.trim() };
  const reason = blockedReason(n);
  if (reason) return { status: 'blocked', reason, word: input.trim() };
  // auch falsch geschriebene verbotene Wörter abfangen („wodca“, „kafee“)
  for (const [w, r] of BLOCK_INDEX) {
    if (w.length >= 5 && !w.includes(' ') && distance(squashed, w) <= 1) return { status: 'blocked', reason: r, word: input.trim() };
  }

  // 3. ähnlich geschrieben
  let best: { id: string; d: number } | null = null;
  for (const [form, id] of INDEX) {
    const f = form.replace(/\s/g, '');
    if (f.length < 3) continue;
    const limit = f.length <= 4 ? 1 : f.length <= 9 ? 2 : 3;
    const d = distance(squashed, f);
    if (d <= limit && (!best || d < best.d)) best = { id, d };
  }
  if (best) return { status: 'ok', id: best.id, exact: false };

  // 4. Wortanfang („erdbeer“ → Erdbeeren) oder ein bekanntes Wort im Satz
  if (squashed.length >= 4) {
    for (const [form, id] of INDEX) {
      const f = form.replace(/\s/g, '');
      if (f.startsWith(squashed) || (f.length >= 5 && squashed.startsWith(f))) return { status: 'ok', id, exact: false };
    }
  }
  const tokens = n.split(' ');
  if (tokens.length > 1) {
    for (const t of tokens) {
      if (t.length < 4) continue;
      const r = matchOne(t);
      if (r.status !== 'unknown') return r;
    }
  }
  return { status: 'unknown', word: input.trim() };
}

/** Erkennt mehrere Zutaten in einem Satz („Erdbeeren und Minze“). */
export function matchText(input: string): MatchResult[] {
  const parts = input
    .split(/,|;|\+|&|\bund\b|\bmit\b/i)
    .map((p) => p.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: MatchResult[] = [];
  for (const p of parts.slice(0, 6)) {
    const r = matchOne(p);
    const k = r.status === 'ok' ? r.id : `${r.status}:${normalize(p)}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(r);
  }
  return out;
}

export function matchMessage(r: MatchResult): string {
  if (r.status === 'ok') return LINES.moreKnown(ING[r.id].name);
  if (r.status === 'unknown') return LINES.moreUnknown;
  switch (r.reason) {
    case 'alkohol':
      return LINES.moreAlcohol;
    case 'koffein':
      return LINES.moreCaffeine;
    case 'suess':
      return LINES.moreSweet;
    case 'heiss':
      return LINES.moreHot;
    default:
      return LINES.moreOdd;
  }
}
