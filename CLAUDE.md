# JuanSync7.github.io — Project Rules

@AGENTS.md

These rules apply to all code in this repo. They are enforced where possible by the toolchain (`tsconfig`, ESLint) and otherwise by review. **Future LLM contributions must follow them.**

## Architecture

- **The only stack:** Astro + React + TypeScript, in `astro/`. Static output, deployed to GitHub Pages and served at https://juansync.dev (the custom domain; `site` in `astro.config.mjs`). The earlier browser-Babel prototype and the Next.js scaffold have been removed; do not bring either back.

## TypeScript rules

1. **No `as any`. No `: any`. No `// @ts-ignore`, `// @ts-expect-error`, or `// @ts-nocheck`** to silence the type checker. If types don't fit, define a real interface or fix the underlying shape. The only acceptable escape hatch is `unknown` followed by a runtime narrowing check.
2. **No type widening to make code compile.** If `Foo | undefined` is showing up, handle the undefined case — don't change the type to `Foo`.
3. **Strict mode stays on.** `tsconfig.json` extends `astro/tsconfigs/strict`. Do not loosen flags without an explicit decision recorded here.
4. **`unknown` is preferred over `any` at boundaries** (parsing JSON, third-party APIs without types). Narrow with type guards before use.
5. Prefer `interface` for object shapes that may be extended; `type` for unions and computed types.

## Component & file structure

1. **One component per file.** The headline component is the default export.
2. **Max 200 lines per `.tsx` file** (excluding imports/types). Hitting this is a signal to split, not a rule to bend.
3. **Co-locate by section.** Each major section gets its own folder under `src/components/<section>/` containing its `.tsx` files, optional `types.ts`, and component-scoped CSS.
4. **Shared primitives** go in `src/components/ui/` (buttons, cards, glow effects, etc.).
5. **Layout chrome** (Nav, Footer) lives in `src/components/layout/`.
6. **Naming:** PascalCase for components, kebab-case for CSS files, camelCase for hooks (`useFoo`).
7. **Every new shared component (anything in `src/components/ui/`) must also be rendered in `src/pages/design-system.astro`** under section 06 with a caption. The design system is the live reusability ledger — if a component isn't there, treat it as not-yet-shared. Same rule for new design tokens (colors, gradients, spacing, radii, shadows, typography sizes): they must appear in the corresponding section of `design-system.astro`.

## Styling rules

Presentation pages use `PresentationLayout.astro`: a short landing page leads to focused guides.
Follow the page-organization and contrast rules in the site-taste skill, and reuse `PaperAction.astro`
for paper/depth actions. Keep title/body/comment roles distinct through the shared tokens; run
`npm run presentation:check`, `npm run presentation:page` after a build and the CI browser check.
The design-system page contains the live component specimens and starting recipe.

1. **Design tokens are mandatory.** Colors, gradients, spacing, font stacks, radii, shadows must come from CSS variables defined in `astro/src/styles/tokens/`. Hardcoded hex/rgb values, raw `linear-gradient(...)` literals, or magic pixel values in component CSS are not allowed.
2. **Tokens are the single source of truth.** If a value isn't in tokens, add it there first, then reference via `var(--token-name)`. They are published as W3C Design Tokens (DTCG 2025.10) at `/tokens/` (`src/lib/site-tokens.ts`, read from the CSS, never the other way). The code that reads, exports and measures them is `src/lib/tokens/`, a synced copy of `@juansync7/design-tokens` in `JuanSync7/frontend-kit`: change it there, then `npm run tokens:sync -- <frontend-kit>` (`--check` compares), and every colour pair in `src/data/contrast-pairs.ts` meets WCAG 2.2 (ISO/IEC 40500:2025) in both themes: `npm run standards:check` and `standards:selftest` are in `npm run check`. A new text or signal colour adds its pair there. Adding or changing a token follows the `design-system` skill (`.claude/skills/design-system/SKILL.md`, a synced copy of the experience vault's `Playbooks/design_system`: change the playbook there, then `npm run design-system:sync -- <vault>`; `--check` compares).
3. **Component-scoped CSS** lives next to the `.tsx` (e.g. `cockpit/cockpit.css`), imported by the component. Site-global CSS (reset, typography, layout primitives) lives in `astro/src/styles/`.
4. **No Tailwind.** Plain CSS + variables is the chosen idiom. Don't introduce utility-class systems.
5. **Tracker layout = version rail + centered main panel, inside the paper page column.** On tracker pages (`/trackers/**`) the version-history timeline is a navigation rail, not part of the main panel. The pages sit on the paper system (`TrackerLayout` → `NightPage` → `PaperLayout`: the paper nav and footer, then a row linking the three trackers and the field guides); under it `.wrap` takes the page column (`max-width: calc(100cqw - 2 * var(--pp-edge))`), clear of the punched strip and margin line. `.tracker-grid` is the `--pp-tracker-rail-w` rail + `minmax(0,1fr)` with `--pp-tracker-gap`; `.tracker-main` centers itself in the remaining space (`max-width: var(--pp-tracker-main-w)`; `margin: 0 auto`). Its blueprint is `tracker`. Keep this consistent across all three trackers (engines/models/silicon) and their release/hub pages.

