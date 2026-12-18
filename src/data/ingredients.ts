import type { Allergen, Category, Gender, Ingredient, Prep, Role } from '../types';

// Alle Zutaten, die Mixi kennt. Nur was hier steht, darf in einen Cocktail.
// Mengen gelten für ein kleines Kinderglas (rund 150 ml).

type Opt = Partial<Omit<Ingredient, 'id' | 'name' | 'cat' | 'gender'>>;

function make(
  id: string,
  name: string,
  gender: Gender,
  cat: Category,
  role: Role,
  prep: Prep,
  color: string,
  o: Opt = {},
): Ingredient {
  const unit = o.unit ?? (prep === 'pour' ? 'ml' : 'count');
  return {
    id,
    name,
    gender,
    cat,
    main: true,
    role,
    prep,
    unit,
    amount: unit === 'ml' ? 60 : 1,
    max: unit === 'ml' ? 120 : 2,
    mlPer: unit === 'ml' ? 1 : 0,
    color,
    tint: 2,
    sweet: 0,
    sour: 0,
    tags: [],
    allergens: [] as Allergen[],
    syn: [],
    ...o,
  };
}

export const INGREDIENTS: Ingredient[] = [
  // ───────────── Obst ─────────────
  make('erdbeere', 'Erdbeeren', 'pl', 'obst', 'fruit', 'mash', '#E8354A', {
    noun: ['Erdbeere', 'Erdbeeren'], amount: 3, max: 5, mlPer: 12, tint: 3, sweet: 2.5, sour: 2,
    tags: ['beere', 'rot', 'sommer'], allergens: ['erdbeere'], syn: ['erdbeere', 'erdbeern', 'erdbere', 'erdberen'],
  }),
  make('himbeere', 'Himbeeren', 'pl', 'obst', 'fruit', 'mash', '#D81E5B', {
    noun: ['Himbeere', 'Himbeeren'], amount: 6, max: 10, mlPer: 3, tint: 3.5, sweet: 2, sour: 3,
    tags: ['beere', 'rot', 'sommer'], syn: ['himbeere', 'himbere', 'himberen'],
  }),
  make('blaubeere', 'Blaubeeren', 'pl', 'obst', 'fruit', 'chunk', '#5B4BB5', {
    noun: ['Blaubeere', 'Blaubeeren'], amount: 10, max: 16, mlPer: 1.5, tint: 3.5, sweet: 2.5, sour: 1.5,
    tags: ['beere', 'blau'], syn: ['blaubeere', 'heidelbeere', 'heidelbeeren', 'blaubere', 'blauberen'],
    adultNote: 'Für kleine Geschwister Beeren bitte halbieren.',
  }),
  make('banane', 'Bananen', 'pl', 'obst', 'fruit', 'mash', '#F8E7A0', {
    noun: ['Banane', 'Bananen'], amount: 0.5, max: 0.5, mlPer: 100, tint: 1.5, sweet: 4, sour: 0, creamy: true,
    tags: ['tropisch', 'cremig', 'gelb'], syn: ['banane', 'bannane', 'bananne', 'bananen'],
  }),
  make('apfel', 'Äpfel', 'pl', 'obst', 'fruit', 'chunk', '#F3E3A1', {
    noun: ['Apfel', 'Äpfel'], amount: 0.25, max: 0.5, mlPer: 120, tint: 0.5, sweet: 3, sour: 2,
    tags: ['kernobst', 'herbst'], allergens: ['kernobst'], syn: ['apfel', 'aepfel', 'apfl', 'appel'],
  }),
  make('orange', 'Orangen', 'pl', 'obst', 'fruit', 'squeeze', '#FFA01E', {
    noun: ['Orange', 'Orangen'], amount: 0.5, max: 1, mlPer: 80, tint: 2.5, sweet: 3, sour: 3, acid: true,
    tags: ['zitrus', 'orange'], allergens: ['zitrus'], syn: ['orange', 'apfelsine', 'apfelsinen', 'oransche', 'orangsche'],
  }),
  make('ananas', 'Ananas', 'f', 'obst', 'fruit', 'chunk', '#FFD23F', {
    noun: ['Scheibe Ananas', 'Scheiben Ananas'], amount: 1, max: 1, mlPer: 50, tint: 2, sweet: 3.5, sour: 3, acid: true,
    tags: ['tropisch', 'gelb'], syn: ['annanas', 'ananass', 'anannas'],
  }),
  make('mango', 'Mango', 'f', 'obst', 'fruit', 'chunk', '#FFB000', {
    noun: ['Mango', 'Mangos'], amount: 0.25, max: 0.5, mlPer: 220, tint: 2.5, sweet: 4, sour: 1,
    tags: ['tropisch', 'orange', 'cremig'], syn: ['mangos', 'mangho', 'mangoo'],
    adultNote: 'Bitte die Mango schälen und den Kern entfernen.',
  }),
  make('wassermelone', 'Wassermelone', 'f', 'obst', 'fruit', 'mash', '#FF5A6E', {
    noun: ['Stück Wassermelone', 'Stücke Wassermelone'], amount: 1, max: 2, mlPer: 60, tint: 2, sweet: 3, sour: 0.5,
    tags: ['sommer', 'rot'], syn: ['melone', 'wasermelone', 'wassermelonen', 'melonen'],
    adultNote: 'Bitte die Kerne entfernen.',
  }),
  make('kiwi', 'Kiwi', 'f', 'obst', 'fruit', 'mash', '#8CC63F', {
    noun: ['Kiwi', 'Kiwis'], amount: 0.5, max: 1, mlPer: 70, tint: 2.5, sweet: 2.5, sour: 3, acid: true,
    tags: ['gruen'], allergens: ['kiwi'], syn: ['kiwis', 'kivi', 'kiwie'],
  }),
  make('pfirsich', 'Pfirsich', 'm', 'obst', 'fruit', 'chunk', '#FFB46B', {
    noun: ['Pfirsich', 'Pfirsiche'], amount: 0.5, max: 1, mlPer: 110, tint: 2, sweet: 3, sour: 1.5,
    tags: ['steinobst', 'sommer', 'orange'], allergens: ['steinobst'], syn: ['pfirsiche', 'firsich', 'pfirsisch', 'pfirsig'],
    adultNote: 'Bitte den Kern entfernen.',
  }),
  make('zitrone', 'Zitrone', 'f', 'obst', 'sour', 'squeeze', '#FFE85C', {
    noun: ['Zitrone', 'Zitronen'], amount: 0.25, max: 0.5, mlPer: 40, tint: 0.8, sweet: 0.5, sour: 5, acid: true,
    tags: ['zitrus', 'gelb'], allergens: ['zitrus'], syn: ['zitronen', 'zitrohne', 'citrone', 'zittrone'],
  }),
  make('limette', 'Limette', 'f', 'obst', 'sour', 'squeeze', '#C9E265', {
    noun: ['Limette', 'Limetten'], amount: 0.25, max: 0.5, mlPer: 30, tint: 0.8, sweet: 0.5, sour: 5, acid: true,
    tags: ['zitrus', 'gruen', 'tropisch'], allergens: ['zitrus'], syn: ['limetten', 'limete', 'limone', 'lime'],
  }),

  // ───────────── Säfte ─────────────
  make('apfelsaft', 'Apfelsaft', 'm', 'saft', 'base', 'pour', '#F0C24A', {
    tint: 1.5, sweet: 3.5, sour: 2, acid: true, tags: ['kernobst', 'gelb'], allergens: ['kernobst'],
    syn: ['apfelsaftschorle', 'apfelschorle', 'apfelsafd', 'apfelsaf'],
  }),
  make('orangensaft', 'Orangensaft', 'm', 'saft', 'base', 'pour', '#FFA51F', {
    tint: 2.5, sweet: 3, sour: 3, acid: true, tags: ['zitrus', 'orange'], allergens: ['zitrus'],
    syn: ['osaft', 'o-saft', 'orangensaf', 'oransaft'],
  }),
  make('ananassaft', 'Ananassaft', 'm', 'saft', 'base', 'pour', '#FFD84A', {
    tint: 2, sweet: 4, sour: 3, acid: true, tags: ['tropisch', 'gelb'], syn: ['annanassaft', 'ananasaft'],
  }),
  make('mangosaft', 'Mangosaft', 'm', 'saft', 'base', 'pour', '#FFB21C', {
    tint: 2.5, sweet: 4, sour: 1, tags: ['tropisch', 'orange'], syn: ['mangonektar', 'mangosaf'],
  }),
  make('kirschsaft', 'Kirschsaft', 'm', 'saft', 'base', 'pour', '#B3123E', {
    amount: 45, tint: 3.5, sweet: 3.5, sour: 3, acid: true, tags: ['steinobst', 'rot'], allergens: ['steinobst'],
    syn: ['kirschnektar', 'kirchsaft', 'kirschsaf', 'sauerkirschsaft'],
  }),
  make('traubensaft', 'Traubensaft', 'm', 'saft', 'base', 'pour', '#7A2A7E', {
    amount: 45, tint: 3.5, sweet: 5, sour: 1.5, acid: true, tags: ['traube', 'blau'],
    syn: ['traubensaf', 'roter traubensaft', 'traubesaft'],
  }),
  make('maracujasaft', 'Maracujasaft', 'm', 'saft', 'base', 'pour', '#FFB534', {
    amount: 45, tint: 2.5, sweet: 3, sour: 4, acid: true, tags: ['tropisch', 'orange'],
    syn: ['maracujanektar', 'marakujasaft', 'passionsfruchtsaft', 'marakuja saft'],
  }),
  make('pfirsichsaft', 'Pfirsichsaft', 'm', 'saft', 'base', 'pour', '#FFBE7D', {
    tint: 2, sweet: 4, sour: 1.5, tags: ['steinobst', 'orange'], allergens: ['steinobst'],
    syn: ['pfirsichnektar', 'firsichsaft', 'pfirsischsaft'],
  }),

  // ───────────── Weitere Flüssigkeiten ─────────────
  make('wasser', 'Stilles Wasser', 'n', 'fluessig', 'base', 'pour', '#DDF3FB', {
    amount: 45, tint: 0, tags: ['neutral'], syn: ['wasser', 'leitungswasser', 'stilles wasser', 'waser'],
  }),
  make('mineralwasser', 'Mineralwasser', 'n', 'fluessig', 'fizz', 'pour', '#DDF3FB', {
    amount: 45, tint: 0, fizzy: true, tags: ['neutral', 'sprudel'],
    syn: ['sprudel', 'sprudelwasser', 'selters', 'sodawasser', 'soda', 'blubberwasser', 'wasser mit kohlensaeure'],
  }),
  make('kokoswasser', 'Kokoswasser', 'n', 'fluessig', 'base', 'pour', '#F2F6E9', {
    tint: 0.3, sweet: 1.5, sour: 0.5, tags: ['tropisch', 'kokos'], allergens: ['kokos'], syn: ['kokosnusswasser', 'kokoswaser'],
  }),
  make('milch', 'Milch', 'f', 'fluessig', 'creamy', 'pour', '#FFFDF5', {
    tint: 3, sweet: 1.5, creamy: true, tags: ['milchig', 'cremig'], allergens: ['milch'], syn: ['kuhmilch', 'vollmilch', 'milsch'],
  }),
  make('haferdrink', 'Haferdrink', 'm', 'fluessig', 'creamy', 'pour', '#F6ECD4', {
    tint: 2.5, sweet: 2, creamy: true, tags: ['milchig', 'cremig'], allergens: ['gluten'],
    syn: ['hafermilch', 'haferdrinck', 'hafer milch', 'oatly'],
  }),
  make('kokosmilch', 'Kokosmilch', 'f', 'fluessig', 'creamy', 'pour', '#FFFFFF', {
    amount: 30, max: 45, tint: 3, sweet: 1, creamy: true, tags: ['tropisch', 'kokos', 'cremig'], allergens: ['kokos'],
    syn: ['kokosnussmilch', 'kokos', 'kokosnuss', 'kokosmilsch'],
  }),

  // ───────────── Besondere Zutaten ─────────────
  make('minze', 'Minze', 'f', 'spezial', 'aroma', 'leaf', '#6CC06C', {
    noun: ['Minzblatt', 'Minzblätter'], amount: 4, max: 6, tint: 0.2, tags: ['kraut', 'frisch'],
    syn: ['pfefferminze', 'minzblaetter', 'minz', 'mintze'],
  }),
  make('basilikum', 'Basilikum', 'n', 'spezial', 'aroma', 'leaf', '#4FA64F', {
    noun: ['Basilikumblatt', 'Basilikumblätter'], amount: 3, max: 4, tint: 0.2, tags: ['kraut'],
    syn: ['basilikumblaetter', 'basilikom', 'basilikum blatt'],
  }),
  make('zimt', 'Zimt', 'm', 'spezial', 'aroma', 'pinch', '#B5723B', {
    noun: ['Prise Zimt', 'Prisen Zimt'], amount: 1, max: 1, tint: 0.4, tags: ['gewuerz', 'winter'], syn: ['zimtpulver', 'zimd', 'zimmt'],
  }),
  make('vanille', 'Vanille', 'f', 'spezial', 'aroma', 'pinch', '#F3E6C0', {
    noun: ['Prise Vanille', 'Prisen Vanille'], amount: 1, max: 1, tint: 0.1, tags: ['gewuerz', 'winter', 'cremig'],
    syn: ['vanillepulver', 'vanile', 'wanille', 'vanilleschote'],
    adultNote: 'Bitte gemahlene Vanille oder Vanillemark verwenden. Vanilleextrakt enthält oft Alkohol.',
  }),
  make('honig', 'Honig', 'm', 'spezial', 'sweet', 'pour', '#F6B526', {
    amount: 5, max: 5, tint: 0.8, sweet: 12, addedSugar: true, tags: ['suess'], syn: ['bienenhonig', 'honich', 'hohnig'],
  }),
  make('grenadine', 'Grenadinesirup', 'm', 'spezial', 'sweet', 'pour', '#D3142F', {
    amount: 10, max: 10, tint: 5, sweet: 10, sour: 1, addedSugar: true, tags: ['sirup', 'rot'],
    syn: ['grenadine', 'granatapfelsirup', 'grenadiene', 'grenadin'],
    adultNote: 'Bitte einen Grenadinesirup ohne Alkohol verwenden.',
  }),
  make('erdbeersirup', 'Erdbeersirup', 'm', 'spezial', 'sweet', 'pour', '#F0486C', {
    amount: 10, max: 10, tint: 4, sweet: 10, addedSugar: true, tags: ['sirup', 'rot', 'beere'], allergens: ['erdbeere'],
    syn: ['erdbeer sirup', 'erdbersirup'],
  }),
  make('holundersirup', 'Holunderblütensirup', 'm', 'spezial', 'sweet', 'pour', '#F4E7A0', {
    amount: 10, max: 10, tint: 0.6, sweet: 10, sour: 0.5, addedSugar: true, tags: ['sirup', 'blume', 'frisch'],
    syn: ['holundersirup', 'holunder', 'holunderbluetensirup', 'hollersirup', 'holunderblueten'],
  }),
  make('eis', 'Eiswürfel', 'pl', 'spezial', 'ice', 'ice', '#CFEFFB', {
    noun: ['Eiswürfel', 'Eiswürfel'], amount: 2, max: 3, mlPer: 0, tint: 0, tags: ['kalt'],
    syn: ['eis', 'eiswuerfel', 'eiswurfel', 'eisstuecke', 'crushed ice'],
  }),

  // ───────────── Zusätzlich bekannt (über Texteingabe) ─────────────
  make('birne', 'Birne', 'f', 'obst', 'fruit', 'chunk', '#DDE08A', {
    main: false, noun: ['Birne', 'Birnen'], amount: 0.25, max: 0.5, mlPer: 140, tint: 0.6, sweet: 3.5, sour: 1,
    tags: ['kernobst', 'herbst'], allergens: ['kernobst'], syn: ['birnen', 'bierne'], adultNote: 'Bitte das Kerngehäuse der Birne entfernen.',
  }),
  make('kirsche', 'Kirschen', 'pl', 'obst', 'fruit', 'chunk', '#B3123E', {
    main: false, noun: ['Kirsche', 'Kirschen'], amount: 4, max: 6, mlPer: 6, tint: 3.5, sweet: 3, sour: 2,
    tags: ['steinobst', 'rot'], allergens: ['steinobst'], syn: ['kirsche', 'kirschn', 'kirchen'], adultNote: 'Bitte alle Kirschen entsteinen.',
  }),
  make('traube', 'Trauben', 'pl', 'obst', 'fruit', 'chunk', '#8E4BA8', {
    main: false, noun: ['Traube', 'Trauben'], amount: 6, max: 8, mlPer: 5, tint: 2, sweet: 4.5, sour: 1,
    tags: ['traube', 'herbst'], syn: ['traube', 'weintrauben', 'weintraube'], adultNote: 'Trauben bitte immer halbieren.',
  }),
  make('brombeere', 'Brombeeren', 'pl', 'obst', 'fruit', 'mash', '#4A2158', {
    main: false, noun: ['Brombeere', 'Brombeeren'], amount: 4, max: 6, mlPer: 5, tint: 3.5, sweet: 2, sour: 2.5,
    tags: ['beere', 'blau'], syn: ['brombeere', 'brombere'],
  }),
  make('maracuja', 'Maracuja', 'f', 'obst', 'fruit', 'mash', '#FFB534', {
    main: false, noun: ['Maracuja', 'Maracujas'], amount: 0.5, max: 1, mlPer: 30, tint: 2, sweet: 2, sour: 4, acid: true,
    tags: ['tropisch'], syn: ['passionsfrucht', 'marakuja', 'maracujas'],
  }),
  make('mandarine', 'Mandarine', 'f', 'obst', 'fruit', 'squeeze', '#FF9A1A', {
    main: false, noun: ['Mandarine', 'Mandarinen'], amount: 1, max: 2, mlPer: 35, tint: 2.5, sweet: 3.5, sour: 2.5, acid: true,
    tags: ['zitrus', 'winter', 'orange'], allergens: ['zitrus'], syn: ['mandarinen', 'clementine', 'clementinen', 'klementine'],
  }),
  make('gurke', 'Gurke', 'f', 'spezial', 'aroma', 'leaf', '#A9D68A', {
    main: false, noun: ['Scheibe Gurke', 'Scheiben Gurke'], amount: 2, max: 3, tint: 0.2, tags: ['frisch', 'gruen'],
    syn: ['gurken', 'salatgurke', 'gurkenscheibe'],
  }),
  make('zitronensaft', 'Zitronensaft', 'm', 'saft', 'sour', 'pour', '#FFE85C', {
    main: false, amount: 10, max: 15, tint: 0.8, sweet: 0.5, sour: 5, acid: true, tags: ['zitrus'], allergens: ['zitrus'],
    syn: ['zitronen saft', 'zitronensaf'],
  }),
  make('limettensaft', 'Limettensaft', 'm', 'saft', 'sour', 'pour', '#C9E265', {
    main: false, amount: 5, max: 15, tint: 0.8, sweet: 0.5, sour: 5, acid: true, tags: ['zitrus', 'tropisch'], allergens: ['zitrus'],
    syn: ['limetten saft', 'limettensaf'],
  }),
  make('birnensaft', 'Birnensaft', 'm', 'saft', 'base', 'pour', '#E6DE8C', {
    main: false, tint: 1, sweet: 4, sour: 1, tags: ['kernobst'], allergens: ['kernobst'], syn: ['birnen saft', 'birnennektar'],
  }),
  make('johannisbeersaft', 'Johannisbeersaft', 'm', 'saft', 'base', 'pour', '#7D1238', {
    main: false, amount: 30, tint: 4, sweet: 3, sour: 4, acid: true, tags: ['beere', 'rot'],
    syn: ['johannisbeernektar', 'johannisbeer saft', 'cassis saft', 'johannisbeere', 'johannisbeeren'],
  }),
  make('karottensaft', 'Karottensaft', 'm', 'saft', 'base', 'pour', '#FF8A1F', {
    main: false, amount: 45, tint: 3, sweet: 2.5, sour: 0.5, tags: ['gemuese', 'orange'],
    syn: ['moehrensaft', 'mohrensaft', 'karotten saft', 'karotte', 'moehre', 'karotten', 'moehren'],
  }),
  make('joghurt', 'Joghurt', 'm', 'fluessig', 'creamy', 'pour', '#FFFDF5', {
    main: false, amount: 45, max: 60, tint: 3, sweet: 1, sour: 1.5, creamy: true, tags: ['milchig', 'cremig'], allergens: ['milch'],
    syn: ['naturjoghurt', 'jogurt', 'yoghurt', 'joghurd'],
  }),
  make('mandeldrink', 'Mandeldrink', 'm', 'fluessig', 'creamy', 'pour', '#F4E9D6', {
    main: false, tint: 2.5, sweet: 1.5, creamy: true, tags: ['milchig', 'cremig'], allergens: ['nuss'],
    syn: ['mandelmilch', 'mandel milch'],
  }),
  make('himbeersirup', 'Himbeersirup', 'm', 'spezial', 'sweet', 'pour', '#D81E5B', {
    main: false, amount: 10, max: 10, tint: 4, sweet: 10, sour: 0.5, addedSugar: true, tags: ['sirup', 'rot', 'beere'],
    syn: ['himbeer sirup', 'himbersirup'],
  }),
  make('ahornsirup', 'Ahornsirup', 'm', 'spezial', 'sweet', 'pour', '#C98228', {
    main: false, amount: 5, max: 5, tint: 0.8, sweet: 11, addedSugar: true, tags: ['suess', 'winter'],
    syn: ['ahorn sirup', 'agavendicksaft', 'agavensirup'],
  }),
];

