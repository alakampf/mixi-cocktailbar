import type { ReactNode } from 'react';
import { Ground, INK, SW, Shine, detail, ink } from './base';

// Obst-Illustrationen. Jede Funktion zeichnet in ein Feld von 120 × 120.

const GREEN = '#6DBE45';
const GREEN_D = '#4E9E34';

const f = (n: number) => n.toFixed(1);

/** Stiel: farbige Linie mit dunkler Kontur. */
function Stem({ d, color = GREEN_D, w = 3 }: { d: string; color?: string; w?: number }) {
  return (
    <>
      <path d={d} stroke={INK} strokeWidth={w + 4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={d} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </>
  );
}

/** Blatt mit optionaler Mittelader. */
function Leaf({ d, vein, fill = GREEN }: { d: string; vein?: string; fill?: string }) {
  return (
    <>
      <path d={d} fill={fill} {...ink} />
      {vein && <path d={vein} {...detail} strokeWidth={1.6} opacity={0.55} />}
    </>
  );
}

/** Schattensichel am rechten unteren Rand einer Kugel. */
function crescent(cx: number, cy: number, r: number, a1 = -55, a2 = 115, k = 1.15) {
  const rr = r - 1.6;
  const p = (a: number) => [cx + rr * Math.cos((a * Math.PI) / 180), cy + rr * Math.sin((a * Math.PI) / 180)];
  const [x1, y1] = p(a1);
  const [x2, y2] = p(a2);
  return `M${f(x1)} ${f(y1)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x2)} ${f(y2)}A${f(rr * k)} ${f(rr * k)} 0 0 0 ${f(x1)} ${f(y1)}Z`;
}

/** Kugelfrucht mit Schatten und Glanzlicht. */
function Ball({ cx, cy, r, fill, shade, shine = true }: { cx: number; cy: number; r: number; fill: string; shade: string; shine?: boolean }) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={fill} {...ink} />
      <path d={crescent(cx, cy, r)} fill={shade} opacity={0.5} />
      {shine && (
        <Shine
          d={`M${f(cx - r * 0.62)} ${f(cy - r * 0.12)}C${f(cx - r * 0.62)} ${f(cy - r * 0.42)} ${f(cx - r * 0.42)} ${f(cy - r * 0.6)} ${f(cx - r * 0.16)} ${f(cy - r * 0.64)}`}
        />
      )}
    </>
  );
}

/** Traube aus Kügelchen: kräftige Außenkontur, feine Linien innen. */
function Cluster({ pts, r, fill, shadeFrom, shade }: { pts: number[][]; r: number; fill: string; shadeFrom?: number; shade?: string }) {
  return (
    <>
      {pts.map(([x, y, rr], i) => (
        <circle key={`o${i}`} cx={x} cy={y} r={rr ?? r} fill={INK} stroke={INK} strokeWidth={SW * 2} />
      ))}
      {pts.map(([x, y, rr], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={rr ?? r} fill={shade && shadeFrom !== undefined && x >= shadeFrom ? shade : fill} stroke={INK} strokeWidth={2} />
      ))}
      {pts.map(([x, y, rr], i) => (
        <circle key={`h${i}`} cx={x - (rr ?? r) * 0.32} cy={y - (rr ?? r) * 0.34} r={(rr ?? r) * 0.22} fill="#fff" opacity={0.55} />
      ))}
    </>
  );
}

/** Schnittfläche einer Zitrusfrucht mit Segmenten. */
function CitrusCut({
  cx, cy, r, rind, flesh, pith = '#FFF4D2', n = 8, rot = 12,
}: { cx: number; cy: number; r: number; rind: string; flesh: string; pith?: string; n?: number; rot?: number }) {
  let lines = '';
  const glints: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((rot + (i * 360) / n) * Math.PI) / 180;
    lines += `M${f(cx)} ${f(cy)}L${f(cx + Math.cos(a) * (r - 6.5))} ${f(cy + Math.sin(a) * (r - 6.5))}`;
    const b = a + Math.PI / n;
    if (i % 2 === 0) {
      glints.push(
        <ellipse
          key={i}
          cx={cx + Math.cos(b) * (r * 0.52)}
          cy={cy + Math.sin(b) * (r * 0.52)}
          rx={r * 0.055}
          ry={r * 0.14}
          transform={`rotate(${f((b * 180) / Math.PI + 90)} ${f(cx + Math.cos(b) * (r * 0.52))} ${f(cy + Math.sin(b) * (r * 0.52))})`}
          fill="#fff"
          opacity={0.6}
        />,
      );
    }
  }
  return (
    <>
      <circle cx={cx} cy={cy} r={r} fill={rind} {...ink} />
      <circle cx={cx} cy={cy} r={r - 3.6} fill={pith} />
      <circle cx={cx} cy={cy} r={r - 6.5} fill={flesh} />
      <path d={lines} stroke={pith} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <circle cx={cx} cy={cy} r={2.6} fill={pith} />
      {glints}
    </>
  );
}

