// Both halves of `nish/host/datagram` against each other:
// tests/link/std_host_datagram_wasm32/page-game.ts built for wasm32 (its
// `game.wasm` and loader are in the directory named on the command line), and
// runtime/page-datagram.mjs's `attachDatagram` pumping a stand-in
// `WebTransport` for it. The first part plays the page by hand on the module's
// storage, so every answer of the Nish half is pinned without the page half;
// the rest drive the real pump. Prints `ok <name>` or
// `not ok <name>\t<detail>` per check and `checks: <n>` at the end;
// tests/run.js's `host-datagram` section pins the count.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { byteRingOver } from "../../../runtime/page.mjs";
import { attachDatagram } from "../../../runtime/page-datagram.mjs";

const dir = process.argv[2];
const loader = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const wasm = readFileSync(path.join(dir, "game.wasm"));

let count = 0;
const check = (name, ok, detail = "") => {
  count++;
  console.log(ok ? `ok ${name}` : `not ok ${name}\t${detail}`);
};
const eq = (name, got, want) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  check(name, g === w, `got ${g}, want ${w}`);
};
/** The name of what `run` throws, with its message; "none" when it returns. */
const thrown = (run) => {
  try {
    run();
    return "none";
  } catch (error) {
    return `${error.constructor.name}: ${error.message}`;
  }
};
/** Lets every promise already settled run what waits on it. */
const settle = () => new Promise((resolve) => setImmediate(resolve));

const IDLE = 0;
const CONNECTING = 1;
const OPEN = 2;
const CLOSED = 3;
const EMPTY = -1;
const SHORT = -2;
const TOO_LONG = 1;
const BAD_HASH = 3;
const ENDED = 1;
const UNAVAILABLE = 2;
const REFUSED = 3;
const TIMED_OUT = 4;
const LOST = 5;
const SENT = 0;
const RECEIVED = 1;
// The control words.
const REQUEST = 0;
const STATE = 1;
const CLOSE_CODE = 2;
const MAX_SIZE = 3;
const URL_LENGTH = 4;
const CLOSE_REASON = 5;
const DROPPED_OUT = 6;
const DROPPED_IN = 7;

const HASH = Array.from({ length: 32 }, (_, i) => i + 1);
globalThis.location = { href: "http://page.test/dir/index.html" };

/**
 * A `WebTransport` stand-in class and every session made of it. `sent` holds
 * the very arrays the page wrote, so a view of the module's memory would show.
 *
 * A write settles as Chromium settles one: at once while the browser holds
 * fewer than its outgoing limit, which starts at 1, and otherwise in a
 * later task, `turn`, so at most once however long a task of the page runs.
 * With `stall` set the browser lets nothing go: a write past the mark settles
 * only when its entry in `waiting` does. `limit` names the attribute
 * that sets the limit: the specification's, the name it had before, or "" for a
 * browser that knows neither and keeps its 1.
 */
const transports = () => {
  const made = [];
  class Transport {
    static throws = false;
    static noStreams = false;
    static calledWritable = false;
    static limit = "outgoingMaxBufferedDatagrams";
    constructor(url, init) {
      if (Transport.throws) {
        throw new SyntaxError("refused");
      }
      this.url = url;
      this.init = init;
      this.closes = [];
      this.sent = [];
      this.stall = false;
      this.waiting = [];
      this.held = 0;
      this.ready = new Promise((resolve, reject) => {
        this.accept = resolve;
        this.refuse = reject;
      });
      this.closed = new Promise((resolve, reject) => {
        this.finish = resolve;
        this.fail = reject;
      });
      const writable = {
        getWriter: () => ({
          closed: new Promise((_, reject) => {
            this.failWriter = reject;
          }),
          write: (datagram) => {
            this.sent.push(datagram);
            this.held++;
            setImmediate(() => this.turn());
            return this.held < (this.datagrams[Transport.limit] ?? 1)
              ? Promise.resolve()
              : new Promise((resolve, reject) => this.waiting.push({ resolve, reject }));
          },
        }),
      };
      this.datagrams = {
        maxDatagramSize: 1200,
        ...(Transport.limit === "" ? {} : { [Transport.limit]: 1 }),
        readable: new ReadableStream({
          start: (controller) => {
            this.inbound = controller;
          },
        }),
      };
      if (Transport.calledWritable) {
        this.datagrams.createWritable = () => writable;
      } else if (!Transport.noStreams) {
        this.datagrams.writable = writable;
      }
      made.push(this);
    }
    close(info) {
      this.closes.push(info?.closeCode);
    }
    /** The browser's own task: what it holds goes, and the writes that waited settle. */
    turn() {
      if (!this.stall) {
        this.held = 0;
        this.waiting.splice(0).forEach((write) => write.resolve());
      }
    }
    /** What each datagram written holds, read now. */
    heard() {
      return this.sent.map((datagram) => Array.from(datagram));
    }
  }
  return { Transport, made };
};

