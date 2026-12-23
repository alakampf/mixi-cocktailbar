import { CONFIG } from '../src/config';
import { INGREDIENTS, ING } from '../src/data/ingredients';
import { LINES, fixedLines } from '../src/data/lines';
import { RECIPES } from '../src/data/recipes';
import { showItem } from '../src/engine/amounts';
import { DECO_TEXT, fromBase, generate } from '../src/engine/generator';
import { findClash } from '../src/engine/harmony';
import { buildSteps, needText } from '../src/engine/steps';
import { clipKey, sentences } from '../src/lib/clips';
import type { Recipe, Settings } from '../src/types';

// Sammelt alle Sätze, die Mixi sprechen kann, sortiert nach Wichtigkeit.
// Stufe 1: feste Sätze (Begrüßung, Zutatenbar, Hilfe, Regeln, Orden)
// Stufe 2: Zubereitungsschritte der fertigen Cocktails
// Stufe 3: Zubereitungsschritte für selbst erfundene Cocktails und für drei oder vier Gläser
// Stufe 4: Namen, Geschichten und Zutatenlisten zum Antippen, seltene Hinweise

export interface Line {
  key: string;
  text: string;
  tier: number;
}

export interface CollectOptions {
  name?: string;
  jiggerSmall?: number;
  jiggerLarge?: number;
}

export function collect(o: CollectOptions = {}): Line[] {
  const settings: Settings = {
    childName: o.name ?? CONFIG.childName,
    barName: CONFIG.barName,
    dedication: CONFIG.dedication,
    signature: CONFIG.signature,
    accent: 'mango',
    favoriteWorlds: [],
    allergies: [],
    excluded: [],
    pantry: [],
    jiggerSmall: o.jiggerSmall ?? CONFIG.jiggerSmall,
    jiggerLarge: o.jiggerLarge ?? CONFIG.jiggerLarge,
    hasBlender: true,
    volume: 1,
    speech: true,
    autoRead: true,
    introSeen: true,
  };
  const jigger = { small: settings.jiggerSmall, large: settings.jiggerLarge };
  const seen = new Map<string, Line & { n: number; order: number }>();
  let order = 0;
  const add = (tier: number, text: string) => {
    for (const s of sentences(text)) {
      const key = clipKey(s);
      const hit = seen.get(key);
      if (hit) {
        hit.n++;
        if (tier < hit.tier) hit.tier = tier;
      } else seen.set(key, { key, text: s, tier, n: 1, order: order++ });
    }
  };

  // Stufe 1
  for (const t of fixedLines(settings)) add(1, t);
  for (const i of INGREDIENTS.filter((x) => x.main)) add(1, LINES.partner(i.name));

  // fertige Cocktails, Weihnachten zuerst (passend zum Geschenk)
  const bases = [...RECIPES].sort((a, b) => Number(b.world === 'weihnachten') - Number(a.world === 'weihnachten'));
  const ready = bases.map((b) => fromBase(b, settings)).filter(Boolean) as Recipe[];
  const stepsOf = (r: Recipe, glasses: number, tier: number) => {
    for (const blender of [false, true]) {
      for (const st of buildSteps(r, glasses, jigger, blender).steps) {
        add(tier, st.say ?? st.text);
        if (st.tip) add(tier, st.tip);
      }
    }
  };
  for (const r of ready) stepsOf(r, 1, 2);
  for (const r of ready) stepsOf(r, 2, 2);
  for (const d of Object.values(DECO_TEXT)) add(3, d);

  // Stufe 4
  for (const r of ready) {
    add(4, `${r.name}. ${r.story} ${r.deco}`);
    add(4, needText(1));
    for (const it of r.items) add(4, `${showItem(it, 1, jigger).text}.`);
  }
  for (const g of [2, 3, 4]) add(4, needText(g));

  // Stufe 3
  for (const r of ready) for (const g of [3, 4]) stepsOf(r, g, 3);
  const mains = INGREDIENTS.filter((x) => x.main && x.role !== 'ice');
  let seed = 1;
  const invent = (picks: string[]) => {
    for (const allowExtras of [true, false]) {
      const r = generate({ picks, tastes: [], allowExtras, seed: seed++ }, settings);
      if (!r.safety.ok) continue;
      stepsOf(r, 1, 3);
    }
  };
  for (const a of mains) invent([a.id]);
  for (let i = 0; i < mains.length; i++) for (let j = i + 1; j < mains.length; j++) invent([mains[i].id, mains[j].id]);
  for (const i of INGREDIENTS) {
    add(4, LINES.moreKnown(i.name));
    add(4, LINES.moreGuess(i.name));
    add(4, LINES.moreHave(i.name));
    add(4, LINES.moreBanned(i.name));
  }
  for (let i = 0; i < mains.length; i++) {
    for (let j = i + 1; j < mains.length; j++) {
      const c = findClash([mains[i].id, mains[j].id], () => true, []);
      if (c) add(4, `Hmm. ${c.why} ${c.suggestion ? LINES.clashSwap(ING[c.suggestion].name) : LINES.clashDrop(ING[c.replace].name)}`);
    }
  }

  // innerhalb einer Stufe: häufige Sätze zuerst
  return [...seen.values()]
    .sort((a, b) => a.tier - b.tier || (a.tier === 1 ? a.order - b.order : b.n - a.n || a.order - b.order))
    .map(({ key, text, tier }) => ({ key, text, tier }));
}
