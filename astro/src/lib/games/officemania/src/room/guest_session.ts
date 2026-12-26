import type { Intent } from "../engine/types.ts";
import { FAILURE_WORDS, HOST_AWAY_WORDS, NOT_SENT_WORDS, retryWait, retryWords, type Link, type LinkFailure } from "./link.ts";
import { parseHostMessage } from "./protocol.ts";

export type GuestStatus =
  | { s: "connecting" }
  | { s: "joined" }
  | { s: "waiting"; why: string }
  /** Nothing more will be tried. `why` is a sentence the player can act on. */
  | { s: "ended"; why: string };

export interface GuestOptions {
  /** This phone's claim on its seat. The page keeps it across reloads. */
  seat: string;
  /** Opens a line to the room. Rejects with a LinkFailure. */
  join: () => Promise<Link>;
  /** Waits. The page passes a timer; tests pass one that returns at once. */
  wait: (ms: number) => Promise<void>;
  on_view: (view: unknown) => void;
  on_status: (status: GuestStatus) => void;
  on_refused: (n: number, why: string) => void;
}

export interface GuestSession {
  /** Sends what the player wants to do. Returns the number a refusal would carry. */
  send(intent: Intent): number;
  close(): void;
}

function isFailure(x: unknown): x is LinkFailure {
  return typeof x === "string" && x in FAILURE_WORDS;
}

/**
 * A phone's side of a room. It says who it is, sends intents and shows the view it is sent. It decides
 * nothing. When the line drops it tries again a few times, then says why it stopped.
 */
export function openGuest(o: GuestOptions): GuestSession {
  let link: Link | null = null;
  let closed = false;
  /** True while the room server says the office screen is not there. */
  let away = false;
  /** True once this phone has been sent a view: the office was there, so its code is right. */
  let was_in = false;
  let n = 0;

  async function connect(): Promise<void> {
    for (let attempt = 0; !closed; attempt++) {
      o.on_status({ s: "connecting" });
      try {
        const l = await o.join();
        if (closed) return l.close();
        link = l;
        listen(l);
        l.send({ t: "hello", seat: o.seat });
        o.on_status({ s: "joined" });
        return;
      } catch (e) {
        const why = isFailure(e) ? e : "network";
        // Only a line that could not be reached is worth another try. The rest are answers. One more is not
        // an answer: a phone that was in the office and is told no office has its code. After the room server
        // comes back, a phone can return before the office screen has opened the office again.
        const again = why === "network" || (why === "missing" && was_in);
        const seconds = retryWait(attempt);
        if (!again || seconds === undefined) return o.on_status({ s: "ended", why: FAILURE_WORDS[why] });
        o.on_status({ s: "waiting", why: retryWords(seconds) });
        await o.wait(seconds * 1000);
      }
    }
  }

  function listen(l: Link): void {
    let told = false;
    l.onData((data) => {
      if (typeof data === "object" && data !== null && "t" in data && data.t === "host") {
        // The room server says the office screen left or came back. On its return, say hello again.
        away = !("here" in data && data.here === true);
        if (away) o.on_status({ s: "waiting", why: HOST_AWAY_WORDS });
        else l.send({ t: "hello", seat: o.seat });
        return;
      }
      const m = parseHostMessage(data);
      if (m === null) return;
      if (m.t === "view") {
        away = false;
        was_in = true;
        o.on_status({ s: "joined" });
        o.on_view(m.view);
      } else if (m.t === "refused") o.on_refused(m.n, m.why);
      else {
        told = true;
        closed = true;
        o.on_status({ s: "ended", why: m.why });
      }
    });
    l.onClose(() => {
      if (link === l) link = null;
      if (!closed && !told) void connect();
    });
  }

  void connect();
  return {
    send(intent) {
      n += 1;
      // The room server drops what is sent to an office that is not there, so the player is told here.
      if (link === null || away) o.on_refused(n, NOT_SENT_WORDS);
      else link.send({ t: "intent", n, intent });
      return n;
    },
    close() {
      closed = true;
      link?.close();
    },
  };
}
