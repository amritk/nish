// Checks the gfx demos gallery (docs/site/demos, built by
// examples/gfx/demos/build.mjs; docs/wp89-gfx.md §20): that the committed
// build is the one build.mjs writes now, that the page states each module's
// size as the build printed it, that each demo's module runs 120 frames in
// headless Chromium and draws a frame that is not blank, that a threaded demo
// (swarm, terrain; §21) runs its pieces on more than one worker of the page's
// pool when the page is cross-origin isolated and on one thread when it is
// not, that the page itself starts a demo from its card (a threaded one on
// ?workers=N, saying so), starts nothing without WebGPU, and that its service
// worker adds the headers that isolate it.
// Each check that can pass for the wrong reason has a twin that feeds it the
// wrong input and must see it fail.
//
// Prints one `ok <name>`, `not ok <name>\t<detail>` or `skip <reason>` line
// per check, then `checks: <n>`; the `gfx-demos` section of tests/run.js
// turns each line into a check or a skip and compares the count, so a run cut
// short is caught.
//
//   node tests/gfx-demos/check.mjs [<compiler>]

import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import vm from "node:vm"
import zlib from "node:zlib"
import { DEMOS, sizeText } from "../../examples/gfx/demos/gallery-list.mjs"
import { findChromium, inChromium, readCanvas } from "../gfx/chromium.js"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const nish = path.resolve(process.argv[2] ?? path.join(root, "build", "nish"))
const build = path.join(root, "examples", "gfx", "demos", "build.mjs")
const out = path.join(root, "docs", "site", "demos")
const lines = []
const check = (name, ok, detail) => {
  lines.push(ok ? `ok ${name}` : `not ok ${name}\t${detail === undefined ? "" : String(detail).replace(/\n/g, " ")}`)
}
const skip = (reason) => lines.push(`skip ${reason}`)
const shown = (r) => `exit ${r.status}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "gfx-demos-check-"))

// ---- the build --------------------------------------------------------------

const checked = spawnSync(process.execPath, [build, "--check", "--nish", nish], { cwd: root, encoding: "utf8" })
check("gfx-demos: build.mjs --check finds docs/site/demos up to date", checked.status === 0, shown(checked))

/** The sizes a build printed, by demo: `gfx-demos: <name>: <size text>`. */
const printedSizes = (stdout) =>
  new Map([...stdout.matchAll(/^gfx-demos: (\w+): (.+)$/gm)].map(([, name, text]) => [name, text]))
const printed = printedSizes(checked.stdout)
check(
  "gfx-demos: build.mjs prints a size line for every demo",
  DEMOS.every(({ name }) => printed.has(name)) && printed.size === DEMOS.length,
  checked.stdout
)

// A release bumps the compiler's version and does not rebuild the gallery, so
// no compared byte may hold the version: a compiler that answers --version
// with another one builds the same gallery.
const faked = path.join(scratch, "nish-faked-version")
fs.writeFileSync(
  faked,
  `#!/bin/sh\nif [ "$1" = "--version" ]; then echo "nish 99.99.99"; exit 0; fi\nexec "${nish}" "$@"\n`,
  { mode: 0o755 }
)
const fakedCheck = spawnSync(process.execPath, [build, "--check", "--nish", faked], { cwd: root, encoding: "utf8" })
const version = spawnSync(nish, ["--version"], { encoding: "utf8" }).stdout.trim()
const holdsVersion = fs
  .readdirSync(out, { recursive: true })
  .map((name) => path.join(out, name))
  .filter((file) => fs.statSync(file).isFile() && fs.readFileSync(file, "latin1").includes(version))
check(
  "gfx-demos: no file in docs/site/demos holds the compiler's version, and a compiler answering --version with another one still finds it up to date",
  checked.status === 0 && fakedCheck.status === 0 && version.length > 0 && holdsVersion.length === 0,
  `${shown(fakedCheck)}\nversion: ${version}\nholding it: ${holdsVersion.join(", ")}`
)

