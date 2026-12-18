import { AnimatePresence, motion } from 'framer-motion';
import { LINES, PRAISE } from '../data/lines';
import { useEffect, useMemo, useRef, useState } from 'react';
import { IconCheck, IconClose, IconMic, IconPencil } from '../art/Icons';
import { IngredientArt } from '../art/IngredientArt';
import { Mixi, type MixiMood } from '../art/Mixi';
import { TASTE_ART } from '../art/pantry';
import { Shaker, type ShakerBit } from '../art/Shaker';
import { Svg } from '../art/base';
import { CATEGORIES, ING, INGREDIENTS, mainIngredients } from '../data/ingredients';
import { WORLD } from '../data/worlds';
import { mixColor } from '../engine/color';
import { generate } from '../engine/generator';
import { clashKey, findClash, groupAffinity, type Clash } from '../engine/harmony';
import { matchMessage, matchText } from '../engine/match';
import { isAllowed } from '../engine/safety';
import { embellish } from '../lib/ai';
import { back, go } from '../lib/router';
import { sfx } from '../lib/sound';
import { listenOnce, listenSupported, speak } from '../lib/speech';
import { MAX_PICKS, useStore } from '../lib/store';
import type { Category, Taste } from '../types';
import { fly } from '../ui/fly';
import { Btn, MixiSays, Screen, Sheet, TopBar } from '../ui/kit';

const TASTES: { id: Taste; name: string }[] = [
  { id: 'suess', name: 'Süß' },
  { id: 'sauer', name: 'Sauer' },
  { id: 'fruchtig', name: 'Fruchtig' },
  { id: 'cremig', name: 'Cremig' },
  { id: 'sprudelig', name: 'Sprudelig' },
  { id: 'ueberraschend', name: 'Überraschend' },
];

const CAT_ICON: Record<Category, string> = { obst: 'erdbeere', saft: 'orangensaft', fluessig: 'milch', spezial: 'minze' };

