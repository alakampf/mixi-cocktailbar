import { CONFIG } from '../config';
import { ING } from '../data/ingredients';
import type { Recipe, RecipeItem } from '../types';
import { frac, jiggerText, planRounds, shakeMlPerGlass, showItem, type Jigger, type JiggerParts } from './amounts';

// Baut aus einem Rezept die Schritt-für-Schritt-Anleitung.

export type SceneKind =
  | 'tools'
  | 'adult'
  | 'round'
  | 'mash'
  | 'squeeze'
  | 'puree'
  | 'pour'
  | 'spoon'
  | 'leaf'
  | 'pinch'
  | 'ice'
  | 'close'
  | 'shake'
  | 'strain'
  | 'chunk'
  | 'fizz'
  | 'layer'
  | 'stir'
  | 'deco';

export interface Step {
  key: string;
  scene: SceneKind;
  text: string;
  /** abweichender Sprechtext (kürzer, ohne Aufzählung) */
  say?: string;
  /** Erwachsener hilft */
  adult?: boolean;
  /** Teller und Gabel werden gebraucht (Startbild) */
  fork?: boolean;
  /** Zutat für die Illustration */
  ing?: string;
  /** weitere Zutaten (Vorbereitungsschritt) */
  ings?: string[];
  /** Menge als kurzer Text, z. B. „60 ml“ */
  qty?: string;
  parts?: JiggerParts;
  /** Countdown in Sekunden */
  timer?: number;
  /** Durchgang n von m */
  round?: [number, number];
  /** kleiner Zusatztipp von Mixi */
  tip?: string;
}

const ARTICLE = { m: 'der', f: 'die', n: 'das', pl: 'die' } as const;
const VERB = { m: 'kommt', f: 'kommt', n: 'kommt', pl: 'kommen' } as const;

/** Name hinter dem Artikel: „das stille Wasser“, „der Orangensaft“. */
const afterArticle = (id: string) => (id === 'wasser' ? 'stille Wasser' : ING[id].name);
/** Messbecher-Angabe im vierten Fall: „Gib 1 kleinen Messbecher Honig dazu“. */
const asObject = (parts: string) => parts.replace(/\b1 großer\b/, '1 großen').replace(/\b1 kleiner\b/, '1 kleinen');

