import { onPage, type Blueprint } from './types';

/** A game's page (GameLayout): the head that names the game and opens its rulebook, then the
 *  board. Measured on Meltdown before anyone sits down. */
export const GAME_PAGE: Blueprint = {
  id: 'game-page',
  kind: 'template',
  title: 'Game page',
  summary: "A game's page: its name, one line and the rulebook button, then the board.",
  source: ['src/layouts/GameLayout.astro', 'src/components/games/game-page.css', 'src/pages/games/meltdown.astro', 'src/styles/tokens/games.css'], // prettier-ignore
  views: onPage('/games/meltdown/', 'main.game-page'),
  parts: [
    { id: 1, name: 'Page column', selector: '', sizing: 'fill', aliases: ['page', 'wrap'] },
    { id: 2, name: 'Head', selector: '.game-head', sizing: 'fill', aliases: ['title', 'intro'] },
    {
      id: 3,
      name: 'Rulebook button',
      selector: '.game-manual-open',
      sizing: 'hug',
      aliases: ['how to play', 'rules button'],
    },
    { id: 4, name: 'Board', selector: '.game-board', sizing: 'fill', slot: true, aliases: ['game', 'table', 'lobby'] },
  ],
  sizes: [
    { measure: 'gap', part: 1, token: '--pp-game-page-gap', between: [2, 4] },
    { measure: 'gap', part: 2, token: '--pp-game-head-gap' },
    { measure: 'max-width', part: 2, token: '--nt-measure' },
    { measure: 'min-height', part: 4, token: '--pp-game-board-min' },
  ],
  number: 'JS-TP-0010',
  revision: 'A',
  drawn: '2026-12-10',
};
