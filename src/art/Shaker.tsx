import { motion } from 'framer-motion';
import { useId } from 'react';
import { INK } from './base';

// Der Cocktail-Shaker. In der Zutatenbar ist der Becher durchsichtig gezeichnet,
// damit man sieht, wie er sich füllt.

export interface ShakerBit {
  color: string;
  kind: 'fruit' | 'ice' | 'leaf';
}

interface Props {
  size?: number | string;
  /** Füllstand 0 bis 1 */
  fill?: number;
  color?: string;
  bits?: ShakerBit[];
  shaking?: boolean;
  /** Deckel abgehoben */
  open?: boolean;
  /** aus Edelstahl, undurchsichtig (so sieht der echte Shaker aus) */
  steel?: boolean;
  className?: string;
}

const STEEL = '#DCE5F2';
const STEEL_D = '#A9B8D2';
const STEEL_L = '#F6F9FD';

// Innenraum des Bechers
const BODY = 'M38 96L48 214C49 226 111 226 112 214L122 96Z';
const BIT_SPOTS = [
  [62, 196], [92, 204], [78, 178], [100, 184], [58, 170], [86, 160], [104, 162], [68, 148], [94, 142], [76, 126],
];

export function Shaker({ size = 200, fill = 0, color = '#FFB52E', bits = [], shaking = false, open = false, steel = false, className }: Props) {
  const clip = useId().replace(/:/g, '');
  const level = Math.max(0, Math.min(1, fill));
  // Füllhöhe: Boden bei y = 222, voll bei y = 104
  const top = 222 - level * 112;
  return (
    <svg viewBox="0 0 160 240" width={size} height={size} className={className} aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <ellipse cx={80} cy={230} rx={48} ry={7} fill={INK} opacity={0.1} />
      <motion.g
        animate={shaking ? { rotate: [-9, 9, -9], y: [0, -12, 0], x: [-3, 3, -3] } : { rotate: 0, y: 0, x: 0 }}
        transition={shaking ? { duration: 0.26, repeat: Infinity, ease: 'easeInOut' } : { type: 'spring', stiffness: 200, damping: 14 }}
        style={{ transformOrigin: '80px 150px' }}
      >
        <defs>
          <clipPath id={clip}>
            <path d={BODY} />
          </clipPath>
        </defs>

        {/* Becher */}
        <path d={BODY} fill={steel ? STEEL : '#EEF6FB'} />
        {!steel && (
          <g clipPath={`url(#${clip})`}>
            <motion.g animate={{ y: top - 104 }} initial={false} transition={{ type: 'spring', stiffness: 90, damping: 14 }}>
              <motion.path
                d="M-40 104C-20 98 0 110 20 104C40 98 60 110 80 104C100 98 120 110 140 104C160 98 180 110 200 104V360H-40Z"
                fill={color}
                style={{ transition: 'fill 0.5s' }}
                animate={{ x: [0, -60, 0] }}
                transition={{ duration: shaking ? 0.5 : 4, repeat: Infinity, ease: 'easeInOut' }}
              />
              <path d="M-40 104C-20 98 0 110 20 104C40 98 60 110 80 104C100 98 120 110 140 104C160 98 180 110 200 104V112H-40Z" fill="#fff" opacity={0.25} />
            </motion.g>
            {bits.slice(0, BIT_SPOTS.length).map((b, i) => {
              const [x, y] = BIT_SPOTS[i];
              const visible = y > top - 4;
              return (
                <motion.g
                  key={i}
                  initial={{ opacity: 0, y: -40 }}
                  animate={
                    shaking
                      ? { opacity: visible ? 1 : 0, y: [0, -26, 8, -18, 0], x: [0, 8, -8, 5, 0], rotate: [0, 60, -40, 20, 0] }
                      : { opacity: visible ? 1 : 0, y: [0, -3, 0], x: 0, rotate: 0 }
                  }
                  transition={shaking ? { duration: 0.5 + (i % 3) * 0.1, repeat: Infinity } : { duration: 2 + (i % 3) * 0.5, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                >
                  {b.kind === 'ice' ? (
                    <rect x={x - 8} y={y - 8} width={16} height={16} rx={4} fill="#E6F7FE" stroke={INK} strokeWidth={2} opacity={0.9} transform={`rotate(${i * 23} ${x} ${y})`} />
                  ) : b.kind === 'leaf' ? (
                    <path d={`M${x - 8} ${y}C${x - 4} ${y - 8} ${x + 4} ${y - 8} ${x + 8} ${y}C${x + 4} ${y + 6} ${x - 4} ${y + 6} ${x - 8} ${y}Z`} fill={b.color} stroke={INK} strokeWidth={2} transform={`rotate(${i * 37} ${x} ${y})`} />
                  ) : (
                    <circle cx={x} cy={y} r={6.5} fill={b.color} stroke={INK} strokeWidth={2} />
                  )}
                </motion.g>
              );
            })}
          </g>
        )}
        {steel && <path d="M100 96L96 222C108 222 112 218 112 214L122 96Z" fill={STEEL_D} opacity={0.75} />}
        <path d={BODY} fill="none" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M50 110L57 196" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={steel ? 0.95 : 0.8} />
        <path d="M64 112L66 132" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />

        {/* Deckel mit Siebaufsatz und Kappe */}
        <motion.g
          animate={open ? { y: -64, x: 34, rotate: 28 } : { y: 0, x: 0, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 13 }}
          style={{ transformOrigin: '80px 80px' }}
        >
          <path d="M34 98C34 62 52 44 80 44C108 44 126 62 126 98Z" fill={STEEL} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M104 52C118 62 124 78 124 96H106C108 80 108 64 104 52Z" fill={STEEL_D} opacity={0.7} />
          <path d="M46 88C46 70 54 58 66 52" stroke={STEEL_L} strokeWidth={6} strokeLinecap="round" fill="none" />
          <rect x={30} y={90} width={100} height={12} rx={6} fill={STEEL} stroke={INK} strokeWidth={4} />
          <rect x={60} y={14} width={40} height={32} rx={9} fill={STEEL} stroke={INK} strokeWidth={4.5} />
          <path d="M88 18H94C98 18 98 22 98 26V44H88Z" fill={STEEL_D} opacity={0.7} />
          <path d="M68 22V38" stroke={STEEL_L} strokeWidth={5} strokeLinecap="round" />
        </motion.g>
      </motion.g>
    </svg>
  );
}