function list(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} und ${parts[parts.length - 1]}`;
}

export interface Plan {
  steps: Step[];
  rounds: number[];
}

export function buildSteps(recipe: Recipe, glasses: number, jigger: Jigger, hasBlender = false): Plan {
  const steps: Step[] = [];
  let n = 0;
  const push = (s: Omit<Step, 'key'>) => steps.push({ ...s, key: `s${n++}` });
  const glassWord = glasses === 1 ? 'dein Glas' : `${glasses} Gläser`;

  const inShaker = recipe.items.filter((i) => !i.inGlass);
  const inGlass = recipe.items.filter((i) => i.inGlass);
  const rounds = recipe.method === 'shake' ? planRounds(shakeMlPerGlass(recipe, jigger), glasses, CONFIG.shakerVolume) : [glasses];

  // ── Start ──
  /** Maracuja wird ausgelöffelt, alles andere weiche Obst mit der Gabel zerdrückt. */
  const scooped = (id: string) => id === 'maracuja';
  const needsFork = recipe.items.some((i) => ING[i.id].prep === 'mash' && !scooped(i.id) && !i.inGlass);
  // Der Barlöffel gehört auch dann dazu, wenn damit eine kleine Menge abgemessen wird.
  const spoonMeasure =
    inShaker.some((i) => rounds.some((g) => !!showItem(i, g, jigger).parts?.spoons)) || inGlass.some((i) => !!showItem(i, 1, jigger).parts?.spoons);
  const needsSpoon = recipe.items.some((i) => scooped(i.id) || ING[i.id].fizzy) || spoonMeasure || recipe.method === 'build';
  const forkText = needsFork ? ' Du brauchst auch einen tiefen Teller und eine Gabel.' : '';
  if (recipe.method === 'shake') {
    push({
      scene: 'tools',
      fork: needsFork,
      text: `Wasch dir die Hände. Hol deinen Shaker, den Messbecher${needsSpoon ? ', den Barlöffel' : ''} und das Barsieb. Stell ${glassWord} bereit.${forkText}`,
    });
  } else {
    push({ scene: 'tools', fork: needsFork, text: `Wasch dir die Hände. Hol deinen Messbecher und den Barlöffel. Stell ${glassWord} bereit.${forkText}` });
  }

  /** Weiches Obst: auf dem Teller mit der Gabel zerdrücken. */
  const mashStep = (it: RecipeItem, g: number, into: string): Omit<Step, 'key'> => {
    const shown = showItem(it, g, jigger);
    if (scooped(it.id)) return { scene: 'pour', ing: it.id, qty: shown.qty, text: `Löffle ${shown.text} mit dem Barlöffel aus. Gib das Innere ${into}.` };
    return {
      scene: 'mash',
      ing: it.id,
      qty: shown.qty,
      text: `Lege ${shown.text} auf einen tiefen Teller. Zerdrücke alles mit der Gabel zu Mus. Schiebe das Mus ${into}.`,
      tip: 'Reifes Obst lässt sich am leichtesten zerdrücken.',
    };
  };
  /** Festes Obst: ein Erwachsener püriert es. */
  const pureeStep = (it: RecipeItem, g: number, into: string): Omit<Step, 'key'> => {
    const shown = showItem(it, g, jigger);
    return {
      scene: 'puree',
      adult: true,
      ing: it.id,
      qty: shown.qty,
      text: `Ein Erwachsener püriert ${shown.text} mit dem Pürierstab. Gieße das Mus ${into}.`,
      tip: 'Ein Schluck Saft im Becher hilft beim Pürieren.',
    };
  };
  /** Festes Obst ohne Pürierstab: klein geschnitten ins Glas. */
  const piecesText = (id: string, text: string, where: string) =>
    id === 'blaubeere' ? `Gib ${text}${where}.` : id === 'traube' || id === 'kirsche' ? `Gib die Hälften von ${text}${where}.` : `Gib ${text} in kleinen Stücken${where}.`;

  // ── Vorbereitung mit einem Erwachsenen ──
  const cutItems = recipe.items.filter((i) => ['mash', 'squeeze', 'chunk'].includes(ING[i.id].prep));
  const needsKnife = cutItems.filter((i) => !['himbeere', 'blaubeere', 'brombeere'].includes(i.id));
  if (cutItems.length) {
    const names = cutItems.map((i) => showItem(i, glasses, jigger).text);
    const notes = cutItems.map((i) => ING[i.id].adultNote).filter(Boolean) as string[];
    push({
      scene: 'adult',
      adult: needsKnife.length > 0,
      ings: cutItems.map((i) => i.id),
      text: needsKnife.length
        ? `Jetzt hilft dir ein Erwachsener. Ihr wascht und schneidet zusammen: ${list(names)}.`
        : `Wasche das Obst gut ab: ${list(names)}.`,
      say: needsKnife.length ? 'Jetzt hilft dir ein Erwachsener. Ihr wascht und schneidet zusammen das Obst.' : 'Wasche das Obst gut ab.',
      tip: notes[0],
    });
  }

  const pourText = (it: RecipeItem, g: number, first: boolean, where: string): Omit<Step, 'key'> => {
    const ing = ING[it.id];
    const shown = showItem(it, g, jigger);
    const measure = shown.partsText ? ` Das ${shown.parts!.large + shown.parts!.small + shown.parts!.spoons === 1 ? 'ist' : 'sind'} ${shown.partsText}.` : '';
    const text = first
      ? `Zuerst ${VERB[ing.gender]} ${ARTICLE[ing.gender]} ${afterArticle(it.id)} ${where}. Miss ${shown.qty} ab.${measure}`
      : `Jetzt ${VERB[ing.gender]} ${ARTICLE[ing.gender]} ${afterArticle(it.id)} dazu. Miss ${shown.qty} ab.${measure}`;
    return { scene: 'pour', ing: it.id, qty: shown.qty, parts: shown.parts, text };
  };

  // ── Durchgänge im Shaker ──
  if (recipe.method === 'shake') {
    rounds.forEach((g, r) => {
      const round: [number, number] | undefined = rounds.length > 1 ? [r + 1, rounds.length] : undefined;
      const add = (s: Omit<Step, 'key'>) => push({ ...s, round });
      if (round) {
        add({
          scene: 'round',
          text:
            r === 0
              ? `Dein Shaker braucht Platz zum Schütteln. Darum mixen wir in ${rounds.length} Runden. Runde 1: ${g === 1 ? 'ein Glas' : `${g} Gläser`}.`
              : `Runde ${r + 1}! Spüle den Shaker kurz aus. Jetzt mixen wir ${g === 1 ? 'noch ein Glas' : `noch ${g} Gläser`}.`,
        });
      }
      for (const [pos, it] of inShaker.entries()) {
        const ing = ING[it.id];
        const shown = showItem(it, g, jigger);
        switch (ing.prep) {
          case 'mash':
            add(mashStep(it, g, 'in den Shaker'));
            break;
          case 'squeeze':
            add({
              scene: 'squeeze',
              ing: it.id,
              qty: shown.qty,
              text: `Presse ${shown.text} aus. Gieße den Saft in den Shaker.`,
              tip: 'Pass auf, dass keine Kerne mitkommen.',
            });
            break;
          case 'chunk':
            add(pureeStep(it, g, 'in den Shaker'));
            break;
          case 'pour':
            if (ing.role === 'sweet') {
              add({
                scene: 'spoon',
                ing: it.id,
                qty: shown.qty,
                parts: shown.parts,
                text: `Gib ${asObject(shown.partsText || shown.qty)} ${ing.name} dazu.`,
              });
            } else {
              // „Zuerst“ nur, wenn der Shaker wirklich noch leer ist
              add(pourText(it, g, pos === 0, 'in den Shaker'));
            }
            break;
          case 'leaf':
            add({
              scene: 'leaf',
              ing: it.id,
              qty: shown.qty,
              text:
                it.id === 'gurke'
                  ? `Gib ${shown.text} in den Shaker.`
                  : `Zupfe ${shown.text} ab. Klatsche sie einmal zwischen den Händen. Dann ab in den Shaker!`,
              tip: it.id === 'gurke' ? undefined : 'Beim Klatschen duften die Blätter ganz stark.',
            });
            break;
          case 'pinch':
            add({ scene: 'pinch', ing: it.id, qty: shown.qty, text: `Streue ${shown.text} in den Shaker.` });
            break;
          case 'ice':
            add({ scene: 'ice', ing: it.id, qty: shown.qty, text: `Gib ${shown.text} dazu.` });
            break;
        }
      }
      add({ scene: 'close', adult: true, text: 'Lass dir helfen, den Shaker fest zu verschließen.' });
      add({
        scene: 'shake',
        timer: 10,
        text: 'Jetzt wird geschüttelt! Halte den Shaker mit beiden Händen fest.',
      });
      add({
        scene: 'strain',
        text:
          g === 1
            ? 'Öffne den Shaker. Gieße deinen Cocktail durch das Barsieb in dein Glas.'
            : `Öffne den Shaker. Gieße den Cocktail durch das Barsieb. Verteile ihn gerecht auf ${g} Gläser.`,
        tip: 'Wenn der Deckel klemmt, hilft dir ein Erwachsener.',
      });
    });
  } else {
    // ohne Schütteln: alles direkt ins Glas
    for (const [pos, it] of inShaker.entries()) {
      const ing = ING[it.id];
      const shown = showItem(it, 1, jigger);
      if (ing.prep === 'pour' && ing.role !== 'sweet') {
        push(pourText(it, 1, pos === 0, glasses > 1 ? 'in jedes Glas' : 'ins Glas'));
      } else if (ing.prep === 'ice') push({ scene: 'ice', ing: it.id, qty: shown.qty, text: `Gib ${shown.text} ${glasses > 1 ? 'in jedes Glas' : 'ins Glas'}.` });
      else if (ing.prep === 'squeeze') push({ scene: 'squeeze', ing: it.id, qty: shown.qty, text: `Presse ${shown.text} aus. Gieße den Saft ${glasses > 1 ? 'in jedes Glas' : 'ins Glas'}.` });
      else if (ing.prep === 'mash') push(mashStep(it, glasses, glasses > 1 ? 'gerecht in die Gläser' : 'ins Glas'));
      else if (ing.prep === 'chunk') push(pureeStep(it, glasses, glasses > 1 ? 'gerecht in die Gläser' : 'ins Glas'));
      else if (ing.role === 'sweet') push({ scene: 'spoon', ing: it.id, qty: shown.qty, parts: shown.parts, text: `Gib ${asObject(shown.partsText || shown.qty)} ${ing.name} dazu.` });
      else push({ scene: 'leaf', ing: it.id, qty: shown.qty, text: `Gib ${shown.text} ${glasses > 1 ? 'in jedes Glas' : 'ins Glas'}.` });
    }
  }

  // ── direkt ins Glas ──
  const each = glasses > 1 ? ' in jedes Glas' : '';
  for (const it of inGlass) {
    const ing = ING[it.id];
    const shown = showItem(it, 1, jigger);
    if (it.id === recipe.layer) continue;
    if (ing.prep === 'chunk') {
      push({ scene: 'chunk', ing: it.id, qty: shown.qty, text: piecesText(it.id, shown.text, each || ' ins Glas') });
    } else if (ing.fizzy) {
      push({
        scene: 'fizz',
        ing: it.id,
        qty: shown.qty,
        parts: shown.parts,
        text: `Fülle${each} mit ${shown.qty} ${ing.name} auf. ${shown.partsText ? `Das ${shown.parts!.large + shown.parts!.small + shown.parts!.spoons === 1 ? 'ist' : 'sind'} ${shown.partsText}. ` : ''}Rühre einmal sanft mit dem Barlöffel um.`,
        tip: 'Sprudel darf nie in den Shaker. Sonst spritzt alles heraus!',
      });
    } else {
      push({ scene: 'leaf', ing: it.id, qty: shown.qty, text: `Gib ${shown.text}${each || ' ins Glas'}.` });
    }
  }
  if (recipe.method === 'build' && !inGlass.some((i) => ING[i.id].fizzy)) {
    push({ scene: 'stir', text: 'Rühre alles fünfmal mit dem Barlöffel um.' });
  }
  if (recipe.layer) {
    const it = recipe.items.find((i) => i.id === recipe.layer)!;
    const shown = showItem(it, 1, jigger);
    push({
      scene: 'layer',
      ing: it.id,
      qty: shown.qty,
      parts: shown.parts,
      text: `Jetzt kommt der Zaubertrick! Lass ${asObject(shown.partsText || shown.qty)} ${ING[it.id].name} langsam am Rand${each || ' ins Glas'} laufen. Nicht umrühren!`,
      tip: 'Der Sirup sinkt nach unten. So entsteht ein Farbverlauf.',
    });
  }

  // ── Dekoration ──
  push({
    scene: 'deco',
    adult: /Erwachsene/.test(recipe.deco),
    text: `Jetzt darfst du deinen Cocktail dekorieren! ${recipe.deco}`,
  });

  return { steps, rounds };
}

/** Benötigte Utensilien für die Rezeptkarte. */
export function toolsFor(recipe: Recipe): { id: 'shaker' | 'jigger' | 'spoon' | 'strainer' | 'glass' | 'press' | 'forkplate' | 'blender'; name: string }[] {
  const out: { id: any; name: string }[] = [];
  if (recipe.method === 'shake') out.push({ id: 'shaker', name: 'Shaker' });
  out.push({ id: 'jigger', name: 'Messbecher' });
  out.push({ id: 'spoon', name: 'Barlöffel' });
  if (recipe.method === 'shake') out.push({ id: 'strainer', name: 'Barsieb' });
  out.push({ id: 'glass', name: 'Glas' });
  if (recipe.items.some((i) => ING[i.id].prep === 'squeeze')) out.push({ id: 'press', name: 'Zitruspresse' });
  if (recipe.items.some((i) => ING[i.id].prep === 'mash' && i.id !== 'maracuja' && !i.inGlass)) out.push({ id: 'forkplate', name: 'Teller und Gabel' });
  if (recipe.items.some((i) => ING[i.id].prep === 'chunk' && !i.inGlass)) out.push({ id: 'blender', name: 'Pürierstab' });
  return out;
}

/** Einleitung für die vorgelesene Zutatenliste. */
export const needText = (glasses: number) => `Für ${glasses === 1 ? 'ein Glas' : `${glasses} Gläser`} brauchst du Folgendes.`;

export { frac, jiggerText };
