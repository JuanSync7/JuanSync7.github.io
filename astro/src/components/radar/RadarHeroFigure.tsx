import { REST_T } from '../../hooks/useFigureLoop';
import FigureCanvas from '../ui/FigureCanvas';
import { radarStill, useRadarPrefs } from './prefs';

/** The radar hero's ink mountains. It hears the page's settings like the cards' figures do: held at its
 *  rest frame when motion is off, and left out of the simple view. */
export default function RadarHeroFigure() {
  const prefs = useRadarPrefs();
  if (prefs.simple) return null;
  return <FigureCanvas id="ink-mountains" freezeAt={radarStill(prefs) ? REST_T : undefined} />;
}
