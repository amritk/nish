// Both halves of `nish/host/socket` against each other: tests/link/std_host_socket_wasm32/page-game.ts
// built for wasm32 (its `game.wasm` and loader are in the directory named on
// the command line), and runtime/page-socket.mjs's `attachSocket` pumping a
// stand-in `WebSocket` for it. The first part plays the page by hand on the
// module's storage, so every answer of the Nish half is pinned without the
// page half; the rest drive the real pump. Prints `ok <name>` or
// `not ok <name>\t<detail>` per check and `checks: <n>` at the end;
// tests/run.js's `host-socket` section pins the count.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { attachSocket } from "../../../runtime/page-socket.mjs";
import { byteRingOver } from "../../../runtime/page.mjs";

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

const IDLE = 0;
const CONNECTING = 1;
const OPEN = 2;
const CLOSING = 3;
const CLOSED = 4;
const EMPTY = -1;
const SHORT = -2;
const TOO_LONG = 1;
// The control words.
const REQUEST = 0;
const STATE = 1;
const CLOSE_CODE = 2;
const BUFFERED = 3;
const URL_LENGTH = 4;
const GENERATION = 5;

const PAGE = "http://page.test/dir/index.html";
globalThis.location = { href: PAGE };

/**
 * A `WebSocket` stand-in class and every socket made of it. `send` copies, as
 * a browser does, and keeps the buffer each message was a view of.
 */
const sockets = () => {
  const made = [];
  class Socket {
    static throws = false;
    constructor(url) {
      if (Socket.throws) {
        throw new SyntaxError("refused");
      }
      this.url = url;
      this.sent = [];
      this.sentOver = [];
      this.sendThrows = false;
      this.closes = [];
      this.closeThrows = false;
      this.bufferedAmount = 0;
      made.push(this);
    }
    send(data) {
      if (this.sendThrows) {
        throw new Error("will not send");
      }
      this.sentOver.push(data.buffer);
      this.sent.push(Array.from(data));
    }
    close(code) {
      this.closes.push(code === undefined ? "none" : code);
      if (this.closeThrows) {
        throw new Error("gone");
      }
    }
    open() {
      this.onopen?.({});
    }
    message(data) {
      this.onmessage?.({ data });
    }
    serverClose(code) {
      this.onclose?.({ code });
    }
  }
  return { Socket, made };
};

/** `n` bytes of `tag`, as a binary message arrives. */
const message = (n, tag) => new Uint8Array(n).fill(tag).buffer;

/** A fresh module, with a pump over it unless `options` is null. */
const world = (options = {}) => {
  const game = loader.loadSync(wasm);
  const { Socket, made } = sockets();
  const { layout, memory } = game;
  const pump = options === null ? null : attachSocket(game, { WebSocket: Socket, ...options });
  return {
    game,
    layout,
    memory,
    pump,
    Socket,
    made,
    words: () => new Int32Array(memory.buffer, layout.SOCKET_CTRL.at, 16),
    bytes: (name) => new Uint8Array(memory.buffer, layout[name].at, layout[name].length),
    out: byteRingOver(memory, layout.SOCKET_OUT),
    inbound: byteRingOver(memory, layout.SOCKET_IN),
    /** The next message's length and first and last byte, or what `take` answered. */
    took() {
      const n = game.take(0);
      if (n <= 0) {
        return n;
      }
      const scratch = new Uint8Array(memory.buffer, layout.SCRATCH.at, n);
      return [n, scratch[0], scratch[n - 1]];
    },
    /** Dials `which` and has the page open the socket: the socket, open. */
    opened(which = 0) {
      game.dial(which);
      pump.beforeStep();
      const socket = made[made.length - 1];
      socket.open();
      return socket;
    },
  };
};

// ---- The Nish half alone: the page's part is played by hand ------------------

