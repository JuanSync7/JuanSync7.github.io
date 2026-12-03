#!/usr/bin/env node
// A link to a part of a page lands on that part. Every link on a built page whose address ends in
// #name, to this site, must name an element on the page it opens: an id (or an <a name>) in that
// page's built HTML. A link to a card that was never published, a heading that was renamed or a
// section that moved fails here instead of opening the page at the top. The landing itself, once
// the target exists, is held by components/layout/land-on-hash.ts. It runs after every build
// (postbuild).
// Usage: node scripts/site/anchor-check.mjs [--selftest]   (after a build, reads dist/)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(new URL('../..', import.meta.url).pathname);
const DIST = join(ROOT, 'dist');
const SITE = 'https://juansync.dev';

/** Fragments the browser handles without a target: "#" and "#top" open the page at its top. */
const BARE = new Set(['', 'top']);

const HREF = /<a\b[^>]*?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
const ID = /\s(?:id|name)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/gi;

const unescape = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

/** The ids (and anchor names) a page's HTML carries. */
export function targets(html) {
  const out = new Set();
  for (const m of html.matchAll(ID)) out.add(unescape(m[1] ?? m[2] ?? m[3] ?? ''));
  return out;
}

/** The links on a page that name a part of a page on this site: { href, path, fragment }. `page`
 *  is the page's own address, so a bare "#name" names a part of itself. */
export function partLinks(html, page) {
  const out = [];
  for (const m of html.matchAll(HREF)) {
    const href = unescape(m[1] ?? m[2] ?? '');
    const at = href.indexOf('#');
    if (at < 0) continue;
    let url;
    try {
      url = new URL(href, SITE + page);
    } catch {
      continue;
    }
    if (url.origin !== SITE) continue;
    let fragment;
    try {
      fragment = decodeURIComponent(url.hash.slice(1));
    } catch {
      fragment = url.hash.slice(1);
    }
    if (BARE.has(fragment)) continue;
    out.push({ href, path: url.pathname, fragment });
  }
  return out;
}

/** The built file a site path opens, or null. */
function fileFor(path, exists) {
  const clean = path.replace(/\/+$/, '');
  for (const f of [`${clean}/index.html`, `${clean}.html`, clean === '' ? '/index.html' : null]) {
    if (f && exists(f)) return f;
  }
  return null;
}

/** Every part link on every page that does not land: { page, href, why }. `pages` maps a site
 *  path ("/lab/x/index.html") to its HTML. */
export function broken(pages) {
  const ids = new Map();
  const idsOf = (file) => {
    if (!ids.has(file)) ids.set(file, targets(pages.get(file) ?? ''));
    return ids.get(file);
  };
  const out = [];
  for (const [file, html] of pages) {
    const page = file.replace(/index\.html$/, '').replace(/\.html$/, '/');
    for (const link of partLinks(html, page)) {
      const target = fileFor(link.path, (f) => pages.has(f));
      if (!target) continue; // a missing page is another check's business (library:pages, the build)
      if (!idsOf(target).has(link.fragment)) {
        out.push({ page: file, href: link.href, why: `${target} has no element with id "${link.fragment}"` });
      }
    }
  }
  return out;
}

function selftest() {
  const page = (body) => `<!doctype html><html><body>${body}</body></html>`;
  const site = new Map([
    ['/playbooks/index.html', page('<ul><li class="card" id="pen_and_wash">x</li><li id=bare_id>y</li></ul>')],
    ['/notes/index.html', page('<h2 id="how-it-works">How</h2><a name="old">old</a>')],
  ]);
  const cases = [
    ['a link to a card that exists', '<a href="/playbooks/#pen_and_wash">', 0],
    ['a link to a card never published', '<a href="/playbooks/#pen_and_ink">', 1],
    ['an unquoted id', '<a href="/playbooks/#bare_id">', 0],
    ['a full address on this site', '<a href="https://juansync.dev/playbooks/#gone">', 1],
    ['a renamed heading on the same page', '<a href="#how-it-work">', 1],
    ['a heading on the same page', '<a href="#how-it-works">', 0],
    ['an old <a name> anchor', '<a href="/notes/#old">', 0],
    ['an encoded fragment', '<a href="/notes/#how%2Dit%2Dworks">', 0],
    ['the top of a page', '<a href="/playbooks/#top"><a href="#">', 0],
    ['another site', '<a href="https://example.com/#nothing">', 0],
    ['a page that is not built', '<a href="/nowhere/#x">', 0],
  ];
  let bad = 0;
  for (const [name, links, want] of cases) {
    const pages = new Map(site);
    pages.set('/notes/index.html', page(`<h2 id="how-it-works">How</h2><a name="old">old</a>${links}`));
    const got = broken(pages).length;
    if (got !== want) {
      bad++;
      console.error(`selftest: ${name}: expected ${want} broken, got ${got}`);
    }
  }
  if (bad) process.exit(1);
  console.log(`anchor-check selftest: ${cases.length} cases caught as expected`);
}

function run() {
  if (!existsSync(DIST)) {
    console.error('anchor-check: no dist/; build first');
    process.exit(1);
  }
  const walk = (d) =>
    readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
  const pages = new Map(
    walk(DIST)
      .filter((f) => f.endsWith('.html'))
      .map((f) => [f.slice(DIST.length), readFileSync(f, 'utf8')]),
  );
  const fails = broken(pages);
  for (const f of fails) console.error(`${f.page}: ${f.href} lands nowhere (${f.why})`);
  if (fails.length) {
    console.error(
      `anchor-check: ${fails.length} link${fails.length === 1 ? '' : 's'} to a part of a page land nowhere`,
    );
    process.exit(1);
  }
  console.log(`anchor-check: every link to a part of a page lands, across ${pages.size} pages`);
}

if (process.argv.includes('--selftest')) selftest();
else run();
