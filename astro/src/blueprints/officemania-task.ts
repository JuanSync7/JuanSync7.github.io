import { onPage, type Blueprint } from './types';

/** One task on Officemania's phone: its title and facts (who with, the clock, what it adds to the CEO
 *  meter), what to do, then the task's own controls. A card waiting on its owner carries the margin
 *  line down its side. Measured on the first card of the page that holds every kind. */
export const OFFICEMANIA_TASK: Blueprint = {
  id: 'officemania-task',
  kind: 'template',
  title: 'Officemania task card',
  summary: 'One task on the phone: its title and facts, what to do, then its controls.',
  source: ['src/components/games/officemania/tasks/Task.tsx', 'src/components/games/officemania/tasks/TaskBody.tsx', 'src/components/games/officemania/officemania-phone.css', 'src/pages/games/officemania/screens.astro', 'src/styles/tokens/games.css'], // prettier-ignore
  views: onPage('/games/officemania/screens/', '#cards .om-task'),
  parts: [
    { id: 1, name: 'Task card', selector: '', sizing: 'fixed', phone: 'fill', aliases: ['card', 'task'] },
    {
      id: 2,
      name: 'Head',
      selector: 'header',
      sizing: 'fixed',
      phone: 'fill',
      aliases: ['title and facts', 'with whom', 'clock'],
    },
    { id: 3, name: 'Title', selector: 'header h3', sizing: 'fixed', phone: 'fill', aliases: ['task name'] },
    {
      id: 4,
      name: 'What to do',
      selector: 'header + p',
      sizing: 'fixed',
      phone: 'fill',
      aliases: ['teach', 'instruction'],
    },
  ],
  sizes: [
    { measure: 'padding-y', part: 1, token: '--pp-om-card-pad' },
    { measure: 'gap', part: 1, token: '--pp-om-stack', between: [2, 4] },
  ],
  number: 'JS-TP-0014',
  revision: 'A',
  drawn: '2026-12-28',
};