/** Every pump made: one left connecting holds a timer of eight seconds, and Node waits for it. */
const pumps = [];

/** A fresh module, with a pump over it unless `options` is null. */
const world = (options = {}) => {
  const game = loader.loadSync(wasm);
  const { Transport, made } = transports();
  const { layout, memory } = game;
  const pump = options === null ? null : attachDatagram(game, { WebTransport: Transport, ...options });
  if (pump !== null) {
    pumps.push(pump);
  }
  return {
    game,
    layout,
    memory,
    pump,
    Transport,
    made,
    words: () => new Int32Array(memory.buffer, layout.DATAGRAM_CTRL.at, 16),
    bytes: (name) => new Uint8Array(memory.buffer, layout[name].at, layout[name].length),
    out: byteRingOver(memory, layout.DATAGRAM_OUT),
    inbound: byteRingOver(memory, layout.DATAGRAM_IN),
    /** The state, why it closed and with which code. */
    ending: () => [game.state(), game.closeReason(), game.closeCode()],
    /** The first byte of each datagram waiting in the module. */
    tags() {
      const got = [];
      while (game.take(0) >= 0) {
        got.push(new Uint8Array(memory.buffer, layout.SCRATCH.at, 1)[0]);
      }
      return got;
    },
    /** Sends one datagram holding `tag`: whether the module took it. */
    say(tag) {
      new Uint8Array(memory.buffer, layout.SCRATCH.at, 1)[0] = tag;
      return game.put(0, 1);
    },
    /** Dials `which` and runs the pump once: the session it made, or undefined. */
    dialled(which = 0, hashBytes = 0) {
      game.dial(which, hashBytes);
      pump.beforeStep();
      return made[made.length - 1];
    },
    /** `dialled`, with the handshake done. */
    async opened(which = 0, hashBytes = 0) {
      const session = this.dialled(which, hashBytes);
      session.accept();
      await settle();
      return session;
    },
  };
};

// ---- The Nish half alone: the page's part is played by hand ------------------

