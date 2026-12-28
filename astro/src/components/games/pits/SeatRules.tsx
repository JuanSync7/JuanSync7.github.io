import { mostPerTeam, teamSize } from '../../../lib/games/pits/teams';
import { LIMITS, type Settings, type TeamCount } from '../../../lib/games/pits/types';
import Pick from './SettingPick';
import Stepper from './SettingStepper';

interface Props {
  settings: Settings;
  seated: number;
  /** A round is on: teams and their size stay as they were dealt. */
  midRound: boolean;
  onChange?: (patch: Partial<Settings>) => void;
}

const TEAMS: readonly TeamCount[] = LIMITS.teams;

/** Who plays: everyone for themselves or in teams, and how many. */
export default function SeatRules({ settings, seated, midRound, onChange }: Props) {
  const { teams } = settings;
  if (teams && midRound) return null;
  return (
    <>
      {!midRound && (
        <Pick
          label="Teams"
          info="teams"
          value={String(teams)}
          options={TEAMS.map((n) => ({
            value: String(n),
            label: n ? String(n) : 'None',
            disabled: n > 0 && mostPerTeam(n) * n < seated,
          }))}
          onChange={onChange && ((v) => onChange({ teams: TEAMS.find((n) => String(n) === v) ?? 0 }))}
        />
      )}
      {teams ? (
        <Stepper
          label="Players a team"
          info="players"
          value={teamSize(settings)}
          range={[Math.max(LIMITS.teamSize[0], Math.ceil(seated / teams)), mostPerTeam(teams)]}
          onChange={onChange && ((v) => onChange({ maxPlayers: v * teams }))}
        />
      ) : (
        <Stepper
          label="Players"
          info="players"
          value={settings.maxPlayers}
          range={[Math.max(LIMITS.players[0], seated), LIMITS.players[1]]}
          onChange={onChange && ((v) => onChange({ maxPlayers: v }))}
        />
      )}
    </>
  );
}
