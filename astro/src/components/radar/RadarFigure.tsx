import { useRef } from 'react';
import type { RadarFigure as RadarFigureKind } from '../../data/radar';
import { REST_T } from '../../hooks/useFigureLoop';
import FigureCanvas from '../ui/FigureCanvas';
import { useNear } from './hooks';
import { RADAR_NEAR } from './types';

interface Props {
  /** Which scene of the experience-icon figure the card shows. */
  kind: RadarFigureKind;
  /** Hold the figure at its rest frame: motion is off. */
  still: boolean;
}

/** One object for each scene, so a card's re-render hands the figure the data it already has. */
const DATA: Record<RadarFigureKind, { kind: RadarFigureKind }> = {
  adoption: { kind: 'adoption' },
  knowledge: { kind: 'knowledge' },
  measurement: { kind: 'measurement' },
  agents: { kind: 'agents' },
  platform: { kind: 'platform' },
  visibility: { kind: 'visibility' },
};

/** A card's figure slot. The slot always keeps its size; the figure in it exists only while the card is
 *  within a window and a half of the screen, and is unmounted (its canvases let go) once the card is
 *  farther away. So a list of any length holds only the figures on screen and the next few. The figure
 *  repeats what the card's words say, so it is hidden from assistive tech. */
export default function RadarFigure({ kind, still }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNear(ref);
  return (
    <div ref={ref} className="radar-figure" data-radar-figure={near ? 'live' : 'far'} aria-hidden="true">
      {near ? <FigureCanvas id="experience-icon" data={DATA[kind]} freezeAt={still ? REST_T : undefined} ahead={RADAR_NEAR} /> : null}
    </div>
  );
}
