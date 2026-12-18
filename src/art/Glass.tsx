import { useId } from 'react';
import type { GarnishKind, GlassKind } from '../types';
import { INK, Star } from './base';
import { shade } from '../engine/color';

// Das fertige Getränk im Glas: Farbe, Farbverlauf, Schaum, Blasen, Eis und Deko.

interface Props {
  kind?: GlassKind;
  color: string;
  color2?: string;
  garnish?: GarnishKind;
  fizzy?: boolean;
  creamy?: boolean;
  ice?: boolean;
  straw?: string;
  size?: number | string;
  className?: string;
  /** leeres Glas */
  empty?: boolean;
}

export const SHAPES: Record<GlassKind, { path: string; top: number; bottom: number; rim: [number, number, number]; extra?: string }> = {
  becher: { path: 'M34 62L46 196C47 207 113 207 114 196L126 62Z', top: 86, bottom: 204, rim: [34, 126, 62] },
  lang: { path: 'M46 34L53 198C54 208 106 208 107 198L114 34Z', top: 60, bottom: 206, rim: [46, 114, 34] },
  kelch: { path: 'M32 52C32 112 54 138 80 138C106 138 128 112 128 52Z', top: 74, bottom: 138, rim: [32, 128, 52] },
};

const CITRUS: Record<string, [string, string]> = {
  orange: ['#FF9A1F', '#FFC46B'],
  zitrone: ['#FFD93B', '#FFF1A6'],
  limette: ['#7DC243', '#D8F0A0'],
};