{
  const { game, layout, words, bytes, out, inbound } = world(null);
  const w = words();
  const scratch = bytes("SCRATCH");
  eq(
    "module: the layout is sixteen words, a URL of 1024 bytes, a flag and a hash, and rings of 16 KiB out and 64 KiB in",
    ["DATAGRAM_CTRL", "DATAGRAM_URL", "DATAGRAM_CERT", "DATAGRAM_OUT", "DATAGRAM_IN"].map((name) => layout[name].length),
    [16, 1024, 33, 8 + 16384, 8 + 65536],
  );
  eq(
    "module: a fresh one is idle with no reason, has nothing to receive, and refuses a send with nothing queued",
    [game.state(), game.closeReason(), game.take(0), game.put(0, 2), game.lastError(), out.peekLength()],
    [IDLE, 0, EMPTY, 0, 0, -1],
  );
  eq(
    "module: a URL of 1025 bytes is refused as too long and makes no request",
    [game.dial(2, 0), game.lastError(), w[REQUEST]],
    [0, TOO_LONG, 0],
  );
  eq(
    "module: a certificate hash of 1, 31 or 33 bytes is refused and makes no request",
    [1, 31, 33].map((n) => [game.dial(0, n), game.lastError(), w[REQUEST]]),
    Array(3).fill([0, BAD_HASH, 0]),
  );
  eq(
    "module: datagramConnect clears the error, writes the URL, its length and the hash, asks to connect, and reads as connecting with the page's word left alone",
    [game.dial(0, 32), game.lastError(), w[REQUEST], w[URL_LENGTH], Array.from(bytes("DATAGRAM_URL").subarray(0, 5)), Array.from(bytes("DATAGRAM_CERT")), game.state(), w[STATE]],
    [1, 0, 1, 5, [47, 103, 97, 109, 101], [1, ...HASH], CONNECTING, IDLE],
  );
  eq(
    "module: a second connect before the page has acted is refused, and the first one's URL and hash stay",
    [game.dial(1, 0), game.lastError(), w[REQUEST], w[URL_LENGTH], Array.from(bytes("DATAGRAM_CERT"))],
    [0, 0, 1, 5, [1, ...HASH]],
  );
  game.hangUp(3);
  eq(
    "module: a close before the page has acted takes the connect back, and the state reads as before it with the close code left",
    [w[REQUEST], w[CLOSE_CODE], game.state()],
    [0, 0, IDLE],
  );
  w[STATE] = CONNECTING;
  eq(
    "module: while connecting a second connect and a send are refused, with no request made and the URL left",
    [game.state(), game.dial(1, 0), w[REQUEST], w[URL_LENGTH], game.put(0, 2)],
    [CONNECTING, 0, 0, 5, 0],
  );
  w[STATE] = OPEN;
  w[MAX_SIZE] = 1000;
  scratch[0] = 104;
  scratch[1] = 105;
  const sent = new Uint8Array(8);
  eq(
    "module: when open a connect is refused and a send queues its bytes on DATAGRAM_OUT",
    [game.dial(1, 0), game.maxSize(), game.put(0, 2), out.shift(sent), sent[0], sent[1]],
    [0, 1000, 1, 2, 104, 105],
  );
  eq(
    "module: a send whose range leaves its source is refused with no lasting error and nothing queued",
    [game.put(65535, 2), game.put(-1, 2), game.put(0, -1), game.lastError(), out.peekLength()],
    [0, 0, 0, 0, -1],
  );
  eq(
    "module: a datagram of the size limit is taken and one byte more is refused as too long",
    [game.put(0, 1001), game.lastError(), game.put(0, 1000), game.lastError(), out.peekLength()],
    [0, TOO_LONG, 1, 0, 1000],
  );
  let fits = 1;
  while (game.put(0, 1000) === 1) {
    fits++;
  }
  eq(
    "module: a full ring refuses a send for a reason that passes and counts nothing",
    [fits, game.lastError(), game.dropped(SENT), game.dropped(RECEIVED)],
    [Math.floor(16384 / 1004), 0, 0, 0],
  );
  w[DROPPED_OUT] = 3;
  w[DROPPED_IN] = 4;
  eq("module: datagramDropped reads each way's count", [game.dropped(SENT), game.dropped(RECEIVED)], [3, 4]);
  inbound.push(Uint8Array.of(7, 8, 9));
  eq(
    "module: datagramReceive answers DATAGRAM_SHORT for a destination too short and leaves the datagram",
    [game.take(65534), inbound.peekLength()],
    [SHORT, 3],
  );
  eq(
    "module: datagramReceive copies a datagram to `at`, answers its length, then DATAGRAM_EMPTY",
    [game.take(4), Array.from(scratch.subarray(4, 7)), game.take(0)],
    [3, [7, 8, 9], EMPTY],
  );
  game.hangUp(7);
  eq("module: datagramClose writes the code and asks to close", [w[REQUEST], w[CLOSE_CODE]], [2, 7]);
  w[REQUEST] = 0;
  w[STATE] = CLOSED;
  w[CLOSE_CODE] = 9;
  w[CLOSE_REASON] = LOST;
  w[MAX_SIZE] = 0;
  inbound.push(Uint8Array.of(7, 8, 9));
  game.hangUp(8);
  eq(
    "module: once closed, datagramClose changes nothing, a send is refused, and a datagram can still be read",
    [w[REQUEST], game.closeCode(), game.closeReason(), game.put(0, 2), game.take(0)],
    [0, 9, LOST, 0, 3],
  );
  inbound.push(Uint8Array.of(7, 8, 9));
  eq(
    "module: a reconnect asks again with the new URL and no hash, reads as connecting, and empties both rings",
    [game.dial(1, 0), game.state(), w[REQUEST], w[URL_LENGTH], Array.from(bytes("DATAGRAM_CERT")).slice(0, 1), out.peekLength(), game.take(0)],
    [1, CONNECTING, 1, 27, [0], -1, EMPTY],
  );
  // A page out of protocol: four bytes wait, and they say a record of 100.
  const ring = bytes("DATAGRAM_IN");
  ring[4] = 4;
  ring[8] = 100;
  eq("module: a corrupt DATAGRAM_IN reads as empty and is emptied", [game.take(0), inbound.peekLength()], [EMPTY, -1]);
  w[REQUEST] = 0;
  // Building the long path allocates, and the memory may have grown: a fresh view.
  eq(
    "module: a path of exactly 1024 bytes is taken",
    [game.dial(5, 0), words()[URL_LENGTH], game.lastError()],
    [1, 1024, 0],
  );
}

// ---- The page half: connect, open, exchange, close ----------------------------

