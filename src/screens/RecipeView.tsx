import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Svg } from '../art/base';
import { Glass } from '../art/Glass';
import { IconCheck, IconHeart, IconMinus, IconPlay, IconPlus, IconPrint, IconRefresh } from '../art/Icons';
import { IngredientArt } from '../art/IngredientArt';
import { Shaker } from '../art/Shaker';
import { HelperBadge, ToolArt } from '../art/Tools';
import { WORLD_ART } from '../art/worlds';
import { CONFIG } from '../config';
import { ING } from '../data/ingredients';
import { WORLD } from '../data/worlds';
import { planRounds, shakeMlPerGlass, showItem } from '../engine/amounts';
import { shade } from '../engine/color';
import { variant } from '../engine/generator';
import { joinNames, nowForbidden } from '../engine/safety';
import { needText, toolsFor } from '../engine/steps';
import { back, go, swap } from '../lib/router';
import { sfx } from '../lib/sound';
import { jiggerOf, useStore } from '../lib/store';
import type { Recipe } from '../types';
import { Btn, JiggerRow, MixiSays, Screen, Sheet, SpeakBtn, Stars, TopBar } from '../ui/kit';

export function printPage() {
  try {
    window.print();
  } catch {
    /* Drucken ist hier nicht möglich */
  }
}

/** Hinweis, wenn ein gespeichertes Rezept nicht mehr zu den Einstellungen passt. */
export function BannedNote({ names }: { names: string[] }) {
  return (
    <div role="alert" className="mb-4 mt-1 rounded-[1.5rem] bg-berry-light px-4 py-3">
      <p className="m-0 text-lg font-semibold leading-snug">Dieses Rezept passt nicht mehr zu euren Einstellungen.</p>
      <p className="m-0 mt-0.5 font-body text-base font-bold leading-snug">Nicht erlaubt {names.length > 1 ? 'sind' : 'ist'} {joinNames(names)}.</p>
    </div>
  );
}

