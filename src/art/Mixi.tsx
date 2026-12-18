import { motion } from 'framer-motion';
import { INK } from './base';

// Mixi, die kleine Orange mit dem Cocktail-Shaker.

export type MixiMood = 'happy' | 'wow' | 'think' | 'wink' | 'cheer' | 'sleep';

interface Props {
  size?: number | string;
  mood?: MixiMood;
  /** schüttelt den Shaker */
  shaking?: boolean;
  /** winkt mit dem freien Arm */
  waving?: boolean;
  /** ohne Shaker (z. B. als kleines Symbol) */
  bare?: boolean;
  className?: string;
}

const ORANGE = '#FF9A1F';
const ORANGE_D = '#E57200';
const STEEL = '#DCE5F2';
const STEEL_D = '#A9B8D2';

function Arm({ d }: { d: string }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={13} strokeLinecap="round" fill="none" />
      <path d={d} stroke={ORANGE} strokeWidth={6.5} strokeLinecap="round" fill="none" />
    </>
  );
}

function MiniShaker() {
  return (
    <g stroke={INK} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-11-6L-8 26C-8 30 8 30 8 26L11-6Z" fill={STEEL} />
      <path d="M4-6L3 27C6 27 8 26 8 25L11-6Z" fill={STEEL_D} stroke="none" opacity={0.7} />
      <path d="M-12-6C-12-17-6-21 0-21C6-21 12-17 12-6Z" fill={STEEL} />
      <rect x={-6} y={-30} width={12} height={10} rx={3} fill={STEEL} />
      <path d="M-6 0L-5 16" stroke="#fff" strokeWidth={3} opacity={0.9} />
    </g>
  );
}

