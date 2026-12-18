// ──────────────────────────────────────────────────────────────
//  Persönliche Voreinstellungen
//  Hier lässt sich das Geschenk vor dem Verschenken anpassen.
//  Alles kann später auch in der App geändert werden
//  (Zahnrad auf der Startseite, Bereich für Erwachsene).
// ──────────────────────────────────────────────────────────────

export const CONFIG = {
  /** Vorname des Kindes, z. B. 'Felix'. Leer = die App fragt beim ersten Start danach. */
  childName: 'Julius',

  /** Eigener Name der Bar. Leer = automatisch („Felix' Cocktailbar“ oder „Mixi – Meine erste Cocktailbar“). */
  barName: '',

  /** Widmung, die beim ersten Öffnen im Geschenk erscheint. */
  dedication: 'Für meinen Lieblingsbarkeeper.\nViel Spaß beim Erfinden, Schütteln und Probieren!',

  /** Unterschrift unter der Widmung. */
  signature: 'Dein Patenonkel Adrian',

  /**
   * Persönlicher Sticker (Bild in public/). Er erscheint auf der Widmungskarte und als Stempel
   * nach jedem fertigen Cocktail. Leer = kein Sticker.
   */
  sticker: './sticker.webp',
  stickerAlt: 'Sticker von Adrian und Julius: geprüft und für gut befunden',

  /** Fassungsvermögen des doppelseitigen Messbechers in ml. */
  jiggerSmall: 15,
  jiggerLarge: 30,

  /** Fassungsvermögen des Shakers in ml. */
  shakerVolume: 750,

  /**
   * Optional: Adresse eines eigenen, sicheren Backends für kreative Namen und Geschichten
   * (siehe src/lib/ai.ts und README). Leer = alles läuft lokal auf dem Gerät.
   */
  aiEndpoint: (import.meta as any).env?.VITE_MIXI_AI_ENDPOINT ?? '',
} as const;

export const APP_NAME = 'Mixi – Meine erste Cocktailbar';

/** Genitiv eines Vornamens: Felix → Felix', Jonas → Jonas', Emil → Emils */
export function genitive(name: string): string {
  const n = name.trim();
  if (!n) return '';
  return /(s|ß|x|z|ce)$/i.test(n) ? `${n}'` : `${n}s`;
}

export function barTitle(s: { childName: string; barName: string }): string {
  if (s.barName.trim()) return s.barName.trim();
  if (s.childName.trim()) return `${genitive(s.childName)} Cocktailbar`;
  return APP_NAME;
}
