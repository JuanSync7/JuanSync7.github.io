import { defineThreeFigure } from './defineThree';
import { loadBaked } from './kit/bakedio';
import { withPlates } from './kit/bakedplates';
import { drawBaked, monodraw, type Baked } from './kit/draft';
import { frameCamera, LOOK } from './kit/hiddenview';
import { PLANT_DIST, PLANT_FRAME, teamBlocks, teamScene } from './kit/meltdown';
import { buildPlant, plantBlocks, showPlant, type PlantState } from './kit/plantbench';

/** Meltdown's team battle plant on the bench: four teams of two, one along each edge of a square
 *  site, drawn by the scene the game bakes for every team table (kit/cards/teamscene.ts). */

/** The plant's lines, worked out at the site's build (pages/baked/[scene].json.ts). */
let baked: Baked | null = null;
export const ready = loadBaked('meltdown-teams').then((b) => {
  baked = b;
});

export default defineThreeFigure<PlantState>({
  id: 'meltdown-teams',
  title: 'The Meltdown plant for team battles',
  alt: 'An isometric line drawing of a square power station: along each of its four edges a straight line of two glass reactors and a health silo with a raised plus on its lid, four shared reactors round the fuel store and its stack of cards in the middle, cooling towers in the left and right corners, a waste yard in the front corner and a switchyard at the back whose line runs out over pylons.',
  idea: 'Four teams face each other across one plant: each edge is a team, its reactors in turn order and then the health silo they share, and what they all fight over stands in the middle.',
  motion: 'still',
  answers: false,
  group: 'feature',
  seed: 4,
  aspect: 6 / 5,
  build: (env) =>
    buildPlant(
      env,
      (k) => void teamScene(k, 4, 2),
      (k, done) => (baked ? drawBaked(withPlates(baked, k), done) : monodraw(k, LOOK, done)),
    ),
  update: (f) => showPlant(f, (cam) => frameCamera(cam, PLANT_FRAME, f.w, f.h, 1.02, PLANT_DIST)),
  fallback: (f) => plantBlocks(f, teamBlocks(4, 2)),
});
