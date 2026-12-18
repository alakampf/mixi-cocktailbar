import type { ReactNode } from 'react';
import type { WorldId } from '../types';
import { INK, Shine, Sparkle, Star, detail, ink } from './base';

// Szenen der Abenteuerwelten. Jede Funktion füllt ein Feld von 400 × 260 vollflächig.
// Aufbau immer gleich: Himmel, Hintergrund ohne Kontur, Mittelgrund, Figuren mit kräftiger Kontur.

const thin = { ...ink, strokeWidth: 2.5 } as const;

/** Schlauchform mit Kontur: Arme, Beine, Hälse, Stämme. */
function Tube({ d, w, fill, o = 3.5 }: { d: string; w: number; fill: string; o?: number }) {
  return (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + o * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={fill} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    </>
  );
}

/** Mehrere Kreise, die zu einer Wolke mit gemeinsamer Kontur verschmelzen. */
function Puffs({ pts, fill = '#FFFDF5', sw = 2.5, o = 1 }: { pts: number[][]; fill?: string; sw?: number; o?: number }) {
  return (
    <g opacity={o}>
      {pts.map(([x, y, r], i) => (
        <circle key={`a${i}`} cx={x} cy={y} r={r + sw} fill={INK} />
      ))}
      {pts.map(([x, y, r], i) => (
        <circle key={`b${i}`} cx={x} cy={y} r={r} fill={fill} />
      ))}
    </g>
  );
}

function Cloud({ x, y, s = 1, fill = '#fff', o = 1 }: { x: number; y: number; s?: number; fill?: string; o?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M-28 8C-38 8-39-5-28-7C-28-19-10-23-4-13C4-23 25-19 23-5C35-5 35 8 24 8Z"
      fill={fill}
      opacity={o}
    />
  );
}

function Eye({ x, y, r = 2.8 }: { x: number; y: number; r?: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={INK} />
      <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.32} fill="#fff" />
    </>
  );
}

function Cheek({ x, y, r = 4 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill="#FF8FA8" opacity={0.65} />;
}

function Palm({ x, y, h = 60, s = 1, lean = 8 }: { x: number; y: number; h?: number; s?: number; lean?: number }) {
  const leaf = { fill: '#3FA65A', ...thin } as const;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Tube d={`M${-lean} ${h}C${-lean - 4} ${h * 0.6} ${-2} ${h * 0.3} 0 2`} w={7} fill="#B07A5E" o={2.5} />
      <path d="M0 0C-18-4-36 8-42 26C-30 14-14 8 0 6Z" {...leaf} fill="#2F8F4E" />
      <path d="M0 0C18-4 36 8 42 26C30 14 14 8 0 6Z" {...leaf} fill="#2F8F4E" />
      <path d="M0 0C-14-16-38-16-52 0C-36-4-16 0 0 4Z" {...leaf} />
      <path d="M0 0C14-16 38-16 52 0C36-4 16 0 0 4Z" {...leaf} />
      <path d="M0 2C-10-16-6-34 6-44C6-28 10-12 4 2Z" {...leaf} />
      <circle cx={-4} cy={7} r={4.5} fill="#8A5A3C" {...thin} strokeWidth={2} />
      <circle cx={5} cy={8} r={4.5} fill="#8A5A3C" {...thin} strokeWidth={2} />
    </g>
  );
}

function Fern({ x, y, s = 1, fill = '#2F8F4E' }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-62, -32, 0, 32, 62].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0C-9-20-7-44 4-62C10-42 9-18 4 0Z" fill={fill} {...thin} />
          <path d="M1-6C1-22 2-38 4-52" {...detail} strokeWidth={1.6} opacity={0.45} />
        </g>
      ))}
    </g>
  );
}

