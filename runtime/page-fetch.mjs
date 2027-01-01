// SPDX-License-Identifier: Apache-2.0
// The page's half of `nish/host/fetch` (std/host/fetch.wasm32.ts): one HTTP
// request at a time made for a wasm module through five pieces of its storage.
// `nish/page/game` and `nish/page/gfx` attach it to any module whose layout
// has `FETCH_CTRL`; it is not an export of its own.
//
// Everything read from the module's memory is untrusted: a request the page
// does not know is ignored, each length is bounded by its storage before a
// byte is read, and a URL or a content type the page will not send refuses the
// request. Everything a server sends is bounded: a body is counted as it
// arrives and the request is stopped at the first byte past `BODY_BYTES`, and
// one timer covers the request from its start to the last byte of its body.
//
// It needs no document, only `fetch`, timers and `location`, so it runs in a
// worker as it does in a page.

// The control words (`FETCH_CTRL`), as std/host/fetch.wasm32.ts names them.
const WORD_REQUEST = 0;
const WORD_STATE = 1;
const WORD_FAILURE = 2;
const WORD_STATUS = 3;
const WORD_BODY_LENGTH = 4;
const WORD_REDIRECTED = 5;
const WORD_URL_LENGTH = 6;
const WORD_TYPE_LENGTH = 7;
const WORD_SEND_LENGTH = 8;
const WORDS = 9;

const REQUEST_GET = 1;
const REQUEST_POST = 2;

const PENDING = 1;
const DONE = 2;
const FAILED = 3;

// Why a request failed (`FETCH_TOO_LONG`, `FETCH_REFUSED` to `FETCH_LOST`).
const TOO_LONG = 1;
const REFUSED = 5;
const TIMED_OUT = 6;
const LOST = 7;

const I32_MAX = 2147483647;
// The longest body a module is given, the size of `FETCH_BODY`.
const BODY_BYTES = 65536;
const DEFAULT_TIMEOUT_MS = 8000;

/** The layout's entry for a byte array of at least `least` bytes. */
const bytesField = (layout, name, least) => {
  const entry = layout[name];
  if (entry === undefined || entry === null) {
    throw new Error(`nish: the module has FETCH_CTRL but not ${name}: build it with nish/host/fetch`);
  }
  if (!Number.isInteger(entry.at) || entry.at < 0 || !Number.isInteger(entry.length) || entry.length < least) {
    throw new RangeError(`nish: ${name} is a Uint8Array's layout entry of at least ${least} bytes`);
  }
  return entry;
};

/**
 * The URL to ask for, or null when `text` is not one the page asks for.
 * `base` is read without its user name and password: a relative URL would
 * take them over, and a browser refuses to fetch a URL that has them.
 */
const resolve = (text, base) => {
  try {
    const from = base === undefined ? undefined : new URL(base);
    if (from !== undefined) {
      from.username = "";
      from.password = "";
    }
    const url = new URL(text, from);
    const asks = (url.protocol === "http:" || url.protocol === "https:") && url.username === "" && url.password === "";
    return asks ? url.href : null;
  } catch {
    return null;
  }
};

/**
 * Makes `module`'s requests, one at a time; its layout has the
 * `nish/host/fetch` storage. The caller runs `beforeStep()` before the
 * module's step, and `close()` when the module stops for good.
 */
