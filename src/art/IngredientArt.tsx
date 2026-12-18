import type { ReactNode } from 'react';
import { ING, JUICE_FRUIT } from '../data/ingredients';
import { Svg } from './base';
import { FRUIT_ART } from './fruits';
import { JuiceBottle, PANTRY_ART, SyrupBottle } from './pantry';

// Liefert zu jeder Zutat die passende Illustration.

const SYRUP_BADGE: Record<string, string> = {
  grenadine: 'granatapfel',
  erdbeersirup: 'erdbeere',
  holundersirup: 'holunder',
  himbeersirup: 'himbeere',
  ahornsirup: 'ahorn',
};

/** Zeichnung einer Zutat im Feld 120 × 120 (ohne umgebendes svg). */
export function ingredientShape(id: string): ReactNode {
  if (FRUIT_ART[id]) return FRUIT_ART[id]();
  if (PANTRY_ART[id]) return PANTRY_ART[id]();
  const ing = ING[id];
  if (JUICE_FRUIT[id]) {
    const Badge = FRUIT_ART[JUICE_FRUIT[id]];
    return <JuiceBottle color={ing?.color ?? '#FFB52E'}>{Badge ? Badge() : null}</JuiceBottle>;
  }
  if (SYRUP_BADGE[id]) {
    const Badge = FRUIT_ART[SYRUP_BADGE[id]];
    return <SyrupBottle color={ing?.color ?? '#F2495C'}>{Badge ? Badge() : null}</SyrupBottle>;
  }
  // Rückfall: neutrale Saftflasche in der Farbe der Zutat
  return <JuiceBottle color={ing?.color ?? '#FFB52E'} />;
}

export function IngredientArt({ id, size, className }: { id: string; size?: number | string; className?: string }) {
  return (
    <Svg size={size} className={className}>
      {ingredientShape(id)}
    </Svg>
  );
}
