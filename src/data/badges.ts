import type { Stats } from '../types';

export interface Badge {
  id: string;
  name: string;
  /** Wofür es den Orden gibt (kurz, kindgerecht) */
  how: string;
  /** Fortschritt als [erreicht, Ziel] */
  progress: (s: Stats) => [number, number];
}

// Orden belohnen Ausprobieren, Lernen und gemeinsames Mixen.
// Es gibt bewusst keine Belohnung für tägliche Nutzung oder für viele Getränke.

export const BADGES: Badge[] = [
  { id: 'erster', name: 'Mein erster Cocktail', how: 'Mixe deinen ersten Cocktail.', progress: (s) => [Math.min(s.made, 1), 1] },
  { id: 'werkzeug', name: 'Werkzeug-Kenner', how: 'Lerne dein Barkeeper-Set kennen.', progress: (s) => [s.toolsLearned ? 1 : 0, 1] },
  { id: 'regeln', name: 'Sicherer Barkeeper', how: 'Lerne Mixis fünf Bar-Regeln.', progress: (s) => [s.rulesLearned ? 1 : 0, 1] },
  { id: 'fruechte', name: 'Früchte-Entdecker', how: 'Probiere 8 verschiedene Früchte aus.', progress: (s) => [Math.min(s.fruits.length, 8), 8] },
  { id: 'erfinder', name: 'Kreativer Erfinder', how: 'Erfinde 3 eigene Cocktails.', progress: (s) => [Math.min(s.invented, 3), 3] },
  { id: 'shaker', name: 'Meister des Shakers', how: 'Schüttle dreimal ganze 10 Sekunden.', progress: (s) => [Math.min(s.shakes, 3), 3] },
  { id: 'farben', name: 'Farbenzauberer', how: 'Mixe Cocktails in 4 verschiedenen Farben.', progress: (s) => [Math.min(s.colors.length, 4), 4] },
  { id: 'tropen', name: 'Tropenforscher', how: 'Entdecke 4 tropische Zutaten.', progress: (s) => [Math.min(s.tropical.length, 4), 4] },
  { id: 'welten', name: 'Weltenbummler', how: 'Mixe Cocktails aus 3 Abenteuerwelten.', progress: (s) => [Math.min(s.worlds.length, 3), 3] },
  { id: 'weihnachten', name: 'Weihnachtsbarkeeper', how: 'Mixe einen Weihnachts-Cocktail.', progress: (s) => [s.worlds.includes('weihnachten') ? 1 : 0, 1] },
  { id: 'gastgeber', name: 'Toller Gastgeber', how: 'Mixe für 3 Gäste oder gestalte deine Cocktailkarte.', progress: (s) => [s.maxGlasses >= 3 || s.menuMade ? 1 : 0, 1] },
  { id: 'sammler', name: 'Rezepte-Sammler', how: 'Sammle 5 Rezepte in deinem Rezeptbuch.', progress: (s) => [Math.min(s.saved, 5), 5] },
  {
    id: 'meister',
    name: 'Cocktailmeister',
    how: 'Sammle 8 andere Orden.',
    progress: (s) => [Math.min(s.badges.filter((b) => b !== 'meister').length, 8), 8],
  },
];

export const BADGE: Record<string, Badge> = Object.fromEntries(BADGES.map((b) => [b.id, b]));

/** Liefert alle Orden, die laut Statistik verdient sind. */
export function earned(stats: Stats): string[] {
  const out: string[] = [];
  let s = stats;
  for (const b of BADGES) {
    const [have, need] = b.progress(s);
    if (have >= need) {
      out.push(b.id);
      if (!s.badges.includes(b.id)) s = { ...s, badges: [...s.badges, b.id] };
    }
  }
  return out;
}
