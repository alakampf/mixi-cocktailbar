import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { IngredientArt } from '../art/IngredientArt';

// Lässt eine Zutat von ihrer Kachel in den Shaker fliegen.

interface Flight {
  key: number;
  id: string;
  from: DOMRect;
  to: DOMRect;
  onLand?: () => void;
}

let push: ((f: Flight) => void) | null = null;
let counter = 0;

export function fly(id: string, from: DOMRect | undefined, to: DOMRect | undefined, onLand?: () => void) {
  if (!from || !to || !push) {
    onLand?.();
    return;
  }
  push({ key: counter++, id, from, to, onLand });
}

export function FlyLayer() {
  const [flights, setFlights] = useState<Flight[]>([]);
  useEffect(() => {
    push = (f) => setFlights((list) => [...list, f]);
    return () => {
      push = null;
    };
  }, []);
  return (
    <div className="pointer-events-none fixed inset-0 z-40" aria-hidden="true">
      <AnimatePresence>
        {flights.map((f) => {
          const size = Math.min(f.from.width, f.from.height);
          const startX = f.from.left + f.from.width / 2 - size / 2;
          const startY = f.from.top + f.from.height / 2 - size / 2;
          const endX = f.to.left + f.to.width / 2 - size / 2;
          const endY = f.to.top + f.to.height * 0.3 - size / 2;
          const peak = Math.min(startY, endY) - 70;
          return (
            <motion.div
              key={f.key}
              className="absolute left-0 top-0"
              style={{ width: size, height: size }}
              initial={{ x: startX, y: startY, scale: 1, rotate: 0, opacity: 1 }}
              animate={{ x: [startX, (startX + endX) / 2, endX], y: [startY, peak, endY], scale: [1, 1.15, 0.35], rotate: [0, -20, 40], opacity: [1, 1, 0.9] }}
              transition={{ duration: 0.62, ease: 'easeInOut', times: [0, 0.5, 1] }}
              onAnimationComplete={() => {
                f.onLand?.();
                setFlights((list) => list.filter((x) => x.key !== f.key));
              }}
            >
              <IngredientArt id={f.id} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