{
  const t = world();
  t.game.dial(0, 0);
  eq("page: nothing is made until the pump runs", [t.made.length, t.game.state()], [0, CONNECTING]);
  t.pump.beforeStep();
  const session = t.made[0];
  eq(
    "page: a connect request makes one unreliable session, its URL read against the page's own with http: made https:, and the state is CONNECTING",
    [t.made.length, session.url, session.init, t.game.state(), t.words()[REQUEST], t.game.maxSize()],
    [1, "https://page.test/game", { requireUnreliable: true }, CONNECTING, 0, 0],
  );
  session.accept();
  await settle();
  eq("page: a finished handshake makes the state OPEN and the size limit the browser's", [t.game.state(), t.game.maxSize()], [OPEN, 1200]);
  const scratch = t.bytes("SCRATCH");
  scratch.set([1, 2, 3, 4, 5]);
  t.game.put(0, 2);
  t.game.put(2, 3);
  t.game.put(0, 0);
  eq("page: nothing is sent before afterStep", session.sent.length, 0);
  t.pump.afterStep();
  t.bytes("DATAGRAM_OUT").fill(255, 8);
  await settle();
  eq(
    "page: afterStep sends each record of DATAGRAM_OUT as one datagram of its own copy, in order, an empty one included",
    [session.heard(), t.out.peekLength(), session.sent.every((d) => d.buffer !== t.memory.buffer && d.byteLength === d.buffer.byteLength)],
    [[[1, 2], [3, 4, 5], []], -1, true],
  );
  session.inbound.enqueue(Uint8Array.of(9, 8, 7));
  session.inbound.enqueue(new Uint8Array(0));
  await settle();
  eq("page: a datagram that arrives is not in the module before beforeStep", t.game.take(0), EMPTY);
  t.pump.beforeStep();
  eq(
    "page: beforeStep moves what arrived into DATAGRAM_IN in order, an empty one included",
    [t.game.take(0), Array.from(scratch.subarray(0, 3)), t.game.take(0), t.game.take(0)],
    [3, [9, 8, 7], 0, EMPTY],
  );
  session.datagrams.maxDatagramSize = 900;
  t.pump.beforeStep();
  const lower = t.game.maxSize();
  session.datagrams.maxDatagramSize = 2 ** 40;
  t.pump.beforeStep();
  eq("page: the size limit follows the browser's and never passes what the ring holds", [lower, t.game.maxSize()], [900, 16380]);
  session.inbound.enqueue(Uint8Array.of(6));
  await settle();
  session.finish({ closeCode: 4001, reason: "bye" });
  await settle();
  t.say(1);
  t.pump.beforeStep();
  t.pump.afterStep();
  eq(
    "page: the server's close makes the state CLOSED and ENDED with its code, the size limit 0, and a datagram from before it still readable",
    [t.ending(), t.game.maxSize(), t.tags(), session.sent.length],
    [[CLOSED, ENDED, 4001], 0, [6], 3],
  );
}

{
  const t = world();
  const session = await t.opened(1, 32);
  eq(
    "page: the module's hash is the one certificate the browser is told to take, as bytes of its own",
    [session.url, session.init.serverCertificateHashes.length, session.init.serverCertificateHashes[0].algorithm, Array.from(session.init.serverCertificateHashes[0].value), session.init.serverCertificateHashes[0].value.buffer !== t.memory.buffer],
    ["https://example.test:4433/a", 1, "sha-256", HASH, true],
  );
  t.game.hangUp(7);
  t.pump.beforeStep();
  eq(
    "page: datagramClose closes the session with its code and the state is CLOSED and ENDED at once",
    [session.closes, t.ending()],
    [[7], [CLOSED, ENDED, 7]],
  );
  session.finish({ closeCode: 99 });
  session.inbound.enqueue(Uint8Array.of(1));
  await settle();
  t.pump.beforeStep();
  eq("page: nothing a session reports after the module closed it is heard", [t.ending(), t.tags()], [[CLOSED, ENDED, 7], []]);
  const again = await t.opened(0, 0);
  eq(
    "page: a connect from CLOSED makes a second session with no hash, and zeroes the reason and the code",
    [t.made.length, again.init, t.ending()],
    [2, { requireUnreliable: true }, [OPEN, 0, 0]],
  );
  t.game.hangUp(-5);
  t.pump.beforeStep();
  eq("page: a negative close code is sent as 0", [again.closes, t.game.closeCode()], [[0], 0]);
}

{
  const t = world();
  const session = await t.opened();
  t.words()[REQUEST] = 1;
  t.pump.beforeStep();
  session.fail(new Error("late"));
  await settle();
  eq(
    "page: a connect forged while a session is open closes that one unheard and opens another",
    [session.closes, t.made.length, t.game.state()],
    [[0], 2, CONNECTING],
  );
  t.words()[REQUEST] = 77;
  t.pump.beforeStep();
  eq("page: a request the page does not know is ignored", [t.made.length, t.game.state(), t.words()[REQUEST]], [2, CONNECTING, 0]);
}

{
  const t = world();
  const session = await t.opened();
  // Growing the memory detaches every view of it.
  t.memory.grow(1);
  t.say(5);
  t.pump.afterStep();
  session.inbound.enqueue(Uint8Array.of(6));
  await settle();
  t.pump.beforeStep();
  t.game.hangUp(3);
  t.pump.beforeStep();
  eq(
    "page: a memory that grew is still read and written, its control words too",
    [session.heard(), t.tags(), session.closes, t.ending()],
    [[[5]], [6], [3], [CLOSED, ENDED, 3]],
  );
}

{
  const t = world();
  t.Transport.calledWritable = true;
  const session = await t.opened();
  t.say(5);
  t.pump.afterStep();
  eq("page: a browser whose datagrams have createWritable and no writable is sent through it", [t.game.state(), session.heard()], [OPEN, [[5]]]);
}

{
  // More than half of the ring, which so holds one of these at a time.
  const big = (tag) => new Uint8Array(40000).fill(tag);
  const t = world();
  const session = await t.opened();
  session.inbound.enqueue(big(1));
  session.inbound.enqueue(big(2));
  await settle();
  t.pump.beforeStep();
  t.game.hangUp(0);
  t.pump.beforeStep();
  await t.opened();
  t.pump.beforeStep();
  eq("page: a datagram still held from the last session never reaches the next one", [t.tags(), t.game.state()], [[], OPEN]);
}

