// `nish/host/fetch` end to end: the wasm game of
// tests/link/std_host_fetch_wasm32/page-game.ts, runtime/page-fetch.mjs over
// Node's own `fetch`, and the `nish/net/http-server` of server.ts.txt on
// loopback. The arguments are the directory of `game.wasm` and its loader, and
// the server's binary. Prints `ok <name>` or `not ok <name>\t<detail>` a check,
// then `checks: N`; tests/run.js's `host-fetch` section pins the count.
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { attachFetch } from "../../../runtime/page-fetch.mjs";

const [dir, serverFile] = process.argv.slice(2);

const PENDING = 1;
const DONE = 2;
const FAILED = 3;
const TOO_LONG = 1;
const TIMED_OUT = 6;
const LOST = 7;
/** Longer than any answer here takes on a loaded machine; every wait ends at it. */
const DEADLINE_MS = 20000;
/** The longest the run may take, under the 240 s its caller allows. */
const RUN_MS = 120000;

let count = 0;
let failed = 0;
const eq = (name, got, want) => {
  const [g, w] = [JSON.stringify(got), JSON.stringify(want)];
  count++;
  if (g === w) {
    console.log(`ok ${name}`);
  } else {
    failed++;
    console.log(`not ok ${name}\tgot ${g}, want ${w}`);
  }
};

const server = spawn(serverFile, [], { stdio: ["ignore", "pipe", "inherit"] });
process.on("exit", () => server.kill("SIGKILL"));
setTimeout(() => {
  console.log(`not ok the run finished\tnot within ${RUN_MS} ms`);
  process.exit(1);
}, RUN_MS).unref();
const closed = new Promise((resolve) => server.on("close", (status) => resolve(status)));
const port = await new Promise((resolve, reject) => {
  const late = setTimeout(() => reject(new Error("the server printed no port")), DEADLINE_MS);
  let out = "";
  server.stdout.on("data", (chunk) => {
    out += chunk;
    if (out.includes("\n")) {
      clearTimeout(late);
      resolve(Number(out.split("\n")[0]));
    }
  });
  server.on("error", reject);
});
const origin = `http://127.0.0.1:${port}`;

const loader = await import(pathToFileURL(path.join(dir, "game.mjs")).href);
const game = loader.loadSync(readFileSync(path.join(dir, "game.wasm")), {});
const bytes = (name) => new Uint8Array(game.memory.buffer, game.layout[name].at, game.layout[name].length);
const text = (value) => bytes("TEXT").set(new TextEncoder().encode(value));

/** Steps the game until its request ends, and tells how it did. */
const ended = async (pump) => {
  const until = Date.now() + DEADLINE_MS;
  pump.beforeStep();
  while (game.state() === PENDING && Date.now() < until) {
    await pause(2);
    pump.beforeStep();
  }
  const { state, status, failure, redirected, take } = game;
  const answer = { state: state(), status: status(), failure: failure(), redirected: Boolean(redirected()) };
  const length = take();
  return { ...answer, length, body: bytes("SCRATCH").slice(0, Math.max(length, 0)) };
};
const pumpOf = (options) => attachFetch(game, { base: `${origin}/games/one/`, ...options });
const get = (url, options) => {
  text(url);
  game.get(url.length);
  return ended(pumpOf(options));
};
const outcome = ({ body, ...rest }) => rest;
const answered = (status, length, redirected = false) => ({ state: DONE, status, failure: 0, redirected, length });
const refused = (failure) => ({ state: FAILED, status: 0, failure, redirected: false, length: -1 });
const string = ({ body }) => new TextDecoder().decode(body);
/** Waits until the server holds no endless answer, or the deadline. */
const letGo = async () => {
  const until = Date.now() + DEADLINE_MS;
  const held = async () => (await fetch(`${origin}/open`)).text();
  let open = await held();
  while (open !== "0" && Date.now() < until) {
    await pause(10);
    open = await held();
  }
  return open;
};

const session = await get("/api/session");
eq("net: a GET is answered with the server's bytes", outcome(session), answered(200, 43));
eq("net: which are the ones it sent", typeof JSON.parse(string(session)), "object");
eq("net: a relative URL climbs from the page's own directory", string(await get("../api/session")), "the games' own session");
eq("net: a 404 is an answer, with its body", outcome(await get("/missing")), answered(404, 12));
eq("net: a 204 has no bytes", outcome(await get("/none")), answered(204, 0));
eq("net: a 200 may have none either", outcome(await get("/empty")), answered(200, 0));

const full = await get("/full");
eq("net: a body of FETCH_BODY bytes is given whole", outcome(full), answered(200, 65536));
eq("net: and in order", full.body.findIndex((byte, i) => byte !== i % 251), -1);
eq("net: one byte more is FETCH_TOO_LONG, not a cut body", outcome(await get("/over")), refused(TOO_LONG));

const type = "application/json";
const sent = '{"name":"ann"}';
text(`/echo${type}`);
bytes("SCRATCH").set(new TextEncoder().encode(sent));
game.post(5, 5 + type.length, 0, sent.length);
const echoed = await ended(pumpOf());
eq("net: a POST carries its body and its content type", [outcome(echoed), string(echoed)], [answered(200, sent.length), sent]);

eq("net: a redirect to another origin is followed, and said", outcome(await get("/away")), answered(200, 43, true));

eq("net: a body with no end is stopped at the byte bound", outcome(await get("/flood")), refused(TOO_LONG));
eq("net: and its connection is let go", await letGo(), "0");
eq(
  "net: one that trickles is stopped at the time limit",
  outcome(await get("/drip", { timeoutMs: 300 })),
  refused(TIMED_OUT),
);
eq("net: and its connection is let go too", await letGo(), "0");

server.kill("SIGTERM");
eq("net: the server ends cleanly", await Promise.race([closed, pause(DEADLINE_MS, "late", { ref: false })]), 0);
eq("net: a server that is gone is FETCH_LOST", outcome(await get("/api/session")), refused(LOST));

console.log(`checks: ${count}`);
process.exit(failed === 0 ? 0 : 1);