function Fish({
  x, y, s = 1, fill, fin, flip = false, stripes = false,
}: { x: number; y: number; s?: number; fill: string; fin: string; flip?: boolean; stripes?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-13 0L-26-10C-23-3-23 3-26 10Z" fill={fin} {...thin} />
      <path d="M-2-9C2-16 8-16 10-10Z" fill={fin} {...thin} />
      <ellipse cx={0} cy={0} rx={16} ry={10} fill={fill} {...thin} />
      {stripes && (
        <path d="M-5-9C-2-4-2 4-5 9M3-9.5C6-4 6 4 3 9.5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      <path d="M-3 3C-6 8-10 9-13 8" {...detail} strokeWidth={1.8} />
      <circle cx={9} cy={-2} r={2.2} fill={INK} />
    </g>
  );
}

function Bubble({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="#fff" opacity={0.35} />
      <circle cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth={1.8} opacity={0.9} />
      <path d={`M${x - r * 0.45} ${y - r * 0.2}A${r * 0.5} ${r * 0.5} 0 0 1 ${x - r * 0.05} ${y - r * 0.55}`} stroke="#fff" strokeWidth={1.6} fill="none" strokeLinecap="round" />
    </>
  );
}

function Penguin({ x, y, s = 1, scarf }: { x: number; y: number; s?: number; scarf?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-22} cy={4} rx={6} ry={15} transform="rotate(18 -22 4)" fill="#2B3A7A" {...thin} />
      <ellipse cx={22} cy={4} rx={6} ry={15} transform="rotate(-18 22 4)" fill="#2B3A7A" {...thin} />
      <ellipse cx={-9} cy={31} rx={8} ry={4.5} fill="#FFB52E" {...thin} strokeWidth={2.2} />
      <ellipse cx={9} cy={31} rx={8} ry={4.5} fill="#FFB52E" {...thin} strokeWidth={2.2} />
      <path d="M0-36C16-36 22-15 22 6C22 22 14 30 0 30C-14 30-22 22-22 6C-22-15-16-36 0-36Z" fill="#2B3A7A" {...ink} />
      <path d="M0-26C5-30 14-26 14-16C14-10 14-2 14 8C14 20 8 25 0 25C-8 25-14 20-14 8C-14-2-14-10-14-16C-14-26-5-30 0-26Z" fill="#fff" />
      <circle cx={-6.5} cy={-19} r={2.6} fill={INK} />
      <circle cx={6.5} cy={-19} r={2.6} fill={INK} />
      <path d="M-5-13L0-6L5-13Z" fill="#FFB52E" {...thin} strokeWidth={2} />
      <Cheek x={-10} y={-12} r={3} />
      <Cheek x={10} y={-12} r={3} />
      {scarf && (
        <>
          <path d="M-18-4C-8 3 8 3 18-4L19 4C8 11-8 11-19 4Z" fill={scarf} {...thin} strokeWidth={2.2} />
          <path d="M9 6L14 20L5 19L4 7Z" fill={scarf} {...thin} strokeWidth={2.2} />
        </>
      )}
    </g>
  );
}

function Gift({
  x, y, w, h, fill, ribbon,
}: { x: number; y: number; w: number; h: number; fill: string; ribbon: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={3} fill={fill} {...thin} />
      <rect x={-3.5} y={-h} width={7} height={h} fill={ribbon} />
      <rect x={-w / 2 - 3} y={-h - 7} width={w + 6} height={9} rx={3} fill={fill} {...thin} />
      <rect x={-3.5} y={-h - 7} width={7} height={9} fill={ribbon} />
      <path d={`M0 ${-h - 7}C-4 ${-h - 18}-15 ${-h - 17}-12 ${-h - 9}C-9 ${-h - 6}-3 ${-h - 6} 0 ${-h - 7}C4 ${-h - 18} 15 ${-h - 17} 12 ${-h - 9}C9 ${-h - 6} 3 ${-h - 6} 0 ${-h - 7}Z`} fill={ribbon} {...thin} strokeWidth={2.2} />
    </g>
  );
}

const SPACE_STARS = [
  [22, 30, 1.6], [58, 150, 1.3], [140, 22, 1.8], [176, 60, 1.2], [232, 30, 1.5], [270, 70, 1.2], [300, 20, 1.7],
  [372, 96, 1.4], [384, 30, 1.2], [30, 190, 1.5], [120, 176, 1.2], [250, 196, 1.3], [356, 150, 1.6], [200, 14, 1.1],
  [84, 200, 1.1], [330, 118, 1.1], [160, 120, 1.3], [44, 110, 1.2],
];

export const WORLD_ART: Record<WorldId, () => ReactNode> = {
  // ───────────── Dinosaurier-Insel ─────────────
  dino: () => (
    <>
      <rect width={400} height={260} fill="#DDF2B5" />
      <circle cx={332} cy={46} r={30} fill="#FFF0A8" />
      <circle cx={332} cy={46} r={20} fill="#FFD34D" />
      <Cloud x={232} y={40} s={0.9} o={0.8} />
      <path d="M0 172C40 142 90 152 130 167C180 137 240 142 290 160C330 142 370 147 400 160V260H0Z" fill="#BFE38A" />
      {/* Vulkan */}
      <Puffs pts={[[98, 66, 12], [112, 46, 16], [96, 28, 12], [120, 24, 10]]} fill="#FFFDF5" sw={2} o={0.95} />
      <path d="M14 204L78 92C86 84 108 84 116 92L182 204Z" fill="#B07A5E" {...thin} />
      <path d="M116 92L182 204H146L106 100Z" fill="#7F5440" opacity={0.45} />
      <path d="M78 92C86 84 108 84 116 92L124 106C118 116 113 101 107 112C103 126 96 105 90 114C86 124 79 106 71 105Z" fill="#F2743B" {...thin} />
      <path d="M84 96C90 92 98 92 104 94" stroke="#FFD34D" strokeWidth={3} strokeLinecap="round" fill="none" />
      {/* Dschungel */}
      <path d="M0 198C60 182 120 202 200 196C280 190 340 202 400 192V260H0Z" fill="#9AD13B" />
      <Palm x={350} y={112} h={96} lean={-6} />
      <Palm x={30} y={150} h={60} s={0.75} lean={6} />
      <path d="M0 234C80 224 160 242 240 234C300 228 360 238 400 232V260H0Z" fill="#6FB02A" />
      {/* Dinosaurier */}
      <Tube d="M184 196V228" w={15} fill="#3F9A5A" />
      <Tube d="M238 196V228" w={15} fill="#3F9A5A" />
      <path d="M240 166C252 136 262 110 284 86" fill="none" stroke={INK} strokeWidth={35} strokeLinecap="round" />
      <ellipse cx={205} cy={178} rx={60} ry={38} fill="#4FB86E" {...ink} />
      <path d="M176 150C125 158 92 190 72 226C100 214 135 214 176 208Z" fill="#4FB86E" />
      <path d="M168 148.5C125 158 92 190 72 226C100 214 135 214 170 208.5" fill="none" {...ink} />
      <path d="M158 190C180 216 236 216 258 188C238 203 186 205 158 190Z" fill="#B6ECA6" />
      <ellipse cx={294} cy={76} rx={27} ry={19} transform="rotate(-14 294 76)" fill="#4FB86E" {...ink} />
      <path d="M240 166C252 136 262 110 284 86" fill="none" stroke="#4FB86E" strokeWidth={28} strokeLinecap="round" />
      <Tube d="M166 200V233" w={17} fill="#4FB86E" />
      <Tube d="M222 200V233" w={17} fill="#4FB86E" />
      <path d="M160 238h3M166 239h3M216 238h3M222 239h3" {...detail} strokeWidth={1.8} />
      <circle cx={188} cy={158} r={6.5} fill="#3F9A5A" />
      <circle cx={211} cy={151} r={5} fill="#3F9A5A" />
      <circle cx={231} cy={160} r={4} fill="#3F9A5A" />
      <circle cx={254} cy={134} r={4} fill="#3F9A5A" />
      <circle cx={266} cy={112} r={3} fill="#3F9A5A" />
      <g transform="rotate(-14 294 76)">
        <Eye x={300} y={70} r={3.2} />
        <circle cx={316} cy={72} r={1.5} fill={INK} />
        <path d="M296 85C303 90 311 89 317 83" {...detail} />
        <Cheek x={291} y={82} />
      </g>
      <Shine d="M176 156C184 150 194 147 204 147" o={0.35} />
      {/* Ei */}
      <ellipse cx={118} cy={232} rx={11} ry={14} fill="#FFF8EA" {...thin} />
      <circle cx={114} cy={228} r={2.4} fill="#F2743B" />
      <circle cx={122} cy={236} r={2} fill="#F2743B" />
      <circle cx={120} cy={224} r={1.6} fill="#F2743B" />
      <Fern x={34} y={266} s={1.15} />
      <Fern x={372} y={268} s={1.05} />
      <Fern x={296} y={272} s={0.7} fill="#3FA65A" />
      <path d="M226 62q6-6 12 0q6-6 12 0M252 84q5-5 10 0q5-5 10 0" {...detail} strokeWidth={2} opacity={0.5} />
    </>
  ),

  // ───────────── Weltraum ─────────────
  weltraum: () => (
    <>
      <rect width={400} height={260} fill="#2A2C6E" />
      <ellipse cx={300} cy={96} rx={130} ry={62} transform="rotate(-20 300 96)" fill="#3B3D8F" />
      <ellipse cx={90} cy={170} rx={110} ry={50} transform="rotate(-14 90 170)" fill="#34367F" />
      <ellipse cx={318} cy={84} rx={70} ry={30} transform="rotate(-20 318 84)" fill="#5B43B8" opacity={0.45} />
      {SPACE_STARS.map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.9} />
      ))}
      <Sparkle x={150} y={70} s={0.9} />
      <Sparkle x={282} y={150} s={0.7} fill="#fff" />
      <Sparkle x={36} y={62} s={0.6} fill="#fff" />
      <Sparkle x={366} y={186} s={0.8} />
      <Sparkle x={246} y={52} s={0.55} />
      {/* Ringplanet */}
      <g transform="translate(88 82) rotate(-18)">
        <Tube d="M-62 0A62 15 0 0 1 62 0" w={6} fill="#FFD34D" o={2.5} />
        <circle r={37} fill="#FF8FA8" {...ink} />
        <path d="M-33-10C-10 0 14 0 34-9" stroke="#F2495C" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />
        <path d="M-30 12C-8 20 14 20 31 12" stroke="#FFC2C9" strokeWidth={6} fill="none" strokeLinecap="round" />
        <Shine d="M-24-18C-20-24-13-28-6-29" />
        <Tube d="M-62 0A62 15 0 0 0 62 0" w={6} fill="#FFD34D" o={2.5} />
      </g>
      {/* kleiner Planet */}
      <circle cx={344} cy={50} r={17} fill="#19B5AE" {...thin} />
      <circle cx={338} cy={45} r={4} fill="#0C827D" opacity={0.6} />
      <circle cx={350} cy={56} r={3} fill="#0C827D" opacity={0.6} />
      <circle cx={372} cy={72} r={4.5} fill="#FFF8EA" {...thin} strokeWidth={2} />
      {/* Mondboden */}
      <path d="M0 230C70 206 150 213 220 223C290 233 350 216 400 223V260H0Z" fill="#5B43B8" {...thin} />
      <ellipse cx={70} cy={240} rx={20} ry={6} fill="#4A35A0" />
      <ellipse cx={176} cy={246} rx={13} ry={4} fill="#4A35A0" />
      <ellipse cx={330} cy={242} rx={22} ry={6} fill="#4A35A0" />
      <ellipse cx={256} cy={250} rx={9} ry={3} fill="#4A35A0" />
      {/* Rakete */}
      <g transform="translate(198 120) rotate(32)">
        <Puffs pts={[[0, 96, 9], [-7, 112, 12], [6, 128, 15]]} fill="#E3DEFF" sw={2} />
        <path d="M-12 38C-15 58-5 64 0 82C5 64 15 58 12 38Z" fill="#FFB52E" {...thin} />
        <path d="M-6 40C-7 52-2 56 0 66C2 56 7 52 6 40Z" fill="#FFE27A" />
        <path d="M-19 12L-40 44L-19 36Z" fill="#F2495C" {...ink} />
        <path d="M19 12L40 44L19 36Z" fill="#F2495C" {...ink} />
        <path d="M0-62C22-42 27 0 20 38H-20C-27 0-22-42 0-62Z" fill="#FFF8EA" {...ink} />
        <path d="M0-62C9-53.5 15-43 18.500-31H-18.500C-15-43-9-53.500 0-62Z" fill="#F2495C" {...ink} />
        <path d="M-21 26H21L20 38H-20Z" fill="#19B5AE" {...thin} />
        <circle cx={0} cy={-6} r={11} fill="#6FC4EE" {...ink} />
        <path d="M-6-9A7 7 0 0 1 0-13" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        <path d="M12-20C15-8 16 6 14 20" stroke="#E8DFC8" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {/* Astronaut */}
      <g transform="translate(322 168) rotate(10)">
        <rect x={-18} y={-6} width={36} height={32} rx={9} fill="#C9CCE8" {...ink} />
        <Tube d="M-8 24V42" w={11} fill="#FFF8EA" />
        <Tube d="M8 24V42" w={11} fill="#FFF8EA" />
        <Tube d="M-14 5C-24 1-30-9-32-19" w={10} fill="#FFF8EA" />
        <Tube d="M14 8C22 12 26 19 26 27" w={10} fill="#FFF8EA" />
        <rect x={-15} y={-3} width={30} height={31} rx={10} fill="#FFF8EA" {...ink} />
        <rect x={-8} y={9} width={16} height={10} rx={3} fill="#19B5AE" {...thin} strokeWidth={2} />
        <circle cx={-3.5} cy={14} r={1.5} fill="#FFD34D" />
        <circle cx={3.5} cy={14} r={1.5} fill="#F2495C" />
        <circle cx={-32} cy={-21} r={6} fill="#FFD34D" {...thin} />
        <circle cx={26} cy={29} r={6} fill="#FFD34D" {...thin} />
        <ellipse cx={-8} cy={44} rx={7} ry={4.5} fill="#F2495C" {...thin} />
        <ellipse cx={8} cy={44} rx={7} ry={4.5} fill="#F2495C" {...thin} />
        <circle cx={0} cy={-21} r={20} fill="#FFF8EA" {...ink} />
        <rect x={-14} y={-32} width={28} height={21} rx={10} fill="#6FC4EE" {...thin} />
        <circle cx={-5.500} cy={-22} r={2.3} fill={INK} />
        <circle cx={5.500} cy={-22} r={2.3} fill={INK} />
        <path d="M-4-17C-1-14.500 1-14.500 4-17" {...detail} strokeWidth={1.8} />
        <path d="M-9-28C-6-30-2-30.500 2-30" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.8} />
      </g>
    </>
  ),

  // ───────────── Pirateninsel ─────────────
  piraten: () => (
    <>
      <rect width={400} height={260} fill="#BFE8F5" />
      <circle cx={56} cy={46} r={32} fill="#FFF0A8" />
      <circle cx={56} cy={46} r={22} fill="#FFD34D" />
      <Cloud x={262} y={46} s={1.1} />
      <Cloud x={346} y={84} s={0.7} o={0.85} />
      <path d="M290 40q5-5 10 0q5-5 10 0M318 58q4-4 8 0q4-4 8 0" {...detail} strokeWidth={2} opacity={0.55} />
      <path d="M0 152C40 146 80 156 120 150C170 144 220 156 270 150C320 144 360 154 400 148V260H0Z" fill="#5FD3CB" />
      {/* Insel */}
      <path d="M236 204C258 164 340 152 400 180V218H236Z" fill="#FFE2A3" {...thin} />
      <path d="M262 186C290 170 330 166 360 172" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.5} />
      <Palm x={352} y={96} h={84} lean={-8} />
      {/* Schatztruhe */}
      <path d="M278 170C276 152 306 146 312 162Z" fill="#8A5A3C" {...thin} />
      <circle cx={289} cy={166} r={5} fill="#FFD34D" {...thin} strokeWidth={2} />
      <circle cx={299} cy={164} r={5} fill="#FFD34D" {...thin} strokeWidth={2} />
      <circle cx={307} cy={168} r={5} fill="#FFD34D" {...thin} strokeWidth={2} />
      <circle cx={294} cy={170} r={5} fill="#FFB52E" {...thin} strokeWidth={2} />
      <rect x={276} y={170} width={38} height={24} rx={4} fill="#A9643A" {...ink} />
      <path d="M276 180H314" {...detail} />
      <rect x={290} y={175} width={10} height={11} rx={2} fill="#FFD34D" {...thin} strokeWidth={2} />
      <Sparkle x={318} y={150} s={0.8} />
      <Sparkle x={272} y={156} s={0.55} fill="#fff" />
      {/* Schiff */}
      <Tube d="M232 152L264 138" w={4} fill="#7A4A2A" o={2.5} />
      <Tube d="M156 156V46" w={6} fill="#7A4A2A" o={2.5} />
      <path d="M157 46V28L186 35L157 43Z" fill="#F2495C" {...thin} />
      <path d="M108 66C132 76 182 76 206 66C197 96 197 116 206 142C182 150 132 150 108 142C117 116 117 96 108 66Z" fill="#FFF8EA" {...ink} />
      <path d="M196 72C190 98 190 118 196 140" stroke="#E8DFC8" strokeWidth={5} fill="none" strokeLinecap="round" />
      <circle cx={157} cy={108} r={16} fill="#FFB52E" {...thin} />
      <path d="M157 92C158 84 164 81 170 83C168 89 163 92 157 92Z" fill="#6DBE45" {...thin} strokeWidth={2} />
      <circle cx={151} cy={106} r={2.2} fill={INK} />
      <circle cx={163} cy={106} r={2.2} fill={INK} />
      <path d="M151 113C155 117 159 117 163 113" {...detail} strokeWidth={1.8} />
      <path d="M72 150C80 184 96 200 118 202H198C220 200 236 180 244 146C204 157 118 160 72 150Z" fill="#A9643A" {...ink} />
      <path d="M78 164C120 173 200 171 238 160" stroke="#FFD34D" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M86 180C124 187 196 186 228 177" {...detail} strokeWidth={1.8} opacity={0.5} />
      <circle cx={120} cy={184} r={5} fill="#FFE27A" {...thin} strokeWidth={2} />
      <circle cx={156} cy={186} r={5} fill="#FFE27A" {...thin} strokeWidth={2} />
      <circle cx={192} cy={184} r={5} fill="#FFE27A" {...thin} strokeWidth={2} />
      {/* Meer vorn */}
      <path d="M0 196C30 186 50 204 80 194C110 184 130 204 160 194C190 184 210 204 240 196C270 188 290 206 320 198C350 190 372 204 400 196V260H0Z" fill="#19B5AE" {...thin} />
      <path d="M20 214q10-7 20 0q10 7 20 0M170 216q10-7 20 0q10 7 20 0M300 218q10-7 20 0q10 7 20 0" stroke="#B5ECE8" strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d="M0 240C50 230 100 246 150 238C210 230 260 246 310 238C350 232 380 240 400 236V260H0Z" fill="#0E9A94" />
      {/* Schatzkarte */}
      <g transform="translate(330 226) rotate(-7)">
        <path d="M-50-24C-30-30 22-20 50-26L54 22C30 28-22 18-52 24Z" fill="#FFEFC2" {...ink} />
        <path d="M-40-12C-34-18-26-16-24-10C-22-4-32-2-38-4Z" fill="#9AD13B" opacity={0.8} />
        <path d="M-36 12C-20 2-4 14 8 4C16-3 22-6 30-8" {...detail} strokeWidth={2} strokeDasharray="1 6" />
        <path d="M27-15L39-3M39-15L27-3" stroke="#F2495C" strokeWidth={4} strokeLinecap="round" fill="none" />
        <path d="M-12-14q4-4 8 0q4-4 8 0" {...detail} strokeWidth={1.6} opacity={0.5} />
      </g>
    </>
  ),

  // ───────────── Unterwasserwelt ─────────────
  unterwasser: () => (
    <>
      <rect width={400} height={260} fill="#A8E3EE" />
      <path d="M0 78C60 66 120 88 200 76C280 64 340 86 400 74V260H0Z" fill="#7CD0E6" />
      <path d="M0 160C70 146 140 170 210 158C280 146 340 168 400 156V260H0Z" fill="#4FB3DA" />
      <path d="M60 0H110L50 260H-30Z" fill="#fff" opacity={0.16} />
      <path d="M190 0H226L196 260H130Z" fill="#fff" opacity={0.13} />
      <path d="M300 0H360L370 260H290Z" fill="#fff" opacity={0.12} />
      <path d="M-10 260C-6 200 20 176 52 186C76 194 80 230 86 260Z" fill="#1E8FC4" opacity={0.6} />
      <path d="M310 260C314 206 344 180 376 188C400 194 408 226 410 260Z" fill="#1E8FC4" opacity={0.6} />
      {/* Seegras */}
      <Tube d="M22 240C12 220 30 206 20 186C14 174 22 164 24 156" w={7} fill="#3FA65A" o={2.5} />
      <Tube d="M176 240C186 224 168 212 178 196" w={6} fill="#3FA65A" o={2.5} />
      <Tube d="M384 240C376 224 390 212 382 196" w={6} fill="#5DBB63" o={2.5} />
      {/* Meeresboden */}
      <path d="M0 228C60 212 120 230 200 224C270 218 340 232 400 220V260H0Z" fill="#F5E2B8" {...thin} />
      <circle cx={150} cy={244} r={2} fill="#D9BF86" />
      <circle cx={250} cy={240} r={2} fill="#D9BF86" />
      <circle cx={292} cy={250} r={2} fill="#D9BF86" />
      <circle cx={36} cy={248} r={2} fill="#D9BF86" />
      {/* Korallen */}
      <Tube d="M62 234V196M62 214C50 206 46 194 46 182M62 220C76 212 80 200 80 188M62 198C58 188 62 178 68 170" w={9} fill="#FF7F6A" />
      <path d="M92 236C88 214 104 200 120 204C138 208 142 226 138 238Z" fill="#B58AE8" {...ink} />
      <path d="M104 232C102 222 106 214 114 212M118 234C120 224 126 220 130 222" {...detail} strokeWidth={1.8} opacity={0.6} />
      <Tube d="M340 236V206M354 236V196M368 236V212" w={10} fill="#FFD34D" />
      <ellipse cx={340} cy={206} rx={3} ry={1.6} fill={INK} opacity={0.5} />
      <ellipse cx={354} cy={196} rx={3} ry={1.6} fill={INK} opacity={0.5} />
      <ellipse cx={368} cy={212} rx={3} ry={1.6} fill={INK} opacity={0.5} />
      <Tube d="M264 238V214M264 226C256 220 254 212 254 206M264 230C272 224 276 216 276 208" w={6} fill="#FF9DB0" o={2.5} />
      <Star x={196} y={240} r={11} fill="#FF7F6A" />
      {/* Delfin */}
      <g transform="translate(168 96) rotate(-14) scale(1.08)">
        <path d="M-66 4C-82-8-95-12-102-20C-100-5-95 2-86 6C-95 12-100 20-100 30C-89 23-76 15-66 9Z" fill="#4F8FD6" {...ink} />
        <path d="M-4-24C-8-41-20-48-30-48C-23-40-22-31-22-21Z" fill="#4F8FD6" {...ink} />
        <path d="M-70 5C-50-23 10-31 50-12C60-8 70-5 82 0C72 6 62 8 52 9C20 23-30 21-70 5Z" fill="#4F8FD6" {...ink} />
        <path d="M-58 9C-28 19 20 20 52 9C60 7.500 68 6 76 2C40 6-10 10-58 9Z" fill="#D8EEFA" />
        <path d="M16 12C12 27 2 35-8 35C-3 27-1 19 0 13Z" fill="#3B78BF" {...thin} />
        <Eye x={46} y={-5} r={3} />
        <path d="M56 5C63 4 70 3 77 1" {...detail} strokeWidth={1.8} />
        <Cheek x={38} y={2} r={3.5} />
        <Shine d="M-34-13C-18-21 6-22 24-17" o={0.4} />
      </g>
      {/* Schildkröte */}
      <g transform="translate(284 164) rotate(6)">
        <ellipse cx={-22} cy={20} rx={16} ry={7} transform="rotate(28 -22 20)" fill="#A6DC7A" {...thin} />
        <ellipse cx={20} cy={22} rx={18} ry={7.5} transform="rotate(-32 20 22)" fill="#A6DC7A" {...thin} />
        <ellipse cx={-28} cy={-16} rx={14} ry={6} transform="rotate(-28 -28 -16)" fill="#A6DC7A" {...thin} />
        <path d="M-36 2L-47 5L-36 9Z" fill="#A6DC7A" {...thin} />
        <circle cx={42} cy={-8} r={14} fill="#A6DC7A" {...ink} />
        <ellipse cx={0} cy={0} rx={36} ry={26} fill="#3FA65A" {...ink} />
        <path d="M-12-12L0-17L12-12L12 8L0 14L-12 8Z" fill="#6DC872" {...thin} strokeWidth={2} />
        <path d="M-12-12L-24-18M12-12L24-18M12 8L26 14M-12 8L-26 14M0-17V-26M0 14V26" {...detail} strokeWidth={2} />
        <Eye x={46} y={-11} r={2.6} />
        <path d="M43-2C46 0 50 0 53-3" {...detail} strokeWidth={1.8} />
        <Cheek x={40} y={-4} r={3} />
      </g>
      <Fish x={150} y={162} s={1} fill="#FF9F45" fin="#F2743B" stripes />
      <Fish x={58} y={166} s={0.8} fill="#FFD34D" fin="#FFB52E" flip />
      <Fish x={342} y={96} s={0.85} fill="#FF9DB0" fin="#F2495C" flip />
      <Fish x={214} y={200} s={0.6} fill="#B5ECE8" fin="#19B5AE" />
      <Fish x={236} y={188} s={0.5} fill="#B5ECE8" fin="#19B5AE" />
      <Bubble x={254} y={52} r={7} />
      <Bubble x={266} y={30} r={4} />
      <Bubble x={90} y={104} r={5} />
      <Bubble x={98} y={84} r={3} />
      <Bubble x={372} y={140} r={5} />
      <Bubble x={30} y={60} r={6} />
      <Bubble x={150} y={30} r={3.5} />
    </>
  ),

  // ───────────── Zauberwelt ─────────────
  zauber: () => (
    <>
      <rect width={400} height={260} fill="#E2D4FA" />
      <circle cx={318} cy={50} r={34} fill="#F3ECFF" />
      <circle cx={318} cy={50} r={24} fill="#FFF3C4" />
      <circle cx={329} cy={43} r={21} fill="#F3ECFF" />
      {/* Wald hinten */}
      <path d="M-10 210L24 70Q30 56 36 70L70 210ZM60 210L96 96Q102 84 108 96L140 210ZM150 210L182 60Q188 46 194 60L226 210ZM232 210L262 104Q268 92 274 104L304 210ZM330 210L362 82Q368 70 374 82L410 210Z" fill="#CDBBF4" />
      <path d="M26 214L62 112Q68 100 74 112L108 214ZM196 214L228 120Q234 108 240 120L272 214ZM286 214L318 128Q324 116 330 128L362 214Z" fill="#B49AEC" />
      {/* Boden */}
      <path d="M0 202C80 188 160 206 240 198C310 192 360 202 400 196V260H0Z" fill="#8A63D2" {...thin} />
      {/* rahmende Bäume */}
      <path d="M-6 260C4 200 2 150-4 96L34 100C30 150 34 200 46 260Z" fill="#5F3FA6" {...thin} />
      <Puffs pts={[[8, 70, 30], [44, 52, 24], [-6, 30, 26], [38, 96, 16]]} fill="#6FAF8C" sw={2.5} />
      <path d="M406 260C398 210 398 170 404 120L374 124C378 170 376 214 366 260Z" fill="#5F3FA6" {...thin} />
      <Puffs pts={[[394, 98, 28], [366, 116, 18], [404, 60, 22]]} fill="#6FAF8C" sw={2.5} />
      {/* Kessel */}
      <path d="M100 214C92 222 98 236 108 232C112 244 124 242 126 232C132 242 146 238 144 226C152 222 150 212 142 212Z" fill="#F2743B" {...thin} />
      <path d="M112 222C112 230 120 234 124 226C128 232 136 230 134 222Z" fill="#FFD34D" />
      <Tube d="M92 206L86 222M150 206L156 222" w={5} fill="#3B3470" o={2.5} />
      <path d="M82 164C76 198 94 218 121 218C148 218 166 198 160 164Z" fill="#3B3470" {...ink} />
      <ellipse cx={121} cy={164} rx={42} ry={10} fill="#514899" {...ink} />
      <ellipse cx={121} cy={164} rx={33} ry={6} fill="#7EDB8E" {...thin} strokeWidth={2} />
      <path d="M94 184C94 196 100 206 110 210" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.3} />
      <circle cx={108} cy={146} r={6.5} fill="#7EDB8E" {...thin} strokeWidth={2} />
      <circle cx={130} cy={132} r={9} fill="#7EDB8E" {...thin} strokeWidth={2} />
      <circle cx={114} cy={112} r={5.500} fill="#B8F0C0" {...thin} strokeWidth={2} />
      <circle cx={136} cy={102} r={4} fill="#B8F0C0" {...thin} strokeWidth={2} />
      <circle cx={127} cy={129} r={2} fill="#fff" opacity={0.8} />
      <Sparkle x={100} y={96} s={0.7} />
      <Sparkle x={148} y={80} s={0.9} fill="#fff" />
      {/* Drache */}
      <Tube d="M304 204C334 210 354 194 348 172C345 160 333 160 330 170" w={12} fill="#5CCB78" />
      <path d="M320 174L329 156L340 173Z" fill="#F2743B" {...thin} />
      <path d="M266 152C244 120 216 116 200 128C212 132 217 141 215 151C227 147 237 151 241 162C249 155 258 155 266 161Z" fill="#19B5AE" {...ink} />
      <path d="M306 152C328 120 356 116 372 128C360 132 355 141 357 151C345 147 335 151 331 162C323 155 314 155 306 161Z" fill="#19B5AE" {...ink} />
      <path d="M262 150C250 138 236 132 218 130M310 150C322 138 336 132 354 130" {...detail} strokeWidth={1.8} opacity={0.5} />
      <path d="M267 92L259 70L277 84Z" fill="#FFF0A8" {...thin} />
      <path d="M305 92L313 70L295 84Z" fill="#FFF0A8" {...thin} />
      <path d="M278 86L286 70L294 86Z" fill="#F2743B" {...thin} />
      <path d="M286 142C309 142 323 166 323 191C323 209 307 219 286 219C265 219 249 209 249 191C249 166 263 142 286 142Z" fill="#5CCB78" {...ink} />
      <path d="M286 160C300 160 308 176 308 193C308 206 299 212 286 212C273 212 264 206 264 193C264 176 272 160 286 160Z" fill="#FFF0A8" {...thin} strokeWidth={2.2} />
      <path d="M268 180C280 184 292 184 304 180M266 193C279 197 293 197 306 193M270 204C280 207 292 207 302 204" {...detail} strokeWidth={1.6} opacity={0.5} />
      <Tube d="M256 172C249 178 249 187 254 192" w={8} fill="#5CCB78" o={3} />
      <Tube d="M316 172C323 178 323 187 318 192" w={8} fill="#5CCB78" o={3} />
      <ellipse cx={267} cy={218} rx={14} ry={7.500} fill="#5CCB78" {...ink} />
      <ellipse cx={305} cy={218} rx={14} ry={7.500} fill="#5CCB78" {...ink} />
      <ellipse cx={286} cy={112} rx={36} ry={30} fill="#5CCB78" {...ink} />
      <ellipse cx={286} cy={125} rx={22} ry={13} fill="#9BE5AA" />
      <Eye x={270} y={106} r={3.8} />
      <Eye x={302} y={106} r={3.8} />
      <circle cx={280} cy={121} r={1.7} fill={INK} />
      <circle cx={292} cy={121} r={1.7} fill={INK} />
      <path d="M276 129C282 135 290 135 296 129" {...detail} />
      <Cheek x={262} y={118} r={4.5} />
      <Cheek x={310} y={118} r={4.5} />
      <Shine d="M262 96C266 90 272 87 279 86" o={0.4} />
      {/* Zauberbuch */}
      <path d="M148 244L200 252L252 244V218L200 226L148 218Z" fill="#F2495C" {...ink} />
      <path d="M154 239L200 246V222C184 214 168 212 154 214Z" fill="#FFF8EA" {...thin} />
      <path d="M246 239L200 246V222C216 214 232 212 246 214Z" fill="#FFF8EA" {...thin} />
      <path d="M162 222C172 222 182 224 192 228M162 230C172 230 182 232 192 236M210 228C218 224 228 222 238 222" {...detail} strokeWidth={1.6} opacity={0.45} />
      <Star x={225} y={233} r={6} sw={1.8} />
      <Sparkle x={200} y={200} s={0.9} />
      <Sparkle x={182} y={180} s={0.6} fill="#7EDB8E" />
      <Sparkle x={220} y={170} s={0.7} fill="#fff" />
      {/* Trankflaschen */}
      <path d="M56 222V212H68V222C78 226 82 234 80 242C78 250 46 250 44 242C42 234 46 226 56 222Z" fill="#B5ECE8" {...thin} />
      <path d="M47 238C50 232 74 232 77 238C78 247 46 247 47 238Z" fill="#19B5AE" />
      <rect x={55} y={206} width={14} height={7} rx={2} fill="#C98A55" {...thin} strokeWidth={2} />
      {/* Pilze */}
      <path d="M338 246V232H348V246Z" fill="#FFF8EA" {...thin} />
      <path d="M326 234C326 220 360 220 360 234Z" fill="#F2495C" {...thin} />
      <circle cx={336} cy={228} r={2.2} fill="#fff" />
      <circle cx={348} cy={229} r={2.6} fill="#fff" />
      <path d="M362 250V241H369V250Z" fill="#FFF8EA" {...thin} strokeWidth={2} />
      <path d="M355 242C355 232 376 232 376 242Z" fill="#F2495C" {...thin} strokeWidth={2} />
      {/* Glühwürmchen */}
      <circle cx={170} cy={110} r={3} fill="#FFF3A0" />
      <circle cx={226} cy={84} r={2.4} fill="#FFF3A0" />
      <circle cx={72} cy={150} r={2.4} fill="#FFF3A0" />
      <circle cx={196} cy={140} r={2} fill="#7EDB8E" />
      <circle cx={352} cy={176} r={2.6} fill="#FFF3A0" />
      <Sparkle x={236} y={40} s={0.6} fill="#fff" />
      <Sparkle x={150} y={36} s={0.5} fill="#fff" />
    </>
  ),

  // ───────────── Superhelden ─────────────
  helden: () => (
    <>
      <rect width={400} height={260} fill="#FFE08A" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        const b = ((i * 30 + 15) * Math.PI) / 180;
        const p = (t: number) => `${(200 + Math.cos(t) * 420).toFixed(1)} ${(128 + Math.sin(t) * 420).toFixed(1)}`;
        return <path key={i} d={`M200 128L${p(a)}L${p(b)}Z`} fill="#FFF0BC" />;
      })}
      <circle cx={200} cy={128} r={92} fill="#FFF6D8" />
      <circle cx={200} cy={128} r={70} fill="#fff" opacity={0.7} />
      <Cloud x={62} y={120} s={1} />
      <Cloud x={344} y={132} s={0.9} />
      {/* Skyline hinten */}
      <path d="M0 260V178H26V156H58V190H84V140H112V182H136V166H160V260ZM240 260V170H262V148H292V186H316V134H346V176H372V158H400V260Z" fill="#F7A08E" />
      {/* Skyline vorn */}
      <path d="M-4 264V206H30V184H70V214H104V196H146V264ZM254 264V200H288V214H322V180H362V208H404V264Z" fill="#F2495C" {...thin} />
      {[
        [38, 194], [52, 194], [38, 210], [52, 210], [112, 206], [128, 206], [112, 222], [128, 222], [12, 218],
        [330, 190], [346, 190], [330, 206], [346, 206], [264, 212], [264, 228], [376, 220], [300, 226], [78, 226],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={8} height={9} rx={1.5} fill="#FFE08A" />
      ))}
      <path d="M140 264V212H260V264Z" fill="#BF2940" {...ink} />
      <path d="M134 212H266" {...ink} strokeWidth={7} />
      <path d="M134 212H266" stroke="#F2495C" strokeWidth={3} strokeLinecap="round" />
      {[160, 184, 208, 232].map((x) => (
        <rect key={x} x={x} y={226} width={10} height={12} rx={2} fill="#FFE08A" />
      ))}
      {/* Blitze */}
      <path transform="translate(70 34) rotate(8)" d="M0 0L-16 30H-3L-12 58L20 20H6L16 0Z" fill="#FFD34D" {...ink} />
      <path transform="translate(322 40) rotate(-10) scale(0.9)" d="M0 0L-16 30H-3L-12 58L20 20H6L16 0Z" fill="#FFD34D" {...ink} />
      <Star x={118} y={58} r={8} fill="#fff" sw={2} />
      <Star x={290} y={112} r={6} fill="#fff" sw={2} />
      <Star x={104} y={164} r={5} fill="#fff" sw={1.8} />
      {/* Held */}
      <path d="M186 112C150 122 128 160 116 204C138 192 152 198 168 208C176 180 186 152 198 130Z" fill="#F2495C" {...ink} />
      <path d="M214 114C232 126 240 150 244 178C234 173 228 175 222 182L210 132Z" fill="#F2495C" {...ink} />
      <path d="M150 150C140 166 132 184 126 196" {...detail} strokeWidth={2} opacity={0.4} />
      <Tube d="M192 158L186 198" w={12} fill="#2F6BE0" />
      <Tube d="M208 158L216 198" w={12} fill="#2F6BE0" />
      <ellipse cx={183} cy={205} rx={11} ry={6.500} fill="#F2495C" {...ink} />
      <ellipse cx={219} cy={205} rx={11} ry={6.500} fill="#F2495C" {...ink} />
      <path d="M180 114C180 106 220 106 220 114L215 162C205 168 195 168 185 162Z" fill="#2F6BE0" {...ink} />
      <path d="M184 150C195 155 205 155 216 150L215 159C205 164 195 164 185 159Z" fill="#FFD34D" {...thin} strokeWidth={2.2} />
      <circle cx={200} cy={130} r={11} fill="#fff" {...thin} strokeWidth={2.2} />
      <Star x={200} y={130.500} r={7.500} sw={1.8} />
      <Tube d="M184 118C170 126 168 138 181 146" w={10} fill="#2F6BE0" />
      <circle cx={183} cy={147} r={6.500} fill="#F2495C" {...thin} />
      <Tube d="M216 118C232 108 240 90 242 72" w={10} fill="#2F6BE0" />
      <circle cx={243} cy={64} r={9} fill="#F2495C" {...ink} />
      <circle cx={200} cy={84} r={25} fill="#FFD3A8" {...ink} />
      <path d="M176 80C176 58 196 52 210 56C222 59 228 70 225 82C217 71 207 68 198 72C192 66 183 70 176 80Z" fill="#7A4A2A" {...thin} />
      <path d="M176 84C186 78 214 78 224 84C224 94 216 98 207 94C203 92 197 92 193 94C184 98 176 94 176 84Z" fill="#2F6BE0" {...thin} />
      <ellipse cx={189} cy={87} rx={5} ry={4} fill="#fff" />
      <ellipse cx={211} cy={87} rx={5} ry={4} fill="#fff" />
      <circle cx={190} cy={87.500} r={2.2} fill={INK} />
      <circle cx={210} cy={87.500} r={2.2} fill={INK} />
      <path d="M192 99C197 104 203 104 208 99" {...detail} strokeWidth={2} />
      <Cheek x={181} y={98} r={3.5} />
      <Cheek x={219} y={98} r={3.5} />
    </>
  ),

  // ───────────── Eiswelt ─────────────
  eis: () => (
    <>
      <rect width={400} height={260} fill="#7FC8EE" />
      <rect width={400} height={70} fill="#6BB6E6" />
      {/* Nordlichter */}
      <path d="M-10 60C50 10 110 70 170 36C230 4 290 60 350 28C376 14 396 20 410 26V58C380 44 350 56 320 66C270 84 230 40 180 66C120 98 60 46-10 92Z" fill="#58D6B0" opacity={0.85} />
      <path d="M-10 96C60 60 120 104 180 76C240 48 300 92 410 60V84C320 112 250 76 190 100C120 128 60 88-10 122Z" fill="#7B6CE0" opacity={0.6} />
      <path d="M-10 40C40 4 100 44 160 20C220-4 280 34 340 10C370-2 394 4 410 8V22C380 14 360 20 334 30C280 50 226 14 168 38C104 64 50 26-10 62Z" fill="#B5ECE8" opacity={0.7} />
      {[[40, 20], [120, 12], [214, 54], [296, 14], [372, 44], [84, 130], [330, 110], [20, 108]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.6} fill="#fff" />
      ))}
      <Sparkle x={262} y={104} s={0.6} fill="#fff" />
      <Sparkle x={150} y={118} s={0.5} fill="#fff" />
      {/* Eisberge */}
      <path d="M-10 176L40 100L74 140L112 84L170 176Z" fill="#CFEBFA" {...thin} strokeWidth={2} />
      <path d="M40 100L56 119L44 126L34 118L26 122ZM112 84L132 116L120 112L110 122L98 108Z" fill="#fff" />
      <path d="M190 176L236 112L262 150L282 128L316 176Z" fill="#B9DFF6" />
      <path d="M236 112L250 132L238 130L230 138L224 130Z" fill="#fff" opacity={0.9} />
      {/* Schnee */}
      <path d="M0 172C70 158 140 174 210 166C280 158 340 172 400 162V260H0Z" fill="#F4FBFF" {...thin} />
      <path d="M150 184C190 176 230 180 262 176M20 196C40 190 60 190 74 192" stroke="#D5ECF8" strokeWidth={4} fill="none" strokeLinecap="round" />
      {/* Iglu */}
      <path d="M274 184C274 138 366 138 366 184Z" fill="#fff" {...ink} />
      <path d="M278 168H362M290 152H350M300 168V184M344 168V184M306 152V168M334 152V168M320 141V152" {...detail} strokeWidth={1.8} opacity={0.4} />
      <path d="M306 184V168C306 154 334 154 334 168V184Z" fill="#3B4A86" {...thin} />
      <path d="M352 156C356 164 358 172 358 180" stroke="#D5ECF8" strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* Eisloch */}
      <ellipse cx={208} cy={242} rx={36} ry={9} fill="#7FC8EE" {...thin} />
      <path d="M190 242q6-4 12 0q6 4 12 0" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" />
      {/* Eisbär */}
      <circle cx={84} cy={116} r={10} fill="#fff" {...ink} />
      <circle cx={136} cy={116} r={10} fill="#fff" {...ink} />
      <circle cx={84} cy={117} r={4.500} fill="#FFC2C9" />
      <circle cx={136} cy={117} r={4.500} fill="#FFC2C9" />
      <path d="M66 232C56 192 78 160 110 160C142 160 164 192 154 232Z" fill="#fff" {...ink} />
      <path d="M138 172C152 188 156 210 152 230H134C142 210 144 190 138 172Z" fill="#E1EFF8" />
      <ellipse cx={80} cy={232} rx={15} ry={8.500} fill="#fff" {...ink} />
      <ellipse cx={140} cy={232} rx={15} ry={8.500} fill="#fff" {...ink} />
      <path d="M90 184C80 196 80 210 92 216M130 184C140 196 140 210 128 216" fill="none" {...ink} strokeWidth={3} />
      <ellipse cx={110} cy={138} rx={32} ry={27} fill="#fff" {...ink} />
      <ellipse cx={110} cy={148} rx={15} ry={11} fill="#E1EFF8" />
      <ellipse cx={110} cy={143} rx={5.500} ry={4} fill={INK} />
      <path d="M110 147V151M104 153C107 156 113 156 116 153" {...detail} strokeWidth={2} />
      <Eye x={97} y={133} r={3} />
      <Eye x={123} y={133} r={3} />
      <Cheek x={89} y={144} r={4} />
      <Cheek x={131} y={144} r={4} />
      <path d="M84 160C98 170 122 170 136 160L139 171C124 181 96 181 81 171Z" fill="#F2495C" {...thin} />
      <path d="M124 174L131 198L119 196L116 176Z" fill="#F2495C" {...thin} />
      {/* Pinguine */}
      <Penguin x={226} y={196} s={0.95} scarf="#FFB52E" />
      <Penguin x={268} y={212} s={0.72} />
      <path d="M0 246C60 236 110 250 160 246C230 240 300 252 400 240V260H0Z" fill="#fff" />
    </>
  ),

  // ───────────── Weihnachten ─────────────
  weihnachten: () => (
    <>
      <rect width={400} height={260} fill="#FFE9E0" />
      <circle cx={70} cy={74} r={30} fill="#FFF6EC" />
      <path d="M0 150C60 126 120 140 180 132C250 122 320 140 400 124V260H0Z" fill="#FFD9CF" />
      <path d="M12 180L36 96L60 180ZM54 184L74 118L94 184ZM282 180L302 112L322 180ZM352 180L376 90L400 180Z" fill="#8CCBA4" />
      {/* Schneehügel */}
      <path d="M0 178C70 162 150 180 220 172C290 164 350 178 400 170V260H0Z" fill="#fff" {...thin} />
      {/* Werkstatt */}
      <Puffs pts={[[231, 62, 6], [237, 50, 7.5]]} fill="#fff" sw={2} />
      <rect x={222} y={74} width={14} height={26} fill="#BF2940" {...thin} />
      <rect x={219} y={70} width={20} height={7} rx={3} fill="#fff" {...thin} strokeWidth={2} />
      <rect x={160} y={112} width={84} height={62} fill="#D8323F" {...ink} />
      <path d="M146 120L202 72L258 120C246 128 158 128 146 120Z" fill="#fff" {...ink} />
      <path d="M190 174V150C190 136 214 136 214 150V174Z" fill="#7A4A2A" {...thin} />
      <circle cx={202} cy={146} r={7} fill="none" stroke="#2F9E5B" strokeWidth={4} />
      <circle cx={202} cy={153} r={2} fill="#F2495C" />
      <circle cx={209} cy={162} r={1.6} fill="#FFD34D" />
      <rect x={166} y={134} width={17} height={17} rx={2} fill="#FFD34D" {...thin} />
      <rect x={221} y={134} width={17} height={17} rx={2} fill="#FFD34D" {...thin} />
      <path d="M174.500 134V151M166 142.500H183M229.500 134V151M221 142.500H238" {...detail} strokeWidth={1.6} />
      {/* Tannenbaum */}
      <rect x={329} y={190} width={10} height={14} fill="#7A4A2A" {...thin} />
      <path d="M334 96L312 132H322L302 164H314L294 194H374L354 164H366L346 132H356Z" fill="#2F9E5B" {...ink} />
      <path d="M318 132L334 126L350 132M308 164L334 156L360 164" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.85} />
      <circle cx={326} cy={146} r={4} fill="#F2495C" {...thin} strokeWidth={1.8} />
      <circle cx={346} cy={174} r={4} fill="#FFD34D" {...thin} strokeWidth={1.8} />
      <circle cx={318} cy={180} r={4} fill="#6FC4EE" {...thin} strokeWidth={1.8} />
      <circle cx={342} cy={148} r={3.500} fill="#FFD34D" {...thin} strokeWidth={1.8} />
      <Star x={334} y={92} r={10} sw={2.2} />
      {/* Lichterkette */}
      <path d="M-4 16C60 44 130 42 200 22C270 42 340 44 404 16" {...detail} strokeWidth={2} />
      {[
        [28, 34, '#F2495C'], [66, 43, '#FFD34D'], [106, 44, '#2F9E5B'], [146, 39, '#6FC4EE'], [180, 31, '#F2495C'],
        [220, 31, '#FFD34D'], [254, 39, '#2F9E5B'], [294, 44, '#F2495C'], [334, 43, '#6FC4EE'], [372, 34, '#FFD34D'],
      ].map(([x, y, c], i) => (
        <ellipse key={i} cx={x as number} cy={(y as number) + 2} rx={4.500} ry={6.500} fill={c as string} {...thin} strokeWidth={2} />
      ))}
      {/* Rentier */}
      <Tube d="M146 112C139 100 137 90 139 78M141 96C134 94 128 88 126 81M168 112C175 100 177 90 175 78M173 96C180 94 186 88 188 81" w={5} fill="#E8C89A" o={2.5} />
      <Tube d="M78 198V232" w={9} fill="#9A6238" />
      <Tube d="M138 198V232" w={9} fill="#9A6238" />
      <ellipse cx={64} cy={180} rx={8} ry={6} fill="#fff" {...thin} />
      <path d="M138 184C146 168 150 154 152 142" fill="none" stroke={INK} strokeWidth={27} strokeLinecap="round" />
      <ellipse cx={108} cy={190} rx={44} ry={25} fill="#B9784A" {...ink} />
      <path d="M72 198C90 214 126 214 146 200C128 208 92 208 72 198Z" fill="#E8C89A" />
      <path d="M138 184C146 168 150 154 152 142" fill="none" stroke="#B9784A" strokeWidth={20} strokeLinecap="round" />
      <Tube d="M94 204V236" w={10} fill="#B9784A" />
      <Tube d="M122 204V236" w={10} fill="#B9784A" />
      <path d="M89 238h10M117 238h10M73 234h10M133 234h10" stroke="#3B2A1E" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={134} cy={120} rx={10} ry={5.500} transform="rotate(-28 134 120)" fill="#B9784A" {...thin} />
      <ellipse cx={180} cy={120} rx={10} ry={5.500} transform="rotate(28 180 120)" fill="#B9784A" {...thin} />
      <ellipse cx={157} cy={131} rx={23} ry={21} fill="#B9784A" {...ink} />
      <ellipse cx={158} cy={142} rx={15} ry={10.500} fill="#E8C89A" />
      <circle cx={158} cy={137} r={8} fill="#F2495C" {...thin} />
      <circle cx={155.500} cy={134.500} r={2.2} fill="#fff" opacity={0.85} />
      <Eye x={147} y={124} r={2.8} />
      <Eye x={169} y={124} r={2.8} />
      <path d="M152 148C156 151 160 151 164 148" {...detail} strokeWidth={1.8} />
      <path d="M134 156C142 164 156 166 166 160L168 170C156 176 140 174 130 166Z" fill="#2F9E5B" {...thin} />
      <path d="M138 168L136 190L147 188L147 170Z" fill="#2F9E5B" {...thin} />
      {/* Schneemann */}
      <Tube d="M252 170L232 156M238 160L234 150M292 170L312 158" w={3} fill="#7A4A2A" o={2} />
      <circle cx={272} cy={212} r={30} fill="#fff" {...ink} />
      <circle cx={272} cy={172} r={22} fill="#fff" {...ink} />
      <circle cx={272} cy={140} r={18} fill="#fff" {...ink} />
      <path d="M288 196C296 208 296 224 288 236" stroke="#DCEAF5" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M254 156C264 163 280 163 290 156L292 165C280 172 264 172 252 165Z" fill="#F2495C" {...thin} />
      <path d="M282 166L288 186L278 185L275 168Z" fill="#F2495C" {...thin} />
      <rect x={259} y={106} width={26} height={20} rx={3} fill="#3B4A86" {...ink} />
      <path d="M252 126H292" {...ink} strokeWidth={8} />
      <path d="M252 126H292" stroke="#3B4A86" strokeWidth={3} strokeLinecap="round" />
      <path d="M260 119H284" stroke="#FFD34D" strokeWidth={4} />
      <circle cx={265} cy={137} r={2.4} fill={INK} />
      <circle cx={279} cy={137} r={2.4} fill={INK} />
      <path d="M272 141L288 145L272 148Z" fill="#FF9F45" {...thin} strokeWidth={2} />
      <path d="M263 149q2 3 5 4M276 153q3-1 5-4" {...detail} strokeWidth={1.8} strokeDasharray="0.5 4" />
      <circle cx={272} cy={176} r={2.4} fill={INK} />
      <circle cx={272} cy={190} r={2.4} fill={INK} />
      {/* Geschenke */}
      <Gift x={196} y={244} w={40} h={30} fill="#FFB52E" ribbon="#F2495C" />
      <Gift x={228} y={250} w={26} h={20} fill="#2F9E5B" ribbon="#FFD34D" />
      <Gift x={352} y={246} w={34} h={24} fill="#F2495C" ribbon="#FFF8EA" />
      <Gift x={36} y={248} w={30} h={24} fill="#6FC4EE" ribbon="#FFD34D" />
      <Sparkle x={112} y={82} s={0.6} fill="#fff" />
      <Sparkle x={286} y={82} s={0.7} fill="#fff" />
      <Sparkle x={30} y={130} s={0.5} fill="#fff" />
      <Sparkle x={380} y={76} s={0.5} fill="#fff" />
    </>
  ),

  // ───────────── Weltreise ─────────────
  weltreise: () => (
    <>
      <rect width={400} height={260} fill="#FFE7B8" />
      <circle cx={200} cy={136} r={124} fill="#FFDB96" />
      <circle cx={200} cy={136} r={98} fill="#FFCE78" opacity={0.7} />
      <circle cx={340} cy={50} r={22} fill="#FF9F45" {...thin} />
      <path d="M340 18V10M366 26L372 20M372 50H380M314 26L308 20M308 50H300" stroke="#FF9F45" strokeWidth={4} strokeLinecap="round" />
      <Cloud x={292} y={96} s={0.8} />
      <Cloud x={132} y={36} s={0.9} />
      <Cloud x={40} y={168} s={0.7} o={0.9} />
      {/* Berg */}
      <path d="M286 244L338 162L392 244Z" fill="#8FA0D8" {...thin} />
      <path d="M338 162L354 187L344 184L337 193L328 184L322 187Z" fill="#fff" {...thin} strokeWidth={2} />
      <path d="M254 244L288 196L322 244Z" fill="#A9B7E6" {...thin} />
      {/* Weltkugel */}
      <circle cx={200} cy={138} r={73} fill="#19B5AE" {...ink} />
      <path d="M160 92C174 84 192 86 200 96C206 104 196 112 188 120C180 128 184 140 174 146C164 150 152 138 148 124C144 110 148 98 160 92Z" fill="#9AD13B" {...thin} strokeWidth={2.2} />
      <path d="M218 108C230 100 250 104 258 118C264 130 256 142 246 150C240 158 244 172 234 180C224 186 214 174 216 160C218 148 208 140 208 128C208 118 210 112 218 108Z" fill="#9AD13B" {...thin} strokeWidth={2.2} />
      <path d="M168 170C176 164 190 168 192 178C194 188 182 196 172 192C164 188 162 176 168 170Z" fill="#9AD13B" {...thin} strokeWidth={2.2} />
      <path d="M214 74C222 72 232 76 236 82C228 86 220 86 214 82Z" fill="#fff" opacity={0.85} />
      <path d="M252 86C284 120 278 178 234 204C264 182 272 130 252 86Z" fill={INK} opacity={0.13} />
      <Shine d="M144 116C148 100 158 88 172 80" o={0.55} />
      {/* Flugroute und Flugzeug */}
      <path d="M92 178C150 226 262 214 316 146" {...detail} strokeWidth={2.5} strokeDasharray="1 9" />
      <g transform="translate(322 134) rotate(-48)">
        <path d="M-2-3L-12-17H-5L7-5Z" fill="#F2495C" {...thin} />
        <path d="M-21-2L-28-13H-22L-15-4Z" fill="#F2495C" {...thin} />
        <path d="M-24 0C-24-6 10-8 22-3C27-1 27 3 22 4C10 8-24 6-24 0Z" fill="#FFF8EA" {...ink} strokeWidth={3} />
        <path d="M-2 1L-13 18H-5L8 3Z" fill="#F2495C" {...thin} />
        <circle cx={14} cy={-0.500} r={2} fill="#6FC4EE" stroke={INK} strokeWidth={1.2} />
        <circle cx={6} cy={-1} r={1.6} fill="#6FC4EE" stroke={INK} strokeWidth={1.2} />
        <circle cx={-1} cy={-1.500} r={1.6} fill="#6FC4EE" stroke={INK} strokeWidth={1.2} />
      </g>
      {/* Heißluftballon */}
      <g transform="translate(72 84)">
        <path d="M-7 38L-6 51M7 38L6 51" {...detail} strokeWidth={2} />
        <path d="M0-40C24-40 37-21 37-4C37 14 16 28 8 38H-8C-16 28-37 14-37-4C-37-21-24-40 0-40Z" fill="#F2495C" {...ink} />
        <path d="M0-40C10-31 14-15 14-2C14 14 6 28 4 38H-4C-6 28-14 14-14-2C-14-15-10-31 0-40Z" fill="#FFD34D" {...thin} strokeWidth={2.2} />
        <path d="M-37-4C-30 2-22 4-14 2M37-4C30 2 22 4 14 2" {...detail} strokeWidth={1.8} opacity={0.4} />
        <Shine d="M-26-14C-24-24-18-31-10-34" o={0.45} />
        <rect x={-9} y={50} width={18} height={13} rx={3} fill="#A9643A" {...thin} />
        <path d="M-9 55H9" {...detail} strokeWidth={1.6} opacity={0.5} />
      </g>
      {/* Insel und Meer */}
      <path d="M22 246C34 220 82 216 100 246Z" fill="#FFE2A3" {...thin} />
      <Palm x={66} y={186} h={46} s={0.7} lean={6} />
      <path d="M0 240C30 228 50 248 80 238C110 228 130 248 160 238C190 228 210 248 240 240C270 232 290 250 320 242C350 234 372 248 400 240V260H0Z" fill="#19B5AE" {...thin} />
      <path d="M110 250q10-6 20 0q10 6 20 0M260 252q10-6 20 0q10 6 20 0" stroke="#B5ECE8" strokeWidth={3} fill="none" strokeLinecap="round" />
    </>
  ),
};
