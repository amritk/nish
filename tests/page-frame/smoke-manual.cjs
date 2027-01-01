// MANUAL: not run by tests/run.js or CI. A smoke of runtime/page-frame.mjs in
// a real Chromium, for a change to the presenter to be tried with:
//
//   node tests/page-frame/smoke-manual.cjs
//
// It needs Playwright and a Chromium it can launch (it installs neither). It
// presents an 8x4 test pattern on a 64x48 canvas, reads the frame WebGPU drew
// back from the texture of offscreen.mjs, and prints the pixels it expected
// and found at the centre of each pattern cell, plus the letterbox. What it
// does not see is the browser putting that texture on the screen. The run then
// destroys its device, checks that `onLost` hears of it, and starts again on the
// same canvas. A second run hides `navigator.gpu` and checks that the start is
// refused with a reason.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..", "..");

const PAGE = `<!doctype html>
<html><body style="margin:0">
<canvas id="screen" class="frame" width="64" height="48"></canvas>
<script type="module">
import { createPresenter, runFixedStep } from "/runtime/page-frame.mjs";

// 8x4, each cell a known colour: the hues, then greys and mixes.
const colours = [
  0xff0000, 0x00ff00, 0x0000ff, 0xffffff, 0x000000, 0x808080, 0x123456, 0xffff00,
  0x00ffff, 0xff00ff, 0x400000, 0x004000, 0x000040, 0xc0c0c0, 0xabcdef, 0x0f0f0f,
  0x7f7f7f, 0xfedcba, 0x010203, 0xa0a0a0, 0x33cc33, 0xcc3333, 0x3333cc, 0x999999,
  0xf0f0f0, 0x20e020, 0xe02020, 0x2020e0, 0x0a0b0c, 0x55aa55, 0xaa55aa, 0x5555aa,
];
const pixels = Int32Array.from(colours);

// The pixels of the last frame: what WebGPU drew.
window.read = async () => {
  const data = Uint8Array.from(atob(await globalThis.picture()), (c) => c.charCodeAt(0));
  const blueFirst = navigator.gpu.getPreferredCanvasFormat().startsWith("bgra");
  const at = (x, y) => {
    const [a, g, b] = data.subarray(y * 256 + x * 4);
    return blueFirst ? (b << 16) | (g << 8) | a : (a << 16) | (g << 8) | b;
  };
  // 64x48 holding 8x4 at scale 8: 64x32, with 8 rows of black above and below.
  const cells = [];
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 8; x++) {
      cells.push(at(x * 8 + 4, 8 + y * 8 + 4));
    }
  }
  return { cells, border: [at(0, 0), at(30, 3), at(63, 47)] };
};

// The presenter's own device, kept so a run can lose it.
let device = null;
if (navigator.gpu) {
  const requestDevice = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = async function (descriptor) {
    device = await requestDevice.call(this, descriptor);
    return device;
  };
}

let presenter = null;
const losses = [];

window.start = async () => {
  try {
    presenter = await createPresenter(document.getElementById("screen"), {
      onLost: (error) => losses.push(error.message),
    });
  } catch (error) {
    return { refused: { code: error.code, reason: error.reason, message: error.message } };
  }
  presenter.present(pixels, 8, 4);
  return { expected: colours };
};

window.loseDevice = async () => {
  device.destroy();
  await new Promise((r) => setTimeout(r, 50));
  presenter.present(pixels, 8, 4);
  return losses.slice();
};

window.runLoop = async () => {
  let renders = 0;
  let steps = 0;
  const loop = runFixedStep({
    stepsPerSecond: 60,
    step: () => steps++,
    render: () => {
      renders++;
      presenter.present(pixels, 8, 4);
    },
  });
  await new Promise((r) => setTimeout(r, 1500));
  loop.stop();
  const result = { renders, steps, refreshHz: Math.round(loop.refreshHz), fps: Math.round(loop.fps) };
  return result;
};
window.ready = true;
</script></body></html>`;

const HIDE_GPU = `Object.defineProperty(Navigator.prototype, "gpu", { get: () => undefined });`;

const hex = (n) => n.toString(16).padStart(6, "0");

const main = async () => {
  const { WEBGPU_FLAGS } = await import("../gfx/chromium.js");
  const { offscreenCanvas } = await import("./offscreen.mjs");
  const runs = [
    { name: "WebGPU", init: offscreenCanvas, hidden: false },
    { name: "navigator.gpu hidden", init: HIDE_GPU, hidden: true },
  ];
  const server = http.createServer((req, res) => {
    if (req.url === "/") {
      res.writeHead(200, { "content-type": "text/html" });
      res.end(PAGE);
      return;
    }
    if (req.url === "/runtime/page-frame.mjs") {
      res.writeHead(200, { "content-type": "text/javascript" });
      res.end(fs.readFileSync(path.join(root, "runtime", "page-frame.mjs")));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch({ args: WEBGPU_FLAGS });
  let failed = false;
  for (const run of runs) {
    const page = await browser.newPage();
    const logs = [];
    page.on("console", (m) => logs.push(m.text()));
    page.on("pageerror", (e) => logs.push(String(e)));
    await page.addInitScript(run.init);
    await page.goto(url);
    await page.waitForFunction(() => window.ready === true);
    const started = await page.evaluate(() => window.start());
    console.log(`## ${run.name}`);
    if (started.refused !== undefined) {
      const { code, reason, message } = started.refused;
      console.log(`refused: ${code}, ${reason}: ${message}`);
      failed = failed || code !== "no-adapter" || reason === undefined || (run.hidden && reason !== "no-webgpu");
      console.log("");
      await page.close();
      continue;
    }
    failed = failed || run.hidden;
    const shot = await page.evaluate(() => window.read());
    const mismatched = shot.cells.filter((c, i) => c !== started.expected[i]).length;
    const borderBlack = shot.border.every((p) => p === 0);
    console.log(`frame: ${32 - mismatched}/32 cells match; letterbox black: ${borderBlack}`);
    console.log(`  expected ${started.expected.map(hex).join(" ")}`);
    console.log(`  read     ${shot.cells.map(hex).join(" ")}`);
    failed = failed || mismatched !== 0 || !borderBlack;
    const loop = await page.evaluate(() => window.runLoop());
    console.log(`loop over 1.5 s: ${loop.renders} renders, ${loop.steps} steps, refreshHz ${loop.refreshHz}, fps ${loop.fps}`);
    const lost = await page.evaluate(() => window.loseDevice());
    console.log(`after the device is destroyed, onLost: ${lost.join(" | ")}`);
    failed = failed || lost.length !== 1;
    await page.evaluate(() => window.start());
    const again = (await page.evaluate(() => window.read())).cells.filter((c, i) => c === started.expected[i]).length;
    console.log(`started again on the same canvas: ${again}/32 cells match`);
    failed = failed || again !== 32;
    if (logs.length > 0) {
      console.log(`console: ${logs.join(" | ")}`);
    }
    console.log("");
    await page.close();
  }
  await browser.close();
  server.close();
  process.exitCode = failed ? 1 : 0;
};

main();
