import type { ReactNode } from 'react';
import { Drop, Ground, INK, SW, Shine, Sparkle, Star, detail, ink } from './base';

// Illustrationen für Flüssigkeiten, Kräuter, Gewürze und Geschmacks-Symbole.
// Jede Funktion zeichnet in ein Feld von 120 × 120.

const GLASS = '#E8F7FC';
const CREAM = '#FFFAEE';

/** Dicke Linie mit Kontur (Stiele, Strohhalme, Schoten). */
function Rod({ d, color, w = 5, o = 3.2 }: { d: string; color: string; w?: number; o?: number }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + o * 2} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

/** Kleine Luftblase. */
function Bubble({ x, y, r, fill = '#fff' }: { x: number; y: number; r: number; fill?: string }) {
  return <circle cx={x} cy={y} r={r} fill={fill} stroke={INK} strokeWidth={1.6} />;
}

// ───────────── Getränkekarton (Haferdrink, Mandeldrink) ─────────────

function Carton({ body, roof, cap, children }: { body: string; roof: string; cap: string; children: ReactNode }) {
  return (
    <>
      <Ground rx={36} />
      <path d="M38 10H82V21H38Z" fill={roof} {...ink} />
      <path d="M38 21H82L93 41H27Z" fill={roof} {...ink} />
      <path d="M60 21H82L93 41H66Z" fill={INK} opacity={0.12} />
      <path d="M27 41H93V100C93 103 91 105 88 105H32C29 105 27 103 27 100Z" fill={body} {...ink} />
      <path d="M81 43H91V100C91 102 90 103 88 103H81Z" fill={INK} opacity={0.1} />
      <circle cx={48} cy={31} r={6.5} fill={cap} {...ink} strokeWidth={2.6} />
      <ellipse cx={57} cy={73} rx={23} ry={26} fill={CREAM} stroke={INK} strokeWidth={2.4} />
      {children}
      <Shine d="M33 48V60" o={0.6} />
    </>
  );
}

// ───────────── Blätter ─────────────

const MINT_LEAF =
  'M0 0C-7-3-14-10-14-19L-10.5-20.5L-13.5-26L-9.5-27.5L-11-33.5L-6.5-34C-4.5-38-2-41 0-43C2-41 4.5-38 6.5-34L11-33.5L9.5-27.5L13.5-26L10.5-20.5L14-19C14-10 7-3 0 0Z';
const BASIL_LEAF = 'M0 0C-21-3-25-29 0-45C25-29 21-3 0 0Z';

function MintLeaf({ x, y, r = 0, s = 1, fill }: { x: number; y: number; r?: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={MINT_LEAF} fill={fill} {...ink} strokeWidth={SW / s} />
      <path d="M0-4V-36M0-12L-8-18M0-12L8-18M0-22L-7-28M0-22L7-28" {...detail} strokeWidth={1.7 / s} opacity={0.55} />
    </g>
  );
}

function BasilLeaf({ x, y, r = 0, s = 1, fill }: { x: number; y: number; r?: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d={BASIL_LEAF} fill={fill} {...ink} strokeWidth={SW / s} />
      <path d="M0-3C2-14 2-28 0-40" {...detail} strokeWidth={1.8 / s} opacity={0.55} />
      <path d="M-10-13C-12-20-9-28-4-33" fill="none" stroke="#fff" strokeWidth={3.4 / s} strokeLinecap="round" opacity={0.4} />
    </g>
  );
}

// ───────────── Eiswürfel ─────────────

