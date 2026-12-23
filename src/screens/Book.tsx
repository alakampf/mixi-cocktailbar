import { motion } from 'framer-motion';
import { LINES } from '../data/lines';
import { useEffect, useState } from 'react';
import { Glass } from '../art/Glass';
import { IconCamera, IconCheck, IconMenu, IconPencil, IconPlay, IconPrint, IconTrash } from '../art/Icons';
import { IngredientArt } from '../art/IngredientArt';
import { Mixi } from '../art/Mixi';
import { barTitle } from '../config';
import { ING } from '../data/ingredients';
import { showItem } from '../engine/amounts';
import { shade } from '../engine/color';
import { nowForbidden } from '../engine/safety';
import { getPhoto } from '../lib/db';
import { go, swap } from '../lib/router';
import { sfx } from '../lib/sound';
import { jiggerOf, useStore } from '../lib/store';
import type { BookEntry, Recipe } from '../types';
import { Btn, MixiSays, Screen, Sheet, SpeakBtn, Stars, TopBar } from '../ui/kit';
import { BannedNote, printPage } from './RecipeView';

/** Lädt das Foto zu einem Eintrag als Bildadresse. */
export function usePhoto(entry?: BookEntry): string | undefined {
  const version = useStore((s) => s.photoVersion);
  const [url, setUrl] = useState<string>();
  const id = entry?.id;
  const has = entry?.hasPhoto;
  useEffect(() => {
    let alive = true;
    let made: string | undefined;
    if (!id || !has) {
      setUrl(undefined);
      return;
    }
    void getPhoto(id).then((blob) => {
      if (!alive || !blob) return;
      made = URL.createObjectURL(blob);
      setUrl(made);
    });
    return () => {
      alive = false;
      if (made) URL.revokeObjectURL(made);
    };
  }, [id, has, version]);
  return url;
}

export function RecipeGlass({ recipe, size = '100%' }: { recipe: Recipe; size?: number | string }) {
  return (
    <Glass
      size={size}
      kind={recipe.glass}
      color={recipe.color}
      color2={recipe.color2}
      garnish={recipe.garnish}
      fizzy={recipe.items.some((i) => ING[i.id].fizzy)}
      creamy={recipe.items.some((i) => ING[i.id].role === 'creamy')}
      ice={recipe.items.some((i) => i.id === 'eis')}
    />
  );
}

/** Bild eines Eintrags: eigenes Foto oder die gezeichnete Illustration. */
export function EntryPicture({ entry, className = '' }: { entry: BookEntry; className?: string }) {
  const url = usePhoto(entry);
  return (
    <div className={`relative overflow-hidden rounded-md ${className}`} style={{ background: shade(entry.recipe.color, 0.72) }}>
      {url ? (
        <img src={url} alt={`Foto von ${entry.customName || entry.recipe.name}`} className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-[6%]">
          <RecipeGlass recipe={entry.recipe} />
        </div>
      )}
    </div>
  );
}

const TILTS = [-3, 2, -1.5, 3, -2.5, 1.5];
const TAPES = ['#FFB52E', '#19B5AE', '#F2495C', '#9AD13B', '#8A63D2', '#6FC4EE'];

/** Das Rezeptbuch als Album. */
export function Book() {
  const book = useStore((s) => s.book);
  const loaded = useStore((s) => s.bookLoaded);
  const resetBuilder = useStore((s) => s.resetBuilder);
  const name = useStore((s) => s.settings.childName.trim());

  return (
    <Screen className="album-page">
      <TopBar
        title="Mein Rezeptbuch"
        right={
          book.length > 0 && (
            <Btn size="sm" color="teal" onClick={() => go('karte')}>
              <IconMenu size={22} /> Karte
            </Btn>
          )
        }
      />
      <div className="safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-5xl flex-1 overflow-y-auto">
        {loaded && book.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 pb-10">
            <MixiSays text={LINES.bookEmpty} mood="wink" size={120} />
            <div className="polaroid w-44 -rotate-3 opacity-80">
              <div className="flex aspect-square items-center justify-center rounded-md border-4 border-dashed border-cream-dark text-berry">
                <svg viewBox="0 0 24 24" className="h-16 w-16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.3a4.3 4.3 0 017.5 2.5C19.500 15.4 12 20 12 20z" />
                </svg>
              </div>
              <p className="font-hand m-0 mt-2 text-center text-2xl leading-none">Dein erstes Rezept</p>
            </div>
            <Btn size="lg" shine sound="pop" onClick={() => { resetBuilder(); go('mixen'); }}>
              Cocktail erfinden
            </Btn>
          </div>
        ) : (
          <>
            <p className="font-hand m-0 mb-1 mt-1 text-center text-3xl leading-none text-ink-soft">
              {name ? `${name} hat ${book.length === 1 ? 'ein Rezept' : `${book.length} Rezepte`} gesammelt` : book.length === 1 ? 'Ein Rezept gesammelt' : `${book.length} Rezepte gesammelt`}
            </p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-7 px-1 pb-8 pt-5 sm:grid-cols-3 wide:grid-cols-4">
              {book.map((e, i) => (
                <motion.button
                  key={e.id}
                  type="button"
                  className="polaroid relative border-0 text-left"
                  initial={{ opacity: 0, y: 30, rotate: 0 }}
                  animate={{ opacity: 1, y: 0, rotate: TILTS[i % TILTS.length] }}
                  whileTap={{ scale: 0.95, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20, delay: Math.min(i, 8) * 0.05 }}
                  onClick={() => { sfx.tap(); go('blatt', e.id); }}
                >
                  <span className="tape" style={{ background: TAPES[i % TAPES.length] }} />
                  <EntryPicture entry={e} className="aspect-square w-full" />
                  {e.made && (
                    <span className="absolute right-3 top-3 flex h-9 w-9 rotate-12 items-center justify-center rounded-full bg-lime text-ink shadow-[0_3px_0_#699c17]" title="Schon gemixt">
                      <IconCheck size={22} strokeWidth={3.2} />
                    </span>
                  )}
                  <span className="font-hand mt-2 line-clamp-2 text-center text-[1.55rem] leading-[0.95] text-ink">{e.customName || e.recipe.name}</span>
                  <span className="mt-1 flex justify-center">
                    <Stars value={e.rating} size={18} />
                  </span>
                </motion.button>
              ))}
            </div>
          </>
        )}
      </div>
    </Screen>
  );
}

