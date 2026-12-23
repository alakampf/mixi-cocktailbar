import { useEffect } from 'react';

/** Hält den Bildschirm an, solange die Seite offen ist. Mit nassen Fingern tippt niemand gern den Code ein. */
export function useWakeLock() {
  useEffect(() => {
    const wl = (navigator as any).wakeLock;
    if (!wl?.request) return;
    let lock: { release: () => Promise<void> } | null = null;
    let alive = true;
    const get = () => {
      if (document.visibilityState !== 'visible') return;
      wl.request('screen').then(
        (l: { release: () => Promise<void> }) => {
          if (alive) lock = l;
          else void l.release().catch(() => {});
        },
        () => {},
      );
    };
    get();
    document.addEventListener('visibilitychange', get);
    return () => {
      alive = false;
      document.removeEventListener('visibilitychange', get);
      void lock?.release().catch(() => {});
    };
  }, []);
}