/** Schraffur innerhalb einer Ellipse (für Ananas und Mango-Würfel). */
function hatch(cx: number, cy: number, rx: number, ry: number, angleDeg: number, gap: number) {
  const a = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  const nx = -dy;
  const ny = dx;
  const R = Math.max(rx, ry);
  let d = '';
  for (let c = -R + gap / 2; c <= R; c += gap) {
    const ox = c * nx;
    const oy = c * ny;
    const A = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    const B = 2 * ((ox * dx) / (rx * rx) + (oy * dy) / (ry * ry));
    const C = (ox * ox) / (rx * rx) + (oy * oy) / (ry * ry) - 1;
    const D = B * B - 4 * A * C;
    if (D <= 0) continue;
    const t1 = (-B - Math.sqrt(D)) / (2 * A);
    const t2 = (-B + Math.sqrt(D)) / (2 * A);
    d += `M${f(cx + ox + t1 * dx)} ${f(cy + oy + t1 * dy)}L${f(cx + ox + t2 * dx)} ${f(cy + oy + t2 * dy)}`;
  }
  return d;
}

/** Kelchblätter (wie bei der Erdbeere), skalierbar. */
function Sepals({ x = 60, y = 40, s = 1, fill = GREEN }: { x?: number; y?: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-60 -40)`}>
      <path
        d="M60 40C55 31 42 28 32 35C40 36 45 40 49 46C53 41 57 41 60 46C63 41 67 41 71 46C75 40 80 36 88 35C78 28 65 31 60 40Z"
        fill={fill}
        stroke={INK}
        strokeWidth={SW / s}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </g>
  );
}

function Seed({ x, y, rot = 0, s = 1, fill = '#2B1B2E' }: { x: number; y: number; rot?: number; s?: number; fill?: string }) {
  return <path transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} d="M0-4.5C3-1.5 3.2 3 0 4.5C-3.2 3-3-1.5 0-4.5Z" fill={fill} />;
}

export const FRUIT_ART: Record<string, () => ReactNode> = {
  erdbeere: () => (
    <>
      <Ground />
      <path
        d="M60 105C41 99 23 77 26 55C27.5 43 39 37 60 37C81 37 92.5 43 94 55C97 77 79 99 60 105Z"
        fill="#E8354A"
        {...ink}
      />
      <path d="M84 46C92 52 93 68 82 86C76 95 67 102 60 105C79 99 97 77 94 55C93.4 50.5 90 47.5 84 46Z" fill="#B81F3C" opacity={0.5} />
      <Shine d="M36 58C36 51 40 47 46 46" />
      {[
        [45, 62], [59, 57], [73, 63], [51, 76], [67, 77], [59, 91], [80, 76], [39, 74],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={1.9} ry={2.7} fill="#FFE27A" stroke={INK} strokeWidth={1} />
      ))}
      <path
        d="M60 40C55 31 42 28 32 35C40 36 45 40 49 46C53 41 57 41 60 46C63 41 67 41 71 46C75 40 80 36 88 35C78 28 65 31 60 40Z"
        fill="#6DBE45"
        {...ink}
      />
      <path d="M60 38C60 31 62 25 67 21" stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
      <path d="M60 38C60 31 62 25 67 21" stroke="#4E9E34" strokeWidth={3} strokeLinecap="round" fill="none" />
      <path d="M49 46C47 41 44 38 40 36M71 46C73 41 76 38 80 36" {...detail} strokeWidth={1.6} opacity={0.6} />
    </>
  ),

  himbeere: () => (
    <>
      <Ground rx={26} />
      <Cluster
        r={9.5}
        fill="#E0245E"
        shade="#B81650"
        shadeFrom={78}
        pts={[
          [40, 49], [53.5, 47], [67, 47], [80.5, 49],
          [34.5, 61], [47.5, 60.5], [60.5, 60.5], [73.5, 60.5], [86.5, 61],
          [40.5, 73.5], [54, 74], [67, 74], [80.5, 73.5],
          [47.5, 86], [60.5, 87], [73.5, 86],
          [54.5, 97, 8.5], [66.5, 97, 8.5],
        ]}
      />
      <Sepals x={60} y={44} s={0.92} />
      <Stem d="M60 41C60 33 61 26 65 20" />
    </>
  ),

  blaubeere: () => (
    <>
      <Ground rx={34} />
      <Leaf d="M52 34C44 20 28 14 14 20C18 34 34 42 52 34Z" vein="M50 33C40 28 28 24 18 21" />
      <Ball cx={68} cy={42} r={21} fill="#4C5FC4" shade="#2E3A8C" />
      <Ball cx={82} cy={78} r={22} fill="#4C5FC4" shade="#2E3A8C" />
      <Ball cx={42} cy={72} r={27} fill="#5568D0" shade="#2E3A8C" />
      {[
        [74, 34, 6.5], [90, 70, 6.5], [50, 62, 8],
      ].map(([x, y, r], i) => {
        const pts: string[] = [];
        for (let k = 0; k < 10; k++) {
          const rr = k % 2 === 0 ? r : r * 0.5;
          const a = (Math.PI / 5) * k - Math.PI / 2;
          pts.push(`${f(x + Math.cos(a) * rr)},${f(y + Math.sin(a) * rr)}`);
        }
        return (
          <g key={i}>
            <polygon points={pts.join(' ')} fill="#27306F" stroke={INK} strokeWidth={1.8} strokeLinejoin="round" />
            <circle cx={x} cy={y} r={r * 0.28} fill="#6F7FDD" />
          </g>
        );
      })}
    </>
  ),

  banane: () => (
    <>
      <Ground cx={56} cy={107} rx={38} />
      {/* hintere Banane */}
      <path d="M83 20C68 36 44 46 13 52C8 53 7 60 12 62C48 74 80 64 94 22Z" fill="#F4C22B" {...ink} />
      <path d="M22 57C44 56 66 48 84 30" {...detail} opacity={0.45} />
      {/* vordere Banane */}
      <path
        d="M84 22C82 32 78 43 72 55C62 74 40 87 16 89C13 90 13 95 17 96C26 101 40 103 52 98C84 84 98 50 93 20Z"
        fill="#FFD93B"
        {...ink}
      />
      <path d="M52 98C84 84 98 50 93 20L90 24C92 52 78 78 50 91C40 95 28 96 18 94C27 100 40 103 52 98Z" fill="#E2A60F" opacity={0.55} />
      <path d="M86 30C83 52 66 76 24 92" {...detail} opacity={0.45} />
      <Shine d="M88 40C87 48 85 55 81 62" o={0.5} />
      {/* Stiel und Spitze */}
      <path d="M82 23L84 11C87 8.5 92 8.5 95.5 11L94.5 22Z" fill="#9C7A32" {...ink} />
      <path d="M13.5 90.5C12.5 92.5 13 95 15 96.5" stroke="#5C3D17" strokeWidth={5} strokeLinecap="round" fill="none" />
    </>
  ),

  apfel: () => (
    <>
      <Ground />
      <path
        d="M60 41C50 30 26 32 24 58C22 83 40 105 52 105C56 105 58 103 60 103C62 103 64 105 68 105C80 105 98 83 96 58C94 32 70 30 60 41Z"
        fill="#E63946"
        {...ink}
      />
      <path d="M82 39C90 45 93 58 91 70C89 86 78 100 68 105C80 105 98 83 96 58C95 48 90 42 82 39Z" fill="#A81E33" opacity={0.5} />
      <Shine d="M34 62C33 52 37 45 44 42" />
      <path d="M52 42C55 45 58 46 60 46C62 46 65 45 68 42" {...detail} />
      <Stem d="M60 45C60 36 61 28 65 20" color="#8A5A2B" />
      <Leaf d="M66 31C70 17 86 12 100 18C96 32 82 40 66 31Z" vein="M68 30C78 27 88 23 96 19" />
    </>
  ),

  orange: () => (
    <>
      <Ground cx={60} rx={40} />
      <Ball cx={46} cy={54} r={32} fill="#FF9F1C" shade="#D97300" />
      {[
        [34, 66], [44, 74], [56, 66], [30, 52], [48, 58], [60, 48], [40, 44],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.3} fill="#D97300" opacity={0.7} />
      ))}
      <Leaf d="M48 25C54 12 70 9 80 15C76 27 62 33 48 25Z" vein="M50 24C60 22 70 18 77 16" />
      <circle cx={46} cy={25} r={3} fill={GREEN_D} stroke={INK} strokeWidth={2} />
      <CitrusCut cx={80} cy={80} r={25} rind="#FF9F1C" flesh="#FFB43D" />
    </>
  ),

  ananas: () => (
    <>
      <Ground rx={26} />
      {/* Krone */}
      <path d="M52 50C40 48 28 40 24 28C37 28 50 37 57 48Z" fill={GREEN_D} {...ink} />
      <path d="M68 50C80 48 92 40 96 28C83 28 70 37 63 48Z" fill={GREEN_D} {...ink} />
      <path d="M56 49C46 42 40 28 41 15C51 22 59 34 61 47Z" fill={GREEN} {...ink} />
      <path d="M64 49C74 42 80 28 79 15C69 22 61 34 59 47Z" fill={GREEN} {...ink} />
      <path d="M60 50C53 38 55 20 60 7C65 20 67 38 60 50Z" fill="#8AD05A" {...ink} />
      {/* Frucht */}
      <path
        d="M60 45C80 45 88 60 87 78C86 96 76 107 60 107C44 107 34 96 33 78C32 60 40 45 60 45Z"
        fill="#F6B92B"
        {...ink}
      />
      <path d="M74 49C84 55 88 66 87 78C86 96 76 107 60 107C72 104 80 94 80 78C80 66 78 56 74 49Z" fill="#D98A0E" opacity={0.5} />
      <path d={hatch(60, 76, 24.5, 29, 42, 11)} stroke="#B86E0A" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <path d={hatch(60, 76, 24.5, 29, 138, 11)} stroke="#B86E0A" strokeWidth={2.2} strokeLinecap="round" fill="none" />
      <Shine d="M40 74C40 64 44 57 50 54" o={0.45} />
    </>
  ),

  mango: () => (
    <>
      <Ground cx={60} rx={40} />
      <path
        d="M38 58C34 35 53 15 75 17C95 19 105 37 101 57C97 77 79 91 60 89C46 87 40 74 38 58Z"
        fill="#FFB000"
        {...ink}
      />
      <path d="M40 57C37 37 54 19 74 19C62 26 52 40 50 58C49 68 52 78 56 86C47 82 42 70 40 57Z" fill="#F2495C" opacity={0.7} />
      <path d="M92 28C100 36 102 48 99 58C95 76 79 90 60 89C78 86 92 72 95 54C96 44 96 36 92 28Z" fill="#D97F00" opacity={0.5} />
      <Shine d="M60 30C66 25 73 24 80 26" o={0.55} />
      <Stem d="M78 19C79 15 81 12 84 10" color="#8A5A2B" w={2.6} />
      <Leaf d="M82 14C88 4 102 4 110 10C104 20 92 22 82 14Z" vein="M84 14C92 12 100 10 107 10" />
      {/* aufgeschnittene Wange mit Würfeln */}
      <g transform="rotate(-10 42 88)">
        <ellipse cx={42} cy={88} rx={28} ry={17.5} fill="#F28C00" {...ink} />
        <ellipse cx={42} cy={87} rx={23.5} ry={13.5} fill="#FFD84A" />
        <path d={hatch(42, 87, 23, 13, 55, 9)} stroke="#E08A00" strokeWidth={2} strokeLinecap="round" fill="none" />
        <path d={hatch(42, 87, 23, 13, 125, 9)} stroke="#E08A00" strokeWidth={2} strokeLinecap="round" fill="none" />
      </g>
    </>
  ),

  wassermelone: () => (
    <>
      <Ground rx={36} cy={110} />
      <g transform="rotate(-7 60 62)">
        <path d="M60 16L108 72C96 98 76 106 60 106C44 106 24 98 12 72Z" fill="#3E9B4F" />
        <path d="M22 80C34 96 48 101 60 101C72 101 86 96 98 80" stroke="#2B7A3B" strokeWidth={3} strokeDasharray="7 6" strokeLinecap="round" fill="none" />
        <path d="M60 16L104.2 67.5C93 91 75 98.5 60 98.5C45 98.5 27 91 15.8 67.5Z" fill="#F3F7D0" />
        <path d="M60 16L101.3 64.2C91 85 74 92.5 60 92.5C46 92.5 29 85 18.7 64.2Z" fill="#FF5A6E" />
        <path d="M60 16L101.3 64.2C97 73 91 80 83 85C90 68 80 40 60 16Z" fill="#D12F4E" opacity={0.4} />
        <path d="M60 16L108 72C96 98 76 106 60 106C44 106 24 98 12 72Z" fill="none" {...ink} />
        <Seed x={60} y={40} />
        <Seed x={49} y={56} rot={18} />
        <Seed x={71} y={57} rot={-18} />
        <Seed x={40} y={72} rot={24} />
        <Seed x={60} y={76} />
        <Seed x={80} y={73} rot={-24} />
        <Shine d="M36 62C40 56 45 49 50 43" o={0.5} />
      </g>
    </>
  ),

  kiwi: () => (
    <>
      <Ground cx={60} rx={40} />
      <g transform="rotate(-22 44 50)">
        <ellipse cx={44} cy={50} rx={31} ry={25} fill="#9B6B3D" {...ink} />
        <path d="M66 34C75 44 76 58 66 68C58 75 46 76 36 74C52 76 66 68 68 54C69 46 68 40 66 34Z" fill="#6E4622" opacity={0.5} />
        <path
          d="M26 44l3-3M36 38l3-3M48 36l3-2M30 56l3-3M42 50l3-3M54 46l3-2M38 64l3-3M50 60l3-3M22 52l2-2"
          {...detail}
          strokeWidth={1.8}
          opacity={0.45}
        />
        <Shine d="M22 46C24 38 30 33 38 31" o={0.35} />
      </g>
      <ellipse cx={76} cy={77} rx={28} ry={27} fill="#9B6B3D" {...ink} />
      <ellipse cx={76} cy={77} rx={24.5} ry={23.5} fill="#8CC63F" />
      <ellipse cx={76} cy={77} rx={17} ry={16} fill="#A5D85A" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const x = 76 + Math.cos(a) * 12.5;
        const y = 77 + Math.sin(a) * 11.5;
        return (
          <g key={i}>
            <path d={`M${f(76 + Math.cos(a) * 15.5)} ${f(77 + Math.sin(a) * 14.5)}L${f(76 + Math.cos(a) * 21)} ${f(77 + Math.sin(a) * 20)}`} stroke="#C9EC8B" strokeWidth={1.8} strokeLinecap="round" />
            <ellipse cx={x} cy={y} rx={1.5} ry={2.6} transform={`rotate(${f((a * 180) / Math.PI + 90)} ${f(x)} ${f(y)})`} fill="#231A2E" />
          </g>
        );
      })}
      <ellipse cx={76} cy={77} rx={7.5} ry={6.5} fill="#F3F4CF" />
    </>
  ),

  pfirsich: () => (
    <>
      <Ground />
      <path
        d="M60 36C42 26 20 40 22 66C24 91 42 105 60 105C78 105 96 91 98 66C100 40 78 26 60 36Z"
        fill="#FFB25A"
        {...ink}
      />
      <path d="M26 70C30 90 44 103 60 105C52 98 48 86 49 72C50 60 55 48 60 40C46 34 30 44 26 62C25.5 65 25.5 67 26 70Z" fill="#F4605A" opacity={0.6} />
      <path d="M86 40C94 48 97 58 96 68C94 90 78 105 60 105C74 100 88 88 90 66C91 56 90 47 86 40Z" fill="#E07A2B" opacity={0.45} />
      <path d="M60 37C53 50 51 78 58 101" {...detail} />
      <Shine d="M72 44C79 46 84 51 86 58" o={0.55} />
      <Stem d="M60 38C60 31 61 26 64 21" color="#8A5A2B" />
      <Leaf d="M64 28C70 13 86 9 100 15C96 29 80 37 64 28Z" vein="M66 27C76 25 87 20 96 16" />
    </>
  ),

  zitrone: () => (
    <>
      <Ground cx={60} rx={40} />
      <g transform="translate(47 49) rotate(-18)">
        <path
          d="M-38 1C-37-4-32-5-28-9C-21-23-7-28 8-26C21-24 29-16 32-7C35-5 40-4 40 1C40 5 36 6 33 9C28 20 15 27 0 27C-13 27-23 19-28 9C-32 6-38 5-38 1Z"
          fill="#FFDF3F"
          {...ink}
        />
        <path d="M33 9C28 20 15 27 0 27C-13 27-23 19-28 9C-22 16-12 20 0 20C14 20 26 14 32-7C35-5 40-4 40 1C40 5 36 6 33 9Z" fill="#DDA900" opacity={0.5} />
        <Shine d="M-20-10C-14-17-6-20 3-20" />
        <path d="M-10 4l1 1M2 8l1 1M14 2l1 1M-2-6l1 1M10-10l1 1" stroke="#DDA900" strokeWidth={2.2} strokeLinecap="round" opacity={0.8} />
      </g>
      <CitrusCut cx={80} cy={82} r={23} rind="#FFDF3F" flesh="#FFF08A" pith="#FFFBE6" />
    </>
  ),

  limette: () => (
    <>
      <Ground cx={60} rx={40} />
      <g transform="translate(46 52) rotate(-14)">
        <path
          d="M-31 2C-32-15-18-30 0-30C16-30 28-19 30-5C33-4 36-2 36 2C36 5 33 7 30 8C27 21 15 31 0 31C-17 31-30 18-31 2Z"
          fill="#6FBF3B"
          {...ink}
        />
        <path d="M30 8C27 21 15 31 0 31C-10 31-19 26-25 19C-17 24-8 25 0 24C14 22 24 12 26-12C28-9 29.500-7 30-5C33-4 36-2 36 2C36 5 33 7 30 8Z" fill="#3F8A22" opacity={0.5} />
        <Shine d="M-21-6C-19-15-12-21-3-23" />
        <path d="M-8 6l1 1M4 10l1 1M12 0l1 1M-2-8l1 1" stroke="#3F8A22" strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
      </g>
      <CitrusCut cx={80} cy={81} r={24} rind="#6FBF3B" flesh="#D2EA7C" pith="#F5FADB" />
    </>
  ),

  birne: () => (
    <>
      <Ground />
      <path
        d="M60 27C50 27 46 37 46 47C46 59 30 65 28 83C26 98 42 106 60 106C78 106 94 98 92 83C90 65 74 59 74 47C74 37 70 27 60 27Z"
        fill="#CBDD4B"
        {...ink}
      />
      <path d="M68 31C72 36 72 42 72 48C73 60 86 68 86 84C86 96 74 104 60 106C78 106 94 98 92 83C90 65 74 59 74 47C74 40 72 34 68 31Z" fill="#8FA823" opacity={0.5} />
      <path d="M34 86C34 96 44 102 56 104C46 98 40 90 40 80C38 81 34 83 34 86Z" fill="#F2A65A" opacity={0.35} />
      <Shine d="M38 82C38 74 43 68 49 63" />
      <path d="M52 78l1 1M64 86l1 1M58 68l1 1M70 74l1 1M48 92l1 1" stroke="#8FA823" strokeWidth={2.2} strokeLinecap="round" />
      <Stem d="M60 29C60 22 61 17 65 12" color="#8A5A2B" />
      <Leaf d="M65 20C72 8 86 6 97 12C92 24 78 29 65 20Z" vein="M67 20C76 18 86 14 94 12" />
    </>
  ),

  kirsche: () => (
    <>
      <Ground cx={60} rx={38} />
      <Leaf d="M63 16C72 4 92 4 106 14C96 28 76 30 63 16Z" vein="M66 16C78 16 92 15 102 14" />
      <Stem d="M40 62C42 44 50 28 63 16" w={2.6} />
      <Stem d="M80 58C78 42 72 28 63 16" w={2.6} />
      <Ball cx={82} cy={78} r={21} fill="#D7263D" shade="#9C1230" />
      <Ball cx={39} cy={82} r={22} fill="#E02F45" shade="#9C1230" />
      <path d="M33 63C37 66 42 66 46 63" {...detail} />
      <path d="M76 60C80 63 84 63 88 60" {...detail} />
    </>
  ),

  traube: () => (
    <>
      <Ground rx={26} />
      <Stem d="M60 34C60 26 62 19 68 12" color="#8A5A2B" />
      <Leaf
        d="M58 30C54 20 44 12 30 10C30 16 26 20 16 22C20 30 20 36 16 42C28 44 40 42 48 36C52 36 56 34 58 30Z"
        vein="M56 30C46 28 34 24 22 23M40 27C38 22 35 17 32 13M38 28C34 32 28 36 22 40"
      />
      <Cluster
        r={11}
        fill="#8A49B8"
        shade="#6A3396"
        shadeFrom={76}
        pts={[
          [41, 44], [61, 42], [81, 44],
          [32, 59], [51, 58], [70, 58], [89, 59],
          [42, 73], [61, 73], [80, 73],
          [51, 87], [70, 87],
          [61, 98, 9.5],
        ]}
      />
    </>
  ),

  brombeere: () => (
    <>
      <Ground rx={28} />
      <Leaf
        d="M70 40C74 24 90 14 108 16C108 22 110 26 114 30C106 34 106 40 108 46C96 50 80 50 70 40Z"
        vein="M72 40C84 36 96 28 106 18"
        fill={GREEN_D}
      />
      <Cluster
        r={9.5}
        fill="#4A2A78"
        shade="#33195A"
        shadeFrom={72}
        pts={[
          [46, 44], [60, 42], [74, 45],
          [36, 56], [50, 56], [64, 56], [78, 57], [86, 66, 8],
          [32, 69], [45, 70], [59, 70], [73, 70],
          [37, 82], [51, 84], [65, 84], [78, 82],
          [46, 96], [60, 98], [72, 95],
        ]}
      />
      <Sepals x={59} y={37} s={0.7} />
      <Stem d="M59 34C59 28 60 22 63 17" />
    </>
  ),

  maracuja: () => (
    <>
      <Ground cx={60} rx={40} />
      <Stem d="M44 22C44 17 46 13 50 10" color="#8A5A2B" w={2.6} />
      <Ball cx={44} cy={52} r={31} fill="#6A2F82" shade="#3F1857" />
      {[
        [30, 62], [42, 72], [54, 64], [34, 46], [48, 50], [58, 44], [44, 36],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.4} fill="#A06AB8" opacity={0.8} />
      ))}
      <circle cx={78} cy={79} r={26} fill="#6A2F82" {...ink} />
      <circle cx={78} cy={79} r={22} fill="#F7E7C6" />
      <circle cx={78} cy={79} r={18} fill="#FFB534" />
      {[
        [78, 68, 0], [88, 73, 55], [89, 85, 125], [78, 91, 180], [67, 85, 235], [67, 73, 305], [78, 79, 20],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={4.4} ry={5.4} transform={`rotate(${r} ${x} ${y})`} fill="#FFD772" />
          <Seed x={x} y={y} rot={r} s={0.8} fill="#2A1838" />
        </g>
      ))}
    </>
  ),

  mandarine: () => (
    <>
      <Ground cx={60} rx={40} />
      <ellipse cx={50} cy={52} rx={34} ry={30} fill="#FF8F1F" {...ink} />
      <path d="M74 31C82 38 85 48 83 58C80 72 66 82 50 82C64 78 74 68 76 54C77 45 77 38 74 31Z" fill="#D96800" opacity={0.5} />
      <Shine d="M26 48C27 39 33 32 41 29" />
      {[
        [38, 62], [50, 68], [60, 58], [34, 48], [50, 50], [62, 44],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={1.3} fill="#D96800" opacity={0.7} />
      ))}
      <Leaf d="M52 23C58 9 74 6 86 12C81 25 66 31 52 23Z" vein="M54 22C64 20 74 15 82 13" />
      <circle cx={50} cy={23} r={3} fill={GREEN_D} stroke={INK} strokeWidth={2} />
      {/* zwei Schnitze */}
      {[
        [88, 80, 118, '#FFA63A'], [66, 95, 172, '#FFB04A'],
      ].map(([x, y, r, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0-12C11-12 20-4 21 7C12 3-12 3-21 7C-20-4-11-12 0-12Z" fill={fill as string} {...ink} />
          <path d="M-13-1C-8-6 8-6 13-1" stroke="#FFE2B0" strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M0-7V0M-7-4L-5 1M7-4L5 1" stroke="#FFE2B0" strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </g>
      ))}
    </>
  ),

  gurke: () => (
    <>
      <Ground cx={60} rx={40} />
      <g transform="rotate(-16 56 44)">
        <path d="M24 28C10 30 10 58 24 60L88 60L88 28Z" fill="#4E9E34" {...ink} />
        <path d="M24 60L88 60L88 50L22 50C19 54 20 58 24 60Z" fill="#2F7A22" opacity={0.5} />
        <path d="M26 36H76M30 44H70" stroke="#8AD05A" strokeWidth={3} strokeLinecap="round" strokeDasharray="12 7" opacity={0.8} />
        <ellipse cx={88} cy={44} rx={9} ry={16} fill="#DDF3B4" {...ink} />
        <ellipse cx={88} cy={44} rx={4.5} ry={9.5} fill="#BFE58A" />
        <Seed x={88} y={39} s={0.6} fill="#F6FBDD" />
        <Seed x={88} y={49} s={0.6} fill="#F6FBDD" />
      </g>
      {[
        [38, 86, 0], [78, 88, 40],
      ].map(([x, y, rot], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={18} fill="#4E9E34" {...ink} />
          <circle cx={x} cy={y} r={14.5} fill="#DDF3B4" />
          <circle cx={x} cy={y} r={9} fill="#C4E893" />
          {[0, 120, 240].map((a) => (
            <g key={a} transform={`rotate(${a + rot} ${x} ${y})`}>
              <Seed x={x - 2.4} y={y - 5.4} s={0.62} rot={-12} fill="#F6FBDD" />
              <Seed x={x + 2.4} y={y - 5.4} s={0.62} rot={12} fill="#F6FBDD" />
            </g>
          ))}
        </g>
      ))}
    </>
  ),

  karotte: () => (
    <>
      <Ground cx={52} rx={36} />
      <path d="M78 36C70 28 66 18 70 8C80 12 86 22 84 34Z" fill={GREEN_D} {...ink} />
      <path d="M84 38C92 28 104 24 114 28C110 40 98 46 86 42Z" fill={GREEN_D} {...ink} />
      <path d="M80 36C80 22 88 12 98 8C102 18 98 30 86 40Z" fill={GREEN} {...ink} />
      <path
        d="M78 33C90 39 93 52 85 61C69 78 43 99 22 105C17 106 14 103 16 98C26 76 47 50 61 36C67 30 73 30 78 33Z"
        fill="#FF8A1F"
        {...ink}
      />
      <path d="M85 61C69 78 43 99 22 105C19 105.5 17 105 16 103C36 96 60 78 76 60C82 53 85 46 84 40C90 46 90 55 85 61Z" fill="#D96300" opacity={0.5} />
      <path d="M62 46C66 47 69 50 70 53M50 60C54 61 57 64 58 67M40 74C43 75 45 77 46 80M70 62C72 63 74 65 74 67M30 88C32 89 34 91 34 93" {...detail} strokeWidth={2} opacity={0.6} />
      <Shine d="M40 70C46 61 53 53 60 46" o={0.5} />
    </>
  ),

  johannisbeere: () => (
    <>
      <Ground rx={28} />
      <Leaf
        d="M64 20C68 8 82 2 96 4C96 10 100 13 106 15C100 20 100 26 104 31C92 35 76 32 64 20Z"
        vein="M66 20C78 16 90 10 96 6M80 15C86 18 94 24 101 30"
      />
      <path d="M64 20C58 34 56 60 60 90M58 40L46 38M57 46L72 44M57 60L42 60M58 66L70 66M59 82L50 82M60 86L72 84" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" />
      <path d="M64 20C58 34 56 60 60 90M58 40L46 38M57 46L72 44M57 60L42 60M58 66L70 66M59 82L50 82M60 86L72 84" stroke={GREEN_D} strokeWidth={2.4} strokeLinecap="round" fill="none" />
      {[
        [42, 38, 11], [76, 44, 11], [36, 61, 12], [74, 67, 12], [45, 84, 12], [76, 88, 11], [60, 99, 9],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <Ball cx={x} cy={y} r={r} fill="#E5273F" shade="#A31230" />
          <circle cx={x + r * 0.2} cy={y + r * 0.62} r={1.7} fill="#5A0F22" />
        </g>
      ))}
    </>
  ),

  kokosnuss: () => (
    <>
      <Ground cx={60} cy={110} rx={36} />
      <g transform="rotate(-8 60 64)">
        <path d="M14 54C14 86 34 108 60 108C86 108 106 86 106 54C106 44 86 37 60 37C34 37 14 44 14 54Z" fill="#8B5A2B" {...ink} />
        <path d="M106 54C106 86 86 108 60 108C50 108 41 105 34 99C56 104 84 92 96 62C98 60 102 57 106 54Z" fill="#5C3716" opacity={0.5} />
        <path
          d="M22 72C27 86 36 96 48 102M36 76C40 88 47 96 56 101M54 80C56 88 60 96 66 102M74 78C74 86 72 94 68 100M90 72C88 80 84 88 78 94"
          {...detail}
          strokeWidth={1.8}
          opacity={0.5}
        />
        <ellipse cx={60} cy={54} rx={46} ry={17} fill="#FFFDF5" {...ink} />
        <ellipse cx={60} cy={55} rx={35} ry={11} fill="#EDE1CB" stroke={INK} strokeWidth={2.2} />
        <path d="M27 53C36 46 48 44 60 44C72 44 84 46 93 53C84 50 72 49 60 49C48 49 36 50 27 53Z" fill="#CDBB9C" opacity={0.8} />
        <path d="M20 52C22 48 26 45 31 43" stroke="#fff" strokeWidth={3} strokeLinecap="round" fill="none" />
      </g>
    </>
  ),

  granatapfel: () => (
    <>
      <Ground cx={60} rx={40} />
      <path d="M36 32L31 13L41 21L47 10L53 21L63 13L58 32Z" fill="#C9213F" {...ink} />
      <Ball cx={47} cy={59} r={33} fill="#D42A45" shade="#8F1230" />
      <path d="M38 31C42 34 52 34 56 31" {...detail} />
      <circle cx={82} cy={83} r={24} fill="#C9213F" {...ink} />
      <circle cx={82} cy={83} r={20} fill="#FCE8D2" />
      {[
        [74, 72], [83, 69], [91, 74], [69, 81], [78, 80], [87, 81], [95, 84], [72, 90], [81, 90], [90, 92], [79, 98], [87, 99],
      ].map(([x, y], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y} rx={3.8} ry={4.6} transform={`rotate(${(i * 37) % 60 - 30} ${x} ${y})`} fill="#E5273F" stroke={INK} strokeWidth={1.3} />
          <circle cx={x - 1.1} cy={y - 1.4} r={0.9} fill="#fff" opacity={0.8} />
        </g>
      ))}
    </>
  ),

  holunder: () => {
    const flowers: number[][] = [
      [43, 31], [61, 25], [79, 31],
      [26, 47], [45, 49], [62, 43], [79, 49], [96, 47],
      [35, 64], [54, 63], [71, 64], [88, 63],
    ];
    return (
      <>
        <Ground rx={30} />
        <Stem d="M60 108C60 96 60 86 60 76M60 78L30 56M60 78L46 44M60 78L61 38M60 78L78 44M60 78L92 56" w={2.4} />
        <Leaf d="M58 97C46 84 30 83 16 91C27 103 46 106 58 97Z" vein="M56 97C44 94 32 92 22 91" />
        <Leaf d="M62 99C74 86 90 85 104 93C93 105 74 108 62 99Z" vein="M64 99C76 96 88 94 98 93" fill={GREEN_D} />
        {flowers.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <circle
                key={a}
                cx={Math.cos((a * Math.PI) / 180) * 5.4}
                cy={Math.sin((a * Math.PI) / 180) * 5.4}
                r={4.6}
                fill="#FFFDF5"
                stroke={INK}
                strokeWidth={1.6}
              />
            ))}
            <circle r={5.2} fill="#FFFDF5" />
            <circle r={2.8} fill="#FFD34D" stroke={INK} strokeWidth={1.2} />
          </g>
        ))}
      </>
    );
  },

  hafer: () => {
    const grains: number[][] = [
      // x, y, Drehung, Anschluss x, y
      [69, 36, 196, 68, 36],
      [85, 37, -28, 66, 42],
      [44, 38, 26, 63, 50],
      [83, 56, -24, 60, 60],
      [36, 58, 24, 57, 70],
      [76, 76, -22, 54, 80],
    ];
    return (
      <>
        <Ground cx={52} rx={30} />
        <Leaf d="M46 104C38 90 26 82 12 80C18 94 30 104 44 108Z" fill="#B9CC4A" vein="M44 104C36 96 26 88 16 83" />
        <path
          d={`M44 110C50 84 58 58 68 34${grains.map(([x, y, , ax, ay]) => `M${ax} ${ay}L${x} ${y}`).join('')}`}
          stroke={INK}
          strokeWidth={6.5}
          strokeLinecap="round"
          fill="none"
        />
        <path
          d={`M44 110C50 84 58 58 68 34${grains.map(([x, y, , ax, ay]) => `M${ax} ${ay}L${x} ${y}`).join('')}`}
          stroke="#D9A22B"
          strokeWidth={2.8}
          strokeLinecap="round"
          fill="none"
        />
        {grains.map(([x, y, rot], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path d="M0-1C7 5 8 16 0 24C-8 16-7 5 0-1Z" fill="#F2C94C" stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
            <path d="M3 5C6 10 5 16 1 21C6 16 7 9 3 5Z" fill="#C9962A" opacity={0.7} />
            <path d="M0 5V18" {...detail} strokeWidth={1.6} opacity={0.6} />
          </g>
        ))}
      </>
    );
  },

  mandel: () => (
    <>
      <Ground cx={60} rx={38} />
      {[
        [78, 60, 24, 1.28, '#B8773B'],
        [44, 66, -22, 1.4, '#C98A4B'],
      ].map(([x, y, rot, s, fill], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
          <path d="M0-27C14-15 19 4 13 16C8 25-8 25-13 16C-19 4-14-15 0-27Z" fill={fill as string} stroke={INK} strokeWidth={SW / (s as number)} strokeLinejoin="round" />
          <path d="M6-16C13-6 15 6 11 15C7 22-2 23-8 21C2 20 8 14 9 4C9.500-3 8-10 6-16Z" fill="#7C4A1E" opacity={0.5} />
          <path d="M-4-12C-7-4-8 6-5 14M1-16C0-6 0 6 2 16M-8 0C-9 5-8 10-7 14" stroke="#7C4A1E" strokeWidth={1.4} strokeLinecap="round" fill="none" opacity={0.8} />
          <path d="M-8-6C-7-12-4-17-1-20" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" fill="none" opacity={0.45} />
        </g>
      ))}
    </>
  ),

  ahorn: () => (
    <>
      <Ground rx={24} cy={112} />
      <g transform="rotate(8 60 60)">
        <Stem d="M60 84C60 92 61 100 64 108" color="#8A5A2B" />
        <path
          d="M60 10L67 27L77 22L74 46L89 34L91 44L105 43L98 58L106 64L82 80L86 90L60 86L34 90L38 80L14 64L22 58L15 43L29 44L31 34L46 46L43 22L53 27Z"
          fill="#E4472F"
          {...ink}
        />
        <path d="M60 10L67 27L77 22L74 46L89 34L91 44L105 43L98 58L106 64L82 80L86 90L60 86L60 10Z" fill="#B32A1C" opacity={0.35} />
        <path d="M60 86V22M60 82L96 52M60 82L24 52M60 62L76 36M60 62L44 36M60 84L82 82M60 84L38 82" {...detail} strokeWidth={1.8} opacity={0.6} />
      </g>
    </>
  ),
};
