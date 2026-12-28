import { onPage, type Blueprint } from './types';

/** Officemania's office screen in a quarter: the company, the CEO meter, the office news, the quarters
 *  so far and who is at which desk, each a section of open paper under one rule line. Measured on the
 *  page that holds the game's screens at rest. */
export const OFFICEMANIA_OFFICE: Blueprint = {
  id: 'officemania-office',
  kind: 'template',
  title: 'Officemania office screen',
  summary: 'The screen everyone sees: the company, the CEO meter, the news, the quarters and the desks.',
  source: ['src/components/games/officemania/Office.tsx', 'src/components/games/officemania/OfficeYear.tsx', 'src/components/games/officemania/Meter.tsx', 'src/components/games/officemania/officemania.css', 'src/pages/games/officemania/screens.astro', 'src/styles/tokens/games.css'], // prettier-ignore
  views: onPage('/games/officemania/screens/', '#office-screen .om-office'),
  parts: [
    { id: 1, name: 'Office screen', selector: '', sizing: 'fill', aliases: ['office', 'the big screen'] },
    {
      id: 2,
      name: 'Company',
      selector: '.om-office-head',
      sizing: 'fill',
      aliases: ['head', 'company name', 'door code'],
    },
    { id: 3, name: 'CEO meter', selector: '.om-year-top', sizing: 'fill', aliases: ['target', 'quarter clock'] },
    { id: 4, name: 'Meter bar', selector: '.om-year-top .om-bar', sizing: 'fill', aliases: ['bar', 'progress'] },
    { id: 5, name: 'Office news', selector: '.om-news', sizing: 'fill', aliases: ['news', 'ticker'] },
    { id: 6, name: 'Quarters', selector: '.om-past', sizing: 'fill', aliases: ['quarters so far', 'reviews'] },
    { id: 7, name: 'Desks', selector: '.om-at-desks', sizing: 'fill', aliases: ['staff', 'who is where'] },
  ],
  sizes: [
    { measure: 'gap', part: 1, token: '--pp-om-screen-gap', between: [2, 3] },
    { measure: 'padding-y', part: 3, token: '--pp-om-section-pad' },
    { measure: 'height', part: 4, token: '--pp-om-meter-big' },
    { measure: 'padding-y', part: 5, token: '--pp-om-section-pad' },
    { measure: 'gap', part: 5, token: '--pp-om-stack' },
    { measure: 'gap', part: 1, token: '--pp-om-side-gap', between: [5, 6], views: ['desktop'] },
    { measure: 'padding-y', part: 7, token: '--pp-om-section-pad' },
  ],
  number: 'JS-TP-0011',
  revision: 'A',
  drawn: '2026-12-28',
};
