// Runs a wasm module built with `--target wasm32 --host std/gpu/web.ts` in
// headless Chromium over runtime/page-gpu.mjs and reads back the frame it
// presented (WP89 S7). WebGPU comes from SwiftShader, Chromium's CPU adapter, so a
// runner with no GPU draws too. The browser is driven over the DevTools
// protocol with Node's own WebSocket, so the check needs no package: CI's
// ubuntu and macOS images ship Google Chrome, and NISH_CHROMIUM names
// another binary. The page is served from http://127.0.0.1, a secure
// context, which WebGPU requires.
//
// `readCanvas` is the export later stages import; `inChromium` opens any
// served page, as tests/gfx-demos/check.mjs does the demos gallery. Run as a script,
// `node tests/gfx/chromium.js <dir> [entry [--after name] | --gfx [--frames N] [--after name] [--scale R --box WxH] [--page file]]` prints its answer as JSON, so a
// synchronous check in tests/gfx/checks/ can spawn it.
import fs from "node:fs"
import http from "node:http"
import os from "node:os"
import path from "node:path"
import { spawn, spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"

const ROOT = path.resolve(import.meta.dirname, "..", "..")

/**
 * The flags that give a headless Chromium a WebGPU adapter with no GPU.
 * From Chrome 159 SwiftShader answers no adapter unless
 * --enable-unsafe-swiftshader opts in: 159.0.8154.59 gave null without it and
 * `google / swiftshader` with it, and 158 gives the adapter either way.
 */
export const WEBGPU_FLAGS = [
  "--enable-unsafe-webgpu",
  "--enable-features=Vulkan",
  "--enable-unsafe-swiftshader",
  "--use-webgpu-adapter=swiftshader",
]

/** Where a Chromium may be, in the order they are tried after NISH_CHROMIUM. */
const CANDIDATES = [
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
  "/opt/pw-browsers/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]

/** The Chromium binary to run, or null when none is installed. */
export const findChromium = () => {
  const named = process.env.NISH_CHROMIUM
  if (named) {
    return fs.existsSync(named) ? named : null
  }
  for (const c of CANDIDATES) {
    if (path.isAbsolute(c)) {
      if (fs.existsSync(c)) {
        return c
      }
      continue
    }
    const found = spawnSync("sh", ["-c", `command -v ${c}`], {
      encoding: "utf8",
    })
    if (found.status === 0 && found.stdout.trim() !== "") {
      return found.stdout.trim()
    }
  }
  return null
}

const TYPES = {
  ".html": "text/html",
  ".mjs": "text/javascript",
  ".js": "text/javascript",
  ".wasm": "application/wasm",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
}

// The stand-in canvas and the frame read-back both pages share, as source.
const standInSource = `const standIn = (side) => {
  const frame = { texture: null, format: null };
  const context = {
    configure({ device, format, viewFormats = [] }) {
      if (frame.texture !== null) frame.texture.destroy();
      frame.format = format;
      frame.texture = device.createTexture({
        size: [canvas.width, canvas.height],
        format,
        usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        viewFormats,
      });
      frame.device = device;
    },
    getCurrentTexture: () => frame.texture,
  };
  const canvas = {
    width: side,
    height: side,
    label: "",
    setAttribute(name, value) { if (name === "aria-label") canvas.label = value; },
    getContext: (kind) => (kind === "webgpu" ? context : null),
    tabIndex: 0,
    addEventListener() {},
    removeEventListener() {},
    focus() {},
  };
  return { canvas, frame };
};`
const readFrameSource = `const readFrame = async ({ texture, format, device }) => {
  const width = texture.width;
  const height = texture.height;
  const row = Math.ceil((width * 4) / 256) * 256;
  const buffer = device.createBuffer({ size: row * height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
  const encoder = device.createCommandEncoder();
  encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: row }, [width, height]);
  device.queue.submit([encoder.finish()]);
  await buffer.mapAsync(GPUMapMode.READ);
  const bytes = new Uint8Array(buffer.getMappedRange());
  const pixels = [];
  const swap = format === "bgra8unorm";
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * row + x * 4;
      pixels.push(swap ? bytes[at + 2] : bytes[at], bytes[at + 1], swap ? bytes[at] : bytes[at + 2], bytes[at + 3]);
    }
  }
  buffer.unmap();
  return { width, height, pixels };
};`

/**
 * The page: loads `/app/main.wasm` over `/app/main.mjs`, runs `entry`, and
 * reads the frame back into `window.__done`. The program draws into a
 * stand-in canvas whose `webgpu` context presents into a texture the page
 * owns: in a container, Chromium's SwiftShader loses the device as soon as a
 * real canvas context is configured ("A valid external Instance reference no
 * longer exists"), while offscreen textures draw and map. The stand-in takes
 * the calls runtime/page-gpu.mjs makes on a canvas (`width`, `height`,
 * `setAttribute`, `getContext("webgpu")`, `configure`, `getCurrentTexture`),
 * so the host functions run over Chromium's own device, queue and objects;
 * only the canvas, its context and its presentation are stand-ins.
 */
const pageOf = (entry, side, after) => `<!doctype html>
<meta charset="utf-8">
<script type="module">
import { runGpu } from "/runtime/page-gpu.mjs";
import { load } from "/app/main.mjs";
${standInSource}
${readFrameSource}
window.__done = (async () => {
  const { canvas, frame } = standIn(${side});
  const bytes = await (await fetch("/app/main.wasm")).arrayBuffer();
  const run = await runGpu(load, bytes, { canvas, entry: ${JSON.stringify(entry)}${after === null ? "" : `, after: ${JSON.stringify(after)}`} });
  const errors = run.host.errors.entries.map((e) => ({ kind: e.kind, message: e.message }));
  const adapter = run.device !== null;
  const read = frame.texture === null ? { width: 0, height: 0, pixels: [] } : await readFrame(frame);
  run.close();
  return { result: run.result, answered: run.answered, adapter, label: canvas.label, format: frame.format, ...read, errors };
})().catch((error) => ({ error: String((error && error.stack) || error) }));
</script>
`

/**
 * The page of a game over `nish/gfx` (WP89 S8): starts `/app/main.wasm` with
 * runtime/page-gfx.mjs's `startGfx` on the same stand-in canvas, lets the
 * loop draw `frames` frames, reads the last one back and stops the game.
 * The loop draws exactly `frames`: a frame callback that comes due once they
 * are drawn is held until the stop. Without the hold the page's 10 ms poll
 * could wake after one more frame, as raytrace's did 2 runs in 20 (#3122),
 * and read back a frame refined for `frames + 1` samples.
 * With `after`, it then calls that export of the module, before the stop,
 * and answers what it returned as `answered`. The wait for the frames ends
 * at a deadline that grows with `frames`, for a page that stopped drawing.
 * The stand-in also takes the listener and focus calls `startGfx` makes, and
 * the page has no `ResizeObserver`, which observes only a real element.
 * With `box`, `[width, height]` in CSS pixels, the stand-in is laid out at
 * that box, as a canvas a stylesheet sizes, so startGfx sizes it at the
 * box times the page's devicePixelRatio.
 */
const gfxPageOf = (frames, after, frameMs, workers, smash, box = null) => `<!doctype html>
<meta charset="utf-8">
<script type="module">
import { startGfx } from "/runtime/page-gfx.mjs";
import * as loader from "/app/main.mjs";
${standInSource}
${readFrameSource}
globalThis.ResizeObserver = undefined;
window.__done = (async () => {
  const { canvas, frame } = standIn(1);
  const box = ${JSON.stringify(box)};
  if (box !== null) {
    canvas.style = { width: "", height: "" };
    canvas.getBoundingClientRect = () => ({ width: box[0], height: box[1] });
  }
  const failures = [];
  let game;
  // startGfx's loop asks for each frame through requestAnimationFrame.
  const ask = globalThis.requestAnimationFrame.bind(globalThis);
  let hold = true;
  let held = null;
  globalThis.requestAnimationFrame = (f) =>
    ask((t) => {
      if (hold && game !== undefined && game.stats.frames >= ${frames}) held = f;
      else f(t);
    });
  try {
    game = await startGfx(canvas, "/app/main.wasm", { loader, onError: (e) => failures.push(String(e))${workers === null ? "" : `, workers: ${workers}`} });
  } catch (e) {
    if (e && e.code === "no-adapter") return { adapter: false };
    throw e;
  }
  const errors = [];
  game.device.addEventListener("uncapturederror", (e) => errors.push(String(e.error.message)));
  const deadline = performance.now() + 20000 + ${frames} * ${frameMs};
  while (game.stats.frames < ${frames} && game.running && performance.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  if (${smash}) {
    // The smashed stacks trap on a frame past the last one counted.
    hold = false;
    if (held !== null) ask(held);
    const words = new Uint32Array(game.module.memory.buffer);
    for (const stack of game.threads.stacks) words[stack >>> 2] = 0;
    const until = performance.now() + 20000;
    while (game.running && performance.now() < until) await new Promise((resolve) => setTimeout(resolve, 10));
  }
  const stats = { ...game.stats };
  const running = game.running;
  const read = ${smash} || frame.texture === null ? { width: 0, height: 0, pixels: [] } : await readFrame(frame);
  const after = ${JSON.stringify(after)};
  const answered = after === null ? null : String(game.module[after]());
  const pieces = game.module.threads === undefined ? null : Array.from({ length: game.threads.count - 1 }, (_, i) => game.module.threads.pieces(i));
  const memory = game.module.memory.buffer.byteLength;
  game.stop();
  return { adapter: true, ratio: window.devicePixelRatio, running, stats, settings: game.settings, format: frame.format, ...read, answered, errors, failures, threads: game.threads, pieces, memory };
})().catch((error) => ({ error: String((error && error.stack) || error) }));
</script>
`

// The page of tests/ui-pixels/page.ts: gives the program its font, then asks for each
// picture in turn and reads it from both painters, as the `picture` and `gpu` lines
// that tests/ui-pixels/gpu.ts prints. A picture that the GPU painter has not drawn
// after 8 frames was handed back, and has -1 draw calls.
const uiPageOf = (font) => `<!doctype html>
<meta charset="utf-8">
<script type="module">
import { startGfx } from "/runtime/page-gfx.mjs";
import * as loader from "/app/main.mjs";
${standInSource}
${readFrameSource}
globalThis.ResizeObserver = undefined;
const hex = (value, digits) => value.toString(16).padStart(digits, "0");
window.__done = (async () => {
  const { canvas, frame } = standIn(1);
  canvas.style = { width: "", height: "" };
  canvas.getBoundingClientRect = () => ({ width: 320, height: 320 });
  const failures = [];
  let game;
  try {
    game = await startGfx(canvas, "/app/main.wasm", { loader, onError: (e) => failures.push(String(e)) });
  } catch (e) {
    if (e && e.code === "no-adapter") return { adapter: false };
    throw e;
  }
  const errors = [];
  game.device.addEventListener("uncapturederror", (e) => errors.push(String(e.error.message)));
  const storage = () => game.module.views().storage;
  const until = async (done) => {
    const deadline = performance.now() + 20000;
    while (!done() && game.running && performance.now() < deadline) await new Promise((next) => setTimeout(next, 0));
    return done();
  };
  const bytes = Uint8Array.from(${JSON.stringify([...font])});
  storage().FONT.set(bytes);
  storage().TOLD[0] = bytes.length;
  const lines = [];
  const count = (await until(() => storage().TOLD[6] > 0)) ? storage().TOLD[6] : 0;
  for (let at = 1; at <= count; at++) {
    const told = storage().TOLD;
    told[5] = 0;
    told[1] = at;
    if (!(await until(() => storage().TOLD[2] === at || storage().TOLD[5] >= 8))) break;
    const [, , drawn, wide, high] = storage().TOLD;
    const name = game.module.nameOf(at);
    if (wide * high > storage().PIXELS.length) continue;
    const kept = storage().PIXELS.slice(0, wide * high);
    lines.push("picture " + name + " " + wide + " " + high);
    for (let y = 0; y < high; y++) lines.push(Array.from(kept.subarray(y * wide, (y + 1) * wide), (p) => hex(p & 0xffffff, 6)).join(""));
    if (drawn !== at) {
      lines.push("gpu " + name + " " + wide + " " + high + " -1");
      continue;
    }
    const calls = storage().UI_GPU[7];
    const { width, pixels } = await readFrame(frame);
    lines.push("gpu " + name + " " + wide + " " + high + " " + calls);
    for (let y = 0; y < high; y++) {
      const row = pixels.slice(y * width * 4, (y * width + wide) * 4);
      lines.push(row.map((v, i) => (i % 4 === 3 ? "" : hex(v, 2))).join(""));
    }
  }
  const { running } = game;
  game.stop();
  return { adapter: true, running, count, format: frame.format, errors, failures, text: lines.join("\\n") };
})().catch((error) => ({ error: String((error && error.stack) || error) }));
</script>
`

/**
 * Serves `route` on 127.0.0.1: `route(pathname)` answers `{ html }`, `{ file }`
 * or null (a 404), either with `headers` to send with it. Answers the server,
 * its origin and `requested`, every pathname asked for, in order. With
 * `isolated`, every answer carries the headers that make a page cross-origin
 * isolated, as a host serving wasm threads sends them (docs/wp89-gfx.md §21).
 */
const serve = async (route, isolated = false) => {
  const requested = []
  const extra = isolated
    ? { "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp" }
    : {}
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1")
    requested.push(url.pathname)
    const found = route(url.pathname)
    if (found?.html !== undefined) {
      res.writeHead(200, { "content-type": "text/html", ...extra, ...found.headers })
      res.end(found.html)
      return
    }
    if (!found?.file || !fs.existsSync(found.file) || !fs.statSync(found.file).isFile()) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, {
      "content-type": TYPES[path.extname(found.file)] ?? "application/octet-stream",
      ...extra,
      ...found.headers,
    })
    res.end(fs.readFileSync(found.file))
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  return { server, origin: `http://127.0.0.1:${server.address().port}`, requested }
}

/**
 * The route of readCanvas's pages: `html` at /, `runtime/` at /runtime/ and
 * `dir` at /app/. With `pageFile`, that file is served as
 * /runtime/page-gfx.mjs, whatever its own name: a mutant of the page. What it
 * imports is read from beside it, or from `runtime/` when it is not there.
 */
const appRoute =
  (dir, html, pageFile = null) =>
  (pathname) => {
    if (pathname === "/" || pathname === "/index.html") {
      return { html }
    }
    const name = path.basename(pathname)
    if (pathname === `/runtime/${name}`) {
      if (pageFile !== null && name === "page-gfx.mjs") {
        return { file: pageFile }
      }
      const beside = pageFile === null ? null : path.join(path.dirname(pageFile), name)
      return {
        file: beside !== null && fs.existsSync(beside) ? beside : path.join(ROOT, "runtime", name),
      }
    }
    if (pathname === `/app/${name}`) {
      return { file: path.join(dir, name) }
    }
    return null
  }

/** A DevTools connection: `send(method, params, sessionId)` answers the result, `once(event)` the next event of that name. */
const connect = async (url) => {
  const socket = new WebSocket(url)
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true })
    socket.addEventListener("error", () => reject(new Error(`DevTools did not answer at ${url}`)), {
      once: true,
    })
  })
  let next = 1
  const pending = new Map()
  const waiting = new Map()
  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      if (message.error) {
        reject(new Error(`${message.error.message}`))
      } else {
        resolve(message.result)
      }
    } else if (message.method !== undefined && waiting.has(message.method)) {
      const resolve = waiting.get(message.method)
      waiting.delete(message.method)
      resolve(message.params)
    }
  })
  return {
    send: (method, params = {}, sessionId = undefined) =>
      new Promise((resolve, reject) => {
        const id = next++
        pending.set(id, { resolve, reject })
        socket.send(
          JSON.stringify(sessionId === undefined ? { id, method, params } : { id, method, params, sessionId })
        )
      }),
    once: (method) => new Promise((resolve) => waiting.set(method, resolve)),
    close: () => socket.close(),
  }
}

