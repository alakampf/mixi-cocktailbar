import type { Settings } from '../types';
import { BADGES } from './badges';
import { WORLDS } from './worlds';

// Alles, was Mixi an festen Sätzen sagt, steht an dieser einen Stelle.
// Die Seiten der App holen ihre Texte von hier, und scripts/voice.mjs nimmt
// dieselbe Liste, um die natürliche Stimme aufzunehmen. So passt beides immer zusammen.

export const PRAISE = ['Lecker!', 'Gute Wahl!', 'Das wird toll!', 'Mmh, fein!', 'Super Idee!', 'Oh ja!'];

export const LINES = {
  hello: 'Hallo! Ich bin Mixi.',
  introHello: (child: string) => `${child ? `Hallo ${child}! ` : 'Hallo! '}Ich bin Mixi. Das hier ist für dich.`,
  askName: 'Wie heißt du?',
  greeting: (name: string) => (name ? `Hallo, ${name}! Was zaubern wir heute?` : 'Hallo! Was zaubern wir heute?'),

  builderStart: 'Tippe auf deine Zutaten! Sie hüpfen in den Shaker.',
  builderTaste: 'Wie soll dein Cocktail schmecken? Du kannst auch gleich zaubern.',
  pickRemoved: 'Okay, wieder raus damit!',
  shakerFullWait: 'Der Shaker ist voll! Nimm erst etwas heraus.',
  shakerFullGo: 'Der Shaker ist voll! Jetzt kann es losgehen.',
  partner: (name: string) => `Dazu passt ${name} richtig gut.`,
  clashSwap: (name: string) => `Wollen wir stattdessen ${name} ausprobieren?`,
  clashDrop: (name: string) => `Wollen wir ${name} lieber weglassen?`,

  moreStart: 'Schreib oder sag mir, was noch hinein soll.',
  listening: 'Ich höre zu …',
  micBroken: 'Das Mikrofon geht gerade nicht. Schreib es mir einfach auf!',
  heardNothing: 'Ich habe nichts gehört. Versuch es noch einmal!',
  moreKnown: (name: string) => `${name}! Das kenne ich. Ab in den Shaker!`,
  moreGuess: (name: string) => `Du meinst bestimmt ${name}. Ab in den Shaker!`,
  moreHave: (name: string) => `${name} ist schon im Shaker!`,
  moreBanned: (name: string) => `${name} lassen wir heute weg. Das haben die Erwachsenen so eingestellt.`,
  moreUnknown: 'Das kenne ich leider nicht. Ich mixe nur mit Sachen, die ich gut kenne.',
  moreAlcohol: 'Das ist nur etwas für Erwachsene. Bei mir gibt es nur Kinder-Cocktails!',
  moreCaffeine: 'Da ist Koffein drin. Das macht Kinder zappelig. Nimm lieber einen Saft!',
  moreSweet: 'Das ist mir zu süß für unseren Cocktail. Obst macht ihn von allein lecker!',
  moreHot: 'Heiße Sachen dürfen nie in den Shaker. Wir mixen nur kalt!',
  moreOdd: 'Hmm, das schmeckt im Cocktail nicht. Such dir lieber etwas Fruchtiges aus!',

  worlds: 'Wohin reisen wir heute?',
  bookEmpty: 'Dein Rezeptbuch ist noch leer. Zaubere einen Cocktail und tippe auf das Herz!',
  menuEmpty: 'Für deine Cocktailkarte brauchst du Rezepte im Rezeptbuch.',
  menuPick: 'Welche Cocktails gibt es heute für deine Gäste? Tippe sie an!',

  badgesNone: 'Hier sammelst du Orden. Den ersten bekommst du für deinen ersten Cocktail!',
  badgesAll: (name: string) => `Unglaublich${name ? `, ${name}` : ''}! Du hast alle Orden gesammelt!`,
  badgesSome: (n: number) => `Du hast schon ${n === 1 ? 'einen Orden' : `${n} Orden`}. Tippe einen an!`,
  badgeNew: (name: string) => `Neuer Orden! ${name}.`,
  badgeInfo: (name: string, how: string) => `${name}. ${how}`,

  setIntro: 'Das ist dein echtes Barkeeper-Set. Tippe ein Werkzeug an!',
  toolShaker: 'Das ist dein Shaker. Zutaten rein, Deckel fest zu und kräftig schütteln! Er ist groß. Wir füllen ihn nur halb, damit alles Platz zum Tanzen hat.',
  toolJigger: (large: number, small: number) => `Der Messbecher hat zwei Seiten. Die große Seite fasst ${large} Milliliter, die kleine ${small} Milliliter. Damit misst du alles genau ab.`,
  toolStrainer: 'Das Barsieb legst du oben auf den Shaker. Beim Eingießen bleiben Eis und Fruchtstückchen im Shaker.',
  toolSpoon: 'Mit dem langen Barlöffel rührst du um. Ein Barlöffel ist auch ein kleines Maß, zum Beispiel für Honig.',
  rule: (i: number, text: string) => `Regel ${i + 1}. ${text}`,

  shaken: 'Super geschüttelt!',
  finale: (name: string) => `Geschafft${name ? `, ${name}` : ''}! Du bist ein echter Cocktailmeister!`,
};

export const RULE_TEXTS = [
  'Wir mixen immer zusammen mit einem Erwachsenen.',
  'Vor dem Mixen waschen wir uns die Hände.',
  'Schneiden ist eine Aufgabe für Erwachsene. Du darfst zerdrücken, abmessen und schütteln.',
  'Sprudel kommt niemals in den Shaker. Wir gießen ihn zum Schluss direkt ins Glas.',
  'In den Shaker kommt nichts Heißes. Kalt schmeckt es am besten!',
];

/** Alle festen Texte, passend zu den Einstellungen (Name, Widmung, Messbecher). */
export function fixedLines(s: Pick<Settings, 'childName' | 'dedication' | 'signature' | 'jiggerLarge' | 'jiggerSmall'>): string[] {
  const name = s.childName.trim();
  const out: string[] = [
    LINES.hello,
    LINES.introHello(''),
    LINES.introHello(name),
    `${s.dedication.trim()} ${s.signature.trim()}`,
    LINES.askName,
    LINES.greeting(''),
    LINES.greeting(name),
    LINES.builderStart,
    LINES.builderTaste,
    LINES.pickRemoved,
    LINES.shakerFullWait,
    LINES.shakerFullGo,
    ...PRAISE,
    LINES.moreStart,
    LINES.listening,
    LINES.micBroken,
    LINES.heardNothing,
    LINES.moreUnknown,
    LINES.moreAlcohol,
    LINES.moreCaffeine,
    LINES.moreSweet,
    LINES.moreHot,
    LINES.moreOdd,
    LINES.worlds,
    ...WORLDS.map((w) => w.mixi),
    LINES.bookEmpty,
    LINES.menuEmpty,
    LINES.menuPick,
    LINES.badgesNone,
    LINES.badgesAll(''),
    LINES.badgesAll(name),
    ...BADGES.map((_, i) => LINES.badgesSome(i + 1)),
    ...BADGES.map((b) => LINES.badgeNew(b.name)),
    ...BADGES.map((b) => LINES.badgeInfo(b.name, b.how)),
    LINES.setIntro,
    LINES.toolShaker,
    LINES.toolJigger(s.jiggerLarge, s.jiggerSmall),
    LINES.toolStrainer,
    LINES.toolSpoon,
    ...RULE_TEXTS.map((t, i) => LINES.rule(i, t)),
    LINES.shaken,
    LINES.finale(''),
    LINES.finale(name),
  ];
  return out.filter(Boolean);
}
