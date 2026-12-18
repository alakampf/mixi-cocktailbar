import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { Glass } from '../art/Glass';
import { Mixi } from '../art/Mixi';
import { Shaker, type ShakerBit } from '../art/Shaker';
import { ING } from '../data/ingredients';
import { WORLD } from '../data/worlds';
import { swap } from '../lib/router';
import { sfx, startShakeMusic, stopShakeMusic } from '../lib/sound';
import { useStore } from '../lib/store';
import { Screen, Sparkles } from '../ui/kit';

// Der Zauber-Moment: Der Shaker wird geschüttelt, öffnet sich und zeigt den fertigen Cocktail.

export function Magic() {
  const recipe = useStore((s) => s.recipe);
  const [phase, setPhase] = useState<'shake' | 'open' | 'show'>('shake');

  useEffect(() => {
    if (!recipe) {
      swap('start');
      return;
    }
    startShakeMusic(2.6);
    const t1 = window.setTimeout(() => {
      stopShakeMusic();
      sfx.open();
      setPhase('open');
    }, 2600);
    const t2 = window.setTimeout(() => {
      sfx.sparkle();
      setPhase('show');
    }, 3300);
    const t3 = window.setTimeout(() => swap('rezept'), 5200);
    return () => {
      stopShakeMusic();
      [t1, t2, t3].forEach((t) => window.clearTimeout(t));
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!recipe) return <Screen className="paper">{null}</Screen>;
  const world = recipe.world ? WORLD[recipe.world] : undefined;
  const bits: ShakerBit[] = recipe.items.flatMap((i): ShakerBit[] => {
    const ing = ING[i.id];
    if (ing.role === 'ice') return [{ color: ing.color, kind: 'ice' }, { color: ing.color, kind: 'ice' }];
    if (ing.prep === 'leaf') return [{ color: ing.color, kind: 'leaf' }];
    if (ing.cat === 'obst') return [{ color: ing.color, kind: 'fruit' }];
    return [];
  });
  const dark = world?.dark;

  return (
    <Screen className="paper items-center justify-center" style={world ? { backgroundColor: world.bg } : undefined}>
      <button type="button" className="absolute inset-0 z-10 border-0 bg-transparent" aria-label="Weiter" onClick={() => phase === 'show' && swap('rezept')} />
      <div className="relative flex h-[min(60vh,440px)] w-[min(60vh,440px)] max-w-[92vw] items-center justify-center">
        <Sparkles count={phase === 'shake' ? 8 : 16} />
        {phase !== 'show' ? (
          <motion.div className="h-full w-[62%]" animate={phase === 'open' ? { scale: [1, 1.15, 1.05] } : {}} transition={{ duration: 0.5 }}>
            <Shaker size="100%" fill={0.72} color={recipe.color} bits={bits} shaking={phase === 'shake'} open={phase === 'open'} />
          </motion.div>
        ) : (
          <motion.div className="h-full w-[62%]" initial={{ scale: 0.2, y: 80, rotate: -20, opacity: 0 }} animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 12 }}>
            <Glass size="100%" kind={recipe.glass} color={recipe.color} color2={recipe.color2} garnish={recipe.garnish} fizzy={recipe.items.some((i) => ING[i.id].fizzy)} creamy={recipe.items.some((i) => ING[i.id].role === 'creamy')} ice={recipe.items.some((i) => i.id === 'eis')} />
          </motion.div>
        )}
        <div className="absolute -left-2 bottom-0 w-[30%]">
          <Mixi size="100%" mood={phase === 'show' ? 'cheer' : 'wow'} shaking={phase === 'shake'} />
        </div>
      </div>
      <motion.h1 key={phase} initial={{ opacity: 0, y: 16, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`relative z-0 m-0 mt-4 px-6 text-center text-4xl font-semibold leading-tight sm:text-5xl ${dark ? 'text-white' : 'text-ink'}`}>
        {phase === 'show' ? recipe.name : phase === 'open' ? 'Plopp!' : 'Schüttel, schüttel …'}
      </motion.h1>
    </Screen>
  );
}
