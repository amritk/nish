// Saves, reloads and reads back in headless Chromium:
// `node tests/host-save/browser.mjs <game> <gfx> <none> [<runtime>]`. The first
// three are directories with main.wasm and main.mjs: browser-game.ts and
// browser-gfx.ts of tests/link/std_host_save_wasm32, and a nish/host/game
// program with no save in it. The page files are served from the last,
// runtime/ when it is not given. It prints one JSON line:
// `{ value, requested }`, `{ skip }` with no Chromium installed, or `{ error }`.
// tests/gfx/checks/save.js spawns it and says what each answer must be.
import path from "node:path";
import { inChromium } from "../gfx/chromium.js";
import { offscreenCanvas } from "../page-frame/offscreen.mjs";

const HERE = path.join(import.meta.dirname, "..", "..", "runtime");
const [game, gfx, none, runtime = HERE] = process.argv.slice(2).map((dir) => path.resolve(dir));
const BUILDS = { game, gfx, none };

// Both stand-in canvases draw into a texture, the gfx page's below and the game
// page's from tests/page-frame/offscreen.mjs: a software adapter gives a
// headless page no swap chain to show.
const pageOf = (kind) => `<!doctype html><title>${kind}</title><canvas></canvas><script type="module">
// Once held, no frame runs: what is stored after that, a step did not store.
let held = false;
const frames = globalThis.requestAnimationFrame.bind(globalThis);
globalThis.requestAnimationFrame = (run) => frames((at) => held || run(at));
const real = await import("/${kind}/main.mjs");
let exports = null;
const loader = { ...real, load: async (...given) => (exports = await real.load(...given)) };
const standIn = () => {
  let texture = null;
  const context = {
    configure({ device, format, viewFormats = [] }) {
      texture?.destroy();
      const usage = GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC;
      texture = device.createTexture({ size: [canvas.width, canvas.height], format, usage, viewFormats });
    },
    getCurrentTexture: () => texture,
  };
  const canvas = {
    width: 16,
    height: 16,
    tabIndex: 0,
    setAttribute() {},
    getContext: (kind) => (kind === "webgpu" ? context : null),
    addEventListener() {},
    removeEventListener() {},
    focus() {},
  };
  return canvas;
};
let failed = null;
const options = { loader, save: "${kind}", onError: (e) => { failed = String(e?.message ?? e); } };
const url = "/${kind}/main.wasm";
try {
  let running;
  if ("${kind}" === "gfx") {
    const { startGfx } = await import("/runtime/page-gfx.mjs");
    globalThis.ResizeObserver = undefined;
    running = await startGfx(standIn(), url, options);
  } else {
    const { startGame } = await import("/runtime/page-game.mjs");
    (${offscreenCanvas})();
    running = await startGame(document.querySelector("canvas"), url, options);
  }
  globalThis.__page = { exports, hold: () => { held = true; }, stop: () => running.stop(), failed: () => failed };
} catch (e) {
  globalThis.__page = { code: e?.code ?? null, failed: () => String(e?.message ?? e) };
}
</script>`;

// Runs in the top page, so it names nothing outside itself. Each kind of page
// runs in an iframe of this one, which shares its localStorage and can be
// reloaded from here. A step answers when the browser runs it, so the one
// wait below ends on what it waits for or on `failed`.
const play = async (kind) => {
  const frame = document.createElement("iframe");
  const until = async (what, ready) => {
    for (const end = performance.now() + 15000; performance.now() < end; ) {
      if (ready()) {
        return;
      }
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
    throw new Error(`${kind}: ${what} did not come: ${frame.contentWindow.__page?.failed()}`);
  };
  const opened = async () => {
    await until("the page", () => frame.contentWindow?.__page !== undefined);
    const page = frame.contentWindow.__page;
    if (page.failed() !== null) {
      throw Object.assign(new Error(`${kind}: ${page.failed()}`), { code: page.code });
    }
    return page;
  };
  const reload = async () => {
    const before = frame.contentWindow.__page;
    frame.contentWindow.location.reload();
    await until("the reload", () => frame.contentWindow.__page !== undefined && frame.contentWindow.__page !== before);
    return opened();
  };
  const kept = () => localStorage.getItem(`nish:${kind}`);

  frame.src = `/page/${kind}`;
  document.body.append(frame);
  let page = await opened();
  if (kind === "none") {
    page.stop();
    return { kept: kept() };
  }
  const said = { fresh: [page.exports.found(), page.exports.state()] };
  page.exports.putInStep(11);
  await until("the step's save", () => kept() !== null);
  said.step = [kept(), page.exports.state()];
  page = await reload();
  said.afterStep = page.exports.found();
  page.hold();
  page.exports.put(22);
  said.waiting = kept();
  page = await reload();
  said.afterReload = page.exports.found();
  page.hold();
  page.exports.put(33);
  page.stop();
  said.stopped = kept();
  page = await reload();
  said.afterStop = page.exports.found();
  page.stop();
  return said;
};

const run = (kinds) =>
  inChromium({
    route: (pathname) => {
      if (pathname === "/") {
        return { html: "<!doctype html><title>nish/host/save</title><body></body>" };
      }
      const page = /^\/page\/(game|gfx|none)$/.exec(pathname);
      if (page !== null) {
        return { html: pageOf(page[1]) };
      }
      const found = /^\/(runtime|game|gfx|none)\/([\w-]+\.(?:mjs|wasm))$/.exec(pathname);
      return found === null ? null : { file: path.join(found[1] === "runtime" ? runtime : BUILDS[found[1]], found[2]) };
    },
    expression: `(async () => {
      const play = ${play.toString()};
      const said = {};
      for (const kind of ${JSON.stringify(kinds)}) {
        said[kind] = await play(kind).catch((e) => ({ error: e.message, code: e.code ?? null }));
      }
      return said;
    })()`,
  });

// Two browsers, so that what the page with no save asks for is its own. A
// changed runtime is asked only about the pages that save.
const [saves, without] = await Promise.all([run(["game", "gfx"]), runtime === HERE ? run(["none"]) : null]);
process.stdout.write(`${JSON.stringify({ ...saves, without })}\n`, () => process.exit(0));