## Figures (drawings, covers, animation)

1. **Every drawing is a figure.** Post covers, heroes, slide figures, illustrations in posts, animated canvases and three.js scenes are each one file in `astro/src/figures/`, made with the `figure` skill (`.claude/skills/figure/SKILL.md`, a synced copy of the experience vault's `Playbooks/figure`: change the playbook there, then `npm run figure:sync -- <vault>`; `--check` compares, and the site's own scoped exceptions are in `.claude/skills/figure/SITE.md`). No canvas drawing, inline SVG illustration or three.js scene lives inside a component; components mount figures with `<FigureCanvas id="…" />`. The explicitly requested exportable hardware SVGs use `<HardwareIcon>`: it only presents paths from `figures/kit/hardware/`, sharing geometry with the `hardware-atlas` figure. The explicitly requested slide SVGs use `<SlideIcon>` to present paths from `figures/kit/slides/`; their simpler static marks and light-slide exports are icon assets, not animated explanatory figures. Keep object geometry in the kit and both renderers in the design-system ledger. Static slide icons also follow `.claude/skills/slide-icons/SKILL.md`: progressively load fit → reuse/create → review → ship; subjects/families/counts are open, while theme policy, declared physical constraints and evidence-bound reviews hold quality. Asset authors do not edit the maintained kernel/checker; the ownership guard holds that boundary.
2. **A figure has a length budget.** At most 200 non-blank lines, or 350 for a three.js scene (`check.mjs` rule `length`). Figures are formatted by Prettier at 120 columns (`npm run format:figures`; `npm run check` fails unformatted ones), so the count is honest. Over budget means split: move a reusable part into `src/figures/kit/`.
3. **Diagrams made of words are not figures.** When the content is labels and connections (the system map), build it as DOM with real text and the night tokens. Its drawing rules: every wire runs at least `MIN_WIRE` map units (the length of Slurm → EDA tools); a wire keeps `WIRE_CLEARANCE` from every box it does not join and meets a box at least `CORNER_INSET` from its corners; a label is never cut by a wire, never sits on a box, and sits next to its wire; crossings stay within `MAX_CROSSINGS`, each drawn as a bridge. A box grows to fit its arrows, never the reverse. A diagram in a `/learn` article follows the same rules: it is data in `src/data/diagrams/` (types in `src/data/diagram.ts`, at most `DIAGRAM_MAX_W` wide, with `steps` that replace it below `DIAGRAM_NARROWEST`), mounted in the article's `.mdx` with `<Diagram id="…" />`. `npm run map:check` measures the map and every learn diagram, and is part of `npm run check`.
4. **Done means the audit passed and someone looked.** `npm run figures:audit` exits 0 and the figure's sheet in `astro/figures-out/<id>.png` was read. The tight loop for one figure is `npm run figure -- <id>`.
5. **Never loosen the audit to pass.** `scripts/figures/thresholds.json` changes only with a reason in the commit message, and after any change to the audit `npm run figures:selftest` must pass (each fixture in `src/figures/fixtures/` must still be caught).
6. **Templates are figures drawn from a seed.** A template in `astro/src/figures/templates/` (`defineTemplate`) turns a seed into choices with its grammar; an instance `<template>~<seed>` works anywhere a figure id does, including `cover:`. Every template appears at `/lab/` automatically. A template is done when its seed sheet (`npm run figure:seeds -- <id> 12 --url=<dev server>`; it needs a running dev server) was read and the look passes for its three audit seeds.
7. **A figure is drawn live or baked; both are one system** (Juan, 22 November 2026). A baked figure is a
   drawing made ahead of time by a playbook's kernel, for a look too heavy to draw live (the library's
   pen-and-wash wall and desk). It is held to what a live figure is: its kernel takes every colour from the
   tokens (the `--pp-art-*` palette and the paper tokens, read from `tokens/paper.css`, no colour literal in
   the kernel); it is registered by the manifest the kernel writes, `src/figures/plates/<id>.json` (sources
   per theme and scale, the tokens and their digest, and its anchors: where things stand on it, from the
   constants it is drawn with); a page shows it only with `<FigurePlate id="…" />`, never by an image path;
   and `npm run figures:audit` checks it (`scripts/figures/plates.mjs`: sources, sizes, budgets in
   `thresholds.json`, a stale palette, kernel colours, anchors, the registry) and writes its sheet to
   `astro/figures-out/<id>.png`, which is read. Live parts laid on a baked figure (DOM, or a live figure such
   as a flame) are placed by its anchors. Re-bake with the kernel's command when a token it names changes.
8. **Paper and night systems.** Every public page (home, writing, learn, trackers, vault, anatomy, lab indexes, design system) uses `PaperLayout.astro` (through `NightPage`, `NightNav`, `NightFooter`, which keep their night-era names): cream notepad by day, gunmetal notepad by night (same paper tear, punched strip and orange margin line), `--pp-*` tokens remapped onto the `--nt-*` ones on `<html class="paper">`. The figure bench (`/figures`) keeps `NightLayout.astro`, `styles/night.css` and the `--nt-*` tokens. Every public page's layout puts `<ViewTransitions />` in its head and `<PageTurn />` (`components/layout/PageTurn.astro`) in its body, so every page swap turns the whole page. Nothing else takes a `view-transition-name` during a swap (`styles/page-turn.css`). The turn moves only `transform` and `opacity` (`components/layout/page-curl.ts`), so it runs on the compositor and nothing on the main thread can stall it: never animate `clip-path`, a gradient, a filter or a size in it. The bench stays off the router, because the figure audit fails any console line and the router writes one under reduced motion. `npm run site:turn` checks every other built page for both, and runs after every build (`postbuild`). Figures take colour only through `figures/kit/ink.ts`, which reads the `night` mirror in `palette.ts`.

