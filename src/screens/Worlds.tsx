import { motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useMemo } from 'react';
import { Svg } from '../art/base';
import { Glass } from '../art/Glass';
import { IconCheck, IconHeart, IconPencil } from '../art/Icons';
import { WORLD_ART } from '../art/worlds';
import { ING } from '../data/ingredients';
import { recipesOfWorld } from '../data/recipes';
import { WORLD, WORLDS } from '../data/worlds';
import { fromBase, inPantry } from '../engine/generator';
import { go, swap } from '../lib/router';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import type { Recipe, WorldId } from '../types';
import { Btn, MixiSays, Screen, TopBar } from '../ui/kit';

/** Übersicht der neun Abenteuerwelten. */
export function Worlds() {
  const favorites = useStore((s) => s.settings.favoriteWorlds);
  const visited = useStore((s) => s.stats.worlds);
  const worlds = useMemo(() => [...WORLDS].sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id))), [favorites]);
  return (
    <Screen className="paper">
      <TopBar title="Abenteuer-Cocktails" />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
        <MixiSays text={LINES.worlds} size={92} />
        <div className="mt-2 grid grid-cols-2 gap-3.5 pb-4 sm:grid-cols-3 sm:gap-5">
          {worlds.map((w, i) => (
            <motion.button
              key={w.id}
              type="button"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
              whileTap={{ scale: 0.95, y: 4 }}
              onClick={() => { sfx.pop(); go('welt', w.id); }}
              className="relative overflow-hidden rounded-[1.8rem] border-0 p-0 text-left"
              style={{ background: w.bg, boxShadow: `0 7px 0 ${w.bg2}, 0 20px 24px -16px rgba(29,43,95,0.6)` }}
            >
              <div className="aspect-[400/250] w-full overflow-hidden">
                <Svg box="0 0 400 260" preserveAspectRatio="xMidYMid slice">{WORLD_ART[w.id]()}</Svg>
              </div>
              <div className="flex items-center gap-1.5 bg-cream-light px-3 py-2">
                <span className="min-w-0 flex-1 text-[1rem] font-semibold leading-tight text-ink xs:text-[1.1rem] sm:text-xl">{w.name}</span>
                {visited.includes(w.id) && <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal text-white"><IconCheck size={15} strokeWidth={3.4} /></span>}
              </div>
              {favorites.includes(w.id) && (
                <span className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-berry shadow-[0_3px_0_rgba(29,43,95,0.25)]"><IconHeart size={22} filled /></span>
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </Screen>
  );
}

/** Eine Welt mit ihren Cocktails. */
export function WorldDetail({ id }: { id: string }) {
  const settings = useStore((s) => s.settings);
  const setRecipe = useStore((s) => s.setRecipe);
  const resetBuilder = useStore((s) => s.resetBuilder);
  const world = WORLD[id as WorldId];
  const recipes = useMemo(
    () => (world ? (recipesOfWorld(world.id).map((b) => fromBase(b, settings)).filter(Boolean) as Recipe[]) : []),
    [world, settings],
  );
  if (!world) {
    swap('welten');
    return null;
  }
  const light = world.dark ? 'text-white' : 'text-ink';
  return (
    <Screen style={{ backgroundColor: world.bg }}>
      <TopBar title={world.name} tone={world.dark ? 'dark' : 'light'} />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
        <div className="wide:flex wide:items-start wide:gap-6">
          <div className="wide:sticky wide:top-0 wide:w-[44%]">
            <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="overflow-hidden rounded-[2rem]" style={{ boxShadow: `0 8px 0 ${world.bg2}, 0 24px 30px -18px rgba(29,43,95,0.6)` }}>
              <div className="aspect-[400/230] w-full">
                <Svg box="0 0 400 260" preserveAspectRatio="xMidYMid slice">{WORLD_ART[world.id]()}</Svg>
              </div>
            </motion.div>
            <MixiSays text={world.mixi} size={88} className="mt-3" />
            <Btn
              color="cream"
              className="mt-2 w-full"
              onClick={() => {
                resetBuilder(world.id);
                go('mixen');
              }}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-grape text-white"><IconPencil size={20} /></span>
              Mit meinen Zutaten
            </Btn>
          </div>

          <div className="mt-5 min-w-0 flex-1 pb-4 wide:mt-0">
            <h2 className={`m-0 mb-2 text-xl font-semibold ${light}`}>Fertige Cocktails</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 wide:grid-cols-1 lg:grid-cols-2">
              {recipes.map((r, i) => {
                const have = settings.pantry.length > 0 && inPantry(r.items.map((x) => x.id), settings.pantry);
                return (
                  <motion.button
                    key={r.baseId}
                    type="button"
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    whileTap={{ scale: 0.97, y: 3 }}
                    className="card relative flex items-center gap-2 border-0 py-2 pl-1 pr-3 text-left"
                    onClick={() => {
                      sfx.pop();
                      setRecipe(r);
                      go('zauber');
                    }}
                  >
                    <span className="block h-24 w-[4.6rem] shrink-0">
                      <Glass size="100%" kind={r.glass} color={r.color} color2={r.color2} garnish={r.garnish} fizzy={r.items.some((x) => ING[x.id].fizzy)} creamy={r.items.some((x) => ING[x.id].role === 'creamy')} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[1.2rem] font-semibold leading-tight text-ink">{r.name}</span>
                      <span className="mt-0.5 block truncate font-body text-sm font-bold text-ink-soft">
                        {r.items.filter((x) => x.id !== 'eis' && x.id !== 'wasser').slice(0, 3).map((x) => ING[x.id].name).join(', ')}
                      </span>
                      {have && <span className="mt-1 inline-block rounded-full bg-lime-light px-2 py-0.5 text-xs font-semibold text-lime-dark">Alles da!</span>}
                    </span>
                  </motion.button>
                );
              })}
            </div>
            {!recipes.length && <p className={`font-body text-lg font-bold ${light}`}>Für eure Einstellungen gibt es hier gerade keinen fertigen Cocktail. Erfinde einfach deinen eigenen!</p>}
          </div>
        </div>
      </div>
    </Screen>
  );
}
