// SPDX-License-Identifier: Apache-2.0
// The page's half of `nish/host/datagram` (std/host/datagram.wasm32.ts): one
// WebTransport session's datagrams pumped for a wasm module through five
// pieces of its storage. `nish/page/game` and `nish/page/gfx` attach it to any
// module whose layout has `DATAGRAM_CTRL`; it is not an export of its own.
//
// Everything read from the module's memory is untrusted: a request the page
// does not know is ignored, the URL's length is bounded by its storage before
// a byte is decoded, a certificate flag that is neither 0 nor 1 refuses the
// session rather than opening one without the pin, and the rings are read
// through `byteRingOver`, which reads nothing out of bounds whatever the
// counts say. Everything a server sends is bounded: the page holds the newest
// `HELD` datagrams between two steps and no more, and one `DATAGRAM_IN` could
// never hold is dropped. Everything sent is bounded too: a step fills
// `DATAGRAM_OUT` at most, the browser holds `IN_BROWSER` of them, and what has
// waited past `STALE_MS` for the browser goes when a step sends more.
//
// It needs no document, only `WebTransport`, `performance`, timers and
// `location`, so it runs in a worker as it does in a page.
import { byteRingOver } from "./page.mjs";

// The control words (`DATAGRAM_CTRL`), as std/host/datagram.wasm32.ts names them.
const WORD_REQUEST = 0;
const WORD_STATE = 1;
const WORD_CLOSE_CODE = 2;
const WORD_MAX_SIZE = 3;
const WORD_URL_LENGTH = 4;
const WORD_CLOSE_REASON = 5;
const WORD_DROPPED_OUT = 6;
const WORD_DROPPED_IN = 7;
const WORDS = 8;

const REQUEST_CONNECT = 1;
const REQUEST_CLOSE = 2;

const CONNECTING = 1;
const OPEN = 2;
const CLOSED = 3;

// Why a session ended (`DATAGRAM_ENDED` to `DATAGRAM_LOST`).
const ENDED = 1;
const UNAVAILABLE = 2;
const REFUSED = 3;
const TIMED_OUT = 4;
const LOST = 5;

const I32_MAX = 2147483647;
const HASH_BYTES = 32;
// The most datagrams that arrived held between two steps.
const HELD = 64;
// The most datagrams the browser takes before one has to wait on the page. A
// write past this mark settles once in a task of the page, however long the
// task, so at a browser's own mark (1 in Chromium and Safari, 5 in Firefox) a
// slow frame can lose what it sends past it. What the browser holds it drops by
// its own age limit, which stays at the browser's default: that follows the
// round trip, where one set here would not.
const IN_BROWSER = 64;
// How long a datagram waits for the browser before a newer one takes its place,
// counted from the end of the task that sent it.
const STALE_MS = 50;
const DEFAULT_TIMEOUT_MS = 8000;

const field = (layout, name) => {
  const entry = layout[name];
  if (entry === undefined || entry === null) {
    throw new Error(`nish: the module has DATAGRAM_CTRL but not ${name}: build it with nish/host/datagram`);
  }
  return entry;
};

/** `field`, for storage read as bytes: a Uint8Array's entry of at least `least` of them. */
const bytesField = (layout, name, least) => {
  const entry = field(layout, name);
  if (!Number.isInteger(entry.at) || entry.at < 0 || !Number.isInteger(entry.length) || entry.length < least) {
    throw new RangeError(`nish: ${name} is a Uint8Array's layout entry of at least ${least} bytes`);
  }
  return entry;
};

/**
 * The URL a session is opened at, or null when `text` is not one the page
 * connects to. A whole URL must be `https:`; anything that is not a whole URL
 * is read against the page's own, `http:` becoming `https:`.
 */
const resolve = (text) => {
  let url;
  try {
    url = new URL(text);
  } catch {
    try {
      url = new URL(text, globalThis.location?.href);
    } catch {
      return null;
    }
    if (url.protocol === "http:") {
      url.protocol = "https:";
    }
  }
  return url.protocol === "https:" ? url.href : null;
};

/** A number from the browser or the server as a word: whole, and from 0 to the largest `i32`. */
const word = (value) => (value > 0 ? Math.floor(Math.min(value, I32_MAX)) : 0);

/**
 * Pumps one WebTransport session's datagrams for `module`, whose layout has
 * the `nish/host/datagram` storage. The caller runs `beforeStep()` before the
 * module's step and `afterStep()` after it, and `close()` when the module
 * stops for good.
 */