{
  const { game, layout, words, bytes, out, inbound } = world(null);
  const w = words();
  const scratch = bytes("SCRATCH");
  eq(
    "module: the layout is sixteen words, a URL of 1024 bytes, and rings of 256 KiB out and 1 MiB in",
    [layout.SOCKET_CTRL.length, layout.SOCKET_URL.length, layout.SOCKET_OUT.length, layout.SOCKET_IN.length],
    [16, 1024, 8 + 262144, 8 + 1048576],
  );
  eq(
    "module: a fresh one is idle, has nothing to receive, and refuses a send with no lasting error and nothing queued",
    [game.state(), game.take(0), game.put(0, 2), game.lastError(), out.peekLength()],
    [IDLE, EMPTY, 0, 0, -1],
  );
  eq(
    "module: a URL of 1025 bytes is refused as too long and makes no request",
    [game.dial(2), game.lastError(), w[REQUEST]],
    [0, TOO_LONG, 0],
  );
  eq(
    "module: socketConnect clears the error, writes the URL and its length, asks to connect, and leaves the state to the page",
    [game.dial(0), game.lastError(), w[REQUEST], w[URL_LENGTH], Array.from(bytes("SOCKET_URL").subarray(0, 3)), game.state()],
    [1, 0, 1, 3, [47, 119, 115], IDLE],
  );
  w[REQUEST] = 0;
  w[STATE] = CONNECTING;
  eq(
    "module: while connecting a second connect and a send are refused, with no request made and the URL left",
    [game.state(), game.dial(1), w[REQUEST], w[URL_LENGTH], game.put(0, 2)],
    [CONNECTING, 0, 0, 3, 0],
  );
  w[STATE] = OPEN;
  scratch[0] = 104;
  scratch[1] = 105;
  const sent = new Uint8Array(8);
  eq(
    "module: when open a connect is refused and a send queues its bytes on SOCKET_OUT",
    [game.dial(1), game.put(0, 2), out.shift(sent), sent[0], sent[1]],
    [0, 1, 2, 104, 105],
  );
  eq(
    "module: a send whose range leaves its source is refused with no lasting error and nothing queued",
    [game.put(262143, 2), game.put(-1, 2), game.put(0, -1), game.lastError(), out.peekLength()],
    [0, 0, 0, 0, -1],
  );
  eq(
    "module: a message of 262,141 bytes can never fit: refused as too long, nothing queued",
    [game.put(0, 262141), game.lastError(), out.peekLength()],
    [0, TOO_LONG, -1],
  );
  eq(
    "module: 262,140 bytes fit an empty ring and clear the error; one more message is refused for a reason that passes",
    [game.put(0, 262140), game.lastError(), game.put(0, 2), game.lastError(), out.peekLength()],
    [1, 0, 0, 0, 262140],
  );
  inbound.push(Uint8Array.of(7, 8, 9));
  eq(
    "module: socketReceive answers SOCKET_SHORT for a destination too short and leaves the message",
    [game.take(262142), inbound.peekLength()],
    [SHORT, 3],
  );
  eq(
    "module: socketReceive copies a message to `at`, answers its length, then SOCKET_EMPTY, asking nothing of the page",
    [game.take(4), Array.from(scratch.subarray(4, 7)), game.take(0), w[REQUEST]],
    [3, [7, 8, 9], EMPTY, 0],
  );
  game.hangUp(4000);
  eq("module: socketClose writes the code and asks to close", [w[REQUEST], w[CLOSE_CODE]], [2, 4000]);
  w[REQUEST] = 0;
  w[STATE] = CLOSED;
  w[CLOSE_CODE] = 1006;
  w[BUFFERED] = 77;
  inbound.push(Uint8Array.of(7, 8, 9));
  game.hangUp(4001);
  eq(
    "module: once closed, socketClose changes nothing, the code and buffered amount read as the page wrote them, a send is refused and a message can still be read",
    [w[REQUEST], game.closeCode(), game.buffered(), game.put(0, 2), game.take(0)],
    [0, 1006, 77, 0, 3],
  );
  inbound.push(Uint8Array.of(7, 8, 9));
  w[STATE] = OPEN;
  game.put(0, 2);
  w[STATE] = CLOSED;
  eq(
    "module: a reconnect asks again with the new URL and empties both rings",
    [game.dial(1), w[REQUEST], w[URL_LENGTH], out.peekLength(), game.take(0)],
    [1, 1, 20, -1, EMPTY],
  );
  // A page out of protocol: four bytes wait, and they say a record of 100.
  w[REQUEST] = 0;
  const ring = bytes("SOCKET_IN");
  ring[4] = 4;
  ring[8] = 100;
  eq(
    "module: a corrupt SOCKET_IN reads as empty, is emptied, and tells the page to fail the connection",
    [game.take(0), w[REQUEST], inbound.peekLength()],
    [EMPTY, 3, -1],
  );
  // Building the long path allocates, and the memory may have grown: a fresh view.
  eq(
    "module: a path of exactly 1024 bytes is taken",
    [game.dial(5), words()[URL_LENGTH], game.lastError()],
    [1, 1024, 0],
  );
}

