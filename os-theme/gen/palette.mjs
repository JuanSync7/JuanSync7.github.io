// Reads the site's CSS tokens and turns them into the terminal palette: two themes (night, day),
// sixteen ANSI colours, the syntax roles and the reading scale. Every colour starts at a token; the
// ones the tokens hold for the dark page only (the terminal dots, the chart blues) are carried to the
// cream page by darkening them until they meet WCAG AA against its ground, and the check below
// measures every text colour, and the cursor, against the ground it is on.

const AA = 4.5;
// WCAG 1.4.11: a thing that must be seen but is not read, such as the cursor.
const AA_SHAPE = 3;
// How far a bright ANSI colour, or a hovered button, moves from its plain colour.
const LIFT = 0.22;

function parseTokens(css) {
  const map = new Map();
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let m;
  while ((m = re.exec(css))) if (!map.has(m[1])) map.set(m[1], m[2].trim());
  return map;
}

function resolver(map) {
  const get = (name, scheme, depth = 0) => {
    if (depth > 10) throw new Error(`token loop at ${name}`);
    const raw = map.get(name);
    if (raw === undefined) throw new Error(`token ${name} not found`);
    let v = raw;
    const ld = /^light-dark\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)$/.exec(v);
    if (ld) v = scheme === 'day' ? ld[1] : ld[2];
    const ref = /^var\((--[a-z0-9-]+)\)$/.exec(v);
    if (ref) return get(ref[1], scheme, depth + 1);
    return v;
  };
  return get;
}

export const hexToRgb = (h) => {
  const s = h.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(s)) throw new Error(`not a 6-digit hex colour: ${h}`);
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
};
export const rgbToHex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const lum = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const mix = (a, b, t) => {
  const [p, q] = [hexToRgb(a), hexToRgb(b)];
  return rgbToHex(p.map((v, i) => v + (q[i] - v) * t));
};
// Move a colour towards `toward` in 1% steps until it reads at `min` against `bg`.
const reach = (hex, bg, toward, min = AA) => {
  for (let t = 0; t <= 1.0001; t += 0.01) {
    const c = mix(hex, toward, t);
    if (contrast(c, bg) >= min) return c;
  }
  throw new Error(`${hex} cannot reach ${min}:1 on ${bg}`);
};

// xterm 256: the 6x6x6 cube and the grey ramp (16..255). 0..15 are left out on purpose: they are
// whatever the terminal's own palette says.
const XTERM = [];
const steps = [0, 95, 135, 175, 215, 255];
for (let r = 0; r < 6; r++)
  for (let g = 0; g < 6; g++) for (let b = 0; b < 6; b++) XTERM.push([16 + r * 36 + g * 6 + b, [steps[r], steps[g], steps[b]]]);
for (let i = 0; i < 24; i++) XTERM.push([232 + i, [8 + i * 10, 8 + i * 10, 8 + i * 10]]);
export const to256 = (hex) => {
  const [r, g, b] = hexToRgb(hex);
  let best = 16;
  let bestD = Infinity;
  for (const [idx, [R, G, B]] of XTERM) {
    const rm = (r + R) / 2;
    const d = (2 + rm / 256) * (r - R) ** 2 + 4 * (g - G) ** 2 + (2 + (255 - rm) / 256) * (b - B) ** 2;
    if (d < bestD) [best, bestD] = [idx, d];
  }
  return best;
};

// For a terminal with only 8/16 colours: which ANSI slot stands in for each role.
const ANSI16 = {
  fg: 39, strong: 97, muted: 90, signal: 91, signal2: 94, red: 31, amber: 33, green: 32,
  cyan: 36, violet: 35, h1: 97, h2: 97, h3: 97, h4: 39, link: 91, line: 90,
};

