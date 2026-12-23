import { describe, expect, it } from 'vitest';
import { ALLERGEN_LABELS, INGREDIENTS, ING } from '../data/ingredients';
import { RECIPES } from '../data/recipes';
import { DEFAULT_SETTINGS } from '../lib/store';
import type { Allergen, Settings, Taste } from '../types';
import { jiggerParts, jiggerText, planRounds, showItem, snapMl, totalMlPerGlass } from './amounts';
import { fromBase, generate, surprise, variant } from './generator';
import { findClash } from './harmony';
import { matchOne, matchText } from './match';
import { makeRng } from './rng';
import { checkRecipe, nowForbidden } from './safety';
import { buildSteps } from './steps';

const S: Settings = { ...DEFAULT_SETTINGS };
const J = { small: 15, large: 30 };
const TASTES: Taste[] = ['suess', 'sauer', 'fruchtig', 'cremig', 'sprudelig', 'ueberraschend'];

describe('Messbecher', () => {
  it('rechnet in Messbecher um', () => {
    expect(jiggerText(jiggerParts(60, J))).toBe('2 große Messbecher');
    expect(jiggerText(jiggerParts(15, J))).toBe('1 kleiner Messbecher');
    expect(jiggerText(jiggerParts(45, J))).toBe('1 großer Messbecher und 1 kleiner Messbecher');
    expect(jiggerText(jiggerParts(5, J))).toBe('1 Barlöffel');
    expect(snapMl(40, J)).toBe(45);
    expect(snapMl(60, J)).toBe(60);
    expect(snapMl(5, J)).toBe(5);
    expect(snapMl(40, { small: 20, large: 40 })).toBe(40);
  });
  it('teilt große Mengen auf Durchgänge auf', () => {
    expect(planRounds(130, 1)).toEqual([1]);
    expect(planRounds(130, 2)).toEqual([2]);
    expect(planRounds(130, 4)).toEqual([2, 2]);
    expect(planRounds(130, 3)).toEqual([2, 1]);
  });
});

describe('Texteingabe', () => {
  it('erkennt Zutaten trotz Tippfehlern', () => {
    expect(matchOne('Erdbere')).toMatchObject({ status: 'ok', id: 'erdbeere' });
    expect(matchOne('bannane')).toMatchObject({ status: 'ok', id: 'banane' });
    expect(matchOne('Hafermilch')).toMatchObject({ status: 'ok', id: 'haferdrink' });
    expect(matchOne('Sprudel')).toMatchObject({ status: 'ok', id: 'mineralwasser' });
    expect(matchOne('ein bisschen Honig')).toMatchObject({ status: 'ok', id: 'honig' });
    expect(matchOne('Weintrauben')).toMatchObject({ status: 'ok', id: 'traube' });
    expect(matchOne('Möhrensaft')).toMatchObject({ status: 'ok', id: 'karottensaft' });
    expect(matchText('Erdbeeren und Minze')).toHaveLength(2);
  });
  it('lehnt Ungeeignetes ab', () => {
    for (const w of ['Bier', 'Rotwein', 'Rum', 'Wodka', 'wodca', 'Sekt', 'Gin', 'Eierlikör', 'Whisky'])
      expect(matchOne(w), w).toMatchObject({ status: 'blocked', reason: 'alkohol' });
    for (const w of ['Cola', 'Kaffee', 'Energy Drink', 'Red Bull', 'Eistee', 'Kakao'])
      expect(matchOne(w), w).toMatchObject({ status: 'blocked', reason: 'koffein' });
    expect(matchOne('Chili')).toMatchObject({ status: 'blocked' });
    expect(matchOne('heiße Milch')).toMatchObject({ status: 'blocked', reason: 'heiss' });
    expect(matchOne('Spülmittel').status).toBe('unknown');
    expect(matchOne('xyz').status).toBe('unknown');
  });
});

describe('Grundrezepte', () => {
  it('bestehen alle die Sicherheitsprüfung', () => {
    for (const base of RECIPES) {
      const r = fromBase(base, S);
      expect(r, base.id).not.toBeNull();
      expect(r!.safety.ok, base.id).toBe(true);
      const ml = totalMlPerGlass(r!, J);
      expect(ml, base.id).toBeGreaterThanOrEqual(100);
      expect(ml, base.id).toBeLessThanOrEqual(220);
      const plan = buildSteps(r!, 4, J);
      expect(plan.steps.length).toBeGreaterThan(4);
      for (const st of plan.steps) expect(st.text).not.toMatch(/undefined|NaN/);
    }
  });
  it('werden bei Allergien angepasst oder aussortiert', () => {
    const s: Settings = { ...S, allergies: ['milch', 'zitrus'], excluded: ['banane'] };
    let ok = 0;
    for (const base of RECIPES) {
      const r = fromBase(base, s);
      if (!r) continue;
      ok++;
      for (const it of r.items) {
        expect(ING[it.id].allergens).not.toContain('milch');
        expect(ING[it.id].allergens).not.toContain('zitrus');
        expect(it.id).not.toBe('banane');
      }
    }
    expect(ok).toBeGreaterThan(20);
  });
});

