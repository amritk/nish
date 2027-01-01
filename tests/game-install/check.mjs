// The starter game's install, in a real browser: headless Chromium opens what
// examples/game-starter/build.mjs wrote, says whether it may be installed, and
// plays it with the server stopped. Run by `node tests/run.js game-install` with
// the directory that holds the builds and a package.json that `playwright`
// resolves from:
//
//   first/    the starter with one more file, whose name an address has to escape
//   second/   the same files with another title and another memory size
//   bare/     the starter built with --no-install
//
// It prints `ok <name>` or `not ok <name>\t<detail>` a check, then `checks: N`,
// and exits 0 only when every check passed.
import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { WEBGPU_FLAGS } from "../gfx/chromium.js";
import { offscreenCanvas } from "../page-frame/offscreen.mjs";

const dir = path.resolve(process.argv[2]);
const { chromium } = createRequire(path.resolve(process.argv[3]))("playwright");

/** The file both builds have beside the starter's own, as a page may write its address. */
const EXTRA = ["./levels/one@2x%20%231.txt", "./levels/one%402x%20%231.txt"];

/** How long a wait on the browser may take before its check fails. */
const PATIENCE_MS = 10000;
/** The whole run's limit, below the one tests/run.js gives it. */
const RUN_MS = 180000;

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
};

const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

/**
 * A static server whose directory can change, as a deploy changes it. `missing`
 * names a file it answers 404 for, `held` is a promise that game.wasm waits for,
 * and `/data` is a request the build does not hold. Every request's path is in
 * `asked`.
 */
const serve = async (build) => {
  // A long life in the browser's own cache, so that a worker which reads through it is caught.
  const site = { build, missing: "", held: undefined, asked: [], caching: "max-age=3600" };
  const server = http.createServer(async (req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://localhost").pathname.slice(1)) || "index.html";
    site.asked.push(name);
    if (name === "data") {
      res.writeHead(200, { "content-type": "text/plain" }).end(`${req.method} ${site.asked.length}`);
      return;
    }
    const file = path.join(dir, site.build, name);
    if (name === "game.wasm") {
      await site.held;
    }
    if (name === site.missing || !fs.existsSync(file)) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "text/plain", "cache-control": site.caching });
    res.end(fs.readFileSync(file));
  });
  await new Promise((up) => server.listen(0, "127.0.0.1", up));
  const { port } = server.address();
  site.url = `http://localhost:${port}/`;
  site.port = port;
  site.stop = () =>
    new Promise((down) => {
      server.close(down);
      server.closeAllConnections();
    });
  return site;
};

const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const wasmOf = (build) => sha256(fs.readFileSync(path.join(dir, build, "game.wasm")));
const titleOf = (build) => /<title>(.*)<\/title>/.exec(fs.readFileSync(path.join(dir, build, "index.html"), "utf8"))[1];

const contexts = [];
/**
 * A profile of its own, on disk: Chromium installs nothing from an incognito one,
 * which newContext gives. The window is small because a runner draws in software,
 * and Chromium does not look for a new sw.js while drawing keeps it busy.
 */
const profile = async (name, options = {}) => {
  const at = path.join(dir, `profile-${name}`);
  fs.rmSync(at, { recursive: true, force: true });
  const context = await chromium.launchPersistentContext(at, {
    channel: "chromium",
    headless: true,
    viewport: { width: 160, height: 160 },
    ...options,
    args: [...WEBGPU_FLAGS, ...(options.args ?? [])],
  });
  await context.addInitScript(offscreenCanvas);
  context.setDefaultTimeout(PATIENCE_MS);
  contexts.push(context);
  return context;
};

/** `page.evaluate` with an end: it has no timeout of its own, and one on a page that never settles waits for good. */
const evaluate = (page, run, arg) => {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("the page gave no answer")), 2 * PATIENCE_MS);
  });
  return Promise.race([page.evaluate(run, arg), late]).finally(() => clearTimeout(timer));
};

