import { ING, INGREDIENTS, JUICE_FRUIT } from '../data/ingredients';
import { RECIPES } from '../data/recipes';
import type { Ingredient } from '../types';

// Geschmackswissen: Was passt zusammen, was nicht?

// ── Verwandte Zutaten (zum Ersetzen und Zuordnen) ─────────────

const FRUIT_JUICE: Record<string, string> = Object.fromEntries(Object.entries(JUICE_FRUIT).map(([j, f]) => [f, j]));
const FAMILY_TAGS = ['tropisch', 'beere', 'zitrus', 'steinobst', 'kernobst', 'milchig', 'kraut', 'gewuerz', 'sirup', 'neutral'];

/** Wie ähnlich sind zwei Zutaten? 0 = gar nicht, 3 = Frucht und ihr Saft. */
export function kinship(a: string, b: string): number {
  if (a === b) return 4;
  if (JUICE_FRUIT[a] === b || JUICE_FRUIT[b] === a || FRUIT_JUICE[a] === b) return 3;
  const A = ING[a];
  const B = ING[b];
  if (!A || !B) return 0;
  const shared = A.tags.filter((t) => FAMILY_TAGS.includes(t) && B.tags.includes(t)).length;
  if (A.role === B.role && shared) return 2;
  if (A.role === B.role && A.role !== 'base' && A.role !== 'fruit') return 1;
  return shared ? 0.5 : 0;
}

// ── Harmonie aus der Rezeptdatenbank ──────────────────────────

let pairCount: Map<string, number> | null = null;
const key = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function pairs(): Map<string, number> {
  if (pairCount) return pairCount;
  pairCount = new Map();
  for (const r of RECIPES) {
    const ids = r.items.map((i) => i[0]).filter((id) => id !== 'wasser' && id !== 'eis');
    for (let i = 0; i < ids.length; i++)
      for (let k = i + 1; k < ids.length; k++) pairCount.set(key(ids[i], ids[k]), (pairCount.get(key(ids[i], ids[k])) ?? 0) + 1);
  }
  return pairCount;
}

/** Wie gut passen zwei Zutaten zusammen? Höher ist besser. */
export function affinity(a: string, b: string): number {
  const direct = pairs().get(key(a, b)) ?? 0;
  // auch die Verwandtschaft zählt: Mango passt, wo Mangosaft passt
  let viaKin = 0;
  for (const other of [JUICE_FRUIT[a], FRUIT_JUICE[a]].filter(Boolean) as string[]) viaKin += (pairs().get(key(other, b)) ?? 0) * 0.6;
  for (const other of [JUICE_FRUIT[b], FRUIT_JUICE[b]].filter(Boolean) as string[]) viaKin += (pairs().get(key(a, other)) ?? 0) * 0.6;
  const A = ING[a];
  const B = ING[b];
  const tags = A && B ? A.tags.filter((t) => B.tags.includes(t) && t !== 'neutral').length * 0.4 : 0;
  return direct + viaKin + tags;
}

export function groupAffinity(id: string, others: string[]): number {
  if (!others.length) return 0;
  return others.reduce((s, o) => s + affinity(id, o), 0) / others.length;
}

// ── Was nicht zusammenpasst ───────────────────────────────────

export interface Clash {
  a: string;
  b: string;
  /** hart = technisch nicht sinnvoll (gerinnt, schäumt über), weich = Geschmackssache */
  hard: boolean;
  why: string;
  /** Zutat, die Mixi austauschen möchte */
  replace: string;
  /** Vorschlag stattdessen (kann fehlen) */
  suggestion?: string;
}

