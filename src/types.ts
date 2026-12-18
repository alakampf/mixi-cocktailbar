// Zentrale Typen der Mixi-Cocktailbar.

export type Category = 'obst' | 'saft' | 'fluessig' | 'spezial';

/** Rolle einer Zutat im Getränk. Steuert Mengen und Balance. */
export type Role = 'base' | 'fruit' | 'sour' | 'creamy' | 'fizz' | 'sweet' | 'aroma' | 'ice';

/** Wie die Zutat verarbeitet wird. */
export type Prep =
  | 'pour' // abmessen und eingießen
  | 'mash' // weiches Obst mit der Gabel auf einem Teller zerdrücken
  | 'squeeze' // Zitrusfrucht auspressen
  | 'chunk' // festes Obst: Erwachsene pürieren es, ohne Pürierstab kommt es klein geschnitten ins Glas
  | 'leaf' // Kräuterblätter
  | 'pinch' // Prise Gewürz
  | 'ice';

export type Taste = 'suess' | 'sauer' | 'fruchtig' | 'cremig' | 'sprudelig' | 'ueberraschend';

export type Allergen =
  | 'milch'
  | 'gluten'
  | 'nuss'
  | 'kokos'
  | 'zitrus'
  | 'kiwi'
  | 'erdbeere'
  | 'steinobst'
  | 'kernobst';

export type WorldId =
  | 'dino'
  | 'weltraum'
  | 'piraten'
  | 'unterwasser'
  | 'zauber'
  | 'helden'
  | 'eis'
  | 'weihnachten'
  | 'weltreise';

export type Gender = 'm' | 'f' | 'n' | 'pl';

export interface Ingredient {
  id: string;
  /** Anzeigename, z. B. „Erdbeeren“ */
  name: string;
  gender: Gender;
  cat: Category;
  /** true = sichtbar in der Zutatenbar, false = nur über Texteingabe erreichbar */
  main: boolean;
  role: Role;
  prep: Prep;
  /** 'ml' für Flüssigkeiten, 'count' für Stück, Blätter, Prisen */
  unit: 'ml' | 'count';
  /** Einzahl und Mehrzahl für Stück-Zutaten, z. B. ['Erdbeere', 'Erdbeeren'] */
  noun?: [string, string];
  /** Standardmenge für ein kleines Glas */
  amount: number;
  /** Höchstmenge pro Glas */
  max: number;
  /** Volumen in ml pro Stück (bei unit 'count') */
  mlPer: number;
  /** Farbe, die die Zutat ins Getränk bringt */
  color: string;
  /** Färbekraft 0 bis 5 */
  tint: number;
  /** Süße 0 bis 12 (pro 100 ml) */
  sweet: number;
  /** Säure 0 bis 5 (pro 100 ml) */
  sour: number;
  /** säurehaltig: lässt Milch gerinnen */
  acid?: boolean;
  creamy?: boolean;
  fizzy?: boolean;
  /** zugesetzter Zucker (Sirup, Honig) */
  addedSugar?: boolean;
  tags: string[];
  allergens: Allergen[];
  /** weitere Schreibweisen und Synonyme für die Texteingabe */
  syn: string[];
  /** Hinweis für Erwachsene, z. B. „entsteint“ */
  adultNote?: string;
}

export type GlassKind = 'becher' | 'lang' | 'kelch';

export type GarnishKind =
  | 'none'
  | 'orange'
  | 'zitrone'
  | 'limette'
  | 'erdbeere'
  | 'ananas'
  | 'minze'
  | 'kiwi'
  | 'apfel'
  | 'melone'
  | 'beeren'
  | 'banane'
  | 'zimt'
  | 'stern'
  | 'kokosrand';

/** Grundrezept der Datenbank. Mengen gelten für ein kleines Glas. */
export interface BaseRecipe {
  id: string;
  name: string;
  world: WorldId | 'klassiker';
  /** Kurze Geschichte, höchstens drei Sätze */
  story: string;
  /** [Zutaten-ID, Menge in ml oder Stück] */
  items: [string, number][];
  tastes: Taste[];
  glass: GlassKind;
  garnish: GarnishKind;
  /** Dekorationsidee als kurzer Satz */
  deco: string;
  /** Zutat, die zum Schluss langsam ins Glas läuft (Farbverlauf) */
  layer?: string;
}

export interface RecipeItem {
  id: string;
  /** Menge pro Glas (ml oder Stück) */
  amount: number;
  /** nach dem Schütteln direkt ins Glas (Kohlensäure, Fruchtstücke, Schichtsirup) */
  inGlass?: boolean;
  /** von Mixi ergänzt, nicht vom Kind gewählt */
  extra?: boolean;
}

export interface Recipe {
  id: string;
  baseId?: string;
  source: 'eigen' | 'welt' | 'ueberraschung';
  world?: WorldId;
  name: string;
  story: string;
  items: RecipeItem[];
  tastes: Taste[];
  glass: GlassKind;
  garnish: GarnishKind;
  deco: string;
  layer?: string;
  /** Mischfarbe des Getränks */
  color: string;
  /** zweite Farbe für Farbverläufe */
  color2?: string;
  method: 'shake' | 'build';
  difficulty: 1 | 2 | 3;
  minutes: number;
  /** Hinweise von Mixi (Anpassungen, Tipps) */
  notes: string[];
  /** Ergebnis der Sicherheitsprüfung */
  safety: { ok: boolean; checks: string[] };
  /** die vom Kind gewählten Zutaten (für „Noch einmal zaubern“) */
  picks?: string[];
  allowExtras?: boolean;
  createdAt: number;
}

export interface World {
  id: WorldId;
  name: string;
  /** kurzer Satz für die Weltkarte */
  tagline: string;
  /** Farbwelt */
  bg: string;
  bg2: string;
  accent: string;
  /** dunkle Welt: helle Schrift auf dem Hintergrund */
  dark?: boolean;
  /** Namensvorlagen für eigene Kreationen, {z} = Zutat als Wortstamm, z. B. „{z}-Schatz“ */
  names: string[];
  /** Geschichtenvorlagen für eigene Kreationen, {z} = Hauptzutat, {farbe} = Farbwort */
  stories: string[];
  /** Begrüßung von Mixi in dieser Welt */
  mixi: string;
}

export interface BookEntry {
  id: string;
  recipe: Recipe;
  customName?: string;
  rating: number;
  note: string;
  made: boolean;
  onMenu: boolean;
  hasPhoto: boolean;
  savedAt: number;
}

export interface Settings {
  childName: string;
  barName: string;
  dedication: string;
  signature: string;
  accent: 'mango' | 'berry' | 'teal' | 'lime' | 'grape' | 'sky';
  favoriteWorlds: WorldId[];
  allergies: Allergen[];
  excluded: string[];
  /** leer = alles gilt als vorhanden */
  pantry: string[];
  jiggerSmall: number;
  jiggerLarge: number;
  hasBlender: boolean;
  volume: number;
  speech: boolean;
  autoRead: boolean;
  introSeen: boolean;
}

export interface Stats {
  made: number;
  shakes: number;
  invented: number;
  saved: number;
  fruits: string[];
  tropical: string[];
  colors: string[];
  worlds: WorldId[];
  maxGlasses: number;
  toolsLearned: boolean;
  rulesLearned: boolean;
  menuMade: boolean;
  photos: number;
  badges: string[];
}