// ---- The page half: connect, open, message, close and error -------------------

{
  const t = world();
  const w = t.words();
  t.game.dial(0);
  eq("page: nothing is made until the pump runs", [t.made.length, t.game.state()], [0, IDLE]);
  t.pump.beforeStep();
  const socket = t.made[0];
  eq(
    "page: a connect request makes one binary WebSocket for the URL, read against the page's own, and the state is CONNECTING",
    [t.made.length, socket.url, socket.binaryType, t.game.state(), w[REQUEST], w[GENERATION]],
    [1, "ws://page.test/ws", "arraybuffer", CONNECTING, 0, 1],
  );
  socket.open();
  eq("page: the socket's open event makes the state OPEN", t.game.state(), OPEN);
  const scratch = t.bytes("SCRATCH");
  scratch.set([1, 2, 3, 4, 5]);
  t.game.put(0, 2);
  t.game.put(2, 3);
  t.game.put(0, 0);
  socket.bufferedAmount = 77;
  eq("page: nothing is sent before afterStep", socket.sent, []);
  t.pump.afterStep();
  eq(
    "page: afterStep sends each record of SOCKET_OUT as one message, in order, an empty one included, and writes bufferedAmount",
    [socket.sent, t.out.peekLength(), t.game.buffered()],
    [[[1, 2], [3, 4, 5], []], -1, 77],
  );
  socket.bufferedAmount = 2 ** 40;
  t.pump.afterStep();
  eq("page: a bufferedAmount past an i32 is written as 2,147,483,647", t.game.buffered(), 2147483647);
  socket.message(Uint8Array.of(9, 8, 7).buffer);
  socket.message(new ArrayBuffer(0));
  eq(
    "page: a binary message is a record of SOCKET_IN at once, an empty one included",
    [t.took(), t.game.take(0), t.game.take(0)],
    [[3, 9, 7], 0, EMPTY],
  );
  socket.message(Uint8Array.of(6).buffer);
  socket.serverClose(4001);
  t.pump.beforeStep();
  t.pump.afterStep();
  eq(
    "page: the server's close makes the state CLOSED with its code, the buffered amount 0, and a message from before it still readable",
    [t.game.state(), t.game.closeCode(), t.game.buffered(), socket.closes, t.took()],
    [CLOSED, 4001, 0, [], [1, 6, 6]],
  );
}

{
  const t = world();
  t.game.dial(0);
  t.pump.beforeStep();
  // A connection that fails: the browser fires `error`, then `close` with 1006.
  t.made[0].onerror?.({});
  t.made[0].serverClose(1006);
  eq(
    "page: a connection that never opens ends CLOSED with the browser's 1006",
    [t.game.state(), t.game.closeCode()],
    [CLOSED, 1006],
  );
  t.game.dial(0);
  t.pump.beforeStep();
  eq(
    "page: a connect from CLOSED makes a second socket, zeroes the close code and counts the generation",
    [t.made.length, t.game.state(), t.game.closeCode(), t.words()[GENERATION]],
    [2, CONNECTING, 0, 2],
  );
}

// ---- socketClose and its codes ----------------------------------------------

{
  const asked = [];
  for (const code of [1000, 3000, 4999, 4000, 1001, 1005, 2999, 5000, 0, -1]) {
    const t = world();
    const socket = t.opened();
    t.game.hangUp(code);
    t.pump.beforeStep();
    asked.push([socket.closes, t.game.state()]);
  }
  eq(
    "page: socketClose passes 1000 and 3000 to 4999 to WebSocket.close and any other code as 1000, and the state is CLOSING",
    asked,
    [[[1000], CLOSING], [[3000], CLOSING], [[4999], CLOSING], [[4000], CLOSING], ...Array(6).fill([[1000], CLOSING])],
  );
  const t = world();
  const socket = t.opened();
  t.game.hangUp(4000);
  t.pump.beforeStep();
  t.words()[REQUEST] = 2;
  t.pump.beforeStep();
  eq("page: a second close request while CLOSING closes nothing again", socket.closes, [4000]);
  t.bytes("SCRATCH")[0] = 1;
  t.out.push(Uint8Array.of(5));
  t.pump.afterStep();
  eq("page: a record on SOCKET_OUT is not sent while CLOSING", [socket.sent, t.out.peekLength()], [[], 1]);
  socket.serverClose(4000);
  eq("page: the close event after a close request ends it CLOSED with the code", [t.game.state(), t.game.closeCode()], [CLOSED, 4000]);
  t.words()[REQUEST] = 2;
  t.pump.beforeStep();
  eq("page: a close request with no connection does nothing", [socket.closes, t.game.state(), t.game.closeCode()], [[4000], CLOSED, 4000]);

  const c = world();
  c.game.dial(0);
  c.pump.beforeStep();
  c.game.hangUp(3001);
  c.pump.beforeStep();
  eq("page: socketClose while CONNECTING closes the socket too", [c.made[0].closes, c.game.state()], [[3001], CLOSING]);
}