function Wheel({ x, y, rind, flesh, r = 21 }: { x: number; y: number; rind: string; flesh: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-12)`}>
      <circle r={r} fill={rind} stroke={INK} strokeWidth={3.5} />
      <circle r={r - 5} fill={flesh} />
      {[0, 60, 120].map((a) => (
        <path key={a} d={`M${-r + 5} 0H${r - 5}`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
      <circle r={2.5} fill="#fff" />
    </g>
  );
}

function Garnish({ kind, x, y }: { kind: GarnishKind; x: number; y: number }) {
  const s = { stroke: INK, strokeWidth: 3.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (kind) {
    case 'orange':
    case 'zitrone':
    case 'limette':
      return <Wheel x={x} y={y - 4} rind={CITRUS[kind][0]} flesh={CITRUS[kind][1]} />;
    case 'kiwi':
      return (
        <g transform={`translate(${x} ${y - 4})`}>
          <circle r={20} fill="#8A6A3B" {...s} />
          <circle r={16} fill="#9AD13B" />
          <circle r={6} fill="#F4F7D0" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <ellipse key={a} cx={10} cy={0} rx={1.6} ry={2.6} fill={INK} transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'erdbeere':
      return (
        <g transform={`translate(${x} ${y - 6}) rotate(18)`}>
          <path d="M0 22C-12 18-20 6-18-6C-17-13-10-16 0-16C10-16 17-13 18-6C20 6 12 18 0 22Z" fill="#E8354A" {...s} />
          {[[-7, -2], [6, -3], [-2, 8], [8, 6]].map(([a, b], i) => (
            <ellipse key={i} cx={a} cy={b} rx={1.3} ry={2} fill="#FFE27A" />
          ))}
          <path d="M0-14C-4-21-12-22-17-18C-11-17-8-14-6-11C-3-13 3-13 6-11C8-14 11-17 17-18C12-22 4-21 0-14Z" fill="#6DBE45" {...s} strokeWidth={2.6} />
        </g>
      );
    case 'ananas':
      return (
        <g transform={`translate(${x} ${y - 8}) rotate(14)`}>
          <path d="M-16 14L0-18L16 14Z" fill="#FFD23F" {...s} />
          <path d="M-13 14H13" stroke="#C98A1A" strokeWidth={5} strokeLinecap="round" />
          <path d="M-16 14L0-18L16 14Z" fill="none" {...s} />
          <path d="M0-18C-6-28-2-34 0-38C2-34 6-28 0-18Z" fill="#6DBE45" {...s} strokeWidth={2.6} />
        </g>
      );
    case 'melone':
      return (
        <g transform={`translate(${x} ${y - 8}) rotate(16)`}>
          <path d="M-20 12L0-20L20 12Z" fill="#FF5A6E" {...s} />
          <path d="M-20 12H20" stroke="#3E9E4A" strokeWidth={7} strokeLinecap="round" />
          <path d="M-20 12L0-20L20 12Z" fill="none" {...s} />
          {[[-4, -2], [4, 2], [-8, 5]].map(([a, b], i) => (
            <ellipse key={i} cx={a} cy={b} rx={1.5} ry={2.4} fill={INK} />
          ))}
        </g>
      );
    case 'apfel':
      return (
        <g transform={`translate(${x} ${y - 6}) rotate(-20)`}>
          <path d="M-18 0A18 18 0 0 1 18 0Z" fill="#FFF6D8" {...s} />
          <path d="M-18 0A18 18 0 0 1 18 0" fill="none" stroke="#E8354A" strokeWidth={5} strokeLinecap="round" />
          <path d="M-18 0A18 18 0 0 1 18 0Z" fill="none" {...s} />
          <ellipse cx={0} cy={-5} rx={1.5} ry={2.5} fill={INK} />
        </g>
      );
    case 'banane':
      return (
        <g transform={`translate(${x} ${y - 4})`}>
          <circle r={15} fill="#FFF1B8" {...s} />
          <circle r={15} fill="none" stroke="#F4C93B" strokeWidth={3} />
          <circle r={15} fill="none" {...s} />
          {[0, 120, 240].map((a) => (
            <circle key={a} cx={4} cy={0} r={1.4} fill="#B58A2A" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case 'stern':
      return (
        <g transform={`translate(${x} ${y - 8}) rotate(10)`}>
          <Star x={0} y={0} r={18} fill="#FFF1B8" sw={3.2} />
        </g>
      );
    default:
      return null;
  }
}

export function Glass({ kind = 'becher', color, color2, garnish = 'none', fizzy, creamy, ice, straw = '#F2495C', size = 200, className, empty }: Props) {
  const uid = useId().replace(/:/g, '');
  const sh = SHAPES[kind];
  const [x1, x2, rimY] = sh.rim;
  const dark = shade(color, -0.18);
  const strawTop: [number, number] = kind === 'kelch' ? [118, 8] : kind === 'lang' ? [104, 2] : [112, 16];
  const strawBottom: [number, number] = kind === 'kelch' ? [70, 124] : [66, sh.bottom - 14];
  const surface = sh.top;
  return (
    <svg viewBox="0 0 160 220" width={size} height={size} className={className} aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={`c${uid}`}>
          <path d={sh.path} />
        </clipPath>
        {color2 && (
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} />
            <stop offset="0.5" stopColor={color} />
            <stop offset="0.92" stopColor={color2} />
            <stop offset="1" stopColor={color2} />
          </linearGradient>
        )}
      </defs>
      <ellipse cx={80} cy={kind === 'kelch' ? 206 : 208} rx={kind === 'kelch' ? 34 : 44} ry={6} fill={INK} opacity={0.1} />

      {kind === 'kelch' && (
        <>
          <path d="M80 138V192" stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <path d="M80 138V192" stroke="#E4F1F8" strokeWidth={4.5} strokeLinecap="round" />
          <path d="M50 202C50 192 110 192 110 202Z" fill="#E4F1F8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </>
      )}

      {/* Glas-Hintergrund */}
      <path d={sh.path} fill="#EAF6FB" opacity={0.85} />

      {/* Trinkhalm hinter dem Getränk */}
      {!empty && (
        <g>
          <path d={`M${strawBottom[0]} ${strawBottom[1]}L${strawTop[0]} ${strawTop[1]}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
          <path d={`M${strawBottom[0]} ${strawBottom[1]}L${strawTop[0]} ${strawTop[1]}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
          <path d={`M${strawBottom[0]} ${strawBottom[1]}L${strawTop[0]} ${strawTop[1]}`} stroke={straw} strokeWidth={6} strokeDasharray="9 9" />
        </g>
      )}

      {/* Getränk */}
      {!empty && (
        <g clipPath={`url(#c${uid})`}>
          <rect x={0} y={surface} width={160} height={220 - surface} fill={color2 ? `url(#g${uid})` : color} opacity={0.94} />
          <path d={`M${x2 - 26} ${surface}H160V220H${x2 - 34}Z`} fill={color2 ? shade(color2, -0.15) : dark} opacity={0.35} />
          {creamy ? (
            <path
              d={`M0 ${surface + 6}C10 ${surface - 10} 26 ${surface - 10} 34 ${surface}C42 ${surface - 12} 60 ${surface - 12} 68 ${surface}C76 ${surface - 12} 94 ${surface - 12} 102 ${surface}C110 ${surface - 10} 126 ${surface - 10} 160 ${surface + 6}V${surface + 12}H0Z`}
              fill="#FFFDF5"
              stroke={INK}
              strokeWidth={2.5}
            />
          ) : (
            <path d={`M0 ${surface}H160V${surface + 7}H0Z`} fill="#fff" opacity={0.35} />
          )}
          {ice &&
            [[64, surface + 20, 10], [92, surface + 30, -14], [74, surface + 46, 24]].map(([cx, cy, rot], i) => (
              <rect key={i} x={cx - 11} y={cy - 11} width={22} height={22} rx={5} fill="#F1FBFF" opacity={0.75} stroke={INK} strokeWidth={2.2} transform={`rotate(${rot} ${cx} ${cy})`} />
            ))}
          {fizzy &&
            [[60, 0.82, 4], [84, 0.7, 3], [98, 0.86, 3.5], [72, 0.55, 2.5], [90, 0.45, 3], [64, 0.35, 2.2], [100, 0.6, 2.4]].map(([bx, t, r], i) => (
              <circle key={i} cx={bx} cy={surface + (sh.bottom - surface) * t} r={r} fill="#fff" opacity={0.7} stroke={INK} strokeWidth={1.2} className="mixi-bubble" style={{ animationDelay: `${i * 0.35}s` }} />
            ))}
          {garnish === 'beeren' &&
            [[62, '#5B4BB5'], [80, '#D81E5B'], [98, '#5B4BB5']].map(([bx, c], i) => (
              <circle key={i} cx={bx as number} cy={surface + 2} r={8} fill={c as string} stroke={INK} strokeWidth={2.6} />
            ))}
          {garnish === 'zimt' &&
            [[58, 3], [70, -2], [84, 4], [96, 0], [78, 8], [64, 9], [92, 9]].map(([zx, dy], i) => (
              <circle key={i} cx={zx} cy={surface + dy} r={1.8} fill="#9A5A2A" />
            ))}
        </g>
      )}

      {/* Glas-Kontur und Glanz */}
      <path d={sh.path} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d={`M${x1 + 12} ${rimY + 18}L${x1 + (kind === 'kelch' ? 20 : 18)} ${kind === 'kelch' ? rimY + 52 : sh.bottom - 60}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
      {garnish === 'kokosrand' && (
        <path d={`M${x1} ${rimY}H${x2}`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
      )}
      {garnish === 'kokosrand' && <path d={`M${x1} ${rimY}H${x2}`} stroke="#FFFDF5" strokeWidth={7} strokeLinecap="round" strokeDasharray="1 9" />}
      {garnish === 'kokosrand' && <path d={`M${x1} ${rimY}H${x2}`} stroke="#FFFDF5" strokeWidth={6} strokeLinecap="round" />}

      {/* Minze schaut oben heraus */}
      {garnish === 'minze' && !empty && (
        <g transform={`translate(${x1 + 26} ${surface - 2})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
          <path d="M0 6C-14-2-18-18-10-28C0-22 4-8 0 6Z" fill="#5DBB63" />
          <path d="M2 6C2-10 12-22 24-22C26-8 16 4 2 6Z" fill="#7BC943" />
          <path d="M-2 4C-8-6-9-14-9-22M4 4C10-4 16-12 21-18" fill="none" strokeWidth={1.8} opacity={0.6} />
        </g>
      )}
      {!empty && <Garnish kind={garnish} x={x2 - 4} y={rimY} />}
    </svg>
  );
}
