import type { ReactNode } from 'react';
import { Drop, INK, Shine, Sparkle, Star, detail, ink } from './base';

// Illustrationen für die vier großen Kacheln der Startseite.
// Feld 240 × 180, ohne Hintergrund. Die Kachel liefert die Farbe.

const CREAM = '#FFF4DC';
const thin = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round', strokeLinecap: 'round' } as const;

/** Kleine Erdbeere im Feld 120 × 120 (wie in fruits.tsx). */
function Berry() {
  return (
    <>
      <path d="M60 105C41 99 23 77 26 55C27.5 43 39 37 60 37C81 37 92.5 43 94 55C97 77 79 99 60 105Z" fill="#E8354A" {...ink} strokeWidth={5} />
      <path d="M84 46C92 52 93 68 82 86C76 95 67 102 60 105C79 99 97 77 94 55C93.4 50.5 90 47.5 84 46Z" fill="#B81F3C" opacity={0.5} />
      <Shine d="M36 58C36 51 40 47 46 46" />
      {[[45, 62], [59, 57], [73, 63], [51, 76], [67, 77], [59, 91], [80, 76], [39, 74]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={2.2} ry={3} fill="#FFE27A" stroke={INK} strokeWidth={1.2} />
      ))}
      <path d="M60 40C55 31 42 28 32 35C40 36 45 40 49 46C53 41 57 41 60 46C63 41 67 41 71 46C75 40 80 36 88 35C78 28 65 31 60 40Z" fill="#6DBE45" {...ink} strokeWidth={5} />
      <path d="M60 38C60 31 62 25 67 21" stroke={INK} strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M60 38C60 31 62 25 67 21" stroke="#4E9E34" strokeWidth={4} strokeLinecap="round" fill="none" />
    </>
  );
}

/** Runde Zitrusscheibe um den Nullpunkt. */
function Slice({ r, rind, pith, flesh, n = 8 }: { r: number; rind: string; pith: string; flesh: string; n?: number }) {
  const lines = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n + 0.3;
    return <line key={i} x1={0} y1={0} x2={Math.cos(a) * r * 0.72} y2={Math.sin(a) * r * 0.72} stroke={pith} strokeWidth={r * 0.1} strokeLinecap="round" />;
  });
  return (
    <>
      <circle r={r} fill={rind} {...ink} />
      <circle r={r * 0.84} fill={pith} />
      <circle r={r * 0.73} fill={flesh} />
      {lines}
      <circle r={r * 0.11} fill={pith} />
      <path d={`M${-r * 0.5} ${-r * 0.16}A${r * 0.54} ${r * 0.54} 0 0 1 ${-r * 0.14} ${-r * 0.5}`} stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.65} />
    </>
  );
}

function Confetti({ x, y, rot, fill }: { x: number; y: number; rot: number; fill: string }) {
  return <rect x={-6} y={-3} width={12} height={6} rx={2.5} transform={`translate(${x} ${y}) rotate(${rot})`} fill={fill} stroke={INK} strokeWidth={1.8} />;
}

