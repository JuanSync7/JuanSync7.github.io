import { onPage, type Blueprint } from './types';

/** Officemania's company setup: the office screen before the year opens. Who is at which desk, the one
 *  press that opens the office under them, then the settings in fields. */
export const OFFICEMANIA_LOBBY: Blueprint = {
  id: 'officemania-lobby',
  kind: 'template',
  title: 'Officemania company setup',
  summary: 'The office screen before the year opens: the desks, the press that opens the office, then the settings.',
  source: ['src/components/games/officemania/Office.tsx', 'src/components/games/officemania/OfficeLobby.tsx', 'src/components/games/officemania/OfficeSettings.tsx', 'src/components/games/officemania/officemania.css', 'src/pages/games/officemania/screens.astro', 'src/styles/tokens/games.css'], // prettier-ignore
  views: onPage('/games/officemania/screens/', '#setup .om-office'),
  parts: [
    { id: 1, name: 'Office screen', selector: '', sizing: 'fill', aliases: ['setup', 'before the year'] },
    { id: 2, name: 'Company', selector: '.om-office-head', sizing: 'fill', aliases: ['head', 'company name'] },
    { id: 3, name: 'Company setup', selector: '.om-panel', sizing: 'fill', aliases: ['desks', 'bots', 'who is here'] },
    {
      id: 4,
      name: 'Settings',
      selector: '.om-panel + .om-panel',
      sizing: 'fill',
      aliases: ['options', 'rules of the year'],
    },
    { id: 5, name: 'Fields', selector: '.om-settings', sizing: 'fill', aliases: ['selects', 'minutes', 'difficulty'] },
    { id: 6, name: 'Open the office', selector: '.om-open', sizing: 'fill', aliases: ['start', 'main press', 'under the desks'] },
  ],
  sizes: [
    { measure: 'gap', part: 1, token: '--pp-om-screen-gap', between: [2, 3] },
    { measure: 'padding-y', part: 3, token: '--pp-om-section-pad' },
    { measure: 'gap', part: 3, token: '--pp-om-stack' },
    { measure: 'padding-y', part: 4, token: '--pp-om-section-pad' },
    { measure: 'gap', part: 5, token: '--pp-om-field-gap' },
  ],
  number: 'JS-TP-0012',
  revision: 'B',
  drawn: '2027-01-01',
};