export function Mixi({ size = 160, mood = 'happy', shaking = false, waving = false, bare = false, className }: Props) {
  const cheer = mood === 'cheer';
  const eyesClosed = mood === 'sleep';
  return (
    <svg viewBox="0 0 220 230" width={size} height={size} className={className} aria-hidden="true" focusable="false" style={{ overflow: 'visible' }}>
      <ellipse cx={110} cy={218} rx={56} ry={7} fill={INK} opacity={0.1} />
      <motion.g
        animate={shaking ? { y: [0, -5, 0, -3, 0], rotate: [0, -2, 2, -2, 0] } : { y: [0, -4, 0] }}
        transition={shaking ? { duration: 0.45, repeat: Infinity } : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '110px 200px' }}
      >
        {/* Beine und Schuhe */}
        <path d="M88 190V206M132 190V206" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d="M88 190V206M132 190V206" stroke={ORANGE_D} strokeWidth={5} strokeLinecap="round" />
        <path d="M70 212C70 203 80 201 90 203C96 204 100 208 100 212Z" fill="#19B5AE" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M150 212C150 203 140 201 130 203C124 204 120 208 120 212Z" fill="#19B5AE" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />

        {/* linker Arm (vom Betrachter aus): winkt */}
        <motion.g
          animate={waving || cheer ? { rotate: [0, -16, 6, -16, 0] } : { rotate: [0, -4, 0] }}
          transition={{ duration: waving || cheer ? 0.9 : 2.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '50px 128px' }}
        >
          <Arm d={cheer || waving ? 'M52 128C36 118 26 100 24 84' : 'M52 132C38 136 30 146 28 158'} />
          <circle cx={cheer || waving ? 24 : 28} cy={cheer || waving ? 80 : 161} r={9} fill={ORANGE} stroke={INK} strokeWidth={3.5} />
        </motion.g>

        {/* Körper */}
        <path
          d="M110 54C150 53 180 82 180 124C180 166 150 196 110 196C70 196 40 166 40 124C40 82 70 53 110 54Z"
          fill={ORANGE}
          stroke={INK}
          strokeWidth={4.5}
          strokeLinejoin="round"
        />
        <path d="M158 80C176 98 180 140 160 170C146 188 126 196 110 196C150 196 180 166 180 124C180 106 172 90 158 80Z" fill={ORANGE_D} opacity={0.45} />
        <path d="M60 104C64 88 76 76 92 70" stroke="#fff" strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.55} />
        {[[66, 150], [78, 170], [150, 158], [138, 176], [100, 184], [160, 132]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.8} fill={ORANGE_D} opacity={0.7} />
        ))}

        {/* Blatt und Stiel */}
        <path d="M110 56C109 46 111 38 116 32" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
        <path d="M110 56C109 46 111 38 116 32" stroke="#6B4A2B" strokeWidth={3.5} strokeLinecap="round" fill="none" />
        <motion.g
          animate={{ rotate: [0, 7, 0, -4, 0] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '114px 40px' }}
        >
          <path d="M114 40C122 18 148 10 170 20C162 42 136 52 114 40Z" fill="#7BC943" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M120 38C134 30 148 24 162 22" stroke={INK} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.7} />
          <path d="M126 28C134 22 146 18 156 18" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.5} />
        </motion.g>

        {/* Wangen */}
        <ellipse cx={72} cy={138} rx={11} ry={7} fill="#FF6B6B" opacity={0.55} />
        <ellipse cx={148} cy={138} rx={11} ry={7} fill="#FF6B6B" opacity={0.55} />

        {/* Augen */}
        {eyesClosed ? (
          <path d="M76 116C82 122 92 122 98 116M122 116C128 122 138 122 144 116" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        ) : (
          <g className="mixi-blink" style={{ transformOrigin: '110px 114px' }}>
            <ellipse cx={87} cy={114} rx={15} ry={18} fill="#fff" stroke={INK} strokeWidth={3.5} />
            {mood === 'wink' ? (
              <path d="M120 114C126 108 138 108 146 114" stroke={INK} strokeWidth={4.5} strokeLinecap="round" fill="none" />
            ) : (
              <ellipse cx={133} cy={114} rx={15} ry={18} fill="#fff" stroke={INK} strokeWidth={3.5} />
            )}
            <g transform={mood === 'think' ? 'translate(4 -6)' : mood === 'wow' ? 'translate(0 -2)' : ''}>
              <circle cx={90} cy={117} r={mood === 'wow' ? 7 : 9} fill={INK} />
              <circle cx={93} cy={113} r={3.2} fill="#fff" />
              {mood !== 'wink' && (
                <>
                  <circle cx={130} cy={117} r={mood === 'wow' ? 7 : 9} fill={INK} />
                  <circle cx={133} cy={113} r={3.2} fill="#fff" />
                </>
              )}
            </g>
          </g>
        )}
        {/* Augenbrauen */}
        {mood === 'think' && <path d="M74 92C80 88 90 88 96 91M124 88C130 84 140 86 146 90" stroke={INK} strokeWidth={3.5} strokeLinecap="round" fill="none" />}

        {/* Mund */}
        {mood === 'wow' ? (
          <ellipse cx={110} cy={152} rx={9} ry={11} fill="#7A1F3D" stroke={INK} strokeWidth={3.5} />
        ) : mood === 'think' ? (
          <path d="M100 152C106 149 114 149 122 153" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        ) : mood === 'sleep' ? (
          <path d="M102 150C106 154 114 154 118 150" stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />
        ) : (
          <>
            <path d="M92 144C96 164 124 164 128 144Z" fill="#7A1F3D" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
            <path d="M101 157C106 152 114 152 119 157C114 161 106 161 101 157Z" fill="#FF7B8A" />
          </>
        )}

        {/* rechter Arm mit Shaker */}
        {bare ? (
          <>
            <Arm d="M168 132C182 136 190 146 192 158" />
            <circle cx={192} cy={161} r={9} fill={ORANGE} stroke={INK} strokeWidth={3.5} />
          </>
        ) : (
          <motion.g
            animate={shaking ? { rotate: [-14, 16, -14], y: [0, -10, 0] } : cheer ? { rotate: [0, 8, 0], y: [0, -4, 0] } : { rotate: 0, y: 0 }}
            transition={shaking ? { duration: 0.28, repeat: Infinity, ease: 'easeInOut' } : { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '168px 130px' }}
          >
            <Arm d={cheer || shaking ? 'M168 128C184 118 192 104 194 92' : 'M168 132C182 132 190 124 194 114'} />
            <g transform={cheer || shaking ? 'translate(196 72) rotate(14)' : 'translate(198 94) rotate(18)'}>
              <MiniShaker />
            </g>
            <circle cx={cheer || shaking ? 194 : 195} cy={cheer || shaking ? 90 : 112} r={9} fill={ORANGE} stroke={INK} strokeWidth={3.5} />
          </motion.g>
        )}
      </motion.g>
    </svg>
  );
}
