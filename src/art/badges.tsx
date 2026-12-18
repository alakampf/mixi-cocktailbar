import type { ReactNode } from 'react';
import { Drop, INK, Sparkle, Star, ink } from './base';

// Orden für das Auszeichnungssystem. Feld 120 × 120.
// Jeder Orden: Rosette mit gewelltem Rand, zwei kurze Bandenden, Motiv in der Mitte.

const CREAM = '#FFF4DC';
const m = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;
const mFine = { ...m, strokeWidth: 2, fill: 'none' } as const;

function scallop(cx: number, cy: number, R: number, n: number): string {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2;
    return [cx + Math.cos(a) * R, cy + Math.sin(a) * R];
  });
  const r = (2 * R * Math.sin(Math.PI / n) * 0.62).toFixed(1);
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 1; i <= n; i++) {
    const p = pts[i % n];
    d += `A${r} ${r} 0 0 1 ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  }
  return d + 'Z';
}

const ROSETTE = scallop(60, 48, 39, 12);

function Tail({ a, b }: { a: string; b: string }) {
  return (
    <>
      <path d="M38 68L21 111L35 105L45 118L62 76Z" fill={a} />
      <path d="M45.800 70.800L53.800 73.500L38.500 109.500L35 105L29.800 107.200Z" fill={b} />
      <path d="M38 68L21 111L35 105L45 118L62 76Z" fill="none" {...ink} strokeWidth={3} />
    </>
  );
}

function Medal({
  c,
  dark,
  inner = CREAM,
  ra,
  rb,
  children,
}: {
  c: string;
  dark: string;
  inner?: string;
  ra: string;
  rb: string;
  children: ReactNode;
}) {
  return (
    <>
      <Tail a={ra} b={rb} />
      <g transform="translate(120 0) scale(-1 1)">
        <Tail a={ra} b={rb} />
      </g>
      <path d={ROSETTE} fill={c} {...ink} strokeWidth={3} />
      <path d="M95.700 58A37.500 37.500 0 0 1 47.200 83.200" stroke={dark} strokeWidth={6.5} strokeLinecap="round" fill="none" opacity={0.6} />
      <path d="M24.800 35.200A37.500 37.500 0 0 1 47.200 12.800" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.6} />
      <circle cx={60} cy={48} r={32} fill={inner} stroke={INK} strokeWidth={2.6} />
      {children}
    </>
  );
}

/** Kleines Becherglas um den Nullpunkt (oben Mitte = 0,0). Breite w, Höhe h. */
function Cup({ w = 24, h = 30, drink, level = 0.3 }: { w?: number; h?: number; drink: string; level?: number }) {
  const t = w / 2;
  const b = t * 0.74;
  const y = h * level;
  const tl = t - (t - b) * level;
  return (
    <>
      <path d={`M${-t} 0H${t}L${b} ${h - 2}Q${b} ${h} ${b - 2} ${h}H${-b + 2}Q${-b} ${h} ${-b} ${h - 2}Z`} fill="#F4FBFE" {...m} />
      <path d={`M${-tl + 1.2} ${y}H${tl - 1.2}L${b - 1.200} ${h - 2.500}Q${b - 1.200} ${h - 1.300} ${b - 2.500} ${h - 1.300}H${-b + 2.500}Q${-b + 1.200} ${h - 1.300} ${-b + 1.200} ${h - 2.500}Z`} fill={drink} />
      <path d={`M${-t + 4.5} ${y + 4}L${-b + 4} ${h - 6}`} stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.75} />
      <path d={`M${-t} 0H${t}L${b} ${h - 2}Q${b} ${h} ${b - 2} ${h}H${-b + 2}Q${-b} ${h} ${-b} ${h - 2}Z`} fill="none" {...m} />
    </>
  );
}

function Straw({ d, color }: { d: string; color: string }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

export const BADGE_ART: Record<string, () => ReactNode> = {
  // Mein erster Cocktail
  erster: () => (
    <Medal c="#FFC53D" dark="#E08600" ra="#F2495C" rb="#FFF4DC">
      <Straw d="M62 62L71 27L79 24" color="#19B5AE" />
      <g transform="translate(59 38)">
        <Cup w={30} h={33} drink="#F2495C" level={0.32} />
      </g>
      <circle cx={46} cy={38} r={7.5} fill="#FFB52E" {...m} />
      <circle cx={46} cy={38} r={3.6} fill="#FFE2A3" />
      <Sparkle x={80} y={48} s={0.55} />
    </Medal>
  ),

  // Früchte-Entdecker
  fruechte: () => (
    <Medal c="#F2495C" dark="#BF2940" ra="#9AD13B" rb="#FFF4DC">
      {/* Orange */}
      <circle cx={48} cy={42} r={13} fill="#FF9A1F" {...m} />
      <path d="M41 38C42 35 44 33.500 47 33" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.7} />
      <path d="M48 29C50 25 54 24 57 25C56 29 52 30.500 48 29Z" fill="#6DBE45" {...m} strokeWidth={2} />
      {/* Blaubeere */}
      <circle cx={73} cy={42} r={10} fill="#5B4BB5" {...m} />
      <path d="M69.500 35.500L73 38.500L76.500 35.500" {...mFine} stroke="#1D2B5F" />
      <path d="M67 41C67.500 39 68.500 38 70 37.500" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
      {/* Erdbeere */}
      <path d="M60 73C50 69 44 60 45.500 52C46.500 47.500 52 46 60 46C68 46 73.500 47.500 74.500 52C76 60 70 69 60 73Z" fill="#E8354A" {...m} />
      <path d="M60 48C57 43.500 50 43 46.500 46C50 46.500 53 48 55 50.500C57 48.500 58.500 48.500 60 50.500C61.500 48.500 63 48.500 65 50.500C67 48 70 46.500 73.500 46C70 43 63 43.500 60 48Z" fill="#6DBE45" {...m} strokeWidth={2} />
      {[[53, 57], [60, 55], [67, 57], [56.500, 63], [63.500, 63], [60, 68]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={1.1} ry={1.6} fill="#FFE27A" />
      ))}
    </Medal>
  ),

  // Meister des Shakers
  shaker: () => (
    <Medal c="#19B5AE" dark="#0C827D" ra="#FFB52E" rb="#FFF4DC">
      <g transform="rotate(-22 60 48)">
        <path d="M48 44H72L68.500 70Q68 73 65 73H55Q52 73 51.500 70Z" fill="#E3EAF3" {...m} />
        <path d="M65 45.500H70.500L67.200 70Q67 71.500 65 71.700H62.500Z" fill="#B4C1D6" />
        <path d="M47 44C47 36 52 33 55 30H65C68 33 73 36 73 44Z" fill="#E3EAF3" {...m} />
        <rect x={45.500} y={41.500} width={29} height={5.500} rx={2.700} fill="#CBD6E6" {...m} strokeWidth={2.2} />
        <path d="M54.500 30V25C54.500 20.500 65.500 20.500 65.500 25V30Z" fill="#E3EAF3" {...m} />
        <path d="M53 51L54.500 66" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.9} />
      </g>
      <path d="M36 40C33 45 33 51 35.500 56M41 62C40 64 40 66 41 68" {...mFine} strokeWidth={2.4} />
      <path d="M82 30C85 35 85.500 41 83.500 46M78 22C79.500 23.500 80.500 25 81 27" {...mFine} strokeWidth={2.4} />
      <Sparkle x={80} y={64} s={0.55} />
    </Medal>
  ),

  // Farbenzauberer
  farben: () => (
    <Medal c="#8A63D2" dark="#5F3FA6" ra="#FFB52E" rb="#19B5AE">
      <Drop x={46} y={56} s={1.65} fill="#F2495C" rot={-18} />
      <Drop x={74} y={56} s={1.65} fill="#19B5AE" rot={18} />
      <Drop x={60} y={44} s={2} fill="#FFB52E" />
      <path d="M53.500 50C53.500 46 55.500 42 58 38.500" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.7} />
      <Sparkle x={81} y={31} s={0.55} fill="#9AD13B" />
      <Sparkle x={39} y={33} s={0.45} fill="#6FC4EE" />
    </Medal>
  ),

  // Tropenforscher
  tropen: () => (
    <Medal c="#FF8F3C" dark="#D9621A" inner="#CFEBFA" ra="#19B5AE" rb="#FFF4DC">
      <circle cx={76} cy={34} r={8.500} fill="#FFD34D" {...m} />
      <path d="M38 70C44 62 76 62 82 70C76 76 44 76 38 70Z" fill="#FFE2A3" {...m} />
      <path d="M57 68C54 58 55 50 59 43" stroke={INK} strokeWidth={8.500} strokeLinecap="round" fill="none" />
      <path d="M57 68C54 58 55 50 59 43" stroke="#C4863F" strokeWidth={4} strokeLinecap="round" fill="none" />
      <path d="M59 43C50 36 40 38 35 47C43 43 51 43 59 43Z" fill="#6CBF3C" {...m} strokeWidth={2.2} />
      <path d="M59 43C68 37 77 40 80 49C73 44 66 43 59 43Z" fill="#6CBF3C" {...m} strokeWidth={2.2} />
      <path d="M59 43C54 31 45 27 38 30C46 32 53 36 59 43Z" fill="#8FD64A" {...m} strokeWidth={2.2} />
      <path d="M59 43C56 34 58 25 64 21C66 29 64 37 59 43Z" fill="#A9E45C" {...m} strokeWidth={2.2} />
    </Medal>
  ),

  // Weihnachtsbarkeeper
  weihnachten: () => (
    <Medal c="#C92A3A" dark="#8E1626" ra="#2F9E5B" rb="#FFF4DC">
      <rect x={56} y={64} width={8} height={9} rx={1.500} fill="#B36A42" {...m} strokeWidth={2.2} />
      <path d="M60 46L80 66H40Z" fill="#2F9E5B" {...m} />
      <path d="M60 36L76 53H44Z" fill="#3DB36A" {...m} />
      <path d="M60 26L71 40H49Z" fill="#55C77C" {...m} />
      <Star x={60} y={24} r={6.500} sw={2} />
      <circle cx={53} cy={47} r={2.600} fill="#F2495C" stroke={INK} strokeWidth={1.4} />
      <circle cx={66} cy={48} r={2.600} fill="#FFD34D" stroke={INK} strokeWidth={1.4} />
      <circle cx={50} cy={61} r={2.600} fill="#FFD34D" stroke={INK} strokeWidth={1.4} />
      <circle cx={61} cy={59} r={2.600} fill="#6FC4EE" stroke={INK} strokeWidth={1.4} />
      <circle cx={71} cy={61} r={2.600} fill="#F2495C" stroke={INK} strokeWidth={1.4} />
      <circle cx={36} cy={36} r={1.800} fill="#fff" stroke={INK} strokeWidth={1.2} />
      <circle cx={84} cy={42} r={1.800} fill="#fff" stroke={INK} strokeWidth={1.2} />
      <circle cx={80} cy={30} r={1.500} fill="#fff" stroke={INK} strokeWidth={1.2} />
    </Medal>
  ),

  // Kreativer Erfinder
  erfinder: () => (
    <Medal c="#FFE04D" dark="#E0A800" inner="#DACDF6" ra="#8A63D2" rb="#FFF4DC">
      <path d="M60 24C49 24 42 32 42 41C42 47 45 51 49 55C51 57 52 59 52 62H68C68 59 69 57 71 55C75 51 78 47 78 41C78 32 71 24 60 24Z" fill="#FFE27A" {...m} />
      <path d="M48 40C48 34.500 51.500 31 56 29.800" stroke="#fff" strokeWidth={2.800} strokeLinecap="round" fill="none" opacity={0.85} />
      <path d="M55 62V52L60 46L65 52V62" {...mFine} />
      <rect x={52} y={62} width={16} height={9} rx={2.500} fill="#B4C1D6" {...m} strokeWidth={2.2} />
      <path d="M52.500 66.500H67.500" {...mFine} strokeWidth={1.8} />
      <path d="M56 71C57 74.500 63 74.500 64 71Z" fill="#93A3BE" {...m} strokeWidth={2.2} />
      <path d="M36 28L32 24M84 28L88 24M33 44H38M82 44H87" {...mFine} strokeWidth={2.600} stroke="#8A63D2" />
      <Sparkle x={81} y={61} s={0.6} />
    </Medal>
  ),

  // Weltenbummler
  welten: () => (
    <Medal c="#3E7BE0" dark="#2452A8" inner="#FFF4DC" ra="#FFB52E" rb="#FFF4DC">
      <circle cx={60} cy={48} r={21} fill="#6FC4EE" {...m} />
      <path d="M47 33C51 31 56 32 58 36C59 40 55 41 54 45C53 49 49 50 45 48C41.500 46 40.500 41 42.500 37.500C43.500 35.500 45 34 47 33Z" fill="#7ACB3F" {...m} strokeWidth={1.8} />
      <path d="M66 46C70 44 76 46 78.500 50C79 55 76 60 72 62.500C69 63.500 67 61 67.500 57C68 53 64 50 66 46Z" fill="#7ACB3F" {...m} strokeWidth={1.8} />
      <path d="M52 60C55 58.500 59 60 60 63.500C59 66 56 67.500 53.500 67C51 65.500 50.500 62 52 60Z" fill="#7ACB3F" {...m} strokeWidth={1.8} />
      <path d="M45 38C46 35.500 48 34 50 33.500" stroke="#fff" strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.6} />
      <g transform="rotate(38 60 48)">
        <path d="M60 22L66.500 48H53.500Z" fill="#F2495C" {...m} strokeWidth={2.2} />
        <path d="M60 74L66.500 48H53.500Z" fill="#FFFAEE" {...m} strokeWidth={2.2} />
        <circle cx={60} cy={48} r={3.200} fill="#FFD34D" stroke={INK} strokeWidth={1.8} />
      </g>
    </Medal>
  ),

  // Gastgeber
  gastgeber: () => (
    <Medal c="#FF8FB0" dark="#D95C82" ra="#8A63D2" rb="#FFF4DC">
      <g transform="translate(47 38) rotate(-16)">
        <Cup w={22} h={31} drink="#FFB52E" level={0.34} />
      </g>
      <g transform="translate(73 38) rotate(16)">
        <Cup w={22} h={31} drink="#19B5AE" level={0.34} />
      </g>
      <Sparkle x={60} y={27} s={0.8} />
      <path d="M52 22L50 18M68 22L70 18" {...mFine} strokeWidth={2.400} />
      <circle cx={60} cy={66} r={2.200} fill="#F2495C" stroke={INK} strokeWidth={1.3} />
    </Medal>
  ),

  // Werkzeug-Kenner
  werkzeug: () => (
    <Medal c="#A9BEDC" dark="#6F87AE" inner="#3E5BA9" ra="#19B5AE" rb="#FFF4DC">
      {/* Messbecher */}
      <g transform="rotate(28 60 48)">
        <path d="M48 26H72L64 47L70 70H50L56 47Z" fill="#E3EAF3" {...m} />
        <path d="M66 28H69.500L62 47L67.500 68H63L59 47Z" fill="#B4C1D6" />
        <path d="M53.500 31L57 43" stroke="#fff" strokeWidth={2.400} strokeLinecap="round" />
        <path d="M56 47H64" {...mFine} />
        <path d="M48 26H72L64 47L70 70H50L56 47Z" fill="none" {...m} />
      </g>
      {/* Barlöffel */}
      <g transform="rotate(-34 60 48)">
        <path d="M60 24V60" stroke={INK} strokeWidth={6.500} strokeLinecap="round" />
        <path d="M60 24V60" stroke="#E3EAF3" strokeWidth={2.800} strokeLinecap="round" />
        <path d="M58.300 32L61.700 35M58.300 39L61.700 42M58.300 46L61.700 49" stroke={INK} strokeWidth={1.300} strokeLinecap="round" />
        <ellipse cx={60} cy={67} rx={6} ry={8.500} fill="#E3EAF3" {...m} />
        <path d="M57.500 63.500C57.500 65.500 57.500 68 58.500 70" stroke="#fff" strokeWidth={1.800} strokeLinecap="round" fill="none" />
        <circle cx={60} cy={23} r={3.200} fill="#E3EAF3" {...m} strokeWidth={2} />
      </g>
      <Sparkle x={80} y={34} s={0.5} fill="#FFF4DC" />
    </Medal>
  ),

  // Sicherheits-Profi
  regeln: () => (
    <Medal c="#3DB06B" dark="#1F7D45" ra="#FFB52E" rb="#FFF4DC">
      <path d="M60 23C67 29 75 30.500 81 30.500C81 52 75 66 60 74C45 66 39 52 39 30.500C45 30.500 53 29 60 23Z" fill="#19B5AE" {...m} />
      <path d="M60 23C67 29 75 30.500 81 30.500C81 52 75 66 60 74Z" fill="#0C827D" opacity={0.45} />
      <path d="M60 23C67 29 75 30.500 81 30.500C81 52 75 66 60 74C45 66 39 52 39 30.500C45 30.500 53 29 60 23Z" fill="none" {...m} />
      <path d="M49.500 48L57 56.500L71.500 40" stroke={INK} strokeWidth={9.500} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M49.500 48L57 56.500L71.500 40" stroke="#FFFAEE" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Medal>
  ),

  // Rezeptbuch-Sammler
  sammler: () => (
    <Medal c="#9AD13B" dark="#699C17" ra="#F2495C" rb="#FFF4DC">
      <g transform="rotate(-8 60 48)">
        <rect x={44} y={29} width={36} height={42} rx={3} fill="#FFFAEE" {...m} />
        <path d="M77 34V67M74 69H48" stroke={INK} strokeWidth={1.300} opacity={0.4} />
        <path d="M68 66V77L71.500 73.500L75 77V66Z" fill="#FFB52E" {...m} strokeWidth={2} />
        <rect x={40} y={25} width={36} height={42} rx={4} fill="#8A63D2" {...m} />
        <path d="M41.500 30Q41.500 26.500 45 26.500H47.500V65.500H45Q41.500 65.500 41.500 62Z" fill="#5F3FA6" />
        <path d="M47.500 26V66" {...mFine} strokeWidth={1.800} />
        <path d="M61.500 58C55 52 51.500 48.500 51.500 44.500C51.500 41 54 39 56.800 39C58.800 39 60.500 40 61.500 41.800C62.500 40 64.200 39 66.200 39C69 39 71.500 41 71.500 44.500C71.500 48.500 68 52 61.500 58Z" fill="#F2495C" {...m} strokeWidth={2.2} />
        <path d="M55 44C55 42.800 55.800 42 57 41.800" stroke="#fff" strokeWidth={1.800} strokeLinecap="round" fill="none" opacity={0.8} />
      </g>
      <Sparkle x={82} y={30} s={0.5} />
    </Medal>
  ),

  // Cocktailmeister
  meister: () => (
    <Medal c="#FFC53D" dark="#E08600" inner="#8A63D2" ra="#8A63D2" rb="#FFD34D">
      <g transform="translate(60 49)">
        <Cup w={24} h={24} drink="#F2495C" level={0.3} />
      </g>
      <path d="M43 45L40 27L50.500 35L60 22L69.500 35L80 27L77 45Z" fill="#FFD34D" {...m} />
      <path d="M71 34.500L78.300 29L75.800 43.500H69.500Z" fill="#E08600" opacity={0.5} />
      <path d="M43 45L40 27L50.500 35L60 22L69.500 35L80 27L77 45Z" fill="none" {...m} />
      <circle cx={60} cy={37.500} r={3} fill="#F2495C" stroke={INK} strokeWidth={1.5} />
      <circle cx={49.500} cy={40} r={2} fill="#19B5AE" stroke={INK} strokeWidth={1.3} />
      <circle cx={70.500} cy={40} r={2} fill="#19B5AE" stroke={INK} strokeWidth={1.3} />
      <circle cx={40} cy={26} r={2.600} fill="#FFF4DC" stroke={INK} strokeWidth={1.5} />
      <circle cx={80} cy={26} r={2.600} fill="#FFF4DC" stroke={INK} strokeWidth={1.5} />
      <circle cx={60} cy={21} r={2.600} fill="#FFF4DC" stroke={INK} strokeWidth={1.5} />
      <Star x={39} y={60} r={5.500} sw={1.8} />
      <Star x={81} y={60} r={5.500} sw={1.8} />
    </Medal>
  ),
};
