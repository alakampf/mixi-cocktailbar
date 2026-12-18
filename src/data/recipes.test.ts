import { describe, expect, it } from 'vitest';
import { ING, INGREDIENTS } from './ingredients';
import { RECIPES } from './recipes';
import { WORLD, WORLDS } from './worlds';
import type { GarnishKind, Taste, WorldId } from '../types';

const WORLD_IDS: WorldId[] = ['dino', 'weltraum', 'piraten', 'unterwasser', 'zauber', 'helden', 'eis', 'weihnachten', 'weltreise'];

const REQUIRED_NAMES = [
  'T-Rex-Trank', 'Vulkan-Punsch', 'Dino-Dschungelsaft',
  'Raketentreibstoff', 'Galaxien-Wirbel', 'Sternenstaub', 'Mars-Mix',
  'Goldener Piratenschatz', 'Kapitänsgeheimnis', 'Schatzinsel-Sprudel',
  'Delfin-Zauber', 'Poseidons Perle', 'Korallen-Kuss',
  'Drachenfeuer', 'Unsichtbarkeitstrank', 'Zauberer-Elixier',
  'Superkraft-Saft', 'Blitzgeschwindigkeit', 'Riesenpower',
  'Pinguin-Punsch', 'Nordlicht-Zauber', 'Schneesturm',
  'Rudolphs Rentiersaft', 'Weihnachtszauber', 'Wichtel-Punsch',
  'Ecuador-Dschungel', 'Karibik-Sonne', 'Hawaii-Welle', 'Brasilien-Zauber', 'Singapur-Sonnenaufgang',
];

const TASTES: Taste[] = ['suess', 'sauer', 'fruchtig', 'cremig', 'sprudelig', 'ueberraschend'];
const GARNISHES: GarnishKind[] = [
  'none', 'orange', 'zitrone', 'limette', 'erdbeere', 'ananas', 'minze', 'kiwi', 'apfel', 'melone', 'beeren', 'banane', 'zimt', 'stern', 'kokosrand',
];
const WATERS = ['wasser', 'mineralwasser', 'kokoswasser'];
const UNSAFE_DECO = /spie(ß|ss)|zahnstocher|schirmchen|bonbon|perle[n]? aus|zuckerperlen|nuss|nüsse/i;
const ALCOHOL = /\b(rum|bier|wein|sekt|wodka|gin|whisky|likör|schnaps|prost)\b/i;

const sentences = (s: string) => s.split(/[.!?]+/).map((x) => x.trim()).filter(Boolean);
const volume = (items: [string, number][]) =>
  items.reduce((sum, [id, n]) => {
    const ing = ING[id];
    if (!ing || ing.role === 'ice') return sum;
    return sum + (ing.unit === 'ml' ? n : n * ing.mlPer);
  }, 0);

