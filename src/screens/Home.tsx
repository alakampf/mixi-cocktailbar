import { motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { Svg } from '../art/base';
import { HOME_ART } from '../art/home';
import { IconGear, IconGift, IconMedal } from '../art/Icons';
import { Mixi } from '../art/Mixi';
import { Shaker } from '../art/Shaker';
import { barTitle } from '../config';
import { BADGES } from '../data/badges';
import { surprise } from '../engine/generator';
import { go } from '../lib/router';
import { sfx, unlockSound } from '../lib/sound';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import { MixiSays, Screen, SoundToggle } from '../ui/kit';

const TILES = [
  { id: 'eigen', label: 'Mein eigener Cocktail', bg: '#FFB52E', lip: '#E08600' },
  { id: 'abenteuer', label: 'Abenteuer-Cocktails', bg: '#19B5AE', lip: '#0C827D' },
  { id: 'ueberraschung', label: 'Überrasch mich!', bg: '#F2495C', lip: '#BF2940' },
  { id: 'buch', label: 'Mein Rezeptbuch', bg: '#9AD13B', lip: '#699C17' },
] as const;

export function Home({ onGift }: { onGift: () => void }) {
  const settings = useStore((s) => s.settings);
  const stats = useStore((s) => s.stats);
  const recipe = useStore((s) => s.recipe);
  const resetBuilder = useStore((s) => s.resetBuilder);
  const setRecipe = useStore((s) => s.setRecipe);
  const bookCount = useStore((s) => s.book.length);
  const name = settings.childName.trim();
  const greeting = LINES.greeting(name);
  const greetingAlt = LINES.greeting('');

  const open = (id: (typeof TILES)[number]['id']) => {
    unlockSound();
    sfx.pop();
    if (id === 'eigen') {
      resetBuilder();
      go('mixen');
    } else if (id === 'abenteuer') go('welten');
    else if (id === 'buch') go('buch');
    else {
      setRecipe(surprise(settings, recipe?.baseId));
      go('zauber');
    }
  };

  const nav = (
    <nav className="mt-4 flex shrink-0 flex-wrap justify-center gap-2 pb-1 sm:gap-4" aria-label="Mehr">
      <button type="button" className="chip whitespace-nowrap !px-3 !py-2.5 text-[0.95rem] sm:!px-4 sm:text-lg" onClick={() => { sfx.tap(); go('orden'); }}>
        <span className="text-mango-dark"><IconMedal size={24} /></span>
        Orden
        <span className="hidden rounded-full bg-mango-light px-2 text-sm sm:inline">{stats.badges.length}/{BADGES.length}</span>
      </button>
      <button type="button" className="chip whitespace-nowrap !px-3 !py-2.5 text-[0.95rem] sm:!px-4 sm:text-lg" onClick={() => { sfx.tap(); go('set'); }}>
        <span className="-my-2 block h-9 w-7"><Shaker steel size="100%" /></span>
        Mein Set
      </button>
      <button type="button" className="chip whitespace-nowrap !px-3 !py-2.5 text-[0.95rem] sm:!px-4 sm:text-lg" onClick={() => { sfx.tap(); onGift(); }}>
        <span className="text-berry"><IconGift size={24} /></span>
        Geschenk
      </button>
    </nav>
  );

  return (
    <Screen className="paper">
      <header className="safe-top safe-x flex shrink-0 items-center justify-between gap-3">
        <div className="min-w-0 truncate rounded-full bg-cream-light px-4 py-1.5 text-base font-semibold shadow-[0_3px_0_#e9d3a2] sm:text-lg">{barTitle(settings)}</div>
        <div className="flex shrink-0 gap-2">
          <SoundToggle />
          <button type="button" aria-label="Für Erwachsene" title="Für Erwachsene" className="flex h-[46px] w-[46px] items-center justify-center rounded-full border-0 bg-transparent text-ink-faint" onClick={() => go('eltern')}>
            <IconGear size={26} />
          </button>
        </div>
      </header>

      <div className="safe-x safe-bottom no-scrollbar mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col overflow-y-auto wide:max-w-[1400px] wide:flex-row wide:items-center wide:justify-center wide:gap-10 wide:overflow-hidden">
        <MixiSays text={greeting} alt={greetingAlt} size={118} waving className="mt-1 shrink-0 wide:hidden" />

        {/* Querformat: Mixi groß auf der linken Seite */}
        <div className="hidden min-w-0 flex-1 flex-col items-center wide:flex">
          <div className="bubble px-6 py-4 text-center">
            <p className="m-0 text-[1.7rem] font-semibold leading-snug">{greeting}</p>
          </div>
          <button type="button" className="mt-4 border-0 bg-transparent p-0" aria-label="Mixi liest vor" onClick={() => { unlockSound(); speak(greeting, { force: true, alt: greetingAlt }); }}>
            <Mixi size={230} waving />
          </button>
          <div className="mt-6">{nav}</div>
        </div>

        <div className="mt-3 grid flex-1 grid-cols-2 content-center gap-3.5 sm:gap-5 wide:mt-0 wide:w-[calc((100vh-250px)*1.333+24px)] wide:max-w-[64%] wide:flex-none wide:gap-6">
          {TILES.map((t, i) => (
            <motion.button
              key={t.id}
              type="button"
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.08 * i, type: 'spring', stiffness: 260, damping: 20 }}
              whileTap={{ scale: 0.95, y: 4 }}
              onClick={() => open(t.id)}
              className="relative flex flex-col overflow-hidden rounded-[2rem] border-0 p-0 text-left"
              style={{ background: t.bg, boxShadow: `0 8px 0 ${t.lip}, 0 22px 26px -16px rgba(29,43,95,0.55), inset 0 3px 0 rgba(255,255,255,0.35)` }}
            >
              <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/15" />
              <div className="relative w-full px-2 pt-2">
                <Svg box="0 0 240 180">{HOME_ART[t.id]()}</Svg>
              </div>
              <div className="relative mx-2.5 mb-2.5 mt-auto rounded-[1.3rem] bg-cream-light px-3 py-2 text-center text-[1.02rem] font-semibold leading-tight text-ink xs:text-[1.15rem] sm:text-xl wide:py-3 wide:text-2xl">
                {t.label}
                {t.id === 'buch' && bookCount > 0 && (
                  <span className="absolute -right-1.5 -top-3 flex h-8 min-w-8 items-center justify-center rounded-full bg-berry px-2 text-base text-white shadow-[0_3px_0_#bf2940]">{bookCount}</span>
                )}
              </div>
            </motion.button>
          ))}
        </div>
        <div className="wide:hidden">{nav}</div>
      </div>
    </Screen>
  );
}
