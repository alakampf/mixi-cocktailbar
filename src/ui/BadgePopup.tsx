import { AnimatePresence, motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useEffect } from 'react';
import { BADGE_ART } from '../art/badges';
import { Svg } from '../art/base';
import { BADGE } from '../data/badges';
import { sfx } from '../lib/sound';
import { speak } from '../lib/speech';
import { useStore } from '../lib/store';
import { Btn, Sparkles } from './kit';

/** Feiert frisch verdiente Orden. `hold` verschiebt die Feier (z. B. während der Zubereitung). */
export function BadgePopup({ hold }: { hold?: boolean }) {
  const id = useStore((s) => s.newBadges[0]);
  const pop = useStore((s) => s.popBadge);
  const badge = id ? BADGE[id] : undefined;
  const show = !!badge && !hold;
  useEffect(() => {
    if (!show || !badge) return;
    sfx.fanfare();
    const t = window.setTimeout(() => speak(LINES.badgeNew(badge.name)), 500);
    return () => window.clearTimeout(t);
  }, [show, badge]);
  const Art = id ? BADGE_ART[id] : undefined;
  return (
    <AnimatePresence>
      {show && badge && (
        <motion.div className="no-print fixed inset-0 z-[60] flex items-center justify-center p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/60" />
          <motion.div
            initial={{ scale: 0.5, rotate: -8, y: 40 }}
            animate={{ scale: 1, rotate: 0, y: 0 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
            className="relative w-full max-w-sm rounded-[2.4rem] bg-cream px-6 pb-7 pt-6 text-center"
          >
            <p className="m-0 text-lg font-semibold text-berry">Neuer Orden!</p>
            <div className="relative mx-auto my-2 h-44 w-44">
              <Sparkles count={10} />
              <motion.div animate={{ rotate: [0, -6, 6, 0], y: [0, -6, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} className="h-full w-full">
                {Art && <Svg>{Art()}</Svg>}
              </motion.div>
            </div>
            <h2 className="m-0 text-3xl font-semibold leading-tight">{badge.name}</h2>
            <p className="mb-5 mt-2 font-body text-lg font-semibold text-ink-soft">{badge.how}</p>
            <Btn size="lg" color="mango" sound="pop" onClick={pop}>
              Juhu!
            </Btn>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
