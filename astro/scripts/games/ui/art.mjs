import { PNG } from 'pngjs';

/** R-GAME (drawings): no stroke runs under a word, and nothing is cut by the drawing's frame, at
 *  any moment of its loop. Each rule drawing (`.rule-step-art`) is sampled at points of its loop:
 *  its words hidden and its frame line made clear, then every word's box is searched for ink, and
 *  a band just inside the frame. A boxed word sits on its own paper, and a word printed on a mark
 *  (a card's rank) on that mark's, so neither is searched. */
export const SAMPLES = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9];
const EDGE = 0.012;
const INK = 90;

async function at(fig, t) {
  await fig.evaluate((f, share) => {
    for (const a of f.getAnimations({ subtree: true })) {
      const end = a.effect?.getComputedTiming().duration ?? 0;
      a.pause();
      a.currentTime = Number(end) * share;
    }
  }, t);
}

/** The problems in one drawing, named by `what`. */
export async function drawingProblems(fig, what, scale) {
  const words = await fig.evaluate((f) => {
    const fr = f.getBoundingClientRect();
    return [...f.querySelectorAll('.rs-label:not([data-boxed]):not([data-on])')].map((l) => {
      const r = l.getBoundingClientRect();
      return { t: l.textContent.trim(), x: r.left - fr.left, y: r.top - fr.top, w: r.width, h: r.height };
    });
  });
  const out = new Set();
  for (const t of SAMPLES) {
    await at(fig, t);
    await fig.evaluate((f) => {
      f.dataset.inkProbe = '';
      f.querySelectorAll('.rs-label').forEach((l) => (l.style.visibility = 'hidden'));
    });
    const shot = await fig.screenshot({ animations: 'allow' });
    if (process.env.UI_DEBUG)
      (await import('node:fs')).writeFileSync(`/tmp/art-${what.replace(/\W+/g, '_')}-${t}.png`, shot);
    const png = PNG.sync.read(shot);
    await fig.evaluate((f) => {
      delete f.dataset.inkProbe;
      f.querySelectorAll('.rs-label').forEach((l) => (l.style.visibility = ''));
    });
    const bg = png.data.subarray((png.width * 6 + 6) * 4, (png.width * 6 + 6) * 4 + 3);
    const inked = (x, y) => {
      const i = (y * png.width + x) * 4;
      return (
        Math.abs(png.data[i] - bg[0]) + Math.abs(png.data[i + 1] - bg[1]) + Math.abs(png.data[i + 2] - bg[2]) > INK
      );
    };
    const count = (x0, y0, x1, y1) => {
      let n = 0;
      for (let y = Math.max(0, Math.floor(y0)); y < Math.min(png.height, y1); y++)
        for (let x = Math.max(0, Math.floor(x0)); x < Math.min(png.width, x1); x++) if (inked(x, y)) n++;
      return n;
    };
    for (const w of words) {
      if (count(w.x * scale, w.y * scale, (w.x + w.w) * scale, (w.y + w.h) * scale) > 3)
        out.add(
          `${what}: a line runs under "${w.t}"` +
            (process.env.UI_DEBUG
              ? ` at ${Math.round(w.x)},${Math.round(w.y)} ${Math.round(w.w)}x${Math.round(w.h)} t=${t}`
              : ''),
        );
    }
    const e = Math.max(2, Math.round(png.width * EDGE));
    // The outermost device pixels are the frame's own (clear) line and its neighbour's: skipped.
    const edges = {
      top: count(e, 3, png.width - e, e + 3),
      bottom: count(e, png.height - e - 3, png.width - e, png.height - 3),
      left: count(3, e, e + 3, png.height - e),
      right: count(png.width - e - 3, e, png.width - 3, png.height - e),
    };
    for (const [side, n] of Object.entries(edges))
      if (n > 3) out.add(`${what}: the drawing meets its frame at the ${side}`);
  }
  await fig.evaluate((f) => f.getAnimations({ subtree: true }).forEach((a) => a.play()));
  return [...out];
}
