import { onPage, type Blueprint } from './types';

/** Officemania's phone: one player's desk. Who they are, the four tabs, and the tray of tasks, each a
 *  card of open paper under one rule line. Measured beside the office screen, as practice shows it. */
export const OFFICEMANIA_PHONE: Blueprint = {
  id: 'officemania-phone',
  kind: 'template',
  title: 'Officemania phone',
  summary: "One player's phone: who they are, the tabs (desk, mail, chat, staff) and the tray of tasks.",
  source: ['src/components/games/officemania/PhoneView.tsx', 'src/components/games/officemania/officemania-phone.css', 'src/components/games/officemania/officemania.css', 'src/pages/games/officemania/screens.astro', 'src/styles/tokens/games.css'], // prettier-ignore
  views: onPage('/games/officemania/screens/', '#quarter .om-phone'),
  parts: [
    { id: 1, name: 'Phone', selector: '', sizing: 'fill', aliases: ['desk', 'player screen'] },
    { id: 2, name: 'Who', selector: '.om-phone-head', sizing: 'fill', aliases: ['name', 'role', 'address'] },
    { id: 3, name: 'Tabs', selector: '.om-tabs', sizing: 'fill', aliases: ['desk mail chat staff', 'tab bar'] },
    { id: 4, name: 'Tab', selector: '.om-tabs button', sizing: 'fixed', aliases: ['tab button'] },
    { id: 5, name: 'Task card', selector: '.om-task', sizing: 'fill', slot: true, aliases: ['tray', 'card', 'task'] },
  ],
  sizes: [
    { measure: 'gap', part: 1, token: '--pp-om-phone-gap', between: [2, 3] },
    { measure: 'gap', part: 1, token: '--pp-om-phone-gap', between: [3, 5] },
    { measure: 'min-height', part: 4, token: '--nt-hit' },
    { measure: 'padding-y', part: 5, token: '--pp-om-card-pad' },
  ],
  number: 'JS-TP-0013',
  revision: 'A',
  drawn: '2026-12-28',
};
