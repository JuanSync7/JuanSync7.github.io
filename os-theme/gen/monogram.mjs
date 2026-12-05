// The site's SJ block mark, for the desktop art. Nothing here draws the mark:
// its geometry, colours and paint order come from astro/src/lib/mark/sj.ts (imported as TypeScript;
// node strips the types), the same module the site's MonogramBlock renders. This file only turns those
// layers into an SVG.
import { blockMark, EDGE_WIDTH } from '../../astro/src/lib/mark/sj.ts';

const f2 = (v) => v.toFixed(2);
const pts = (a) => a.map((q) => q.map(f2).join(',')).join(' ');

// The mark `h` units high with its middle at (cx, cy); `id` keeps gradient ids apart in one file.
export function markSvg(c, h, cx, cy, id) {
  const { view, layers } = blockMark(c);
  const k = h / view.h;
  const tx = cx - (view.x + view.w / 2) * k;
  const ty = cy - (view.y + view.h / 2) * k;
  const defs = [];
  const body = layers.map((l, i) => {
    if (l.kind === 'pin')
      return `<circle cx="${l.at[0]}" cy="${l.at[1]}" r="${l.r}" fill="${l.fill}" stroke="${l.ring}" stroke-width="${l.width}"/>`;
    let fill = l.fill;
    if (typeof fill !== 'string') {
      const g = `${id}-${i}`;
      const stops = fill.stops.map((s, n) => `<stop offset="${n / (fill.stops.length - 1)}" stop-color="${s}"/>`);
      defs.push(
        `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="${f2(fill.from[0])}" y1="${f2(fill.from[1])}" x2="${f2(fill.to[0])}" y2="${f2(fill.to[1])}">${stops.join('')}</linearGradient>`,
      );
      fill = `url(#${g})`;
    }
    const stroke = l.edge ? `stroke="${l.edge}" stroke-width="${EDGE_WIDTH}"` : `stroke="${fill}" stroke-width="0.4"`;
    return `<polygon points="${pts(l.points)}" fill="${fill}" ${stroke} stroke-linejoin="round"/>`;
  });
  return [
    `<defs>${defs.join('')}</defs>`,
    `<g transform="translate(${f2(tx)} ${f2(ty)}) scale(${k.toFixed(4)})">`,
    ...body,
    '</g>',
  ].join('\n');
}
