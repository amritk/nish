// MANUAL: not run by tests/run.js or CI. A smoke of runtime/page-game.mjs in a
// real Chromium, running the built examples/game-starter page:
//
//   node examples/game-starter/build.mjs
//   node tests/game-page/smoke-manual.cjs examples/game-starter/dist
//
// It needs Playwright and a Chromium it can launch (it installs neither). It
// serves the built directory and opens index.html twice. The first run plays:
// it reads the frame back at the paddle and the ball, holds ArrowLeft and
// checks the paddle moved in the frame and in the module's storage, then
// presses space and checks the ball was served. WebGPU is the browser's own,
// on a CPU adapter, and draws into the texture of
// tests/page-frame/offscreen.mjs, so what it does not see is the browser
// putting that texture on the screen. The second run has `navigator.gpu`
// hidden and checks the page shows how to turn WebGPU on.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..", "..");
const dir = path.resolve(root, process.argv[2] ?? "examples/game-starter/dist");

const TYPES = { ".html": "text/html", ".mjs": "text/javascript", ".wasm": "application/wasm", ".json": "application/json" };

const HIDE_GPU = `Object.defineProperty(Navigator.prototype, "gpu", { get: () => undefined });`;

// The viewport is the game's 320x180 frame at scale 2, so frame pixel (x, y)
// is screen pixel (2x + 1, 2y + 1).
const VIEW = { width: 640, height: 360 };
const PADDLE_WHITE = 0xf0f0f0;
const BALL_YELLOW = 0xffd040;

// The 0xRRGGBB the last frame holds at each point of the game's 320x180 frame.
const PIXELS_AT = async (points) => {
  const bytes = Uint8Array.from(atob(await globalThis.picture()), (c) => c.charCodeAt(0));
  const row = Math.ceil((globalThis.game.presenter.canvas.width * 4) / 256) * 256;
  const blueFirst = navigator.gpu.getPreferredCanvasFormat().startsWith("bgra");
  return points.map(([x, y]) => {
    const at = (y * 2 + 1) * row + (x * 2 + 1) * 4;
    const [a, g, b] = bytes.subarray(at, at + 3);
    return blueFirst ? (b << 16) | (g << 8) | a : (a << 16) | (g << 8) | b;
  });
};

const STATE = () => {
  const s = globalThis.game.module.views().storage;
  return { paddle: s.BALL[4], ballY: s.BALL[1], waiting: s.SCORE[2] };
};

const hex = (n) => n.toString(16).padStart(6, "0");
const frames = (page, n) =>
  page.evaluate((count) => new Promise((r) => {
    const tick = (left) => (left === 0 ? r() : requestAnimationFrame(() => tick(left - 1)));
    tick(count);
  }), n);

const main = async () => {
  if (!fs.existsSync(path.join(dir, "game.wasm"))) {
    console.error(`no game.wasm in ${dir}: run node examples/game-starter/build.mjs first`);
    process.exitCode = 1;
    return;
  }
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const file = path.join(dir, name === "/" ? "index.html" : name);
    if (!file.startsWith(dir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404);
      res.end();
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    res.end(fs.readFileSync(file));
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const { WEBGPU_FLAGS } = await import("../gfx/chromium.js");
  const { offscreenCanvas } = await import("../page-frame/offscreen.mjs");
  const browser = await chromium.launch({
    args: [...WEBGPU_FLAGS, "--autoplay-policy=no-user-gesture-required"],
  });
  let failed = false;
  const report = (what, ok) => {
    console.log(`${ok ? "ok" : "NOT OK"}  ${what}`);
    failed = failed || !ok;
  };
  const open = async (name, init) => {
    console.log(`## ${name}`);
    const page = await browser.newPage({ viewport: VIEW });
    page.on("console", (m) => console.log(`console: ${m.text()}`));
    page.on("pageerror", (e) => report(`the page threw ${e}`, false));
    await page.addInitScript(init);
    await page.goto(url);
    return page;
  };

  const page = await open("WebGPU", offscreenCanvas);
  await page.waitForFunction(() => typeof globalThis.game?.stop === "function", null, { timeout: 15000 });
  const read = async (points) => {
    await frames(page, 3);
    return page.evaluate(PIXELS_AT, points);
  };
  const start = await page.evaluate(STATE);
  const paddleX = Math.round(start.paddle);
  const [paddle, ball] = await read([[paddleX, 166], [paddleX, 159]]);
  report(`frame: the paddle at (${paddleX}, 166) is ${hex(paddle)}, want ${hex(PADDLE_WHITE)}`, paddle === PADDLE_WHITE);
  report(`frame: the waiting ball at (${paddleX}, 159) is ${hex(ball)}, want ${hex(BALL_YELLOW)}`, ball === BALL_YELLOW);

  await page.keyboard.down("ArrowLeft");
  await page.waitForTimeout(300);
  await page.keyboard.up("ArrowLeft");
  const moved = await page.evaluate(STATE);
  report(`storage: ArrowLeft held 300 ms moved the paddle ${start.paddle} -> ${moved.paddle.toFixed(1)}`, moved.paddle < start.paddle - 40);
  const left = Math.round(moved.paddle);
  const [after, old] = await read([[left, 166], [paddleX + 20, 166]]);
  report(`frame: the paddle is now at ${left} (${hex(after)}), gone from ${paddleX + 20} (${hex(old)})`, after === PADDLE_WHITE && old !== PADDLE_WHITE);

  await page.keyboard.press(" ");
  await frames(page, 10);
  const served = await page.evaluate(STATE);
  report(`storage: space served the ball (waiting ${start.waiting} -> ${served.waiting}, y ${start.ballY} -> ${served.ballY.toFixed(1)})`, served.waiting === 0 && served.ballY < start.ballY);
  const rates = await page.evaluate(async () => {
    await new Promise((r) => setTimeout(r, 1000));
    return { fps: Math.round(globalThis.game.fps), refreshHz: Math.round(globalThis.game.refreshHz), running: globalThis.game.running };
  });
  report(`the game still runs: fps ${rates.fps}, refreshHz ${rates.refreshHz}`, rates.running);
  await page.evaluate(() => globalThis.game.stop());
  await page.close();

  const without = await open("navigator.gpu hidden", HIDE_GPU);
  await without.waitForSelector("main h1, main h2");
  const shown = await without.evaluate(() => ({
    title: document.querySelector("main h1, main h2").textContent,
    canvas: document.querySelector("canvas") !== null,
    game: globalThis.game !== undefined,
  }));
  report(`help: the page says "${shown.title}" in the game's place`, shown.title.includes("WebGPU") && !shown.canvas && !shown.game);
  await without.close();
  await browser.close();
  server.close();
  process.exitCode = failed ? 1 : 0;
};

main();
