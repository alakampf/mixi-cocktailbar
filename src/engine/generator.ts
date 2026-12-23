import { ING, INGREDIENTS, JUICE_FRUIT } from '../data/ingredients';
import { RECIPES } from '../data/recipes';
import type { BaseRecipe, GarnishKind, GlassKind, Recipe, RecipeItem, Settings, Taste, WorldId } from '../types';
import { itemMl } from './amounts';
import { colorFamily, mixColor } from './color';
import { clashes, groupAffinity, hardClash, kinship } from './harmony';
import { inventName, inventStory } from './naming';
import { makeRng, newSeed, pick, uid, type Rng } from './rng';
import { checkRecipe, decoAllowed, isAllowed, sanitizeItems } from './safety';

// ──────────────────────────────────────────────────────────────
//  Mixis Rezeptgenerator
//
//  1. Aus der Datenbank wird das Grundrezept gesucht, das am besten zu den
//     gewählten Zutaten und Wünschen passt. Es liefert erprobte Mengenverhältnisse.
//  2. Die gewählten Zutaten werden eingesetzt, fehlende Bausteine (Flüssigkeit,
//     Frische, Süße) nach Regeln ergänzt oder weggelassen.
//  3. Mengen, Süße und Säure werden ausbalanciert und auf Kinderportion gebracht.
//  4. Jedes Ergebnis läuft durch die Sicherheitsprüfung.
// ──────────────────────────────────────────────────────────────

export interface GenInput {
  picks: string[];
  tastes: Taste[];
  /** false = nur die gewählten Zutaten (plus Wasser), true = Mixi darf passende Zutaten ergänzen */
  allowExtras: boolean;
  world?: WorldId;
  seed?: number;
  avoidNames?: string[];
}

type Ctx = Pick<Settings, 'allergies' | 'excluded' | 'pantry' | 'hasBlender' | 'childName'>;

const TARGET_ML = 150;
const round5 = (n: number) => Math.round(n / 5) * 5;
const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

const GARNISH_BY_ID: [string, GarnishKind][] = [
  ['orange', 'orange'], ['zitrone', 'zitrone'], ['limette', 'limette'], ['erdbeere', 'erdbeere'], ['ananas', 'ananas'],
  ['kiwi', 'kiwi'], ['wassermelone', 'melone'], ['apfel', 'apfel'], ['banane', 'banane'], ['blaubeere', 'beeren'],
  ['himbeere', 'beeren'], ['minze', 'minze'], ['mandarine', 'orange'], ['brombeere', 'beeren'], ['orangensaft', 'orange'],
  ['ananassaft', 'ananas'], ['zitronensaft', 'zitrone'], ['limettensaft', 'limette'], ['zimt', 'zimt'], ['kokosmilch', 'kokosrand'],
  ['apfelsaft', 'apfel'],
];

export const DECO_TEXT: Record<GarnishKind, string> = {
  none: 'Ein bunter Papier-Trinkhalm macht deinen Cocktail fertig.',
  orange: 'Stecke eine Orangenscheibe an den Glasrand. Ein Erwachsener schneidet sie für dich.',
  zitrone: 'Stecke eine Zitronenscheibe an den Glasrand. Ein Erwachsener schneidet sie für dich.',
  limette: 'Stecke eine Limettenscheibe an den Glasrand. Ein Erwachsener schneidet sie für dich.',
  erdbeere: 'Stecke eine Erdbeere an den Glasrand. Ein Erwachsener schneidet sie unten ein.',
  ananas: 'Ein kleines Stück Ananas am Glasrand, von einem Erwachsenen vorbereitet.',
  minze: 'Lege einen kleinen Minzzweig oben auf deinen Cocktail.',
  kiwi: 'Eine Kiwischeibe am Glasrand sieht toll aus. Ein Erwachsener schneidet sie.',
  apfel: 'Stecke eine dünne Apfelscheibe an den Glasrand. Ein Erwachsener schneidet sie.',
  melone: 'Ein kleines Melonendreieck am Glasrand, von einem Erwachsenen geschnitten.',
  beeren: 'Lass zwei oder drei Beeren oben schwimmen.',
  banane: 'Stecke eine Bananenscheibe an den Glasrand.',
  zimt: 'Streue einen Hauch Zimt oben auf deinen Cocktail.',
  stern: 'Ein Erwachsener sticht aus einer Apfelscheibe einen Stern aus. Stecke ihn an den Glasrand.',
  kokosrand: 'Tauche den Glasrand in etwas Saft und dann in Kokosraspel.',
};

