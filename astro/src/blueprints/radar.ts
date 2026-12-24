import { onPage, type Blueprint } from './types';

/** The repo radar (/radar/): a short hero, then one block that starts at the page column's left edge
 *  and runs almost to the window's right edge. In it, the list of days (a commit timeline: the date,
 *  the trunk with the day's dot, the day's card with its words and its figure slot, and the search
 *  report as a compact row on a side branch) and the filter rail. Under 1200 px the rail is a bar above
 *  the list and the block sits in the page column; on a phone the date is a line above its card and the
 *  figure leads the card. The rail minimised (a tab --pp-radar-tab-w wide) and the simple view are the
 *  reader's settings, not drawn here: the page is measured as a first visit shows it. */
export const RADAR: Blueprint = {
  id: 'radar',
  kind: 'template',
  title: 'Repo radar page',
  summary: 'The radar: a hero, then the commit timeline of days (date, trunk, card, figure) beside the filter rail.',
  source: ['src/pages/radar/index.astro', 'src/components/radar/RadarHero.astro', 'src/components/radar/RadarTimeline.tsx', 'src/components/radar/radar.css', 'src/components/radar/radar-rail.css', 'src/styles/tokens/paper.css'], // prettier-ignore
  views: onPage('/radar/', 'main'),
  parts: [
    { id: 1, name: 'Page', selector: '', sizing: 'fill', aliases: ['main'] },
    { id: 2, name: 'Hero', selector: '.radar-hero', sizing: 'fill', aliases: ['opening', 'mountains', 'top section'] },
    {
      id: 3,
      name: 'Timeline block',
      selector: '.radar-shell',
      sizing: 'fill',
      aliases: ['radar', 'shell', 'list and rail'],
    },
    { id: 4, name: 'Day list', selector: '.radar-main', sizing: 'fill', aliases: ['timeline', 'commits', 'list'] },
    { id: 5, name: 'Filter rail', selector: '.radar-rail', sizing: 'fixed', phone: 'fill', aliases: ['filters', 'settings', 'right column', 'sidebar'] }, // prettier-ignore
    { id: 6, name: 'Day', selector: '.radar-day', sizing: 'fill', aliases: ['commit', 'row', 'entry'] },
    {
      id: 7,
      name: 'Date',
      selector: '.radar-date',
      sizing: 'fixed',
      phone: 'fill',
      aliases: ['day label', 'left column'],
    },
    { id: 8, name: 'Trunk', selector: '.radar-day', pseudo: '::before', sizing: 'fixed', aliases: ['line', 'commit line', 'main branch'] }, // prettier-ignore
    {
      id: 9,
      name: 'Day dot',
      selector: '.radar-day .radar-dot',
      sizing: 'fixed',
      aliases: ['commit dot', 'node', 'circle'],
    },
    {
      id: 10,
      name: 'Branch line',
      selector: '.radar-fork',
      sizing: 'fixed',
      aliases: ['side branch', 'fork', 'merge line'],
    },
    { id: 11, name: 'Day card', selector: '.radar-day > .radar-card', sizing: 'fill', aliases: ['article card', 'main card', 'write-up'] }, // prettier-ignore
    {
      id: 12,
      name: 'Card words',
      selector: '.radar-day .radar-card-link',
      sizing: 'fill',
      aliases: ['copy', 'text', 'title'],
    },
    { id: 13, name: 'Figure slot', selector: '.radar-day .radar-figure', sizing: 'fixed', phone: 'fill', aliases: ['figure', 'drawing', 'animation'] }, // prettier-ignore
    { id: 14, name: 'Search card', selector: '.radar-branch-link', sizing: 'fill', aliases: ['search report', 'search branch card', 'branch card', 'compact row'] }, // prettier-ignore
  ],
  sizes: [
    { measure: 'min-height', part: 2, token: '--pp-radar-hero-h' },
    { measure: 'inset-left', part: 3, token: '--pp-edge' },
    { measure: 'inset-right', part: 3, token: '--pp-radar-bleed', views: ['desktop'] },
    { measure: 'inset-right', part: 3, token: '--pp-edge', views: ['phone'] },
    { measure: 'max-width', part: 3, token: '--pp-radar-max' },
    { measure: 'padding-x', part: 3, token: '--pp-pad' },
    { measure: 'gap', part: 3, token: '--pp-radar-gap', between: [4, 5], views: ['desktop'] },
    { measure: 'width', part: 5, token: '--pp-radar-rail-w', views: ['desktop'] },
    { measure: 'width', part: 7, token: '--pp-radar-date-w', views: ['desktop'] },
    { measure: 'width', part: 8, token: '--pp-radar-trunk-w' },
    { measure: 'width', part: 9, token: '--pp-radar-dot' },
    { measure: 'width', part: 10, token: '--pp-radar-lane' },
    { measure: 'min-height', part: 11, token: '--pp-radar-card-h' },
    { measure: 'width', part: 13, token: '--pp-radar-figure-w', views: ['desktop'] },
    { measure: 'max-width', part: 13, token: '--pp-radar-figure-w', views: ['phone'] },
    { measure: 'min-height', part: 14, token: '--pp-radar-branch-h' },
  ],
  number: 'JS-TP-0010',
  revision: 'A',
  drawn: '2026-12-02',
};