/** Opens the game and says which build it is and whether it plays: a served ball moves the picture. */
const play = async (page, url) => {
  const errors = [];
  const heard = (error) => errors.push(String(error));
  page.on("pageerror", heard);
  try {
    await page.goto(url).catch(heard);
    await page.waitForFunction(() => globalThis.game !== undefined);
    const title = await page.title();
    const wasm = await evaluate(page, async () => {
      const bytes = await (await fetch("./game.wasm")).arrayBuffer();
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      return [...hash].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    });
    const picture = () => evaluate(page, () => globalThis.picture());
    const before = await picture();
    await page.keyboard.press("Space");
    let moved = false;
    for (let i = 0; i < 20 && !moved; i++) {
      moved = before !== (await picture());
    }
    return { title, wasm, moved, errors };
  } catch (error) {
    return { error: String(error), errors };
  } finally {
    page.off("pageerror", heard);
  }
};
const plays = (seen, build) =>
  seen.title === titleOf(build) && seen.wasm === wasmOf(build) && seen.moved && seen.errors.length === 0;

/** The page's worker: resolves to its state once `want` of its registration holds, or to what it was at the end. */
const worker = (page, want) =>
  evaluate(
    page,
    async ([wanted, ms]) => {
      const end = Date.now() + ms;
      for (;;) {
        const registration = await navigator.serviceWorker?.getRegistration();
        const now = {
          active: registration?.active?.state,
          waiting: registration?.waiting?.state,
          installing: registration?.installing?.state,
          controlled: Boolean(navigator.serviceWorker?.controller),
          stores: "caches" in globalThis ? (await caches.keys()).sort() : [],
        };
        const there = { active: now.active === "activated", waiting: now.waiting === "installed", idle: now.installing === undefined }[wanted];
        if (there || Date.now() > end) {
          return now;
        }
        await new Promise((next) => setTimeout(next, 50));
      }
    },
    [want, PATIENCE_MS]
  );

/** Has the browser look for a new sw.js, and resolves once it has read it. */
const lookForBuild = (page) =>
  evaluate(page, async () => void (await (await navigator.serviceWorker.getRegistration()).update()));

