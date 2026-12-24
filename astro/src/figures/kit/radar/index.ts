import type { RadarScene } from '../radarscene';
import * as LIST from './list';

/** Every radar article's own scene, by its piece id (the scenes listed in list.ts). The build bakes and
 *  checks each through kit/hiddenline.ts; a page loads only the ones it shows (kit/radarscene.ts). */
export const RADAR_LISTED: readonly RadarScene[] = Object.values(LIST);
export const RADAR_SCENES: Readonly<Record<string, RadarScene>> = Object.fromEntries(
  RADAR_LISTED.map((s) => [s.id, s]),
);