{
  const t = world();
  const old = t.dialled();
  t.game.hangUp(0);
  t.pump.beforeStep();
  await t.opened();
  old.refuse(new Error("late"));
  await settle();
  eq("page: a handshake that fails after the module gave it up says nothing of the next session", t.ending(), [OPEN, 0, 0]);
}

{
  const timers = () => process.getActiveResourcesInfo().filter((name) => name === "Timeout").length;
  const t = world();
  const before = timers();
  t.dialled();
  const during = timers();
  t.game.hangUp(0);
  t.pump.beforeStep();
  eq("page: a session given up while connecting leaves no timer", [during - before, timers() - before], [1, 0]);
}

{
  const t = world();
  const session = await t.opened();
  session.close = () => {
    throw new Error("already gone");
  };
  t.game.hangUp(4);
  eq("page: a session that cannot be closed still ends", [thrown(() => t.pump.beforeStep()), t.ending()], ["none", [CLOSED, ENDED, 4]]);
}

{
  const t = world();
  t.words()[REQUEST] = 2;
  t.pump.beforeStep();
  eq("page: a close forged with no session changes nothing", [t.ending(), t.words()[REQUEST]], [[IDLE, 0, 0], 0]);
}

{
  const unhandled = [];
  const note = (error) => unhandled.push(error.message);
  process.on("unhandledRejection", note);
  const t = world();
  const session = await t.opened();
  session.inbound.error(new Error("the readable"));
  session.failWriter(new Error("the writer"));
  await settle();
  await settle();
  process.off("unhandledRejection", note);
  eq("page: a stream that fails is no unhandled rejection, and the session's own end is what counts", [unhandled, t.game.state()], [[], OPEN]);
}

// ---- Why there is no session --------------------------------------------------

{
  const t = world({ WebTransport: null });
  t.dialled();
  eq("page: a browser with no WebTransport ends CLOSED and UNAVAILABLE at the first step", t.ending(), [CLOSED, UNAVAILABLE, 0]);
}

{
  const t = world();
  t.Transport.throws = true;
  t.dialled();
  const constructed = t.ending();
  t.Transport.throws = false;
  t.dialled().refuse(new Error("handshake"));
  await settle();
  const refused = t.ending();
  t.dialled().fail(new Error("handshake"));
  await settle();
  const failed = t.ending();
  t.dialled().finish({ closeCode: 3 });
  await settle();
  const finished = t.ending();
  t.Transport.noStreams = true;
  await t.opened();
  eq(
    "page: a constructor that throws, a handshake refused, a session closed before it opened and one without datagram streams are all REFUSED",
    [constructed, refused, failed, finished, t.ending()],
    Array(5).fill([CLOSED, REFUSED, 0]),
  );
}

{
  const t = world();
  const session = await t.opened();
  session.fail(new Error("gone"));
  await settle();
  eq("page: a session that fails after it opened is LOST", t.ending(), [CLOSED, LOST, 0]);
  const codes = [];
  for (const closeCode of [4294967295, -1, 1.5, undefined]) {
    (await t.opened()).finish({ closeCode });
    await settle();
    codes.push(t.game.closeCode());
  }
  eq("page: a server's close code is written as a whole number an i32 holds", codes, [2147483647, 0, 1, 0]);
}

{
  // The page's own timers, fired by hand: what is under test is which are set and cleared.
  const real = { set: globalThis.setTimeout, clear: globalThis.clearTimeout };
  const timers = [];
  globalThis.setTimeout = (run, ms) => timers.push({ run, ms, live: true });
  globalThis.clearTimeout = (id) => {
    if (timers[id - 1] !== undefined) {
      timers[id - 1].live = false;
    }
  };
  const t = world();
  const session = t.dialled();
  timers[0].run();
  eq(
    "page: 8 seconds without a handshake close the session as TIMED_OUT",
    [timers[0].ms, session.closes, t.ending()],
    [8000, [0], [CLOSED, TIMED_OUT, 0]],
  );
  session.accept();
  await settle();
  eq("page: a handshake that finishes after the time ran out opens nothing", t.ending(), [CLOSED, TIMED_OUT, 0]);
  await t.opened();
  const cleared = !timers[1].live;
  t.game.hangUp(0);
  t.pump.beforeStep();
  t.dialled();
  timers[1].run();
  eq("page: a session that opened has no timer left, and an old one's changes nothing", [cleared, t.game.state()], [true, CONNECTING]);
  const u = world({ timeoutMs: 250 });
  u.dialled();
  eq("page: options.timeoutMs is the time a handshake is given", timers[timers.length - 1].ms, 250);
  globalThis.setTimeout = real.set;
  globalThis.clearTimeout = real.clear;
}

// ---- What the page refuses to open --------------------------------------------

