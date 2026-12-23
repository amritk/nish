// Both halves of `nish/host/fetch` against each other:
// tests/link/std_host_fetch_wasm32/page-game.ts built for wasm32 (its
// `game.wasm` and loader are in the directory named on the command line), and
// runtime/page-fetch.mjs's `attachFetch` making its requests through a
// stand-in `fetch` and stand-in timers. The first part plays the page by hand
// on the module's storage, so every answer of the Nish half is pinned without
// the page half; the rest drive the real pump, at the end through
// runtime/page-parts.mjs, as a page does. Prints `ok <name>` or
// `not ok <name>\t<detail>` per check and `checks: <n>` at the end;
// tests/run.js's `host-fetch` section pins the count.
//
// `HOST_FETCH_MUTANT=<index>` runs it with that edit of mutant-list.mjs made to
// the file it names, and stops at the first check that fails.
import { readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { fileOf, mutated } from "./mutant-list.mjs";

const runtime = new URL("../../../runtime/", import.meta.url).href;
const mutant = process.env.HOST_FETCH_MUTANT;
/** Imports a file of `runtime/`, with the mutant made when it is the file's. An edited copy loads from its own text, so its imports are made absolute. */
const load = (file) => {
  if (mutant === undefined || fileOf(Number(mutant)) !== file) {
    return import(runtime + file);
  }
  const text = mutated(readFileSync(new URL(runtime + file), "utf8"), Number(mutant));
  return import(`data:text/javascript,${encodeURIComponent(text.replaceAll('import("./', `import("${runtime}`))}`);
};
const { attachFetch } = await load("page-fetch.mjs");
const { loadParts } = await load("page-parts.mjs");

const dir = process.argv[2];
const loader = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const wasm = readFileSync(path.join(dir, "game.wasm"));

let count = 0;
let failed = 0;
const done = () => {
  console.log(`checks: ${count}`);
  process.exit(failed === 0 ? 0 : 1);
};
const check = (name, ok, detail = "") => {
  count++;
  console.log(ok ? `ok ${name}` : `not ok ${name}\t${detail}`);
  if (!ok) {
    failed++;
    if (mutant !== undefined) {
      done();
    }
  }
};
const eq = (name, got, want) => {
  const g = JSON.stringify(got);
  const w = JSON.stringify(want);
  check(name, g === w, `got ${g?.slice(0, 200)}, want ${w?.slice(0, 200)}`);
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
const settle = async () => {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setImmediate(resolve));
  }
};

const IDLE = 0;
const PENDING = 1;
const DONE = 2;
const FAILED = 3;
const TOO_LONG = 1;
const BUSY = 3;
const BAD_RANGE = 4;
const REFUSED = 5;
const TIMED_OUT = 6;
const LOST = 7;
// The control words.
const REQUEST = 0;
const STATE = 1;
const FAILURE = 2;
const STATUS = 3;
const BODY_LENGTH = 4;
const REDIRECTED = 5;
const URL_LENGTH = 6;
const TYPE_LENGTH = 7;
const SEND_LENGTH = 8;
const BODY_BYTES = 65536;

// A pump that throws where it should answer ends the run as a failed check, by name.
process.on("uncaughtException", (error) => {
  check("page: the checks ran to the end", false, error.message);
  done();
});

globalThis.location = { href: "http://page.test/dir/index.html" };

/** Every timer the pump set: `{ run, ms, cleared }`. No clock runs, so a check fires the one it means. */
const timers = [];
globalThis.setTimeout = (run, ms) => {
  timers.push({ run, ms, cleared: false });
  return timers.length;
};
globalThis.clearTimeout = (id) => {
  const timer = timers[id - 1];
  if (timer !== undefined) {
    timer.cleared = true;
  }
};
/** What the clock does when the last timer is due. */
const expire = () => {
  const timer = timers.at(-1);
  if (!timer.cleared) {
    timer.cleared = true;
    timer.run();
  }
};

/**
 * A stand-in `fetch` whose every request is answered by hand. Like a
 * browser's, an aborted request rejects and its body errors, unless `deaf`.
 */
const server = (deaf = false) => {
  const asks = [];
  const fetch = (url, init) =>
    new Promise((resolve, reject) => {
      let controller;
      const ask = { url, init, reads: 0, lose: () => reject(new TypeError("Failed to fetch")) };
      const body = new ReadableStream(
        {
          start: (c) => {
            controller = c;
          },
          pull: () => {
            ask.reads++;
          },
        },
        { highWaterMark: 0 },
      );
      ask.head = (status = 200, { redirected = false, empty = false } = {}) =>
        resolve({ status, redirected, body: empty ? null : body });
      ask.send = (bytes) => controller.enqueue(bytes);
      ask.end = () => controller.close();
      ask.cut = () => controller.error(new TypeError("network error"));
      if (!deaf) {
        init.signal.addEventListener("abort", () => {
          reject(new DOMException("aborted", "AbortError"));
          try {
            controller.error(new DOMException("aborted", "AbortError"));
          } catch {
            // The body had already ended.
          }
        });
      }
      asks.push(ask);
    });
  return { asks, fetch };
};

/** The module on its own, or with the pump over a stand-in server when `options` is given. */
const world = (options, deaf) => {
  const game = loader.loadSync(wasm);
  const { layout, memory } = game;
  const net = server(deaf);
  const pump = options === null ? null : attachFetch(game, { fetch: net.fetch, ...options });
  const words = () => new Int32Array(memory.buffer, layout.FETCH_CTRL.at, layout.FETCH_CTRL.length);
  const bytes = (name) => new Uint8Array(memory.buffer, layout[name].at, layout[name].length);
  const text = (...parts) => {
    const all = new TextEncoder().encode(parts.join(""));
    bytes("TEXT").set(all);
    return all.length;
  };
  const get = (url) => game.get(text(url));
  const post = (url, type, body, at = 0) => {
    bytes("SCRATCH").set(body, at);
    return game.post(url.length, text(url, type), at, body.length);
  };
  const answer = () => [game.state(), game.status(), game.redirected(), game.failure()];
  return { game, layout, memory, pump, asks: net.asks, words, bytes, get, post, answer };
};
const ascii = (bytes) => new TextDecoder().decode(bytes);
const pattern = (n) => Uint8Array.from({ length: n }, (_, i) => i % 251);

// ---------------------------------------------------------------- the module
{
  const w = world(null);
  const { game, words, bytes } = w;
  eq("module: starts idle", [...w.answer(), game.lastError(), game.take()], [IDLE, 0, 0, 0, 0, -1]);
  eq("module: a GET is accepted", w.get("/session"), 1);
  eq(
    "module: a GET is its word, its URL and its length",
    [words()[REQUEST], words()[URL_LENGTH], ascii(bytes("FETCH_URL").subarray(0, 8))],
    [1, 8, "/session"],
  );
  eq("module: it is pending before the page has looked", game.state(), PENDING);
  const before = [...words()].slice(0, 9);
  eq("module: a second GET is busy", [w.get("/other"), game.lastError()], [0, BUSY]);
  eq("module: a POST is busy too", [w.post("/other", "", pattern(3)), game.lastError()], [0, BUSY]);
  eq(
    "module: a busy call changes nothing the page reads",
    [[...words()].slice(0, 9), ascii(bytes("FETCH_URL").subarray(0, 8))],
    [before, "/session"],
  );
  words()[REQUEST] = 0;
  words()[STATE] = PENDING;
  eq("module: it is busy while the page works", [w.get("/other"), game.lastError()], [0, BUSY]);
  eq("module: nothing is read while pending", [...w.answer(), game.take()], [PENDING, 0, 0, 0, -1]);
  words()[STATUS] = 201;
  words()[REDIRECTED] = 1;
  words()[BODY_LENGTH] = 9;
  bytes("FETCH_BODY").set(pattern(9));
  words()[STATE] = DONE;
  eq("module: an answer is its status and redirect", w.answer(), [DONE, 201, 1, 0]);
  bytes("SMALL").fill(7);
  eq(
    "module: a body past the caller's buffer is refused whole",
    [game.takeSmall(), [...bytes("SMALL")]],
    [-1, [7, 7, 7, 7, 7, 7, 7, 7]],
  );
  eq("module: a body is copied", [game.take(), [...bytes("SCRATCH").subarray(0, 9)]], [9, [...pattern(9)]]);
  eq("module: a body can be read again", game.take(), 9);
  words()[BODY_LENGTH] = 8;
  eq(
    "module: a body that just fits is copied",
    [game.takeSmall(), [...bytes("SMALL")]],
    [8, [...pattern(8)]],
  );
  words()[BODY_LENGTH] = BODY_BYTES;
  eq("module: a body of all of FETCH_BODY is copied", game.take(), BODY_BYTES);
  words()[BODY_LENGTH] = BODY_BYTES + 1;
  eq("module: a length past FETCH_BODY is refused", [game.take(), game.takeLarge()], [-1, -1]);
  words()[BODY_LENGTH] = -1;
  eq("module: a negative length is refused", game.take(), -1);
  words()[STATE] = FAILED;
  words()[FAILURE] = LOST;
  eq("module: a failure is its reason alone", [...w.answer(), game.take()], [FAILED, 0, 0, LOST, -1]);
  eq("module: a URL of 1024 bytes is accepted", [w.get("u".repeat(1024)), words()[URL_LENGTH]], [1, 1024]);
  words()[REQUEST] = 0;
  words()[STATE] = IDLE;
  eq("module: a URL of 1025 bytes is refused", [w.get("u".repeat(1025)), game.lastError()], [0, TOO_LONG]);
  eq("module: a refused call asks for nothing", [words()[REQUEST], game.state()], [0, IDLE]);
  eq("module: a call that is accepted clears the last refusal", [w.get("/"), game.lastError()], [1, 0]);
  words()[REQUEST] = 0;
  words()[STATE] = IDLE;
  eq(
    "module: a POST to a URL of 1025 bytes is refused",
    [w.post("u".repeat(1025), "", pattern(1)), game.lastError(), words()[REQUEST]],
    [0, TOO_LONG, 0],
  );
  eq("module: a content type of 129 bytes is refused", [w.post("/", "t".repeat(129), pattern(1)), game.lastError()], [0, TOO_LONG]);
  eq("module: a body of 16385 bytes is refused", [w.post("/", "", pattern(16385)), game.lastError()], [0, TOO_LONG]);
  for (const [at, length] of [
    [-1, 1],
    [65536, 1],
    [65530, 7],
    [0, -1],
  ]) {
    w.post("u".repeat(1025), "", pattern(1));
    eq(
      `module: a body of ${length} at ${at}, outside the caller's bytes, is refused`,
      [game.post(1, 1, at, length), game.lastError(), words()[REQUEST]],
      [0, BAD_RANGE, 0],
    );
  }
  eq(
    "module: a POST is accepted at every limit, and clears the last refusal",
    [w.post("/p", "t".repeat(128), pattern(16384), 65536 - 16384), game.lastError()],
    [1, 0],
  );
  eq(
    "module: a POST is its word, its lengths and its bytes",
    [
      words()[REQUEST],
      words()[URL_LENGTH],
      words()[TYPE_LENGTH],
      words()[SEND_LENGTH],
      ascii(bytes("FETCH_TYPE")),
      Buffer.compare(bytes("FETCH_SEND"), pattern(16384)),
    ],
    [2, 2, 128, 16384, "t".repeat(128), 0],
  );
}

// ------------------------------------------------------------------ the page
{
  const { game, pump, asks, words, bytes, get, answer } = world({});
  pump.beforeStep();
  eq("page: nothing is asked for until the program asks", [asks.length, game.state()], [0, IDLE]);
  get("session?x=1");
  pump.beforeStep();
  eq("page: a relative URL resolves against the page", asks[0]?.url, "http://page.test/dir/session?x=1");
  eq(
    "page: a GET sends cookies to its own origin alone, and follows redirects",
    { ...asks[0]?.init, signal: undefined },
    { credentials: "same-origin", redirect: "follow" },
  );
  eq("page: a request is taken once", [words()[REQUEST], game.state()], [0, PENDING]);
  eq("page: it gives up after 8 seconds unless told otherwise", timers.at(-1).ms, 8000);
  asks[0].head(200);
  asks[0].send(pattern(5));
  await settle();
  asks[0].send(pattern(4));
  await settle();
  pump.beforeStep();
  eq("page: an answer still arriving is pending", game.state(), PENDING);
  asks[0].end();
  await settle();
  eq("page: an answer waits for the next step", game.state(), PENDING);
  pump.beforeStep();
  eq("page: an answer is done", answer(), [DONE, 200, 0, 0]);
  eq(
    "page: a body is its pieces in order",
    [game.take(), [...bytes("SCRATCH").subarray(0, 9)]],
    [9, [0, 1, 2, 3, 4, 0, 1, 2, 3]],
  );
  eq("page: an answered request's timer and connection are let go", [timers.at(-1).cleared, asks[0].init.signal.aborted], [true, true]);
  words()[STATE] = IDLE;
  pump.beforeStep();
  eq("page: an answer is told once", game.state(), IDLE);

  /** Asks for `url` and answers it in full: a head, `pieces`, and the end of the body unless it has none. */
  const exchange = async (url, status, options, ...pieces) => {
    get(url);
    pump.beforeStep();
    const ask = asks.at(-1);
    ask.head(status, options);
    if (!options.empty) {
      for (const piece of pieces) {
        ask.send(piece);
      }
      ask.end();
    }
    await settle();
    pump.beforeStep();
  };
  await exchange("/missing", 404, {}, pattern(2));
  eq("page: a 404 is an answer, with its body", [...answer(), game.take()], [DONE, 404, 0, 0, 2]);
  await exchange("/none", 204, { empty: true });
  eq("page: a 204 has no bytes", [...answer(), game.take()], [DONE, 204, 0, 0, 0]);
  await exchange("/empty", 200, {});
  eq("page: an empty body has no bytes", [...answer(), game.take()], [DONE, 200, 0, 0, 0]);
  await exchange("/away", 200, { redirected: true });
  eq("page: a followed redirect is told", answer(), [DONE, 200, 1, 0]);
  await exchange("/full", 200, {}, pattern(BODY_BYTES));
  eq(
    "page: a body of exactly FETCH_BODY bytes is given whole",
    [...answer(), game.take(), Buffer.compare(bytes("SCRATCH"), pattern(BODY_BYTES))],
    [DONE, 200, 0, 0, BODY_BYTES, 0],
  );

  get("/over");
  pump.beforeStep();
  asks[6].head(200, { redirected: true });
  asks[6].send(pattern(BODY_BYTES));
  asks[6].send(pattern(1));
  await settle();
  eq("page: one byte more stops the request there", [asks[6].init.signal.aborted, timers.at(-1).cleared], [true, true]);
  pump.beforeStep();
  eq("page: one byte more is FETCH_TOO_LONG, with no body", [...answer(), game.take()], [FAILED, 0, 0, TOO_LONG, -1]);
  eq("page: a failure leaves no status or length behind", [words()[STATUS], words()[BODY_LENGTH]], [0, 0]);

  get("/lost");
  pump.beforeStep();
  asks[7].lose();
  await settle();
  pump.beforeStep();
  eq("page: a request the browser fails is lost", answer(), [FAILED, 0, 0, LOST]);
  eq("page: a lost request's timer is let go", timers.at(-1).cleared, true);

  get("/cut");
  pump.beforeStep();
  asks[8].head(200);
  asks[8].send(pattern(3));
  await settle();
  asks[8].cut();
  await settle();
  pump.beforeStep();
  eq("page: a body cut short is lost, not short", [...answer(), game.take()], [FAILED, 0, 0, LOST, -1]);

  get("/silent");
  pump.beforeStep();
  expire();
  eq("page: a silent server is stopped at the time limit", asks[9].init.signal.aborted, true);
  await settle();
  pump.beforeStep();
  eq("page: a silent server times out", answer(), [FAILED, 0, 0, TIMED_OUT]);

  get("/drip");
  pump.beforeStep();
  asks[10].head(200);
  asks[10].send(pattern(1));
  await settle();
  eq("page: the time limit still runs while a body arrives", timers.at(-1).cleared, false);
  expire();
  eq("page: a body that never ends is stopped at the time limit", asks[10].init.signal.aborted, true);
  await settle();
  pump.beforeStep();
  eq("page: a body that never ends times out", [...answer(), game.take()], [FAILED, 0, 0, TIMED_OUT, -1]);
}

{
  const { game, pump, asks, words, bytes, post, answer } = world({});
  post("/echo", "application/json", pattern(20), 7);
  pump.beforeStep();
  const { init, url } = asks[0] ?? { init: {} };
  eq(
    "page: a POST is its method, its body and its content type alone",
    [url, init.method, [...(init.headers ?? [])], [...(init.body ?? [])], init.credentials, init.redirect],
    ["http://page.test/echo", "POST", [["content-type", "application/json"]], [...pattern(20)], "same-origin", "follow"],
  );
  bytes("FETCH_SEND").fill(0);
  eq("page: a request's bytes are the ones it was made with", [...(init.body ?? [])], [...pattern(20)]);
  words()[STATE] = IDLE;
  post("/echo", "", pattern(0));
  pump.beforeStep();
  eq("page: a POST with no content type sets no header", [...(asks[1]?.init.headers ?? ["none"])], []);
  words()[STATE] = IDLE;
  post("/echo", "text/plain\nx: y", pattern(1));
  pump.beforeStep();
  eq("page: a content type that is not a header's value is refused", [asks.length, ...answer()], [2, FAILED, 0, 0, REFUSED]);
  eq("page: a refusal lets go of what was under way", asks[1]?.init.signal.aborted, true);
  eq("page: a refused request reads as no body", game.take(), -1);
}

// What the program may ask for.
{
  const { game, pump, asks, get } = world({});
  const askedAll = async (urls) => {
    const got = [];
    for (const url of urls) {
      const n = asks.length;
      get(url);
      pump.beforeStep();
      got.push(asks[n]?.url ?? game.failure());
      if (asks.length > n) {
        asks[n].head(200, { empty: true });
      }
      await settle();
      pump.beforeStep();
    }
    return got;
  };
  eq("page: http and https URLs are asked for, whatever their origin", await askedAll(["http://a.test/", "https://b.test/x", "//c.test/y", "", "../up"]), [
    "http://a.test/",
    "https://b.test/x",
    "http://c.test/y",
    "http://page.test/dir/index.html",
    "http://page.test/up",
  ]);
  eq("page: no other scheme is", await askedAll(["ftp://a.test/", "data:text/plain,x", "file:///etc/passwd", "javascript:1", "blob:http://page.test/1"]), [
    REFUSED,
    REFUSED,
    REFUSED,
    REFUSED,
    REFUSED,
  ]);
  eq("page: a URL with a user name or a password is refused", await askedAll(["http://u@a.test/", "http://:p@a.test/"]), [REFUSED, REFUSED]);
  eq("page: text that is no URL is refused", await askedAll(["http://", "http://a b/"]), [REFUSED, REFUSED]);
}
{
  const { pump, asks, get } = world({ base: "https://u:p@game.test/play/v2/" });
  get("session");
  pump.beforeStep();
  eq("page: options.base is what a relative URL resolves against, without its user", asks[0]?.url, "https://game.test/play/v2/session");
}
{
  const here = globalThis.location;
  delete globalThis.location;
  const { game, pump, asks, get } = world({});
  get("/session");
  pump.beforeStep();
  eq("page: a relative URL with nothing to resolve against is refused", [asks.length, game.failure()], [0, REFUSED]);
  get("http://a.test/");
  pump.beforeStep();
  eq("page: a whole URL needs no base", asks[0]?.url, "http://a.test/");
  globalThis.location = here;
}

// The words a program writes itself.
{
  const { pump, asks, words, answer } = world({});
  const forge = (request, lengths) => {
    const w = words();
    w[STATE] = IDLE;
    w[URL_LENGTH] = 0;
    w[TYPE_LENGTH] = 0;
    w[SEND_LENGTH] = 0;
    for (const [word, value] of lengths) {
      w[word] = value;
    }
    w[REQUEST] = request;
    const n = asks.length;
    pump.beforeStep();
    return [asks.length - n, answer()[0], answer()[3]];
  };
  const refused = [0, FAILED, REFUSED];
  for (const [name, word, room] of [
    ["URL", URL_LENGTH, 1024],
    ["content type", TYPE_LENGTH, 128],
    ["request body", SEND_LENGTH, 16384],
  ]) {
    eq(`page: a negative ${name} length is refused`, forge(2, [[word, -1]]), refused);
    eq(`page: a ${name} length past its storage is refused`, forge(2, [[word, room + 1]]), refused);
  }
  eq("page: a request word it does not know is ignored", [forge(3, []), words()[REQUEST], forge(-1, [])], [[0, IDLE, 0], 0, [0, IDLE, 0]]);
}

// One request at a time, whatever the program writes.
for (const [name, deaf] of [
  ["", false],
  [", even from a fetch that ignores its signal", true],
]) {
  const { game, pump, asks, words, bytes, get, answer } = world({}, deaf);
  const force = (url) => {
    words()[STATE] = IDLE;
    get(url);
    pump.beforeStep();
  };
  get("/one");
  pump.beforeStep();
  force("/two");
  eq(`page: a request over another drops the first${name}`, [asks[0].init.signal.aborted, timers.at(-2).cleared, asks.length], [true, true, 2]);
  asks[0].head(200);
  await settle();
  pump.beforeStep();
  eq(`page: a dropped request's failure is not told${name}`, answer(), [PENDING, 0, 0, 0]);
  // Two's body has a piece the pump has not yet looked at when three is asked.
  asks[1].head(200);
  await settle();
  asks[1].send(pattern(BODY_BYTES + 1));
  force("/three");
  await settle();
  pump.beforeStep();
  eq(`page: a dropped request's long body is not told${name}`, answer(), [PENDING, 0, 0, 0]);
  // Three's answer has come, unlooked at, when four is asked.
  asks[2].head(204, { empty: true });
  force("/four");
  await settle();
  pump.beforeStep();
  eq(`page: a dropped request's answer is not told${name}`, answer(), [PENDING, 0, 0, 0]);
  asks[3].head(200);
  asks[3].send(pattern(2));
  asks[3].end();
  await settle();
  // Four has ended, untold, when five is asked.
  force("/five");
  eq(`page: an answer nobody was told is dropped with its request${name}`, answer(), [PENDING, 0, 0, 0]);
  asks[4].head(200);
  asks[4].send(pattern(3));
  asks[4].end();
  await settle();
  pump.beforeStep();
  eq(`page: the last request's answer is the one given${name}`, [...answer(), game.take(), bytes("SCRATCH")[2]], [DONE, 200, 0, 0, 3, 2]);
}

{
  const { pump, asks, get, answer } = world({});
  get("/session");
  pump.beforeStep();
  pump.close();
  eq("page: close() stops the request and its timer", [asks[0].init.signal.aborted, timers.at(-1).cleared], [true, true]);
  await settle();
  pump.beforeStep();
  eq("page: a closed request is not told as lost", answer(), [PENDING, 0, 0, 0]);
  eq(
    "page: close() with nothing under way does nothing",
    thrown(() => {
      pump.close();
      world({}).pump.close();
    }),
    "none",
  );
}

// Memory that grows moves every view of it.
{
  const { game, memory, pump, asks, bytes, get, answer } = world({});
  get("/session");
  pump.beforeStep();
  memory.grow(1);
  asks[0].head(200);
  asks[0].send(pattern(6));
  asks[0].end();
  await settle();
  pump.beforeStep();
  eq("page: memory may grow while a request is under way", [...answer(), game.take(), bytes("SCRATCH")[5]], [DONE, 200, 0, 0, 6, 5]);
}

// The page's own `fetch`, taken as it is when the request is made.
{
  const { pump, get } = world({ fetch: undefined });
  const own = globalThis.fetch;
  const calls = [];
  globalThis.fetch = function (url) {
    calls.push([this === undefined || this === globalThis, url]);
    return new Promise(() => {});
  };
  get("/session");
  pump.beforeStep();
  globalThis.fetch = own;
  eq("page: without options.fetch it is the page's own, called on no object", calls, [[true, "http://page.test/session"]]);
}
{
  const { pump, get, answer } = world({
    fetch: () => {
      throw new Error("no");
    },
  });
  get("/session");
  pump.beforeStep();
  await settle();
  pump.beforeStep();
  eq("page: a fetch that throws is lost", answer(), [FAILED, 0, 0, LOST]);
}

// What `attachFetch` refuses.
{
  const { game, layout, memory } = world(null);
  const attach = (options, changes = {}) => thrown(() => attachFetch({ memory, layout: { ...layout, ...changes } }, options));
  eq("page: it attaches with no options", thrown(() => attachFetch(game)), "none");
  const ctrl = "RangeError: nish: FETCH_CTRL is an Int32Array's layout entry of at least nine words";
  const { at, length } = layout.FETCH_CTRL;
  eq(
    "page: control words it cannot read are refused",
    [undefined, { at: -4, length }, { at: at + 2, length }, { at, length: 8 }, { at: "x", length }].map((FETCH_CTRL) => attach({}, { FETCH_CTRL })),
    [ctrl, ctrl, ctrl, ctrl, ctrl],
  );
  for (const [name, least] of [
    ["FETCH_URL", 0],
    ["FETCH_TYPE", 0],
    ["FETCH_SEND", 0],
    ["FETCH_BODY", BODY_BYTES],
  ]) {
    eq(
      `page: a layout without ${name} is refused`,
      [attach({}, { [name]: undefined }), attach({}, { [name]: null })],
      Array(2).fill(`Error: nish: the module has FETCH_CTRL but not ${name}: build it with nish/host/fetch`),
    );
    const start = layout[name].at;
    eq(
      `page: a ${name} it cannot read is refused`,
      [
        { at: -1, length: BODY_BYTES },
        { at: 0.5, length: BODY_BYTES },
        { at: start, length: 0.5 + BODY_BYTES },
        { at: start, length: least - 1 },
      ].map((entry) => attach({}, { [name]: entry })),
      Array(4).fill(`RangeError: nish: ${name} is a Uint8Array's layout entry of at least ${least} bytes`),
    );
  }
  const base = "TypeError: nish: fetch.base is a whole http: or https: URL";
  eq("page: a base that is no http or https URL is refused", ["/dir/", "ftp://a.test/", "", 5, null].map((b) => attach({ base: b })), [
    base,
    base,
    base,
    base,
    base,
  ]);
  const late = "RangeError: nish: fetch.timeoutMs is a number of milliseconds, 0 to 2147483647";
  eq("page: a time limit no timer keeps is refused", [-1, 2147483648, Number.NaN, "9"].map((timeoutMs) => attach({ timeoutMs })), [late, late, late, late]);
  eq("page: a time limit at either end is taken", [0, 2147483647].map((timeoutMs) => attach({ timeoutMs })), ["none", "none"]);
  const { pump, get } = world({ timeoutMs: 1234 });
  get("/session");
  pump.beforeStep();
  eq("page: options.timeoutMs is the time limit", timers.at(-1).ms, 1234);
}

// ------------------------------------------------ the page's table of parts
{
  // What a part not handed the page's option would ask, off the network.
  globalThis.fetch = () => new Promise(() => {});
  const { game, asks: none, get, answer } = world(null);
  const net = server();
  const parts = await loadParts(game, { fetch: { fetch: net.fetch, timeoutMs: 4321 } });
  get("/session");
  parts.beforeStep();
  eq(
    "parts: a module that keeps FETCH_CTRL is asked for, with the page's options",
    [net.asks[0]?.url, timers.at(-1).ms, none.length],
    ["http://page.test/session", 4321, 0],
  );
  net.asks[0].head(200);
  net.asks[0].send(pattern(3));
  net.asks[0].end();
  await settle();
  parts.beforeStep();
  parts.afterStep();
  eq("parts: its answer is given before a step", [...answer(), game.take()], [DONE, 200, 0, 0, 3]);
  get("/other");
  parts.beforeStep();
  const under = [net.asks[1].init.signal.aborted, timers.at(-1).cleared];
  parts.close();
  eq(
    "parts: closing them stops the request under way, and its timer",
    [under, [net.asks[1].init.signal.aborted, timers.at(-1).cleared]],
    [
      [false, false],
      [true, true],
    ],
  );
}

done();