function Cube({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) {
  const outline = 'M0 12L12 0H46V34L34 46H0Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${r} 23 23) scale(${s})`}>
      <path d={outline} fill="#BDE8FA" {...ink} />
      <path d="M0 12L12 0H46L34 12Z" fill="#EAF9FF" />
      <path d="M34 12L46 0V34L34 46Z" fill="#86CDEC" />
      <path d="M0 12H34V46M34 12L46 0" {...detail} />
      <path d={outline} fill="none" {...ink} />
      <path d="M7 20V30" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      <path d="M14 20V23" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

export const PANTRY_ART: Record<string, () => ReactNode> = {
  // Glaskrug mit stillem Wasser
  wasser: () => {
    const body = 'M21 15C27 18 32 21 37 21H80L84 96C84.4 102 80 106 74 106H40C34 106 29.6 102 30 96L33 35C32 28 27 23 21 15Z';
    return (
      <>
        <Ground cx={58} rx={36} cy={109} />
        <Rod d="M83 38C99 35 105 47 103 60C101 73 94 80 85 81" color={GLASS} w={6.5} o={3.2} />
        <path d={body} fill={GLASS} />
        <path
          d="M32.4 47C41 43 50 51 58 47C66 43 74 50 81.4 47L84 96C84.4 102 80 106 74 106H40C34 106 29.6 102 30 96Z"
          fill="#8BD6F2"
        />
        <path d="M73 47.5C76 48.5 79 48 81.4 47L84 96C84.4 102 80 106 74 106H67C73 105 76.4 102 76 96Z" fill={INK} opacity={0.14} />
        <path d="M35 48C42 45 50 52 58 48C66 44 73 50 79 48" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
        <path d={body} fill="none" {...ink} />
        <Shine d="M39 58L38 86" o={0.75} />
        <Shine d="M41 28H52" o={0.8} />
        <Drop x={102} y={96} s={0.9} fill="#8BD6F2" />
      </>
    );
  },

  // Glasflasche mit Sprudel
  mineralwasser: () => {
    const body = 'M52 16H68V34C68 42 83 46 83 60V98C83 103 79 106 74 106H46C41 106 37 103 37 98V60C37 46 52 42 52 34Z';
    return (
      <>
        <Ground rx={30} cy={109} />
        <path d={body} fill="#9FDFF2" />
        <path d="M52 17H68V34C68 36 68.7 37.4 69.6 38.6H50.4C51.3 37.4 52 36 52 34Z" fill={GLASS} />
        <path d="M74 50C80 53 83 56 83 60V98C83 103 79 106 74 106H68C73 105 76 102 76 98V60C76 56 75.5 53 74 50Z" fill={INK} opacity={0.14} />
        <Bubble x={49} y={93} r={4.5} />
        <Bubble x={66} y={86} r={5.5} />
        <Bubble x={55} y={76} r={3.6} />
        <Bubble x={69} y={68} r={3.2} />
        <Bubble x={48} y={62} r={4.8} />
        <Bubble x={61} y={55} r={3.2} />
        <Bubble x={58} y={45} r={2.6} />
        <Bubble x={72} y={98} r={2.4} />
        <path d={body} fill="none" {...ink} />
        <path d="M50 6H70C71.5 6 72 7 72 8V16H48V8C48 7 48.5 6 50 6Z" fill="#19B5AE" {...ink} />
        <path d="M54 9V14M60 9V14M66 9V14" {...detail} strokeWidth={1.6} opacity={0.6} />
        <Shine d="M43 66V84" o={0.75} />
        <Bubble x={92} y={40} r={4} fill="#DDF6FB" />
        <Bubble x={99} y={26} r={2.8} fill="#DDF6FB" />
        <Bubble x={26} y={44} r={3.4} fill="#DDF6FB" />
        <Bubble x={21} y={30} r={2.2} fill="#DDF6FB" />
      </>
    );
  },

  // Grüne Kokosnuss mit Strohhalm
  kokoswasser: () => (
    <>
      <Ground rx={34} cy={109} />
      <path
        d="M60 30C87 30 101 50 99 72C97 94 81 107 60 107C39 107 23 94 21 72C19 50 33 30 60 30Z"
        fill="#7CC64A"
        {...ink}
      />
      <path d="M84 40C98 50 101 62 99 72C97 94 81 107 60 107C79 102 92 88 92 68C92 57 90 48 84 40Z" fill="#3F8E2B" opacity={0.5} />
      <Shine d="M31 70C31 59 36 50 43 45" />
      <ellipse cx={60} cy={38} rx={25} ry={10} fill="#FFF6DC" {...ink} />
      <ellipse cx={60} cy={39} rx={15} ry={5.2} fill="#A9E1F4" stroke={INK} strokeWidth={2.2} />
      <Rod d="M63 39L82 9" color="#F2495C" w={5.5} o={2.6} />
      <path d="M67.5 32L71 34.2M72.5 24L76 26.2M77.5 16L81 18.2" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      <path d="M40 84C44 90 50 94 56 96" {...detail} strokeWidth={1.8} opacity={0.35} />
    </>
  ),

  // Milchflasche aus Glas
  milch: () => {
    const body = 'M48 18H72V30C72 40 89 44 89 60V98C89 103 85 106 80 106H40C35 106 31 103 31 98V60C31 44 48 40 48 30Z';
    return (
      <>
        <Ground rx={33} cy={109} />
        <path d={body} fill="#FFFFFF" />
        <path d="M48 19H72V30C72 32 72.8 34 73.8 35.6H46.2C47.2 34 48 32 48 30Z" fill={GLASS} />
        <path d="M79 48C86 52 89 56 89 60V98C89 103 85 106 80 106H73C79 105 82 102 82 98V60C82 55 81 51 79 48Z" fill={INK} opacity={0.12} />
        <path d={body} fill="none" {...ink} />
        <path d="M46 7H74C75.5 7 76 8 76 9V18H44V9C44 8 44.5 7 46 7Z" fill="#3D7BE0" {...ink} />
        <path d="M49 10H62" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
        <ellipse cx={59} cy={77} rx={19} ry={16} fill="#CFEBFA" stroke={INK} strokeWidth={2.4} />
        <path d="M59 66C63 72 66 75 66 79A7 7 0 0 1 52 79C52 75 55 72 59 66Z" fill="#fff" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
        <Shine d="M38 60C38 55 40 51 43 48" o={0.9} />
      </>
    );
  },

  // Haferdrink im Karton
  haferdrink: () => (
    <Carton body="#F1DDAE" roof="#DDBC78" cap="#7DB82A">
      <path d="M57 96C56 82 57 68 60 56" stroke="#C98A14" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      {(
        [
          [60, 54, 6], [52, 62, -32], [67, 64, 34], [50, 74, -32], [65, 76, 34], [49, 86, -32], [64, 88, 34],
        ] as const
      ).map(([x, y, r], i) => (
        <ellipse key={i} cx={x} cy={y} rx={4.6} ry={7.6} transform={`rotate(${r} ${x} ${y})`} fill="#F2B632" stroke={INK} strokeWidth={1.7} />
      ))}
    </Carton>
  ),

  // Mandeldrink im Karton
  mandeldrink: () => (
    <Carton body="#D6EDF7" roof="#6FC4EE" cap={CREAM}>
      <g transform="translate(49 70) rotate(-24)">
        <path d="M0-17C11-9 12 8 0 17C-12 8-11-9 0-17Z" fill="#C98A4B" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M0-10V10M-4-6C-5 0-5 4-4 8M4-6C5 0 5 4 4 8" {...detail} strokeWidth={1.3} opacity={0.5} />
      </g>
      <g transform="translate(66 80) rotate(28)">
        <path d="M0-14C9-7 10 7 0 14C-10 7-9-7 0-14Z" fill="#DDA466" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
        <path d="M0-8V8M-3.4-5C-4 0-4 3-3.4 6M3.4-5C4 0 4 3 3.4 6" {...detail} strokeWidth={1.3} opacity={0.5} />
      </g>
    </Carton>
  ),

  // Halbe Kokosnuss mit Kokosmilch
  kokosmilch: () => (
    <>
      <Ground rx={36} cy={109} />
      <path d="M12 60C12 88 32 107 57 107C82 107 102 88 102 60Z" fill="#8A5A34" {...ink} />
      <path d="M86 62C86 84 74 100 57 107C82 107 102 88 102 62Z" fill={INK} opacity={0.2} />
      <path d="M24 78C26 84 30 90 35 94M40 82C42 88 45 93 49 97M58 86V99M72 84C71 90 69 94 66 98" {...detail} strokeWidth={1.8} opacity={0.4} />
      <ellipse cx={57} cy={60} rx={45} ry={21} fill="#FFF3D6" {...ink} />
      <ellipse cx={57} cy={61} rx={34} ry={14} fill="#FFFFFF" stroke={INK} strokeWidth={2.4} />
      <path d="M32 64C40 71 74 71 82 64C76 74 38 74 32 64Z" fill="#B9CCE8" opacity={0.6} />
      <path d="M40 57C46 54 54 53 60 53" fill="none" stroke="#DCE7F5" strokeWidth={3} strokeLinecap="round" />
      <Drop x={93} y={22} s={1.5} fill="#FFFFFF" />
      <path d="M89.5 26C89.5 23 90.5 21 92 19" fill="none" stroke="#C9D8EE" strokeWidth={2.2} strokeLinecap="round" />
      <Drop x={73} y={16} s={0.85} fill="#FFFFFF" />
    </>
  ),

  // Joghurtbecher mit Löffel
  joghurt: () => (
    <>
      <Ground rx={32} cy={109} />
      <Rod d="M72 40L95 11" color="#C5CFE3" w={6} o={3} />
      <path d="M28 48C28 32 42 24 60 24C78 24 92 32 92 48Z" fill="#FFFFFF" {...ink} />
      <path d="M44 40C48 32 60 30 66 35C70 38 68 43 62 42" {...detail} opacity={0.35} />
      <path d="M32 50H88L83 100C82.6 104 80 106 76 106H44C40 106 37.4 104 37 100Z" fill="#FFFFFF" {...ink} />
      <path d="M34 66C43 61 51 71 60 66C69 61 77 71 86 66L84.4 84C76 89 68 79 60 84C52 89 44 79 35.6 84Z" fill="#6FC4EE" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M77 52H88L83 100C82.6 104 80 106 76 106H70C74 105 75.6 103 76 100Z" fill={INK} opacity={0.1} />
      <rect x={25} y={44} width={70} height={9} rx={4.5} fill="#F3F6FC" {...ink} />
      <Shine d="M41 58L43 76" o={0.9} />
    </>
  ),

  // Minzzweig mit gezackten Blättern
  minze: () => (
    <>
      <Ground rx={24} cy={111} ry={4} />
      <Rod d="M60 110C59 92 61 70 60 44" color="#3E9A4C" w={3.4} o={2.4} />
      <MintLeaf x={58} y={86} r={-74} s={1.12} fill="#4DB862" />
      <MintLeaf x={62} y={86} r={74} s={1.12} fill="#62CC70" />
      <MintLeaf x={58} y={62} r={-58} s={0.98} fill="#62CC70" />
      <MintLeaf x={62} y={62} r={58} s={0.98} fill="#4DB862" />
      <MintLeaf x={60} y={47} r={0} s={0.92} fill="#74D67C" />
    </>
  ),

  // Basilikum mit runden, gewölbten Blättern
  basilikum: () => (
    <>
      <Ground rx={24} cy={111} ry={4} />
      <Rod d="M60 110C61 96 59 84 60 60" color="#2C7C3E" w={4} o={2.4} />
      <BasilLeaf x={59} y={90} r={-78} s={1.08} fill="#2E8F47" />
      <BasilLeaf x={61} y={90} r={78} s={1.08} fill="#37A052" />
      <BasilLeaf x={58} y={66} r={-44} s={1.02} fill="#37A052" />
      <BasilLeaf x={62} y={66} r={44} s={1.02} fill="#2E8F47" />
      <BasilLeaf x={60} y={54} r={0} s={0.9} fill="#45B25E" />
    </>
  ),

  // Zimtstangen mit Zimtpulver
  zimt: () => (
    <>
      <Ground cx={56} rx={40} cy={110} ry={4} />
      <path d="M66 110C70 99 80 93 90 97C97 95 106 101 109 110Z" fill="#C98A4B" {...ink} strokeWidth={2.8} />
      <path d="M80 103H81M90 104H91M98 106H99M86 100H87" stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.5} />
      <g transform="rotate(-22 60 60)">
        {[74, 58, 42].map((y, i) => (
          <g key={i}>
            <rect x={10} y={y} width={100} height={17} rx={8.5} fill={i === 1 ? '#A8652F' : '#B9763C'} {...ink} />
            <path d={`M20 ${y + 5.5}H90`} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.3} />
            <path d={`M22 ${y + 12}H94`} {...detail} strokeWidth={1.5} opacity={0.35} />
            <ellipse cx={103} cy={y + 8.5} rx={6} ry={7.2} fill="#7C4520" stroke={INK} strokeWidth={2.2} />
            <path d={`M103 ${y + 5}C106 ${y + 6} 106 ${y + 11} 103 ${y + 11.5}C100.5 ${y + 11.5} 100.5 ${y + 8} 102.6 ${y + 8}`} {...detail} strokeWidth={1.4} stroke="#E2B07A" />
          </g>
        ))}
        <rect x={50} y={39} width={13} height={55} rx={3} fill={CREAM} {...ink} strokeWidth={2.8} />
        <path d="M56 39C48 30 40 34 46 40C50 43 54 42 56 39C58 42 62 43 66 40C72 34 64 30 56 39Z" fill={CREAM} {...ink} strokeWidth={2.6} />
      </g>
    </>
  ),

  // Vanilleschoten mit Blüte
  vanille: () => (
    <>
      <Ground cx={64} rx={40} cy={111} ry={4} />
      <Rod d="M22 107C44 93 76 62 106 22" color="#4E2E22" w={7} o={3} />
      <Rod d="M44 110C66 100 94 78 111 50" color="#5E3A2A" w={7} o={3} />
      <path d="M34 98C52 84 76 60 98 32" fill="none" stroke="#9A6A4E" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <path d="M58 103C74 93 92 78 105 60" fill="none" stroke="#9A6A4E" strokeWidth={2} strokeLinecap="round" opacity={0.7} />
      <g transform="translate(38 40)">
        {[0, 72, 144, 216, 288].map((r) => (
          <path
            key={r}
            transform={`rotate(${r})`}
            d="M0-4C-11-10-12-26 0-33C12-26 11-10 0-4Z"
            fill="#FFF7DA"
            {...ink}
            strokeWidth={2.8}
          />
        ))}
        {[0, 72, 144, 216, 288].map((r) => (
          <path key={r} transform={`rotate(${r})`} d="M0-9V-22" {...detail} strokeWidth={1.4} opacity={0.3} />
        ))}
        <circle r={7.5} fill="#FFC93A" stroke={INK} strokeWidth={2.6} />
      </g>
    </>
  ),

  // Honigglas mit Honiglöffel
  honig: () => {
    const body = 'M25 67C25 61 29 58 34 58H78C83 58 87 61 87 67V98C87 103 83 107 77 107H35C29 107 25 103 25 98Z';
    return (
      <>
        <Ground cx={56} rx={36} cy={110} />
        <path d={body} fill="#FFF1C4" />
        <path d="M25 72C35 68 46 75 56 71C66 67 77 74 87 71V98C87 103 83 107 77 107H35C29 107 25 103 25 98Z" fill="#F6B526" />
        <path d="M78 73C81 72 84 72 87 71V98C87 103 83 107 77 107H70C76 106 79 103 79 98Z" fill="#C97A00" opacity={0.45} />
        <path d={body} fill="none" {...ink} />
        <rect x={28} y={49} width={56} height={11} rx={5} fill={GLASS} {...ink} />
        <polygon points="56,75 67,81.5 67,94.5 56,101 45,94.5 45,81.5" fill={CREAM} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
        <polygon points="56,82 61,85 61,91 56,94 51,91 51,85" fill="#F6B526" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        <Shine d="M32 78V92" o={0.7} />
        <g transform="translate(64 27) rotate(58)">
          <rect x={-3} y={-41} width={6} height={32} rx={3} fill="#D9A05B" {...ink} strokeWidth={2.8} />
          <ellipse cx={0} cy={0} rx={10.5} ry={13.5} fill="#D9A05B" {...ink} strokeWidth={2.8} />
          <path d="M-10.5 3C-10 12-5 14.5 0 14.5C5 14.5 10 12 10.5 3C6 6-6 6-10.5 3Z" fill="#F6B526" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          <path d="M-9-5H9M-10.5-0.5H10.5" {...detail} strokeWidth={1.8} opacity={0.6} />
        </g>
        <Drop x={50} y={44} s={0.8} fill="#F6B526" />
      </>
    );
  },

  // Drei Eiswürfel
  eis: () => (
    <>
      <Ground rx={44} cy={110} />
      <Cube x={11} y={60} r={-5} />
      <Cube x={55} y={62} r={6} />
      <Cube x={34} y={17} r={-9} />
      <Sparkle x={99} y={32} s={1.1} fill="#fff" />
      <Sparkle x={19} y={38} s={0.75} fill="#fff" />
    </>
  ),
};