export const attachDatagram = (module, options = {}) => {
  const memory = module.memory;
  const layout = module.layout;
  const ctrlField = field(layout, "DATAGRAM_CTRL");
  if (!(ctrlField.at >= 0) || ctrlField.at % 4 !== 0 || !(ctrlField.length >= WORDS)) {
    throw new RangeError("nish: DATAGRAM_CTRL is an Int32Array's layout entry of at least eight words");
  }
  const urlField = bytesField(layout, "DATAGRAM_URL", 0);
  const certField = bytesField(layout, "DATAGRAM_CERT", 1 + HASH_BYTES);
  const out = byteRingOver(memory, field(layout, "DATAGRAM_OUT"));
  const inbound = byteRingOver(memory, field(layout, "DATAGRAM_IN"));
  const pageHash = options.certHash;
  if (pageHash !== undefined && !(pageHash instanceof Uint8Array && pageHash.length === HASH_BYTES)) {
    throw new RangeError("nish: datagram.certHash is a Uint8Array of 32 bytes, a SHA-256");
  }
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  // A longer delay than an `i32` holds is one `setTimeout` reads as none.
  if (typeof timeoutMs !== "number" || !(timeoutMs >= 0 && timeoutMs <= I32_MAX)) {
    throw new RangeError("nish: datagram.timeoutMs is a number of milliseconds, 0 to 2147483647");
  }

  let view = null;
  const words = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Int32Array(memory.buffer, ctrlField.at, WORDS);
    }
    return view;
  };

  // The page's own account of the session. The words in the module's memory
  // are written from these and never read back, so a module that writes over
  // them changes nothing the page does.
  //
  // `live` is `{ transport, timer, writer, writing, waiting }`, or null
  // without a session; everything a promise reports is dropped unless it is
  // about the session that is `live`. `waiting` holds the datagrams the browser
  // has not been handed, oldest first, as `{ datagram, batch }`, and a
  // batch's `since` is when its wait began.
  let live = null;
  let state = 0;
  let droppedOut = 0;
  let droppedIn = 0;
  // The datagrams that arrived since the last step, oldest first.
  let held = [];

  const setState = (next) => {
    state = next;
    words()[WORD_STATE] = next;
  };

  /** Writes the words that move by themselves: the size limit and the two counts. */
  const report = () => {
    const w = words();
    w[WORD_MAX_SIZE] = maxSize();
    w[WORD_DROPPED_OUT] = word(droppedOut);
    w[WORD_DROPPED_IN] = word(droppedIn);
  };

  /** The longest datagram the module may send now, 0 without an open session. */
  const maxSize = () =>
    state === OPEN && live !== null
      ? word(Math.min(live.transport.datagrams.maxDatagramSize, out.capacity - 4))
      : 0;

  /**
   * Forgets the session, then closes it, so nothing the browser reports of that
   * close is heard. What waited to be sent never will be, and counts.
   */
  const drop = (closeCode) => {
    const session = live;
    live = null;
    if (session === null) {
      return;
    }
    droppedOut += session.waiting.length;
    clearTimeout(session.timer);
    try {
      session.transport.close({ closeCode });
    } catch {
      // A session that cannot be closed is one already gone.
    }
  };

  /** Ends the session for `reason`, or says why there is none. */
  const end = (reason, code = 0) => {
    drop(code);
    const w = words();
    w[WORD_CLOSE_CODE] = code;
    w[WORD_CLOSE_REASON] = reason;
    setState(CLOSED);
    report();
  };

  const hold = (datagram) => {
    if (!(datagram instanceof Uint8Array) || datagram.length > inbound.capacity - 4) {
      droppedIn++;
      return;
    }
    if (held.length === HELD) {
      held.shift();
      droppedIn++;
    }
    held.push(datagram);
  };

  const receive = async (session, reader) => {
    while (true) {
      const { value, done } = await reader.read();
      if (done || session !== live) {
        return;
      }
      hold(value);
    }
  };

  const opened = (session) => {
    const datagrams = session.transport.datagrams;
    try {
      // Renamed in the specification: a browser may know only one of the two.
      const limit = "outgoingMaxBufferedDatagrams";
      datagrams[limit in datagrams ? limit : "outgoingHighWaterMark"] = IN_BROWSER;
      // The specification's newer drafts replaced `writable` by a call.
      session.writer = (datagrams.writable ?? datagrams.createWritable()).getWriter();
      // The end of the stream is the end of the session, which `closed` reports.
      receive(session, datagrams.readable.getReader()).catch(() => {});
    } catch {
      end(REFUSED);
      return;
    }
    // A stream that fails is reported by `closed` too.
    session.writer.closed?.catch(() => {});
    clearTimeout(session.timer);
    setState(OPEN);
    report();
  };

  /** The hash to pin, null for none, or undefined when the module's is not one. */
  const certHash = () => {
    if (pageHash !== undefined) {
      return pageHash;
    }
    if (options.url !== undefined) {
      // The module's hash is for the module's server.
      return null;
    }
    const cert = new Uint8Array(memory.buffer, certField.at, 1 + HASH_BYTES);
    if (cert[0] === 0) {
      return null;
    }
    // A copy: the browser takes no view of a shared memory.
    return cert[0] === 1 ? cert.slice(1) : undefined;
  };

  /** The URL to open, or null when there is none the page connects to. */
  const target = () => {
    if (options.url !== undefined) {
      return resolve(String(options.url));
    }
    const length = words()[WORD_URL_LENGTH];
    if (length < 0 || length > urlField.length) {
      return null;
    }
    // A copy, because a decoder takes no view of a shared memory.
    return resolve(new TextDecoder().decode(new Uint8Array(memory.buffer, urlField.at, length).slice()));
  };

  const connect = () => {
    // The module asks only from idle or closed, so a session still here is
    // one a forged request left: it ends unheard.
    drop(0);
    held = [];
    droppedOut = 0;
    droppedIn = 0;
    const w = words();
    w[WORD_CLOSE_CODE] = 0;
    w[WORD_CLOSE_REASON] = 0;
    const url = target();
    const hash = certHash();
    if (url === null || hash === undefined) {
      end(REFUSED);
      return;
    }
    const Transport = options.WebTransport ?? globalThis.WebTransport;
    if (typeof Transport !== "function") {
      end(UNAVAILABLE);
      return;
    }
    const asked = { requireUnreliable: true };
    if (hash !== null) {
      asked.serverCertificateHashes = [{ algorithm: "sha-256", value: hash }];
    }
    let transport;
    try {
      transport = new Transport(url, asked);
    } catch {
      end(REFUSED);
      return;
    }
    const session = { transport, timer: undefined, writer: null, writing: false, waiting: [] };
    live = session;
    session.timer = setTimeout(() => {
      if (session === live) {
        end(TIMED_OUT);
      }
    }, timeoutMs);
    transport.ready.then(
      () => {
        if (session === live) {
          opened(session);
        }
      },
      () => {
        if (session === live) {
          end(REFUSED);
        }
      },
    );
    // A session that ends before it opened was refused, however it says so.
    transport.closed.then(
      (info) => {
        if (session === live) {
          if (state === OPEN) {
            end(ENDED, word(info?.closeCode));
          } else {
            end(REFUSED);
          }
        }
      },
      () => {
        if (session === live) {
          end(state === OPEN ? LOST : REFUSED);
        }
      },
    );
    setState(CONNECTING);
    report();
  };

  /**
   * Hands the browser the oldest datagram that waits, and the next when that
   * write settles: at once while the browser holds fewer than `IN_BROWSER`,
   * so a step's datagrams leave in the step's own task. One at a time, because
   * past that mark a datagram the browser's stream holds can no longer make way
   * for a newer one. A write that fails is a datagram lost.
   */
  const send = (session) => {
    while (session === live && !session.writing && session.waiting.length > 0) {
      const { datagram } = session.waiting.shift();
      if (datagram.length > maxSize()) {
        droppedOut++;
        continue;
      }
      const settled = () => {
        session.writing = false;
        send(session);
      };
      session.writing = true;
      session.writer.write(datagram).then(settled, () => {
        if (session === live) {
          droppedOut++;
        }
        settled();
      });
    }
  };

  return {
    /** Acts on the module's request, then moves the datagrams that arrived into `DATAGRAM_IN`. */
    beforeStep() {
      const w = words();
      const request = w[WORD_REQUEST];
      w[WORD_REQUEST] = 0;
      if (request === REQUEST_CONNECT) {
        connect();
      } else if (request === REQUEST_CLOSE && live !== null) {
        end(ENDED, word(w[WORD_CLOSE_CODE]));
      }
      let moved = 0;
      while (moved < held.length && inbound.push(held[moved])) {
        moved++;
      }
      if (moved > 0) {
        held.splice(0, moved);
      }
      report();
    },
    /**
     * Sends what the module put on `DATAGRAM_OUT`. When the browser is behind,
     * what has waited longer than `STALE_MS` makes way for it.
     */
    afterStep() {
      const session = state === OPEN ? live : null;
      // No write settles while the page's own code runs, so steps that share a
      // task, however slow, are no wait: the clock starts when the task ends.
      const batch = { since: Infinity };
      let fresh = false;
      for (let n = out.peekLength(); n !== -1; n = out.peekLength()) {
        // A copy of its own for each, because the browser reads it later and
        // the module writes over the ring in its next step. When what waits
        // is not a record, `shift` empties the ring.
        const datagram = new Uint8Array(Math.max(n, 0));
        if (out.shift(datagram) < 0 || session === null) {
          droppedOut++;
        } else {
          session.waiting.push({ datagram, batch });
          fresh = true;
        }
      }
      if (fresh) {
        queueMicrotask(() => {
          batch.since = performance.now();
        });
        const now = performance.now();
        while (now - session.waiting[0].batch.since > STALE_MS) {
          session.waiting.shift();
          droppedOut++;
        }
        send(session);
      }
      report();
    },
    /** Closes the session and drops what waits. The module's memory is left as it is. */
    close() {
      drop(0);
      held = [];
    },
  };
};