{
  const seen = [];
  for (const [which, options] of [
    [3, {}],
    [4, {}],
    [0, { url: "https://other.test/b" }],
    [0, { url: "room" }],
    [0, { url: "http://other.test/b" }],
    [0, { url: "wss://other.test/b" }],
    [0, { url: "https://" }],
  ]) {
    const t = world(options);
    seen.push(t.dialled(which)?.url ?? t.ending());
  }
  const none = [CLOSED, REFUSED, 0];
  eq(
    "page: only https: is opened, from a whole URL or one read against the page's own; anything else is REFUSED",
    seen,
    [none, "https://page.test/dir/room?id=7", "https://other.test/b", "https://page.test/dir/room", none, none, none],
  );
}

{
  const hash = new Uint8Array(32).fill(9);
  const own = world({ certHash: hash }).dialled(1, 32).init.serverCertificateHashes[0].value;
  eq("page: options.certHash replaces the module's hash", Array.from(own), Array(32).fill(9));
  eq(
    "page: the module's hash is not used for a URL the page chose, and the page's own is",
    [
      world({ url: "https://other.test/b" }).dialled(1, 32).init,
      world({ url: "https://other.test/b", certHash: hash }).dialled(1, 32).init.serverCertificateHashes.length,
    ],
    [{ requireUnreliable: true }, 1],
  );
  const t = world();
  const outcomes = [];
  for (const flag of [2, 255]) {
    t.game.dial(1, 32);
    t.bytes("DATAGRAM_CERT")[0] = flag;
    t.pump.beforeStep();
    outcomes.push(t.ending());
  }
  for (const length of [1025, -1, 2147483647]) {
    t.game.dial(1, 0);
    t.words()[URL_LENGTH] = length;
    t.pump.beforeStep();
    outcomes.push(t.ending());
  }
  eq(
    "page: a certificate flag that is neither 0 nor 1, and a URL length outside its storage, are REFUSED and open nothing",
    [outcomes, t.made.length],
    [Array(5).fill([CLOSED, REFUSED, 0]), 0],
  );
}

// ---- Falling behind -------------------------------------------------------------

{
  const t = world();
  const session = await t.opened();
  for (let i = 0; i < 70; i++) {
    session.inbound.enqueue(Uint8Array.of(i));
  }
  await settle();
  t.pump.beforeStep();
  eq(
    "page: 70 datagrams between two steps keep the newest 64 and count the 6 oldest",
    [t.game.dropped(RECEIVED), t.tags(), t.game.dropped(SENT)],
    [6, Array.from({ length: 64 }, (_, i) => i + 6), 0],
  );
  // Four records of 16,380 bytes and their lengths fill the 64 KiB ring exactly.
  for (let i = 0; i < 6; i++) {
    session.inbound.enqueue(new Uint8Array(16380).fill(100 + i));
  }
  await settle();
  t.pump.beforeStep();
  const first = t.tags();
  t.pump.beforeStep();
  eq(
    "page: what a full ring has no room for waits its turn, in order and uncounted",
    [first, t.tags(), t.game.dropped(RECEIVED)],
    [[100, 101, 102, 103], [104, 105], 6],
  );
  session.inbound.enqueue(new Uint8Array(65533));
  session.inbound.enqueue("text");
  session.inbound.enqueue(new Uint8Array(65532).fill(3));
  await settle();
  t.pump.beforeStep();
  eq(
    "page: a datagram the ring could never hold, and a value that is no bytes, are dropped and counted; the longest that fits is not",
    [t.tags(), t.game.dropped(RECEIVED)],
    [[3], 8],
  );
  session.inbound.enqueue(Uint8Array.of(1));
  await settle();
  t.game.hangUp(0);
  t.pump.beforeStep();
  const kept = t.game.dropped(RECEIVED);
  const next = await t.opened();
  eq("page: the counts outlive the session and a connect starts them again", [kept, t.game.dropped(RECEIVED), next.closes], [8, 0, []]);
}

{
  const t = world();
  const session = await t.opened();
  const burst = Array.from({ length: 100 }, (_, i) => i);
  burst.forEach((tag) => t.say(tag));
  t.pump.afterStep();
  await settle();
  await settle();
  eq(
    "page: 100 sends in one step all go, in order, to a browser that takes them",
    [session.heard().map((d) => d[0]), t.game.dropped(SENT)],
    [burst, 0],
  );
}

