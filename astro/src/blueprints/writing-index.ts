import { onPage, type Blueprint } from './types';

/** The blog (/blog/): the hero, then sections on the page column (featured, lessons, posts, the
 *  repo radar), each a SectionHead over its content. The radar section's row pairs the newest day's
 *  card (the radar page's card, with its figure slot) with the search panel; under 900 px the panel
 *  goes below the card. */
export const WRITING_INDEX: Blueprint = {
  id: 'writing-index',
  kind: 'template',
  title: 'Blog page',
  summary: 'The blog: a hero, then featured, lessons, posts and repo radar sections on the page column.',
  source: ['src/pages/blog/index.astro', 'src/components/writing/WritingHero.astro', 'src/components/writing/post-grid.css', 'src/components/writing/RadarToday.astro', 'src/components/radar/radar.css', 'src/styles/night.css'], // prettier-ignore
  views: onPage('/blog/', 'main'),
  parts: [
    { id: 1, name: 'Page', selector: '', sizing: 'fill', aliases: ['main'] },
    { id: 2, name: 'Hero', selector: '.hero', sizing: 'fill', aliases: ['opening'] },
    { id: 3, name: 'Posts section', selector: '#posts', sizing: 'fill', aliases: ['posts', 'all posts'] },
    { id: 4, name: 'Section head', selector: '#posts .head', sizing: 'fill', aliases: ['heading'] },
    { id: 5, name: 'Filters', selector: '#posts .pills', sizing: 'fill', aliases: ['categories', 'pills', 'tags'] },
    { id: 6, name: 'Post cards', selector: '#posts .cards', sizing: 'fill', aliases: ['grid', 'cards'] },
    { id: 7, name: 'Radar row', selector: '#radar .pair', sizing: 'fill', aliases: ['repo radar', 'today', 'card and search', 'pair'] }, // prettier-ignore
    { id: 8, name: 'Radar card', selector: '#radar .radar-card', sizing: 'fill', aliases: ['write-up', 'day card', 'article card'] }, // prettier-ignore
    { id: 9, name: 'Radar figure', selector: '#radar .radar-figure', sizing: 'fixed', phone: 'fill', aliases: ['figure slot', 'figure', 'drawing'] }, // prettier-ignore
    { id: 10, name: 'Search panel', selector: '#radar .search', sizing: 'fixed', phone: 'fill', aliases: ['the search', 'sources', 'aside'] }, // prettier-ignore
  ],
  sizes: [
    { measure: 'padding-x', part: 3, token: '--pp-pad' },
    { measure: 'padding-y', part: 3, token: '--hf-space-12' },
    { measure: 'gap', part: 3, token: '--hf-space-8', between: [4, 5] },
    { measure: 'min-height', part: 8, token: '--pp-radar-card-h' },
    { measure: 'width', part: 9, token: '--pp-radar-figure-w', views: ['desktop'] },
    { measure: 'max-width', part: 9, token: '--pp-radar-figure-w', views: ['phone'] },
    { measure: 'width', part: 10, token: '--pp-radar-aside-w', views: ['desktop'] },
  ],
  number: 'JS-TP-0004',
  revision: 'C',
  drawn: '2026-12-02',
};
