import type { ReactNode } from 'react';
import { INK, Svg } from './base';

// Das echte Barkeeper-Set: Shaker, Barsieb, doppelseitiger Messbecher und Barlöffel.

const STEEL = '#DCE5F2';
const STEEL_D = '#A9B8D2';
const s = { stroke: INK, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** Messbecher. `up` bestimmt, welche Seite oben ist (also benutzt wird). */
export function JiggerShape({ up = 'large', liquid }: { up?: 'large' | 'small'; liquid?: string }): ReactNode {
  // große Seite: breiter und höher, kleine Seite: schmaler und flacher
  const big = up === 'large';
  const topW = big ? 34 : 24;
  const topH = big ? 46 : 32;
  const botW = big ? 24 : 34;
  const botH = big ? 32 : 46;
  const mid = big ? 66 : 54;
  return (
    <>
      <ellipse cx={60} cy={110} rx={30} ry={5} fill={INK} opacity={0.1} />
      {/* untere Seite */}
      <path d={`M${60 - 7} ${mid}L${60 - botW} ${mid + botH}H${60 + botW}L${60 + 7} ${mid}Z`} fill={STEEL} {...s} />
      <path d={`M${60 + 3} ${mid}L${60 + botW - 12} ${mid + botH}H${60 + botW}L${60 + 7} ${mid}Z`} fill={STEEL_D} opacity={0.75} />
      {/* obere Seite */}
      <path d={`M${60 - topW} ${mid - topH}L${60 - 7} ${mid}H${60 + 7}L${60 + topW} ${mid - topH}Z`} fill={STEEL} {...s} />
      <path d={`M${60 + topW - 12} ${mid - topH}L${60 + 2} ${mid}H${60 + 7}L${60 + topW} ${mid - topH}Z`} fill={STEEL_D} opacity={0.75} />
      {liquid && (
        <path
          d={`M${60 - topW + 5} ${mid - topH + 7}L${60 - topW + 8.5} ${mid - topH + 13}H${60 + topW - 8.5}L${60 + topW - 5} ${mid - topH + 7}Z`}
          fill={liquid}
          stroke={INK}
          strokeWidth={2}
          strokeLinejoin="round"
        />
      )}
      <path d={`M${60 - topW + 9} ${mid - topH + (liquid ? 18 : 8)}L${60 - 6} ${mid - 8}`} stroke="#fff" strokeWidth={4.5} strokeLinecap="round" opacity={0.9} />
      <rect x={60 - 10} y={mid - 4} width={20} height={8} rx={4} fill={STEEL} {...s} strokeWidth={3} />
      <path d={`M${60 - topW} ${mid - topH}H${60 + topW}`} {...s} strokeWidth={5} />
    </>
  );
}

export function Jigger({ up = 'large', liquid, size }: { up?: 'large' | 'small'; liquid?: string; size?: number | string }) {
  return (
    <Svg size={size}>
      <JiggerShape up={up} liquid={liquid} />
    </Svg>
  );
}

export function StrainerShape(): ReactNode {
  return (
    <>
      <ellipse cx={56} cy={108} rx={36} ry={5} fill={INK} opacity={0.1} />
      {/* Griff */}
      <path d="M78 44L108 16" stroke={INK} strokeWidth={15} strokeLinecap="round" />
      <path d="M78 44L108 16" stroke={STEEL} strokeWidth={8} strokeLinecap="round" />
      <circle cx={106} cy={18} r={3} fill={INK} />
      {/* Spirale */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={52 + Math.cos(a) * 36} cy={66 + Math.sin(a) * 36} r={6.5} fill={STEEL} stroke={INK} strokeWidth={2.6} />;
      })}
      {/* Platte */}
      <circle cx={52} cy={66} r={31} fill={STEEL} {...s} />
      <path d="M70 41A31 31 0 0 1 62 95A40 40 0 0 0 70 41Z" fill={STEEL_D} opacity={0.75} />
      {[[52, 66], [38, 56], [66, 56], [38, 76], [66, 76], [52, 48], [52, 84]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={4.2} fill={INK} opacity={0.85} />
      ))}
      <path d="M30 60C32 50 38 44 46 41" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.9} />
      {/* Ohren */}
      <path d="M22 44L10 34M26 90L14 100" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M22 44L10 34M26 90L14 100" stroke={STEEL} strokeWidth={4} strokeLinecap="round" />
    </>
  );
}

export function SpoonShape(): ReactNode {
  return (
    <>
      <ellipse cx={46} cy={110} rx={22} ry={4} fill={INK} opacity={0.1} />
      <path d="M100 12L46 78" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M100 12L46 78" stroke={STEEL} strokeWidth={4} strokeLinecap="round" />
      {[0.2, 0.32, 0.44, 0.56, 0.68, 0.8].map((t, i) => (
        <path key={i} d={`M${100 - 54 * t - 3} ${12 + 66 * t - 2.5}L${100 - 54 * t + 3} ${12 + 66 * t + 2.5}`} stroke={INK} strokeWidth={2} strokeLinecap="round" />
      ))}
      <circle cx={102} cy={10} r={6} fill={STEEL} {...s} strokeWidth={3} />
      <path d="M48 74C60 82 56 100 40 106C26 110 18 100 22 88C26 78 38 70 48 74Z" fill={STEEL} {...s} />
      <path d="M50 80C56 88 52 100 40 105C46 98 50 90 50 80Z" fill={STEEL_D} opacity={0.75} />
      <path d="M30 90C32 84 36 80 41 79" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" />
    </>
  );
}

