import { SETTING_ART, type SettingArt } from '../../../figures/kit/cards/settingart';
import { SETTING_HELP } from '../../../data/games';
import InfoPop from '../../ui/InfoPop';
import RuleArt from '../RuleArt';

/** The "i" beside a setting: it opens a drawing of what the setting changes at the table and a
 *  line saying so, in the shared pop-up (InfoPop), which keeps all of it in the window. */
export default function SettingInfo({ of, label }: { of: SettingArt; label: string }) {
  const help = SETTING_HELP[of];
  return (
    <InfoPop label={`What ${label} does`}>
      <RuleArt drawing={SETTING_ART[of]} label={`Drawing: ${help}`} />
      <span className="info-pop-text">{help}</span>
    </InfoPop>
  );
}
