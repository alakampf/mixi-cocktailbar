import { describe, expect, it } from 'vitest';
import { RECIPES } from '../data/recipes';
import { fromBase } from '../engine/generator';
import { buildSteps } from '../engine/steps';
import { DEFAULT_SETTINGS } from './store';
import { clipKey, sentences, toSpoken } from './clips';

describe('Sprechtext', () => {
  it('schreibt Mengen so, wie man sie spricht', () => {
    expect(toSpoken('Miss 30 ml ab.')).toBe('Miss 30 Milliliter ab.');
    expect(toSpoken('Gib ¼ Mango in den Shaker.')).toBe('Gib eine viertel Mango in den Shaker.');
    expect(toSpoken('Gib ½ Pfirsich in den Shaker.')).toBe('Gib einen halben Pfirsich in den Shaker.');
    expect(toSpoken('Gib 1½ Kiwis in den Shaker.')).toBe('Gib eineinhalb Kiwis in den Shaker.');
    expect(toSpoken('Gib 1 Eiswürfel dazu.')).toBe('Gib einen Eiswürfel dazu.');
    expect(toSpoken('Gib 1 Banane in den Shaker.')).toBe('Gib eine Banane in den Shaker.');
    expect(toSpoken('Das ist 1 großer Messbecher.')).toBe('Das ist ein großer Messbecher.');
    expect(toSpoken('Gib 1 kleinen Messbecher und 1 Barlöffel Honig dazu.')).toBe('Gib einen kleinen Messbecher und einen Barlöffel Honig dazu.');
    expect(toSpoken('Das sind 1 kleiner Messbecher und 1 Barlöffel.')).toBe('Das sind ein kleiner Messbecher und ein Barlöffel.');
    expect(toSpoken('Regel 1. Hände waschen.')).toBe('Regel 1. Hände waschen.');
    expect(toSpoken('Miss 15 ml ab.')).toBe('Miss 15 Milliliter ab.');
  });

  it('zerlegt Texte in Sätze mit stabilen Schlüsseln', () => {
    const s = sentences('Der Shaker ist voll! Nimm erst etwas heraus.');
    expect(s).toEqual(['Der Shaker ist voll!', 'Nimm erst etwas heraus.']);
    expect(clipKey(s[0])).toBe(clipKey('Der Shaker ist voll!'));
    expect(clipKey(s[0])).not.toBe(clipKey(s[1]));
    expect(clipKey(s[0])).toMatch(/^[0-9a-f]{16}$/);
  });

  it('erzeugt für alle Schritte der fertigen Cocktails eindeutige Schlüssel', () => {
    const byKey = new Map<string, string>();
    for (const base of RECIPES) {
      const r = fromBase(base, DEFAULT_SETTINGS);
      if (!r) continue;
      for (const g of [1, 2, 3, 4]) {
        for (const st of buildSteps(r, g, { small: 15, large: 30 }).steps) {
          for (const s of sentences(`${st.say ?? st.text} ${st.tip ?? ''}`)) {
            const k = clipKey(s);
            if (byKey.has(k)) expect(byKey.get(k)).toBe(s);
            byKey.set(k, s);
            expect(s).not.toMatch(/\b1 [A-ZÄÖÜ]|Stilles|undefined|NaN/);
          }
        }
      }
    }
    expect(byKey.size).toBeGreaterThan(150);
  });
});
