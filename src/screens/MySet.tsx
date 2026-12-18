import { AnimatePresence, motion } from 'framer-motion';
import { LINES, RULE_TEXTS } from '../data/lines';
import { useState, type ReactNode } from 'react';
import { INK, Svg, detail, ink } from '../art/base';
import { IconBack, IconCheck, IconNext } from '../art/Icons';
import { Mixi } from '../art/Mixi';
import { Shaker } from '../art/Shaker';
import { HelperBadge, Jigger, ToolArt } from '../art/Tools';
import { CONFIG } from '../config';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import { Btn, MixiSays, Screen, Sheet, SpeakBtn, TopBar } from '../ui/kit';

interface Tool {
  id: string;
  name: string;
  short: string;
  text: string;
  art: ReactNode;
}

function NoSign() {
  return (
    <g>
      <circle cx={60} cy={60} r={50} fill="none" stroke="#F2495C" strokeWidth={9} />
      <path d="M25 95L95 25" stroke="#F2495C" strokeWidth={9} strokeLinecap="round" />
    </g>
  );
}

const RULES: { title: string; text: string; art: ReactNode }[] = [
  {
    title: 'Immer zu zweit',
    text: RULE_TEXTS[0],
    art: (
      <div className="flex items-end justify-center">
        <HelperBadge size={130} />
        <div className="-ml-4 h-28 w-28"><Mixi size="100%" mood="happy" waving /></div>
      </div>
    ),
  },
  {
    title: 'Saubere Hände',
    text: RULE_TEXTS[1],
    art: (
      <Svg size={170}>
        <path d="M28 20h42a10 10 0 0110 10v8" fill="none" {...ink} strokeWidth={8} stroke="#9AA8C7" />
        <path d="M28 20h42a10 10 0 0110 10v8" fill="none" {...ink} strokeWidth={2.5} />
        <path d="M80 46c4 6 7 10 7 14a7 7 0 01-14 0c0-4 3-8 7-14z" fill="#6FC4EE" {...ink} strokeWidth={2.5} />
        <path d="M30 104c-8-10-6-22 4-28l14-9c5-3 10 3 6 8l-5 6 22-10c6-3 10 5 4 9l6-2c6-2 9 6 3 9l-4 2c5-1 7 6 2 9l-26 12c-9 4-20 2-26-7z" fill="#FFD9B8" {...ink} />
        <path d="M54 82l14-6M60 91l18-8M66 99l14-6" {...detail} />
        <circle cx={26} cy={66} r={6} fill="#fff" {...ink} strokeWidth={2.5} />
        <circle cx={98} cy={72} r={5} fill="#fff" {...ink} strokeWidth={2.5} />
        <circle cx={38} cy={54} r={4} fill="#fff" {...ink} strokeWidth={2.5} />
      </Svg>
    ),
  },
  {
    title: 'Messer sind für Große',
    text: RULE_TEXTS[2],
    art: (
      <div className="flex items-center justify-center gap-2">
        <Svg size={140}>
          <path d="M18 92L78 26c8-8 20-6 24 2L44 96z" fill="#DCE5F2" {...ink} />
          <path d="M30 86L84 28" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          <path d="M14 96l22 8-10 10c-4 4-10 3-13-1l-3-5c-2-4-1-9 4-12z" fill="#8A5A3C" {...ink} />
        </Svg>
        <HelperBadge size={96} />
      </div>
    ),
  },
  {
    title: 'Sprudel nie schütteln',
    text: RULE_TEXTS[3],
    art: (
      <div className="relative h-44 w-44">
        <div className="absolute inset-x-8 inset-y-2"><Shaker steel size="100%" /></div>
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.span key={i} className="absolute block rounded-full border-[3px] border-ink bg-white" style={{ left: `${22 + i * 13}%`, width: 14 + (i % 2) * 6, height: 14 + (i % 2) * 6 }} animate={{ top: ['70%', '6%'], opacity: [0, 1, 0] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.3 }} />
        ))}
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true"><NoSign /></svg>
      </div>
    ),
  },
  {
    title: 'Nichts Heißes',
    text: RULE_TEXTS[4],
    art: (
      <div className="relative h-44 w-44">
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M30 52h52v26a24 24 0 01-24 24h-4a24 24 0 01-24-24z" fill="#FFE2A3" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M82 58h8a10 10 0 010 20h-8" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M42 42c-5-7 5-9 0-16M56 42c-5-7 5-9 0-16M70 42c-5-7 5-9 0-16" fill="none" stroke="#F2495C" strokeWidth={4} strokeLinecap="round" />
          <NoSign />
        </svg>
      </div>
    ),
  },
];