function chooseGarnish(ids: string[], ctx: Pick<Settings, 'allergies' | 'excluded'>): GarnishKind {
  for (const [id, g] of GARNISH_BY_ID) if (ids.includes(id) && decoAllowed(DECO_TEXT[g], ctx)) return g;
  return decoAllowed(DECO_TEXT.stern, ctx) ? 'stern' : 'none';
}

const ROLE_ORDER = { fruit: 0, sour: 1, base: 2, creamy: 3, sweet: 4, aroma: 5, ice: 6, fizz: 7 } as const;

/** Bringt die Zutaten in die Reihenfolge der Zubereitung. */
function orderItems(items: RecipeItem[]): RecipeItem[] {
  return [...items].sort((a, b) => {
    const A = ING[a.id];
    const B = ING[b.id];
    if (!!a.inGlass !== !!b.inGlass) return a.inGlass ? 1 : -1;
    if (ROLE_ORDER[A.role] !== ROLE_ORDER[B.role]) return ROLE_ORDER[A.role] - ROLE_ORDER[B.role];
    return itemMl(b) - itemMl(a);
  });
}

interface Draft {
  items: RecipeItem[];
  name: string;
  story: string;
  tastes: Taste[];
  glass: GlassKind;
  garnish: GarnishKind;
  deco: string;
  layer?: string;
  notes: string[];
  source: Recipe['source'];
  world?: WorldId;
  baseId?: string;
  picks?: string[];
  allowExtras?: boolean;
}

/** Letzter Schritt für jedes Rezept: Sicherheit, Farbe, Methode, Schwierigkeit. */
function finish(d: Draft, ctx: Ctx): Recipe {
  let items = sanitizeItems(d.items, ctx.hasBlender);
  let layer = d.layer && items.some((i) => i.id === d.layer) ? d.layer : undefined;
  if (layer && items.some((i) => ING[i.id].role === 'creamy')) layer = undefined;
  items = items.map((i) => (i.id === layer ? { ...i, inGlass: true } : i));
  items = orderItems(items);

  const color = mixColor(items, layer);
  const color2 = layer ? ING[layer].color : undefined;
  const shakeMl = items.filter((i) => !i.inGlass).reduce((s, i) => s + itemMl(i), 0);
  const method: Recipe['method'] = shakeMl >= 30 ? 'shake' : 'build';

  const prepWork = items.filter((i) => ['mash', 'squeeze', 'chunk'].includes(ING[i.id].prep)).length;
  const count = items.filter((i) => i.id !== 'eis').length;
  let difficulty: 1 | 2 | 3 = 1;
  if (prepWork >= 1 || count >= 5) difficulty = 2;
  if (layer || prepWork >= 3 || count >= 7 || (prepWork >= 2 && count >= 5)) difficulty = 3;
  const minutes = Math.max(4, Math.round(3 + count * 0.5 + prepWork * 1.2 + (layer ? 1 : 0)));

  const safety = checkRecipe({ items, layer }, ctx);
  return {
    id: uid(),
    baseId: d.baseId,
    source: d.source,
    world: d.world,
    name: d.name,
    story: d.story,
    items,
    tastes: d.tastes,
    glass: d.glass,
    garnish: d.garnish,
    deco: d.deco,
    layer,
    color,
    color2,
    method,
    difficulty,
    minutes,
    notes: d.notes,
    safety: { ok: safety.ok, checks: safety.ok ? safety.checks : safety.problems },
    picks: d.picks,
    allowExtras: d.allowExtras,
    createdAt: Date.now(),
  };
}

