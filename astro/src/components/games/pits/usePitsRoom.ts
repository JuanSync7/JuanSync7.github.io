import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { createRoom, enterRoom, soloRoom, wasHosting } from '../../../lib/games/pits/connect';
import { cleanCode, cleanName, CODE_LENGTH, SOLO_CODE } from '../../../lib/games/pits/protocol';
import { forgetRoom, lastRoom, rememberRoom, resume, type LastRoom } from '../../../lib/games/pits/last-room';
import { FAILURES, type Session, type SessionState } from '../../../lib/games/pits/session';
import { playerId, saveName, savedName, savedSeat, saveSeat } from '../../../lib/games/pits/storage';

const IDLE: SessionState = { status: 'closed', host: false, view: null, notice: null };
const noop = () => undefined;

function codeInAddress(): string {
  return cleanCode(new URLSearchParams(window.location.search).get('room') ?? '');
}

function setAddress(code: string | null): void {
  const url = new URL(window.location.href);
  if (code) url.searchParams.set('room', code);
  else url.searchParams.delete('room');
  window.history.replaceState(window.history.state, '', url);
}

export interface PitsRoom {
  session: Session | null;
  state: SessionState;
  /** Opening or finding a room. */
  busy: boolean;
  /** Why the last room closed or could not be reached. */
  notice: string | null;
  /** The code in the page's address, for someone who followed a shared link. */
  invited: string;
  name: string;
  create(name: string): void;
  /** Sit down alone at a table of bots. */
  solo(name: string): void;
  join(code: string, name: string): void;
  /** The room this browser was last in, if it may still be open. */
  last: LastRoom | null;
  /** Sit back down in it, in the same seat. */
  rejoin(): void;
  forget(): void;
  leave(): void;
}

/** One tab's place in a room: opening one, joining one, and coming back to it after a reload. */
export function usePitsRoom(): PitsRoom {
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [invited] = useState(codeInAddress);
  const [name] = useState(savedName);
  const [last, setLast] = useState(lastRoom);

  const subscribe = useCallback((fn: () => void) => (session ? session.subscribe(fn) : noop), [session]);
  const state = useSyncExternalStore(subscribe, () => (session ? session.get() : IDLE));

  const open = useCallback((make: () => Promise<Session>) => {
    setBusy(true);
    setNotice(null);
    make()
      .then(setSession)
      .catch((err: unknown) => setNotice(err instanceof Error ? err.message : 'Could not open the room.'))
      .finally(() => setBusy(false));
  }, []);

  const create = useCallback(
    (raw: string) => {
      const who = cleanName(raw);
      saveName(who);
      open(() => createRoom(who));
    },
    [open],
  );

  const solo = useCallback(
    (raw: string) => {
      const who = cleanName(raw);
      saveName(who);
      open(() => Promise.resolve(soloRoom(who)));
    },
    [open],
  );

  const join = useCallback(
    (raw: string, rawName: string) => {
      const code = cleanCode(raw);
      if (code.length !== CODE_LENGTH) return setNotice(`A room code has ${CODE_LENGTH} characters.`);
      const who = cleanName(rawName);
      saveName(who);
      open(() => enterRoom(code, who));
    },
    [open],
  );

  // A reload: a host takes the room back, a guest takes the seat back.
  useEffect(() => {
    const back = invited || (wasHosting(SOLO_CODE) ? SOLO_CODE : '');
    if (back && (wasHosting(back) || savedSeat() === back)) open(() => enterRoom(back, cleanName(savedName())));
  }, [invited, open]);

  // The address carries the room, so it can be shared and survives a reload.
  const code = state.view?.code ?? null;
  useEffect(() => {
    if (!code || code === SOLO_CODE) return;
    setAddress(code);
    if (!state.host) saveSeat(code);
    rememberRoom({ code, pid: playerId(), name: cleanName(savedName()), host: state.host, at: Date.now() });
  }, [code, state.host]);

  // A room that closed under us: say why, and go back to the door.
  useEffect(() => {
    if (!session || state.status !== 'closed') return;
    setNotice(state.notice);
    // A room that is gone is not offered again; one that only dropped still is.
    if (state.notice === FAILURES.missing) forgetRoom();
    setLast(lastRoom());
    setSession(null);
    saveSeat(null);
    setAddress(null);
  }, [session, state.status, state.notice]);

  useEffect(() => () => session?.dispose(), [session]);

  const forget = useCallback(() => {
    forgetRoom();
    setLast(null);
  }, []);

  const leave = useCallback(() => {
    forgetRoom();
    session?.leave();
  }, [session]);

  const rejoin = useCallback(() => {
    if (!last) return;
    resume(last);
    open(() => enterRoom(last.code, last.name));
  }, [last, open]);

  return { session, state, busy, notice, invited, name, create, solo, join, leave, last, rejoin, forget };
}