export const ING: Record<string, Ingredient> = Object.fromEntries(INGREDIENTS.map((i) => [i.id, i]));

export const CATEGORIES: { id: Category; name: string; color: string }[] = [
  { id: 'obst', name: 'Obst', color: 'berry' },
  { id: 'saft', name: 'Säfte', color: 'mango' },
  { id: 'fluessig', name: 'Wasser & Milch', color: 'sky' },
  { id: 'spezial', name: 'Besonderes', color: 'lime' },
];

export const mainIngredients = (cat: Category) => INGREDIENTS.filter((i) => i.main && i.cat === cat);

/** Saft-Zutat → passende Frucht für das Etikett der Flasche */
export const JUICE_FRUIT: Record<string, string> = {
  apfelsaft: 'apfel',
  orangensaft: 'orange',
  ananassaft: 'ananas',
  mangosaft: 'mango',
  kirschsaft: 'kirsche',
  traubensaft: 'traube',
  maracujasaft: 'maracuja',
  pfirsichsaft: 'pfirsich',
  zitronensaft: 'zitrone',
  limettensaft: 'limette',
  birnensaft: 'birne',
  johannisbeersaft: 'johannisbeere',
  karottensaft: 'karotte',
};

export const ALLERGEN_LABELS: Record<Allergen, string> = {
  milch: 'Milch',
  gluten: 'Gluten (Hafer)',
  nuss: 'Nüsse',
  kokos: 'Kokos',
  zitrus: 'Zitrusfrüchte',
  kiwi: 'Kiwi',
  erdbeere: 'Erdbeeren',
  steinobst: 'Steinobst',
  kernobst: 'Kernobst (Apfel, Birne)',
};