// The twin: a build with one byte of a module changed, and a file the build
// does not write, is refused, and the refusal names both.
const tampered = path.join(scratch, "tampered")
fs.cpSync(out, tampered, { recursive: true })
const wasmFile = path.join(tampered, `${DEMOS[0].name}.wasm`)
const bytes = fs.readFileSync(wasmFile)
bytes[bytes.length - 1] ^= 1
fs.writeFileSync(wasmFile, bytes)
fs.writeFileSync(path.join(tampered, "stray.txt"), "")
// The same copy records a gzip stream for the second demo that this zlib does
// not write, with its own figure on the card: as another machine's zlib
// would. Its module is unchanged, so the build keeps that figure and the page
// is the copy's.
const other = DEMOS[1].name
const tamperedManifest = path.join(tampered, "manifest.json")
const otherRecord = JSON.parse(fs.readFileSync(tamperedManifest, "utf8"))
const otherEntry = otherRecord.demos.find((d) => d.name === other)
const otherHtml = path.join(tampered, "index.html")
const keptCard = (gzip) =>
  `data-raw="${otherEntry.raw}" data-gzip="${gzip}">${sizeText(otherEntry.raw, gzip)}</span>`
const page = fs.readFileSync(otherHtml, "utf8")
const keptGzip = otherEntry.gzip + 7
fs.writeFileSync(otherHtml, page.split(keptCard(otherEntry.gzip)).join(keptCard(keptGzip)))
otherEntry.gzip = keptGzip
otherEntry.gzipSha256 = "0".repeat(64)
fs.writeFileSync(tamperedManifest, `${JSON.stringify(otherRecord, null, 2)}\n`)
const refused = spawnSync(process.execPath, [build, "--check", "--nish", nish, "--out", tampered], {
  cwd: root,
  encoding: "utf8",
})
check(
  "gfx-demos: build.mjs --check refuses a build with a changed module and a stray file, naming both, and the one byte of the module's last section that differs",
  refused.status === 1 &&
    new RegExp(
      `${DEMOS[0].name}\\.wasm \\(not the file this build writes; section 11: 1 of \\d+ bytes, first at ${bytes.length - 1} `
    ).test(refused.stderr) &&
    refused.stderr.includes("stray.txt (not a file this build writes)"),
  shown(refused)
)
check(
  "gfx-demos: build.mjs keeps a recorded gzip figure where only the zlib differs, and the card stating it matches",
  page.split(keptCard(otherEntry.gzip - 7)).length === 2 &&
    refused.stderr.includes(`gfx-demos: ${other}: this zlib gzips the module to`) &&
    refused.stderr.includes(`keeping the recorded ${keptGzip} B`) &&
    !refused.stderr.includes("index.html ("),
  shown(refused)
)

// The manifest's sizes are the served modules' own. Where this zlib's stream
// is the one the manifest hashes, its gzip figure is exact; where this zlib
// compresses differently (build.mjs keeps the recorded figure), it is within
// 3% of this zlib's.
const manifest = JSON.parse(fs.readFileSync(path.join(out, "manifest.json"), "utf8"))
for (const { name } of DEMOS) {
  const served = fs.readFileSync(path.join(out, `${name}.wasm`))
  const entry = manifest.demos.find((d) => d.name === name)
  const stream = zlib.gzipSync(served, { level: 9 })
  const sameZlib = createHash("sha256").update(stream).digest("hex") === entry?.gzipSha256
  const gzipOk = sameZlib
    ? entry?.gzip === stream.length
    : Number.isInteger(entry?.gzip) && Math.abs(entry.gzip - stream.length) <= stream.length * 0.03
  check(
    `gfx-demos: manifest.json states ${name}.wasm's size, raw and gzipped, as build.mjs printed it`,
    entry?.raw === served.length && gzipOk && printed.get(name) === sizeText(served.length, entry.gzip),
    JSON.stringify({ entry, raw: served.length, gzip: stream.length, sameZlib, printed: printed.get(name) })
  )
}

// ---- the page states the sizes ----------------------------------------------

/** The demos whose card in `html` does not state the size `printed` gives it. */
const unstated = (html, sizes) =>
  [...sizes].filter(([name, text]) => {
    const at = html.indexOf(`data-demo="${name}"`)
    const end = html.indexOf("</button>", at)
    return at < 0 || end < 0 || !html.slice(at, end).includes(`>${text}</span>`)
  })
const html = fs.readFileSync(path.join(out, "index.html"), "utf8")
check(
  "gfx-demos: index.html's card for each demo states the size build.mjs printed for it",
  printed.size === DEMOS.length && unstated(html, printed).length === 0,
  JSON.stringify(unstated(html, printed))
)
const wrong = new Map(printed)
wrong.set(DEMOS[0].name, sizeText(manifest.demos[0].raw + 1, manifest.demos[0].gzip))
check(
  "gfx-demos: the size check finds a card whose size is a byte off (its twin)",
  unstated(html, wrong).length === 1,
  JSON.stringify(unstated(html, wrong))
)

// ---- each demo runs ---------------------------------------------------------