// ── Grundrezepte aus der Datenbank ────────────────────────────

/** Sucht einen Ersatz für eine Zutat, die nicht erlaubt ist. */
function substitute(id: string, others: string[], ctx: Ctx): string | null {
  const out = ING[id];
  const cands = INGREDIENTS.filter(
    (c) =>
      c.main &&
      c.id !== id &&
      !others.includes(c.id) &&
      isAllowed(c.id, ctx) &&
      c.unit === out.unit &&
      (kinship(c.id, id) >= 2 || (out.role === 'creamy' && c.role === 'creamy')) &&
      others.every((o) => !hardClash(c.id, o)),
  );
  cands.sort((a, b) => kinship(b.id, id) + groupAffinity(b.id, others) * 0.2 - (kinship(a.id, id) + groupAffinity(a.id, others) * 0.2));
  return cands[0]?.id ?? null;
}

/** Macht aus einem Grundrezept ein fertiges Rezept. null, wenn es wegen Allergien nicht geht. */
export function fromBase(base: BaseRecipe, ctx: Ctx, source: Recipe['source'] = 'welt'): Recipe | null {
  const items: RecipeItem[] = [];
  const notes: string[] = [];
  const ids = base.items.map((i) => i[0]);
  for (const [id, amount] of base.items) {
    if (!ING[id]) continue;
    if (isAllowed(id, ctx)) {
      items.push({ id, amount });
      continue;
    }
    const others = ids.filter((o) => o !== id);
    const sub = substitute(id, others.concat(items.map((i) => i.id)), ctx);
    if (sub) {
      items.push({ id: sub, amount: ING[sub].unit === 'ml' ? Math.min(amount, ING[sub].max) : ING[sub].amount });
      notes.push(`Statt ${ING[id].name} nehmen wir ${ING[sub].name}.`);
      continue;
    }
    const role = ING[id].role;
    if (role === 'aroma' || role === 'sweet' || role === 'ice' || role === 'sour' || ING[id].prep === 'chunk') continue;
    if (role === 'fruit' && base.items.some(([o]) => o !== id && ING[o]?.role === 'base' && !ING[o].tags.includes('neutral'))) continue;
    return null;
  }
  const volume = items.reduce((s, i) => s + itemMl(i), 0);
  if (volume < 90) return null;
  const have = items.map((i) => i.id);
  const garnishOk = decoAllowed(base.deco, ctx) && decoAllowed(DECO_TEXT[base.garnish], ctx);
  const garnish = garnishOk ? base.garnish : chooseGarnish(have, ctx);
  const r = finish(
    {
      items,
      name: base.name,
      story: base.story,
      tastes: base.tastes,
      glass: base.glass,
      garnish,
      deco: garnishOk ? base.deco : DECO_TEXT[garnish],
      layer: base.layer,
      notes,
      source,
      world: base.world === 'klassiker' ? undefined : base.world,
      baseId: base.id,
    },
    ctx,
  );
  return r.safety.ok ? r : null;
}

export function worldRecipes(world: WorldId): BaseRecipe[] {
  return RECIPES.filter((r) => r.world === world);
}

/** Sind alle Zutaten im Vorrat? (Wasser ist immer da.) Ohne gepflegten Vorrat: unbekannt → true. */
export function inPantry(ids: string[], pantry: string[]): boolean {
  if (!pantry.length) return true;
  return ids.every((id) => id === 'wasser' || pantry.includes(id));
}