function theme(get, scheme) {
  const t = (n) => get(n, scheme);
  // Night is the code window's gunmetal. Day is the notepad's punched strip: the code window's cream and
  // even the page paper read as white when they fill a screen (Juan chose the strip, 5 December 2026).
  const bg = scheme === 'day' ? t('--pp-strip') : t('--pp-term-ground');
  const strong = t('--pp-term-ink');
  const darkest = scheme === 'day' ? strong : bg;
  const lightest = scheme === 'day' ? bg : strong;
  const ink = (hex) => reach(hex, bg, scheme === 'day' ? darkest : lightest);
  const c = {
    bg,
    ground: t('--pp-ground'),
    panel: t('--pp-strip'),
    line: t('--pp-term-line'),
    outline: t('--pp-outline'),
    fg: t('--pp-ink'),
    strong,
    muted: ink(t('--pp-term-muted')),
    signal: ink(t('--pp-signal-text')),
    signalFill: t('--pp-signal'),
    // The signal orange is under 3:1 on the punched strip, so the day cursor takes a shade of it that can be seen.
    cursor: reach(t('--pp-signal'), bg, scheme === 'day' ? darkest : lightest, AA_SHAPE),
    signalShade: t('--pp-signal-shadow'),
    onSignal: t('--pp-on-signal'),
    // A hovered button keeps its near-black words (VS Code cannot recolour them), so its fill goes lighter, never darker.
    signalHover: mix(t('--pp-signal'), lightest, LIFT),
    signal2: ink(t('--pp-signal-2-text')),
    red: ink(t('--nt-term-red')),
    amber: ink(t('--nt-term-amber')),
    green: ink(t('--nt-term-green')),
    cyan: ink(t('--cp-eda')),
    violet: ink(t('--lofi-accent')),
    dot1: t('--pp-term-dot-1'),
    dot2: t('--pp-term-dot-2'),
    dot3: t('--pp-term-dot-3'),
    h1: ink(t('--pp-read-title')),
    h2: ink(t('--pp-read-h2')),
    h3: ink(t('--pp-read-h3')),
    h4: ink(t('--pp-read-h4')),
    body: ink(t('--pp-read-body')),
  };
  c.link = c.signal;
  const bright = (hex) => ink(mix(hex, scheme === 'day' ? darkest : lightest, LIFT));
  c.selection = scheme === 'day' ? t('--pp-rule') : t('--pp-term-line');
  c.ansi = [
    scheme === 'day' ? strong : c.panel, c.red, c.green, c.amber, c.signal2, c.violet, c.cyan,
    scheme === 'day' ? t('--pp-ink-muted') : c.fg,
    c.muted, bright(c.red), bright(c.green), bright(c.amber), bright(c.signal2), bright(c.violet), bright(c.cyan),
    scheme === 'day' ? t('--pp-ink-shadow') : strong,
  ].map((h) => h.toLowerCase());
  // Syntax roles: one orange accent for the language's own words, the second accent for calls.
  c.syntax = {
    comment: c.muted, keyword: c.signal, storage: c.signal, function: c.signal2, string: c.green,
    number: c.amber, constant: c.amber, type: c.cyan, variable: c.fg, parameter: c.fg, property: c.strong,
    operator: c.muted, punctuation: c.muted, tag: c.signal, attribute: c.violet, regex: c.violet,
    escape: c.violet, invalid: c.red, heading: c.strong, link: c.link, inserted: c.green, deleted: c.red,
    changed: c.amber,
  };
  return c;
}