/**
 * Whether a frame of RGBA `pixels` shows something: at least 4 colours (the
 * sprites game draws in 10 flat ones), and
 * at least a hundredth of its pixels not black.
 */
const drawn = (pixels) => {
  const colours = new Set()
  let lit = 0
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    colours.add((pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2])
    if (pixels[i] + pixels[i + 1] + pixels[i + 2] > 24) {
      lit += 1
    }
  }
  return { colours: colours.size, lit, ok: colours.size >= 4 && lit * 100 >= pixels.length / 4 }
}
check("gfx-demos: the blank-frame test refuses an all-black frame (its twin)", !drawn(new Array(64 * 64 * 4).fill(0)).ok)
check(
  "gfx-demos: the blank-frame test refuses a frame of one colour (its twin)",
  !drawn(new Array(64 * 64 * 4).fill(200)).ok
)

const FRAMES = 120
const chromium = findChromium()
let adapter = chromium !== null
if (chromium === null) {
  skip("gfx-demos: no Chromium found (NISH_CHROMIUM, google-chrome or chromium), so no demo is run in a page")
}
/**
 * Whether a threaded run spread its pieces: the page ran more than one
 * thread, and more than one of its workers ran a piece (`pieces` is each
 * worker's count, from the module's nish_worker_pieces).
 */
const spread = (answer) =>
  answer.threads?.count > 1 && (answer.pieces ?? []).filter((n) => n > 0).length > 1