// ---- SOCKET_OUT is drained only when the page's own state is OPEN ----------------

{
  const t = world();
  t.game.dial(0);
  t.pump.beforeStep();
  const socket = t.made[0];
  // A module out of protocol: it writes OPEN over the state word and queues a record.
  t.words()[STATE] = OPEN;
  t.game.put(0, 4);
  t.pump.afterStep();
  eq(
    "page: the state word is never read back: a module that writes OPEN over CONNECTING gets nothing sent",
    [socket.sent, t.out.peekLength()],
    [[], 4],
  );
  socket.open();
  t.game.put(0, 2);
  socket.serverClose(1001);
  t.pump.afterStep();
  eq("page: what is on SOCKET_OUT when the connection ends is never sent", [socket.sent, t.out.peekLength()], [[], 4]);
  t.words()[REQUEST] = 7;
  t.pump.beforeStep();
  eq("page: a request the page does not know is cleared and ignored", [t.words()[REQUEST], t.made.length, t.game.state()], [0, 1, CLOSED]);
}

// ---- How a record leaves SOCKET_OUT -------------------------------------------

{
  const t = world();
  const socket = t.opened();
  const scratch = t.bytes("SCRATCH");
  for (let i = 0; i < 262000; i++) {
    scratch[i] = i % 251;
  }
  const want = (at, n) => Array.from(scratch.subarray(at, at + n));
  const same = (a, b) => a.length === b.length && a.every((byte, i) => byte === b[i]);
  t.game.put(0, 262000);
  t.pump.afterStep();
  eq(
    "page: a record that does not wrap is handed to send as a view of the module's memory, with no copy",
    [socket.sentOver[0] === t.memory.buffer, same(socket.sent[0], want(0, 262000)), t.out.peekLength()],
    [true, true, -1],
  );
  // The head is at 262,004 of 262,144: this record's bytes go round the end.
  t.game.put(7, 300);
  t.pump.afterStep();
  eq(
    "page: a record that wraps is put together in a buffer of the page's own, every byte in order",
    [socket.sentOver[1] !== t.memory.buffer, same(socket.sent[1], want(7, 300)), t.out.peekLength()],
    [true, true, -1],
  );
  // A module out of protocol: both counts written as the same place, negative
  // and more than one turn of the counts away.
  const counts = new Int32Array(t.memory.buffer, t.layout.SOCKET_OUT.at, 2);
  const turns = 3 * 2 * t.out.capacity;
  const before = counts[0];
  counts[0] = before - turns;
  counts[1] = before - turns;
  t.out.push(Uint8Array.of(21, 22, 23));
  t.pump.afterStep();
  eq(
    "page: a negative head count is reduced as the ring reduces it: the record sent is the one the ring holds",
    [before > 0, socket.sent[2], t.out.peekLength()],
    [true, [21, 22, 23], -1],
  );

  const s = world();
  s.game.dial(0);
  const shared = new SharedArrayBuffer(s.memory.buffer.byteLength);
  new Uint8Array(shared).set(new Uint8Array(s.memory.buffer));
  const memory = { buffer: shared };
  const { Socket, made } = sockets();
  const pump = attachSocket({ memory, layout: s.layout }, { WebSocket: Socket });
  pump.beforeStep();
  made[0].open();
  byteRingOver(memory, s.layout.SOCKET_OUT).push(Uint8Array.of(31, 32));
  pump.afterStep();
  eq(
    "page: a record in a shared memory is copied: send is never handed a view of a SharedArrayBuffer",
    [made[0].sentOver[0] === shared, made[0].sentOver[0] instanceof SharedArrayBuffer, made[0].sent],
    [false, false, [[31, 32]]],
  );

  const c = world();
  const closed = c.opened();
  c.game.put(0, 2);
  c.pump.close();
  let threw = false;
  try {
    c.pump.afterStep();
  } catch {
    threw = true;
  }
  eq(
    "page: afterStep after close() sends nothing and touches no socket: the record and the state word are left",
    [threw, closed.sent, c.out.peekLength(), c.game.state(), c.game.closeCode()],
    [false, [], 2, OPEN, 0],
  );

  const f = world();
  const failing = f.opened();
  failing.sendThrows = true;
  f.game.put(0, 2);
  threw = false;
  try {
    f.pump.afterStep();
  } catch {
    threw = true;
  }
  eq(
    "page: a send that throws ends the connection CLOSED with 1006, inside the page, and the record stays on SOCKET_OUT",
    [threw, f.game.state(), f.game.closeCode(), failing.closes, f.out.peekLength()],
    [false, CLOSED, 1006, ["none"], 2],
  );
}

