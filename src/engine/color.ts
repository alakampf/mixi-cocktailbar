import { ING } from '../data/ingredients';
import type { RecipeItem } from '../types';
import { itemMl } from './amounts';

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function shade(hex: string, amount: number): string {
  const [r, g, b] = hexToRgb(hex);
  const t = amount < 0 ? 0 : 255;
  const p = Math.abs(amount);
  return rgbToHex(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
}

const WATER = '#DDF3FB';

/** Mischfarbe aus Zutaten. Kräftig färbende Zutaten zählen stärker. */
export function mixColor(items: { id: string; amount: number }[], skip?: string): string {
  let r = 0;
  let g = 0;
  let b = 0;
  let w = 0;
  let volume = 0;
  let tinted = 0;
  for (const it of items) {
    const ing = ING[it.id];
    if (!ing || it.id === skip || ing.role === 'ice') continue;
    const ml = itemMl(it as RecipeItem) || (ing.unit === 'count' ? 2 : 0);
    volume += ml;
    const weight = ml * ing.tint;
    if (weight <= 0) continue;
    tinted += ml;
    const [cr, cg, cb] = hexToRgb(ing.color);
    // im linearen Raum mischen, das ergibt sattere Farben
    r += weight * cr * cr;
    g += weight * cg * cg;
    b += weight * cb * cb;
    w += weight;
  }
  if (w <= 0) return WATER;
  let color: [number, number, number] = [Math.sqrt(r / w), Math.sqrt(g / w), Math.sqrt(b / w)];
  // viel Wasser hellt auf
  const dilution = volume > 0 ? 1 - tinted / volume : 0;
  if (dilution > 0) {
    const k = Math.min(0.45, dilution * 0.55);
    color = [color[0] + (255 - color[0]) * k, color[1] + (250 - color[1]) * k, color[2] + (240 - color[2]) * k];
  }
  return rgbToHex(color[0], color[1], color[2]);
}

export type ColorFamily = 'rot' | 'rosa' | 'orange' | 'gelb' | 'gruen' | 'blau' | 'lila' | 'weiss';

export function colorFamily(hex: string): ColorFamily {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.22 || (l > 0.9 && s < 0.6)) return 'weiss';
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  if (h < 12 || h >= 335) return l > 0.68 ? 'rosa' : 'rot';
  if (h < 40) return 'orange';
  if (h < 68) return 'gelb';
  if (h < 170) return 'gruen';
  if (h < 255) return 'blau';
  if (h < 300) return 'lila';
  return l > 0.6 ? 'rosa' : 'lila';
}

export const COLOR_WORD: Record<ColorFamily, string> = {
  rot: 'rot',
  rosa: 'rosa',
  orange: 'orange',
  gelb: 'goldgelb',
  gruen: 'grün',
  blau: 'blau',
  lila: 'lila',
  weiss: 'schneeweiß',
};
