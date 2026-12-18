import { genitive } from '../config';
import { ING } from '../data/ingredients';
import { WORLD } from '../data/worlds';
import type { RecipeItem, Taste, WorldId } from '../types';
import { itemMl } from './amounts';
import { COLOR_WORD, colorFamily } from './color';
import { pick, type Rng } from './rng';

// Kreative Namen und kleine Geschichten für selbst erfundene Cocktails.

/** Wortstamm für zusammengesetzte Namen: „Erdbeer“-Wirbel */
export const STEM: Record<string, string> = {
  erdbeere: 'Erdbeer', himbeere: 'Himbeer', blaubeere: 'Blaubeer', banane: 'Bananen', apfel: 'Apfel', orange: 'Orangen',
  ananas: 'Ananas', mango: 'Mango', wassermelone: 'Melonen', kiwi: 'Kiwi', pfirsich: 'Pfirsich', zitrone: 'Zitronen',
  limette: 'Limetten', apfelsaft: 'Apfel', orangensaft: 'Orangen', ananassaft: 'Ananas', mangosaft: 'Mango',
  kirschsaft: 'Kirsch', traubensaft: 'Trauben', maracujasaft: 'Maracuja', pfirsichsaft: 'Pfirsich', wasser: 'Wasser',
  mineralwasser: 'Sprudel', kokoswasser: 'Kokos', milch: 'Milch', haferdrink: 'Hafer', kokosmilch: 'Kokos', minze: 'Minz',
  basilikum: 'Basilikum', zimt: 'Zimt', vanille: 'Vanille', honig: 'Honig', grenadine: 'Granatapfel', erdbeersirup: 'Erdbeer',
  holundersirup: 'Holunder', eis: 'Eis', birne: 'Birnen', kirsche: 'Kirsch', traube: 'Trauben', brombeere: 'Brombeer',
  maracuja: 'Maracuja', mandarine: 'Mandarinen', gurke: 'Gurken', zitronensaft: 'Zitronen', limettensaft: 'Limetten',
  birnensaft: 'Birnen', johannisbeersaft: 'Johannisbeer', karottensaft: 'Karotten', joghurt: 'Joghurt', mandeldrink: 'Mandel',
  himbeersirup: 'Himbeer', ahornsirup: 'Ahorn',
};

/** Name der Zutat in Sätzen wie „mit {z}“ */
const IN_STORY: Record<string, string> = {
  banane: 'Banane', apfel: 'Apfel', orange: 'Orange', kirsche: 'Kirschen', traube: 'Trauben', wasser: 'Wasser',
  eis: 'Eis',
};
const storyName = (id: string) => IN_STORY[id] ?? ING[id]?.name ?? id;

const GENERAL_NAMES = [
  '{z}-Wirbel', '{z}-Sonne', '{z}-Blitz', '{z}-Traum', '{z}-Zauber', '{z}-Welle', '{z}-Wunder', '{z}-Rakete', '{z}-Sturm',
  '{z}-Glück', '{z}-Feuerwerk', '{z}-Spaß', 'Mixis {z}-Mix', '{z}-Regenbogen', '{z}-Hüpfer', '{z}-Knaller',
];

const TASTE_NAMES: Record<Taste, string[]> = {
  suess: ['{z}-Traum', '{z}-Kuss', '{z}-Wolke', 'Süßer {z}-Schatz'],
  sauer: ['{z}-Zisch', 'Saurer {z}-Blitz', '{z}-Grimasse', '{z}-Kitzler'],
  fruchtig: ['{z}-Garten', '{z}-Feuerwerk', '{z}-Fest', 'Bunter {z}-Korb'],
  cremig: ['{z}-Wolke', '{z}-Schnee', '{z}-Kuschler', 'Sanfter {z}-Traum'],
  sprudelig: ['{z}-Sprudel', '{z}-Blubber', '{z}-Prickel', '{z}-Fontäne'],
  ueberraschend: ['{z}-Geheimnis', '{z}-Überraschung', '{z}-Rätsel', 'Verrückter {z}-Mix'],
};

