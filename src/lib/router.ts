import { useEffect, useState } from 'react';

// Sehr kleiner Router über einfache Anker (#mixen, #welt-dino, #blatt-abc).
// So funktionieren der Zurück-Knopf des Geräts und Lesezeichen ohne Server-Regeln.

export interface Route {
  name: string;
  param?: string;
}

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, '');
  if (!h) return { name: 'start' };
  const i = h.indexOf('-');
  if (i < 0) return { name: h };
  return { name: h.slice(0, i), param: h.slice(i + 1) };
}

let depth = 0;

export function go(name: string, param?: string) {
  const target = name === 'start' ? '' : param ? `${name}-${param}` : name;
  depth++;
  if (target) window.location.hash = target;
  else {
    try {
      history.pushState(null, '', window.location.pathname + window.location.search);
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    } catch {
      window.location.hash = '';
    }
  }
}

/** Ersetzt die aktuelle Seite, ohne einen Eintrag im Verlauf anzulegen. */
export function swap(name: string, param?: string) {
  const target = name === 'start' ? '' : param ? `${name}-${param}` : name;
  try {
    history.replaceState(null, '', window.location.pathname + window.location.search + (target ? `#${target}` : ''));
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } catch {
    window.location.hash = target;
  }
}

export function back(fallback = 'start') {
  if (depth > 0) {
    depth--;
    history.back();
  } else {
    swap(fallback);
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => {
      const next = parseHash(window.location.hash);
      setRoute((r) => (r.name === next.name && r.param === next.param ? r : next));
    };
    window.addEventListener('hashchange', on);
    window.addEventListener('popstate', on);
    // Eine Seite kann schon beim ersten Anzeigen weiterleiten, bevor hier jemand zuhört.
    on();
    return () => {
      window.removeEventListener('hashchange', on);
      window.removeEventListener('popstate', on);
    };
  }, []);
  return route;
}
