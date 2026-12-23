import { load, remove, save } from './storage';

// Merkt sich, bei welchem Schritt die Zubereitung gerade steht.
// Lädt das iPad die App mittendrin neu, geht es genau dort weiter.

const KEY = 'mixi.zubereitung.v1';
/** Danach fängt die Zubereitung wieder von vorn an. */
const FRESH_MS = 45 * 60 * 1000;

interface Progress {
  recipeId: string;
  glasses: number;
  index: number;
  at: number;
}

export function readProgress(now = Date.now()): Progress | null {
  const p = load<Progress | null>(KEY, null);
  if (!p || typeof p.recipeId !== 'string' || !Number.isInteger(p.index) || !Number.isInteger(p.glasses)) return null;
  if (p.index < 1 || p.glasses < 1 || p.glasses > 4 || now - p.at > FRESH_MS || p.at > now + 60000) return null;
  return p;
}

export const saveProgress = (recipeId: string, glasses: number, index: number) => save(KEY, { recipeId, glasses, index, at: Date.now() } satisfies Progress);
export const clearProgress = () => remove(KEY);