const GENERAL_STORIES = [
  'Mixi hat lange in der Küche getüftelt. Dann machte es plopp, und dieser Cocktail mit {z} war erfunden!',
  'Dieses Rezept gibt es nur ein einziges Mal auf der Welt. Du hast es erfunden, mit {z} und ganz viel Fantasie.',
  'Eines Morgens tanzte Mixi mit {z} durch die Küche. Am Ende landete alles im Shaker. Zum Glück!',
  'Pssst, das ist ein Geheimrezept mit {z}. Nur echte Barkeeper wissen, wie man es schüttelt.',
  'Der Cocktail leuchtet {farbe} wie ein kleiner Schatz. Wer ihn probiert, muss sofort lächeln.',
  'Mixi sagt, in diesem Glas steckt ein kleines Abenteuer. Es schmeckt nach {z} und nach guter Laune.',
  'Alle Gäste fragen, wer diesen Cocktail mit {z} gemixt hat. Das warst natürlich du!',
];

/** Die Zutat, die dem Cocktail seinen Charakter gibt. */
export function heroes(items: RecipeItem[]): string[] {
  const rank = (i: RecipeItem) => {
    const ing = ING[i.id];
    if (!ing) return -1;
    const roleWeight = { fruit: 3, base: 2, creamy: 1.6, sour: 1.2, aroma: 1.1, sweet: 0.8, fizz: 0.3, ice: 0 }[ing.role];
    const neutral = ing.tags.includes('neutral') ? 0.05 : 1;
    const mine = i.extra ? 0.5 : 1;
    return roleWeight * neutral * mine * (1 + Math.min(itemMl(i), 90) / 90 + ing.tint / 5);
  };
  return [...items]
    .filter((i) => rank(i) > 0.2)
    .sort((a, b) => rank(b) - rank(a))
    .map((i) => i.id);
}

export interface NameInput {
  items: RecipeItem[];
  tastes: Taste[];
  world?: WorldId;
  color: string;
  childName: string;
  avoid?: string[];
}

export function inventName(input: NameInput, rng: Rng): string {
  const hs = heroes(input.items);
  const hero = hs[0] ?? 'wasser';
  const second = hs.find((h) => STEM[h] !== STEM[hero] && ['fruit', 'base', 'creamy'].includes(ING[h].role) && !ING[h].tags.includes('neutral'));
  const fizzy = input.items.some((i) => ING[i.id]?.fizzy);
  const creamy = input.items.some((i) => ING[i.id]?.creamy);
  const stem = STEM[hero] ?? 'Frucht';
  let pool: string[];
  if (input.world) pool = WORLD[input.world].names;
  else {
    pool = [...GENERAL_NAMES];
    for (const t of input.tastes) pool = pool.concat(TASTE_NAMES[t], TASTE_NAMES[t]);
  }
  for (let tries = 0; tries < 12; tries++) {
    const template = pick(rng, pool);
    // Namen sollen zum Getränk passen: kein „Sprudel“ ohne Kohlensäure, keine „Milch“ ohne Cremiges
    if (!fizzy && /sprudel|blubber|prickel|brause|spritz|fontäne|zisch/i.test(template)) continue;
    if (!creamy && /milch|sahne|wolke|schnee|creme/i.test(template) && tries < 8) continue;
    let z = stem;
    // manchmal zwei Zutaten im Namen: „Erdbeer-Mango-Wirbel“
    if (second && template.startsWith('{z}-') && template.length + stem.length + STEM[second].length < 28 && rng() < 0.3) z = `${stem}-${STEM[second]}`;
    let name = template.replace('{z}', z);
    if (input.childName && !input.world && !/^(Mixis|Süßer|Saurer|Bunter|Sanfter|Verrückter)/.test(name) && rng() < 0.3) {
      name = `${genitive(input.childName)} ${name}`;
    }
    if (!input.avoid?.includes(name)) return name;
  }
  return `${stem}-Mix`;
}

export function inventStory(input: NameInput, rng: Rng): string {
  const hs = heroes(input.items);
  const hero = hs[0] ?? 'wasser';
  const pool = input.world ? WORLD[input.world].stories : GENERAL_STORIES;
  const template = pick(rng, pool);
  return template.replace(/\{z\}/g, storyName(hero)).replace(/\{farbe\}/g, COLOR_WORD[colorFamily(input.color)]);
}