/** Die Rezeptkarte. */
export function RecipeView() {
  const recipe = useStore((s) => s.recipe);
  const glasses = useStore((s) => s.glasses);
  const setGlasses = useStore((s) => s.setGlasses);
  const setRecipe = useStore((s) => s.setRecipe);
  const settings = useStore((s) => s.settings);
  const book = useStore((s) => s.book);
  const saveRecipe = useStore((s) => s.saveRecipe);
  const removeEntry = useStore((s) => s.removeEntry);
  const [seal, setSeal] = useState(false);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    if (!recipe) swap('start');
  }, [recipe]);
  const jigger = jiggerOf(settings);
  const shown = useMemo(() => (recipe ? recipe.items.map((i) => ({ item: i, ...showItem(i, glasses, jigger) })) : []), [recipe, glasses, jigger.small, jigger.large]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!recipe) return null;

  const world = recipe.world ? WORLD[recipe.world] : undefined;
  const entry = book.find((e) => e.recipe.id === recipe.id);
  const rounds = recipe.method === 'shake' ? planRounds(shakeMlPerGlass(recipe, jigger), glasses, CONFIG.shakerVolume) : [glasses];
  const tools = toolsFor(recipe);
  const adultNotes = [...new Set(recipe.items.map((i) => ING[i.id].adultNote).filter(Boolean) as string[])];
  const needsAdult = recipe.items.some((i) => ['mash', 'squeeze', 'chunk'].includes(ING[i.id].prep) && !['himbeere', 'blaubeere', 'brombeere'].includes(i.id));
  const heroBg = world ? world.bg : shade(recipe.color, 0.72);
  const heroLip = world ? world.bg2 : shade(recipe.color, 0.35);
  const speakAll = `${recipe.name}. ${recipe.story} ${needText(glasses)} ${shown.map((x) => `${x.text}.`).join(' ')} ${recipe.deco}`;

  // Ein altes Rezept passt nach geänderten Allergie-Einstellungen vielleicht nicht mehr.
  const banned = nowForbidden(recipe, settings);

  const again = () => {
    const next = variant(recipe, settings);
    setRecipe(next, glasses);
    setFlash((f) => f + 1);
  };

  return (
    <Screen className="paper print-root">
      <TopBar
        title="Dein Rezept"
        right={
          <>
            <SpeakBtn text={speakAll} size="sm" />
            <Btn round size="sm" color="cream" label="Drucken" onClick={printPage}>
              <IconPrint size={24} />
            </Btn>
            <Btn
              round
              size="sm"
              color={entry ? 'berry' : 'cream'}
              sound={false}
              label={entry ? 'Aus dem Rezeptbuch nehmen' : 'Ins Rezeptbuch'}
              onClick={() => {
                if (entry) {
                  sfx.remove();
                  void removeEntry(entry.id);
                } else {
                  sfx.success();
                  void saveRecipe(recipe);
                }
              }}
            >
              <motion.span key={String(!!entry)} initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 10 }} className={`flex ${entry ? 'text-white' : 'text-berry'}`}>
                <IconHeart size={24} filled={!!entry} />
              </motion.span>
            </Btn>
          </>
        }
      />

      <div className="print-scroll safe-x no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto pb-4">
        {banned.length > 0 && <BannedNote names={banned} />}
        <AnimatePresence mode="wait">
          <motion.div key={recipe.id + flash} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="wide:flex wide:items-start wide:gap-6">
            {/* Kopf mit Glas, Name und Geschichte */}
            <section className="wide:sticky wide:top-0 wide:w-[42%]">
              <div className="relative overflow-hidden rounded-[2.2rem]" style={{ background: heroBg, boxShadow: `0 8px 0 ${heroLip}, 0 26px 30px -20px rgba(29,43,95,0.55)` }}>
                {world && (
                  <div className="absolute inset-0 opacity-45">
                    <Svg box="0 0 400 260" preserveAspectRatio="xMidYMid slice">{WORLD_ART[world.id]()}</Svg>
                  </div>
                )}
                <div className="relative flex items-end justify-center px-4 pt-5">
                  <motion.div initial={{ scale: 0.7, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="h-52 w-40 sm:h-60 sm:w-44">
                    <Glass size="100%" kind={recipe.glass} color={recipe.color} color2={recipe.color2} garnish={recipe.garnish} fizzy={recipe.items.some((i) => ING[i.id].fizzy)} creamy={recipe.items.some((i) => ING[i.id].role === 'creamy')} ice={recipe.items.some((i) => i.id === 'eis')} />
                  </motion.div>
                </div>
                <div className="relative -mt-2 rounded-t-[2rem] bg-cream-light px-5 pb-4 pt-4 text-center">
                  <h2 className="m-0 text-[1.9rem] font-semibold uppercase leading-[1.05] tracking-wide sm:text-4xl">{recipe.name}</h2>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
                    {world && <span className="rounded-full px-3 py-1 text-sm font-semibold" style={{ background: world.bg2, color: '#fff' }}>{world.name}</span>}
                    <button type="button" className="no-print flex items-center gap-1 rounded-full border-0 bg-lime-light px-3 py-1 text-sm font-semibold text-lime-dark" onClick={() => setSeal(true)}>
                      <IconCheck size={16} strokeWidth={3.4} /> Mixi-Check
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 px-1">
                <p className="m-0 flex-1 font-body text-[1.15rem] font-bold italic leading-snug text-ink-soft sm:text-xl">„{recipe.story}“</p>
                <SpeakBtn text={recipe.story} size="sm" />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div className="card px-1 py-2.5">
                  <div className="text-2xl font-semibold leading-none">{recipe.minutes} <span className="text-base">Min.</span></div>
                  <div className="mt-1 font-body text-sm font-bold text-ink-soft">Dauer</div>
                </div>
                <div className="card flex flex-col items-center px-1 py-2.5">
                  <Stars value={recipe.difficulty} max={3} size={24} />
                  <div className="mt-1 font-body text-sm font-bold text-ink-soft">{['Leicht', 'Mittel', 'Knifflig'][recipe.difficulty - 1]}</div>
                </div>
                <div className="card flex flex-col items-center px-1 py-2">
                  <div className="no-print flex items-center gap-1.5">
                    <button type="button" aria-label="Weniger Gläser" disabled={glasses <= 1} className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-cream-dark text-ink disabled:opacity-40" onClick={() => { sfx.tap(); setGlasses(glasses - 1); }}><IconMinus size={20} /></button>
                    <motion.span key={glasses} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="w-6 text-2xl font-semibold leading-none">{glasses}</motion.span>
                    <button type="button" aria-label="Mehr Gläser" disabled={glasses >= 4} className="flex h-9 w-9 items-center justify-center rounded-full border-0 bg-mango text-ink disabled:opacity-40" onClick={() => { sfx.pop(); setGlasses(glasses + 1); }}><IconPlus size={20} /></button>
                  </div>
                  <div className="print-only text-2xl font-semibold">{glasses}</div>
                  <div className="mt-1 font-body text-sm font-bold text-ink-soft">{glasses === 1 ? 'kleines Glas' : 'kleine Gläser'}</div>
                </div>
              </div>
            </section>

            {/* Zutaten und alles Weitere */}
            <section className="mt-5 min-w-0 flex-1 wide:mt-0">
              <h3 className="m-0 mb-2 text-xl font-semibold">Du brauchst</h3>
              <ul className="m-0 flex list-none flex-col gap-2 p-0">
                {shown.map((s) => (
                  <li key={s.item.id} className="card flex items-center gap-3 px-3 py-2">
                    <span className="block h-16 w-16 shrink-0"><IngredientArt id={s.item.id} /></span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[1.25rem] font-semibold leading-tight">{s.text}</div>
                      {s.parts && s.partsText && (
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <JiggerRow parts={s.parts} color={s.ing.color} size={30} />
                          <span className="font-body text-sm font-bold text-ink-soft">{s.partsText}</span>
                        </div>
                      )}
                      <div className="mt-0.5 flex flex-wrap gap-1.5">
                        {s.item.extra && <span className="rounded-full bg-mango-light px-2 py-0.5 text-xs font-semibold text-mango-dark">Tipp von Mixi</span>}
                        {s.item.inGlass && <span className="rounded-full bg-sky-light px-2 py-0.5 text-xs font-semibold text-sky-dark">kommt direkt ins Glas</span>}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {rounds.length > 1 && (
                <div className="mt-3 flex items-center gap-3 rounded-[1.5rem] bg-sky-light px-4 py-3">
                  <span className="block h-14 w-10 shrink-0"><Shaker steel size="100%" /></span>
                  <p className="m-0 font-body text-base font-bold leading-snug">Dein Shaker braucht Platz zum Schütteln. Für {glasses} Gläser schüttelst du in {rounds.length} Runden.</p>
                </div>
              )}

              <h3 className="m-0 mb-2 mt-5 text-xl font-semibold">Dein Werkzeug</h3>
              <div className="flex flex-wrap gap-2">
                {tools.map((t) => (
                  <div key={t.id} className="card flex w-[4.9rem] flex-col items-center px-1 pb-2 pt-1.5">
                    <span className="block h-12 w-12">
                      {t.id === 'shaker' ? <Shaker steel size="100%" /> : t.id === 'glass' ? <Glass size="100%" kind={recipe.glass} color="#DDF3FB" empty /> : <ToolArt id={t.id as any} />}
                    </span>
                    <span className="text-center text-xs font-semibold leading-tight">{t.name}</span>
                  </div>
                ))}
                {needsAdult && (
                  <div className="card flex w-[4.9rem] flex-col items-center px-1 pb-2 pt-1.5">
                    <HelperBadge size={48} />
                    <span className="text-center text-xs font-semibold leading-tight">Erwachsener</span>
                  </div>
                )}
              </div>

              <h3 className="m-0 mb-2 mt-5 text-xl font-semibold">Deko-Idee</h3>
              <div className="card flex items-center gap-3 px-4 py-3">
                <svg viewBox="-12 -12 24 24" width={34} height={34} className="twinkle shrink-0" aria-hidden="true">
                  <path d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" fill="#FFD34D" stroke="#1D2B5F" strokeWidth={1.4} strokeLinejoin="round" />
                </svg>
                <p className="m-0 font-body text-[1.05rem] font-bold leading-snug">{recipe.deco}</p>
              </div>

              {recipe.notes.length > 0 && <MixiSays text={recipe.notes.join(' ')} size={72} auto={false} mood="wink" className="no-print mt-4" />}

              {adultNotes.length > 0 && (
                <div className="mt-4 rounded-[1.5rem] border-2 border-dashed border-ink-faint px-4 py-3">
                  <p className="m-0 text-sm font-semibold text-ink-soft">Für Erwachsene</p>
                  {adultNotes.map((n) => (
                    <p key={n} className="m-0 mt-1 font-body text-sm font-bold text-ink-soft">{n}</p>
                  ))}
                </div>
              )}
            </section>
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="no-print safe-x safe-bottom flex shrink-0 items-center justify-center gap-3 border-t-4 border-cream-dark bg-cream pt-3">
        <Btn round color="cream" label="Noch einmal zaubern" sound="sparkle" onClick={again}>
          <IconRefresh size={28} />
        </Btn>
        {banned.length > 0 ? (
          <Btn size="lg" color="berry" className="max-w-md flex-1" sound="sparkle" onClick={again}>
            Passend neu zaubern
          </Btn>
        ) : (
          <Btn size="lg" color="teal" shine className="max-w-md flex-1" onClick={() => go('los')}>
            <IconPlay size={28} /> Los geht’s!
          </Btn>
        )}
      </footer>

      <Sheet open={seal} onClose={() => setSeal(false)}>
        <h2 className="m-0 pr-12 text-2xl font-semibold">Mixi hat alles geprüft</h2>
        <ul className="mb-2 mt-3 flex list-none flex-col gap-2 p-0">
          {recipe.safety.checks.map((c) => (
            <li key={c} className="flex items-center gap-3 text-lg font-semibold">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-lime text-ink"><IconCheck size={20} strokeWidth={3.4} /></span>
              {c}
            </li>
          ))}
        </ul>
        <p className="font-body text-base font-bold text-ink-soft">Mixe immer zusammen mit einem Erwachsenen.</p>
      </Sheet>
    </Screen>
  );
}

export type { Recipe };
