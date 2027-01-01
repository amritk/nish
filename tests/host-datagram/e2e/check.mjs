// The end-to-end check of nish/host/datagram: a headless Chromium page runs a
// built game on runtime/page-game.mjs and exchanges datagrams with the native
// server of server.ts.txt, whose certificate it takes by a pinned hash. Run by
// `node tests/run.js host-datagram-e2e` with the directory that holds the
// builds, `server` and `game/game.{mjs,wasm}`, and a package.json that
// `playwright` resolves from. It prints `ok <name>` or `not ok
// <name>\t<detail>` a check, then `checks: N`, and exits 0 only when every
// check passed. mutants.mjs runs it again with one line of the page half
// changed at a time.
import { spawn } from "node:child_process";
import { createSocket } from "node:dgram";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { WEBGPU_FLAGS } from "../../gfx/chromium.js";
import { offscreenCanvas } from "../../page-frame/offscreen.mjs";
import { mutated } from "./mutant-list.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const runtime = path.join(here, "..", "..", "..", "runtime");
const dir = path.resolve(process.argv[2]);
const { chromium } = createRequire(path.resolve(process.argv[3]))("playwright");
const mutant = process.env.HOST_DATAGRAM_E2E_MUTANT;

// std/host/datagram.wasm32.ts's DATAGRAM_ constants.
const OPEN = 2;
const CLOSED = 3;
const ENDED = 1;
const UNAVAILABLE = 2;
const REFUSED = 3;
const TIMED_OUT = 4;

/** How long a wait on the browser or the server may take before its check fails. */
const PATIENCE_MS = 6000;
/** The whole run's limit, below the one tests/run.js gives it. */
const RUN_MS = 60000;

// Under a mutant the first failure is the answer: the run stops there.
class FirstFailure extends Error {}
let checks = 0;
let failed = 0;
const check = (name, ok, detail) => {
  checks++;
  if (ok) {
    console.log(`ok ${name}`);
    return;
  }
  failed++;
  console.log(`not ok ${name}\t${typeof detail === "string" ? detail : JSON.stringify(detail)}`);
  if (mutant !== undefined) {
    throw new FirstFailure(name);
  }
};

const within = (what, ms, promise) => {
  let timer;
  const late = new Promise((_, fail) => {
    timer = setTimeout(() => fail(new Error(`${what}: nothing within ${ms} ms`)), ms);
  });
  return Promise.race([promise, late]).finally(() => clearTimeout(timer));
};

/** Starts the native server; resolves to it with the port and hash its first line gives. */
const startServer = async () => {
  const child = spawn(path.join(dir, "server"), [], { stdio: ["ignore", "pipe", "inherit"] });
  const server = { child, text: "", exited: new Promise((done) => child.on("exit", (code, signal) => done(code ?? signal))) };
  const first = new Promise((resolve, reject) => {
    child.on("error", reject);
    server.exited.then((status) => reject(new Error(`the server exited with ${status} before its first line`)));
    child.stdout.on("data", (chunk) => {
      server.text += chunk;
      const line = /^(\d+) ([0-9a-f]{64})\n/.exec(server.text);
      if (line !== null) {
        resolve({ port: Number(line[1]), hash: [...Buffer.from(line[2], "hex")] });
      }
    });
  });
  try {
    return Object.assign(server, await within("the server's first line", 10000, first));
  } catch (e) {
    child.kill("SIGKILL");
    throw e;
  }
};

const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".wasm": "application/wasm" };

/** Serves the page, the built game and runtime/'s page files; `localhost` is a secure context. */
const startPages = async () => {
  const files = { "/": path.join(here, "page.html") };
  for (const name of fs.readdirSync(runtime).filter((f) => /^page.*\.mjs$/.test(f))) {
    files[`/runtime/${name}`] = path.join(runtime, name);
  }
  for (const name of ["game.mjs", "game.wasm"]) {
    files[`/game/${name}`] = path.join(dir, "game", name);
  }
  const pumped = mutated(fs.readFileSync(files["/runtime/page-datagram.mjs"], "utf8"), mutant);
  const pages = http.createServer((req, res) => {
    const file = Object.hasOwn(files, req.url) ? files[req.url] : undefined;
    if (file === undefined) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] });
    res.end(req.url === "/runtime/page-datagram.mjs" ? pumped : fs.readFileSync(file));
  });
  await new Promise((up) => pages.listen(0, "127.0.0.1", up));
  return pages;
};

