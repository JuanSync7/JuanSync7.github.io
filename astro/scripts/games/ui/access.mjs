// What a game's screen owes a person who reads it in either theme, presses it with a thumb, or hears it
// read out. Measured in the browser on what is drawn: the contrast of every piece of text against the
// ground under it (WCAG 2.2 AA: 4.5 to 1, or 3 to 1 for large type), the size of everything pressed
// (the site's --nt-hit both ways), the order of the headings, and a text alternative on every meter.

/** Runs in the page. `root` is the game's own box; headings are read over the whole page. */
function read(root) {
  const game = document.querySelector(root);
  if (!game) return [`${root} is not on the page`];
  const out = [];
  const say = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? `.${e.className.split(' ')[0]}` : ''} "${(e.innerText ?? e.getAttribute('aria-label') ?? '').trim().slice(0, 28)}"`;
  const dot = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  /** Any CSS colour as [r, g, b, a], by painting it. */
  const rgba = (css) => {
    dot.clearRect(0, 0, 1, 1);
    dot.fillStyle = css;
    dot.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = dot.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const lum = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  /** What is painted behind a box by something laid under it: a button's face is a sheet beside its label. */
  const sheets = (at, box) =>
    [...(at.parentElement?.children ?? [])]
      .filter((sib) => sib !== at && sib.compareDocumentPosition(at) & Node.DOCUMENT_POSITION_FOLLOWING && getComputedStyle(sib).position === 'absolute')
      .filter((sib) => {
        const r = sib.getBoundingClientRect();
        return r.left <= box.left + 1 && r.right >= box.right - 1 && r.top <= box.top + 1 && r.bottom >= box.bottom - 1;
      })
      .map((sib) => rgba(getComputedStyle(sib).backgroundColor))
      .reverse();
  /** The ground under an element: its own fill and every fill behind it, down to the page. */
  const ground = (e) => {
    const box = e.getBoundingClientRect();
    const layers = [];
    for (let at = e; at; at = at.parentElement) {
      for (const c of [rgba(getComputedStyle(at).backgroundColor), ...sheets(at, box)]) {
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) return layers.reduceRight((under, top) => over(top, under), [255, 255, 255, 1]);
      }
    }
    return layers.reduceRight((under, top) => over(top, under), [255, 255, 255, 1]);
  };
  const shown = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !e.closest('[aria-hidden="true"]');
  };

  const seen = new Set();
  const judge = (e, colour, what) => {
    const s = getComputedStyle(e);
    const px = parseFloat(s.fontSize);
    const large = px >= 24 || (px >= 18.66 && Number(s.fontWeight) >= 700);
    const got = ratio(over(rgba(colour), ground(e)), ground(e));
    const key = `${what}${e.className}${Math.round(got * 10)}`;
    if (got < (large ? 3 : 4.5) && !seen.has(key)) {
      seen.add(key);
      out.push(`contrast ${got.toFixed(2)} to 1 (needs ${large ? 3 : 4.5}): ${what}${say(e)}`);
    }
  };
  for (const e of game.querySelectorAll('*')) {
    if (!shown(e) || e.closest(':disabled')) continue;
    if ([...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) judge(e, getComputedStyle(e).color, '');
    if (e.matches('input[placeholder]') && !e.value) judge(e, getComputedStyle(e, '::placeholder').color, 'placeholder of ');
  }

  const hit = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nt-hit')) || 44;
  for (const e of game.querySelectorAll('button, a[href], select, input, summary')) {
    if (!shown(e) || e.disabled) continue;
    // A tick box is pressed through its label, which is the thing measured.
    const r = (e.matches('input[type=checkbox], input[type=radio]') ? (e.closest('label') ?? e) : e).getBoundingClientRect();
    if (r.width < hit - 0.5 || r.height < hit - 0.5) out.push(`too small to press, ${Math.round(r.width)} by ${Math.round(r.height)} (needs ${hit}): ${say(e)}`);
    const named = (e.innerText ?? '').trim() || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.closest('label') || (e.id && document.querySelector(`label[for="${e.id}"]`));
    if (!named) out.push(`no name for a screen reader: ${say(e)}`);
  }

  let last = 0;
  for (const h of document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')) {
    if (!shown(h)) continue;
    const level = Number(h.tagName[1]);
    if (level > last + 1) out.push(`heading order: h${level} "${h.innerText.trim().slice(0, 28)}" follows h${last}`);
    last = level;
  }
  for (const m of game.querySelectorAll('[role=meter], [role=progressbar], meter, progress')) if (shown(m) && !m.getAttribute('aria-valuetext')) out.push(`a meter with no words for its value: ${say(m)}`);
  return out;
}

/** Every access problem on the screen as it stands, each named by where it was found. */
export async function access(page, where, root = '.om-game') {
  return (await page.evaluate(read, root)).map((p) => `${where}: ${p}`);
}