{
  // The page's clock, moved by hand: what is under test is which datagrams wait.
  const real = performance.now;
  let clock = 1000;
  performance.now = () => clock;
  // Each step is a task of its own, as a frame is.
  const step = async (t, tag) => {
    t.say(tag);
    t.pump.afterStep();
    await settle();
    clock += 10;
  };
  const t = world();
  const session = await t.opened();
  session.stall = true;
  for (let i = 0; i < 100; i++) {
    await step(t, i);
  }
  const stalled = [session.sent.length, t.game.dropped(SENT)];
  session.stall = false;
  session.turn();
  await settle();
  eq(
    "page: a browser that stalled for 100 steps took 64, then gets the newest, and the rest are counted",
    [stalled, session.heard().map((d) => d[0]), t.game.dropped(SENT)],
    [[64, 30], [...Array.from({ length: 64 }, (_, i) => i), 94, 95, 96, 97, 98, 99], 30],
  );

  // A frame whose work takes 30 ms is one task, so the browser gets one turn in it.
  const slowFrames = async (limit, each, first) => {
    const s = world();
    s.Transport.limit = limit;
    const heard = await s.opened();
    const said = Array.from({ length: first + 60 * each }, (_, i) => i);
    said.slice(0, first).forEach((tag) => s.say(tag));
    const late = [];
    for (let i = first; i < said.length; i += each) {
      said.slice(i, i + each).forEach((tag) => s.say(tag));
      s.pump.afterStep();
      clock += 30;
      await settle();
      late.push(i + each - heard.sent.length);
      s.pump.beforeStep();
    }
    return [heard.heard().map((d) => d[0]), s.game.dropped(SENT), Math.max(...late), said];
  };
  for (const limit of ["outgoingMaxBufferedDatagrams", "outgoingHighWaterMark"]) {
    for (const [each, first] of [
      [2, 0],
      [4, 0],
      [1, 13],
    ]) {
      const [heard, dropped, late, said] = await slowFrames(limit, each, first);
      eq(
        `page: with ${limit}, 60 frames of 30 ms lose nothing${first > 0 ? ` of a burst of ${first} and then` : ""} at ${each} a frame, each sent in its own frame`,
        [heard, dropped, late],
        [said, 0, 0],
      );
    }
  }

  const old = world();
  old.Transport.limit = "";
  const narrow = await old.opened();
  narrow.stall = true;
  for (let i = 0; i < 100; i++) {
    await step(old, i);
  }
  const held = [narrow.sent.length, old.game.dropped(SENT)];
  narrow.stall = false;
  narrow.turn();
  for (let i = 0; i < 7; i++) {
    await settle();
  }
  eq(
    "page: a browser that knows neither name and keeps a limit of 1 still gets the newest after a stall, and the rest are counted",
    [held, narrow.heard().map((d) => d[0]), old.game.dropped(SENT)],
    [[1, 93], [0, 94, 95, 96, 97, 98, 99], 93],
  );

  const u = world();
  u.Transport.limit = "";
  const slow = await u.opened();
  slow.stall = true;
  [1, 2, 3].forEach((tag) => u.say(tag));
  u.pump.afterStep();
  await settle();
  clock += 1000;
  u.pump.afterStep();
  slow.waiting[0].reject(new Error("lost"));
  await settle();
  // A step writes the count where the module reads it.
  u.pump.beforeStep();
  eq(
    "page: without a newer datagram none is too old, and a write that fails counts and makes room like one taken",
    [slow.heard(), u.game.dropped(SENT)],
    [[[1], [2]], 1],
  );
  // 4 is a second newer than 3, which still waits.
  u.say(4);
  u.game.put(0, 1200);
  u.pump.afterStep();
  slow.datagrams.maxDatagramSize = 1000;
  slow.waiting[1].resolve();
  await settle();
  slow.waiting[2].resolve();
  await settle();
  u.pump.beforeStep();
  eq(
    "page: the size limit is read again when a datagram that waited is handed over",
    [slow.heard(), u.game.dropped(SENT)],
    [[[1], [2], [4]], 3],
  );

  const v = world();
  const eager = await v.opened();
  [1, 2, 3].forEach((tag) => v.say(tag));
  v.pump.afterStep();
  clock += 1000;
  v.say(4);
  v.pump.afterStep();
  await settle();
  eq(
    "page: a slow step in the same task is no wait: a browser that takes them gets both steps' datagrams",
    [eager.heard().map((d) => d[0]), v.game.dropped(SENT)],
    [[1, 2, 3, 4], 0],
  );
  performance.now = real;
}

{
  const t = world();
  t.Transport.limit = "";
  const session = await t.opened();
  session.stall = true;
  [1, 2, 3].forEach((tag) => t.say(tag));
  t.game.hangUp(7);
  t.pump.afterStep();
  t.pump.beforeStep();
  session.waiting[0].resolve();
  await settle();
  t.pump.afterStep();
  eq(
    "page: what still waits when the session ends is never sent, and counts",
    [session.heard(), session.closes, t.game.dropped(SENT)],
    [[[1]], [7], 2],
  );
  // The browser ends the session where the module cannot see it: after a step's send.
  const next = await t.opened();
  t.say(4);
  next.fail(new Error("gone"));
  await settle();
  t.pump.afterStep();
  eq("page: a datagram the module queued on a session that was already lost counts too", [next.heard(), t.game.dropped(SENT)], [[], 1]);
}