export function PressShape(): ReactNode {
  return (
    <>
      <ellipse cx={60} cy={104} rx={44} ry={6} fill={INK} opacity={0.1} />
      <path d="M12 70C12 92 34 100 60 100C86 100 108 92 108 70Z" fill="#FFE2A3" {...s} />
      <path d="M84 70C84 88 76 97 60 100C86 100 108 92 108 70Z" fill="#E9B95A" opacity={0.6} />
      <path d="M8 70H112" {...s} strokeWidth={6} />
      <path d="M36 70C40 44 52 28 60 24C68 28 80 44 84 70Z" fill="#FFD34D" {...s} />
      <path d="M60 26V68M48 44L46 68M72 44L74 68" stroke={INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
      <path d="M112 70C120 70 120 62 114 60" fill="none" {...s} />
    </>
  );
}

/** Tiefer Teller, auf Wunsch mit einem Klecks Fruchtmus. */
export function PlateShape({ mush }: { mush?: string }): ReactNode {
  return (
    <>
      <ellipse cx={60} cy={108} rx={48} ry={6} fill={INK} opacity={0.1} />
      <ellipse cx={60} cy={86} rx={54} ry={22} fill="#FFFFFF" {...s} />
      <ellipse cx={60} cy={84} rx={38} ry={13} fill="#E6EDF8" stroke={INK} strokeWidth={2.2} />
      {mush && <path d="M36 85C36 77 48 74 58 76C70 73 84 77 84 85C84 92 70 95 60 94C48 95 36 92 36 85Z" fill={mush} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />}
      <path d="M16 80C20 72 30 68 40 66" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.9} />
    </>
  );
}

/** Gabel, schräg von oben rechts. Die Zinken zeigen auf die Tellermitte. */
export function ForkShape(): ReactNode {
  return (
    <g transform="translate(76 54) rotate(35)">
      <path d="M0 -46V-6" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M0 -46V-6" stroke={STEEL} strokeWidth={4} strokeLinecap="round" />
      <path d="M-11 -8H11V5C11 11 -11 11 -11 5Z" fill={STEEL} {...s} />
      <path d="M-8 9V27M0 9V29M8 9V27" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <path d="M-8 9V27M0 9V29M8 9V27" stroke={STEEL} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

/** Pürierstab in einem hohen Becher. */
export function BlenderShape({ mush = '#FFB52E' }: { mush?: string }): ReactNode {
  return (
    <>
      <ellipse cx={60} cy={110} rx={30} ry={5} fill={INK} opacity={0.1} />
      <path d="M34 50L39 104C39 107 41 108 44 108H76C79 108 81 107 81 104L86 50Z" fill="#DDF3FB" {...s} />
      <path d="M37 80L39 104C39 107 41 108 44 108H76C79 108 81 107 81 104L83 80C70 76 50 84 37 80Z" fill={mush} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M57 44H63V84H57Z" fill={STEEL} {...s} strokeWidth={3} />
      <path d="M50 84H70L74 98H46Z" fill={STEEL} {...s} strokeWidth={3} />
      <path d="M34 50L39 104C39 107 41 108 44 108H76C79 108 81 107 81 104L86 50" fill="none" {...s} />
      <path d="M50 12C50 8 53 6 60 6C67 6 70 8 70 12V40C70 44 67 46 60 46C53 46 50 44 50 40Z" fill="#F2495C" {...s} />
      <circle cx={60} cy={20} r={4.5} fill="#FFF4DC" stroke={INK} strokeWidth={2.2} />
      <path d="M54 30V40" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
      <path d="M42 58L44 84" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />
    </>
  );
}

/** Symbol „Ein Erwachsener hilft“: große und kleine Figur Hand in Hand. */
export function HelperBadge({ size = 56, className }: { size?: number | string; className?: string }) {
  return (
    <Svg size={size} className={className}>
      <circle cx={60} cy={60} r={54} fill="#19B5AE" stroke={INK} strokeWidth={4} />
      <circle cx={60} cy={60} r={45} fill="#B5ECE8" opacity={0.35} />
      {/* große Figur */}
      <circle cx={46} cy={36} r={13} fill="#FFF4DC" {...s} />
      <path d="M26 96C26 68 32 56 46 56C60 56 66 68 66 96Z" fill="#1D2B5F" {...s} />
      {/* kleine Figur */}
      <circle cx={82} cy={58} r={10} fill="#FFF4DC" {...s} />
      <path d="M68 98C68 80 72 72 82 72C92 72 96 80 96 98Z" fill="#FFB52E" {...s} />
      {/* Hände */}
      <path d="M62 76C66 82 70 84 72 84" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M62 76C66 82 70 84 72 84" stroke="#FFF4DC" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M94 26C94 21 101 21 101 26C101 21 108 21 108 26C108 32 101 36 101 36C101 36 94 32 94 26Z" fill="#F2495C" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    </Svg>
  );
}

export type ToolId = 'jigger' | 'strainer' | 'spoon' | 'press' | 'plate' | 'fork' | 'forkplate' | 'blender';

export function ToolArt({ id, size, mush }: { id: ToolId; size?: number | string; mush?: string }) {
  return (
    <Svg size={size}>
      {id === 'jigger' ? (
        <JiggerShape />
      ) : id === 'strainer' ? (
        <StrainerShape />
      ) : id === 'spoon' ? (
        <SpoonShape />
      ) : id === 'plate' ? (
        <PlateShape mush={mush} />
      ) : id === 'fork' ? (
        <ForkShape />
      ) : id === 'forkplate' ? (
        <>
          <PlateShape mush={mush} />
          <ForkShape />
        </>
      ) : id === 'blender' ? (
        <BlenderShape mush={mush} />
      ) : (
        <PressShape />
      )}
    </Svg>
  );
}
