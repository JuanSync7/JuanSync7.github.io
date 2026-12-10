import { onDesignSystem, type Blueprint } from './types';

/** InfoPop: the drawn "i" beside a word and the bubble it opens. Open, the bubble lies on the
 *  page's top and is placed by placePop so all of it is in the window; on /design-system/ it is
 *  shown open in the flow, under its "i", where it is measured. */
export const INFO_POP: Blueprint = {
  id: 'info-pop',
  kind: 'component',
  title: 'InfoPop',
  summary: 'The "i" beside a word and the bubble it opens, always whole in the window.',
  source: ['src/components/ui/InfoPop.tsx', 'src/components/ui/info-pop.css', 'src/lib/ui/place-pop.ts', 'src/styles/tokens/paper.css'], // prettier-ignore
  views: onDesignSystem('.ds-component .info-pop[data-inline]'),
  parts: [
    { id: 1, name: 'Info', selector: '', sizing: 'fixed', aliases: ['info pop-up', 'tooltip', 'help'] },
    { id: 2, name: 'The i', selector: '.info-pop-i', sizing: 'fixed', aliases: ['i button', 'info button'] },
    {
      id: 3,
      name: 'Bubble',
      selector: '.info-pop-bubble',
      sizing: 'fixed',
      slot: true,
      aliases: ['pop-up', 'speech bubble', 'card'],
    },
  ],
  sizes: [
    { measure: 'width', part: 2, token: '--pp-pop-i' },
    { measure: 'height', part: 2, token: '--pp-pop-i' },
    { measure: 'width', part: 3, token: '--pp-pop-w' },
    { measure: 'padding-x', part: 3, token: '--pp-pop-pad' },
    { measure: 'padding-y', part: 3, token: '--pp-pop-pad' },
    { measure: 'gap', part: 1, token: '--pp-pop-gap', between: [2, 3] },
  ],
  number: 'JS-UI-0006',
  revision: 'A',
  drawn: '2026-12-10',
};
