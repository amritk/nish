// SPDX-License-Identifier: Apache-2.0
// The page's half of `nish/host/socket` (std/host/socket.wasm32.ts): one
// WebSocket pumped for a wasm module through four pieces of its storage.
// `nish/page/game` and `nish/page/gfx` attach it to any module whose layout
// has `SOCKET_CTRL`; it is not an export of its own.
//
// Everything read from the module's memory is untrusted: a request the page
// does not know is ignored, the URL's length is bounded by its storage before
// a byte is decoded, a close code the browser would refuse is replaced, and
// the rings are read through `byteRingOver`, which reads nothing out of
// bounds whatever the counts say; the one read of its own, the record handed
// to `WebSocket.send`, takes its length from `byteRingOver` and its place
// from a head count reduced as the ring reduces it. Everything a server sends
// is bounded: a message `SOCKET_IN` could never hold, or one that takes the
// waiting messages, each counted as its bytes and 256 more, past
// `maxQueuedBytes`, ends the connection with 1009.
import { byteRingOver } from "./page.mjs";

// The control words (`SOCKET_CTRL`), as std/host/socket.wasm32.ts names them.
const WORD_REQUEST = 0;
const WORD_STATE = 1;
const WORD_CLOSE_CODE = 2;
const WORD_BUFFERED = 3;
const WORD_URL_LENGTH = 4;
const WORD_GENERATION = 5;
const WORDS = 6;

const REQUEST_CONNECT = 1;
const REQUEST_CLOSE = 2;
const REQUEST_FAIL = 3;

const CONNECTING = 1;
const OPEN = 2;
const CLOSING = 3;
const CLOSED = 4;

// The codes the page ends a connection with itself. None is passed to
// `WebSocket.close`, which takes only 1000 and 3000 to 4999.
const CODE_NORMAL = 1000;
const CODE_PROTOCOL = 1002;
const CODE_UNSUPPORTED_DATA = 1003;
const CODE_ABNORMAL = 1006;
const CODE_TOO_BIG = 1009;

const I32_MAX = 2147483647;
// What a waiting message counts toward `maxQueuedBytes` beside its bytes: a
// round figure for what the page holds per message, its buffer and view
// objects. Without it empty messages would count nothing and wait without
// limit.
const RECORD_OVERHEAD = 256;
const DEFAULT_MAX_QUEUED_BYTES = 4 * 1024 * 1024;

const field = (layout, name) => {
  const entry = layout[name];
  if (entry === undefined || entry === null) {
    throw new Error(`nish: the module has SOCKET_CTRL but not ${name}: build it with nish/host/socket`);
  }
  return entry;
};

/**
 * The URL a WebSocket is made for, or null when `text` is not one the page
 * connects to. A whole URL must be `ws:` or `wss:`; anything that is not a
 * whole URL is read against the page's own, `http:` becoming `ws:` and
 * `https:` becoming `wss:`.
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
      url.protocol = "ws:";
    } else if (url.protocol === "https:") {
      url.protocol = "wss:";
    }
  }
  return url.protocol === "ws:" || url.protocol === "wss:" ? url.href : null;
};

/**
 * Pumps one WebSocket for `module`, whose layout has the `nish/host/socket`
 * storage. The caller runs `beforeStep()` before the module's step and
 * `afterStep()` after it, and `close()` when the module stops for good.
 */
