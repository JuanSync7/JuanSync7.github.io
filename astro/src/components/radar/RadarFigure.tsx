import { useRef } from 'react';
import { REST_T } from '../../hooks/useFigureLoop';
import FigureCanvas from '../ui/FigureCanvas';
import { useNear, useRadarScene } from './hooks';
import { RADAR_NEAR } from './types';

interface Props {
  /** The piece's figure: its own scene's id (the radar-scene figure). */
  scene: string;
  /** Hold the figure at its rest frame: motion is off. */
  still: boolean;
}

/** One data object for each scene, so a card's re-render hands the figure the data it already has. */
const DATA = new Map<string, { scene: string }>();
const dataOf = (scene: string): { scene: string } => {
  const hit = DATA.get(scene);
  if (hit) return hit;
  const data = { scene };
  DATA.set(scene, data);
  return data;
};

/** A card's figure slot. The slot always keeps its size; the figure in it exists only while the card is
 *  within a window and a half of the screen, and is unmounted (its canvases let go) once the card is
 *  farther away. So a list of any length holds only the figures on screen and the next few. A piece's own
 *  scene is loaded when the card first comes near, and the figure mounts once it is in. The figure repeats
 *  what the card's words say, so it is hidden from assistive tech. */
export default function RadarFigure({ scene, still }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  const loaded = useRadarScene(near ? scene : null);
  return (
    <div ref={ref} className="radar-figure" data-radar-figure={near ? 'live' : 'far'} aria-hidden="true">
      {near && loaded ? <FigureCanvas id="radar-scene" data={dataOf(scene)} freezeAt={still ? REST_T : undefined} ahead={RADAR_NEAR} /> : null}
    </div>
  );
}
