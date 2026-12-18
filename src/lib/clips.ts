// Gemeinsame Regeln für gesprochenen Text.
// Die App und das Werkzeug scripts/voice.mjs benutzen dieselben Funktionen,
// damit jeder aufgenommene Satz später sicher wiedergefunden wird.

const MASC = /^(Apfel|Pfirsich|Eiswürfel|Barlöffel)$/;
const NEUT = /^(Stück|Minzblatt|Basilikumblatt|Glas)$/;
const TAKES_OBJECT = /^(Gib|Presse|Zupfe|Streue|Lass|Fülle|Ein Erwachsener püriert)\b/;

/** Schreibt die Zahl 1 als Wort, passend zu Geschlecht und Fall („Gib einen Eiswürfel dazu“). */
function oneAsWord(sentence: string): string {
  const object = TAKES_OBJECT.test(sentence);
  return sentence
    .replace(/(?<![\d,.])\b1 (großer|kleiner|großen|kleinen) Messbecher/g, (_m, a: string) => `${a.endsWith('n') ? 'einen' : 'ein'} ${a} Messbecher`)
    .replace(/(?<![\d,.])\b1 (\p{Lu}\p{L}*)/gu, (_m, noun: string) => `${MASC.test(noun) ? (object ? 'einen' : 'ein') : NEUT.test(noun) ? 'ein' : 'eine'} ${noun}`);
}

const SPLIT = /(?<=[.!?…])\s+/;

/** Macht aus Schrift gut sprechbaren Text. */
export function toSpoken(text: string): string {
  return text
    .replace(/(\d+)\s?ml\b/g, '$1 Milliliter')
    .replace(/(?<!\d)1½/g, 'eineinhalb')
    .replace(/(\d+)½/g, '$1 einhalb')
    .replace(/(\d+)¼/g, '$1 ein viertel')
    .replace(/(\d+)¾/g, '$1 dreiviertel')
    .replace(/¼/g, 'eine viertel')
    .replace(/½/g, 'eine halbe')
    .replace(/¾/g, 'eine dreiviertel')
    .replace(/eine (halbe|viertel|dreiviertel) (Apfel|Pfirsich)/g, (_m, f: string, n: string) => `einen ${f === 'halbe' ? 'halben' : f} ${n}`)
    .replace(/[„“”"]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(SPLIT)
    .map(oneAsWord)
    .join(' ');
}

/** Zerlegt einen Text in einzelne Sätze (bereits in Sprechform). */
export function sentences(text: string): string[] {
  const spoken = toSpoken(text);
  if (!spoken) return [];
  return spoken
    .split(SPLIT)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
}

/** Kurzer, stabiler Schlüssel für einen Satz. Daraus entsteht der Dateiname der Aufnahme. */
export function clipKey(sentence: string): string {
  const s = sentence.normalize('NFC');
  let a = 0x811c9dc5;
  let b = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b + c, 0x85ebca6b) >>> 0;
    b = (b ^ (b >>> 13)) >>> 0;
  }
  return a.toString(16).padStart(8, '0') + b.toString(16).padStart(8, '0');
}

export interface VoiceIndex {
  /** Dateiendung der Aufnahmen */
  ext: string;
  /** Kennung der Stimme beim Dienst */
  voiceId?: string;
  /** Name der Stimme, zur Anzeige */
  voice: string;
  /** Hinweis auf den Dienst, mit dem die Aufnahmen erzeugt wurden */
  credit: string;
  /** Schlüssel aller vorhandenen Sätze */
  clips: string[];
}
