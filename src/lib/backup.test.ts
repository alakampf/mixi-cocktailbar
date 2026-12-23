import { describe, expect, it } from 'vitest';
import { RECIPES } from '../data/recipes';
import { fromBase } from '../engine/generator';
import type { BookEntry, Stats } from '../types';
import { mergeStats, readBackup, writeBackup } from './backup';

const ctx = { allergies: [], excluded: [], pantry: [], hasBlender: true, childName: 'Test' };
const entry = (i: number): BookEntry => ({ id: `e${i}`, recipe: fromBase(RECIPES[i], ctx)!, rating: 4, note: 'Lecker', made: true, onMenu: true, hasPhoto: false, savedAt: 1000 + i });

describe('Sicherung', () => {
  it('liest alles wieder ein, was sie geschrieben hat', () => {
    const book = RECIPES.map((_, i) => entry(i));
    const photo = 'data:image/jpeg;base64,/9j/4AAQ';
    const b = readBackup(writeBackup({ settings: { childName: 'Mia', allergies: ['milch'], jiggerSmall: 20, jiggerLarge: 40 }, stats: { made: 3, badges: [] }, book, photos: { e0: photo } }))!;
    expect(b.book).toHaveLength(book.length);
    b.book.forEach((e, i) => expect(JSON.parse(JSON.stringify(e.recipe))).toEqual(JSON.parse(JSON.stringify(book[i].recipe))));
    expect(b.settings).toMatchObject({ childName: 'Mia', allergies: ['milch'], jiggerSmall: 20, jiggerLarge: 40 });
    expect(b.photos.e0).toBe(photo);
    expect(b.stats.made).toBe(3);
  });
  it('lehnt fremde Dateien ab und lässt Unbekanntes nicht hinein', () => {
    expect(readBackup('kein json')).toBeNull();
    expect(readBackup('{"a":1}')).toBeNull();
    const bad = entry(0);
    (bad.recipe.items as any).push({ id: 'rum', amount: 40 });
    const b = readBackup(writeBackup({ settings: { accent: 'neon' as any, excluded: ['rum'] }, stats: {}, book: [bad, entry(1)], photos: { e1: 'javascript:alert(1)' } }))!;
    expect(b.book.map((e) => e.id)).toEqual(['e1']);
    expect(b.photos).toEqual({});
    expect(b.settings.accent).toBe('mango');
    expect(b.settings.excluded).toEqual([]);
  });
  it('führt Fortschritt zusammen, ohne etwas zu verlieren', () => {
    const a = { made: 5, badges: ['a'], menuMade: true, fruits: ['kiwi'] } as unknown as Stats;
    expect(mergeStats(a, { made: 2, badges: ['b'], menuMade: false, fruits: ['kiwi', 'mango'] })).toMatchObject({ made: 5, badges: ['a', 'b'], menuMade: true, fruits: ['kiwi', 'mango'] });
  });
});
