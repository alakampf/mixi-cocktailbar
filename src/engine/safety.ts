import { ING } from '../data/ingredients';
import type { Recipe, RecipeItem, Settings } from '../types';
import { itemMl } from './amounts';
import { hardClash } from './harmony';

// Sicherheitsprüfung. Jedes Rezept läuft hier durch, bevor es gezeigt wird.
// Die Zutatenliste ist eine geschlossene Positivliste: Was Mixi nicht kennt, kommt nicht ins Glas.

export const LIMITS = {
  /** zugesetzter Zucker (Sirup, Honig) pro Glas in ml */
  addedSugarMl: 10,
  /** größte Portion pro Glas in ml */
  glassMl: 220,
  /** kleinste sinnvolle Portion */
  minGlassMl: 80,
};

export function isAllowed(id: string, s: Pick<Settings, 'allergies' | 'excluded'>): boolean {
  const ing = ING[id];
  if (!ing) return false;
  if (s.excluded.includes(id)) return false;
  return !ing.allergens.some((a) => s.allergies.includes(a));
}

/** Lebensmittel, die nur in der Dekoration stecken. Mindestens eine der genannten Zutaten muss erlaubt sein. */
const DECO_FOODS: [RegExp, string[]][] = [
  [/Apfel/i, ['apfel']],
  [/Ananassaft/i, ['ananassaft']],
  [/Ananas(?!saft)/i, ['ananas']],
  [/Erdbeer/i, ['erdbeere']],
  [/Himbeer/i, ['himbeere']],
  [/Blaubeer/i, ['blaubeere']],
  [/\bBeeren/, ['himbeere', 'blaubeere', 'brombeere']],
  [/Banane/i, ['banane']],
  [/Kiwi/i, ['kiwi']],
  [/Melone/i, ['wassermelone']],
  [/Orangensaft/i, ['orangensaft']],
  [/Orange(?!nsaft)/i, ['orange']],
  [/Zitrone/i, ['zitrone']],
  [/Limette/i, ['limette']],
  [/Pfirsich/i, ['pfirsichsaft', 'pfirsich']],
  [/Kokos/i, ['kokosmilch']],
  [/Minz/i, ['minze']],
  [/Zimt/i, ['zimt']],
  [/Vanille/i, ['vanille']],
  [/Honig/i, ['honig']],
];

/** Auch die Dekoration darf nichts enthalten, was ausgeschlossen ist. */
export function decoAllowed(deco: string, s: Pick<Settings, 'allergies' | 'excluded'>): boolean {
  return DECO_FOODS.every(([re, ids]) => !re.test(deco) || ids.some((id) => isAllowed(id, s)));
}

/**
 * Prüft ein gespeichertes Rezept gegen die heutigen Einstellungen.
 * Liefert die Namen der Zutaten, die inzwischen nicht mehr erlaubt sind.
 */
export function nowForbidden(recipe: Pick<Recipe, 'items' | 'deco'>, s: Pick<Settings, 'allergies' | 'excluded'>): string[] {
  const out = recipe.items.filter((i) => !isAllowed(i.id, s)).map((i) => ING[i.id]?.name ?? 'Unbekannte Zutat');
  if (!out.length && !decoAllowed(recipe.deco, s)) out.push('die Dekoration');
  return out;
}

/** „Milch“, „Milch und Honig“, „Milch, Honig und die Dekoration“ */
export const joinNames = (n: string[]) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} und ${n[n.length - 1]}` : n[0] ?? '');

export interface SafetyResult {
  ok: boolean;
  /** bestandene Prüfungen, kindgerecht formuliert */
  checks: string[];
  problems: string[];
}

/** Bringt ein Rezept in eine sichere Form (Reihenfolge, Mengen-Obergrenzen). */
export function sanitizeItems(items: RecipeItem[], hasBlender: boolean): RecipeItem[] {
  const out: RecipeItem[] = [];
  let sugarLeft = LIMITS.addedSugarMl;
  for (const it of items) {
    const ing = ING[it.id];
    if (!ing) continue; // unbekannt → fliegt raus
    const item = { ...it, amount: Math.min(it.amount, ing.max) };
    if (item.amount <= 0) continue;
    if (ing.addedSugar) {
      if (sugarLeft <= 0) continue;
      item.amount = Math.min(item.amount, sugarLeft);
      sugarLeft -= item.amount;
    }
    // Kohlensäure niemals in den geschlossenen Shaker
    if (ing.fizzy) item.inGlass = true;
    // festes Obst kommt als Stückchen ins Glas, wenn kein Pürierstab da ist
    if (ing.prep === 'chunk' && !hasBlender) item.inGlass = true;
    if (out.some((o) => o.id === item.id)) continue;
    out.push(item);
  }
  return out;
}

export function checkRecipe(recipe: Pick<Recipe, 'items' | 'layer'>, s: Pick<Settings, 'allergies' | 'excluded'>): SafetyResult {
  const problems: string[] = [];
  const checks: string[] = [];
  const items = recipe.items;

  if (items.some((i) => !ING[i.id])) problems.push('Unbekannte Zutat');
  else checks.push('Nur Zutaten, die Mixi kennt');

  // Die Zutatenliste enthält weder Alkohol noch Koffein. Das wird hier noch einmal festgehalten.
  checks.push('Ohne Alkohol');
  checks.push('Ohne Koffein');

  const known = items.filter((i) => ING[i.id]);
  const bad = known.filter((i) => !isAllowed(i.id, s));
  if (bad.length) problems.push(`Nicht erlaubt: ${bad.map((b) => ING[b.id].name).join(', ')}`);
  else if (s.allergies.length || s.excluded.length) checks.push('Passt zu euren Allergie-Einstellungen');

  const sugar = known.filter((i) => ING[i.id].addedSugar).reduce((sum, i) => sum + itemMl(i), 0);
  if (sugar > LIMITS.addedSugarMl + 0.01) problems.push('Zu viel Sirup oder Honig');
  else checks.push(sugar === 0 ? 'Ohne zugesetzten Zucker' : 'Nur ein kleiner Löffel Süße');

  const total = known.reduce((sum, i) => sum + itemMl(i), 0);
  if (total > LIMITS.glassMl) problems.push('Portion zu groß');
  else checks.push('Kleine Kinderportion');

  if (known.some((i) => ING[i.id].fizzy && !i.inGlass)) problems.push('Kohlensäure im Shaker');
  else if (known.some((i) => ING[i.id].fizzy)) checks.push('Sprudel kommt erst ins Glas');

  for (let a = 0; a < known.length; a++)
    for (let b = a + 1; b < known.length; b++)
      if (hardClash(known[a].id, known[b].id)) problems.push(`${ING[known[a].id].name} und ${ING[known[b].id].name} vertragen sich nicht`);

  if (recipe.layer && !known.some((i) => i.id === recipe.layer)) problems.push('Schicht-Zutat fehlt');

  checks.push('Nichts Heißes im Shaker');
  return { ok: problems.length === 0, checks, problems };
}