// ---- The overflow queue --------------------------------------------------------

// Four messages of 262,140 bytes fill SOCKET_IN exactly.
const BIG = 262140;

{
  const t = world();
  const socket = t.opened();
  for (let tag = 1; tag <= 5; tag++) {
    socket.message(message(BIG, tag));
  }
  eq("page: messages past a full SOCKET_IN wait in the page and the connection stays open", [t.inbound.free(), t.game.state()], [-1, OPEN]);
  const first = t.took();
  // Room in the ring again, but an older message waits: this one waits behind it.
  socket.message(message(10, 6));
  const got = [first, t.took(), t.took(), t.took(), t.took()];
  t.pump.beforeStep();
  got.push(t.took(), t.took(), t.took());
  eq(
    "page: order is kept across the overflow queue: a message that would fit waits behind an older one that does not",
    got,
    [[BIG, 1, 1], [BIG, 2, 2], [BIG, 3, 3], [BIG, 4, 4], EMPTY, [BIG, 5, 5], [10, 6, 6], EMPTY],
  );
}

{
  const t = world({ maxQueuedBytes: 2 * (BIG + 256) });
  const socket = t.opened();
  for (let tag = 1; tag <= 6; tag++) {
    socket.message(message(BIG, tag));
  }
  eq(
    "page: waiting messages of exactly maxQueuedBytes, each counted as 256 bytes more than it holds, are kept",
    [t.game.state(), socket.closes],
    [OPEN, []],
  );
  socket.message(new ArrayBuffer(0));
  eq(
    "page: a message past maxQueuedBytes, an empty one too, ends the connection CLOSED with 1009, the socket closed with no code",
    [t.game.state(), t.game.closeCode(), socket.closes],
    [CLOSED, 1009, ["none"]],
  );
  socket.message(message(1, 8));
  socket.serverClose(1000);
  eq("page: the ended socket's later message and close event change nothing", [t.game.state(), t.game.closeCode()], [CLOSED, 1009]);
  const got = [];
  for (let i = 0; i < 8; i++) {
    t.pump.beforeStep();
    t.pump.afterStep();
    got.push(t.took());
  }
  eq(
    "page: after the 1009 every message that was accepted still arrives in order, and the one that overflowed never does",
    got,
    [[BIG, 1, 1], [BIG, 2, 2], [BIG, 3, 3], [BIG, 4, 4], [BIG, 5, 5], [BIG, 6, 6], EMPTY, EMPTY],
  );
}

{
  const t = world({ maxQueuedBytes: 2 * (BIG + 256) });
  const socket = t.opened();
  for (let tag = 1; tag <= 6; tag++) {
    socket.message(message(BIG, tag));
  }
  for (let i = 0; i < 4; i++) {
    t.took();
  }
  t.pump.beforeStep();
  for (let tag = 7; tag <= 10; tag++) {
    socket.message(message(BIG, tag));
  }
  eq(
    "page: a message moved into SOCKET_IN no longer counts toward maxQueuedBytes",
    [t.game.state(), socket.closes, t.inbound.free()],
    [OPEN, [], -1],
  );
}

