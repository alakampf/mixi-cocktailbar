import { AnimatePresence } from 'framer-motion';
import { useEffect, useState, type CSSProperties } from 'react';
import { barTitle } from './config';
import { readProgress } from './lib/progress';
import { swap, useRoute } from './lib/router';
import { stopSpeaking } from './lib/speech';
import { useStore } from './lib/store';
import { Badges } from './screens/Badges';
import { Book, BookPage } from './screens/Book';
import { Builder } from './screens/Builder';
import { Home } from './screens/Home';
import { Intro } from './screens/Intro';
import { Magic } from './screens/Magic';
import { MenuCard } from './screens/MenuCard';
import { MySet } from './screens/MySet';
import { Parents } from './screens/Parents';
import { Prep } from './screens/Prep';
import { RecipeView } from './screens/RecipeView';
import { WorldDetail, Worlds } from './screens/Worlds';
import type { Settings } from './types';
import { BadgePopup } from './ui/BadgePopup';
import { FlyLayer } from './ui/fly';

const ACCENT: Record<Settings['accent'], [string, string, string, string]> = {
  mango: ['#FFB52E', '#E08600', '#FFE2A3', '#1D2B5F'],
  berry: ['#F2495C', '#BF2940', '#FFC2C9', '#FFFFFF'],
  teal: ['#19B5AE', '#0C827D', '#B5ECE8', '#FFFFFF'],
  lime: ['#9AD13B', '#699C17', '#DCF2B0', '#1D2B5F'],
  grape: ['#8A63D2', '#5F3FA6', '#DACDF6', '#FFFFFF'],
  sky: ['#6FC4EE', '#3690BF', '#CFEBFA', '#1D2B5F'],
};

function screenFor(name: string, param: string | undefined, onGift: () => void) {
  switch (name) {
    case 'mixen':
      return <Builder key="mixen" />;
    case 'zauber':
      return <Magic key="zauber" />;
    case 'rezept':
      return <RecipeView key="rezept" />;
    case 'los':
      return <Prep key="los" />;
    case 'welten':
      return <Worlds key="welten" />;
    case 'welt':
      return <WorldDetail key={`welt-${param}`} id={param ?? ''} />;
    case 'buch':
      return <Book key="buch" />;
    case 'blatt':
      return <BookPage key={`blatt-${param}`} id={param ?? ''} />;
    case 'karte':
      return <MenuCard key="karte" />;
    case 'orden':
      return <Badges key="orden" />;
    case 'set':
      return <MySet key="set" />;
    case 'eltern':
      return <Parents key="eltern" />;
    default:
      return <Home key="start" onGift={onGift} />;
  }
}

export default function App() {
  const route = useRoute();
  const settings = useStore((s) => s.settings);
  const initBook = useStore((s) => s.initBook);
  const [gift, setGift] = useState(false);
  const intro = !settings.introSeen || gift;

  useEffect(() => {
    void initBook();
    // Wurde die App mitten in der Zubereitung beendet, geht es dort weiter.
    const s = useStore.getState();
    if (s.settings.introSeen && s.recipe && readProgress()?.recipeId === s.recipe.id && !/^#\/?.+/.test(window.location.hash)) swap('los');
  }, [initBook]);

  useEffect(() => {
    document.title = barTitle(settings);
  }, [settings.childName, settings.barName]); // eslint-disable-line react-hooks/exhaustive-deps

  // Beim Seitenwechsel hört Mixi auf zu sprechen
  useEffect(() => stopSpeaking, [route.name, route.param]);

  const [a, d, l, ink] = ACCENT[settings.accent] ?? ACCENT.mango;
  const style = { '--accent': a, '--accent-d': d, '--accent-l': l, '--accent-ink': ink } as CSSProperties;
  const busy = intro || route.name === 'los' || route.name === 'zauber';

  return (
    <div className="app-shell paper relative h-full overflow-hidden" style={style}>
      {intro ? (
        <Intro onDone={() => setGift(false)} />
      ) : (
        <AnimatePresence mode="wait" initial={false}>
          {screenFor(route.name, route.param, () => setGift(true))}
        </AnimatePresence>
      )}
      <FlyLayer />
      <BadgePopup hold={busy} />
    </div>
  );
}