/**
 * Opens `at` (default "/") of `route`, served on 127.0.0.1 (see `serve`),
 * in headless Chromium, with WEBGPU_FLAGS, or with `navigator.gpu` taken
 * away before the page's scripts run when `webgpu` is false (a Chromium that
 * ships WebGPU on, as macOS's does, answers an adapter without the flags, and
 * no launch flag hides the API), and evaluates `expression` once the page has loaded, awaiting the promise it
 * gives. Answers `{ value, requested }` (the expression's value and every
 * pathname the page asked for), `{ skip }` when no Chromium is installed, or
 * `{ error }`. With `isolated`, the page is served cross-origin isolated.
 * With `scale`, the page is shown at that deviceScaleFactor, its
 * devicePixelRatio. With `init`, that script runs in the page before its own
 * scripts do. With `drive` in place of `expression`, the value is what
 * `drive({ send, evaluate, open })` gives: a DevTools call on the page (keys and
 * fingers as the browser itself gets them), an expression's value, and the
 * loading of another path.
 */
export const inChromium = async ({
  route,
  expression,
  at = "/",
  webgpu = true,
  isolated = false,
  scale = null,
  init = null,
  drive = null,
  timeoutMs = 60000,
  chromium = findChromium(),
}) => {
  if (chromium === null) {
    return {
      skip: "no Chromium found (NISH_CHROMIUM, google-chrome or chromium)",
    }
  }
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), "nish-chromium-"))
  const { server, origin, requested } = await serve(route, isolated)
  const browser = spawn(
    chromium,
    [
      "--headless=new",
      "--no-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      `--user-data-dir=${profile}`,
      "--remote-debugging-port=0",
      ...(webgpu ? WEBGPU_FLAGS : []),
      "about:blank",
    ],
    // Its own process group, so the helpers it forks die with it.
    { stdio: ["ignore", "ignore", "pipe"], detached: true }
  )
  let timer = null
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Chromium did not finish in ${timeoutMs} ms`)), timeoutMs)
    })
    const work = (async () => {
      const ws = await new Promise((resolve, reject) => {
        let seen = ""
        browser.stderr.on("data", (chunk) => {
          seen += chunk
          const m = /DevTools listening on (ws:\/\/\S+)/.exec(seen)
          if (m) {
            resolve(m[1])
          }
        })
        browser.on("exit", (code) =>
          reject(new Error(`Chromium exited (${code}) before DevTools listened: ${seen}`))
        )
      })
      const cdp = await connect(ws)
      try {
        const { targetId } = await cdp.send("Target.createTarget", {
          url: "about:blank",
        })
        const { sessionId } = await cdp.send("Target.attachToTarget", {
          targetId,
          flatten: true,
        })
        await cdp.send("Page.enable", {}, sessionId)
        if (!webgpu) {
          await cdp.send(
            "Page.addScriptToEvaluateOnNewDocument",
            {
              source:
                'Object.defineProperty(Navigator.prototype, "gpu", { get: () => undefined, configurable: true })',
            },
            sessionId
          )
        }
        if (init !== null) {
          await cdp.send("Page.addScriptToEvaluateOnNewDocument", { source: init }, sessionId)
        }
        if (scale !== null) {
          await cdp.send(
            "Emulation.setDeviceMetricsOverride",
            { width: 800, height: 600, deviceScaleFactor: scale, mobile: false },
            sessionId
          )
        }
        const send = (method, params = {}) => cdp.send(method, params, sessionId)
        const open = async (to) => {
          const loaded = cdp.once("Page.loadEventFired")
          await send("Page.navigate", { url: `${origin}${to}` })
          await loaded
        }
        const evaluate = async (source) => {
          const answer = await send("Runtime.evaluate", {
            expression: source,
            awaitPromise: true,
            returnByValue: true,
          })
          if (answer.exceptionDetails) {
            throw new Error(JSON.stringify(answer.exceptionDetails))
          }
          return answer.result.value
        }
        await open(at)
        const value = await (drive === null ? evaluate(expression) : drive({ send, evaluate, open }))
        return { value, requested }
      } finally {
        cdp.close()
      }
    })()
    return await Promise.race([work, timeout])
  } catch (error) {
    return { error: String(error?.message ?? error) }
  } finally {
    clearTimeout(timer)
    const exited =
      browser.exitCode !== null || browser.signalCode !== null
        ? Promise.resolve()
        : new Promise((resolve) => browser.once("exit", resolve))
    try {
      process.kill(-browser.pid, "SIGKILL")
    } catch {
      browser.kill("SIGKILL")
    }
    await exited
    server.close()
    // A helper that outlived the kill can still be writing the profile; a
    // temporary directory left behind must not replace the run's answer.
    try {
      fs.rmSync(profile, {
        recursive: true,
        force: true,
        maxRetries: 10,
        retryDelay: 100,
      })
    } catch {
      // The directory stays in os.tmpdir().
    }
  }
}

/**
 * Runs `dir/main.wasm` (over the loader `dir/main.mjs` that `nish
 * --emit-dts` wrote) on a `side` x `side` canvas in headless Chromium, calls
 * `entry` through runtime/page-gpu.mjs's `runGpu`, and reads the frame
 * back; with `after`, `runGpu` calls that export once every read it started
 * has landed and `answered` is its answer. Answers `{ result, answered, adapter, label, format, width, height, pixels, errors }`
 * (pixels as RGBA bytes, row by row), `{ skip }` when no Chromium is
 * installed, or `{ error }`. With `page` "gfx" it starts the module as a
 * `nish/gfx` game through runtime/page-gfx.mjs instead, waits for `frames`
 * frames, calls `after` when it is not null, and answers `{ adapter,
 * running, stats, settings, format, width, height, pixels, answered,
 * errors, failures, threads, pieces }`, or `{ adapter: false }`. A frame may take `frameMs`
 * before the page stops waiting for the next. `workers` is passed to
 * `startGfx`, and `isolated` serves the page cross-origin isolated; `threads`
 * is the game's, and `pieces` how many pieces each worker ran, for a module
 * linked `--threads` (else null). `smash`, once the frames are drawn, zeroes
 * the canary word at the low end of each worker's stack (`threads.stacks`)
 * and waits up to 20 s for the game to stop, as a piece that overflowed its
 * stack would leave it. `scale` shows the page at that deviceScaleFactor and
 * `box` lays the gfx page's canvas out at `[width, height]` CSS pixels;
 * the gfx answer's `ratio` is the page's devicePixelRatio. `pageFile`
 * names a file to serve in place of runtime/page-gfx.mjs, and the files beside it
 * are served in place of theirs.
 */
export const readCanvas = async ({
  dir,
  entry = "run",
  after = null,
  side = 32,
  page = "gpu",
  frames = 3,
  frameMs = 50,
  workers = null,
  isolated = false,
  smash = false,
  scale = null,
  box = null,
  pageFile = null,
  timeoutMs = 60000 + frames * frameMs,
  chromium = findChromium(),
}) => {
  const html =
    page === "gfx" ? gfxPageOf(frames, after, frameMs, workers, smash, box) : pageOf(entry, side, after)
  const answer = await inChromium({
    route: appRoute(dir, html, pageFile),
    isolated,
    scale,
    expression: "window.__done",
    timeoutMs,
    chromium,
  })
  return "value" in answer ? (answer.value ?? { error: "the page set no answer" }) : answer
}

/**
 * tests/ui-pixels/page.ts, built into `dir`, drawn in headless Chromium: `{ adapter,
 * running, count, format, errors, failures, text }`, with every picture as its CPU
 * painter and its GPU painter draw it in `text`, or what `readCanvas` answers where
 * nothing is drawn. `font` is the bytes of its font.
 */
const readUi = async ({ dir, font, pageFile }) => {
  const answer = await inChromium({
    route: appRoute(dir, uiPageOf(font), pageFile),
    expression: "window.__done",
    timeoutMs: 120000,
  })
  return "value" in answer ? (answer.value ?? { error: "the page set no answer" }) : answer
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [dir, entry = "run", ...rest] = process.argv.slice(2)
  const option = (name) => {
    const at = rest.indexOf(name)
    return at === -1 || at + 1 >= rest.length ? null : rest[at + 1]
  }
  const after = option("--after")
  // `<dir> --gfx [--frames N] [--after name] [--scale R --box WxH]` starts
  // the module as a nish/gfx game through runtime/page-gfx.mjs, with --scale
  // at that devicePixelRatio and --box on a canvas laid out W by H CSS pixels;
  // --page serves that file, and its siblings, in place of runtime/page-gfx.mjs.
  // `<dir> --ui <font>` reads the pictures of tests/ui-pixels/page.ts.
  const scale = option("--scale")
  const box = option("--box")
  const pageFile = option("--page")
  const page = pageFile === null ? null : path.resolve(pageFile)
  const read = {
    "--ui": () => readUi({ dir: path.resolve(dir), font: fs.readFileSync(rest[0]), pageFile: page }),
    "--gfx": () =>
      readCanvas({
        dir: path.resolve(dir),
        page: "gfx",
        after,
        frames: Number(option("--frames") ?? 3),
        scale: scale === null ? null : Number(scale),
        box: box === null ? null : box.split("x").map(Number),
        pageFile: page,
      }),
  }[entry]
  const answer = await (read?.() ?? readCanvas({ dir: path.resolve(dir), entry, after }))
  // Exit once the answer is flushed: a piped stdout is written asynchronously,
  // and a frame's pixels are megabytes of it.
  process.stdout.write(`${JSON.stringify(answer)}\n`, () => process.exit(0))
}