{
  const t = world();
  const socket = t.opened();
  for (let tag = 1; tag <= 6; tag++) {
    socket.message(message(BIG, tag));
  }
  socket.serverClose(1000);
  t.game.dial(0);
  t.pump.beforeStep();
  const after = [t.took()];
  t.pump.beforeStep();
  after.push(t.took());
  eq("page: a reconnect drops the messages still waiting in the page", after, [EMPTY, EMPTY]);

  const z = world({ maxQueuedBytes: 0 });
  const only = z.opened();
  for (let tag = 1; tag <= 4; tag++) {
    only.message(message(BIG, tag));
  }
  const full = z.game.state();
  only.message(new ArrayBuffer(0));
  eq(
    "page: with maxQueuedBytes 0 a full SOCKET_IN takes nothing more: an empty message ends it with 1009",
    [full, z.game.state(), z.game.closeCode()],
    [OPEN, CLOSED, 1009],
  );

  const e = world({ maxQueuedBytes: 2560 });
  const flood = e.opened();
  for (let tag = 1; tag <= 4; tag++) {
    flood.message(message(BIG, tag));
  }
  for (let i = 0; i < 10; i++) {
    flood.message(new ArrayBuffer(0));
  }
  const held = e.game.state();
  flood.message(new ArrayBuffer(0));
  const short = world({ maxQueuedBytes: 2559 });
  const tenth = short.opened();
  for (let tag = 1; tag <= 4; tag++) {
    tenth.message(message(BIG, tag));
  }
  for (let i = 0; i < 10; i++) {
    tenth.message(new ArrayBuffer(0));
  }
  eq(
    "page: empty messages are counted too, 256 bytes each: ten wait under maxQueuedBytes 2560 and the eleventh ends it with 1009, as the tenth does under 2559",
    [held, e.game.state(), e.game.closeCode(), short.game.state(), short.game.closeCode()],
    [OPEN, CLOSED, 1009, CLOSED, 1009],
  );
  const drained = [];
  for (let i = 0; i < 4; i++) {
    drained.push(e.took()[0]);
  }
  e.pump.beforeStep();
  for (let i = 0; i < 11; i++) {
    drained.push(e.took());
  }
  eq(
    "page: the ten empty messages that waited still arrive, and no eleventh",
    drained,
    [BIG, BIG, BIG, BIG, ...Array(10).fill(0), EMPTY],
  );
}

{
  const t = world();
  const socket = t.opened();
  socket.message(new ArrayBuffer(1048572));
  eq("page: a message of 1,048,572 bytes fills SOCKET_IN exactly", [t.inbound.peekLength(), t.inbound.free(), t.game.state()], [1048572, -1, OPEN]);
  const u = world();
  const other = u.opened();
  other.message(new ArrayBuffer(1048573));
  eq(
    "page: a message of 1,048,573 bytes, which SOCKET_IN could never hold, ends the connection with 1009",
    [u.inbound.peekLength(), u.game.state(), u.game.closeCode(), other.closes],
    [-1, CLOSED, 1009, ["none"]],
  );
}

// ---- 1003, a text message; 1002, a corrupt ring -----------------------------------

{
  const t = world();
  const socket = t.opened();
  socket.message("text");
  eq(
    "page: a text message ends the connection CLOSED with 1003 and is no record",
    [t.game.state(), t.game.closeCode(), socket.closes, t.game.take(0)],
    [CLOSED, 1003, ["none"], EMPTY],
  );
  const u = world();
  const throwing = u.opened();
  throwing.closeThrows = true;
  eq("page: a socket whose close throws still ends CLOSED", [thrown(() => throwing.message("text")), u.game.state(), u.game.closeCode()], ["none", CLOSED, 1003]);
}

{
  const t = world();
  const socket = t.opened();
  t.game.put(0, 2);
  t.pump.afterStep();
  const ring = t.bytes("SOCKET_OUT");
  // A module out of protocol: four more bytes wait than were read, and they say a record of 100.
  ring[4] += 4;
  ring[8 + 6] = 100;
  t.pump.afterStep();
  eq(
    "page: a corrupt SOCKET_OUT ends the connection CLOSED with 1002, sends nothing more and is emptied",
    [socket.sent.length, t.game.state(), t.game.closeCode(), socket.closes, t.out.peekLength()],
    [1, CLOSED, 1002, ["none"], -1],
  );
}

{
  const t = world();
  const socket = t.opened();
  for (let tag = 1; tag <= 5; tag++) {
    socket.message(message(BIG, tag));
  }
  // The module finds SOCKET_IN corrupt: its tail says four more bytes wait than do.
  t.bytes("SOCKET_IN")[4] += 5;
  const got = [t.took(), t.took(), t.took(), t.took(), t.took(), t.words()[REQUEST]];
  t.pump.beforeStep();
  got.push(t.game.state(), t.game.closeCode(), socket.closes, t.took());
  eq(
    "page: the module's fail request ends the connection with 1002 and drops what waited behind the lost messages",
    got,
    [[BIG, 1, 1], [BIG, 2, 2], [BIG, 3, 3], [BIG, 4, 4], EMPTY, 3, CLOSED, 1002, ["none"], EMPTY],
  );
  const idle = world();
  idle.words()[REQUEST] = 3;
  idle.pump.beforeStep();
  eq("page: a fail request with no connection changes no state", [idle.game.state(), idle.game.closeCode(), idle.made.length], [IDLE, 0, 0]);
}