9. **A figure never holds the page.** Figures build one at a time, the one nearest the middle of the window first, with a painted frame between builds (`hooks/figureQueue.ts`). Work whose answer never changes is done at the site's build, not in a visitor's browser: a hidden-line scene's geometry is baked by the drawing kernel's `bake` in `pages/baked/[scene].json.ts`, through `shipScene` (rule 10). Unlike a plate (rule 7), such a figure still draws live, and only its numbers are made ahead. The figure module exports `ready`, which the registry awaits before mounting, so the first frame draws the baked numbers (`drawBaked`). A big scene ships its lines only and the page merges its plates from the sketch (`kit/bakedplates.ts`, the lab hero). A heavy figure draws itself in when the reader reaches it, part by part, so its arrival is part of its look (`kit/drawin.ts`: a hero 1.0 s, a card 0.6 s with a 0.08 s stagger, every draw-in done inside `REST_T`, so a still is whole); a figure below the fold builds ahead of the reader (`ahead` with `client:idle`) so only the pen is left when it scrolls in. The draw-in hides the arrival, not the work: bake and queue first. The rules and budgets are the web design playbook's performance rules in the experience vault.

10. **A hidden-line scene follows the hidden-line playbook** (`.claude/skills/hidden-line/SKILL.md`, the owner's request of 1 December 2026: every hidden line hidden, no clipping, proper build mechanics and checks for all of it). Every scene is registered in `HIDDEN` (`figures/kit/hiddenline.ts`); the build bakes each through `shipScene` (`kit/hiddenship.ts`), which removes every stretch of still line a still plate hides (`kit/hiddencull.ts`) and fails on a clash, a cable off its route, a part outside its frame at rest or in motion, a line that would show through a plate, or a sunk detail. `npm run hidden-line:check` and `hidden-line:selftest` are in `npm run check`. The pen itself is the drawing kernel's and is not edited here.

11. **A flip-book is a strip of whole pages** (Juan, 17 December 2026). A drawing that moves as a flip-book is a
    strip in `figures/kit/flipstrips.ts`: a rule from a page number to that page's marks, in the look its subject
    already has (`pencil` or `brush` today). The kernel (`kit/flipbook.ts`, `kit/flippad.ts`) pages it at 12 a
    second, adds the hand's seeded boil and draws the booklet (a stapled block, the pages to come lifted as one bent stack, one falling); the `flip-book` figure throws on a strip that fails
    `stripIssues` (a jump, a repeated page, a registered mark that moves, a loop that does not close).
    `npm run figures:flipbook:selftest` is in `npm run check`. The rules are R-FIG-35 to 38 and the playbook is
    the experience vault's `Playbooks/flip_book` (a draft card, so no copy is synced here yet). Its page is
    `/lab/flip-book/`.

## Links to a part of a page

A link with `#name` lands on that part. `npm run site:anchors` (`scripts/site/anchor-check.mjs`, after
every build) fails any link on the site whose `#name` no element on its page carries, and `site:anchors:selftest`
is in `npm run check`. A link to something published elsewhere is built from the data that makes it, so it
exists only when its target does: a playbook card through `playbookHref` (`src/data/playbooks.ts`).
`components/layout/land-on-hash.ts`, carried by `PageTurn` on every public page, keeps the target at the top
of the window while the page settles after a direct load or a page turn, until the reader scrolls. A step
back or forward keeps the position the router restores. The rule is R-SHIP-15 in the experience vault's
`Notes/Decks/Shipping the site.md`.

## Component blueprints

A blueprint names every part of a shared component, piece of page chrome or page template, how each
part sizes, and the one token behind each size; it is the translator between someone reading the
drawing and the code. Use the `blueprint` skill (`.claude/skills/blueprint/SKILL.md`, a playbook of
the web design agent); its source is the experience vault's `Playbooks/blueprint`, and the kernel
copies in `astro/src/blueprints/`, with the measuring harness beside them (`harness.ts`) and its runner
(`scripts/blueprints/run.mjs`), are never edited here (`npm run blueprint:sync -- <vault>`). Specs are
`astro/src/blueprints/<id>.ts` (structure only: never colours, motion or content). A request is matched
to one row of `astro/src/blueprints/INDEX.md` or the person is asked. With the dev server up:
`npm run blueprint:check` measures every blueprint on its real page at 1280 and 390 px, including that each
token drives its size (a literal that equals the token fails); `blueprint:selftest` proves it still
catches six breakages; `npm run blueprint -- <id|all> --store` draws the A3 sheets into
`public/blueprints/` (read them). Every blueprint shows at `/lab/blueprints/<id>/`, and a component's
also under it on `/design-system/` (`<BlueprintView>`). Change spec, component, revision and stored
sheet together. `npm run check` runs `blueprint:index:check` (index current, every shared component
covered or named with its reason, no component selector in the renderers) and `site:tokens` (no
colour or pixel literal in components/ui, components/layout, layouts or a component blueprint's
sources; every other file's counts only go down).

## Writing posts

1. **The rules live in the experience vault, not here.** Before writing or editing a post in `astro/src/content/blog/`, read from the `JuanSync7/experience-vault` repo: `Notes/Me/SOUL.md`, `Notes/Me/Knowledge/Writing voice.md`, then `Blog writing.md` (a post) or `Article writing.md` (a `/learn` explainer), and the deck `Notes/Decks/Writing posts and articles.md` (rules R-POST-*, R-ART-*). The worked examples are in `Notes/Examples/Writing/`. If the vault isn't reachable, say so before writing.
2. **`npm run posts:check` holds the mechanical rules** for posts dated from `rulesFrom` in `scripts/posts/config.json`: a one-sentence hook as the excerpt, no table above the first heading, a real opening before it, 3 to 5 headings, no links to other posts before the ending, length and read time, ending on a paragraph. It runs inside `npm run check`; `npm run posts:selftest` proves each rule still catches a post that breaks it. Change `config.json` only with a reason in the commit message.
3. **Every post and article is covered by its own hidden-line scene** (Juan, 21 December 2026), the same drawing on the blog, the library and its own page. Compose it like a radar day's scene with the vault's `Playbooks/scene_compose` (pick 3 to 5 concepts from the piece, map each to a part of frontend-kit's `hidden-parts`, add a part there only when none fits, then `npm run hidden-parts:sync`): one file `src/figures/kit/pieces/<day>-<slug>.ts` and its line in `kit/pieces/list.ts`, named in the piece's front matter as `cover: scene-<day>-<slug>`. `npm run figures:check` fails any other cover; `npm run scene:probe -- <day>-<slug>` and `hidden-line:check` judge the scene.
4. **Done means the check passed and a fresh reader compared it.** Before merging a new post, a fresh agent reads it against the previous draft (or a plain alternative) blind, with shuffled labels, and says which reads better and why (R-POST-11).

## The library

Posts (`src/content/blog/`) and articles (`src/content/learn/`) are pieces of one library. Every
piece is read at `/library/<slug>`, whatever its kind, so a slug names one piece across both
collections; `lessons` and `articles` are reserved for the kind indexes (`/library/lessons/`,
`/library/articles/`, the field guides by topic). Build a link with `pieceHref`
(`src/data/library.ts`), never a literal. The blog (`/blog/`) is a page of its own: it features
pieces (the shelf of explainers, the lesson log, the posts) and links to the library; the library
index (`/library/`) lists every post and article. A piece is never read under `/blog/`. `src/pages/library/[slug].astro` picks `PostPage` or
`ArticlePage` (`src/components/library/`) by kind. Only `/learn/art-gallery/`, a reference
sheet, keeps an old address.

A piece's title is set down its binder's spine by the spine kernel (`components/library/archive/spine.ts`,
with the font's advance widths in `spine-metrics.json`, made by `npm run library:spines:metrics`): the
binder is as thick as its title needs, one to three lines, and never cuts it. A title is at most 44
characters and three spine lines (the writing deck's title rule says how to make it short and still carry the
piece). `npm run library:spines` (every title fits; the kernel's numbers match the `--pp-lib-*` tokens; every
shelf stands) and `library:spines:selftest` are in `npm run check`; `npx tsx scripts/library/spines.ts
--url=<site>` proves in a browser that no title is cut at 1280 and 390.

`src/data/library-legacy.json` is frozen: the addresses the site served before the library, each
built as a forwarding page (`redirects` in `astro.config.mjs`), and the feed id each piece had,
so a reader's app does not show old pieces as new. A new piece adds nothing to it; an entry leaves
only with a reason in the commit message. `npm run library:check` (slugs, the legacy map) and
`library:selftest` are in `npm run check`; `npm run library:pages` runs after a build and in CI
(every piece built, every old address forwards, no page links to an old address, feed ids kept).

An article can be maintained in the experience vault instead of here: its note in the vault's
`Site/Articles/` holds one public record, the body, and a private trail of what it was made from.
`npm run library:sync -- --vault <vault>` compares, `--write` writes `src/content/learn/<id>.mdx`,
and the first front-matter line of a written file says so: change the note, never that file. The
sync refuses private text in the public part (a wiki link, a comment, a private heading, code the
page would run) and never strips it, validates every note before writing one, and replaces only a
file it wrote; moving a hand-written article into the vault is a reviewed change that removes the
old file first. The body names a diagram by id (`<Diagram id="…" />`, no import): the drawing stays
in `src/data/diagrams/`. The vault's `Notes/Protocols/Site pieces.md` owns the record;
`library:sync:selftest` (in `npm run check`) proves each refusal. CI never reads the vault.

## Playbooks and agents

The original of every playbook and agent is in the experience vault (`Playbooks/<id>/`); what this
repository holds of one is a copy to use, brought over by that playbook's own sync
(`figure:sync`, `design-system:sync`, `drawing:sync`, `lettering:sync`, `blueprint:sync`).
The copy goes one way only. When using a copy shows a rule is wrong or missing, change the playbook
in the vault and sync again; never edit a copy here and never copy one back.
A sync copies only the files a published card reveals and stops, copying nothing, when the card is
a draft or it is asked for any other file (the vault's owner publishes a card and adds a file to
it, a sync never does). Each sync records the hash
of what it wrote in `astro/scripts/playbooks/copies.lock.json`; `npm run playbooks:copies:check`
(in `npm run check`, so in CI) fails when a recorded copy was changed or removed here, or when a
sync script that copies from the vault's `Playbooks/` does not ask the card and record.
`playbooks:copies:selftest` proves each refusal. When a session cannot reach the vault and a playbook must
change with the work, it changes the copies here, re-records them with `record`, and hands over a patch of the
originals (with the notes, key decisions and lessons the change came from); the pull request names the sync
`--check` to run once the patch lands. That is the only time a copy is edited here. An original and a copy are plain files reached through no link (the vault itself may be named through one; nothing inside it may be), named in letters, digits, `.`, `_` and `-`:
a sync refuses anything else before it writes. The reading of sync scripts catches a guard that was forgotten,
not one written round; a change to `copies.lock.json` is read in review, and only a sync's `--check`, run with
the vault, compares a copy with its original. A new sync uses `mustReveal` and `record`
(`scripts/playbooks/copies.mjs`) or `syncPlaybook`.

`npm run sync:check -- --vault <vault> --kit <frontend-kit> [--officemania <officemania>]`
(`scripts/sync/all.mjs`) runs every sync in compare mode in one go and writes nothing: each copy is the same,
differs (with that sync's own last line) or was not compared because its source was not given. Run it at the
start of work that uses a copy and before a pull request that syncs one. A new `<name>:sync` script is added to
`SYNCS` there; `sync:selftest` (in `npm run check`) fails one that is not. CI never reads the vault, so this
is run by a session that has the checkouts.

The skills and agents this site made for itself (`site-taste`, `tabletop-room`, `hardware-atlas`,
`slide-icons`, `lego`, and the `deepdive-agent`, `voxel-agent` and `web-design-agent` skills with their
`.claude/agents/<name>.md`) are copies too: `npm run skills:sync -- <vault> [--check] [name]`
(`scripts/skills/sync.mjs`). A skill's folder in the vault is its name with underscores, an agent's own
file is `AGENT.md` there, and a whole skill folder here is the vault's: the files copied are exactly the
ones the published card reveals, and a file here the card does not name stops the run. Every card and the record of copies are read
before anything is written, so a record that cannot be read, or a place another playbook's sync already wrote,
stops the run with every copy as it was. `skills:selftest` (in `npm run check`) proves each refusal. A new skill of this
kind is filed in the vault first and added to `SKILLS` in that script. A skill enters `copies.lock.json`
at its first sync from a published card; until then `playbooks:copies:check` does not see an edit to it.
`npm run skills:claimed` (in `npm run check`, no vault needed) fails for a folder in `.claude/skills` or a file
in `.claude/agents` that is not in `SKILLS`, not recorded by another playbook's sync, and not one of `POINTERS`
(a page the site wrote that only points at a playbook the vault lists; the with-vault sync reads that card), and
for a name on either list with nothing here, a listed folder with no `SKILL.md`, and a `.claude` folder reached
through a link. The copy check also fails a record that gives one copy to two playbooks.

`/playbooks/` is the register: one card per agent and playbook, and a card is all the site shows of
one (id, kind, title, description, detail). The vault owns the cards and decides which are public;
`npm run playbooks:sync -- --vault <vault>` compares `src/data/playbooks.json` with the vault's
published list and `--write` writes it. The sync runs the vault's own gate, checks the list a second
time, and refuses (never repairs) a field it does not know, markup, or an empty list. Never edit
`playbooks.json` by hand, and never give the page a field the vault's list does not carry.
`playbooks:selftest` (in `npm run check`) proves each refusal. CI never reads the vault. The page's search
filters on the words a card shows (`src/components/playbooks/match.ts`); `playbooks:search:selftest` holds it.

## Games

Each game on the shelf (`/games/`) is a card in `src/data/games.ts` and a page under `src/pages/games/` on
`GameLayout`. Its rulebook teaches with drawings first (`RuleStep`, drawings on the 100 by 56 sheet from the
parts in `figures/kit/cards/tutorialparts.ts`), then every rule in words. Officemania is made in its own
repository, `JuanSync7/officemania`, which owns its engine, rules and numbers. The site owns its card, page and
rulebook words (`src/data/officemania.ts`) and drawings (`figures/kit/office/`), and never types one of the
game's numbers: they are read from `src/data/games/officemania-shelf.json`, a copy of the facts file the game
writes (`npm run officemania:sync -- <officemania checkout>`, `--check` compares; never edit the copy).
The same sync copies the game itself, unchanged, into `src/lib/games/officemania/` (its `src/engine`, `src/room`,
`src/bots`, its config and glossary, the four files of its page that hold no screen: `web/src/sessions.ts`, `lines.ts`,
`read.ts`, `hooks.ts`, and every word its page shows, `web/src/words/`) and records every file's hash in `scripts/games/officemania.lock.json`. That folder is the game's alone:
never edit, add or remove a file in it (ESLint's length rule is off for it and nothing else is). The screens are the
site's, in `src/components/games/officemania/` (`OfficeGame` is the island; the office screen, the phone, each job's
controls), drawn with the site's tokens; they show a view and send intents, and hold no rule. They type none of the game's sentences: each is
imported from the synced words modules at the place the game's own screen uses it, and only what the game does not say
(the foot's tags, the two-sides switch, the offices-not-open paragraph) is in the
site's `words.ts`, kept to the game's glossary (`config/glossary.json`) as the rulebook words are. The practice office runs
with no server, and so does the table of phones (`modes.ts`: one page holds the office screen and three phones, all yours).
Every control and region carries the game's own `data-om` hook (the synced `web/src/hooks.ts`) with the same `data-*` facts beside it as the game's screens draw, and "Say it in chat" sends the card's `fact` with the post; the site's `hooks.ts` keeps only names the game does not have (the two-sides switch).
The play-through finds controls by hook and reads every fact as data (`scripts/games/ui/hooks.mjs`), never out of a sentence: `officemania:check` fails a label typed into it, a regular expression or a read of the page's words in it, a site hook the game's table also holds, and a game hook no screen draws (`scripts/games/officemania-facts.ts` says what each misses). An office for phones needs the game's room server: its address is read from
`PUBLIC_OFFICEMANIA_ROOMS` (`edge.ts`), and without it the page offers practice only and says offices for phones are not open.
`officemania:check` (every copy is the one synced, none added or missing, every mini-game the game lists has its
line, no screen types a sentence the words modules hold, and no string of `words.ts` or the rulebook holds a word the
glossary bans: `scripts/games/officemania-words.ts` says what each misses) and `officemania:selftest` are in `npm run check`; `npm run games:ui` measures its drawings with Meltdown's, and
`npm run officemania:page` (after a build, or with `--url=`) plays a whole practice game on the page 390 px wide and
fails on a console error or anything wider than the screen. On every screen it stops at it also reads both themes
(`scripts/games/ui/access.mjs`: each text against its ground at WCAG 2.2 AA, everything pressed at `--nt-hit`, the
order of the headings, words on a meter) and walks the door, the lobby and a quarter with Tab alone
(`ui/keys.mjs`); `--plant=wide|error|dim|small|ring|skip|mute|bare|jump` proves each (`mute`: the table, a phone whose answers are lost; `bare`: chat lines with no fact; `jump`: a block that arrives at the head of the board a frame late).
The door is drawn at build (`<OfficeGame client:load />`), so it is on the page before the game's script, and nothing under it moves when the script arrives. The build cannot ask a browser what it kept, so
`OfficeGame` draws the door first and reads the kept screen and the code in the address in an effect; the page's first script (in `officemania.astro`) marks a browser that was in an office (`data-om-kept` on `<html>`),
and with the mark the door stays out of sight and a window of room is held until that office is drawn. Never read `window` or `localStorage` in a first render there. The play-through reads how far the page jumps
(layout shift, `scripts/games/ui/shift.mjs`) from its open until it is drawn and its script has the door, before anything is pressed, for a new visitor and again at the end for the returning player with a practice office kept,
and fails above 0.02. `open` of `ui/draw.mjs` waits for the script to take over the screen the build drew, so no script presses a button that does nothing yet.
The play-through is dealt the same game on every run, on a quick machine and a slow one: `scripts/games/ui/draw.mjs` alone holds the draw
(the page's clock starts at one fixed moment and moves only by the seconds the script gives it, the browser's dice are fixed from it, and
the page is opened by its `open`), says what the fixed draw deals and what it cannot find, and `--draw=fresh` (or `DRAW=fresh`) plays a game
nobody has seen and prints the number that plays it again (`--draw=<number>`). `officemania:check` fails a script of the play-through that
reads the time of day, throws dice, waits in real time, sets the clock or opens a page itself (`steadyFaults` in `officemania-facts.ts`).
One game deals few kinds of task, so the cards have a check of their own: `npm run officemania:cards -- --url=<served build> [--width=1280]`
(`scripts/games/officemania-cards.mjs`, about ten minutes a width, not part of the play-through) opens offices with only some kinds of task
left on (`ui/card-offices.mjs`: which offices, on which draws, and why), plays every phone (`ui/hand.mjs`, the play-through's own hands), and
measures every kind of task's card from each of its ends, on a practice phone and on a phone of the table, in both themes: nothing wider
than its phone, contrast and `--nt-hit` as above. It prints kind, end, width and where each was met, and fails for an end never met. Run it
at 390 and at 1280 after a change to a card's screen or style, or to the game's copy. `--plant=lane|wide|dim|blind` proves each measure. It holds its draw as the play-through does, and
`officemania:check` holds its count of each kind's ends to the game's own rules (`endFaults`). A colour pair the game adds goes in its group
of `src/data/contrast-pairs.ts`. An office for phones (`.om-screen`) is set for a television: sizes there come from
the type tokens, in `officemania.css`.

## Repo radar

The daily repo write-ups are owned by the experience vault, not here: its `_scripts/repo_radar.py` kernel,
the pieces in `Site/Radar/` and the day ledgers in `Notes/Research/Repo radar/Days/` (procedure:
`Notes/Protocols/Repo radar.md`). This repo only serves the view. `npm run radar:sync -- --vault <vault>`
compares, `--write` writes `src/content/radar/<id>.md` (each day's main article, its search report and any
further articles) and `src/data/radar/ledger.json`; never edit those by hand. Pages: `/radar/` (the commit
timeline: one trunk, the search report as a branch that leaves and rejoins each day) and `/radar/<id>/`;
the blog's `#radar` section shows the latest day. Links are built with `radarHref` (`src/data/radar.ts`).
`radar:selftest` and `radar:check` are in `npm run check`; `radar:pages` runs after the build in CI, and
`npm run radar:page -- --url=<served build>` is the browser check (figures only near the window, filters,
settings, both sizes). Old `/trackers/releases/repo-radar/*` addresses forward (`src/data/radar-legacy.json`).

## Writing lessons

Before generating, backfilling or editing a lesson, read the experience vault's
`Notes/Protocols/Lessons learned.md`, its linked templates and writing references.
The canonical curated note lives in the vault's `Site/Lessons/`; this repository
receives only its `json lesson-public` payload through `npm run lessons:sync`.
Keep source trails and review evidence private. Run the drift check with both
checkouts, then the site checks and build. A local copy is not publication approval.

Read `Notes/Protocols/Lesson categories and tags.md` too. Each lesson has one registered
`category` and one to five distinct registered `tags`; the historical singular `tag`
is preserved separately. `Site/lesson-taxonomy.json` in the vault owns the vocabulary;
sync copies it to `astro/src/config/lesson-taxonomy.json`. Reuse existing meanings.
A meaningful new subject requires an explicit registry change and reviewed rationale,
not a free-text category in one file. `npm run lessons:check` checks the whole collection.

## React rules

1. **No globals.** No `window.Foo = Foo`, no implicit reliance on script-tag load order. Use ESM imports.
2. **Effects must clean up.** Every `addEventListener`, `setInterval`, GSAP tween, etc. has a matching teardown in the `useEffect` return.
3. **No `dangerouslySetInnerHTML`** unless content is from MDX or sanitized markdown — never user input.
4. **Memoization is opt-in, not reflexive.** Don't wrap things in `useMemo`/`useCallback` unless there's a measured reason.

## Commits

- Branch off `main` and merge back through a pull request when the work is shippable.
- Conventional-commit-ish prefixes (`feat:`, `fix:`, `refactor:`, `chore:`, `docs:`) keep history scannable.
- A pull request follows the experience vault's `Notes/Decks/Pull requests.md` (R-PR-*, a trial deck). CI's `pr-shape` job (`npm run pr:shape -- --base=<ref>`, `scripts/pr/shape.mjs`) reports hand-written lines and files against the deck's cap, with synced copies and generated files left out, and a description with no Checks section. It reports and never fails; `pr:shape:selftest` is in `npm run check`.

## Doing the work

- **Skills are reached through the web design agent.** `.claude/skills/web-design-agent/SKILL.md` lists three umbrellas (page design, figures and drawings, motion and performance), and the skills under them (`site-taste`, `design-system`, `blueprint`, `figure`, `drawing`, `hidden-line`, `lego`, the rooms, voxel, deepdive and baked-art skills) carry `disable-model-invocation: true`, so they are not in the skill list and are opened through an umbrella or by the paths named in these rules. `slide-icons` stays listed: slides use it too. The rule is R-AGT-70 and 71 in the experience vault's `Notes/Decks/Creating agents and playbooks.md`.
- **Design pages to Juan's taste.** Before designing or changing a page, section, component or page motion, read the `site-taste` skill (`.claude/skills/site-taste/SKILL.md`): what he has said, what is built, what he rejected, and what is still open. Drawings use the `figure` skill.
- Don't introduce abstractions for hypothetical futures. Three repetitions is the bar for extraction.
- Don't write comments that restate the code. Comments are for *why*, not *what*.


## Seeded tabletop-room work

Changes to `pixel-still`, room controls, materials or lighting also use
`.claude/skills/tabletop-room/SKILL.md` and `astro/docs/tabletop-rooms.md`.
The user's 7 November 2026 request explicitly authorizes a full-colour room mode
alongside monochrome. Its material/light tokens live in `roomTones` and the
`--nt-room-*` family, mirrored in the design-system ledger and accessed through
`figures/kit/ink.ts`. Other figures retain the night palette. Keep the generic
monochrome audit strict and verify full colour with the dedicated room checks;
never broaden the global palette or thresholds to accommodate this exception.
Store new rules, verification scripts and playbook updates with the feature.
For lighting and same-theme seeded variation, also use
`.claude/skills/web-design-agent/SKILL.md`; it routes project work through the
existing room and figure kernels and records the requested vault feedback.

## Seeded zoom-dive work

For `zoom-dive` and its chip, map, architectural and transition kernels, read
`.claude/skills/deepdive-agent/SKILL.md` and `astro/docs/deepdive.md` alongside
the figure skill. The 7 November 2026 request explicitly authorizes updating the
kit, creating domain kernels and maintaining their agent/playbooks/checks.
Generate physical structure before drawing: terminals and nets, streets and
parcels, rooms and circulation, one terrain elevation field. Select a complete
part for the next view. Run `npm run deepdive:selftest`, `deepdive:check`,
`deepdive:browser` and `deepdive:gallery`; read the contact sheets. A generated
sheet is evidence to review, not an automatic visual pass. Do not loosen the
generic figure thresholds. Record failures with their public seed or isolated
plan salt and add a regression before calling them fixed.

## Home stickers, LEGO city and desk scene

The 13 November 2026 requests explicitly authorize the hand-drawn die-cut stickers
(`figures/kit/stickers.ts`, `ui/Sticker.astro`, tokens `--pp-sticker-*`), the `lego-city` scene
(kits `legocity.ts`, `legobuildings.ts`, `legoparts.ts`, on the generic LEGO pipeline) and the realistic `dev-desk`
scene (kits `desk.ts`, `deskprops.ts`, `keyboard.ts`, `gamingpc.ts`, `chair.ts`, `rack.ts`,
`screens.ts`, `studio.ts`). The LEGO city stays in the night palette and is recoloured by the page
filter; it is designed as a voxel model but only its bricks are ever drawn. `dev-desk` is exempt
from the page filter (`figure-canvas.css`) and takes true material colours from `deskTones` in
`palette.ts` (cool neutrals inside the audit's band), its one accent from `--nt-signal` at run time;
it passes the generic audit unchanged. Stickers are static art in a teenage artist's hand (bold
outline, cel shade, gloss, doodles) with classes `o`, `i`, `t`, `h`, `f`, `g`, `a`, `k`; no brand marks.
The LEGO city is a model of the generic pipeline (see "LEGO models"): buildings planned as voxels and
laid as plates, roofs, domes, spires, trees, lamps, benches and cars as shaped catalogue pieces.
Every part of a scene sits inside what holds it: use `kit/bounds.ts` (`mustSit`, `allSit`,
`allInside`) for lights, strips, ports and inner parts, so a part that pokes out fails the audit.

## LEGO models

Anything built in LEGO uses `.claude/skills/lego/SKILL.md`: plan the model as shapes (wireframe,
then the smooth isometric model turned through 360°), swap it into catalogue pieces, and pass
`npm run lego:check` (no clipping, nothing floating, every piece on the grid, every piece a
catalogue shape) before it is drawn.
Every LEGO figure calls `mustHold` at build, draws only pieces (its base included) and uses the
standard build animation. Read the `npm run lego:sheet` sheets at each stage. The checks
(`kit/legocheck.ts`, `scripts/lego/check.mjs`) change only with a fixture in a selftest.
The catalogue (every piece kind, its cells, studs, geometry and real part, the swap, the poses,
joints and checks) is the `bricks` package of `JuanSync7/frontend-kit` (`@juansync7/bricks`, MIT).
`kit/lego{set,catalogue,swap,mirror,pose,joint,clash,check,aero,geo,under,detail,mesh,play,rig}.ts`
and `scripts/lego/ldraw-parts.json` are synced copies, never edited here
(`npm run lego:sync -- <frontend-kit>`, `--check` to compare); a piece is added or changed there,
with its selftest and reference compare, then synced. The site's colours reach it through
`kit/legotones.ts`.
Anything not studs-up (an endplate on its side, a flap on a hinge) is a sub-assembly fixed by
`onSide`/`onHinge` (`kit/legopose.ts`); the checks join pieces on world-space studs, side studs and
hinges and test overlaps between sub-assemblies (`legojoint.ts`, `legoclash.ts`).
Before a part whose shape matters is planned, it is sketched as the real thing and drawn as a
first-angle engineering drawing (`.claude/skills/lego/drawing/SKILL.md`, `npm run lego:sheet --
<sketch> drawing`); on a page its words are DOM laid out by `draftLayout` (`/lab/lego/`), set in the
ISO 3098 lettering (`--nt-drafting`). Its one source is the experience vault's playbook
`Playbooks/lettering`; `astro/src/lib/lettering` and `scripts/lettering` are synced copies, never edited
here (`npm run lettering:sync -- <vault>`, then `lettering:build`; `lettering:check` is in `npm run check`).
The drawing rules themselves (projection, lines, the sheet, scales, dimensions, the GA set) are the
`drawing` skill, `.claude/skills/drawing/`, a synced copy of the vault's `Playbooks/drawing`, and the
code that lays out and renders every drawing is its kernel, `astro/src/figures/kit/drawing/`; both are
never edited here (`npm run drawing:sync -- <vault>`) except the kernel's `host.ts`, the site's side; the LEGO playbook keeps only R-DRW-1, 3, 8 and 14.
Every piece is drawn from our own geometry, made from LEGO's published sizes (the 8 mm stud,
real undersides in `kit/legounder.ts`); nothing from the LDraw library ships with the site. Every
catalogue shape is a real LEGO part: the part map names it, and frontend-kit's reference compare
(`npm run reference -- <ldraw dir>` in `bricks/`) measures it against that part in a local copy of
the library (size, top surface, studs, nothing outside the shape's cells). Run it when a piece
changes.

