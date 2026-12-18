import { motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useState } from 'react';
import { BADGE_ART } from '../art/badges';
import { Svg } from '../art/base';
import { IconLock } from '../art/Icons';
import { BADGES, type Badge } from '../data/badges';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import { Btn, MixiSays, Screen, Sheet, Sparkles, TopBar } from '../ui/kit';

/** Die Ordenssammlung. */
export function Badges() {
  const stats = useStore((s) => s.stats);
  const name = useStore((s) => s.settings.childName.trim());
  const [open, setOpen] = useState<Badge | null>(null);
  const have = stats.badges.length;
  const text =
    have === 0 ? LINES.badgesNone : have >= BADGES.length ? LINES.badgesAll(name) : LINES.badgesSome(have);

  const show = (b: Badge) => {
    sfx.pop();
    setOpen(b);
    speak(LINES.badgeInfo(b.name, b.how));
  };
  const openOn = open ? stats.badges.includes(open.id) : false;
  const [got, goal] = open ? open.progress(stats) : [0, 1];

  return (
    <Screen className="paper">
      <TopBar title="Meine Orden" />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
        <MixiSays text={text} alt={have >= BADGES.length ? LINES.badgesAll('') : undefined} mood={have ? 'cheer' : 'happy'} size={100} />
        <div className="mt-3 grid grid-cols-3 gap-x-2 gap-y-4 pb-8 sm:grid-cols-4 wide:grid-cols-5">
          {BADGES.map((b, i) => {
            const on = stats.badges.includes(b.id);
            const [p, g] = b.progress(stats);
            return (
              <motion.button
                key={b.id}
                type="button"
                className="relative flex flex-col items-center border-0 bg-transparent p-0"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.04 * i, type: 'spring', stiffness: 260, damping: 16 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => show(b)}
              >
                <span className="relative block aspect-square w-[82%]">
                  <span className="block h-full w-full" style={on ? undefined : { filter: 'grayscale(1)', opacity: 0.38 }}>
                    <Svg>{BADGE_ART[b.id]?.()}</Svg>
                  </span>
                  {!on && (
                    <span className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-cream-light text-ink-soft shadow-[0_3px_0_#e9d3a2]">
                      <IconLock size={20} />
                    </span>
                  )}
                </span>
                <span className={`mt-1 text-center text-[0.95rem] font-semibold leading-tight sm:text-lg ${on ? '' : 'text-ink-soft'}`}>{b.name}</span>
                {!on && g > 1 && (
                  <span className="mt-1 block h-2.5 w-3/4 overflow-hidden rounded-full bg-cream-dark" aria-label={`${p} von ${g}`}>
                    <span className="block h-full rounded-full bg-teal" style={{ width: `${(p / g) * 100}%` }} />
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <Sheet open={!!open} onClose={() => setOpen(null)}>
        {open && (
          <div className="flex flex-col items-center pb-5 text-center">
            <div className="relative h-44 w-44">
              {openOn && <Sparkles count={9} />}
              <div className="h-full w-full" style={openOn ? undefined : { filter: 'grayscale(1)', opacity: 0.45 }}>
                <Svg>{BADGE_ART[open.id]?.()}</Svg>
              </div>
            </div>
            <h2 className="m-0 mt-1 text-3xl font-semibold">{open.name}</h2>
            <p className="m-0 mt-1 font-body text-xl font-bold text-ink-soft">{openOn ? 'Geschafft! Dieser Orden gehört dir.' : open.how}</p>
            {!openOn && (
              <div className="mt-3 flex w-full max-w-xs items-center gap-3">
                <span className="block h-4 flex-1 overflow-hidden rounded-full bg-cream-dark">
                  <motion.span className="block h-full rounded-full bg-teal" initial={{ width: 0 }} animate={{ width: `${(got / goal) * 100}%` }} />
                </span>
                <span className="text-xl font-semibold">{got}/{goal}</span>
              </div>
            )}
            {openOn && <p className="m-0 mt-1 font-body text-base font-bold text-ink-soft">{open.how}</p>}
            <Btn className="mt-5 w-full max-w-xs" onClick={() => setOpen(null)}>Weiter</Btn>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
