import { useEffect, useRef, useState } from "react";
import { seeded } from "../../src/engine/rng.ts";
import type { Intent } from "../../src/engine/types.ts";
import type { OfficeView, SeatView } from "../../src/engine/views.ts";
import { openGuest, type GuestSession, type GuestStatus } from "../../src/room/guest_session.ts";
import { openHost, type HostSession } from "../../src/room/host_session.ts";
import { FAILURE_WORDS, retryWait, type HostLink, type Link, type LinkFailure } from "../../src/room/link.ts";
import { CONFIG } from "../../src/engine/config.ts";
import { wait } from "./lines.ts";
import * as W from "./words/start.ts";

const isFailure = (x: unknown): x is LinkFailure => typeof x === "string" && x in FAILURE_WORDS;

/** Holds the office in this page for as long as the page shows it. */
export function useHost(code: string, open: () => HostLink | Promise<HostLink>, ready?: (host: HostSession) => void) {
  const [view, setView] = useState<OfficeView | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Set while the office screen has lost its line and is about to try again: the seconds it waits first. */
  const [lost, setLost] = useState<number | null>(null);
  /** Each new try opens the office afresh from what it saved, as a reload would. */
  const [attempt, setAttempt] = useState(0);
  const fails = useRef(0);
  const host = useRef<HostSession | null>(null);
  useEffect(() => {
    let gone = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    let again: ReturnType<typeof setTimeout> | undefined;
    /** The line was lost or could not be made: wait, then open the office again. False when the tries are used up. */
    const retry = (): boolean => {
      const seconds = retryWait(fails.current);
      if (gone || seconds === undefined) return false;
      fails.current += 1;
      setLost(seconds);
      again = setTimeout(() => setAttempt((n) => n + 1), seconds * 1000);
      return true;
    };
    Promise.resolve()
      // A page that has already gone opens nothing, so it cannot hold the code against the page that follows it.
      .then(() => (gone ? null : open()))
      .then((link) => {
        if (link === null) return;
        if (gone) return link.close();
        fails.current = 0;
        setLost(null);
        link.onClose((why) => {
          // Only a network that went is tried again. Another screen that took the office keeps it, and
          // this one stops: two screens running one office would each save over the other.
          if (why === "network" && retry()) return;
          clearInterval(timer);
          host.current?.close();
          host.current = null;
          setLost(null);
          setError(FAILURE_WORDS[why]);
        });
        const session = openHost({
          code,
          link,
          rng: seeded(Date.now()),
          now: () => Date.now(),
          store: { get: (k) => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v) },
          on_view: setView,
        });
        host.current = session;
        ready?.(session);
        timer = setInterval(() => session.tick(), CONFIG.room.tick_ms);
      })
      .catch((e: unknown) => {
        // Only a server that could not be reached is worth another try. The rest are answers.
        if (e === "network" && retry()) return;
        setError(isFailure(e) ? FAILURE_WORDS[e] : W.SAY.not_opened);
      });
    return () => {
      gone = true;
      clearInterval(timer);
      clearTimeout(again);
      host.current?.close();
      host.current = null;
    };
    // The office is opened once for a code. `open` and `ready` are read when it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, attempt]);
  return { view, error, lost, host };
}

export interface Phone {
  view: SeatView | null;
  status: GuestStatus;
  /** The last thing the office refused, in its words. */
  refusal: string | null;
  send: (intent: Intent) => void;
}

/** Holds one seat's line to the office. `enabled` lets a page wait until there is an office to join. */
export function usePhone(seat: string, join: () => Promise<Link>, enabled: boolean): Phone {
  const [view, setView] = useState<SeatView | null>(null);
  const [status, setStatus] = useState<GuestStatus>({ s: "connecting" });
  const [refusal, setRefusal] = useState<string | null>(null);
  const session = useRef<GuestSession | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const s = openGuest({
      seat,
      join,
      wait,
      // The office sends this seat's view and nothing else. It is trusted as far as the office is.
      on_view: (v) => setView(v as SeatView),
      on_status: setStatus,
      on_refused: (_n, why) => setRefusal(why),
    });
    session.current = s;
    return () => {
      s.close();
      session.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seat, enabled]);
  return {
    view,
    status,
    refusal,
    send: (intent) => {
      setRefusal(null);
      session.current?.send(intent);
    },
  };
}