let server;
let browser;
let pages;
let silent;
const watchdog = setTimeout(() => {
  console.log(`not ok the run finished\tnot within ${RUN_MS} ms`);
  server?.child.kill("SIGKILL");
  // Chromium leaves with its pipe when this process exits.
  process.exit(1);
}, RUN_MS);
try {
  pages = await startPages();
  server = await startServer();
  browser = await within("Chromium starts", 30000, chromium.launch({ args: WEBGPU_FLAGS }));
  const page = await browser.newPage();
  await page.addInitScript(offscreenCanvas);
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(String(e)));
  await page.goto(`http://localhost:${pages.address().port}/`);
  await page.waitForSelector("body[data-ready=true]", { state: "attached", timeout: 10000 });
  /** Calls one of page.html's `wire` functions. */
  const wire = (name, ...args) =>
    page.evaluate(([called, given]) => window.wire[called](...given), [name, args]);

  const echo = `https://127.0.0.1:${server.port}/echo`;
  await wire("start", {}, server.hash);
  const opened = await wire("dial", echo, PATIENCE_MS);
  check("a session opens on the pinned certificate hash", opened.state === OPEN, opened);
  check("the largest datagram is what the server takes", opened.maxSize > 1000 && opened.maxSize <= 1200, opened);

  const sizes = [1, 2, 3, 100, 1000, opened.maxSize];
  const back = await wire("echoes", sizes, PATIENCE_MS);
  check("datagrams of 1 byte to the largest come back as they were", back.missing.length === 0 && back.wrong === 0, back);
  // A copy of the last batch's 100 bytes may arrive in the next, as a slow echo's would.
  await wire("repeat", 3);
  const many = await wire("echoes", Array.from({ length: 60 }, (_, i) => 4 + i * 5), PATIENCE_MS);
  check("sixty datagrams of sixty sizes come back as they were", many.missing.length === 0 && many.wrong === 0, many);

  // The network may lose some; a page that sends one a frame loses half and counts them.
  const slow = await wire("slowFrames", 50, 2, 30);
  check("two datagrams a frame arrive from frames of 30 ms", slow.dropped === 0 && slow.came >= slow.sent * 0.9, slow);

  const ended = await wire("order", PATIENCE_MS);
  check(
    "a session the server closes ends with its code",
    ended.state === CLOSED && ended.reason === ENDED && ended.code === 4321,
    ended,
  );

  const again = await wire("dial", echo, PATIENCE_MS);
  const backAgain = again.state === OPEN ? await wire("echoes", [50], PATIENCE_MS) : null;
  check("the module connects again after a close", backAgain?.missing.length === 0, { again, backAgain });
  await wire("hangUp", 77);
  const hungUp = await wire("closed", PATIENCE_MS);
  check("a session the module closes ends", hungUp.state === CLOSED && hungUp.reason === ENDED && hungUp.code === 77, hungUp);
  const heard = new Promise((yes) => {
    const look = () => server.text.includes("\nclosed 77\n") && yes(true);
    server.child.stdout.on("data", look);
    look();
  });
  check(
    "the module's close code reaches the server",
    await within("the close", PATIENCE_MS, heard).catch(() => false),
    server.text,
  );

  const refused = await wire("dial", `https://127.0.0.1:${server.port}/other`, PATIENCE_MS);
  check("a path the server refuses is a refusal", refused.state === CLOSED && refused.reason === REFUSED, refused);

  await wire("start", {}, server.hash.with(0, server.hash[0] ^ 1));
  const unpinned = await wire("dial", echo, PATIENCE_MS);
  check("a certificate that is not the pinned one is refused", unpinned.state === CLOSED && unpinned.reason === REFUSED, unpinned);

  silent = createSocket("udp4");
  await new Promise((up) => silent.bind(0, "127.0.0.1", up));
  await wire("start", { timeoutMs: 500 }, server.hash);
  // Below the browser's own limit on a handshake, so the answer is the page's.
  const unheard = await wire("dial", `https://127.0.0.1:${silent.address().port}/echo`, 2000);
  check("a server that never answers is given up on", unheard.state === CLOSED && unheard.reason === TIMED_OUT, unheard);

  await page.evaluate(() => delete globalThis.WebTransport);
  const without = await wire("dial", echo, PATIENCE_MS);
  check("a browser without WebTransport says so", without.state === CLOSED && without.reason === UNAVAILABLE, without);

  await wire("stop");
  const errors = [...pageErrors, ...(await page.evaluate(() => window.errors))];
  check("the page and the game reported no error", errors.length === 0, errors);
  server.child.kill("SIGTERM");
  const status = await within("the server's exit", PATIENCE_MS, server.exited).catch(String);
  check("the server exits 0 when asked", status === 0, `status ${status}`);
} catch (e) {
  if (!(e instanceof FirstFailure)) {
    failed++;
    console.log(`not ok the run finished\t${String(e?.stack ?? e).replaceAll("\n", " | ")}`);
  }
} finally {
  await browser?.close();
  server?.child.kill("SIGKILL");
  silent?.close();
  pages?.close();
  clearTimeout(watchdog);
}
console.log(`checks: ${checks}`);
process.exit(failed === 0 ? 0 : 1);
