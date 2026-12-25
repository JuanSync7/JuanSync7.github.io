import { CAR_SKETCHES } from './legosketchcar';
import { EEYORE_SKETCHES } from './legosketcheeyore';
import { WING_SKETCHES } from './legosketchwings';
import type { Sketch } from './drawing/sketch';

/** Reference sketches, by id: what a model or part really looks like, in the model's frame, to
 *  plan its LEGO against (`npm run lego:sheet -- <id> sketch | sketch3d | compare`), and the
 *  drawing set made from them (`drawing`; an assembly's parts list is `parts`). The drawing
 *  kernel reads them through `drawing/host.ts`. */
export const LEGO_SKETCHES: Record<string, Sketch> = { ...CAR_SKETCHES, ...WING_SKETCHES, ...EEYORE_SKETCHES };

export { itemsOf, partsOf, type Sketch } from './drawing/sketch';