/** Etikett-Inhalt: eine 120er-Zeichnung verkleinert in einen Kreis setzen. */
function Badge({ cx, cy, r, children }: { cx: number; cy: number; r: number; children?: ReactNode }) {
  const s = (r * 1.72) / 120;
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={CREAM} stroke={INK} strokeWidth={2.6} />
      {children ? <g transform={`translate(${cx - 60 * s} ${cy - 62 * s}) scale(${s})`}>{children}</g> : null}
    </>
  );
}

/** Bauchige Saftflasche. `children` ist eine Frucht im Feld 120 × 120 für das Etikett. */
export function JuiceBottle({ color, children }: { color: string; children?: ReactNode }) {
  const body = 'M50 18H70V28C70 36 96 42 96 68V92C96 101 90 106 80 106H40C30 106 24 101 24 92V68C24 42 50 36 50 28Z';
  return (
    <>
      <Ground rx={38} cy={109} />
      <path d={body} fill={color} />
      <path d="M50 19H70V28C70 31 72.6 33.4 75.6 35.4H44.4C47.4 33.4 50 31 50 28Z" fill={GLASS} />
      <path d="M84 45C92 51 96 58 96 68V92C96 101 90 106 80 106H72C82 105 88 100 88 92V68C88 58 87 51 84 45Z" fill={INK} opacity={0.17} />
      <path d="M46 37.5H74" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
      <path d={body} fill="none" {...ink} />
      <path d="M48 6H72C73.5 6 74 7 74 8V18H46V8C46 7 46.5 6 48 6Z" fill="#19B5AE" {...ink} />
      <path d="M52 9V15M60 9V15M68 9V15" {...detail} strokeWidth={1.6} opacity={0.55} />
      <Badge cx={60} cy={73} r={21}>
        {children}
      </Badge>
      <Shine d="M31 66C31 57 35 51 41 47" o={0.65} />
    </>
  );
}