// ---- Generations: an old connection is not heard ----------------------------------

{
  const t = world();
  const old = t.opened();
  old.serverClose(1000);
  t.game.dial(0);
  t.pump.beforeStep();
  const next = t.made[1];
  old.message(message(3, 9));
  old.open();
  old.serverClose(4999);
  eq(
    "page: after a reconnect the old connection's message, open and close are dropped",
    [t.game.take(0), t.game.state(), t.game.closeCode(), t.words()[GENERATION]],
    [EMPTY, CONNECTING, 0, 2],
  );
  next.open();
  next.message(message(2, 5));
  eq("page: and the new one is heard", [t.game.state(), t.took()], [OPEN, [2, 5, 5]]);

  // A module out of protocol asks to connect while a connection is live.
  const f = world();
  const first = f.opened();
  f.words()[REQUEST] = 1;
  f.pump.beforeStep();
  first.message(message(3, 9));
  eq(
    "page: a forged connect request over a live connection closes it unheard and starts another",
    [first.closes, f.made.length, f.game.state(), f.words()[GENERATION], f.game.take(0)],
    [["none"], 2, CONNECTING, 2, EMPTY],
  );
}

// ---- URLs -----------------------------------------------------------------

/** The URL a socket is made for when the game dials `which` on a page at `href`, or what the refusal left. */
const dialled = (which, href, options = {}) => {
  globalThis.location = href === null ? undefined : { href };
  const t = world(options);
  t.game.dial(which);
  t.pump.beforeStep();
  globalThis.location = { href: PAGE };
  return t.made.length === 1 ? t.made[0].url : [t.made.length, t.game.state(), t.game.closeCode()];
};
const REFUSED = [0, CLOSED, 1006];

eq(
  "page: a path is read against an http: page as ws: and an https: page as wss:, port kept",
  [dialled(0, "http://page.test/dir/index.html"), dialled(0, "https://page.test:8443/a/b.html")],
  ["ws://page.test/ws", "wss://page.test:8443/ws"],
);
eq("page: a relative reference is read against the page's directory", dialled(4, "https://page.test/dir/index.html"), "wss://page.test/dir/room?id=7");
eq("page: a whole wss: URL is used as it is", dialled(1, PAGE), "wss://example.test/a");
eq("page: a whole URL that is not ws: or wss: makes no socket and closes with 1006", dialled(3, PAGE), REFUSED);
eq("page: a path on a page that is neither http: nor https: closes with 1006", dialled(0, "file:///tmp/index.html"), REFUSED);
eq("page: a path with no page location closes with 1006", dialled(0, null), REFUSED);
eq("page: a URL of exactly 1024 bytes is connected to", dialled(5, PAGE), `ws://page.test/${"a".repeat(1023)}`);
eq(
  "page: options.url replaces the module's URL, and is held to the same rule",
  [dialled(0, PAGE, { url: "wss://override.test/s" }), dialled(0, PAGE, { url: "/other" }), dialled(1, PAGE, { url: "https://override.test/" })],
  ["wss://override.test/s", "ws://page.test/other", REFUSED],
);

{
  const lengths = [];
  for (const length of [1025, -1, 2 ** 31 - 1]) {
    const t = world();
    const w = t.words();
    w[URL_LENGTH] = length;
    w[REQUEST] = 1;
    t.pump.beforeStep();
    lengths.push([t.made.length, t.game.state(), t.game.closeCode()]);
  }
  eq("page: a forged URL length past SOCKET_URL, or negative, decodes nothing and closes with 1006", lengths, [REFUSED, REFUSED, REFUSED]);

  const t = world();
  t.Socket.throws = true;
  t.game.dial(0);
  t.pump.beforeStep();
  eq("page: a WebSocket constructor that throws closes with 1006", [t.made.length, t.game.state(), t.game.closeCode()], REFUSED);

  const real = globalThis.WebSocket;
  const { Socket, made } = sockets();
  globalThis.WebSocket = Socket;
  const g = world({ WebSocket: undefined });
  g.game.dial(0);
  g.pump.beforeStep();
  globalThis.WebSocket = undefined;
  const n = world({ WebSocket: undefined });
  n.game.dial(0);
  n.pump.beforeStep();
  globalThis.WebSocket = real;
  eq(
    "page: without options.WebSocket the global one is used, and with none at all the connection closes with 1006",
    [made.length, made[0]?.url, g.game.state(), n.game.state(), n.game.closeCode()],
    [1, "ws://page.test/ws", CONNECTING, CLOSED, 1006],
  );
}

