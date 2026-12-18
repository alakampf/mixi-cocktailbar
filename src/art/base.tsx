import type { ReactNode, SVGProps } from 'react';

// Gemeinsamer Zeichenstil aller Illustrationen:
// kräftige Flächen, dunkelblaue, leicht unregelmäßige Kontur, ein Glanzlicht, ein Schatten.

export const INK = '#1D2B5F';
export const SW = 3.5;

/** Standard-Kontur. Auf <g> oder einzelne Formen anwenden. */
export const ink = {
  stroke: INK,
  strokeWidth: SW,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** Dünnere Linie für Details im Inneren (Adern, Kerne, Falten). */
export const detail = {
  stroke: INK,
  strokeWidth: 2.2,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
  fill: 'none',
} as const;

/** Weiches Glanzlicht. */
export function Shine({ d, o = 0.5 }: { d: string; o?: number }) {
  return <path d={d} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={o} />;
}

/** Weicher Bodenschatten unter einem Objekt. */
export function Ground({ cx = 60, cy = 108, rx = 30, ry = 5 }: { cx?: number; cy?: number; rx?: number; ry?: number }) {
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={INK} opacity={0.1} />;
}

export function Svg({
  size,
  box = '0 0 120 120',
  children,
  ...rest
}: { size?: number | string; box?: string; children: ReactNode } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={box} width={size ?? '100%'} height={size ?? '100%'} aria-hidden="true" focusable="false" {...rest}>
      {children}
    </svg>
  );
}

/** Kleiner vierzackiger Funkelstern. */
export function Sparkle({ x, y, s = 1, fill = '#FFD34D' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0-9C1-3 3-1 9 0C3 1 1 3 0 9C-1 3-3 1-9 0C-3-1-1-3 0-9Z"
      fill={fill}
      stroke={INK}
      strokeWidth={1.6 / s}
      strokeLinejoin="round"
    />
  );
}

/** Fünfzackiger Stern mit runden Ecken. */
export function Star({ x, y, r = 10, fill = '#FFD34D', sw = 2.5 }: { x: number; y: number; r?: number; fill?: string; sw?: number }) {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.48;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
}

/** Saftspritzer / Tropfen. */
export function Drop({ x, y, s = 1, fill = '#FFB52E', rot = 0 }: { x: number; y: number; s?: number; fill?: string; rot?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      d="M0-10C4-4 7 0 7 4A7 7 0 0 1-7 4C-7 0-4-4 0-10Z"
      fill={fill}
      stroke={INK}
      strokeWidth={2 / s}
      strokeLinejoin="round"
    />
  );
}
