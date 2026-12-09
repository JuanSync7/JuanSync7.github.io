import GameButton from '../GameButton';
import { SOLO_CODE } from '../../../lib/games/pits/protocol';
import Entry from './Entry';
import Lobby from './Lobby';
import PitsTable from './PitsTable';
import { useMusic } from './useMusic';
import { usePitsRoom } from './usePitsRoom';
import './pits.css';
import './pits-table.css';
import './pits-fx.css';

/** Meltdown, start to finish: the door, the waiting room, then the table. */
export default function PitsGame() {
  const room = usePitsRoom();
  const tune = useMusic();
  const { session, state } = room;
  const view = state.view;
  const musicSwitch = (
    <div className="pits-actions pits-music">
      <GameButton variant="outline" onClick={tune.toggle} pressed={tune.on}>
        {tune.on ? '♪ Music: on' : '♪ Music: off'}
      </GameButton>
    </div>
  );

  if (!session || !view) {
    if (session && state.status !== 'closed')
      return (
        <p className="pits-status" role="status">
          {state.status === 'reconnecting' ? 'Looking for the room…' : 'Connecting…'}
        </p>
      );
    return (
      <>
        {musicSwitch}
        <Entry room={room} />
      </>
    );
  }

  return (
    <div className="pits-room">
      {musicSwitch}
      {state.status === 'reconnecting' && (
        <p className="pits-status pits-banner" role="status">
          Connection lost. Trying to get back to the table…
        </p>
      )}
      {view.table ? (
        <>
          <PitsTable view={view} table={view.table} session={session} host={state.host} notice={state.notice} music={tune.music} />
          <div className="pits-actions pits-foot">
            <span className="pits-tag">{view.code === SOLO_CODE ? 'practice table' : `room ${view.code}`}</span>
            <GameButton variant="outline" onClick={room.leave}>
              {state.host && view.code !== SOLO_CODE ? 'Close the room' : 'Leave the table'}
            </GameButton>
          </div>
        </>
      ) : (
        <Lobby view={view} session={session} host={state.host} onLeave={room.leave} />
      )}
    </div>
  );
}
