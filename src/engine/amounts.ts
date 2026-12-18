import { ING } from '../data/ingredients';
import type { Ingredient, Recipe, RecipeItem } from '../types';

/** Ein Barlöffel fasst rund 5 ml. */
export const SPOON_ML = 5;

export interface JiggerParts {
  large: number;
  small: number;
  spoons: number;
}

export interface Jigger {
  small: number;
  large: number;
}

/** 0.5 → „½“, 1.5 → „1½“, 2 → „2“ */
export function frac(n: number): string {
  const whole = Math.floor(n + 1e-6);
  const rest = n - whole;
  const f = rest > 0.62 ? '¾' : rest > 0.37 ? '½' : rest > 0.12 ? '¼' : '';
  if (!f) return String(Math.max(whole, 0));
  return whole ? `${whole}${f}` : f;
}

/**
 * Rundet eine Menge so, dass sie sich mit dem Messbecher gut abmessen lässt.
 * Kleine Mengen bleiben Barlöffel (5 ml), größere werden auf den kleinen Messbecher gerundet,
 * wenn die Abweichung höchstens ein Fünftel beträgt.
 */
export function snapMl(ml: number, j: Jigger): number {
  if (ml <= 0) return 0;
  const five = Math.max(5, Math.round(ml / 5) * 5);
  if (ml <= 12) return five;
  const k = Math.max(1, Math.round(ml / j.small));
  const cand = k * j.small;
  if (Math.abs(cand - ml) / ml <= 0.2) return cand;
  return five;
}

/** Zerlegt eine Menge in große und kleine Messbecher und Barlöffel. */
export function jiggerParts(ml: number, j: Jigger): JiggerParts {
  let rest = Math.round(ml);
  let large = 0;
  let small = 0;
  if (j.large > 0) {
    large = Math.floor((rest + 0.01) / j.large);
    rest -= large * j.large;
  }
  if (j.small > 0) {
    small = Math.floor((rest + 0.01) / j.small);
    rest -= small * j.small;
  }
  let spoons = Math.round(rest / SPOON_ML);
  // lieber ein kleiner Messbecher als drei Barlöffel
  if (spoons * SPOON_ML >= j.small && j.small > 0) {
    small += 1;
    spoons = 0;
  }
  return { large, small, spoons };
}

export function jiggerText(p: JiggerParts): string {
  const parts: string[] = [];
  if (p.large) parts.push(p.large === 1 ? '1 großer Messbecher' : `${p.large} große Messbecher`);
  if (p.small) parts.push(p.small === 1 ? '1 kleiner Messbecher' : `${p.small} kleine Messbecher`);
  if (p.spoons) parts.push(`${p.spoons} Barlöffel`);
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} und ${parts[parts.length - 1]}`;
}

/** Volumen einer Zutat im Glas in ml (Eis zählt nicht). */
export function itemMl(item: RecipeItem): number {
  const ing = ING[item.id];
  if (!ing) return 0;
  return ing.unit === 'ml' ? item.amount : item.amount * ing.mlPer;
}

export interface Shown {
  ing: Ingredient;
  /** Menge für alle Gläser */
  total: number;
  /** „60 ml Ananassaft“ oder „3 Erdbeeren“ */
  text: string;
  /** nur die Menge: „60 ml“ oder „3“ */
  qty: string;
  /** Messbecher-Zerlegung (nur für Flüssigkeiten) */
  parts?: JiggerParts;
  partsText?: string;
}

function roundCount(n: number, ing: Ingredient): number {
  // Brüche nur bei Obst, das man teilen kann
  const divisible = ing.amount < 1;
  if (divisible) return Math.max(0.25, Math.round(n * 4) / 4);
  return Math.max(1, Math.round(n));
}

/** Menge einer Zutat für eine bestimmte Zahl von Gläsern, fertig zum Anzeigen. */
export function showItem(item: RecipeItem, glasses: number, j: Jigger): Shown {
  const ing = ING[item.id];
  if (ing.unit === 'ml') {
    const total = snapMl(item.amount, j) * glasses;
    const parts = jiggerParts(total, j);
    const name = ing.id === 'wasser' ? 'stilles Wasser' : ing.name;
    return { ing, total, text: `${total} ml ${name}`, qty: `${total} ml`, parts, partsText: jiggerText(parts) };
  }
  const total = roundCount(item.amount * glasses, ing);
  const noun = ing.noun ?? [ing.name, ing.name];
  const word = total > 1 ? noun[1] : noun[0];
  return { ing, total, text: `${frac(total)} ${word}`, qty: frac(total) };
}

/** Menge im Shaker pro Glas in ml (ohne alles, was direkt ins Glas kommt). */
export function shakeMlPerGlass(recipe: Recipe, j: Jigger): number {
  return recipe.items
    .filter((i) => !i.inGlass)
    .reduce((sum, i) => sum + (ING[i.id].unit === 'ml' ? snapMl(i.amount, j) : itemMl(i)), 0);
}

export function totalMlPerGlass(recipe: Recipe, j: Jigger): number {
  return recipe.items.reduce((sum, i) => sum + (ING[i.id].unit === 'ml' ? snapMl(i.amount, j) : itemMl(i)), 0);
}

/**
 * Teilt die Gläser auf Schüttel-Durchgänge auf. Im Shaker muss Platz zum Schütteln bleiben
 * und er darf für Kinderhände nicht zu schwer werden: höchstens 40 Prozent des Fassungsvermögens.
 */
export function planRounds(mlPerGlass: number, glasses: number, shakerVolume = 750): number[] {
  const max = shakerVolume * 0.4;
  const perRound = Math.max(1, Math.floor(max / Math.max(mlPerGlass, 1)));
  const rounds = Math.ceil(glasses / perRound);
  const out: number[] = [];
  let left = glasses;
  for (let r = rounds; r > 0; r--) {
    const n = Math.ceil(left / r);
    out.push(n);
    left -= n;
  }
  return out;
}