export const attachFetch = (module, options = {}) => {
  const memory = module.memory;
  const layout = module.layout;
  const ctrlField = layout.FETCH_CTRL;
  if (!(ctrlField?.at >= 0) || ctrlField.at % 4 !== 0 || !(ctrlField.length >= WORDS)) {
    throw new RangeError("nish: FETCH_CTRL is an Int32Array's layout entry of at least nine words");
  }
  const urlField = bytesField(layout, "FETCH_URL", 0);
  const typeField = bytesField(layout, "FETCH_TYPE", 0);
  const sendField = bytesField(layout, "FETCH_SEND", 0);
  const bodyField = bytesField(layout, "FETCH_BODY", BODY_BYTES);
  if (options.base !== undefined && resolve("", options.base) === null) {
    throw new TypeError("nish: fetch.base is a whole http: or https: URL");
  }
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  // A longer delay than an `i32` holds is one `setTimeout` reads as none.
  if (typeof timeoutMs !== "number" || !(timeoutMs >= 0 && timeoutMs <= I32_MAX)) {
    throw new RangeError("nish: fetch.timeoutMs is a number of milliseconds, 0 to 2147483647");
  }

  let view = null;
  const words = () => {
    if (view === null || view.buffer !== memory.buffer) {
      view = new Int32Array(memory.buffer, ctrlField.at, WORDS);
    }
    return view;
  };

  // The request under way as `{ abort, timer }`, or null without one.
  // Everything a promise reports is dropped unless it is about the request
  // that is `live`.
  let live = null;
  // How the last request ended, until the next step can be told:
  // `{ failure, status, redirected, body }`.
  let ended = null;

  /** Lets go of the request under way: its timer, and its connection if that is still open. */
  const drop = () => {
    if (live !== null) {
      const { abort, timer } = live;
      live = null;
      clearTimeout(timer);
      abort.abort();
    }
  };

  const finish = (failure, status = 0, redirected = false, body = null) => {
    drop();
    ended = { failure, status, redirected, body };
  };

  /** A copy of the first `length` bytes of `entry`, or null when it has fewer: `length` is the module's word. */
  const copy = (entry, length) =>
    length < 0 || length > entry.length ? null : new Uint8Array(memory.buffer, entry.at, length).slice();

  /** The request the module's words describe as `[url, init]`, or null when the page does not make it. */
  const read = (post) => {
    const w = words();
    const urlBytes = copy(urlField, w[WORD_URL_LENGTH]);
    const url = urlBytes && resolve(new TextDecoder().decode(urlBytes), options.base ?? globalThis.location?.href);
    if (!url) {
      return null;
    }
    // Cookies to the page's own origin alone, which is also where a redirect
    // to another origin loses them.
    const init = { credentials: "same-origin", redirect: "follow" };
    if (!post) {
      return [url, init];
    }
    const type = copy(typeField, w[WORD_TYPE_LENGTH]);
    const body = copy(sendField, w[WORD_SEND_LENGTH]);
    if (type === null || body === null) {
      return null;
    }
    const headers = new Headers();
    if (type.length > 0) {
      try {
        headers.set("content-type", new TextDecoder().decode(type));
      } catch {
        return null;
      }
    }
    return [url, { ...init, method: "POST", headers, body }];
  };

  /** Makes `job`'s request and reads its answer, up to one byte more than a module can be given. */
  const run = async (job, url, init) => {
    // Called on its own: a browser's `fetch` refuses to be another object's method.
    const ask = options.fetch ?? globalThis.fetch;
    const response = await ask(url, { ...init, signal: job.abort.signal });
    // Null for an answer that cannot have a body, such as a 204.
    const reader = response.body?.getReader();
    const body = new Uint8Array(BODY_BYTES);
    let length = 0;
    while (reader !== undefined) {
      const { done, value } = await reader.read();
      if (job !== live) {
        return;
      }
      if (done) {
        break;
      }
      if (value.length > BODY_BYTES - length) {
        finish(TOO_LONG);
        return;
      }
      body.set(value, length);
      length += value.length;
    }
    if (job === live) {
      finish(0, response.status, response.redirected, body.subarray(0, length));
    }
  };

  const start = (post) => {
    // The module asks only once its last request has ended; one that writes
    // the word itself gets the new request in place of the old.
    drop();
    ended = null;
    words()[WORD_STATE] = PENDING;
    const request = read(post);
    if (request === null) {
      finish(REFUSED);
      return;
    }
    const job = { abort: new AbortController(), timer: 0 };
    live = job;
    // `drop` clears it, so it fires only for the request that is `live`.
    job.timer = setTimeout(() => finish(TIMED_OUT), timeoutMs);
    run(job, ...request).catch(() => {
      if (job === live) {
        finish(LOST);
      }
    });
  };

  return {
    beforeStep() {
      const w = words();
      const request = w[WORD_REQUEST];
      w[WORD_REQUEST] = 0;
      if (request === REQUEST_GET || request === REQUEST_POST) {
        start(request === REQUEST_POST);
      }
      if (ended !== null) {
        const { failure, status, redirected, body } = ended;
        ended = null;
        if (body !== null) {
          new Uint8Array(memory.buffer, bodyField.at, BODY_BYTES).set(body);
        }
        w[WORD_FAILURE] = failure;
        w[WORD_STATUS] = status;
        w[WORD_BODY_LENGTH] = body?.length ?? 0;
        w[WORD_REDIRECTED] = redirected ? 1 : 0;
        w[WORD_STATE] = failure === 0 ? DONE : FAILED;
      }
    },
    close: drop,
  };
};