/** Eine Seite im Rezeptbuch. */
export function BookPage({ id }: { id: string }) {
  const entry = useStore((s) => s.book.find((e) => e.id === id));
  const loaded = useStore((s) => s.bookLoaded);
  const settings = useStore((s) => s.settings);
  const updateEntry = useStore((s) => s.updateEntry);
  const removeEntry = useStore((s) => s.removeEntry);
  const setPhoto = useStore((s) => s.setPhoto);
  const setRecipe = useStore((s) => s.setRecipe);
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState('');
  const [note, setNote] = useState(entry?.note ?? '');
  const [ask, setAsk] = useState(false);

  useEffect(() => {
    if (loaded && !entry) swap('buch');
  }, [loaded, entry]);
  useEffect(() => {
    if (entry) setNote(entry.note);
  }, [entry?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!entry) return <Screen className="album-page"><TopBar title="Mein Rezeptbuch" /></Screen>;

  const r = entry.recipe;
  const title = entry.customName || r.name;
  const banned = nowForbidden(r, settings);
  const jigger = jiggerOf(settings);
  const shown = r.items.map((i) => ({ id: i.id, ...showItem(i, 1, jigger) }));
  const saveName = () => {
    const n = name.trim().slice(0, 40);
    void updateEntry(entry.id, { customName: n && n !== r.name ? n : undefined });
    setEditName(false);
  };

  return (
    <Screen className="album-page print-root">
      <TopBar
        title="Mein Rezeptbuch"
        right={
          <>
            <SpeakBtn size="sm" text={`${title}. ${r.story} ${entry.note}`} />
            <Btn round size="sm" color="cream" label="Rezeptkarte drucken" onClick={printPage}>
              <IconPrint size={24} />
            </Btn>
          </>
        }
      />
      <div className="print-scroll safe-x safe-bottom no-scrollbar mx-auto min-h-0 w-full max-w-4xl flex-1 overflow-y-auto">
        <div className="wide:flex wide:items-start wide:gap-8">
          {/* Foto */}
          <div className="mx-auto mt-4 w-[min(78%,20rem)] shrink-0 wide:mx-0 wide:w-[42%]">
            <motion.div className="polaroid relative" initial={{ rotate: -6, scale: 0.9, opacity: 0 }} animate={{ rotate: -2, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
              <span className="tape" style={{ background: '#FFB52E' }} />
              <EntryPicture entry={entry} className="aspect-square w-full" />
              <p className="font-hand m-0 mt-2 text-center text-3xl leading-none">{title}</p>
              <label className="btn btn-round btn-berry no-print absolute -bottom-4 -right-4 cursor-pointer" title="Foto aufnehmen oder auswählen">
                <IconCamera size={28} />
                <span className="sr-only">Foto aufnehmen oder auswählen</span>
                <input
                  id="blatt-foto"
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      sfx.success();
                      void setPhoto(entry.id, f);
                    }
                    e.target.value = '';
                  }}
                />
              </label>
            </motion.div>
          </div>

          <div className="mt-7 min-w-0 flex-1 wide:mt-4">
            {/* Name */}
            {editName ? (
              <form className="no-print flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); saveName(); }}>
                <label htmlFor="blatt-name" className="sr-only">Name des Cocktails</label>
                <input id="blatt-name" autoFocus value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className="min-w-0 flex-1 rounded-2xl border-4 border-ink bg-white px-4 py-2 text-2xl font-semibold text-ink outline-none" />
                <Btn round color="lime" label="Name speichern" sound="success" onClick={saveName}>
                  <IconCheck size={28} strokeWidth={3.2} />
                </Btn>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <h2 className="m-0 min-w-0 flex-1 text-3xl font-semibold leading-tight sm:text-4xl">{title}</h2>
                <Btn round size="sm" color="cream" label="Eigenen Namen geben" className="no-print" onClick={() => { setName(title); setEditName(true); }}>
                  <IconPencil size={22} />
                </Btn>
              </div>
            )}
            <p className="m-0 mt-1 font-body text-lg font-bold leading-snug text-ink-soft">{r.story}</p>

            {banned.length > 0 && <div className="mt-3"><BannedNote names={banned} /></div>}

            {/* Bewertung */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-lg font-semibold">Wie lecker?</span>
              <Stars value={entry.rating} size={40} onChange={(v) => void updateEntry(entry.id, { rating: v })} />
            </div>

            {/* Zutaten */}
            <div className="card mt-4 px-4 py-3">
              <h3 className="m-0 text-xl font-semibold">Für ein Glas</h3>
              <ul className="m-0 mt-1 grid list-none grid-cols-1 gap-x-4 p-0 sm:grid-cols-2">
                {shown.map((s) => (
                  <li key={s.id} className="flex items-center gap-2 py-0.5">
                    <span className="block h-10 w-10 shrink-0"><IngredientArt id={s.id} /></span>
                    <span className="min-w-0 font-body text-base font-bold leading-tight">
                      {s.text}
                      {s.partsText && <span className="block text-sm font-semibold text-ink-soft">{s.partsText}</span>}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="m-0 mt-2 font-body text-sm font-bold text-ink-soft">{r.deco}</p>
            </div>

            {/* Notiz */}
            <label htmlFor="blatt-notiz" className="mt-4 block text-xl font-semibold">Meine Notiz</label>
            <textarea
              id="blatt-notiz"
              value={note}
              rows={3}
              maxLength={300}
              placeholder="Zum Beispiel: Schmeckt Oma besonders gut!"
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => note !== entry.note && void updateEntry(entry.id, { note })}
              className="font-hand mt-1 w-full resize-none rounded-2xl border-0 bg-[#fffdf8] px-4 py-2 text-2xl leading-tight text-ink shadow-[0_3px_0_#e7d5ad] outline-none focus:ring-4 focus:ring-ink"
            />

            {/* Schalter */}
            <div className="no-print mt-3 flex flex-wrap gap-2">
              <button type="button" aria-pressed={entry.made} className={`chip !py-2 text-base ${entry.made ? 'is-on' : ''}`} onClick={() => { sfx.pop(); void updateEntry(entry.id, { made: !entry.made }); }}>
                <IconCheck size={20} strokeWidth={3} /> Schon gemixt
              </button>
              <button type="button" aria-pressed={entry.onMenu} className={`chip !py-2 text-base ${entry.onMenu ? 'is-on' : ''}`} onClick={() => { sfx.pop(); void updateEntry(entry.id, { onMenu: !entry.onMenu }); }}>
                <IconMenu size={20} /> Auf der Cocktailkarte
              </button>
            </div>

            <div className="no-print mt-5 flex items-center gap-3 pb-6">
              <Btn round color="cream" label="Rezept löschen" onClick={() => setAsk(true)}>
                <IconTrash size={26} />
              </Btn>
              <Btn size="lg" className="flex-1" sound="pop" onClick={() => { setRecipe(r); go('rezept'); }}>
                <IconPlay size={26} /> Rezept öffnen
              </Btn>
            </div>
            <p className="print-only font-hand m-0 mt-4 text-center text-2xl">{barTitle(settings)}</p>
          </div>
        </div>
      </div>

      <Sheet open={ask} onClose={() => setAsk(false)}>
        <div className="flex flex-col items-center pb-4 text-center">
          <div className="h-24 w-24"><Mixi size="100%" mood="think" /></div>
          <p className="m-0 mt-2 text-2xl font-semibold">Dieses Rezept wirklich löschen?</p>
          <div className="mt-4 flex w-full gap-3">
            <Btn color="cream" className="flex-1" onClick={() => setAsk(false)}>Behalten</Btn>
            <Btn color="berry" className="flex-1" sound="remove" onClick={() => { setAsk(false); void removeEntry(entry.id).then(() => swap('buch')); }}>
              <IconTrash size={24} /> Löschen
            </Btn>
          </div>
        </div>
      </Sheet>
    </Screen>
  );
}