export const attachSocket = (module, options = {}) => {
  const memory = module.memory;
  const layout = module.layout;
  const ctrlField = field(layout, "SOCKET_CTRL");
  if (!(ctrlField.at >= 0) || ctrlField.at % 4 !== 0 || !(ctrlField.length >= WORDS)) {
    throw new RangeError("nish: SOCKET_CTRL is an Int32Array's layout entry of at least six words");
  }
  const urlField = field(layout, "SOCKET_URL");
  if (!Number.isInteger(urlField.at) || urlField.at < 0 || !Number.isInteger(urlField.length) || urlField.length < 0) {
    throw new RangeError("nish: SOCKET_URL is a Uint8Array's layout entry: { at, length }");
  }
  const outField = field(layout, "SOCKET_OUT");
  const out = byteRingOver(memory, outField);
  const inbound = byteRingOver(memory, field(layout, "SOCKET_IN"));
  const maxQueuedBytes = options.maxQueuedBytes ?? DEFAULT_MAX_QUEUED_BYTES;
  if (typeof maxQueuedBytes !== "number" || !(maxQueuedBytes >= 0)) {
    throw new RangeError("nish: socket.maxQueuedBytes is a number of bytes, 0 or more");
  }

  let view = null;
  const words = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Int32Array(memory.buffer, ctrlField.at, WORDS);
    }
    return view;
  };

  // The page's own account of the connection. The words in the module's
  // memory are written from these and never read back, so a module that
  // writes over them changes nothing the page does.
  let live = null;
  let state = 0;
  let generation = 0;
  // Messages that arrived while `SOCKET_IN` was full, oldest first.
  let queue = [];
  let queuedBytes = 0;
  // Where a record of `SOCKET_OUT` that wraps, or lies in a shared memory, is
  // copied for `WebSocket.send`.
  let scratch = new Uint8Array(0);
  let outView = null;
  // Whether that memory is shared: `send` takes no view of one.
  let outShared = false;

  // The record of `n` bytes at the head of `SOCKET_OUT`, sent and then taken
  // off the ring. `n` is `out.peekLength()`'s answer, so it is no more than
  // what waits; the head count is reduced as the ring reduces it, so the
  // record starts inside the slots whatever the module wrote there.
  const sendHead = (n) => {
    if (outView === null || outView.buffer !== memory.buffer) {
      outView = new DataView(memory.buffer, outField.at, outField.length);
      outShared = typeof SharedArrayBuffer !== "undefined" && memory.buffer instanceof SharedArrayBuffer;
    }
    const twice = out.capacity * 2;
    const raw = outView.getInt32(0, true) % twice;
    const head = raw < 0 ? raw + twice : raw;
    const from = (head + 4) % out.capacity;
    const first = Math.min(n, out.capacity - from);
    let record;
    if (first === n && !outShared) {
      // The record does not wrap: `send` copies it straight out of the ring.
      record = new Uint8Array(memory.buffer, outField.at + 8 + from, n);
    } else {
      // A wrapping record is put together first, and `send` takes no view of
      // a shared memory.
      if (scratch.length < n) {
        scratch = new Uint8Array(n);
      }
      scratch.set(new Uint8Array(memory.buffer, outField.at + 8 + from, first));
      scratch.set(new Uint8Array(memory.buffer, outField.at + 8, n - first), first);
      record = scratch.subarray(0, n);
    }
    live.send(record);
    outView.setInt32(0, (head + 4 + n) % twice, true);
  };

  const setState = (next) => {
    state = next;
    words()[WORD_STATE] = next;
  };

  const dropQueue = () => {
    queue = [];
    queuedBytes = 0;
  };

  // Ends the connection for a reason of the page's own. The socket is closed
  // with no code and forgotten, so the browser's report of that close does
  // not replace `code`.
  const end = (code) => {
    const socket = live;
    live = null;
    words()[WORD_CLOSE_CODE] = code;
    setState(CLOSED);
    if (socket !== null) {
      try {
        socket.close();
      } catch {
        // A socket that cannot be closed is one already gone.
      }
    }
  };

  const onMessage = (data) => {
    if (!(data instanceof ArrayBuffer)) {
      // A text message: a record has no byte to say which kind it was.
      end(CODE_UNSUPPORTED_DATA);
      return;
    }
    const record = new Uint8Array(data);
    if (record.length > inbound.capacity - 4) {
      end(CODE_TOO_BIG);
      return;
    }
    // Straight into the ring only when nothing older waits, so order holds.
    if (queue.length === 0 && inbound.push(record)) {
      return;
    }
    if (queuedBytes + record.length + RECORD_OVERHEAD > maxQueuedBytes) {
      end(CODE_TOO_BIG);
      return;
    }
    queue.push(record);
    queuedBytes += record.length + RECORD_OVERHEAD;
  };

  const connect = () => {
    // The module asks only from idle or closed, so a socket still here is one
    // a forged request left: it ends unheard.
    if (live !== null) {
      end(CODE_ABNORMAL);
    }
    dropQueue();
    generation = (generation + 1) | 0;
    const w = words();
    w[WORD_GENERATION] = generation;
    w[WORD_CLOSE_CODE] = 0;
    let text = options.url;
    if (text === undefined) {
      const length = w[WORD_URL_LENGTH];
      if (length < 0 || length > urlField.length) {
        end(CODE_ABNORMAL);
        return;
      }
      // A copy, because a decoder takes no view of a shared memory.
      text = new TextDecoder().decode(new Uint8Array(memory.buffer, urlField.at, length).slice());
    }
    const url = resolve(String(text));
    if (url === null) {
      end(CODE_ABNORMAL);
      return;
    }
    let socket;
    try {
      // Where there is no WebSocket at all, this throws too.
      socket = new (options.WebSocket ?? globalThis.WebSocket)(url);
    } catch {
      end(CODE_ABNORMAL);
      return;
    }
    socket.binaryType = "arraybuffer";
    // Each handler hears only the connection that is current: an event from
    // one the page ended, or from before a reconnect, is dropped.
    socket.onopen = () => {
      if (socket === live) {
        setState(OPEN);
      }
    };
    socket.onmessage = (event) => {
      if (socket === live) {
        onMessage(event.data);
      }
    };
    socket.onclose = (event) => {
      if (socket === live) {
        live = null;
        words()[WORD_CLOSE_CODE] = event.code;
        setState(CLOSED);
      }
    };
    live = socket;
    setState(CONNECTING);
  };

  const closeAsked = () => {
    if (live === null || state === CLOSING) {
      return;
    }
    const asked = words()[WORD_CLOSE_CODE];
    const code = asked >= 3000 && asked <= 4999 ? asked : CODE_NORMAL;
    setState(CLOSING);
    live.close(code);
  };

  return {
    /** Acts on the module's request, then moves waiting messages into `SOCKET_IN`. */
    beforeStep() {
      const w = words();
      const request = w[WORD_REQUEST];
      w[WORD_REQUEST] = 0;
      if (request === REQUEST_CONNECT) {
        connect();
      } else if (request === REQUEST_CLOSE) {
        closeAsked();
      } else if (request === REQUEST_FAIL) {
        // The module found `SOCKET_IN` corrupt: what waits for it follows
        // messages that are lost.
        dropQueue();
        if (live !== null) {
          end(CODE_PROTOCOL);
        }
      }
      let moved = 0;
      while (moved < queue.length && inbound.push(queue[moved])) {
        queuedBytes -= queue[moved].length + RECORD_OVERHEAD;
        moved++;
      }
      if (moved > 0) {
        queue.splice(0, moved);
      }
    },
    /** Sends what the module put on `SOCKET_OUT`, and writes `bufferedAmount`. */
    afterStep() {
      // Only an open connection drains the ring: what is left when one ends
      // is never sent. After `close()` there is no socket, whatever the state.
      while (state === OPEN && live !== null) {
        const n = out.peekLength();
        if (n === -1) {
          break;
        }
        if (n < 0) {
          // Not a record: `shift` empties the ring.
          out.shift(scratch);
          end(CODE_PROTOCOL);
          break;
        }
        try {
          sendHead(n);
        } catch {
          // A socket that will not send is one that failed. The record stays
          // on the ring, unsent like any other a connection's end leaves.
          end(CODE_ABNORMAL);
          break;
        }
      }
      words()[WORD_BUFFERED] = live === null ? 0 : Math.min(live.bufferedAmount, I32_MAX);
    },
    /** Closes the connection and drops what waits. The module's memory is left as it is. */
    close() {
      const socket = live;
      live = null;
      dropQueue();
      try {
        socket?.close();
      } catch {
        // Already gone.
      }
    },
  };
};