// ---- close(), a replaced buffer, and what attachSocket refuses ---------------------

{
  const t = world();
  const socket = t.opened();
  for (let tag = 1; tag <= 5; tag++) {
    socket.message(message(BIG, tag));
  }
  t.pump.close();
  socket.message(message(1, 6));
  socket.serverClose(1000);
  const got = [t.took(), t.took(), t.took(), t.took()];
  t.pump.beforeStep();
  got.push(t.took());
  eq(
    "page: close() closes the socket with no code, drops what waited in the page, hears nothing more and leaves the module's memory as it was",
    [socket.closes, t.game.state(), t.game.closeCode(), got],
    [["none"], OPEN, 0, [[BIG, 1, 1], [BIG, 2, 2], [BIG, 3, 3], [BIG, 4, 4], EMPTY]],
  );
  const u = world();
  const throwing = u.opened();
  throwing.closeThrows = true;
  eq("page: close() with no connection, twice, or over a socket whose close throws, throws nothing", thrown(() => { world().pump.close(); u.pump.close(); u.pump.close(); }), "none");
  eq("page: and closed the socket once", throwing.closes, ["none"]);
}

{
  const t = world(null);
  // A memory whose buffer is replaced, as a grown one is.
  const memory = { buffer: t.memory.buffer };
  const pump = attachSocket({ memory, layout: t.layout }, { WebSocket: t.Socket });
  t.game.dial(0);
  pump.beforeStep();
  const before = memory.buffer;
  memory.buffer = before.slice(0);
  t.made[0].open();
  eq(
    "page: the control words follow a memory whose buffer was replaced, and the old buffer is left alone",
    [new Int32Array(memory.buffer, t.layout.SOCKET_CTRL.at, 16)[STATE], new Int32Array(before, t.layout.SOCKET_CTRL.at, 16)[STATE]],
    [OPEN, CONNECTING],
  );
}

{
  const t = world(null);
  const attach = (layout, options) => thrown(() => attachSocket({ memory: t.memory, layout: { ...t.layout, ...layout } }, options));
  const CTRL = "RangeError: nish: SOCKET_CTRL is an Int32Array's layout entry of at least six words";
  const URL_ENTRY = "RangeError: nish: SOCKET_URL is a Uint8Array's layout entry: { at, length }";
  const MAX = "RangeError: nish: socket.maxQueuedBytes is a number of bytes, 0 or more";
  eq(
    "page: attachSocket refuses a SOCKET_CTRL that is unaligned, negative, fractional or shorter than six words",
    [{ at: 2, length: 16 }, { at: -4, length: 16 }, { at: 0.5, length: 16 }, { at: 8, length: 5 }, { at: 8 }].map((entry) => attach({ SOCKET_CTRL: entry })),
    Array(5).fill(CTRL),
  );
  eq(
    "page: attachSocket refuses a SOCKET_URL whose address or length is no count",
    [{ at: -1, length: 4 }, { at: 0.5, length: 4 }, { at: 8, length: -1 }, { at: 8 }].map((entry) => attach({ SOCKET_URL: entry })),
    Array(4).fill(URL_ENTRY),
  );
  eq(
    "page: attachSocket names the storage a layout with SOCKET_CTRL lacks",
    ["SOCKET_URL", "SOCKET_OUT", "SOCKET_IN"].map((name) => attach({ [name]: undefined })),
    ["SOCKET_URL", "SOCKET_OUT", "SOCKET_IN"].map((name) => `Error: nish: the module has SOCKET_CTRL but not ${name}: build it with nish/host/socket`),
  );
  eq(
    "page: attachSocket refuses a maxQueuedBytes that is negative, not a number, or NaN",
    [-1, "64", Number.NaN].map((maxQueuedBytes) => attach({}, { maxQueuedBytes })),
    Array(3).fill(MAX),
  );
  eq("page: attachSocket takes six control words and no options", [attach({ SOCKET_CTRL: { at: t.layout.SOCKET_CTRL.at, length: 6 } }), attach({})], ["none", "none"]);
}

console.log(`checks: ${count}`);
