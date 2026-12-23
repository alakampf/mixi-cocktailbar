import { AnimatePresence, motion } from 'framer-motion';
import { CONFIG } from '../config';
import { LINES } from '../data/lines';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Glass } from '../art/Glass';
import { IconBack, IconBook, IconCamera, IconCheck, IconClose, IconHome, IconPlay } from '../art/Icons';
import { IngredientArt } from '../art/IngredientArt';
import { Mixi } from '../art/Mixi';
import { PourArt } from '../art/Pour';
import { Shaker, type ShakerBit } from '../art/Shaker';
import { HelperBadge, Jigger, ToolArt } from '../art/Tools';
import { ING } from '../data/ingredients';
import { nowForbidden } from '../engine/safety';
import { buildSteps, type Step } from '../engine/steps';
import { clearProgress, readProgress, saveProgress } from '../lib/progress';
import { back, swap } from '../lib/router';
import { sfx, startShakeMusic, stopShakeMusic } from '../lib/sound';
import { speak, stopSpeaking } from '../lib/speech';
import { jiggerOf, useStore } from '../lib/store';
import { useWakeLock } from '../lib/wake';
import type { Recipe } from '../types';
import { Btn, Confetti, JiggerRow, Screen, Sparkles, SpeakBtn } from '../ui/kit';

const ADD_SCENES = ['mash', 'squeeze', 'puree', 'pour', 'spoon', 'leaf', 'pinch', 'ice'];

/**
 * Zeigt die Illustration so groß wie möglich, aber nie größer als der Platz dafür.
 * So ragt im Querformat nichts über die Anweisung.
 */
