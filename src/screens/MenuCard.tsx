import { motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useState } from 'react';
import { IconCheck, IconPencil, IconPrint } from '../art/Icons';
import { Mixi } from '../art/Mixi';
import { barTitle } from '../config';
import { ING } from '../data/ingredients';
import { go } from '../lib/router';
import { sfx } from '../lib/sound';
import { useStore } from '../lib/store';
import { Btn, MixiSays, Screen, SpeakBtn, TopBar } from '../ui/kit';
import { RecipeGlass } from './Book';
import { printPage } from './RecipeView';

const names = (ids: string[]) => {
  const list = ids.filter((id) => id !== 'eis' && id !== 'wasser').map((id) => ING[id].name);
  return list.length > 1 ? `${list.slice(0, -1).join(', ')} und ${list[list.length - 1]}` : list.join('');
};

/** Cocktailkarte für Gäste, zum Zeigen und Ausdrucken. */
export function MenuCard() {
  const book = useStore((s) => s.book);
  const settings = useStore((s) => s.settings);
  const updateEntry = useStore((s) => s.updateEntry);
  const track = useStore((s) => s.track);
  const [edit, setEdit] = useState(false);
  const onMenu = book.filter((e) => e.onMenu);
  const title = barTitle(settings);
  const speakAll = `Willkommen in ${title}. Heute gibt es: ${onMenu.map((e) => `${e.customName || e.recipe.name} mit ${names(e.recipe.items.map((i) => i.id))}`).join('. ')}.`;

  const finish = () => {
    setEdit(false);
    if (onMenu.length > 0) track({ type: 'menu' });
  };

  return (
    <Screen className="paper print-root">
      <TopBar
        title="Cocktailkarte"
        right={
          book.length > 0 && (
            <>
              {!edit && onMenu.length > 0 && <SpeakBtn size="sm" text={speakAll} />}
              {!edit && (
                <Btn round size="sm" color="cream" label="Cocktailkarte drucken" onClick={() => { if (onMenu.length > 0) track({ type: 'menu' }); printPage(); }}>
                  <IconPrint size={24} />
                </Btn>
              )}
              <Btn round size="sm" color={edit ? 'lime' : 'cream'} label={edit ? 'Fertig' : 'Cocktails auswählen'} sound={edit ? 'success' : 'tap'} onClick={() => (edit ? finish() : setEdit(true))}>
                {edit ? <IconCheck size={24} strokeWidth={3.2} /> : <IconPencil size={22} />}
              </Btn>
            </>
          )
        }
      />
      <div className="print-scroll safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-3xl flex-1 overflow-y-auto">
        {book.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 pb-10">
            <MixiSays text={LINES.menuEmpty} mood="think" size={120} />
            <Btn size="lg" onClick={() => go('welten')}>Cocktails entdecken</Btn>
          </div>
        ) : edit ? (
          <div className="pb-8">
            <MixiSays text={LINES.menuPick} size={96} />
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {book.map((e) => (
                <button key={e.id} type="button" aria-pressed={e.onMenu} className={`tile px-2 pb-3 pt-2 ${e.onMenu ? 'is-on' : ''}`} onClick={() => { sfx[e.onMenu ? 'remove' : 'plop'](); void updateEntry(e.id, { onMenu: !e.onMenu }); }}>
                  <span className="block h-24 w-20"><RecipeGlass recipe={e.recipe} /></span>
                  <span className="mt-1 line-clamp-2 text-center text-base font-semibold leading-tight">{e.customName || e.recipe.name}</span>
                  {e.onMenu && (
                    <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-lime text-ink shadow-[0_3px_0_#699c17]">
                      <IconCheck size={20} strokeWidth={3.2} />
                    </span>
                  )}
                </button>
              ))}
            </div>
            <Btn size="lg" color="lime" className="mt-5 w-full" sound="success" onClick={finish}>
              <IconCheck size={28} strokeWidth={3.2} /> Fertig
            </Btn>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 20, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} className="relative mx-auto mb-8 mt-2 rounded-[1.6rem] border-[5px] border-ink bg-[#fffdf8] px-5 pb-6 pt-5 shadow-[0_10px_0_#e7d5ad] sm:px-9">
            <div className="pointer-events-none absolute inset-2 rounded-[1.1rem] border-2 border-dashed border-mango" />
            <div className="relative flex items-center justify-center gap-3">
              <span className="block h-16 w-16 shrink-0 sm:h-20 sm:w-20"><Mixi size="100%" bare mood="wink" /></span>
              <div className="min-w-0 text-center">
                <p className="font-hand m-0 text-3xl leading-none text-berry sm:text-4xl">{title}</p>
                <h2 className="m-0 text-4xl font-semibold leading-none sm:text-5xl">Cocktailkarte</h2>
              </div>
            </div>
            <p className="m-0 mt-2 text-center font-body text-base font-bold text-ink-soft">Alle Cocktails sind ohne Alkohol und frisch gemixt.</p>
            {onMenu.length === 0 ? (
              <div className="no-print relative mt-6 flex flex-col items-center gap-3 pb-4 text-center">
                <p className="m-0 text-xl font-semibold">Noch kein Cocktail ausgewählt.</p>
                <Btn onClick={() => setEdit(true)}><IconPencil size={22} /> Cocktails auswählen</Btn>
              </div>
            ) : (
              <ul className="relative m-0 mt-4 list-none p-0">
                {onMenu.map((e, i) => (
                  <motion.li key={e.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 * i }} className="flex items-center gap-3 border-0 border-t-2 border-dashed border-cream-dark py-2.5 first:border-t-0" style={{ breakInside: 'avoid' }}>
                    <span className="block h-20 w-16 shrink-0"><RecipeGlass recipe={e.recipe} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-2xl font-semibold leading-tight">{e.customName || e.recipe.name}</span>
                      <span className="block font-body text-base font-bold leading-snug text-ink-soft">mit {names(e.recipe.items.map((x) => x.id))}</span>
                    </span>
                  </motion.li>
                ))}
              </ul>
            )}
            <p className="font-hand relative m-0 mt-3 text-center text-3xl leading-none text-teal-dark">
              {settings.childName.trim() ? `Es mixt für euch: ${settings.childName.trim()}` : 'Frisch für euch gemixt'}
            </p>
          </motion.div>
        )}
      </div>
    </Screen>
  );
}
