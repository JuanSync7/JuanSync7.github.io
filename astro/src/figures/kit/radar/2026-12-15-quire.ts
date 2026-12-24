import { composed } from '../hiddencompose';
import { thereAndBack, type Spec } from '../hidden-parts/index.ts';

/** quire (radar, 15 December 2026): a wiki written from a repository by the coding agent already in use, with
 *  a deterministic kernel around the model. Git decides which pages are stale and who wrote the code under
 *  each, and a check proves every cited file and line exists. In a bindery, the next section turns down onto
 *  the sewn pile on the sewing frame (the one working part) and its collating mark is the next step of the
 *  staircase on the spine. Beside it the press stamps the page with its authors, the page itself stands as
 *  type on the imposing stone, the history it is drawn from is the chained row of volumes at the back, and the
 *  board in the corner is where a cited line is looked up.
 *
 *  A spec over the hidden-parts library (the scene_compose playbook): every thing drawn is a catalogue part. */

/** The story is told in the cycle's first half and rewound in its second, so the loop has no seam. */
const CYCLE = 6;
const there = (keys: [number, number][]): [number, number][] => thereAndBack(keys, CYCLE);

const spec: Spec = {
  id: '2026-12-15-quire',
  day: '2026-12-15',
  source: 'repo: quire, a wiki generated from a repository by the coding agent in use, where git decides which pages are stale and who wrote what, and a check proves every citation', // prettier-ignore
  concepts: [
    { concept: 'wiki', why: 'the pages are gathered into one interlinked book, and only the page whose sources changed is written again', parts: ['frame'] }, // prettier-ignore
    { concept: 'pages', why: 'each page is plain Markdown committed beside the code, set from the files it cites', parts: ['forme'] }, // prettier-ignore
    { concept: 'git history', why: 'commits decide which pages are stale: a page is stale when a file it cites changed since it was written', parts: ['history'] }, // prettier-ignore
    { concept: 'authorship', why: 'who wrote the code under a page is read from git blame, never guessed by the model', parts: ['authors'] }, // prettier-ignore
    { concept: 'citation check', why: 'a page is refused when a file and line it cites is not in the repository', parts: ['cites'] }, // prettier-ignore
  ],
  floor: 2.2,
  parts: [
    { id: 'cites', part: 'citation-board', at: [1.98, 0.55], means: 'the citation check: every file and line a page cites is looked up and must exist' }, // prettier-ignore
    { id: 'history', part: 'chained-log', at: [0.92, 0.26], means: 'the git history, each commit chained to the one before' }, // prettier-ignore
    { id: 'bench', part: 'table', at: [0.42, 1.5], params: { w: 0.62, d: 1.1, h: 0.8 }, role: 'host', means: 'the binder’s bench' }, // prettier-ignore
    { id: 'frame', part: 'sewing-frame', at: [0.42, 1.72], on: 'bench.top', means: 'the wiki: sections gathered in order, the next one turned down onto the pile' }, // prettier-ignore
    { id: 'authors', part: 'stamp-press', at: [0.42, 1.17], on: 'bench.top', means: 'authorship from git blame, stamped on the page' }, // prettier-ignore
    { id: 'forme', part: 'page-forme', at: [1.68, 1.72], means: 'a page of the wiki, set from the files it cites' }, // prettier-ignore
  ],
  hot: 'frame.quire',
  signature: { part: 'frame', noun: 'wiki' },
  motion: {
    cycle: CYCLE,
    says: 'the line that went stale is set back into the page, the next section turns down onto the sewn pile, its collating mark the next step up the spine, and the press comes down to stamp the page with its authors', // prettier-ignore
    lead: 'print',
    tracks: [
      { mover: 'forme.clause', action: 'lift', keys: there([[0.6, 0.22], [1.6, 0]]) }, // prettier-ignore
      { mover: 'frame.quire', action: 'open', keys: there([[0.8, 0], [2.2, -0.45]]) }, // prettier-ignore
      { mover: 'authors.ram', action: 'press', keys: there([[1.6, 0], [2.5, -0.18]]) }, // prettier-ignore
      { mover: 'authors.seal', action: 'print', keys: there([[2.4, 0], [2.6, 1]]) }, // prettier-ignore
    ],
  },
};

export default composed(spec);
