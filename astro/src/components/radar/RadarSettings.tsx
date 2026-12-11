import { RADAR_RAIL } from './copy';
import { setRadarMotion, setRadarSimple, type RadarPrefs } from './prefs';

interface Props {
  prefs: RadarPrefs;
}

/** The page's two settings, in the rail under the filters. Motion off holds every figure at its rest
 *  frame and stops the page's transitions; the simple view drops the figures and closes up the rows.
 *  When the system asks for reduced motion the motion switch is off and cannot be turned on. */
export default function RadarSettings({ prefs }: Props) {
  return (
    <fieldset className="radar-checks radar-settings">
      <legend>{RADAR_RAIL.settings}</legend>
      <label className="radar-check">
        <input type="checkbox" name="motion" checked={prefs.motion && !prefs.reduced} disabled={prefs.reduced} onChange={(event) => setRadarMotion(event.currentTarget.checked)} />
        <span>{RADAR_RAIL.motion}</span>
      </label>
      {prefs.reduced ? <p className="radar-help">{RADAR_RAIL.motionOff}</p> : null}
      <label className="radar-check">
        <input type="checkbox" name="simple" checked={prefs.simple} onChange={(event) => setRadarSimple(event.currentTarget.checked)} />
        <span>{RADAR_RAIL.simple}</span>
      </label>
    </fieldset>
  );
}