function Fit({ children, max }: { children: ReactNode; max: number }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, width: 0 });
  useLayoutEffect(() => {
    const o = outer.current;
    const i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      const W = o.clientWidth;
      const H = o.clientHeight;
      const w = i.offsetWidth;
      const h = i.offsetHeight;
      if (!W || !H || !w || !h) return;
      const scale = Math.max(0.4, Math.min(max, (W - 12) / w, (H - 12) / h));
      setFit((f) => (Math.abs(f.scale - scale) < 0.005 && f.width === W ? f : { scale, width: W }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, [max]);
  return (
    <div ref={outer} className="flex h-full w-full items-center justify-center">
      {/* Breite des Umbruchs: nur Reihen mit vielen Bildern (Werkzeug, Obst) brechen um */}
      <div ref={inner} className="w-max shrink-0 origin-center" style={{ transform: `scale(${fit.scale})`, ['--fit' as string]: fit.width ? `${Math.max(280, fit.width - 12)}px` : '100vw' }}>
        {children}
      </div>
    </div>
  );
}

function Arrow() {
  return (
    <motion.svg viewBox="0 0 60 40" className="h-8 w-10 shrink-0 text-teal sm:h-10 sm:w-14" animate={{ x: [0, 8, 0] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }} aria-hidden="true">
      <path d="M6 20H46M34 8L48 20L34 32" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}

function Pop({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay }} className={className}>
      {children}
    </motion.div>
  );
}

function Item({ id, qty }: { id: string; qty?: string }) {
  return (
    <Pop className="relative h-[5.5rem] w-[5.5rem] shrink-0 xs:h-28 xs:w-28 sm:h-36 sm:w-36">
      <motion.div animate={{ y: [0, -7, 0], rotate: [0, -3, 3, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }} className="h-full w-full">
        <IngredientArt id={id} />
      </motion.div>
      {qty && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-0.5 text-lg font-semibold text-white">{qty}</span>}
    </Pop>
  );
}

/** Die große Illustration zu einem Arbeitsschritt. */
function Scene({ step, recipe, fill, shaking }: { step: Step; recipe: Recipe; fill: number; shaking: boolean }) {
  const bits: ShakerBit[] = recipe.items.flatMap((i): ShakerBit[] => {
    const ing = ING[i.id];
    if (i.inGlass) return [];
    if (ing.role === 'ice') return [{ color: ing.color, kind: 'ice' }, { color: ing.color, kind: 'ice' }];
    if (ing.prep === 'leaf') return [{ color: ing.color, kind: 'leaf' }];
    if (ing.cat === 'obst') return [{ color: ing.color, kind: 'fruit' }];
    return [];
  });
  const fizzy = recipe.items.some((i) => ING[i.id].fizzy);
  const creamy = recipe.items.some((i) => ING[i.id].role === 'creamy');
  const shaker = (extra?: ReactNode) => (
    <div className="relative mr-6 h-36 w-24 shrink-0 xs:h-40 xs:w-28 sm:mr-9 sm:h-52 sm:w-36">
      <Shaker size="100%" fill={fill} color={recipe.color} bits={fill > 0.3 ? bits : bits.slice(0, 1)} open />
      {extra}
    </div>
  );
  const glass = (opts: { full?: boolean; garnish?: boolean; layered?: boolean; fizz?: boolean } = {}) => (
    <div className="h-40 w-28 shrink-0 sm:h-52 sm:w-36">
      <Glass
        size="100%"
        kind={recipe.glass}
        color={recipe.color}
        color2={opts.layered ? recipe.color2 : undefined}
        garnish={opts.garnish ? recipe.garnish : 'none'}
        fizzy={opts.fizz && fizzy}
        creamy={creamy}
        ice={recipe.items.some((i) => i.id === 'eis')}
        empty={opts.full === false}
      />
    </div>
  );
  /** Wohin die Zutat wandert: in den Shaker oder, ohne Schütteln, ins Glas. */
  const shakeTarget = () => (recipe.method === 'shake' ? shaker() : glass());
  const jiggers = step.parts ? (
    <Pop delay={0.15} className="flex items-center gap-2 rounded-full bg-cream-light py-1.5 pl-4 pr-5 shadow-[0_4px_0_#e9d3a2]">
      <span className="text-2xl font-semibold leading-none text-ink-soft">=</span>
      <JiggerRow parts={step.parts} color={step.ing ? ING[step.ing].color : undefined} size={54} />
    </Pop>
  ) : null;

  switch (step.scene) {
    case 'tools':
      return (
        <div className="flex max-w-[var(--fit)] flex-wrap items-end justify-center gap-2 sm:gap-4">
          {recipe.method === 'shake' && <Pop className="h-36 w-24 sm:h-48 sm:w-32"><Shaker steel size="100%" /></Pop>}
          <Pop delay={0.12} className="h-24 w-24 sm:h-32 sm:w-32"><Jigger size="100%" /></Pop>
          {/Barlöffel/.test(step.text) && <Pop delay={0.24} className="h-24 w-24 sm:h-32 sm:w-32"><ToolArt id="spoon" /></Pop>}
          {recipe.method === 'shake' && <Pop delay={0.36} className="h-24 w-24 sm:h-32 sm:w-32"><ToolArt id="strainer" /></Pop>}
          {step.fork && <Pop delay={0.42} className="h-24 w-24 sm:h-32 sm:w-32"><ToolArt id="forkplate" /></Pop>}
          <Pop delay={0.48} className="h-28 w-20 sm:h-36 sm:w-24"><Glass size="100%" kind={recipe.glass} color="#DDF3FB" empty /></Pop>
        </div>
      );
    case 'adult':
      return (
        <div className="flex max-w-[var(--fit)] flex-wrap items-center justify-center gap-3">
          {step.adult && <Pop><HelperBadge size={120} /></Pop>}
          {(step.ings ?? []).slice(0, 4).map((id, i) => (
            <Pop key={id} delay={0.1 * (i + 1)} className="h-24 w-24 sm:h-28 sm:w-28"><IngredientArt id={id} /></Pop>
          ))}
        </div>
      );
    case 'round':
      return (
        <div className="flex items-center justify-center gap-5">
          <Pop className="h-40 w-28 sm:h-52 sm:w-36"><Shaker steel size="100%" /></Pop>
          <Pop delay={0.15} className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-mango text-ink shadow-[0_6px_0_#e08600]">
            <span className="text-base font-semibold leading-none">Runde</span>
            <span className="text-5xl font-semibold leading-none">{step.round?.[0]}</span>
            <span className="text-base font-semibold leading-none">von {step.round?.[1]}</span>
          </Pop>
        </div>
      );
    case 'mash':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Pop className="relative h-28 w-28 shrink-0 xs:h-32 xs:w-32 sm:h-40 sm:w-40">
            <ToolArt id="plate" mush={ING[step.ing!].color} />
            <div className="absolute left-[8%] top-[2%] h-[52%] w-[52%]"><IngredientArt id={step.ing!} /></div>
            <motion.div className="absolute inset-0" animate={{ x: [10, 0, 10], y: [-16, 0, -16] }} transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}>
              <ToolArt id="fork" />
            </motion.div>
            {step.qty && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-0.5 text-lg font-semibold text-white">{step.qty}</span>}
          </Pop>
          <Arrow />
          {shakeTarget()}
        </div>
      );
    case 'squeeze':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Item id={step.ing!} qty={step.qty} />
          <Pop delay={0.15} className="relative h-24 w-24 sm:h-32 sm:w-32">
            <ToolArt id="press" />
            <motion.span className="absolute left-1/2 top-0 block h-4 w-3 -translate-x-1/2 rounded-full" style={{ background: ING[step.ing!].color }} animate={{ y: [0, 26], opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }} />
          </Pop>
          <Arrow />
          {shakeTarget()}
        </div>
      );
    case 'puree':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Item id={step.ing!} qty={step.qty} />
          <Pop delay={0.1} className="relative h-24 w-24 shrink-0 sm:h-32 sm:w-32">
            <motion.div className="h-full w-full" animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 0.35, repeat: Infinity, ease: 'easeInOut' }}>
              <ToolArt id="blender" mush={ING[step.ing!].color} />
            </motion.div>
            <span className="absolute -right-2 -top-2"><HelperBadge size={44} /></span>
          </Pop>
          <Arrow />
          {shakeTarget()}
        </div>
      );
    case 'pour':
    case 'spoon':
      return (
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <Item id={step.ing!} qty={step.qty} />
            <Arrow />
            {recipe.method === 'shake' ? shaker() : glass()}
          </div>
          {jiggers}
        </div>
      );
    case 'leaf':
    case 'pinch':
    case 'ice':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Item id={step.ing!} qty={step.qty} />
          <Arrow />
          {recipe.method === 'shake' && !recipe.items.find((i) => i.id === step.ing)?.inGlass ? shaker() : glass()}
        </div>
      );
    case 'close':
      return (
        <div className="flex items-center justify-center gap-5">
          <div className="h-44 w-32 sm:h-56 sm:w-40">
            <CloseLoop color={recipe.color} bits={bits} fill={fill} />
          </div>
          <Pop delay={0.2}><HelperBadge size={110} /></Pop>
        </div>
      );
    case 'shake':
      return (
        <div className="relative flex items-center justify-center">
          <div className="relative h-48 w-36 sm:h-60 sm:w-44">
            {shaking && <Sparkles count={10} />}
            <Shaker size="100%" fill={0.7} color={recipe.color} bits={bits} shaking={shaking} />
          </div>
          <div className="h-32 w-32 sm:h-40 sm:w-40"><Mixi size="100%" mood={shaking ? 'cheer' : 'happy'} shaking={shaking} /></div>
        </div>
      );
    case 'strain':
      return (
        <Pop className="h-[16.5rem] w-60 sm:h-[17.5rem] sm:w-64">
          <PourArt kind={recipe.glass} color={recipe.color} creamy={creamy} />
        </Pop>
      );
    case 'chunk':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Item id={step.ing!} qty={step.qty} />
          <Arrow />
          {glass()}
        </div>
      );
    case 'fizz':
      return (
        <div className="flex flex-col items-center gap-5">
          <div className="flex items-center justify-center gap-2 sm:gap-4">
            <Item id={step.ing!} qty={step.qty} />
            <Arrow />
            {glass({ fizz: true })}
          </div>
          {jiggers}
        </div>
      );
    case 'layer':
      return (
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <Item id={step.ing!} qty={step.qty} />
          <Arrow />
          <div className="relative">
            {glass({ layered: true })}
            <Sparkles count={6} />
          </div>
        </div>
      );
    case 'stir':
      return (
        <div className="relative flex items-center justify-center">
          {glass({ fizz: true })}
          <motion.div className="absolute -top-6 h-28 w-28" animate={{ x: [-14, 14, -14], rotate: [140, 160, 140] }} transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}>
            <ToolArt id="spoon" />
          </motion.div>
        </div>
      );
    case 'deco':
    default:
      return (
        <div className="relative flex items-center justify-center">
          <div className="relative h-52 w-40 sm:h-64 sm:w-48">
            <Sparkles count={10} />
            <motion.div className="h-full w-full" animate={{ rotate: [0, -3, 3, 0] }} transition={{ duration: 3, repeat: Infinity }}>
              <Glass size="100%" kind={recipe.glass} color={recipe.color} color2={recipe.color2} garnish={recipe.garnish} fizzy={fizzy} creamy={creamy} ice={recipe.items.some((i) => i.id === 'eis')} />
            </motion.div>
          </div>
          {step.adult && <HelperBadge size={84} className="ml-2" />}
        </div>
      );
  }
}