/** Schlanke Sirupflasche mit Korken und Tropfen. `children` wie bei JuiceBottle. */
export function SyrupBottle({ color, children }: { color: string; children?: ReactNode }) {
  const body = 'M44 20H58V38C58 44 74 47 74 60V98C74 103 70 106 65 106H37C32 106 28 103 28 98V60C28 47 44 44 44 38Z';
  return (
    <>
      <Ground cx={56} rx={36} cy={109} />
      <path d={body} fill={color} />
      <path d="M44 21H58V38C58 40.5 59.8 42.2 62 43.600H40C42.2 42.2 44 40.5 44 38Z" fill={GLASS} />
      <path d="M66 52C72 55 74 57 74 60V98C74 103 70 106 65 106H59C64 105 67 102 67 98V60C67 57 67 54.5 66 52Z" fill={INK} opacity={0.17} />
      <path d={body} fill="none" {...ink} />
      <rect x={40} y={17} width={22} height={7} rx={3.5} fill={GLASS} {...ink} strokeWidth={2.8} />
      <path d="M45 17V9C45 7 46 6 48 6H54C56 6 57 7 57 9V17Z" fill="#C98A4B" {...ink} strokeWidth={2.8} />
      <path d="M48 10H51" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" opacity={0.5} />
      <Badge cx={51} cy={78} r={16}>
        {children}
      </Badge>
      <Shine d="M34 62C34 57 36 54 39 52" o={0.65} />
      <g transform="translate(96 68)">
        <path d="M0-24C9-11 15-3 15 6A15 15 0 0 1-15 6C-15-3-9-11 0-24Z" fill={color} {...ink} />
        <path d="M8 2C10 8 6 15 0 17C9 20 16 13 15 6C15 2 13-2 10-7C10-4 9-1 8 2Z" fill={INK} opacity={0.17} />
        <path d="M-8 6C-8 1-6-3-3-7" fill="none" stroke="#fff" strokeWidth={3.4} strokeLinecap="round" opacity={0.6} />
      </g>
      <Drop x={92} y={30} s={0.7} fill={color} />
    </>
  );
}