/** The pool a threaded demo is run with: three workers, whatever the machine's cores. */
const WORKERS = 3
for (const { name, threads } of DEMOS) {
  if (!adapter) {
    break
  }
  const dir = path.join(scratch, name)
  fs.mkdirSync(dir)
  fs.copyFileSync(path.join(out, `${name}.wasm`), path.join(dir, "main.wasm"))
  fs.copyFileSync(path.join(out, `${name}.mjs`), path.join(dir, "main.mjs"))
  // SwiftShader draws a raymarch frame in about 240 ms here; a frame may take
  // 400. A threaded demo runs on a cross-origin isolated page, on a pool of
  // WORKERS workers.
  const answer = await readCanvas({
    dir,
    page: "gfx",
    frames: FRAMES,
    frameMs: 400,
    chromium,
    ...(threads ? { isolated: true, workers: WORKERS } : {}),
  })
  if (answer.skip !== undefined || answer.adapter === false) {
    skip(`gfx-demos: ${answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"}, so no demo is run in a page`)
    adapter = false
    break
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  check(
    `gfx-demos: ${name}.wasm runs ${FRAMES} frames in Chromium through nish/page/gfx with no device error`,
    answer.error === undefined &&
      answer.running === true &&
      answer.stats?.frames >= FRAMES &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0,
    detail
  )
  const seen = drawn(pixels)
  check(
    `gfx-demos: ${name}.wasm's frame ${FRAMES} is not blank`,
    answer.width === answer.settings?.width &&
      answer.height === answer.settings?.height &&
      pixels.length === answer.width * answer.height * 4 &&
      seen.ok,
    JSON.stringify({ width: answer.width, height: answer.height, settings: answer.settings, ...seen })
  )
  if (!threads) {
    continue
  }
  check(
    `gfx-demos: ${name}.wasm on a cross-origin isolated page runs its pieces on more than one worker of a ${WORKERS}-worker pool`,
    answer.threads?.count === WORKERS + 1 && answer.pieces?.length === WORKERS && spread(answer),
    JSON.stringify({ threads: answer.threads, pieces: answer.pieces })
  )
  // Its twin: the same isolated page with the pool forced to no worker runs
  // every piece on the page's thread, and the predicate must refuse it.
  const alone = await readCanvas({ dir, page: "gfx", frames: 10, frameMs: 400, chromium, isolated: true, workers: 0 })
  check(
    `gfx-demos: ${name}.wasm with its pool forced to no worker fails the more-than-one-worker test (its twin)`,
    alone.error === undefined && alone.running === true && alone.threads?.count === 1 && !spread(alone),
    JSON.stringify({ error: alone.error, running: alone.running, threads: alone.threads, pieces: alone.pieces })
  )
  // A page that is not cross-origin isolated has no shared memory: the page
  // loads an unshared copy of the module, starts no worker, and still draws.
  const single = await readCanvas({ dir, page: "gfx", frames: 10, frameMs: 400, chromium, workers: WORKERS })
  const singlePixels = single.pixels ?? []
  check(
    `gfx-demos: ${name}.wasm on a page that is not cross-origin isolated runs on one thread, says why, and draws`,
    single.error === undefined &&
      single.running === true &&
      single.errors?.length === 0 &&
      single.failures?.length === 0 &&
      single.threads?.count === 1 &&
      single.threads?.reason === "not cross-origin isolated" &&
      drawn(singlePixels).ok,
    JSON.stringify({ ...single, pixels: singlePixels.length })
  )
}

// ---- the page ---------------------------------------------------------------

/** The gallery as the docs site serves it: docs/site/demos at /demos/. */
const route = (pathname) => {
  if (!pathname.startsWith("/demos/")) {
    return null
  }
  const rel = pathname.slice("/demos/".length) || "index.html"
  const file = path.resolve(out, rel)
  return file.startsWith(`${out}${path.sep}`) ? { file } : null
}

// The card starts its demo. In a container SwiftShader loses the device as
// soon as a real canvas context is configured (tests/gfx/chromium.js), so the
// page's canvases get a context that presents into a texture the test reads;
// everything else is the served page's own code.
const starts = (name) => `(async () => {
  const frame = { texture: null, device: null, format: null, presents: 0 };
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind !== "webgpu") return real.call(this, kind);
    const canvas = this;
    return {
      configure({ device, format }) {
        frame.texture = device.createTexture({
          size: [canvas.width, canvas.height],
          format,
          usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.COPY_SRC,
        });
        frame.device = device;
        frame.format = format;
      },
      unconfigure() {},
      getCurrentTexture() { frame.presents += 1; return frame.texture; },
    };
  };
  const wait = async (done, ms) => {
    const until = performance.now() + ms;
    while (!done() && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
    return done();
  };
  const card = document.querySelector('.card[data-demo="${name}"]');
  await wait(() => !card.disabled && document.body.dataset.state === "idle", 2000);
  card.click();
  await wait(() => frame.presents >= 30 || document.body.dataset.state === "error", 60000);
  const state = document.body.dataset.state;
  const demo = document.body.dataset.demo;
  const canvas = document.querySelector("#stage canvas");
  const size = canvas ? [canvas.width, canvas.height] : null;
  let pixels = [];
  if (frame.texture !== null) {
    const { texture, device, format } = frame;
    const row = Math.ceil((texture.width * 4) / 256) * 256;
    const buffer = device.createBuffer({ size: row * texture.height, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: row }, [texture.width, texture.height]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(buffer.getMappedRange());
    const swap = format === "bgra8unorm";
    for (let y = 0; y < texture.height; y++) {
      for (let x = 0; x < texture.width; x++) {
        const at = y * row + x * 4;
        pixels.push(swap ? bytes[at + 2] : bytes[at], bytes[at + 1], swap ? bytes[at] : bytes[at + 2], bytes[at + 3]);
      }
    }
    buffer.unmap();
  }
  dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  const closed = await wait(() => document.body.dataset.state === "idle" && !document.querySelector("#stage canvas"), 2000);
  const threads = card.querySelector(".threads");
  return { state, demo, size, presents: frame.presents, notice: document.getElementById("notice").textContent, pixels, closed,
    threads: threads === null ? null : { text: threads.textContent, count: threads.dataset.threads },
    isolated: globalThis.crossOriginIsolated === true };
})()`

if (adapter) {
  // Served cross-origin isolated, as a host that sends the headers would: a
  // page that is not registers coi-sw.js and reloads, which would end the
  // expression's page under it.
  const started = await inChromium({
    route,
    at: "/demos/",
    expression: starts("sprites"),
    isolated: true,
    timeoutMs: 120000,
    chromium,
  })
  const value = started.value ?? {}
  const pixels = value.pixels ?? []
  const detail = JSON.stringify({ ...started, value: { ...value, pixels: pixels.length } })
  check(
    "gfx-demos: the page's sprites card fetches sprites.wasm and its loader and runs it full-window",
    started.error === undefined &&
      value.state === "running" &&
      value.demo === "sprites" &&
      value.presents >= 30 &&
      started.requested.includes("/demos/sprites.wasm") &&
      started.requested.includes("/demos/sprites.mjs") &&
      !started.requested.some((p) => p.endsWith(".wasm") && p !== "/demos/sprites.wasm"),
    detail
  )
  check(
    "gfx-demos: the page's sprites canvas draws a frame that is not blank",
    pixels.length > 0 && drawn(pixels).ok,
    JSON.stringify({ size: value.size, ...drawn(pixels) })
  )
  check("gfx-demos: Escape ends the page's demo and takes its canvas away", value.closed === true, detail)
  // A threaded card runs its demo on the page's pool, sized by ?workers=N,
  // and says how many threads ran.
  const swarm = await inChromium({
    route,
    at: "/demos/?workers=2",
    expression: starts("swarm"),
    isolated: true,
    timeoutMs: 120000,
    chromium,
  })
  const ran = swarm.value ?? {}
  check(
    "gfx-demos: the page's swarm card runs it on the ?workers=2 pool and says it ran on 3 threads",
    swarm.error === undefined &&
      ran.isolated === true &&
      ran.state === "running" &&
      ran.presents >= 30 &&
      ran.threads?.count === "3" &&
      ran.threads?.text === "wasm threads: 3 (the page and 2 workers)" &&
      drawn(ran.pixels ?? []).ok,
    JSON.stringify({ ...swarm, value: { ...ran, pixels: ran.pixels?.length } })
  )
}

// With no WebGPU the page says so, disables the cards, and a click fetches no
// module. A disabled card's click runs nothing, so each card is enabled again
// before it is clicked: the click reaches run(), and its adapter guard is what
// keeps the module unfetched (startGfx fetches the module before it asks for
// an adapter, so without the guard each click requests a .wasm).
const NONE = `(async () => {
  const until = performance.now() + 5000;
  while (document.body.dataset.state === "idle" && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
  const disabled = [...document.querySelectorAll(".card")].every((c) => c.disabled);
  for (const card of document.querySelectorAll(".card")) {
    card.disabled = false;
    card.click();
  }
  await new Promise((r) => setTimeout(r, 1500));
  return {
    gpu: navigator.gpu === undefined ? "none" : String(await navigator.gpu.requestAdapter()),
    state: document.body.dataset.state,
    notice: document.getElementById("notice").textContent,
    disabled,
    cards: document.querySelectorAll(".card").length,
    canvas: document.querySelector("#stage canvas") !== null,
  };
})()`
if (chromium !== null) {
  const none = await inChromium({ route, at: "/demos/", expression: NONE, webgpu: false, isolated: true, chromium })
  const value = none.value ?? {}
  check(
    "gfx-demos: with no WebGPU the page says so, disables every card, and a click on a card enabled again fetches no module",
    none.error === undefined &&
      value.gpu === "none" &&
      value.state === "no-webgpu" &&
      value.notice.includes("no WebGPU adapter") &&
      value.disabled === true &&
      value.cards === DEMOS.length &&
      value.canvas === false &&
      !none.requested.some((p) => p.endsWith(".wasm") || /\/demos\/(?!gallery)\w+\.mjs$/.test(p)),
    JSON.stringify(none)
  )
}

// ---- the service worker -----------------------------------------------------

// coi-sw.js, run in a context that stands in for a service worker's global:
// a same-origin response comes back with the headers that isolate the page,
// and a cross-origin request is left to the browser.
const worker = async () => {
  const listeners = {}
  const responded = []
  const self = {
    location: new URL("https://example.test/demos/coi-sw.js"),
    addEventListener: (type, fn) => {
      listeners[type] = fn
    },
    skipWaiting: () => {},
    clients: { claim: async () => {} },
  }
  const context = vm.createContext({
    self,
    URL,
    Headers,
    Response,
    fetch: async () => new Response("<p>page</p>", { status: 200, headers: { "content-type": "text/html" } }),
  })
  vm.runInContext(fs.readFileSync(path.join(out, "coi-sw.js"), "utf8"), context)
  for (const url of ["https://example.test/demos/index.html", "https://other.test/x.js"]) {
    listeners.fetch({
      request: { url, cache: "default", mode: "no-cors" },
      respondWith: (p) => responded.push([url, p]),
    })
  }
  return Promise.all(responded.map(async ([url, p]) => [url, Object.fromEntries((await p).headers)]))
}
const answered = await worker()
check(
  "gfx-demos: coi-sw.js answers a same-origin request with the headers that isolate the page, and leaves a cross-origin one alone",
  answered.length === 1 &&
    answered[0][0] === "https://example.test/demos/index.html" &&
    answered[0][1]["cross-origin-opener-policy"] === "same-origin" &&
    answered[0][1]["cross-origin-embedder-policy"] === "require-corp" &&
    answered[0][1]["content-type"] === "text/html",
  JSON.stringify(answered)
)

fs.rmSync(scratch, { recursive: true, force: true })
const counted = lines.filter((line) => !line.startsWith("skip "))
process.stdout.write(`${lines.join("\n")}\nchecks: ${counted.length}\n`)