function CloseLoop({ color, bits, fill }: { color: string; bits: ShakerBit[]; fill: number }) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const t = window.setInterval(() => setOpen((o) => !o), 1300);
    return () => window.clearInterval(t);
  }, []);
  return <Shaker size="100%" fill={Math.max(fill, 0.6)} color={color} bits={bits} open={open} />;
}

export function Prep() {
  const recipe = useStore((s) => s.recipe);
  const glasses = useStore((s) => s.glasses);
  const settings = useStore((s) => s.settings);
  const track = useStore((s) => s.track);
  const saveRecipe = useStore((s) => s.saveRecipe);
  const updateEntry = useStore((s) => s.updateEntry);
  const setPhoto = useStore((s) => s.setPhoto);
  const book = useStore((s) => s.book);

  const plan = useMemo(() => (recipe ? buildSteps(recipe, glasses, jiggerOf(settings), settings.hasBlender) : null), [recipe, glasses, settings]);
  // Nach einem Neuladen mittendrin geht es beim selben Schritt weiter.
  const [index, setIndex] = useState(() => {
    const p = readProgress();
    return p && recipe && plan && p.recipeId === recipe.id && p.glasses === glasses && p.index < plan.steps.length ? p.index : 0;
  });
  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState<{ left: number; state: 'idle' | 'run' | 'done' }>({ left: 10, state: 'idle' });
  const tickRef = useRef<number | null>(null);
  const tracked = useRef(false);
  useWakeLock();

  useEffect(() => {
    if (!recipe) swap('start');
    // Sicherheit zuerst: Was heute ausgeschlossen ist, wird nicht zubereitet.
    else if (nowForbidden(recipe, settings).length) swap('rezept');
    return () => {
      clearProgress();
      stopShakeMusic();
      stopSpeaking();
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (done || !recipe || !index) clearProgress();
    else saveProgress(recipe.id, glasses, index);
  }, [index, done, glasses, recipe]);

  const steps = plan?.steps ?? [];
  const step = steps[index];

  // Füllstand des Shakers passend zum Fortschritt im aktuellen Durchgang
  const fill = useMemo(() => {
    if (!step) return 0;
    let start = index;
    while (start > 0 && !['round', 'tools', 'adult', 'strain'].includes(steps[start - 1].scene)) start--;
    let end = index;
    while (end < steps.length - 1 && !['close', 'shake'].includes(steps[end].scene)) end++;
    const adds = steps.slice(start, end + 1).filter((s) => ADD_SCENES.includes(s.scene)).length || 1;
    const have = steps.slice(start, index + 1).filter((s) => ADD_SCENES.includes(s.scene)).length;
    return Math.min(0.78, 0.08 + (have / adds) * 0.66);
  }, [index, steps, step]);

  useEffect(() => {
    setTimer({ left: step?.timer ?? 10, state: step?.timer ? 'idle' : 'done' });
    stopShakeMusic();
    if (tickRef.current) window.clearInterval(tickRef.current);
  }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!done || !recipe || tracked.current) return;
    tracked.current = true;
    track({ type: 'made', recipe, glasses });
    const entry = book.find((e) => e.recipe.id === recipe.id);
    if (entry && !entry.made) void updateEntry(entry.id, { made: true });
    sfx.fanfare();
    if (settings.autoRead && settings.speech) window.setTimeout(() => speak(LINES.finale(settings.childName.trim()), { alt: LINES.finale('') }), 900);
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!recipe || !plan) return null;

  const startTimer = () => {
    const total = step.timer ?? 10;
    setTimer({ left: total, state: 'run' });
    startShakeMusic(total);
    stopSpeaking();
    let left = total;
    tickRef.current = window.setInterval(() => {
      left -= 1;
      if (left <= 0) {
        if (tickRef.current) window.clearInterval(tickRef.current);
        stopShakeMusic();
        sfx.success();
        track({ type: 'shake' });
        setTimer({ left: 0, state: 'done' });
        speak(LINES.shaken);
      } else {
        if (left <= 3) sfx.tick();
        setTimer({ left, state: 'run' });
      }
    }, 1000);
  };

  const next = () => {
    if (index >= steps.length - 1) {
      stopSpeaking();
      setDone(true);
      return;
    }
    setIndex(index + 1);
  };

  // ── Abschluss ──
  if (done) {
    const entry = book.find((e) => e.recipe.id === recipe.id);
    const name = settings.childName.trim();
    const keep = async (file?: File) => {
      const e = await saveRecipe(recipe, { made: true });
      if (file) await setPhoto(e.id, file);
      swap('blatt', e.id);
    };
    return (
      <Screen className="paper items-center justify-center px-6 text-center">
        <Confetti />
        <div className="relative z-10 flex w-full max-w-lg flex-col items-center">
          <div className="relative flex items-end justify-center">
            {CONFIG.sticker && (
              <motion.img
                src={CONFIG.sticker}
                alt={CONFIG.stickerAlt}
                className="absolute -left-10 z-10 select-none drop-shadow-[0_8px_8px_rgba(29,43,95,0.3)] sm:-left-44"
                style={{ width: 'min(34vw, 24vh, 14rem)', bottom: '60%' }}
                draggable={false}
                initial={{ scale: 3, rotate: 25, opacity: 0 }}
                animate={{ scale: [3, 0.9, 1.06, 1], rotate: [25, -14, -10, -12], opacity: [0, 1, 1, 1] }}
                transition={{ duration: 0.55, times: [0, 0.55, 0.8, 1], ease: 'easeOut', delay: 1.3 }}
                onAnimationStart={() => window.setTimeout(() => sfx.plop(), 1600)}
              />
            )}
            <div className="h-40 w-40 sm:h-52 sm:w-52"><Mixi size="100%" mood="cheer" waving /></div>
            <motion.div className="h-44 w-32 sm:h-56 sm:w-40" initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 180, damping: 10, delay: 0.3 }}>
              <Glass size="100%" kind={recipe.glass} color={recipe.color} color2={recipe.color2} garnish={recipe.garnish} fizzy={recipe.items.some((i) => ING[i.id].fizzy)} creamy={recipe.items.some((i) => ING[i.id].role === 'creamy')} ice={recipe.items.some((i) => i.id === 'eis')} />
            </motion.div>
          </div>
          <motion.h1 initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.5 }} className="m-0 mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Geschafft{name ? `, ${name}` : ''}!
          </motion.h1>
          <p className="m-0 mt-2 text-2xl font-semibold text-berry">Du bist ein echter Cocktailmeister!</p>
          <p className="m-0 mt-2 font-body text-lg font-bold text-ink-soft">Prost! Lass ihn dir schmecken.</p>
          <div className="mt-6 flex w-full flex-col items-center gap-3">
            <label className="btn btn-berry w-full max-w-sm cursor-pointer">
              <IconCamera size={28} /> Foto machen
              <input
                id="prep-foto"
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void keep(f);
                }}
              />
            </label>
            <Btn color="lime" className="w-full max-w-sm" sound="success" onClick={() => void keep()}>
              <IconBook size={26} /> {entry ? 'Im Rezeptbuch ansehen' : 'Ins Rezeptbuch'}
            </Btn>
            <Btn color="cream" className="w-full max-w-sm" onClick={() => swap('start')}>
              <IconHome size={26} /> Zurück zur Bar
            </Btn>
          </div>
        </div>
      </Screen>
    );
  }

  const isShake = step.scene === 'shake';
  const wideScale = window.innerWidth < 640 ? 1.1 : 1.5;
  const canFinish = !isShake || timer.state === 'done';
  const progress = (index + (canFinish && isShake ? 1 : 0.5)) / steps.length;

  return (
    <Screen className="paper">
      {/* Kopf mit Fortschritt */}
      <header className="safe-top safe-x flex shrink-0 items-center gap-3 pb-1">
        <Btn round size="sm" color="cream" label="Zubereitung beenden" onClick={() => back('rezept')}>
          <IconClose size={22} />
        </Btn>
        <div className="relative h-5 flex-1 rounded-full bg-cream-dark" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={index + 1} aria-label={`Schritt ${index + 1} von ${steps.length}`}>
          <motion.div className="absolute inset-y-0 left-0 rounded-full bg-teal" animate={{ width: `${Math.max(6, progress * 100)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 18 }} />
          <motion.div className="absolute -top-3.5 h-12 w-12" animate={{ left: `calc(${Math.max(6, progress * 100)}% - 24px)` }} transition={{ type: 'spring', stiffness: 120, damping: 18 }}>
            <Mixi size="100%" bare />
          </motion.div>
        </div>
        <span className="shrink-0 rounded-full bg-cream-light px-3 py-1 text-lg font-semibold shadow-[0_3px_0_#e9d3a2]">
          {index + 1}/{steps.length}
        </span>
      </header>

      <div className="safe-x mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col wide:flex-row wide:items-center wide:gap-6">
        {/* Illustration */}
        <div className="relative min-h-[38%] flex-1 wide:min-h-0 wide:self-stretch">
          <AnimatePresence mode="wait">
            <motion.div key={step.key} initial={{ opacity: 0, x: 60, scale: 0.92 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -60, scale: 0.92 }} transition={{ duration: 0.25 }} className="absolute inset-0">
              <Fit max={wideScale}>
                <Scene step={step} recipe={recipe} fill={fill} shaking={timer.state === 'run'} />
              </Fit>
            </motion.div>
          </AnimatePresence>
          {step.round && step.scene !== 'round' && (
            <span className="absolute left-0 top-1 rounded-full bg-mango px-3 py-1 text-sm font-semibold shadow-[0_3px_0_#e08600]">Runde {step.round[0]} von {step.round[1]}</span>
          )}
          {step.adult && step.scene !== 'adult' && step.scene !== 'close' && step.scene !== 'deco' && step.scene !== 'puree' && (
            <span className="absolute right-0 top-1"><HelperBadge size={64} /></span>
          )}
          {isShake && timer.state !== 'idle' && (
            <motion.div key={timer.left} initial={{ scale: 1.5, opacity: 0.4 }} animate={{ scale: 1, opacity: 1 }} className="absolute right-2 top-0 flex h-24 w-24 items-center justify-center rounded-full bg-berry text-5xl font-semibold text-white shadow-[0_6px_0_#bf2940] sm:h-28 sm:w-28 sm:text-6xl" aria-live="polite">
              {timer.state === 'done' ? <IconCheck size={56} strokeWidth={3.4} /> : timer.left}
            </motion.div>
          )}
        </div>

        {/* Anweisung */}
        <div className="shrink-0 wide:w-[44%]">
          <div className="card px-4 pb-4 pt-3">
            {step.adult && (
              <div className="mb-1 flex items-center gap-2 text-base font-semibold text-teal-dark">
                <HelperBadge size={34} /> Ein Erwachsener hilft
              </div>
            )}
            <div className="flex items-start gap-3">
              <AnimatePresence mode="wait">
                <motion.p key={step.key} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="m-0 min-h-[4.5rem] flex-1 text-[1.4rem] font-semibold leading-snug sm:text-[1.7rem]">
                  {step.text}
                </motion.p>
              </AnimatePresence>
              <SpeakBtn text={`${step.say ?? step.text} ${step.tip ?? ''}`} />
            </div>
            {step.tip && (
              <p className="m-0 mt-2 flex items-start gap-2 rounded-2xl bg-mango-light px-3 py-2 font-body text-base font-bold leading-snug">
                <span className="-mt-1 block h-9 w-9 shrink-0"><Mixi size="100%" bare mood="wink" /></span>
                {step.tip}
              </p>
            )}
          </div>
          <AutoRead text={step.say ?? step.text} id={step.key} />

          <div className="safe-bottom mt-3 flex items-center gap-3">
            <Btn round color="cream" label="Einen Schritt zurück" disabled={index === 0} onClick={() => setIndex(Math.max(0, index - 1))}>
              <IconBack size={28} />
            </Btn>
            {isShake && timer.state === 'idle' ? (
              <Btn size="lg" color="berry" shine className="flex-1" sound="pop" onClick={startTimer}>
                <IconPlay size={28} /> Start!
              </Btn>
            ) : (
              <Btn size="lg" color="teal" className="flex-1" disabled={!canFinish} sound="step" onClick={next}>
                <IconCheck size={30} strokeWidth={3.4} /> {isShake && timer.state === 'run' ? 'Schütteln …' : 'Geschafft!'}
              </Btn>
            )}
          </div>
        </div>
      </div>
    </Screen>
  );
}

/** Liest jeden neuen Schritt automatisch vor, wenn das eingestellt ist. */
function AutoRead({ text, id }: { text: string; id: string }) {
  const on = useStore((s) => s.settings.autoRead && s.settings.speech);
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => speak(text), 450);
    return () => window.clearTimeout(t);
  }, [id, on]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

