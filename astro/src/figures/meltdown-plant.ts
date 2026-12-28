import { defineThreeFigure } from './defineThree';
import { loadBaked } from './kit/bakedio';
import { withPlates } from './kit/bakedplates';
import { drawBaked, monodraw, type Baked } from './kit/draft';
import { frameCamera, LOOK } from './kit/hiddenview';
import { PLANT_DIST, PLANT_FRAME, plantScene, polar, siteFor } from './kit/meltdown';
import { buildPlant, plantBlocks, showPlant, type PlantState } from './kit/plantbench';

/** Meltdown's plant on the bench: the site a four-player table plays on, with two shared reactors,
 *  drawn by the same scene the game bakes for every table (kit/cards/plantscene.ts). The bench is
 *  where the hidden-line audit reads it: the game itself draws the flat sheets the build makes. */

/** The plant's lines, worked out at the site's build (pages/baked/[scene].json.ts). */
let baked: Baked | null = null;
export const ready = loadBaked('meltdown-plant').then((b) => {
  baked = b;
});

export default defineThreeFigure<PlantState>({
  id: 'meltdown-plant',
  title: 'The Meltdown plant',
  alt: 'An isometric line drawing of a power station inside a round fence: four glass reactors on a ring, two shared reactors either side of the fuel store and its stack of cards, an operations building, a waste yard with a vent stack, cooling towers, silos, offices and a switchyard whose line runs out over pylons, with a guarded gate, a car park and two stands of trees outside.',
  idea: 'The site Meltdown is played on, drawn whole and still: on the bench it is read, and the game lays its moving parts (fluid, smoke, cars, people, swaying trees) over the flat sheets the build makes from it.',
  motion: 'still',
  answers: false,
  group: 'feature',
  seed: 4,
  aspect: 6 / 5,
  build: (env) =>
    buildPlant(
      env,
      (k) => void plantScene(k, 4, 2),
      (k, done) => (baked ? drawBaked(withPlates(baked, k), done) : monodraw(k, LOOK, done)),
    ),
  update: (f) => showPlant(f, (cam) => frameCamera(cam, PLANT_FRAME, f.w, f.h, 1.02, PLANT_DIST)),
  fallback: (f) => {
    const site = siteFor(2);
    const ring = [90, 180, 270, 360].map((deg) => polar(site.ring, deg - 45));
    plantBlocks(f, [...ring, polar(site.shared, 0), polar(site.shared, 180)]);
  },
});
