import type { Dispatch } from 'react';
import type { Rgba } from '../../lib/palette/color';
import { ROLES, type Role } from '../../lib/palette/harmony';
import { show } from '../../lib/palette/shades';
import type { Action } from '../../lib/palette/state';
import { ROLE_TEXT } from './RolePicker';

interface Props {
  roles: Record<Role, Rgba>;
  active: Role;
  dispatch: Dispatch<Action>;
}

/** The four colours side by side, 60/30/10/10: choose the one to edit below. */
export default function RoleStrip({ roles, active, dispatch }: Props) {
  return (
    <div className="pal-strip" role="group" aria-label="Colour to edit">
      {ROLES.map((role) => (
        <button
          key={role}
          type="button"
          aria-pressed={role === active}
          onClick={() => dispatch({ type: 'active', role })}
        >
          <span className="pal-strip-chip" style={{ background: show(roles[role]) }} aria-hidden="true" />
          <span className="pal-share">{ROLE_TEXT[role].share}</span>
          {ROLE_TEXT[role].name}
        </button>
      ))}
    </div>
  );
}