/** Das echte Barkeeper-Set und Mixis Bar-Regeln. */
export function MySet() {
  const settings = useStore((s) => s.settings);
  const stats = useStore((s) => s.stats);
  const track = useStore((s) => s.track);
  const [seen, setSeen] = useState<string[]>([]);
  const [tool, setTool] = useState<Tool | null>(null);
  const [rule, setRule] = useState<number | null>(null);

  const TOOLS: Tool[] = [
    {
      id: 'shaker',
      name: 'Shaker',
      short: 'Zum Schütteln',
      text: LINES.toolShaker,
      art: <Shaker steel size="100%" />,
    },
    {
      id: 'jigger',
      name: 'Messbecher',
      short: 'Zum Abmessen',
      text: LINES.toolJigger(settings.jiggerLarge, settings.jiggerSmall),
      art: <Jigger size="100%" />,
    },
    {
      id: 'strainer',
      name: 'Barsieb',
      short: 'Hält Stückchen zurück',
      text: LINES.toolStrainer,
      art: <ToolArt id="strainer" />,
    },
    {
      id: 'spoon',
      name: 'Barlöffel',
      short: 'Zum Rühren und Abmessen',
      text: LINES.toolSpoon,
      art: <ToolArt id="spoon" />,
    },
  ];

  const openTool = (t: Tool) => {
    sfx.pop();
    setTool(t);
    speak(t.text);
    const next = seen.includes(t.id) ? seen : [...seen, t.id];
    setSeen(next);
    if (next.length === TOOLS.length && !stats.toolsLearned) track({ type: 'tools' });
  };

  const openRule = (i: number) => {
    setRule(i);
    speak(LINES.rule(i, RULES[i].text));
  };
  const nextRule = () => {
    if (rule === null) return;
    if (rule >= RULES.length - 1) {
      setRule(null);
      sfx.success();
      if (!stats.rulesLearned) track({ type: 'rules' });
    } else openRule(rule + 1);
  };

  return (
    <Screen className="paper">
      <TopBar title="Mein Barkeeper-Set" />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
        <MixiSays text={LINES.setIntro} size={100} />
        <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 wide:grid-cols-4">
          {TOOLS.map((t, i) => {
            const done = seen.includes(t.id) || stats.toolsLearned;
            return (
              <motion.button key={t.id} type="button" className="tile px-2 pb-3 pt-3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.07 * i }} onClick={() => openTool(t)}>
                <span className="block h-28 w-28 sm:h-36 sm:w-36">{t.art}</span>
                <span className="mt-1 text-xl font-semibold leading-tight">{t.name}</span>
                <span className="font-body text-sm font-bold leading-tight text-ink-soft">{t.short}</span>
                {done && (
                  <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-lime text-ink shadow-[0_3px_0_#699c17]">
                    <IconCheck size={20} strokeWidth={3.2} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <button type="button" className="card mt-5 flex w-full items-center gap-3 border-0 px-4 py-3 text-left" onClick={() => { sfx.pop(); openRule(0); }}>
          <span className="block h-20 w-20 shrink-0"><Mixi size="100%" mood="wink" /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-2xl font-semibold leading-tight">Mixis fünf Bar-Regeln</span>
            <span className="block font-body text-base font-bold text-ink-soft">{stats.rulesLearned ? 'Die kennst du schon. Noch einmal ansehen?' : 'So mixen echte Profis sicher.'}</span>
          </span>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal text-white shadow-[0_4px_0_#0c827d]">
            {stats.rulesLearned ? <IconCheck size={26} strokeWidth={3.2} /> : <IconNext size={26} />}
          </span>
        </button>

        <div className="card mb-8 mt-4 flex items-center gap-4 px-4 py-3">
          <div className="flex shrink-0 items-end gap-1">
            <Jigger up="large" liquid="#FFB52E" size={64} />
            <Jigger up="small" liquid="#F2495C" size={52} />
          </div>
          <p className="m-0 min-w-0 font-body text-base font-bold leading-snug">
            Große Seite {settings.jiggerLarge} ml, kleine Seite {settings.jiggerSmall} ml. Dein Shaker fasst {CONFIG.shakerVolume} ml. Alle Rezepte rechnen mit diesen Größen. Erwachsene können sie über das Zahnrad ändern.
          </p>
        </div>
      </div>

      <Sheet open={!!tool} onClose={() => setTool(null)}>
        {tool && (
          <div className="flex flex-col items-center pb-5 text-center">
            <motion.div className="h-44 w-44" initial={{ rotate: -14, scale: 0.7 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 12 }}>
              {tool.art}
            </motion.div>
            <h2 className="m-0 text-3xl font-semibold">{tool.name}</h2>
            <p className="m-0 mt-2 font-body text-xl font-bold leading-snug">{tool.text}</p>
            <div className="mt-5 flex w-full max-w-sm items-center gap-3">
              <SpeakBtn text={tool.text} />
              <Btn className="flex-1" onClick={() => setTool(null)}>Verstanden!</Btn>
            </div>
          </div>
        )}
      </Sheet>

      <Sheet open={rule !== null} onClose={() => setRule(null)}>
        {rule !== null && (
          <div className="flex flex-col items-center pb-5 text-center">
            <div className="flex gap-2" aria-label={`Regel ${rule + 1} von ${RULES.length}`}>
              {RULES.map((_, i) => (
                <span key={i} className={`block h-3 rounded-full transition-all ${i === rule ? 'w-8 bg-teal' : i < rule ? 'w-3 bg-teal' : 'w-3 bg-cream-dark'}`} />
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={rule} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.2 }} className="flex flex-col items-center">
                <div className="mt-4 flex h-48 items-center justify-center">{RULES[rule].art}</div>
                <h2 className="m-0 mt-2 text-3xl font-semibold">{RULES[rule].title}</h2>
                <p className="m-0 mt-2 min-h-[5.5rem] font-body text-xl font-bold leading-snug">{RULES[rule].text}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-4 flex w-full max-w-sm items-center gap-3">
              <Btn round color="cream" label="Regel davor" disabled={rule === 0} onClick={() => openRule(Math.max(0, rule - 1))}>
                <IconBack size={26} />
              </Btn>
              <Btn className="flex-1" color="teal" sound="step" onClick={nextRule}>
                {rule >= RULES.length - 1 ? <><IconCheck size={26} strokeWidth={3.2} /> Alles klar!</> : <>Weiter <IconNext size={24} /></>}
              </Btn>
            </div>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