describe('Generator', () => {
  const all = INGREDIENTS.map((i) => i.id);
  it('erzeugt aus beliebigen Kombinationen sichere, sinnvolle Rezepte', () => {
    const rng = makeRng(42);
    for (let n = 0; n < 1500; n++) {
      const count = 1 + Math.floor(rng() * 6);
      const picks = Array.from({ length: count }, () => all[Math.floor(rng() * all.length)]);
      const tastes = TASTES.filter(() => rng() < 0.25).slice(0, 2);
      const allowExtras = rng() < 0.5;
      const r = generate({ picks, tastes, allowExtras, seed: n }, S);
      const label = `${picks.join(',')} | ${tastes.join(',')} | ${allowExtras}`;
      expect(r.safety.ok, label + ' → ' + r.safety.checks.join(';')).toBe(true);
      expect(checkRecipe(r, S).ok, label).toBe(true);
      const ml = totalMlPerGlass(r, J);
      expect(ml, label).toBeGreaterThanOrEqual(90);
      expect(ml, label).toBeLessThanOrEqual(220);
      expect(r.name.length, label).toBeGreaterThan(2);
      expect(r.name, label).not.toMatch(/\{|undefined/);
      expect(r.story, label).not.toMatch(/\{|undefined/);
      // Kohlensäure nie im Shaker
      for (const it of r.items) if (ING[it.id].fizzy) expect(it.inGlass, label).toBe(true);
      // im Modus „nur meine Zutaten“ kommt höchstens Wasser dazu
      if (!allowExtras) for (const it of r.items) expect(picks.includes(it.id) || it.id === 'wasser', label + ' extra ' + it.id).toBe(true);
      const plan = buildSteps(r, 1 + (n % 4), J);
      for (const st of plan.steps) expect(st.text, label).not.toMatch(/undefined|NaN/);
      for (const it of r.items) expect(showItem(it, 3, J).text).not.toMatch(/undefined|NaN/);
    }
  });
  it('beachtet Allergien und Vorrat', () => {
    const s: Settings = { ...S, allergies: ['milch', 'kokos'], pantry: ['apfelsaft', 'orangensaft', 'erdbeere', 'zitrone', 'eis'] };
    for (let n = 0; n < 200; n++) {
      const r = generate({ picks: ['erdbeere', 'milch'], tastes: ['cremig'], allowExtras: true, seed: n }, s);
      for (const it of r.items) {
        expect(ING[it.id].allergens).not.toContain('milch');
        expect(['apfelsaft', 'orangensaft', 'erdbeere', 'zitrone', 'eis', 'wasser']).toContain(it.id);
      }
    }
  });
  it('schlägt bei unpassenden Kombinationen einen Tausch vor', () => {
    const c = findClash(['milch', 'zitrone'], () => true);
    expect(c?.hard).toBe(true);
    expect(c?.replace).toBe('zitrone');
    expect(c?.suggestion).toBeTruthy();
    expect(findClash(['erdbeere', 'apfelsaft'], () => true)).toBeNull();
    expect(findClash(['mineralwasser', 'milch'], () => true)?.hard).toBe(true);
  });
  it('liefert Überraschungen und Varianten', () => {
    for (let n = 0; n < 50; n++) {
      const r = surprise(S, undefined, n);
      expect(r.safety.ok).toBe(true);
      const v = variant(r, S);
      expect(v.safety.ok).toBe(true);
      expect(v.name).not.toBe(r.name);
    }
  });
});

describe('Obst vorbereiten', () => {
  const stepsFor = (picks: string[], hasBlender: boolean) => {
    const r = generate({ picks, tastes: [], allowExtras: false, seed: 7 }, { ...S, hasBlender });
    return { r, texts: buildSteps(r, 1, J).steps.map((st) => st.text) };
  };
  it('zerdrückt weiches Obst mit der Gabel auf dem Teller', () => {
    const { texts } = stepsFor(['erdbeere', 'apfelsaft'], true);
    expect(texts[0]).toMatch(/tiefen Teller und eine Gabel/);
    expect(texts.some((t) => /Lege .*Erdbeeren auf einen tiefen Teller\. Zerdrücke alles mit der Gabel zu Mus\./.test(t))).toBe(true);
  });
  it('lässt festes Obst von einem Erwachsenen pürieren', () => {
    for (const id of ['mango', 'pfirsich', 'blaubeere', 'apfel']) {
      const { r, texts } = stepsFor([id, 'apfelsaft'], true);
      expect(r.items.find((i) => i.id === id)?.inGlass, id).toBeFalsy();
      expect(texts.some((t) => /Ein Erwachsener püriert .* mit dem Pürierstab/.test(t)), id).toBe(true);
    }
  });
  it('gibt festes Obst ohne Pürierstab klein geschnitten ins Glas', () => {
    const { r, texts } = stepsFor(['mango', 'apfelsaft'], false);
    expect(r.items.find((i) => i.id === 'mango')?.inGlass).toBe(true);
    expect(texts.some((t) => /Mango in kleinen Stücken ins Glas/.test(t))).toBe(true);
  });
  it('verlangt nie, Obst mit dem Barlöffel zu zerdrücken', () => {
    for (const base of RECIPES) {
      for (const hasBlender of [true, false]) {
        const r = fromBase(base, { ...S, hasBlender });
        if (!r) continue;
        for (const st of buildSteps(r, 2, J).steps) expect(st.text, base.id).not.toMatch(/Barlöffel zu Mus/);
      }
    }
  });
});

describe('Sicherheit rund um Allergien', () => {
  const allergens = Object.keys(ALLERGEN_LABELS) as Allergen[];
  it('verwendet auch in der Dekoration nichts Ausgeschlossenes', () => {
    for (const a of allergens) {
      const ctx = { ...S, allergies: [a] };
      for (const b of RECIPES) {
        const r = fromBase(b, ctx);
        if (r) expect(nowForbidden(r, ctx), `${a} ${b.id} ${r.deco}`).toEqual([]);
      }
      const main = INGREDIENTS.filter((i) => i.main).map((i) => i.id);
      main.forEach((id, k) => {
        const r = generate({ picks: [id, main[(k * 7 + 3) % main.length]], tastes: [], allowExtras: true, seed: k + 1 }, ctx);
        expect(nowForbidden(r, ctx), `${a} ${id} ${r.deco}`).toEqual([]);
      });
    }
    for (const i of INGREDIENTS.filter((x) => x.main && x.id !== 'wasser')) {
      const ctx = { ...S, excluded: [i.id] };
      for (const b of RECIPES) {
        const r = fromBase(b, ctx);
        if (r) expect(nowForbidden(r, ctx), `${i.id} ${b.id} ${r.deco}`).toEqual([]);
      }
    }
  });
  it('erkennt, wenn ein gespeichertes Rezept nicht mehr passt, und zaubert es passend neu', () => {
    for (const b of RECIPES) {
      const r = fromBase(b, S)!;
      for (const a of allergens) {
        const ctx = { ...S, allergies: [a] };
        if (!nowForbidden(r, ctx).length) continue;
        const v = variant(r, ctx as any);
        expect(v.safety.ok, `${b.id} ${a}`).toBe(true);
        expect(nowForbidden(v, ctx), `${b.id} ${a}`).toEqual([]);
      }
    }
  });
});

describe('Anleitung', () => {
  it('nennt den Barlöffel, wenn er gebraucht wird, und sagt „Zuerst“ nur beim leeren Shaker', () => {
    for (const b of RECIPES) {
      const r = fromBase(b, S)!;
      for (const g of [1, 2, 3, 4]) {
        const { steps } = buildSteps(r, g, { small: 15, large: 30 }, true);
        const used = steps.slice(1).some((s) => /Barlöffel/.test(s.text) || !!s.parts?.spoons);
        if (used) expect(steps[0].text, `${b.id} ${g}`).toMatch(/Barlöffel/);
        const adds = steps.filter((s) => ['mash', 'squeeze', 'puree', 'pour', 'spoon', 'leaf', 'pinch', 'ice', 'round'].includes(s.scene));
        adds.forEach((s, i) => {
          if (/^Zuerst/.test(s.text)) expect(i === 0 || adds[i - 1].scene === 'round', `${b.id} ${s.text}`).toBe(true);
        });
      }
    }
  });
});