// ───────────── Geschmacks-Symbole ─────────────

type TasteKey = 'suess' | 'sauer' | 'fruchtig' | 'cremig' | 'sprudelig' | 'ueberraschend';

function Bolt({ x, y, r = 0, s = 1, fill = '#19B5AE' }: { x: number; y: number; r?: number; s?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
      d="M2-13L-7 2H-1L-4 13L8-3H2Z"
      fill={fill}
      stroke={INK}
      strokeWidth={2.2 / s}
      strokeLinejoin="round"
    />
  );
}

function FizzBubble({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill="#B5ECE8" {...ink} strokeWidth={r > 10 ? SW : 2.6} />
      <path
        d={`M${x + r * 0.62} ${y - r * 0.1}A${r * 0.64} ${r * 0.64} 0 0 1 ${x - r * 0.1} ${y + r * 0.62}`}
        fill="none"
        stroke="#19B5AE"
        strokeWidth={Math.max(2, r * 0.2)}
        strokeLinecap="round"
        opacity={0.75}
      />
      <path
        d={`M${x - r * 0.55} ${y - r * 0.05}A${r * 0.56} ${r * 0.56} 0 0 1 ${x - r * 0.05} ${y - r * 0.55}`}
        fill="none"
        stroke="#fff"
        strokeWidth={Math.max(2, r * 0.2)}
        strokeLinecap="round"
      />
    </>
  );
}