describe('Rezeptdatenbank', () => {
  it('hat mindestens 66 Rezepte mit eindeutigen IDs und Namen', () => {
    expect(RECIPES.length).toBeGreaterThanOrEqual(66);
    expect(new Set(RECIPES.map((r) => r.id)).size).toBe(RECIPES.length);
    expect(new Set(RECIPES.map((r) => r.name)).size).toBe(RECIPES.length);
    for (const r of RECIPES) expect(r.id, r.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('deckt jede Welt und die Klassiker ab', () => {
    for (const w of WORLD_IDS) {
      const min = w === 'weltreise' ? 6 : w === 'weltraum' ? 5 : 4;
      expect(RECIPES.filter((r) => r.world === w).length, w).toBeGreaterThanOrEqual(min);
    }
    expect(RECIPES.filter((r) => r.world === 'klassiker').length).toBeGreaterThanOrEqual(26);
    for (const r of RECIPES) expect([...WORLD_IDS, 'klassiker'], r.id).toContain(r.world);
  });

  it('enthält alle Pflichtnamen', () => {
    const names = new Set(RECIPES.map((r) => r.name));
    for (const n of REQUIRED_NAMES) expect(names.has(n), n).toBe(true);
  });

  it('der Goldene Piratenschatz folgt der Vorgabe', () => {
    const r = RECIPES.find((x) => x.name === 'Goldener Piratenschatz')!;
    const m = Object.fromEntries(r.items);
    expect(m.ananassaft).toBe(60);
    expect(m.orangensaft).toBe(40);
    expect(m.wasser).toBe(40);
    expect(m.limette).toBeGreaterThan(0);
    expect(m.eis).toBe(2);
  });

  it('verwendet nur bekannte Hauptzutaten in erlaubten Mengen', () => {
    for (const r of RECIPES) {
      expect(r.items.length, r.id).toBeGreaterThanOrEqual(3);
      expect(r.items.length, r.id).toBeLessThanOrEqual(6);
      expect(new Set(r.items.map((i) => i[0])).size, `${r.id} doppelte Zutat`).toBe(r.items.length);
      for (const [id, n] of r.items) {
        const ing = ING[id];
        expect(ing, `${r.id}: ${id} unbekannt`).toBeTruthy();
        expect(ing.main, `${r.id}: ${id} ist keine Hauptzutat`).toBe(true);
        expect(n, `${r.id}: ${id}`).toBeGreaterThan(0);
        expect(n, `${r.id}: ${id} über max`).toBeLessThanOrEqual(ing.max);
        if (ing.unit === 'ml') expect(n % 5, `${r.id}: ${id} nicht in Fünferschritten`).toBe(0);
        else expect((n * 4) % 1, `${r.id}: ${id} krumme Stückzahl`).toBe(0);
      }
    }
  });

  it('hat kindgerechte Gesamtmengen zwischen 120 und 180 ml', () => {
    for (const r of RECIPES) {
      const v = volume(r.items);
      expect(v, `${r.id}: ${v} ml`).toBeGreaterThanOrEqual(120);
      expect(v, `${r.id}: ${v} ml`).toBeLessThanOrEqual(180);
    }
  });

  it('hält die Zuckerregel ein', () => {
    let withSugar = 0;
    for (const r of RECIPES) {
      const sugar = r.items.filter(([id]) => ING[id].addedSugar);
      expect(sugar.length, r.id).toBeLessThanOrEqual(1);
      if (sugar.length) {
        withSugar++;
        expect(sugar[0][1], r.id).toBeLessThanOrEqual(10);
      }
    }
    expect(withSugar / RECIPES.length).toBeLessThanOrEqual(1 / 3);
  });

  it('mischt Milch nie mit Säure und Mineralwasser nie mit Cremigem', () => {
    for (const r of RECIPES) {
      const ids = r.items.map((i) => i[0]);
      if (ids.includes('milch')) {
        expect(ids.filter((id) => ING[id].acid), `${r.id}: Milch gerinnt`).toEqual([]);
      }
      if (ids.some((id) => ING[id].fizzy)) {
        expect(ids.filter((id) => ING[id].creamy), `${r.id}: Sprudel mit Cremigem`).toEqual([]);
      }
    }
  });

  it('streckt Säfte mit Wasser, außer bei cremigen Rezepten', () => {
    for (const r of RECIPES) {
      const ids = r.items.map((i) => i[0]);
      if (ids.some((id) => ING[id].creamy)) continue;
      const water = r.items.filter(([id]) => WATERS.includes(id)).reduce((s, [, n]) => s + n, 0);
      expect(water, `${r.id}: zu wenig Wasser`).toBeGreaterThanOrEqual(30);
    }
  });

  it('setzt layer, tastes, glass und garnish gültig', () => {
    for (const r of RECIPES) {
      if (r.layer) {
        expect(['grenadine', 'erdbeersirup'], r.id).toContain(r.layer);
        expect(r.items.map((i) => i[0]), r.id).toContain(r.layer);
      }
      expect(r.tastes.length, r.id).toBeGreaterThanOrEqual(1);
      expect(r.tastes.length, r.id).toBeLessThanOrEqual(3);
      for (const t of r.tastes) expect(TASTES, r.id).toContain(t);
      expect(['becher', 'lang', 'kelch'], r.id).toContain(r.glass);
      expect(GARNISHES, r.id).toContain(r.garnish);
      const ids = r.items.map((i) => i[0]);
      if (r.tastes.includes('sprudelig')) expect(ids, `${r.id}: sprudelig ohne Sprudel`).toContain('mineralwasser');
      if (r.tastes.includes('cremig')) expect(ids.some((id) => ING[id].creamy), `${r.id}: cremig ohne Cremiges`).toBe(true);
    }
  });

  it('hat kurze, sichere Geschichten und Dekoideen', () => {
    for (const r of RECIPES) {
      const n = sentences(r.story).length;
      expect(n, `${r.id}: ${n} Sätze`).toBeGreaterThanOrEqual(2);
      expect(n, `${r.id}: ${n} Sätze`).toBeLessThanOrEqual(3);
      expect(r.story, r.id).not.toMatch(ALCOHOL);
      expect(r.story + r.deco, r.id).not.toMatch(/[–—:;]/);
      expect(r.deco.length, r.id).toBeGreaterThan(10);
      expect(r.deco, r.id).not.toMatch(UNSAFE_DECO);
      expect(sentences(r.deco).length, r.id).toBe(1);
      if (/scheibe|dreieck|halbe |stück|stern/i.test(r.deco)) {
        expect(r.deco, `${r.id}: Schneiden braucht einen Erwachsenen`).toMatch(/Erwachsenen/);
      }
    }
  });

  it('nutzt jede Hauptzutat mindestens zweimal', () => {
    const count: Record<string, number> = {};
    for (const r of RECIPES) for (const [id] of r.items) count[id] = (count[id] ?? 0) + 1;
    for (const ing of INGREDIENTS.filter((i) => i.main)) {
      expect(count[ing.id] ?? 0, ing.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('Welten', () => {
  it('hat neun Welten in fester Reihenfolge', () => {
    expect(WORLDS.map((w) => w.id)).toEqual(WORLD_IDS);
    for (const id of WORLD_IDS) expect(WORLD[id].id).toBe(id);
    expect(WORLD.weltraum.dark).toBe(true);
  });

  it('hat gültige Farben, kurze Texte und genug Vorlagen', () => {
    for (const w of WORLDS) {
      for (const c of [w.bg, w.bg2, w.accent]) expect(c, w.id).toMatch(/^#[0-9A-F]{6}$/i);
      expect(w.tagline.split(/\s+/).length, w.id).toBeLessThanOrEqual(5);
      expect(w.mixi.split(/\s+/).length, w.id).toBeLessThanOrEqual(12);
      expect(w.names.length, w.id).toBeGreaterThanOrEqual(8);
      expect(new Set(w.names).size, w.id).toBe(w.names.length);
      for (const n of w.names) {
        expect(n, w.id).toContain('{z}');
        // der Wortstamm steht immer vor einem Bindestrich, damit jede Zutat passt
        expect(n, `${w.id}: ${n}`).toMatch(/\{z\}-\S/);
      }
      expect(w.stories.length, w.id).toBeGreaterThanOrEqual(5);
      for (const s of w.stories) {
        expect(s, w.id).toContain('{z}');
        expect(s, `${w.id}: {z} nur nach mit oder aus`).toMatch(/\b(mit|aus) \{z\}/);
        expect(s.match(/\{z\}/g)!.length, w.id).toBe(1);
        const n = sentences(s).length;
        expect(n, `${w.id}: ${s}`).toBeGreaterThanOrEqual(2);
        expect(n, `${w.id}: ${s}`).toBeLessThanOrEqual(3);
        expect(s, w.id).not.toMatch(/[–—:;]/);
        expect(s, w.id).not.toMatch(ALCOHOL);
      }
      expect(w.mixi + w.tagline, w.id).not.toMatch(/[–—:;]/);
    }
  });
});