export const HOME_ART: Record<'eigen' | 'abenteuer' | 'ueberraschung' | 'buch', () => ReactNode> = {
  // ───────────── Mein eigener Cocktail ─────────────
  eigen: () => (
    <>
      <ellipse cx={122} cy={171} rx={74} ry={6} fill={INK} opacity={0.13} />
      {/* Orangenscheibe hinter dem Shaker */}
      <g transform="translate(184 92) rotate(14)">
        <Slice r={35} rind="#FF8A1F" pith="#FFF0C9" flesh="#FFB23A" />
      </g>
      {/* Shaker */}
      <g transform="rotate(-8 120 95)">
        <path d="M88 72L152 72L144 158C143.5 167 96.5 167 96 158Z" fill="#E3EAF3" {...ink} />
        <path d="M134 74L150.2 74L142.4 158C142 162 137 164 127 165Z" fill="#B4C1D6" />
        <path d="M99 86L103 142" stroke="#fff" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
        <path d="M111 86L113 118" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        <path d="M95 148C108 153 132 153 145 148" {...detail} opacity={0.35} />
        <path d="M86 72C86 55 98 47 104 40L136 40C142 47 154 55 154 72Z" fill="#E3EAF3" {...ink} />
        <path d="M127 42L135 42C141 48 152 55 152 70L139 70C139 58 133 49 127 42Z" fill="#B4C1D6" />
        <path d="M96 66C96 58 101 52 106 47" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.9} />
        <rect x={83} y={67} width={74} height={11} rx={5} fill="#CBD6E6" {...ink} />
        <path d="M90 72.5H108" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.85} />
        <path d="M103 40L103 25C103 12 137 12 137 25L137 40Z" fill="#E3EAF3" {...ink} />
        <path d="M126 16C133 17 135.2 21 135.2 25L135.2 38.2L126 38.2Z" fill="#B4C1D6" />
        <path d="M110 22L110 33" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.9} />
        <path d="M103 34H137" {...detail} strokeWidth={2.4} opacity={0.5} />
      </g>
      {/* Limettenhälfte vorne rechts */}
      <g transform="translate(180 146) rotate(-18)">
        <Slice r={23} rind="#6FB52A" pith="#F1F9C9" flesh="#B5DE4A" n={7} />
      </g>
      {/* Erdbeere vorne links */}
      <g transform="translate(14 88) rotate(-16 60 60) scale(0.66)">
        <Berry />
      </g>
      {/* Spritzer und Sterne */}
      <Drop x={32} y={78} s={1.25} fill="#F2495C" rot={-25} />
      <Drop x={58} y={52} s={0.8} fill="#19B5AE" rot={-12} />
      <Drop x={214} y={132} s={0.95} fill="#F2495C" rot={30} />
      <Drop x={170} y={34} s={0.9} fill="#19B5AE" rot={24} />
      <Star x={38} y={34} r={13} fill={CREAM} />
      <Star x={214} y={42} r={10} fill={CREAM} />
      <Sparkle x={76} y={20} s={0.9} fill={CREAM} />
      <Sparkle x={226} y={92} s={0.7} fill={CREAM} />
    </>
  ),

  // ───────────── Abenteuer-Cocktails ─────────────
  abenteuer: () => (
    <>
      <ellipse cx={120} cy={172} rx={96} ry={6} fill={INK} opacity={0.13} />
      {/* Schatzkarte */}
      <path d="M18 120L120 104L120 162L28 174Z" fill={CREAM} {...ink} />
      <path d="M120 104L222 120L212 174L120 162Z" fill="#F3DDB0" {...ink} />
      <path d="M18 120L28 174" stroke="#E9CF9A" strokeWidth={3} fill="none" />
      <path d="M38 152C52 138 66 156 84 142C92 136 100 140 108 146" stroke="#F2495C" strokeWidth={3.2} strokeDasharray="1 8" strokeLinecap="round" fill="none" />
      <path d="M132 150C142 154 150 148 160 152" stroke="#F2495C" strokeWidth={3.2} strokeDasharray="1 8" strokeLinecap="round" fill="none" />
      <path d="M166 146L180 160M180 146L166 160" stroke={INK} strokeWidth={7.5} strokeLinecap="round" />
      <path d="M166 146L180 160M180 146L166 160" stroke="#F2495C" strokeWidth={3.8} strokeLinecap="round" />
      <path d="M36 164C40 161 44 167 48 164C52 161 56 167 60 164" stroke="#19B5AE" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d="M186 132C190 129 194 135 198 132" stroke="#19B5AE" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      {/* Vulkan */}
      <path d="M150 138C161 122 167 104 171 90L193 90C197 104 205 122 218 140Z" fill="#B36A42" {...ink} />
      <path d="M186 92L193 90C197 104 205 122 218 140L198 139.5C195 120 191 104 186 92Z" fill="#8A4A2C" opacity={0.75} />
      <path d="M171 90C174 83 190 83 193 90C193 101 189 96 187 106C185 97 181 104 179 95C177 100 173 98 171 90Z" fill="#FF6A2B" {...thin} />
      <Drop x={176} y={72} s={0.75} fill="#FFB52E" rot={-20} />
      <Drop x={192} y={66} s={0.9} fill="#FF6A2B" rot={16} />
      <Drop x={204} y={80} s={0.6} fill="#FFB52E" rot={40} />
      {/* Palme */}
      <path d="M62 136C57 114 58 96 66 80" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
      <path d="M62 136C57 114 58 96 66 80" stroke="#C4863F" strokeWidth={7.5} strokeLinecap="round" fill="none" />
      <path d="M57 122L64 120M57 108L64 107M59 95L66 95" stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0.6} />
      <path d="M66 80C50 68 30 72 20 88C36 80 52 80 66 80Z" fill="#6CBF3C" {...ink} />
      <path d="M66 80C82 68 100 72 108 88C94 80 80 80 66 80Z" fill="#6CBF3C" {...ink} />
      <path d="M66 80C56 58 38 50 24 56C40 60 54 68 66 80Z" fill="#8FD64A" {...ink} />
      <path d="M66 80C72 58 88 48 102 54C88 60 76 68 66 80Z" fill="#8FD64A" {...ink} />
      <path d="M66 80C58 64 62 46 72 38C76 52 74 68 66 80Z" fill="#A9E45C" {...ink} />
      <circle cx={61} cy={84} r={5.5} fill="#8A5A2E" {...thin} />
      <circle cx={71} cy={85} r={5.5} fill="#8A5A2E" {...thin} />
      {/* Rakete */}
      <g transform="rotate(14 132 70)">
        <path d="M121 100C118 114 127 122 132 136C137 122 146 114 143 100Z" fill="#FFB52E" {...ink} />
        <path d="M127 102C126 110 130 114 132 122C134 114 138 110 137 102Z" fill="#FFE27A" />
        <path d="M117 76C104 82 100 96 103 110L119 100Z" fill="#F2495C" {...ink} />
        <path d="M147 76C160 82 164 96 161 110L145 100Z" fill="#F2495C" {...ink} />
        <path d="M132 8C149 24 151 64 146 100L118 100C113 64 115 24 132 8Z" fill="#FFFAEE" {...ink} />
        <path d="M139 18C148 36 149 68 145 98L136 98C141 68 142 40 139 18Z" fill="#D9DEEA" />
        <path d="M132 8C140.5 16 145 26 147 38L117 38C119 26 123.500 16 132 8Z" fill="#F2495C" {...ink} />
        <path d="M124 30C125 24 128 19 131 15" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" fill="none" opacity={0.6} />
        <circle cx={132} cy={60} r={10} fill="#6FC4EE" {...ink} strokeWidth={3} />
        <path d="M126.500 58C127 55.500 129 54 131 53.500" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" opacity={0.85} />
        <path d="M117.200 88H146.800" {...detail} strokeWidth={2.6} />
      </g>
      {/* Sterne */}
      <Star x={30} y={30} r={11} fill="#FFD34D" />
      <Sparkle x={196} y={30} s={1} fill={CREAM} />
      <Sparkle x={96} y={20} s={0.7} fill={CREAM} />
      <Sparkle x={222} y={62} s={0.6} fill="#FFD34D" />
    </>
  ),

  // ───────────── Überrasch mich! ─────────────
  ueberraschung: () => (
    <>
      <ellipse cx={120} cy={173} rx={66} ry={6} fill={INK} opacity={0.16} />
      {/* Innenseite der Box */}
      <path d="M70 88L170 88L180 106L60 106Z" fill="#B56A00" {...ink} />
      {/* Glas springt heraus */}
      <g transform="rotate(7 120 70)">
        <path d="M130 100L150 10L168 4" stroke={INK} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M130 100L150 10L168 4" stroke="#FFFAEE" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M146.200 27L148.200 18M153.800 8.700L161.400 6.200" stroke="#19B5AE" strokeWidth={5} strokeLinecap="butt" fill="none" />
        <path d="M93 26L147 26L140 112L100 112Z" fill="#EAF7FD" {...ink} />
        <path d="M95 48L145.200 48L140 110.200L100 110.200Z" fill="#B4E04C" />
        <path d="M133 48L145.200 48L140 110.200L128 110.200Z" fill="#86BD2A" opacity={0.7} />
        <path d="M95 48H145.200" stroke="#E3F5A6" strokeWidth={3.5} strokeLinecap="round" />
        <circle cx={112} cy={70} r={4} fill="#fff" opacity={0.8} />
        <circle cx={122} cy={88} r={3} fill="#fff" opacity={0.8} />
        <circle cx={108} cy={96} r={2.4} fill="#fff" opacity={0.8} />
        <path d="M101 34L105 86" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" opacity={0.85} />
        <path d="M93 26L147 26L140 112L100 112Z" fill="none" {...ink} />
        <g transform="translate(94 27) rotate(-20)">
          <Slice r={15} rind="#FF8A1F" pith="#FFF0C9" flesh="#FFB23A" />
        </g>
      </g>
      {/* Box vorne */}
      <path d="M62 106H178L172 164Q171.500 170 166 170H74Q68.500 170 68 164Z" fill="#FFB52E" {...ink} />
      <path d="M152 108H176L170.200 164Q170 168 166 168.200H156Z" fill="#E08600" opacity={0.6} />
      <path d="M76 120L79 154" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.55} />
      <path d="M109 106H131L130 170H110Z" fill="#19B5AE" {...thin} />
      <rect x={56} y={99} width={128} height={15} rx={6} fill="#FFCB57" {...ink} />
      <path d="M108 99H132V114H108Z" fill="#19B5AE" {...thin} />
      <path d="M64 105H96" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
      {/* Deckel fliegt weg */}
      <g transform="translate(6 86) rotate(-32)">
        <path d="M42 2C28-20 8-14 20 2Z" fill="#19B5AE" {...thin} />
        <path d="M42 2C56-20 76-14 64 2Z" fill="#19B5AE" {...thin} />
        <rect x={0} y={0} width={84} height={21} rx={6} fill="#FFCB57" {...ink} />
        <path d="M32 0H52V21H32Z" fill="#19B5AE" {...thin} />
        <circle cx={42} cy={0} r={6} fill="#0C827D" {...thin} />
        <path d="M8 7H24" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
      </g>
      {/* Knall-Striche */}
      <path d="M48 90L38 80M192 90L204 80M40 104L26 102" stroke={CREAM} strokeWidth={4.5} strokeLinecap="round" />
      {/* Sterne und Konfetti */}
      <Star x={66} y={24} r={13} fill="#FFD34D" />
      <Star x={202} y={50} r={14} fill="#FFD34D" />
      <Star x={208} y={136} r={9} fill={CREAM} />
      <Star x={34} y={140} r={10} fill="#FFD34D" />
      <Sparkle x={180} y={18} s={0.9} fill={CREAM} />
      <Sparkle x={22} y={32} s={0.8} fill={CREAM} />
      <Confetti x={122} y={10} rot={25} fill="#6FC4EE" />
      <Confetti x={218} y={88} rot={-35} fill="#9AD13B" />
      <Confetti x={84} y={62} rot={-20} fill={CREAM} />
      <Confetti x={186} y={84} rot={40} fill="#6FC4EE" />
      <Confetti x={222} y={22} rot={15} fill="#9AD13B" />
      <Confetti x={196} y={162} rot={-18} fill="#6FC4EE" />
      <Confetti x={44} y={166} rot={30} fill={CREAM} />
      <Confetti x={16} y={112} rot={-50} fill="#9AD13B" />
      <circle cx={176} cy={56} r={3.5} fill={CREAM} stroke={INK} strokeWidth={1.6} />
      <circle cx={50} cy={48} r={3.5} fill="#6FC4EE" stroke={INK} strokeWidth={1.6} />
    </>
  ),

  // ───────────── Mein Rezeptbuch ─────────────
  buch: () => (
    <>
      <ellipse cx={128} cy={172} rx={84} ry={6} fill={INK} opacity={0.13} />
      <g transform="rotate(-7 120 92)">
        {/* Seitenblock */}
        <rect x={56} y={32} width={146} height={134} rx={8} fill="#FFFAEE" {...ink} />
        <path d="M196 44V158M190 160H66" stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.35} />
        <path d="M199 50V154M186 163H70" stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.2} />
        {/* Lesezeichen */}
        <path d="M150 150L150 179L157.500 171L165 179L165 150Z" fill="#F2495C" {...ink} strokeWidth={3} />
        {/* Deckel */}
        <rect x={44} y={22} width={148} height={134} rx={10} fill="#8A63D2" {...ink} />
        <path d="M176 24.500H182Q189.500 24.500 189.500 32V146Q189.500 153.500 182 153.500H176Z" fill="#6846B4" opacity={0.6} />
        <path d="M46 32Q46 24 54 24H64V154H54Q46 154 46 146Z" fill="#5F3FA6" />
        <path d="M64 24V154" {...detail} strokeWidth={2.6} />
        <path d="M46 44H64M46 52H64M46 126H64M46 134H64" stroke="#FFD34D" strokeWidth={3.2} />
        <rect x={44} y={22} width={148} height={134} rx={10} fill="none" {...ink} />
        <path d="M74 34H112" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.4} />
        {/* eingeklebtes Foto */}
        <g transform="rotate(6 126 88)">
          <rect x={90} y={46} width={72} height={86} rx={4} fill="#FFFDF7" {...thin} />
          <rect x={96} y={52} width={60} height={56} rx={2} fill="#BFE6F7" stroke={INK} strokeWidth={1.8} />
          <path d="M129 96L139 58L146 56" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M129 96L139 58L146 56" stroke="#F2495C" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M112 66H140L136 102H116Z" fill="#FFFDF7" {...thin} strokeWidth={2.2} />
          <path d="M113.500 78H138.500L136 101H116Z" fill="#FFB52E" />
          <path d="M112 66H140L136 102H116Z" fill="none" {...thin} strokeWidth={2.2} />
          <circle cx={113} cy={66} r={6} fill="#9AD13B" {...thin} strokeWidth={2} />
          <path d="M104 119H148" stroke={INK} strokeWidth={2.2} strokeLinecap="round" opacity={0.35} />
          <rect x={112} y={39} width={28} height={12} rx={2} fill="#19B5AE" stroke={INK} strokeWidth={1.8} opacity={0.92} transform="rotate(-7 126 45)" />
        </g>
        {/* Aufkleber */}
        <Star x={80} y={44} r={10} fill="#FFD34D" />
        <Star x={176} y={136} r={9} fill="#FFD34D" />
        <path
          d="M82 142C74 134 68 129 68 122.500C68 117.500 72 114.500 76 114.500C78.500 114.500 80.800 116 82 118C83.200 116 85.500 114.500 88 114.500C92 114.500 96 117.500 96 122.500C96 129 90 134 82 142Z"
          fill="#F2495C"
          {...thin}
        />
        <path d="M73 121C73 119 74.500 117.800 76 117.800" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.7} />
        <circle cx={178} cy={40} r={5} fill="#9AD13B" {...thin} strokeWidth={2} />
      </g>
      <Sparkle x={24} y={70} s={0.95} fill={CREAM} />
      <Sparkle x={222} y={44} s={0.85} fill={CREAM} />
      <Sparkle x={36} y={150} s={0.6} fill={CREAM} />
    </>
  ),
};
