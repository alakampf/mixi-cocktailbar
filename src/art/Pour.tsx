import { motion } from 'framer-motion';
import { useId } from 'react';
import type { GlassKind } from '../types';
import { shade } from '../engine/color';
import { INK } from './base';
import { SHAPES } from './Glass';

// Abseihen: Der offene Shakerbecher ist gekippt, das Barsieb liegt auf der Öffnung,
// der Cocktail läuft durch das Sieb ins Glas. Der Deckel liegt daneben.

const STEEL = '#DCE5F2';
const STEEL_D = '#A9B8D2';
const STEEL_L = '#F6F9FD';
const s = { stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

// Lage des Glases in der Szene (das Glas selbst ist in 160 × 220 gezeichnet)
const GX = 68;
const GY = 106;
const GS = 0.7;
// Hier trifft der Strahl ins Glas
const STREAM_X = 124;

export function PourArt({ kind = 'becher', color, creamy }: { kind?: GlassKind; color: string; creamy?: boolean }) {
  const uid = useId().replace(/:/g, '');
  const sh = SHAPES[kind];
  const rise = sh.bottom - sh.top - 16; // so weit steigt der Pegel
  const streamEnd = GY + (sh.bottom - 8) * GS;
  const stream = `M127 100C124 108 ${STREAM_X} 114 ${STREAM_X} 126V${streamEnd}`;
  return (
    <svg viewBox="0 0 240 262" width="100%" height="100%" aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <defs>
        <clipPath id={`p${uid}`}>
          <path d={sh.path} />
        </clipPath>
      </defs>

      {/* Deckel liegt neben dem Glas */}
      <g transform="translate(0 204) rotate(-7) scale(0.44)">
        <ellipse cx={80} cy={106} rx={56} ry={8} fill={INK} opacity={0.1} />
        <rect x={60} y={14} width={40} height={32} rx={9} fill={STEEL} {...s} strokeWidth={6} />
        <path d="M34 98C34 62 52 44 80 44C108 44 126 62 126 98Z" fill={STEEL} {...s} strokeWidth={6} />
        <path d="M104 52C118 62 124 78 124 96H106C108 80 108 64 104 52Z" fill={STEEL_D} opacity={0.7} />
        <path d="M46 88C46 70 54 58 66 52" stroke={STEEL_L} strokeWidth={7} strokeLinecap="round" fill="none" />
        <rect x={30} y={90} width={100} height={12} rx={6} fill={STEEL} {...s} strokeWidth={6} />
      </g>

      {/* Glas, hinterer Teil */}
      <g transform={`translate(${GX} ${GY}) scale(${GS})`}>
        <ellipse cx={80} cy={kind === 'kelch' ? 206 : 208} rx={kind === 'kelch' ? 34 : 44} ry={6} fill={INK} opacity={0.1} />
        {kind === 'kelch' && (
          <>
            <path d="M80 138V192" stroke={INK} strokeWidth={11} strokeLinecap="round" />
            <path d="M80 138V192" stroke="#E4F1F8" strokeWidth={4.5} strokeLinecap="round" />
            <path d="M50 202C50 192 110 192 110 202Z" fill="#E4F1F8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </>
        )}
        <path d={sh.path} fill="#EAF6FB" opacity={0.85} />
      </g>

      {/* Strahl aus dem Sieb ins Glas */}
      <path d={stream} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      <path d={stream} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      <motion.path
        d={stream}
        fill="none"
        stroke="#fff"
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeDasharray="7 15"
        opacity={0.75}
        animate={{ strokeDashoffset: [0, -22] }}
        transition={{ duration: 0.45, repeat: Infinity, ease: 'linear' }}
      />

      {/* Getränk steigt im Glas */}
      <g transform={`translate(${GX} ${GY}) scale(${GS})`}>
        <g clipPath={`url(#p${uid})`}>
          <motion.g animate={{ y: [rise, 0, 0] }} transition={{ duration: 3.4, times: [0, 0.75, 1], repeat: Infinity, ease: 'easeInOut' }}>
            <rect x={0} y={sh.top} width={160} height={240} fill={color} />
            <path d={`M${sh.rim[1] - 26} ${sh.top}H160V${sh.top + 240}H${sh.rim[1] - 34}Z`} fill={shade(color, -0.18)} opacity={0.35} />
            {creamy ? (
              <path d={`M0 ${sh.top + 6}C10 ${sh.top - 8} 26 ${sh.top - 8} 34 ${sh.top}C42 ${sh.top - 10} 60 ${sh.top - 10} 68 ${sh.top}C76 ${sh.top - 10} 94 ${sh.top - 10} 102 ${sh.top}C110 ${sh.top - 8} 126 ${sh.top - 8} 160 ${sh.top + 6}V${sh.top + 12}H0Z`} fill="#FFFDF5" stroke={INK} strokeWidth={2.5} />
            ) : (
              <path d={`M0 ${sh.top}H160V${sh.top + 7}H0Z`} fill="#fff" opacity={0.35} />
            )}
          </motion.g>
        </g>
        <path d={sh.path} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={`M${sh.rim[0] + 13} ${sh.rim[2] + 16}L${sh.rim[0] + 19} ${sh.bottom - (kind === 'kelch' ? 40 : 30)}`} stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
      </g>

      {/* Gekippter, offener Shakerbecher mit Barsieb auf der Öffnung */}
      <g transform="translate(128 80) rotate(112)">
        <path d="M-42 0L-33 112C-32 124 32 124 33 112L42 0Z" fill={STEEL} {...s} strokeWidth={4.5} />
        <path d="M22 2L19 119C28 119 32 116 33 112L42 2Z" fill={STEEL_D} opacity={0.75} />
        <path d="M-30 16L-24 100" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.95} />
        <path d="M-18 18L-16 40" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        {/* Öffnung */}
        <ellipse cx={0} cy={0} rx={42} ry={15} fill="#8FA0BF" {...s} strokeWidth={4} />
        {/* Griff des Barsiebs */}
        <path d="M-40 -8L-80 -14" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M-40 -8L-80 -14" stroke={STEEL} strokeWidth={7.5} strokeLinecap="round" />
        <circle cx={-78} cy={-13.6} r={2.6} fill={INK} />
        {/* Spirale */}
        {Array.from({ length: 16 }, (_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <circle key={i} cx={Math.cos(a) * 46} cy={-4 + Math.sin(a) * 18} r={5} fill={STEEL} stroke={INK} strokeWidth={2.4} />;
        })}
        {/* Siebplatte mit Löchern */}
        <ellipse cx={0} cy={-7} rx={43} ry={16.5} fill={STEEL} {...s} strokeWidth={3.5} />
        <path d="M-33 -11C-25 -18 -12 -21 0 -21" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.9} />
        {[[0, -7], [-21, -7], [21, -7], [-10, -14], [10, -14], [-10, 0], [10, 0], [31, -5]].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={3.8} ry={3} fill={INK} opacity={0.85} />
        ))}
      </g>

      {/* Der Cocktail tritt durch die Löcher aus */}
      <path d="M134 93C131 100 129 104 127 108" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d="M134 93C131 100 129 104 127 108" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" />
      <path d={`M127 100C124 108 ${STREAM_X} 114 ${STREAM_X} 126`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
    </svg>
  );
}
