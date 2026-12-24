# Motion and performance

An umbrella: open it for anything that moves (a page transition, a reveal, a hover, a figure's
animation) and for anything that lags or freezes. The rules are WEB-PERF-1 to 7 in `../RULES.md`.

## Route

| The work | Open |
|---|---|
| A page transition: the page turn, or a new one (a tear, a slide) | [page transitions](page-transitions/SKILL.md) |
| A figure whose motion does not tell its story (parts moving at once, out of order, or for no reason in the source) | the figure's own playbook; a hidden-line scene from a source: [scene-compose](../../scene-compose/SKILL.md), its beats (R-SC-32 to 34) |
| An animation that stutters, a page or figure that freezes while it loads, or new motion or a heavy figure | [performance](performance.md) |

Both measure with the probes in `../checks/perf/` before and after a change.