/** „Überrasch mich!“: zieht ein Grundrezept, bevorzugt Lieblingswelten und Vorrat. */
export function surprise(settings: Settings, avoidBaseId?: string, seed = newSeed()): Recipe {
  const rng = makeRng(seed);
  const pool: { r: Recipe; w: number }[] = [];
  for (const base of RECIPES) {
    if (base.id === avoidBaseId) continue;
    const r = fromBase(base, settings, 'ueberraschung');
    if (!r) continue;
    let w = 1;
    if (base.world !== 'klassiker' && settings.favoriteWorlds.includes(base.world)) w *= 2.5;
    if (settings.pantry.length && inPantry(r.items.map((i) => i.id), settings.pantry)) w *= 4;
    pool.push({ r, w });
  }
  if (!pool.length) return generate({ picks: ['apfelsaft'], tastes: [], allowExtras: false }, settings);
  let roll = rng() * pool.reduce((s, p) => s + p.w, 0);
  for (const p of pool) {
    roll -= p.w;
    if (roll <= 0) return p.r;
  }
  return pool[pool.length - 1].r;
}

// ── Eigene Kreationen ─────────────────────────────────────────

function scoreTemplate(r: BaseRecipe, picks: string[], tastes: Taste[], world: WorldId | undefined, rng: Rng): number {
  const core = r.items.map((i) => i[0]).filter((id) => id !== 'wasser' && id !== 'eis');
  let overlap = 0;
  let related = 0;
  for (const p of picks) {
    if (core.includes(p)) overlap++;
    else if (core.some((c) => !picks.includes(c) && kinship(p, c) >= 2)) related++;
  }
  if (overlap + related === 0) return -99;
  const unused = core.filter((c) => !picks.includes(c) && !picks.some((p) => kinship(p, c) >= 2)).length;
  const taste = tastes.filter((t) => r.tastes.includes(t)).length;
  return 3 * overlap + 1.2 * related - 0.7 * unused + 1.2 * taste + (world && r.world === world ? 1 : 0) + rng() * 0.9;
}