const watchdog = setTimeout(() => {
  console.log(`not ok the run finished\tnot within ${RUN_MS} ms`);
  // Chromium leaves with its pipe when this process exits.
  process.exit(1);
}, RUN_MS);
try {
  // --- A first visit, and what Chromium says of installing -----------------
  const site = await serve("first");
  const context = await profile("main");
  const page = context.pages()[0];
  const online = await play(page, site.url);
  check("the game plays from its server", plays(online, "first"), online);
  const first = await worker(page, "active");
  check("the first visit stores the build, in one store", first.active === "activated" && first.stores.length === 1, first);

  const devtools = await context.newCDPSession(page);
  const { installabilityErrors } = await devtools.send("Page.getInstallabilityErrors");
  check("Chromium reports the page installable", installabilityErrors.length === 0, installabilityErrors);
  const { errors, manifest } = await devtools.send("Page.getAppManifest");
  check(
    "Chromium reads the manifest with no error: full screen, either way up, its scope the page's directory",
    errors.length === 0 &&
      manifest?.display === "kFullscreen" &&
      manifest.scope === site.url &&
      manifest.startUrl === site.url,
    { errors, manifest }
  );

  // --- Requests the build does not hold -------------------------------------
  await page.goto(site.url);
  site.asked.length = 0;
  const asked = await evaluate(page, async () => {
    const text = async (init) => (await fetch("./data", init)).text();
    await fetch("./game.wasm", { method: "POST" });
    return [await text({ cache: "no-store" }), await text({ cache: "no-store" })];
  });
  check(
    "a request for anything else goes to the server each time, and so does a POST to a kept file",
    /^GET \d+$/.test(asked[0]) && /^GET \d+$/.test(asked[1]) && asked[1] !== asked[0] && site.asked.includes("game.wasm"),
    { asked, server: site.asked }
  );

  // --- A new build ------------------------------------------------------------
  // The browser asks for sw.js again on a navigation. What answers that one is the
  // build before; the next opening is the new build whole.
  site.build = "second";
  site.missing = "manifest.webmanifest";
  site.asked.length = 0;
  await page.goto(site.url);
  // The browser looks for a new sw.js when it likes after an opening, so it is asked to.
  await lookForBuild(page);
  const refused = await worker(page, "idle");
  const kept = await play(page, site.url);
  const afterFailure = await worker(page, "active");
  check(
    "a build whose files do not all arrive leaves the one before it playing, and stores nothing",
    site.asked.includes("manifest.webmanifest") &&
      refused.installing === undefined &&
      refused.waiting === undefined &&
      plays(kept, "first") &&
      JSON.stringify(afterFailure.stores) === JSON.stringify(first.stores),
    { refused, kept, afterFailure }
  );

  site.missing = "";
  const reloaded = await play(page, site.url);
  const both = await worker(page, "waiting");
  check(
    "the load that finds a new build plays the old one whole, and stores the new one beside it",
    plays(reloaded, "first") && both.waiting === "installed" && both.stores.length === 2,
    { reloaded, both }
  );

  // Two tabs: a new build may not take the files from under the other one.
  const other = await context.newPage();
  const beside = await play(other, site.url);
  check("a second tab opens the build the first is playing", plays(beside, "first"), beside);
  await other.close();

  // A tab whose question to its worker is lost.
  const unheard = await context.newPage();
  await unheard.addInitScript(() => {
    const send = ServiceWorker.prototype.postMessage;
    ServiceWorker.prototype.postMessage = function (message, ...rest) {
      if (message !== "hand over") {
        send.call(this, message, ...rest);
      }
    };
  });
  const unanswered = await play(unheard, site.url);
  check("an opening whose worker does not answer plays the build it had", plays(unanswered, "first"), unanswered);
  await unheard.close();

  // What another game at the same origin keeps, by the name its own worker would give it.
  const neighbour = `game-starter ${site.url}other/ 0`;
  await evaluate(page, async (name) => void (await caches.open(name)), neighbour);
  const next = await play(page, site.url);
  const after = await worker(page, "active");
  check("the next opening plays the new build", plays(next, "second"), next);
  check(
    "the old build's store is gone, and another game's at the same origin is left",
    after.stores.length === 2 &&
      after.stores.includes(neighbour) &&
      !after.stores.includes(first.stores[0]) &&
      after.waiting === undefined,
    after
  );

  // --- No network ---------------------------------------------------------------
  await site.stop();
  const offline = await play(page, site.url);
  check("the game plays with its server stopped", plays(offline, "second"), offline);
  const named = await play(page, `${site.url}index.html?from=home`);
  check("it opens by index.html and with a query as well, with its server stopped", plays(named, "second"), named);
  const fresh = await context.newPage();
  const again = await play(fresh, site.url);
  check("a new tab plays with the server stopped", plays(again, "second"), again);
  const extra = await evaluate(fresh, (names) => Promise.all(names.map(async (name) => (await fetch(name)).text())), EXTRA)
    .catch(String);
  check("a file is kept under every way its address may be written", extra.toString() === "kept\n,kept\n", extra);
  await context.close();

  // --- Builds that follow each other closely ----------------------------------------
  const quick = await serve("first");
  // Only the store may answer once the server has stopped, not the browser's own cache.
  quick.caching = "no-store";
  const quickly = await profile("quick");
  const quickPage = quickly.pages()[0];
  await quickPage.goto(quick.url);
  const alone = await worker(quickPage, "active");
  // From the second opening on, the worker is the page's own, and a new build waits.
  await quickPage.goto(quick.url);
  quick.build = "second";
  await lookForBuild(quickPage);
  const waits = await worker(quickPage, "waiting");
  // The build being played is published again, which has its store's name.
  quick.build = "first";
  quick.missing = "manifest.webmanifest";
  await lookForBuild(quickPage);
  const back = await worker(quickPage, "idle");
  check(
    "going back to the build being played keeps its store when a file does not arrive",
    alone.stores.length === 1 && waits.stores.length === 2 && JSON.stringify(back.stores) === JSON.stringify(waits.stores),
    { alone, waits, back }
  );
  quick.missing = "";

  // A third build: the first with another title, still arriving when the second takes over.
  const third = path.join(dir, "third");
  fs.rmSync(third, { recursive: true, force: true });
  fs.cpSync(path.join(dir, "first"), third, { recursive: true });
  const edit = (name, from, to) => {
    const file = path.join(third, name);
    fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(from, to));
  };
  edit("index.html", /<title>.*<\/title>/, "<title>third build</title>");
  edit("sw.js", 'const BUILD = "', 'const BUILD = "3');
  let arrive;
  quick.held = new Promise((done) => {
    arrive = done;
  });
  quick.build = "third";
  await lookForBuild(quickPage);
  const overtaken = await play(quickPage, quick.url);
  const during = await worker(quickPage, "active");
  check(
    "a build that waits takes over while the next one arrives",
    plays(overtaken, "second") && during.installing === "installing",
    { overtaken, during }
  );
  arrive();
  await worker(quickPage, "waiting");
  const last = await play(quickPage, quick.url);
  const settled = await worker(quickPage, "active");
  await quick.stop();
  const lastOffline = await play(quickPage, quick.url);
  check(
    "and the next one then plays with its server stopped, from the only store left",
    plays(last, "third") && plays(lastOffline, "third") && settled.stores.length === 1,
    { last, settled, lastOffline }
  );
  await quickly.close();

  // --- When the worker or its store is missing --------------------------------------
  const loose = await serve("first");
  // Every file the worker does not answer has to be asked for, not found in the browser's cache.
  loose.caching = "no-store";
  const loosely = await profile("loose");
  const loosePage = loosely.pages()[0];
  loose.missing = "sw.js";
  const unregistered = await play(loosePage, loose.url);
  check(
    "the game plays when its worker cannot be registered",
    plays(unregistered, "first") && loose.asked.includes("sw.js"),
    unregistered
  );
  loose.missing = "";
  await loosePage.goto(loose.url);
  await worker(loosePage, "active");
  await evaluate(loosePage, async () => Promise.all((await caches.keys()).map((name) => caches.delete(name))));
  loose.asked.length = 0;
  const emptied = await play(loosePage, loose.url);
  check(
    "a browser that has dropped the store gets the game from its server",
    plays(emptied, "first") && loose.asked.includes("game.wasm"),
    { emptied, asked: loose.asked }
  );
  await loosely.close();
  await loose.stop();

  // --- Where there is no worker ---------------------------------------------------
  const bare = await serve("bare");
  const plain = await profile("bare");
  const barePage = plain.pages()[0];
  const without = await play(barePage, bare.url);
  const none = await evaluate(barePage, async () => (await navigator.serviceWorker.getRegistrations()).length);
  check(
    "a build with --no-install plays, has no worker and registers none",
    plays(without, "bare") &&
      none === 0 &&
      !bare.asked.some((name) => /^(sw|register)\./.test(name)) &&
      !["sw.js", "sw.mjs", "register.mjs"].some((name) => fs.existsSync(path.join(dir, "bare", name))),
    { without, none, asked: bare.asked }
  );
  await plain.close();
  await bare.stop();

  // An address that is neither HTTPS nor this machine by name: a phone on the local network.
  const lan = await serve("first");
  const insecure = await profile("lan", { args: ["--host-resolver-rules=MAP game.test 127.0.0.1"] });
  const warnings = [];
  const lanPage = insecure.pages()[0];
  lanPage.on("console", (message) => warnings.push(message.text()));
  await lanPage.goto(`http://game.test:${lan.port}/`);
  await lanPage.waitForSelector("main h1, main h2");
  const shown = await evaluate(lanPage, () => ({
    secure: isSecureContext,
    help: document.querySelector("main").textContent,
    canvas: document.querySelector("canvas") !== null,
    game: globalThis.game !== undefined,
  }));
  check(
    "over plain HTTP, where a browser has no WebGPU, the page says so in the game's place, and asks for no worker",
    !shown.secure &&
      shown.help.includes("https://") &&
      !shown.canvas &&
      !shown.game &&
      !lan.asked.includes("sw.js") &&
      !warnings.some((text) => text.includes("offline")),
    { shown, warnings, asked: lan.asked }
  );
} catch (error) {
  check("the run finished", false, String(error?.stack ?? error).replaceAll("\n", " | "));
} finally {
  clearTimeout(watchdog);
  for (const context of contexts) {
    await context.close().catch(() => {});
  }
}
console.log(`checks: ${checks}`);
process.exit(failed === 0 ? 0 : 1);