export function buildPalette(css) {
  const get = resolver(parseTokens(css));
  const px = (n) => parseFloat(get(n, 'night'));
  const night = theme(get, 'night');
  const day = theme(get, 'day');
  const fonts = {
    mono: get('--pp-mono', 'night'),
    sans: get('--pp-sans', 'night'),
    hand: get('--pp-hand', 'night'),
  };
  // The reading scale of a post or field guide (PostPage, ArticlePage, night-prose.css): title is
  // --nt-fs-h1, an h2 is --nt-fs-h3, an h3 is --nt-fs-h5, body is --nt-fs-body.
  const h1 = /clamp\(\s*(\d+)px/.exec(get('--nt-fs-h1', 'night'));
  const scale = {
    body: px('--nt-fs-body'),
    h1: h1 ? Number(h1[1]) : 42,
    h2: px('--nt-fs-h3'),
    h3: px('--nt-fs-h5'),
    h4: px('--nt-fs-body'),
    small: px('--nt-fs-small'),
    lineHeight: parseFloat(get('--pp-lh-body', 'night')),
  };
  const report = [];
  const failures = [];
  for (const [name, th] of [['night', night], ['day', day]]) {
    const texts = { fg: th.fg, strong: th.strong, muted: th.muted, ...th.syntax };
    th.ansi.forEach((h, i) => {
      if (i !== 0 && i !== 15 && !(name === 'day' && i === 7)) texts[`ansi${i}`] = h;
    });
    let worst = Infinity;
    for (const [role, hex] of Object.entries(texts)) {
      const r = contrast(hex, th.bg);
      worst = Math.min(worst, r);
      if (r < AA) failures.push(`${name} ${role} ${hex} on ${th.bg} is ${r.toFixed(2)}:1`);
    }
    const cursor = contrast(th.cursor, th.bg);
    if (cursor < AA_SHAPE) failures.push(`${name} cursor ${th.cursor} on ${th.bg} is ${cursor.toFixed(2)}:1`);
    const under = contrast(th.onSignal, th.cursor);
    if (under < AA) failures.push(`${name} letter under the cursor ${th.onSignal} on ${th.cursor} is ${under.toFixed(2)}:1`);
    const hover = contrast(th.onSignal, th.signalHover);
    if (hover < AA) failures.push(`${name} words on a hovered button ${th.onSignal} on ${th.signalHover} is ${hover.toFixed(2)}:1`);
    report.push(`${name}: ground ${th.bg}, lowest text contrast ${worst.toFixed(2)}:1 (AA ${AA}:1), cursor ${cursor.toFixed(2)}:1 (AA ${AA_SHAPE}:1)`);
  }
  const pad = (sc) => ({
    rule: get('--pp-rule', sc), strip: get('--pp-strip', sc), hole: get('--pp-hole-edge', sc), art: get('--pp-art-ink', sc),
  });
  const notepad = { night: pad('night'), day: pad('day') };
  // The blueprint wallpaper's sheet, laid on the page: by night the site's blueprint sheet (ground and line of
  // astro/src/blueprints), by day the same drawing on the paper of a card (--pp-face) in the drawings' ink.
  const sheet = {
    night: { ground: get('--nt-ground', 'night'), ink: get('--nt-ink-2', 'night') },
    day: { ground: get('--pp-face', 'day'), ink: get('--pp-art-ink', 'day') },
  };
  // The block mark's colours (lib/mark/sj.ts MarkColours), from the tokens MonogramBlock uses.
  const markOf = (sc) => ({
    gloss0: get('--pp-gloss-0', sc), gloss1: get('--pp-gloss-1', sc), signal: get('--pp-signal', sc),
    signalShadow: get('--pp-signal-shadow', sc), tie: get('--pp-outline', sc), pin: get('--pp-ink-muted', sc),
    ground: get('--pp-ground', sc),
  });
  const mark = { night: markOf('night'), day: markOf('day') };
  // GNOME (libadwaita) apps: the page is the paper, content sits on the code-window ground, bars and
  // sidebars on the punched strip, the accent is the signal (as text, its AA shade on the light page).
  const appOf = (sc) => ({
    window: get('--pp-ground', sc), view: get('--pp-term-ground', sc), bar: get('--pp-strip', sc),
    ink: get('--pp-ink-strong', sc), muted: get('--pp-ink-muted', sc), rule: get('--pp-rule', sc),
    accent: get('--pp-signal', sc), accentText: sc === 'day' ? get('--pp-signal-shadow', sc) : get('--pp-signal', sc),
  });
  const apps = { night: appOf('night'), day: appOf('day') };
  return { night, day, notepad, sheet, mark, apps, fonts, scale, to256, ansi16: ANSI16, report, failures };
}