export const TASTE_ART: Record<TasteKey, () => ReactNode> = {
  // Honigtropfen mit Herz
  suess: () => (
    <>
      <Ground rx={28} cy={111} ry={4} />
      <path d="M60 10C74 32 94 52 94 74A34 34 0 0 1 26 74C26 52 46 32 60 10Z" fill="#FFB52E" {...ink} />
      <path d="M78 46C88 58 94 66 94 74A34 34 0 0 1 60 108C76 104 86 92 86 76C86 66 83 56 78 46Z" fill="#E08600" opacity={0.5} />
      <Shine d="M36 76C36 66 40 58 46 51" o={0.65} />
      <path
        d="M60 94C42 82 42 67 51 64C56 62.5 60 66 60 70C60 66 64 62.5 69 64C78 67 78 82 60 94Z"
        fill="#F2495C"
        {...ink}
        strokeWidth={3}
      />
      <path d="M50 71C50 69 51.5 68 53 68" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
      <Sparkle x={98} y={30} s={1} />
      <Sparkle x={20} y={38} s={0.7} fill="#FF9DB0" />
    </>
  ),

  // Zitronenscheibe mit Zisch-Blitzen
  sauer: () => (
    <>
      <Ground cx={56} rx={30} cy={111} ry={4} />
      <circle cx={56} cy={68} r={38} fill="#FFD21F" {...ink} />
      <circle cx={56} cy={68} r={31} fill="#FFF9D2" />
      <circle cx={56} cy={68} r={27.5} fill="#FFE85C" />
      {[0, 45, 90, 135].map((r) => (
        <path key={r} transform={`rotate(${r} 56 68)`} d="M56 40.500V95.5" stroke="#FFF9D2" strokeWidth={3.6} strokeLinecap="round" />
      ))}
      <circle cx={56} cy={68} r={4} fill="#FFF9D2" />
      <path d="M40 54C43 50 47 48 50 47M66 84C69 83 72 80 73 77" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />
      <path d="M80 44C90 54 94 68 90 82" fill="none" stroke="#E0A400" strokeWidth={3} strokeLinecap="round" opacity={0.55} />
      <Bolt x={98} y={24} r={18} s={1.25} />
      <Bolt x={16} y={24} r={-24} s={1} fill="#9AD13B" />
      <Bolt x={106} y={62} r={30} s={0.8} fill="#9AD13B" />
    </>
  ),

  // Drei Früchte
  fruchtig: () => (
    <>
      <Ground rx={40} cy={111} ry={4} />
      <circle cx={42} cy={48} r={28} fill="#FFA01E" {...ink} />
      <path d="M58 26C68 36 72 50 64 66C60 72 56 75 50 76C64 68 68 44 58 26Z" fill="#D97700" opacity={0.5} />
      <Shine d="M24 46C24 39 28 33 34 30" />
      <path d="M42 22C46 12 56 10 62 14C58 22 50 24 42 22Z" fill="#6DBE45" {...ink} strokeWidth={2.8} />
      <g transform="translate(40 34) scale(0.64)">
        <path
          d="M60 105C41 99 23 77 26 55C27.5 43 39 37 60 37C81 37 92.5 43 94 55C97 77 79 99 60 105Z"
          fill="#E8354A"
          {...ink}
          strokeWidth={5}
        />
        <path d="M84 46C92 52 93 68 82 86C76 95 67 102 60 105C79 99 97 77 94 55C93.4 50.5 90 47.5 84 46Z" fill="#B81F3C" opacity={0.5} />
        <path d="M37 60C37 53 41 49 46 48" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        {[
          [46, 64], [60, 59], [74, 65], [52, 78], [68, 79], [60, 92],
        ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={2.6} ry={3.6} fill="#FFE27A" stroke={INK} strokeWidth={1.3} />
        ))}
        <path
          d="M60 40C55 31 42 28 32 35C40 36 45 40 49 46C53 41 57 41 60 46C63 41 67 41 71 46C75 40 80 36 88 35C78 28 65 31 60 40Z"
          fill="#6DBE45"
          {...ink}
          strokeWidth={4.6}
        />
      </g>
      <circle cx={31} cy={91} r={14} fill="#5B4BB5" {...ink} />
      <path d="M25 86C25 83 27 81 29 80" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      <path d="M31 84L33 87.500L37 88L34 90.500L35 94L31 92L27.5 94L28.5 90.500L26 88L30 87.500Z" fill="#3A2E86" opacity={0.75} />
      <circle cx={52} cy={99} r={10} fill="#6E5CCB" {...ink} strokeWidth={3} />
      <path d="M48 96C48 94.5 49 93.5 50.5 93" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" opacity={0.6} />
    </>
  ),

  // Cremiger Sahnewirbel
  cremig: () => (
    <>
      <Ground rx={42} cy={111} ry={4} />
      <path d="M18 92C18 80 34 74 60 74C86 74 102 80 102 92C102 103 86 108 60 108C34 108 18 103 18 92Z" fill="#FFFDF5" {...ink} />
      <path d="M86 80C96 83 102 87 102 92C102 103 86 108 60 108C80 106 92 100 92 90C92 86 90 83 86 80Z" fill="#8FA6D6" opacity={0.3} />
      <path d="M29 73C29 61 42 54 60 54C78 54 91 61 91 73C91 83 78 88 60 88C42 88 29 83 29 73Z" fill="#FFFDF5" {...ink} />
      <path d="M78 59C86 62 91 67 91 73C91 83 78 88 60 88C74 86 82 81 82 72C82 67 81 63 78 59Z" fill="#8FA6D6" opacity={0.3} />
      <path
        d="M41 54C41 44 49 38 57 35C64 32 67 25 62 15C76 20 83 33 80 46C78 58 70 65 60 65C49 65 41 61 41 54Z"
        fill="#FFFDF5"
        {...ink}
      />
      <path d="M70 21C79 28 83 37 80 46C78 58 70 65 60 65C69 61 74 53 74 43C74 35 73 28 70 21Z" fill="#8FA6D6" opacity={0.3} />
      <path d="M50 52C52 46 58 43 64 42M38 74C42 68 50 66 58 66M28 94C34 88 44 86 54 86" {...detail} opacity={0.3} />
      <Drop x={103} y={46} s={1.05} fill="#FFFDF5" />
      <Drop x={17} y={50} s={0.8} fill="#FFFDF5" />
    </>
  ),

  // Aufsteigende Blasen
  sprudelig: () => (
    <>
      <FizzBubble x={48} y={80} r={26} />
      <FizzBubble x={86} y={52} r={16} />
      <FizzBubble x={42} y={34} r={11} />
      <FizzBubble x={72} y={18} r={7} />
      <FizzBubble x={92} y={90} r={8} />
      <FizzBubble x={18} y={50} r={6} />
      <FizzBubble x={102} y={22} r={4.5} />
      <path d="M58 8V13M22 22L25 26M108 68L104 70" stroke={INK} strokeWidth={2.4} strokeLinecap="round" opacity={0.5} />
    </>
  ),

  // Stern mit Fragezeichen und Funkeln
  ueberraschend: () => (
    <>
      <Ground rx={30} cy={111} ry={4} />
      <Star x={60} y={62} r={46} fill="#FFD34D" sw={SW} />
      <path d="M38 58C40 52 44 49 49 48" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
      <path d="M51 56C51 44 70 44 70 56C70 63 60 63 60 72" stroke={INK} strokeWidth={11.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M51 56C51 44 70 44 70 56C70 63 60 63 60 72" stroke="#F2495C" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={60} cy={84} r={5} fill="#F2495C" stroke={INK} strokeWidth={2.6} />
      <Sparkle x={18} y={24} s={1.1} fill="#19B5AE" />
      <Sparkle x={103} y={26} s={0.9} fill="#F2495C" />
      <Sparkle x={104} y={92} s={0.8} fill="#9AD13B" />
      <Sparkle x={14} y={88} s={0.7} fill="#8A63D2" />
    </>
  ),
};