export function generate(input: GenInput, settings: Settings): Recipe {
  const ctx: Ctx = settings;
  const rng = makeRng(input.seed ?? newSeed());
  const notes: string[] = [];
  let picks = [...new Set(input.picks)].filter((id) => ING[id] && isAllowed(id, ctx));
  // Was sich technisch nicht verträgt (Milch und Säure, Sprudel und Milch), wird vorab aufgelöst.
  for (let guard = 0; guard < 8; guard++) {
    const conflicts = (id: string) => picks.filter((o) => o !== id && hardClash(id, o)).length;
    const worst = [...picks].sort((a, b) => conflicts(b) - conflicts(a))[0];
    if (!worst || conflicts(worst) === 0) break;
    const partner = picks.find((o) => o !== worst && hardClash(worst, o))!;
    // bei Gleichstand bleibt die cremige Zutat, die saure oder sprudelnde geht
    const out = conflicts(partner) === conflicts(worst) && ING[worst].role === 'creamy' ? partner : worst;
    const stay = out === worst ? partner : worst;
    picks = picks.filter((p) => p !== out);
    notes.push(`${ING[out].name} und ${ING[stay].name} vertragen sich nicht. Ich habe ${ING[out].name} weggelassen.`);
  }
  const avail = (id: string) =>
    isAllowed(id, ctx) && (id === 'wasser' || !settings.pantry.length || settings.pantry.includes(id) || picks.includes(id));

  const bag = new Map<string, RecipeItem>();
  const ids = () => [...bag.keys()];
  const has = (pred: (i: (typeof INGREDIENTS)[number]) => boolean) => ids().some((id) => pred(ING[id]));
  const fits = (id: string) => ids().every((o) => !clashes(id, o));
  const addExtra = (id: string, amount = ING[id].amount): boolean => {
    if (bag.has(id) || !avail(id) || !fits(id)) return false;
    if (ING[id].addedSugar && has((i) => !!i.addedSugar)) return false;
    bag.set(id, { id, amount, extra: true });
    return true;
  };

  // 1. passendes Grundrezept suchen
  let template: BaseRecipe | null = null;
  let bestScore = 0.5;
  for (const r of RECIPES) {
    const s = scoreTemplate(r, picks, input.tastes, input.world, rng);
    if (s > bestScore) {
      bestScore = s;
      template = r;
    }
  }
  const tAmount = new Map<string, number>(template?.items ?? []);
  const usedT = new Set<string>();

  // 2. gewählte Zutaten einsetzen, Mengen aus dem Grundrezept übernehmen
  for (const p of picks) {
    const ing = ING[p];
    let amount = ing.amount;
    if (tAmount.has(p)) {
      amount = tAmount.get(p)!;
      usedT.add(p);
    } else {
      const sib = [...tAmount.keys()].find(
        (c) => !picks.includes(c) && !usedT.has(c) && kinship(p, c) >= 2 && ING[c].unit === ing.unit && ING[c].role === ing.role,
      );
      if (sib) {
        if (ing.unit === 'ml') amount = tAmount.get(sib)!;
        usedT.add(sib);
      }
    }
    bag.set(p, { id: p, amount });
  }

  // nur ein Süßmacher
  const sweeteners = ids().filter((id) => ING[id].addedSugar);
  if (sweeteners.length > 1) {
    sweeteners.slice(1).forEach((id) => bag.delete(id));
    notes.push(`Ein Süßmacher reicht. Ich nehme ${ING[sweeteners[0]].name}.`);
  }

  // 3. sinnvolle Ergänzungen aus dem Grundrezept
  if (input.allowExtras && template) {
    const prio = { sour: 0, base: 1, creamy: 2, fruit: 3, aroma: 4, fizz: 5, sweet: 6, ice: 9 } as const;
    const extras = template.items
      .filter(([id]) => !bag.has(id) && !usedT.has(id) && id !== 'wasser' && id !== 'eis' && ING[id].prep !== 'chunk')
      .sort((a, b) => prio[ING[a[0]].role] - prio[ING[b[0]].role]);
    let added = 0;
    for (const [id, amount] of extras) {
      if (added >= 2) break;
      if (addExtra(id, amount)) added++;
    }
    if (tAmount.has('wasser') && !bag.has('wasser')) bag.set('wasser', { id: 'wasser', amount: tAmount.get('wasser')!, extra: true });
  }

  // 4. Es braucht genug Flüssigkeit
  const liquidMl = () =>
    ids()
      .filter((id) => ING[id].unit === 'ml' && ['base', 'creamy', 'fizz'].includes(ING[id].role))
      .reduce((s, id) => s + bag.get(id)!.amount, 0);
  if (liquidMl() < 15) {
    let done = false;
    if (input.allowExtras) {
      const wantCreamy = input.tastes.includes('cremig');
      const cands = INGREDIENTS.filter(
        (c) => c.main && c.unit === 'ml' && (c.role === 'base' || (wantCreamy && c.role === 'creamy')) && !c.tags.includes('neutral'),
      )
        .map((c) => ({ c, s: groupAffinity(c.id, ids()) + (wantCreamy && c.creamy ? 1.5 : 0) + rng() * 0.4 }))
        .sort((a, b) => b.s - a.s);
      for (const { c } of cands) {
        if (addExtra(c.id)) {
          done = true;
          break;
        }
      }
    }
    if (!done && !bag.has('wasser')) {
      bag.set('wasser', { id: 'wasser', amount: 90, extra: true });
      if (!input.allowExtras && picks.length) notes.push('Ich habe Wasser dazugegeben. Mit einem Saft schmeckt es noch fruchtiger!');
    }
  }

  // 5. Geschmackswünsche
  const wants = (t: Taste) => input.tastes.includes(t);
  const tryBest = (cands: [string, number][]) => {
    const sorted = cands
      .map(([id, amount]) => ({ id, amount, s: groupAffinity(id, ids()) + rng() * 0.5 }))
      .sort((a, b) => b.s - a.s);
    for (const c of sorted) if (addExtra(c.id, c.amount)) return c.id;
    return null;
  };
  if (wants('cremig') && !has((i) => !!i.creamy)) {
    const got = input.allowExtras ? tryBest([['banane', 0.5], ['milch', 60], ['haferdrink', 60], ['kokosmilch', 30]]) : null;
    if (!got) notes.push('Für cremig brauchst du Banane, Milch, Haferdrink oder Kokosmilch.');
  }
  if (wants('sprudelig') && !has((i) => !!i.fizzy)) {
    const got = input.allowExtras ? addExtra('mineralwasser', 45) : false;
    if (got) bag.delete('wasser');
    else notes.push('Für Sprudel brauchst du Mineralwasser. Es passt aber nicht zu Milch.');
  }
  if (wants('sauer') && !has((i) => i.role === 'sour')) {
    const tropical = has((i) => i.tags.includes('tropisch'));
    const got = input.allowExtras ? tryBest(tropical ? [['limette', 0.25]] : [['zitrone', 0.25], ['limette', 0.25]]) : null;
    if (!got && !has((i) => i.sour >= 3)) notes.push('Für sauer brauchst du Zitrone oder Limette.');
  }
  if (wants('fruchtig') && !has((i) => i.role === 'fruit' && i.prep !== 'chunk') && input.allowExtras) {
    tryBest([['erdbeere', 3], ['himbeere', 6], ['mango', 0.25], ['pfirsich', 0.5], ['blaubeere', 10], ['kiwi', 0.5], ['wassermelone', 1]]);
  }
  if (wants('ueberraschend') && input.allowExtras && !has((i) => i.role === 'aroma')) {
    const got = tryBest([['minze', 4], ['zimt', 1], ['vanille', 1], ['basilikum', 3]]);
    if (got) notes.push(`Überraschung! Ich habe ${ING[got].name} dazugegeben.`);
  }

  // Viel Obst? Dann von jeder Sorte etwas weniger, damit noch Flüssigkeit ins Glas passt.
  const fruitIds = () => ids().filter((id) => ING[id].unit === 'count' && ING[id].mlPer > 0);
  const fruitMl = () => fruitIds().reduce((s, id) => s + itemMl(bag.get(id)!), 0);
  if (fruitMl() > 90) {
    const f = 90 / fruitMl();
    for (const id of fruitIds()) {
      const it = bag.get(id)!;
      const step = ING[id].amount < 1 ? 0.25 : 1;
      it.amount = Math.max(step, Math.round((it.amount * f) / step) * step);
    }
  }

  // 6. Mengen auf Kinderportion bringen. Säfte und Milch füllen das Glas, Wasser streckt nur.
  const flex = () => ids().filter((id) => ING[id].unit === 'ml' && ['base', 'creamy', 'fizz'].includes(ING[id].role));
  const isThin = (id: string) => ING[id].tags.includes('neutral');
  const total = () => ids().reduce((s, id) => s + itemMl(bag.get(id)!), 0);
  const sumOf = (list: string[]) => list.reduce((s, id) => s + bag.get(id)!.amount, 0);
  {
    const rich = flex().filter((id) => !isThin(id));
    const thin = flex().filter(isThin);
    const fixed = total() - sumOf(flex());
    const room = Math.max(45, TARGET_ML - fixed);
    if (rich.length) {
      const thinShare = thin.length ? clamp(sumOf(thin), 30, room * 0.45) : 0;
      const fRich = clamp((room - thinShare) / Math.max(sumOf(rich), 1), 0.4, 2.5);
      for (const id of rich) bag.get(id)!.amount = clamp(round5(bag.get(id)!.amount * fRich), 15, ING[id].max);
      const fThin = thin.length ? thinShare / Math.max(sumOf(thin), 1) : 1;
      for (const id of thin) bag.get(id)!.amount = clamp(round5(bag.get(id)!.amount * fThin), 15, ING[id].max);
    } else if (thin.length) {
      const f = room / Math.max(sumOf(thin), 1);
      for (const id of thin) bag.get(id)!.amount = clamp(round5(bag.get(id)!.amount * f), 15, ING[id].max);
    }
    let guard = 0;
    while (total() > 185 && guard++ < 40) {
      const biggest = flex().sort((a, b) => bag.get(b)!.amount - bag.get(a)!.amount)[0];
      if (!biggest || bag.get(biggest)!.amount <= 15) break;
      bag.get(biggest)!.amount -= 5;
    }
    // immer noch zu viel? Dann fliegen Ergänzungen wieder raus.
    for (const id of flex()) {
      if (total() <= 200) break;
      if (bag.get(id)!.extra && flex().length > 1) bag.delete(id);
    }
    guard = 0;
    while (total() < 115 && guard++ < 40) {
      const target = flex()
        .filter((id) => bag.get(id)!.amount < ING[id].max)
        .sort((a, b) => ING[a].sweet - ING[b].sweet)[0];
      if (!target) break;
      bag.get(target)!.amount += 5;
    }
  }

  // 7. Saft mit Wasser strecken (weniger Zucker, schmeckt leichter)
  {
    const juices = ids().filter((id) => ING[id].role === 'base' && ING[id].sweet >= 3);
    const juiceMl = sumOf(juices);
    const thinMl = sumOf(ids().filter((id) => isThin(id) || id === 'kokoswasser'));
    if (!has((i) => i.role === 'creamy') && juiceMl >= 75 && thinMl < 30 && isAllowed('wasser', ctx)) {
      const take = juiceMl >= 120 ? 45 : 30;
      for (const id of juices) {
        const it = bag.get(id)!;
        it.amount = Math.max(15, round5(it.amount - (take * it.amount) / juiceMl));
      }
      const sparkling = ids().find((id) => ING[id].fizzy);
      const target = sparkling ?? 'wasser';
      const w = bag.get(target);
      if (w) w.amount += take - thinMl > 0 ? take - thinMl : 0;
      else bag.set('wasser', { id: 'wasser', amount: take, extra: true });
    }
  }

  if (total() < 100 && isAllowed('wasser', ctx)) {
    const need = clamp(round5(120 - total()), 15, 90);
    const w = bag.get('wasser');
    if (w) w.amount = Math.min(ING.wasser.max, w.amount + need);
    else bag.set('wasser', { id: 'wasser', amount: need, extra: true });
  }

  // 8. Süße und Säure ausbalancieren
  const points = (k: 'sweet' | 'sour') => ids().reduce((s, id) => s + (itemMl(bag.get(id)!) * ING[id][k]) / 100, 0);
  if (!wants('sauer') && points('sour') > points('sweet') * 1.25 + 0.2) {
    const sourItem = ids().find((id) => ING[id].role === 'sour' && bag.get(id)!.amount > (ING[id].unit === 'ml' ? 5 : 0.25));
    if (sourItem) bag.get(sourItem)!.amount = ING[sourItem].unit === 'ml' ? 5 : 0.25;
    else if (input.allowExtras && addExtra('honig', 5)) notes.push('Ein Löffel Honig macht deinen Cocktail runder.');
  }
  if (wants('suess') && !has((i) => !!i.addedSugar) && points('sweet') < 4.5 && input.allowExtras) {
    if (addExtra('honig', 5)) notes.push('Für die Extraportion Süße gibt es einen Löffel Honig.');
  }
  if (points('sweet') > 6.5) {
    const sweetest = flex().sort((a, b) => ING[b].sweet - ING[a].sweet)[0];
    if (sweetest && bag.get(sweetest)!.amount >= 45) {
      bag.get(sweetest)!.amount -= 15;
      const w = bag.get('wasser');
      if (w) w.amount += 15;
      else if (!has((i) => i.role === 'creamy')) bag.set('wasser', { id: 'wasser', amount: 15, extra: true });
    }
  }

  // 9. Eis zum Schütteln
  if (!bag.has('eis') && input.allowExtras && avail('eis')) bag.set('eis', { id: 'eis', amount: 2, extra: true });

  // 10. Farbverlauf mit Sirup
  let layer: string | undefined;
  for (const id of ['grenadine', 'erdbeersirup']) {
    if (bag.has(id) && !has((i) => i.role === 'creamy')) {
      const fam = colorFamily(mixColor([...bag.values()], id));
      if (fam !== 'rot' && fam !== 'rosa') layer = id;
    }
  }

  const items = [...bag.values()];
  const allIds = items.map((i) => i.id);
  const garnish = chooseGarnish(allIds.filter((id) => picks.includes(id)).concat(allIds), ctx);
  let glass: GlassKind = pick(rng, ['becher', 'lang', 'kelch'] as GlassKind[]);
  if (has((i) => i.role === 'creamy')) glass = 'becher';
  if (wants('ueberraschend')) glass = 'kelch';
  if (has((i) => !!i.fizzy) || layer) glass = 'lang';

  const extraNames = items.filter((i) => i.extra && i.id !== 'wasser' && i.id !== 'eis').map((i) => ING[i.id].name);
  if (extraNames.length && !notes.some((n) => n.startsWith('Überraschung'))) {
    const listed = extraNames.length > 1 ? `${extraNames.slice(0, -1).join(', ')} und ${extraNames[extraNames.length - 1]}` : extraNames[0];
    notes.unshift(`Ich habe ${listed} dazugegeben. Das passt gut!`);
  }
  if (items.some((i) => ING[i.id].prep === 'chunk') && !settings.hasBlender) {
    notes.push('Festes Obst kommt in kleinen Stücken direkt ins Glas.');
  }

  const color = mixColor(items, layer);
  const nameInput = { items, tastes: input.tastes, world: input.world, color, childName: settings.childName, avoid: input.avoidNames };
  const recipe = finish(
    {
      items,
      name: inventName(nameInput, rng),
      story: inventStory(nameInput, rng),
      tastes: input.tastes,
      glass,
      garnish,
      deco: DECO_TEXT[garnish],
      layer,
      notes,
      source: 'eigen',
      world: input.world,
      picks,
      allowExtras: input.allowExtras,
    },
    ctx,
  );
  if (recipe.safety.ok) return recipe;

  // Sicherheitsnetz: Sollte die Prüfung scheitern, wird alles Fragliche entfernt.
  const safeItems = recipe.items.filter(
    (i) => isAllowed(i.id, ctx) && recipe.items.every((o) => o.id === i.id || !hardClash(i.id, o.id) || ING[o.id].role === 'creamy'),
  );
  if (!safeItems.some((i) => ING[i.id].unit === 'ml' && ING[i.id].role !== 'sweet')) safeItems.push({ id: 'wasser', amount: 90, extra: true });
  return finish({ ...recipe, items: safeItems, layer: undefined, notes: [...notes, 'Ich habe das Rezept etwas angepasst, damit es gut gelingt.'], picks, allowExtras: input.allowExtras }, ctx);
}

/** „Noch einmal zaubern“: neue Variante mit denselben Hauptzutaten. */
export function variant(recipe: Recipe, settings: Settings): Recipe {
  const picks = recipe.picks ?? recipe.items.filter((i) => i.id !== 'wasser' && i.id !== 'eis').map((i) => i.id);
  return generate(
    {
      picks,
      tastes: recipe.tastes,
      allowExtras: recipe.allowExtras ?? true,
      world: recipe.world,
      avoidNames: [recipe.name],
    },
    settings,
  );
}

/** Passende Frucht zum Saft oder umgekehrt (für Tipps). */
export const juiceFruit = (id: string) => JUICE_FRUIT[id];