{
  const t = world();
  const session = await t.opened();
  t.game.put(0, 1200);
  session.datagrams.maxDatagramSize = 1000;
  t.say(4);
  t.pump.afterStep();
  eq(
    "page: a datagram queued before the size limit fell under it is dropped and counted, and the next is sent",
    [session.heard(), t.game.dropped(SENT)],
    [[[4]], 1],
  );
  // The module out of protocol: a record that says it is longer than what waits.
  const ring = t.bytes("DATAGRAM_OUT");
  ring.fill(0);
  ring[4] = 4;
  ring[8] = 100;
  t.pump.afterStep();
  const after = [t.out.peekLength(), t.game.dropped(SENT), t.game.state()];
  t.say(5);
  t.pump.afterStep();
  await settle();
  eq(
    "page: a corrupt DATAGRAM_OUT is emptied and counted once, and the session goes on",
    [after, session.heard()],
    [[-1, 2, OPEN], [[4], [5]]],
  );
}

{
  const t = world();
  const session = await t.opened();
  t.words()[STATE] = 77;
  t.words()[MAX_SIZE] = 16380;
  t.words()[DROPPED_OUT] = 5;
  t.game.put(0, 1300);
  t.pump.afterStep();
  eq(
    "page: a module that writes over the page's words changes nothing the page does, and the counts and the limit are written again",
    [session.sent.length, t.game.maxSize(), t.game.dropped(SENT)],
    [0, 1200, 0],
  );
}

// ---- close(), and what attachDatagram refuses ----------------------------------

{
  const t = world();
  const session = await t.opened();
  session.inbound.enqueue(Uint8Array.of(1));
  await settle();
  const before = Array.from(t.words());
  t.pump.close();
  session.fail(new Error("gone"));
  session.inbound.enqueue(Uint8Array.of(2));
  await settle();
  eq("page: close closes the session and writes nothing to the module", [session.closes, Array.from(t.words())], [[0], before]);
  t.pump.close();
  t.pump.beforeStep();
  eq("page: a second close does nothing, and a step after it brings nothing that waited", [session.closes, t.tags()], [[0], []]);
}

{
  const t = world(null);
  const attach = (entries, options) => thrown(() => attachDatagram({ memory: t.memory, layout: { ...t.layout, ...entries } }, options));
  const at = (name) => t.layout[name].at;
  eq(
    "page: attachDatagram refuses a DATAGRAM_CTRL that is unaligned, negative, fractional or shorter than eight words",
    [{ at: 2, length: 16 }, { at: -4, length: 16 }, { at: 0.5, length: 16 }, { at: 8, length: 7 }, { at: 8 }].map((entry) => attach({ DATAGRAM_CTRL: entry })),
    Array(5).fill("RangeError: nish: DATAGRAM_CTRL is an Int32Array's layout entry of at least eight words"),
  );
  eq(
    "page: attachDatagram refuses a DATAGRAM_URL whose address or length is no count, and a DATAGRAM_CERT too short for a flag and a hash",
    [
      ...[{ at: -1, length: 4 }, { at: 0.5, length: 4 }, { at: 8, length: -1 }, { at: 8 }].map((entry) => attach({ DATAGRAM_URL: entry })),
      attach({ DATAGRAM_CERT: { at: at("DATAGRAM_CERT"), length: 32 } }),
    ],
    [
      ...Array(4).fill("RangeError: nish: DATAGRAM_URL is a Uint8Array's layout entry of at least 0 bytes"),
      "RangeError: nish: DATAGRAM_CERT is a Uint8Array's layout entry of at least 33 bytes",
    ],
  );
  const others = ["DATAGRAM_URL", "DATAGRAM_CERT", "DATAGRAM_OUT", "DATAGRAM_IN"];
  eq(
    "page: attachDatagram names the storage a layout with DATAGRAM_CTRL lacks",
    others.map((name) => attach({ [name]: undefined })),
    others.map((name) => `Error: nish: the module has DATAGRAM_CTRL but not ${name}: build it with nish/host/datagram`),
  );
  eq(
    "page: attachDatagram refuses a certHash that is not a Uint8Array of 32 bytes",
    [new Uint8Array(31), new Uint8Array(33), HASH, "00".repeat(32), null].map((certHash) => attach({}, { certHash })),
    Array(5).fill("RangeError: nish: datagram.certHash is a Uint8Array of 32 bytes, a SHA-256"),
  );
  eq(
    "page: attachDatagram refuses a timeoutMs that is negative, not a number, NaN or past an i32",
    [-1, "8000", Number.NaN, 2147483648].map((timeoutMs) => attach({}, { timeoutMs })),
    Array(4).fill("RangeError: nish: datagram.timeoutMs is a number of milliseconds, 0 to 2147483647"),
  );
  eq(
    "page: attachDatagram takes eight control words and no options",
    [attach({ DATAGRAM_CTRL: { at: at("DATAGRAM_CTRL"), length: 8 } }), attach({})],
    ["none", "none"],
  );
}

for (const pump of pumps) {
  pump.close();
}
console.log(`checks: ${count}`);