export function Builder() {
  const settings = useStore((s) => s.settings);
  const builder = useStore((s) => s.builder);
  const togglePick = useStore((s) => s.togglePick);
  const removePick = useStore((s) => s.removePick);
  const replacePick = useStore((s) => s.replacePick);
  const toggleTaste = useStore((s) => s.toggleTaste);
  const setBuilder = useStore((s) => s.setBuilder);
  const setRecipe = useStore((s) => s.setRecipe);
  const track = useStore((s) => s.track);

  const [step, setStep] = useState<'pick' | 'taste'>('pick');
  const [cat, setCat] = useState<Category>('obst');
  const [more, setMore] = useState(false);
  const [clash, setClash] = useState<Clash | null>(null);
  const [say, setSay] = useState<{ text: string; mood: MixiMood } | null>(null);
  const [gulp, setGulp] = useState(0);
  const [busy, setBusy] = useState(false);
  const shakerRef = useRef<HTMLDivElement>(null);

  const world = builder.world ? WORLD[builder.world] : undefined;
  const picks = builder.picks;
  const allowed = (id: string) => isAllowed(id, settings);
  const full = picks.length >= MAX_PICKS;

  const list = useMemo(() => {
    const items = mainIngredients(cat).filter((i) => isAllowed(i.id, settings));
    if (!settings.pantry.length) return items;
    return [...items].sort((a, b) => Number(settings.pantry.includes(b.id)) - Number(settings.pantry.includes(a.id)));
  }, [cat, settings]);

  const color = useMemo(() => mixColor(picks.map((id) => ({ id, amount: ING[id].amount }))), [picks]);
  const bits: ShakerBit[] = picks.flatMap((id): ShakerBit[] => {
    const ing = ING[id];
    if (ing.role === 'ice') return [{ color: ing.color, kind: 'ice' }, { color: ing.color, kind: 'ice' }];
    if (ing.prep === 'leaf') return [{ color: ing.color, kind: 'leaf' }, { color: ing.color, kind: 'leaf' }];
    if (ing.cat === 'obst') return [{ color: ing.color, kind: 'fruit' }];
    return [];
  });
  const fill = picks.length ? 0.14 + (picks.length / MAX_PICKS) * 0.78 : 0;

  const defaultLine = world ? world.mixi : LINES.builderStart;
  const line = say ?? { text: step === 'taste' ? LINES.builderTaste : defaultLine, mood: 'happy' as MixiMood };

  useEffect(() => {
    setSay(null);
  }, [step]);

  /** Tipp: Was passt gut dazu? */
  const partnerTip = (ids: string[]): string | null => {
    const cands = INGREDIENTS.filter((c) => c.main && !ids.includes(c.id) && allowed(c.id) && c.role !== 'ice' && !c.tags.includes('neutral') && !findClash([...ids, c.id], allowed))
      .map((c) => ({ c, s: groupAffinity(c.id, ids) }))
      .sort((a, b) => b.s - a.s);
    return cands[0] && cands[0].s >= 1.5 ? cands[0].c.name : null;
  };

  const tap = (id: string, el?: HTMLElement | null) => {
    if (picks.includes(id)) {
      removePick(id);
      sfx.remove();
      setSay({ text: LINES.pickRemoved, mood: 'wink' });
      return;
    }
    if (full) {
      sfx.no();
      setSay({ text: LINES.shakerFullWait, mood: 'wow' });
      return;
    }
    sfx.pop();
    togglePick(id);
    const next = [...picks, id];
    fly(id, el?.getBoundingClientRect(), shakerRef.current?.getBoundingClientRect(), () => {
      sfx.plop();
      setGulp((g) => g + 1);
    });
    if (next.length >= MAX_PICKS) setSay({ text: LINES.shakerFullGo, mood: 'cheer' });
    else {
      const tip = next.length % 2 === 1 ? partnerTip(next) : null;
      setSay({ text: tip ? `${PRAISE[next.length % PRAISE.length]} ${LINES.partner(tip)}` : PRAISE[(next.length * 3 + id.length) % PRAISE.length], mood: 'happy' });
    }
  };

  const checkAndContinue = (ids = picks, ignored = builder.ignored) => {
    const c = findClash(ids, (id) => allowed(id) && (!settings.pantry.length || settings.pantry.includes(id)), ignored);
    if (c) {
      sfx.no();
      setClash(c);
      return;
    }
    setClash(null);
    setStep('taste');
  };

  const conjure = async () => {
    if (busy) return;
    setBusy(true);
    let recipe = generate({ picks, tastes: builder.tastes, allowExtras: builder.allowExtras, world: builder.world }, settings);
    recipe = await embellish(recipe, settings);
    track({ type: 'invented' });
    setRecipe(recipe);
    setBusy(false);
    go('zauber');
  };

  const clashText = clash
    ? `Hmm. ${clash.why} ${clash.suggestion ? LINES.clashSwap(ING[clash.suggestion].name) : LINES.clashDrop(ING[clash.replace].name)}`
    : '';

  return (
    <Screen className="paper" style={world ? { backgroundColor: world.bg } : undefined}>
      <TopBar
        title={world ? world.name : 'Mein eigener Cocktail'}
        tone={world?.dark ? 'dark' : 'light'}
        onBack={() => (step === 'taste' ? setStep('pick') : back())}
        right={
          <div className="flex items-center gap-1.5" aria-label={`Schritt ${step === 'pick' ? 1 : 2} von 3`}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`block h-3.5 rounded-full transition-all ${i === (step === 'pick' ? 0 : 1) ? 'w-8 bg-berry' : i < (step === 'pick' ? 0 : 1) ? 'w-3.5 bg-teal' : `w-3.5 ${world?.dark ? 'bg-white/40' : 'bg-cream-dark'}`}`} />
            ))}
          </div>
        }
      />

      <div className="safe-x mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col wide:flex-row wide:gap-6">
        {/* Shaker und Mixi */}
        <section className="flex shrink-0 flex-col wide:w-[36%] wide:justify-center">
          <div className="flex items-end gap-2">
            <motion.div
              ref={shakerRef}
              key={gulp}
              initial={gulp ? { scale: 1.12, rotate: -4 } : false}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 10 }}
              className="h-[150px] w-[100px] shrink-0 tall:h-[186px] tall:w-[124px] wide:h-[250px] wide:w-[168px]"
            >
              <Shaker size="100%" fill={fill} color={color} bits={bits} />
            </motion.div>
            <MixiSays text={line.text} mood={line.mood} size={70} className="-ml-3 min-w-0 flex-1 !gap-1.5 wide:hidden [&_.bubble]:!px-3 [&_.bubble]:!py-2 [&_p]:!text-[1.02rem] sm:[&_p]:!text-[1.2rem]" />
          </div>
          <MixiSays text={line.text} mood={line.mood} size={110} auto={false} className="mt-3 hidden wide:flex" />

          {/* gewählte Zutaten */}
          <div className="no-scrollbar -mx-1 mt-1 flex min-h-[58px] items-center gap-2 overflow-x-auto px-1 py-1.5 wide:flex-wrap">
            <AnimatePresence>
              {picks.map((id) => (
                <motion.button
                  key={id}
                  type="button"
                  layout
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="chip shrink-0 !gap-1 !py-1 !pl-1.5 !pr-2"
                  aria-label={`${ING[id].name} herausnehmen`}
                  onClick={() => tap(id)}
                >
                  <span className="block h-9 w-9"><IngredientArt id={id} /></span>
                  <span className="max-w-[7.5rem] truncate text-sm">{ING[id].name}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-berry text-white"><IconClose size={15} strokeWidth={3.4} /></span>
                </motion.button>
              ))}
            </AnimatePresence>
            {!picks.length && <span className={`px-2 text-base font-semibold ${world?.dark ? 'text-white/80' : 'text-ink-faint'}`}>Noch leer</span>}
          </div>
        </section>

        {/* rechte Seite: Zutaten oder Geschmack */}
        <section className="flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {step === 'pick' ? (
              <motion.div key="pick" className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
                <div className="grid shrink-0 grid-cols-4 gap-2 pb-2" role="tablist">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={cat === c.id}
                      onClick={() => { sfx.tap(); setCat(c.id); }}
                      className={`tile !rounded-[1.3rem] px-1 pb-1.5 pt-1 ${cat === c.id ? 'is-on' : ''}`}
                    >
                      <span className="block h-10 w-10 sm:h-12 sm:w-12"><IngredientArt id={CAT_ICON[c.id]} /></span>
                      <span className="text-[0.8rem] font-semibold leading-tight xs:text-sm sm:text-base">{c.name}</span>
                    </button>
                  ))}
                </div>
                <div className="no-scrollbar -mx-2 min-h-0 flex-1 overflow-y-auto px-2 pb-3 pt-1">
                  <motion.div key={cat} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-5">
                    {list.map((ing) => {
                      const on = picks.includes(ing.id);
                      const have = settings.pantry.length > 0 && settings.pantry.includes(ing.id);
                      return (
                        <button key={ing.id} type="button" aria-pressed={on} className={`tile px-1 pb-2 pt-1.5 ${on ? 'is-on' : ''}`} onClick={(e) => tap(ing.id, e.currentTarget.querySelector<HTMLElement>('[data-art]'))}>
                          <span data-art className="block aspect-square w-[78%] max-w-[104px]"><IngredientArt id={ing.id} /></span>
                          <span className="mt-0.5 px-0.5 text-center text-[0.86rem] font-semibold leading-[1.1] xs:text-[0.95rem] sm:text-base">{ing.name}</span>
                          {on && (
                            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-1.5 -top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-white shadow-[0_3px_0_#0c827d]">
                              <IconCheck size={20} strokeWidth={3.4} />
                            </motion.span>
                          )}
                          {have && !on && <span className="absolute left-2 top-2 h-3 w-3 rounded-full bg-lime ring-2 ring-white" title="Haben wir zu Hause" />}
                        </button>
                      );
                    })}
                  </motion.div>
                  <button type="button" className="tile mt-3 w-full !flex-row justify-center gap-3 px-4 py-3" onClick={() => { sfx.tap(); setMore(true); }}>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-grape text-white"><IconPencil size={22} /></span>
                    <span className="text-left text-base font-semibold leading-tight sm:text-lg">Was möchtest du noch reinmischen?</span>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="taste" className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto pb-3" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
                <div className="grid grid-cols-3 gap-2.5 pt-1 sm:gap-3">
                  {TASTES.map((t) => {
                    const on = builder.tastes.includes(t.id);
                    return (
                      <button key={t.id} type="button" aria-pressed={on} className={`tile px-1 pb-2 pt-1.5 ${on ? 'is-on' : ''}`} onClick={() => { sfx.pop(); toggleTaste(t.id); }}>
                        <motion.span animate={on ? { rotate: [0, -8, 8, 0], scale: [1, 1.12, 1] } : {}} transition={{ duration: 0.5 }} className="block aspect-square w-[70%] max-w-[110px]">
                          <Svg>{TASTE_ART[t.id]()}</Svg>
                        </motion.span>
                        <span className="text-[0.92rem] font-semibold leading-tight xs:text-base sm:text-lg">{t.name}</span>
                        {on && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-white shadow-[0_3px_0_#0c827d]"><IconCheck size={20} strokeWidth={3.4} /></span>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
                  {[
                    { v: false, title: 'Nur meine Zutaten', hint: 'Genau das, was im Shaker ist.' },
                    { v: true, title: 'Mixi darf helfen', hint: 'Mixi gibt etwas Passendes dazu.' },
                  ].map((o) => {
                    const on = builder.allowExtras === o.v;
                    return (
                      <button key={String(o.v)} type="button" aria-pressed={on} className={`tile !items-start px-3 pb-3 pt-2 text-left ${on ? 'is-on' : ''}`} onClick={() => { sfx.tap(); setBuilder({ allowExtras: o.v }); }}>
                        <span className="flex h-14 items-end gap-0.5">
                          {o.v ? (
                            <>
                              <Mixi size={54} bare />
                              <span className="mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-mango text-xl font-bold">+</span>
                            </>
                          ) : (
                            picks.slice(0, 3).map((id) => <span key={id} className="block h-11 w-11"><IngredientArt id={id} /></span>)
                          )}
                        </span>
                        <span className="mt-1 text-base font-semibold leading-tight sm:text-lg">{o.title}</span>
                        <span className="font-body text-[0.8rem] font-semibold leading-tight text-ink-soft sm:text-sm">{o.hint}</span>
                        {on && (
                          <span className="absolute -right-1.5 -top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-teal text-white shadow-[0_3px_0_#0c827d]"><IconCheck size={20} strokeWidth={3.4} /></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="safe-bottom flex shrink-0 justify-center pt-2">
            {step === 'pick' ? (
              <Btn size="lg" color="teal" disabled={!picks.length} className="w-full max-w-md" onClick={() => checkAndContinue()}>
                Weiter
              </Btn>
            ) : (
              <Btn size="lg" color="berry" shine disabled={busy} className="w-full max-w-md" sound="sparkle" onClick={conjure}>
                <svg viewBox="-12 -12 24 24" width={30} height={30} className="twinkle" aria-hidden="true">
                  <path d="M0-10C1-3 3-1 10 0C3 1 1 3 0 10C-1 3-3 1-10 0C-3-1-1-3 0-10Z" fill="#FFE27A" />
                </svg>
                Cocktail zaubern!
              </Btn>
            )}
          </div>
        </section>
      </div>

      {/* Mixi schlägt einen Tausch vor */}
      <Sheet open={!!clash}>
        {clash && (
          <div className="pb-2">
            <MixiSays text={clashText} mood="think" size={96} />
            <div className="mt-3 flex items-center justify-center gap-3">
              <span className="block h-20 w-20 opacity-60 grayscale"><IngredientArt id={clash.replace} /></span>
              {clash.suggestion && (
                <>
                  <span className="text-4xl font-bold text-teal">→</span>
                  <motion.span animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="block h-24 w-24"><IngredientArt id={clash.suggestion} /></motion.span>
                </>
              )}
            </div>
            <div className="mt-4 flex flex-col gap-3">
              {clash.suggestion && (
                <Btn color="teal" sound="pop" onClick={() => {
                  const next = picks.filter((p) => p !== clash.replace).concat(clash.suggestion!);
                  replacePick(clash.replace, clash.suggestion);
                  checkAndContinue(next);
                }}>
                  Ja, {ING[clash.suggestion].name}!
                </Btn>
              )}
              <Btn color="cream" onClick={() => {
                const next = picks.filter((p) => p !== clash.replace);
                replacePick(clash.replace);
                if (next.length) checkAndContinue(next);
                else setClash(null);
              }}>
                Ohne {ING[clash.replace].name}
              </Btn>
              {!clash.hard && (
                <Btn color="cream" onClick={() => {
                  const ignored = [...builder.ignored, clashKey(clash.a, clash.b)];
                  setBuilder({ ignored });
                  checkAndContinue(picks, ignored);
                }}>
                  Trotzdem probieren
                </Btn>
              )}
            </div>
          </div>
        )}
      </Sheet>

      <MoreSheet open={more} onClose={() => setMore(false)} onAdded={() => setGulp((g) => g + 1)} />
    </Screen>
  );
}

/** Texteingabe und Spracheingabe für weitere Zutaten. */
function MoreSheet({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const settings = useStore((s) => s.settings);
  const picks = useStore((s) => s.builder.picks);
  const togglePick = useStore((s) => s.togglePick);
  const [text, setText] = useState('');
  const [reply, setReply] = useState<{ text: string; mood: MixiMood }>({ text: LINES.moreStart, mood: 'happy' });
  const [listening, setListening] = useState(false);
  const stopRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (open) {
      setText('');
      setReply({ text: LINES.moreStart, mood: 'happy' });
    } else stopRef.current();
  }, [open]);

  const submit = (raw: string) => {
    const input = raw.trim();
    if (!input) return;
    const results = matchText(input);
    const lines: string[] = [];
    let mood: MixiMood = 'happy';
    let current = [...picks];
    for (const r of results) {
      if (r.status !== 'ok') {
        lines.push(matchMessage(r));
        mood = 'think';
        continue;
      }
      const ing = ING[r.id];
      if (!isAllowed(r.id, settings)) {
        lines.push(LINES.moreBanned(ing.name));
        mood = 'think';
      } else if (current.includes(r.id)) {
        lines.push(LINES.moreHave(ing.name));
      } else if (current.length >= MAX_PICKS) {
        lines.push(LINES.shakerFullWait);
        mood = 'wow';
      } else {
        togglePick(r.id);
        current = [...current, r.id];
        lines.push(r.exact ? LINES.moreKnown(ing.name) : LINES.moreGuess(ing.name));
        sfx.plop();
        onAdded();
      }
    }
    if (mood !== 'happy') sfx.no();
    const out = lines.slice(0, 2).join(' ');
    setReply({ text: out, mood });
    speak(out);
    setText('');
  };

  const listen = () => {
    if (listening) {
      stopRef.current();
      return;
    }
    setListening(true);
    setReply({ text: LINES.listening, mood: 'wow' });
    stopRef.current = listenOnce(
      (heard) => {
        setText(heard);
        submit(heard);
      },
      (err) => {
        setListening(false);
        if (err && err !== 'aborted' && err !== 'no-speech') setReply({ text: LINES.micBroken, mood: 'think' });
        else if (err === 'no-speech') setReply({ text: LINES.heardNothing, mood: 'think' });
      },
    );
  };

  return (
    <Sheet open={open} onClose={onClose}>
      <h2 className="m-0 pr-12 text-2xl font-semibold leading-tight">Was möchtest du noch reinmischen?</h2>
      <MixiSays text={reply.text} mood={reply.mood} size={84} auto={false} className="mt-2" />
      <form
        className="mt-3 flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(text);
        }}
      >
        <input
          id="mehr-zutat"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 60))}
          placeholder="z. B. Birne"
          aria-label="Zutat eingeben"
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="done"
          className="min-w-0 flex-1 rounded-full border-4 border-ink bg-white px-5 py-3 text-xl font-semibold text-ink outline-none placeholder:text-ink-faint focus:border-teal"
        />
        {listenSupported && (
          <Btn round color={listening ? 'berry' : 'grape'} label="Sprechen" type="button" onClick={listen}>
            <motion.span animate={listening ? { scale: [1, 1.25, 1] } : { scale: 1 }} transition={{ duration: 0.7, repeat: listening ? Infinity : 0 }} className="flex"><IconMic size={28} /></motion.span>
          </Btn>
        )}
        <Btn round color="teal" label="Hinzufügen" type="submit" sound={false}>
          <IconCheck size={30} strokeWidth={3.2} />
        </Btn>
      </form>
      <div className="mt-4 flex justify-center pb-1">
        <Btn color="mango" onClick={onClose}>Fertig</Btn>
      </div>
    </Sheet>
  );
}
