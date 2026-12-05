// The site's SJ monogram, for the desktop art and the terminal banner. Its geometry is read from the
// site, never copied: the paths, ties and pins from MONOGRAM in figures/kit/cards/back.ts, the stroke
// widths and pin radius from ui/Monogram.astro. Change the mark there and `generate.mjs` follows.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'astro', 'src');

function readMark() {
  const kit = readFileSync(join(src, 'figures', 'kit', 'cards', 'back.ts'), 'utf8');
  const block = kit.slice(kit.indexOf('export const MONOGRAM'));
  const str = (key) => {
    const m = block.match(new RegExp(`\\b${key}: '([^']+)'`));
    if (!m) throw new Error(`monogram: no ${key} in back.ts`);
    return m[1];
  };
  const view = block.match(/view: \{ x: (\d+), y: (\d+), w: (\d+), h: (\d+) \}/);
  const ties = [...block.match(/ties: \[([^\]]+)\]/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
  const pins = [...block.match(/pins: \[([\s\S]*?)\n {2}\]/)[1].matchAll(/\[(\d+), (\d+)\]/g)].map((m) => [+m[1], +m[2]]);
  const astro = readFileSync(join(src, 'components', 'ui', 'Monogram.astro'), 'utf8');
  const width = (cls) => {
    const m = astro.match(new RegExp(`\\n  \\.${cls} \\{[^}]*stroke-width: (\\d+)`));
    if (!m) throw new Error(`monogram: no stroke-width for .${cls} in Monogram.astro`);
    return +m[1];
  };
  const r = +astro.match(/class="pin top" cx="\d+" cy="\d+" r="(\d+)"/)[1];
  return {
    view: { x: +view[1], y: +view[2], w: +view[3], h: +view[4] },
    s: str('s'),
    j: str('j'),
    ties,
    pins,
    net: width('net'),
    tie: width('tie'),
    pinStroke: width('pin'),
    r,
  };
}

export const MARK = readMark();

// The whole mark with its strokes and pins: the view plus what sticks out of it.
const PAD = Math.max(MARK.r + MARK.pinStroke / 2, MARK.net / 2);
const BOX = { x: MARK.view.x - PAD, y: MARK.view.y - PAD, w: MARK.view.w + 2 * PAD, h: MARK.view.h + 2 * PAD };

// c: { s, j, tie, pin, pinFill }. Draws the mark `h` units high with its middle at (cx, cy).
export function monogramSvg(c, h, cx, cy) {
  const k = h / BOX.h;
  const tx = cx - (BOX.x + BOX.w / 2) * k;
  const ty = cy - (BOX.y + BOX.h / 2) * k;
  const line = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
  return [
    `<g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(4)})">`,
    ...MARK.ties.map((d) => `<path d="${d}" ${line} stroke="${c.tie}" stroke-width="${MARK.tie}"/>`),
    `<path d="${MARK.s}" ${line} stroke="${c.s}" stroke-width="${MARK.net}"/>`,
    `<path d="${MARK.j}" ${line} stroke="${c.j}" stroke-width="${MARK.net}"/>`,
    ...MARK.pins.map(
      ([x, y]) => `<circle cx="${x}" cy="${y}" r="${MARK.r}" fill="${c.pinFill}" stroke="${c.pin}" stroke-width="${MARK.pinStroke}"/>`,
    ),
    '</g>',
  ].join('\n');
}

// An absolute M/L/H/V/Q path as a polyline (curves sampled), for measuring distances.
function polyline(d) {
  const tok = d.match(/[MLHVQ]|-?\d+(?:\.\d+)?/g);
  const pts = [];
  let [x, y] = [0, 0];
  let i = 0;
  const num = () => +tok[i++];
  while (i < tok.length) {
    const cmd = tok[i++];
    if (cmd === 'M' || cmd === 'L') [x, y] = [num(), num()];
    else if (cmd === 'H') x = num();
    else if (cmd === 'V') y = num();
    else if (cmd === 'Q') {
      const [qx, qy, ex, ey] = [num(), num(), num(), num()];
      for (let s = 1; s <= 16; s++) {
        const t = s / 16;
        const a = (1 - t) * (1 - t);
        const b = 2 * (1 - t) * t;
        pts.push([a * x + b * qx + t * t * ex, a * y + b * qy + t * t * ey]);
      }
      [x, y] = [ex, ey];
      continue;
    } else throw new Error(`monogram: path command ${cmd} is not read`);
    pts.push([x, y]);
  }
  return pts;
}

function distance(q, pts) {
  let best = Infinity;
  for (let n = 1; n < pts.length; n++) {
    const [[ax, ay], [bx, by]] = [pts[n - 1], pts[n]];
    const [dx, dy] = [bx - ax, by - ay];
    const len = dx * dx + dy * dy;
    const t = len ? Math.max(0, Math.min(1, ((q[0] - ax) * dx + (q[1] - ay) * dy) / len)) : 0;
    best = Math.min(best, Math.hypot(q[0] - ax - t * dx, q[1] - ay - t * dy));
  }
  return best;
}

// The mark as pixel rows, `rows` high: S and J (the nets), t (a tie), P (a pin's ring), . (ground,
// which is also the inside of a pin). Later layers cover earlier ones, as in the SVG.
export function monogramPixels(rows) {
  const u = BOX.h / rows;
  const cols = Math.round(BOX.w / u);
  const nets = { S: polyline(MARK.s), J: polyline(MARK.j) };
  const ties = MARK.ties.map(polyline);
  const at = (q) => {
    let ch = '.';
    if (ties.some((t) => distance(q, t) <= MARK.tie / 2)) ch = 't';
    if (distance(q, nets.S) <= MARK.net / 2) ch = 'S';
    if (distance(q, nets.J) <= MARK.net / 2) ch = 'J';
    for (const [px, py] of MARK.pins) {
      const d = Math.hypot(q[0] - px, q[1] - py);
      if (d <= MARK.r + MARK.pinStroke / 2) ch = d >= MARK.r - MARK.pinStroke / 2 ? 'P' : '.';
    }
    return ch;
  };
  // Each pixel takes the layer that covers most of it (4 x 4 samples); a tie, the thinnest, wins
  // from a quarter, so it still shows between the stems.
  const N = 4;
  const out = [];
  for (let j = 0; j < rows; j++) {
    let line = '';
    for (let i = 0; i < cols; i++) {
      const n = { '.': 0, S: 0, J: 0, t: 0, P: 0 };
      for (let a = 0; a < N; a++)
        for (let b = 0; b < N; b++) n[at([BOX.x + (i + (a + 0.5) / N) * u, BOX.y + (j + (b + 0.5) / N) * u])]++;
      const ink = Object.entries(n).filter(([k]) => k !== '.').sort((p, q) => q[1] - p[1]);
      const [k, c] = ink[0];
      line += n.t >= N * N * 0.25 && n.t >= c * 0.5 ? 't' : c >= N * N * 0.4 ? k : '.';
    }
    out.push(line);
  }
  return out;
}

// shell/logo.sh: the mark for the banner. JS_LOGO_PX holds two pixel rows per text row, drawn in half
// blocks; JS_LOGO is the same mark in ASCII for terminals without Unicode or colour.
export function shellLogo(rows = 36) {
  let px = monogramPixels(rows);
  // Trim the empty margin, keeping one clear column each side and an even number of rows.
  const blank = (r) => !/[^.]/.test(r);
  while (blank(px[0])) px.shift();
  while (blank(px[px.length - 1])) px.pop();
  if (px.length % 2) px.push('.'.repeat(px[0].length));
  const first = Math.min(...px.map((r) => r.search(/[^.]/).valueOf()).filter((n) => n >= 0)) - 1;
  const last = Math.max(...px.map((r) => r.length - 1 - [...r].reverse().join('').search(/[^.]/))) + 2;
  px = px.map((r) => r.slice(Math.max(0, first), last));
  const glyph = { S: '#', J: '@', t: '-', P: 'o', '.': ' ' };
  const ascii = [];
  for (let j = 0; j < px.length; j += 2) {
    let line = '';
    for (let i = 0; i < px[j].length; i++) line += glyph[px[j][i] !== '.' ? px[j][i] : px[j + 1][i]];
    ascii.push(line);
  }
  const q = (a) => a.map((r) => `'${r}'`).join('\n');
  return `# shellcheck shell=bash disable=SC2034
# The SJ monogram for the banner. generated by os-theme/generate.mjs (gen/monogram.mjs); do not edit.
# S the S net (strong ink), J the J net (signal), t a tie, P a pin, . ground.
JS_LOGO_PX=(
${q(px)}
)
JS_LOGO=(
${q(ascii)}
)
`;
}