const SOFT: [string, string[]][] = [
  ['basilikum', ['banane', 'milch', 'haferdrink', 'kokosmilch', 'joghurt', 'mandeldrink', 'zimt', 'vanille', 'kirschsaft', 'traubensaft', 'blaubeere']],
  ['minze', ['milch', 'haferdrink', 'banane', 'zimt', 'vanille', 'joghurt', 'mandeldrink']],
  ['zimt', ['kiwi', 'wassermelone', 'limette', 'zitrone', 'maracujasaft', 'ananas', 'gurke', 'holundersirup']],
  ['gurke', ['milch', 'haferdrink', 'kokosmilch', 'banane', 'kirschsaft', 'traubensaft', 'vanille']],
  ['wassermelone', ['milch', 'haferdrink', 'kirschsaft', 'traubensaft']],
  ['karottensaft', ['milch', 'kirschsaft', 'traubensaft', 'minze']],
];

const isMilk = (i: Ingredient) => i.allergens.includes('milch') && i.creamy;

function rawClash(a: Ingredient, b: Ingredient): { hard: boolean; why: string; replace: string } | null {
  if (isMilk(a) && b.acid) return { hard: true, why: `${a.name} wird von ${b.name} krümelig.`, replace: b.id };
  if (isMilk(b) && a.acid) return { hard: true, why: `${b.name} wird von ${a.name} krümelig.`, replace: a.id };
  if (a.fizzy && b.creamy && b.role === 'creamy') return { hard: true, why: `${a.name} und ${b.name} schäumen komisch.`, replace: a.id };
  if (b.fizzy && a.creamy && a.role === 'creamy') return { hard: true, why: `${b.name} und ${a.name} schäumen komisch.`, replace: b.id };
  for (const [x, list] of SOFT) {
    if (a.id === x && list.includes(b.id)) return { hard: false, why: `${a.name} und ${b.name} passen nicht so gut zusammen.`, replace: a.id };
    if (b.id === x && list.includes(a.id)) return { hard: false, why: `${b.name} und ${a.name} passen nicht so gut zusammen.`, replace: b.id };
  }
  return null;
}

export function clashes(a: string, b: string): boolean {
  const A = ING[a];
  const B = ING[b];
  return !!A && !!B && !!rawClash(A, B);
}

export function hardClash(a: string, b: string): boolean {
  const A = ING[a];
  const B = ING[b];
  const c = A && B ? rawClash(A, B) : null;
  return !!c?.hard;
}

/**
 * Sucht die erste Kombination, die nicht passt, und schlägt einen Tausch vor.
 * `allowed` entscheidet, welche Zutaten als Vorschlag in Frage kommen (Allergien, Vorrat).
 */
export function findClash(ids: string[], allowed: (id: string) => boolean, ignore: string[] = []): Clash | null {
  const list = ids.map((id) => ING[id]).filter(Boolean);
  let found: Clash | null = null;
  for (let i = 0; i < list.length && !found; i++) {
    for (let k = i + 1; k < list.length; k++) {
      const c = rawClash(list[i], list[k]);
      if (!c) continue;
      const pairKey = key(list[i].id, list[k].id);
      if (!c.hard && ignore.includes(pairKey)) continue;
      const other = c.replace === list[i].id ? list[k].id : list[i].id;
      found = { a: other, b: c.replace, hard: c.hard, why: c.why, replace: c.replace };
      if (c.hard) break;
    }
  }
  if (!found) return null;
  const rest = ids.filter((id) => id !== found!.replace);
  const out = ING[found.replace];
  // Ersatz: gleiche Rolle und Kategorie, passt zu allem anderen, möglichst hohe Harmonie
  const candidates = INGREDIENTS.filter(
    (c) =>
      c.main &&
      c.id !== out.id &&
      !ids.includes(c.id) &&
      allowed(c.id) &&
      c.cat === out.cat &&
      (c.role === out.role || (out.role === 'sour' && c.role === 'fruit') || (out.role === 'fizz' && c.id === 'wasser')) &&
      rest.every((r) => !clashes(c.id, r)),
  );
  candidates.sort((x, y) => groupAffinity(y.id, rest) - groupAffinity(x.id, rest));
  found.suggestion = candidates[0]?.id;
  return found;
}

export const clashKey = key;
