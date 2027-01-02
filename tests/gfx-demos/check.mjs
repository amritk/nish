// Checks the gfx demos gallery (demos/, built by examples/gfx/demos/build.mjs
// and deployed to demos.nishlang.com; docs/wp89-gfx.md §20, §23): that the committed
// build is the one build.mjs writes now, that the page states each module's
// size as the build printed it, that each demo's module runs 120 frames in
// headless Chromium and draws a frame that is not blank, that a threaded demo
// (the ray tracer; §21) runs its pieces on more than one worker of the page's
// pool when the page is cross-origin isolated and on one thread when it is
// not, that the page itself starts a demo from its card (a threaded one on
// ?workers=N, saying so), starts nothing without WebGPU, that the headers
// its _headers gives Cloudflare isolate it on its first load with no
// service worker, and that its service worker adds those headers on a host
// that sends none.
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
import { capAttribute, DEMOS, sizeText } from "../../examples/gfx/demos/gallery-list.mjs"
import { headersFor, parseHeaders, servedHeaders } from "../../examples/gfx/demos/headers.mjs"
import { findChromium, inChromium, readCanvas } from "../gfx/chromium.js"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")
const nish = path.resolve(process.argv[2] ?? path.join(root, "build", "nish"))
const build = path.join(root, "examples", "gfx", "demos", "build.mjs")
const out = path.join(root, "demos")
const lines = []
const check = (name, ok, detail) => {
  lines.push(ok ? `ok ${name}` : `not ok ${name}\t${detail === undefined ? "" : String(detail).replace(/\n/g, " ")}`)
}
const skip = (reason) => lines.push(`skip ${reason}`)
const shown = (r) => `exit ${r.status}\nstdout: ${r.stdout}\nstderr: ${r.stderr}`
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "gfx-demos-check-"))

// ---- the build --------------------------------------------------------------

const checked = spawnSync(process.execPath, [build, "--check", "--nish", nish], { cwd: root, encoding: "utf8" })
check("gfx-demos: build.mjs --check finds demos/ up to date", checked.status === 0, shown(checked))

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
  "gfx-demos: no file in demos/ holds the compiler's version, and a compiler answering --version with another one still finds it up to date",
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
// The ballpark's module holds the font it paints its signs with, so the page
// hands that font to its visitors, and its licence asks that it goes along.
const LICENCE = "LICENSE-roboto.txt"
const tileLinks = (name) => html.slice(html.indexOf(`data-demo="${name}"`)).split("</article>", 1)[0]
check(
  "gfx-demos: the ballpark's card, and no other, links the licence of the font its module holds, served word for word",
  DEMOS.find(({ name }) => name === "ballpark").fontLicense === LICENCE &&
    DEMOS.every(({ name, fontLicense }) => tileLinks(name).includes(`href="${LICENCE}"`) === (fontLicense === LICENCE)) &&
    fs.readFileSync(path.join(out, LICENCE), "utf8") ===
      fs.readFileSync(path.join(root, "tests", "fonts", "LICENSE-roboto"), "utf8")
)
const wrong = new Map(printed)
wrong.set(DEMOS[0].name, sizeText(manifest.demos[0].raw + 1, manifest.demos[0].gzip))
check(
  "gfx-demos: the size check finds a card whose size is a byte off (its twin)",
  unstated(html, wrong).length === 1,
  JSON.stringify(unstated(html, wrong))
)

// ---- each demo has its own page ---------------------------------------------

/**
 * What is wrong with `page`, served as the demo `demo`'s own: it must be the
 * gallery `gallery` with only its head's title and description changed, name
 * the demo in its title, and preview it at its own address.
 */
const pageFaults = (page, gallery, { name, title }) => {
  const faults = []
  const head = (text) => text.slice(0, text.indexOf("</head>"))
  if (page === null) {
    return [`${name}.html is missing`]
  }
  if (page.slice(page.indexOf("</head>")) !== gallery.slice(gallery.indexOf("</head>"))) {
    faults.push(`${name}.html's body is not the gallery's`)
  }
  if (!head(page).includes(`<title>${title} · Demos · Nish</title>`)) {
    faults.push(`${name}.html's title does not name ${title}`)
  }
  for (const tag of [
    `<meta property="og:url" content="https://demos.nishlang.com/${name}">`,
    `<meta property="og:image" content="https://demos.nishlang.com/shots/${name}.jpg">`,
  ]) {
    if (!head(page).includes(tag)) {
      faults.push(`${name}.html has no ${tag}`)
    }
  }
  return faults
}
const readOr = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null)
const pageFaultsAll = DEMOS.flatMap((demo) => pageFaults(readOr(path.join(out, `${demo.name}.html`)), html, demo))
check(
  "gfx-demos: each demo has its own page, <name>.html: the gallery with a title and link preview naming the demo",
  pageFaultsAll.length === 0,
  pageFaultsAll.join("; ")
)
const misnamed = pageFaults(readOr(path.join(out, `${DEMOS[1].name}.html`)), html, DEMOS[0])
check(
  `gfx-demos: the page check refuses ${DEMOS[1].name}.html as ${DEMOS[0].name}'s own (its twin)`,
  misnamed.length === 3,
  misnamed.join("; ")
)

// ---- each demo runs ---------------------------------------------------------

/**
 * Whether a frame of RGBA `pixels` shows something: at least 4 colours, and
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
  // A frame may take 400 ms. A threaded demo runs on a cross-origin isolated
  // page, on the pool the page sizes itself (one worker fewer than the
  // cores), and a frame may take 800: on the macOS runner's Metal, a threaded
  // demo drew 110 and then 119 of its 120 frames inside the 400 ms deadline,
  // still drawing. The deadline only ends the wait on a page that stopped
  // drawing; a run that draws its 120 ends there, not at the deadline.
  const answer = await readCanvas({
    dir,
    page: "gfx",
    frames: FRAMES,
    frameMs: threads ? 800 : 400,
    chromium,
    ...(threads ? { isolated: true } : {}),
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
  // The spread is read on a pool of WORKERS workers, whatever the cores, over
  // a few frames.
  const pooled = await readCanvas({ dir, page: "gfx", frames: 10, frameMs: 400, chromium, isolated: true, workers: WORKERS })
  check(
    `gfx-demos: ${name}.wasm on a cross-origin isolated page runs its pieces on more than one worker of a ${WORKERS}-worker pool`,
    pooled.error === undefined &&
      pooled.running === true &&
      pooled.threads?.count === WORKERS + 1 &&
      pooled.pieces?.length === WORKERS &&
      spread(pooled),
    JSON.stringify({ error: pooled.error, running: pooled.running, threads: pooled.threads, pieces: pooled.pieces })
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
  // A worker's stack has no guard page: nish_worker_run reads a canary word
  // at its low end after every piece (docs/security/gfx.md, GFX-23). Writing
  // over each worker's word stands in for a piece that overflowed through it,
  // and the next piece a worker runs must stop the game with the panic; the
  // first run above, whose words stand, is its twin.
  const smashed = await readCanvas({ dir, page: "gfx", frames: 5, frameMs: 400, chromium, isolated: true, workers: WORKERS, smash: true })
  check(
    `gfx-demos: ${name}.wasm stops with "a worker's piece overflowed its stack" once a worker's stack canary is overwritten`,
    smashed.error === undefined &&
      smashed.threads?.stacks?.length === WORKERS &&
      smashed.running === false &&
      (smashed.failures ?? []).some((f) => f.includes("a worker's piece overflowed its stack")),
    JSON.stringify({ error: smashed.error, running: smashed.running, threads: smashed.threads, failures: smashed.failures })
  )
}

// A worker's stack is the link's main stack: the page sizes each worker's
// block from WORKER_STACK, and a program the link fits in its 64 KiB fits on a
// worker. The two numbers are written in two files; this keeps them one.
{
  const page = fs.readFileSync(path.join(root, "runtime", "page-gfx.mjs"), "utf8")
  const build = fs.readFileSync(path.join(root, "scripts", "build.sh"), "utf8")
  const worker = /^const WORKER_STACK = (\d+);$/m.exec(page)?.[1]
  const link = /-Wl,-z,stack-size=(\d+)/.exec(build)?.[1]
  check(
    "gfx-demos: page-gfx.mjs's WORKER_STACK is the wasm link's -z stack-size",
    worker !== undefined && worker === link,
    JSON.stringify({ worker, link })
  )
}

// A lock's contended path and a channel are left out of the wasm threads
// runtime: both would wait, and the page's main thread may not. A program that
// uses either is refused at its import (NL2959), rather than linking a wait that
// blocks the page.
{
  const programs = {
    mutex: {
      source: `import { Mutex, scope } from "nish/threads"
class Counter { n: i32 = 0 }
const LAST = new Int32Array(1)
const bump = (total: Mutex<Counter>): i32 => {
  using g = total.lock()
  g.value.n = g.value.n + 1
  return 0
}
/** Counts two workers' bumps. @returns the count */
export const count = (): i32 => {
  const done: i32[] = [0, 0]
  const total = new Mutex<Counter>(new Counter())
  {
    using s = scope()
    s.spawn(bump, total, done, 0)
    s.spawn(bump, total, done, 1)
  }
  using g = total.lock()
  LAST[0] = g.value.n
  return LAST[0]
}
`,
      imported: "Mutex",
    },
    channel: {
      source: `import { Channel, scope } from "nish/threads"

const LAST = new Int32Array(1)

const produce = (ch: Channel<i32>): i32 => {
  for (let i: i32 = 1; i <= 10; i++) {
    ch.send(i)
  }
  return 0
}

const consume = (ch: Channel<i32>): i32 => {
  let sum: i32 = 0
  for (const x of ch) {
    sum = sum + x
  }
  return sum
}

/**
 * Sums 1 to \`n\` through a channel.
 *
 * @param n the last value sent
 * @returns the sum
 */
export const total = (n: i32): i32 => {
  const sent: i32[] = [0]
  const sums: i32[] = [0]
  const ch = new Channel<i32>()
  {
    using s = scope()
    s.spawn(produce, ch, sent, 0)
    s.spawn(consume, ch, sums, 0)
  }
  LAST[0] = sums[0] + n
  return LAST[0]
}
`,
      imported: "Channel",
    },
  }
  for (const [name, { source, imported }] of Object.entries(programs)) {
    const dir = path.join(scratch, `left-out-${name}`)
    fs.mkdirSync(path.join(dir, "ll"), { recursive: true })
    fs.writeFileSync(path.join(dir, "main.ts"), source)
    const compiled = spawnSync(
      nish,
      ["main.ts", "--target", "wasm32", "--threads", "--allow-panics", "-o", "ll/"],
      { cwd: dir, encoding: "utf8" }
    )
    check(
      `gfx-demos: a ${name} program is refused for wasm32 at its import of ${imported}`,
      compiled.status === 1 &&
        compiled.stderr.includes(
          `\`nish/threads\` reaches a \`${imported}\`'s wait, and a freestanding wasm32 build links none`
        ) &&
        fs.readdirSync(path.join(dir, "ll")).length === 0,
      shown(compiled)
    )
  }
}

// ---- the page ---------------------------------------------------------------

const served = servedHeaders(path.join(out, "_headers"))
/**
 * The gallery as Cloudflare serves it: demos/ at /, each answer with the
 * headers demos/_headers gives its path, or with none (`bare`, a host that
 * sends no headers), and coi-sw.js missing when `noWorker`.
 */
const serving =
  ({ bare = false, noWorker = false } = {}) =>
  (pathname) => {
    if (noWorker && pathname === "/coi-sw.js") {
      return null
    }
    // Cloudflare's assets serve /<name> from <name>.html (html_handling's default).
    const rel = pathname === "/" ? "index.html" : pathname.slice(1)
    const asHtml = path.extname(rel) === "" && fs.existsSync(path.resolve(out, `${rel}.html`))
    const file = path.resolve(out, asHtml ? `${rel}.html` : rel)
    return file.startsWith(`${out}${path.sep}`) ? { file, headers: bare ? {} : served(pathname) } : null
  }
const route = serving()

// The card starts its demo. In a container SwiftShader loses the device as
// soon as a real canvas context is configured (tests/gfx/chromium.js), so the
// page's canvases get a context that presents into a texture the test reads;
// everything else is the served page's own code. `before` runs ahead of the
// card's click and `after` once the frames are in; `after` may await
// `read()` for the frame's pixels and `presented(n)` for n more frames, and
// sets `extra`.
const starts = (name, { before = "", after = "" } = {}) => `(async () => {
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
  // Its own hold on the clock, so \`before\` may give the page another.
  const realNow = performance.now.bind(performance);
  const wait = async (done, ms) => {
    const until = realNow() + ms;
    while (!done() && realNow() < until) await new Promise((r) => setTimeout(r, 20));
    return done();
  };
  const read = async () => {
    const pixels = [];
    if (frame.texture === null) return pixels;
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
    return pixels;
  };
  const presented = (n) => {
    const at = frame.presents + n;
    return wait(() => frame.presents >= at || document.body.dataset.state === "error", 60000);
  };
  let extra = null;
  ${before}
  const card = document.querySelector('.card[data-demo="${name}"]');
  await wait(() => !card.disabled && document.body.dataset.state === "idle", 2000);
  card.click();
  await wait(() => frame.presents >= 30 || document.body.dataset.state === "error", 60000);
  const canvas = document.querySelector("#stage canvas");
  const size = canvas ? [canvas.width, canvas.height] : null;
  ${after}
  const state = document.body.dataset.state;
  const demo = document.body.dataset.demo;
  const pixels = await read();
  dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
  const closed = await wait(() => document.body.dataset.state === "idle" && !document.querySelector("#stage canvas"), 2000);
  const threads = card.querySelector(".threads");
  return { state, demo, size, presents: frame.presents, notice: document.getElementById("notice").textContent, pixels, closed, extra,
    threads: threads === null ? null : { text: threads.textContent, count: threads.dataset.threads },
    isolated: globalThis.crossOriginIsolated === true };
})()`

if (adapter) {
  // Served with _headers' headers, which isolate the page: one that is not
  // registers coi-sw.js and reloads, which would end the expression's page
  // under it.
  const started = await inChromium({
    route,
    expression: starts("arena"),
    timeoutMs: 120000,
    chromium,
  })
  const value = started.value ?? {}
  const pixels = value.pixels ?? []
  const detail = JSON.stringify({ ...started, value: { ...value, pixels: pixels.length } })
  check(
    "gfx-demos: the page's arena card fetches arena.wasm and its loader and runs it full-window",
    started.error === undefined &&
      value.state === "running" &&
      value.demo === "arena" &&
      value.presents >= 30 &&
      started.requested.includes("/arena.wasm") &&
      started.requested.includes("/arena.mjs") &&
      !started.requested.some((p) => p.endsWith(".wasm") && p !== "/arena.wasm"),
    detail
  )
  check(
    "gfx-demos: the page's arena canvas draws a frame that is not blank",
    pixels.length > 0 && drawn(pixels).ok,
    JSON.stringify({ size: value.size, ...drawn(pixels) })
  )
  check("gfx-demos: Escape ends the page's demo and takes its canvas away", value.closed === true, detail)
  // A threaded card runs its demo on the page's pool, sized by ?workers=N,
  // and says how many threads ran.
  const traced = await inChromium({
    route,
    at: "/?workers=2",
    expression: starts("raytrace"),
    timeoutMs: 120000,
    chromium,
  })
  const ran = traced.value ?? {}
  check(
    "gfx-demos: the page's ray tracer card runs it on the ?workers=2 pool and says it ran on 3 threads",
    traced.error === undefined &&
      ran.isolated === true &&
      ran.state === "running" &&
      ran.presents >= 30 &&
      ran.threads?.count === "3" &&
      ran.threads?.text === "wasm threads: 3 (the page and 2 workers)" &&
      drawn(ran.pixels ?? []).ok,
    JSON.stringify({ ...traced, value: { ...ran, pixels: ran.pixels?.length } })
  )
  // A demo's own address opens it as the page loads, before any click, so the
  // stand-in context that `starts` sets up in its expression is set up here
  // ahead of the page's scripts. Close moves the address back to the
  // gallery's, Back opens the demo again, and a card moves it to its own.
  const OWN_CONTEXT = `(() => {
    globalThis.nishPresents = 0;
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind) {
      if (kind !== "webgpu") return real.call(this, kind);
      const canvas = this;
      let texture = null;
      return {
        configure({ device, format }) {
          texture = device.createTexture({ size: [canvas.width, canvas.height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT });
        },
        unconfigure() {},
        getCurrentTexture() { globalThis.nishPresents += 1; return texture; },
      };
    };
  })()`
  const ROUTED = `(async () => {
    const wait = async (done, ms) => {
      const until = performance.now() + ms;
      while (!done() && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
      return done();
    };
    const at = () => ({ state: document.body.dataset.state, demo: document.body.dataset.demo, path: location.pathname, title: document.title,
      canvas: document.querySelector("#stage canvas") !== null });
    await wait(() => globalThis.nishPresents >= 10 || document.body.dataset.state === "error", 60000);
    const opened = at();
    document.getElementById("close").click();
    await wait(() => document.body.dataset.state === "idle" && document.querySelector("#stage canvas") === null, 2000);
    const closed = at();
    const presents = globalThis.nishPresents;
    history.back();
    await wait(() => globalThis.nishPresents >= presents + 10 || document.body.dataset.state === "error", 60000);
    const back = at();
    document.getElementById("close").click();
    await wait(() => document.body.dataset.state === "idle", 2000);
    document.querySelector('.card[data-demo="nave"]').click();
    const carded = at();
    return { opened, closed, back, carded };
  })()`
  const routed = await inChromium({ route, at: "/arena", init: OWN_CONTEXT, expression: ROUTED, timeoutMs: 120000, chromium })
  const r = routed.value ?? {}
  check(
    "gfx-demos: /arena, the arena demo's own address, opens it as the page loads with its own title, fetching only arena.wasm",
    routed.error === undefined &&
      r.opened?.state === "running" &&
      r.opened?.demo === "arena" &&
      r.opened?.path === "/arena" &&
      r.opened?.title === "Arena · Demos · Nish" &&
      routed.requested.includes("/arena.wasm") &&
      !routed.requested.some((p) => p.endsWith(".wasm") && p !== "/arena.wasm" && p !== "/nave.wasm"),
    JSON.stringify(routed)
  )
  check(
    "gfx-demos: Close on /arena moves the address to /, Back opens arena again, and the nave card moves it to /nave",
    r.closed?.path === "/" &&
      r.closed?.title === "Demos · Nish" &&
      r.closed?.canvas === false &&
      r.back?.path === "/arena" &&
      r.back?.state === "running" &&
      r.back?.demo === "arena" &&
      r.carded?.path === "/nave" &&
      r.carded?.title === "Nave · Demos · Nish",
    JSON.stringify(r)
  )
  // The arena card hears a gamepad and rumbles it: the page's
  // navigator.getGamepads gives one connected pad and its vibrationActuator
  // records what it is asked to play. The demo's own bot plays the first 180
  // frames while the pad idles and asks for no rumble; then the pad's right
  // trigger goes down and its right stick turns, the HUD's prompt line, read
  // as which of its columns hold lit text, turns from the mouse's words to the
  // pad's, and the pad's own play hits and rumbles the pad.
  const PAD = `const rumbles = [];
  let down = false;
  const button = (on) => ({ pressed: on, touched: on, value: on ? 1 : 0 });
  const pad = (t) => ({
    connected: true, index: 0, id: "a stub pad", mapping: "standard", timestamp: t,
    buttons: Array.from({ length: 17 }, (_, i) => button(down && i === 7)),
    axes: down ? [0, 0, Math.cos(t / 300), Math.sin(t / 300)] : [0, 0, 0, 0],
    vibrationActuator: { type: "dual-rumble", playEffect(kind, o) { rumbles.push({ kind, ...o }); return Promise.resolve("complete"); } },
  });
  navigator.getGamepads = () => [pad(performance.now()), null, null, null];`
  const PROMPT = `const prompt = (pixels) => {
    const w = canvas.width;
    const unit = Math.max(Math.floor(canvas.height / 180), 1);
    const top = canvas.height - 12 * unit;
    const columns = [];
    for (let x = 4 * unit; x < Math.min(4 * unit + 300 * unit, w); x++) {
      let lit = 0;
      for (let y = top; y < top + 8 * unit; y++) {
        const i = (y * w + x) * 4;
        if (pixels[i + 2] > 170 && pixels[i + 2] > pixels[i] + 50 && pixels[i + 1] > pixels[i] + 10) lit = 1;
      }
      columns.push(lit);
    }
    return columns.join("");
  };
  await presented(150);
  const idle = prompt(await read());
  const botRumbles = rumbles.length;
  down = true;
  await presented(30);
  const played = prompt(await read());
  await wait(() => rumbles.length > botRumbles || document.body.dataset.state === "error", 30000);
  extra = { botRumbles, rumbles: rumbles.slice(botRumbles, botRumbles + 4), lit: idle.split("1").length - 1, moved: [...idle].filter((c, i) => c !== played[i]).length };`
  const padded = await inChromium({
    route,
    expression: starts("arena", { before: PAD, after: PROMPT }),
    timeoutMs: 120000,
    chromium,
  })
  const rumbled = padded.value?.extra?.rumbles ?? []
  check(
    "gfx-demos: the page's arena card asks a connected gamepad for no rumble in the bot's first 180 frames, and rumbles it through its vibrationActuator when the pad's own play hits",
    padded.error === undefined &&
      padded.value?.state === "running" &&
      padded.value?.extra?.botRumbles === 0 &&
      rumbled.length > 0 &&
      rumbled.every(
        (r) =>
          r.kind === "dual-rumble" &&
          [60, 90, 150].includes(r.duration) &&
          r.strongMagnitude >= 0 &&
          r.strongMagnitude <= 1 &&
          r.weakMagnitude > 0 &&
          r.weakMagnitude <= 1
      ),
    JSON.stringify({ ...padded, value: { ...padded.value, pixels: padded.value?.pixels?.length } })
  )
  // An idle pad leaves the prompt's columns as they were (none move); the
  // pad's prompt is shorter and starts with other letters, and moved 214 of
  // them in a run at 780x437.
  check(
    "gfx-demos: a gamepad's trigger and right stick take the arena from its demo, and the HUD's prompt turns to the pad's",
    padded.error === undefined && (padded.value?.extra?.lit ?? 0) > 100 && (padded.value?.extra?.moved ?? 0) > 100,
    JSON.stringify(padded.value?.extra ?? padded.error)
  )
  // Two fingers held on the arena's canvas, one on each half, bring up the
  // touch sticks: each knob is drawn under its finger, where the frame before
  // the touch had none. A stick floats, its ring set where the finger lands,
  // and the arena takes touch as its device once a stick is pushed past its
  // dead zone, so each finger lands and then moves before the frame is read.
  const TOUCH = `const box = canvas.getBoundingClientRect();
  const at = (fx, fy) => ({ clientX: box.left + box.width * fx, clientY: box.top + box.height * fy,
    px: Math.floor(canvas.width * fx), py: Math.floor(canvas.height * fy) });
  const knob = (pixels, p) => {
    let n = 0;
    for (let y = p.py - 2; y <= p.py + 2; y++) {
      for (let x = p.px - 2; x <= p.px + 2; x++) {
        const i = (y * canvas.width + x) * 4;
        if (pixels[i + 2] > 150 && pixels[i + 2] > pixels[i] + 60) n += 1;
      }
    }
    return n;
  };
  const touch = (type, id, p) => canvas.dispatchEvent(new PointerEvent(type, {
    pointerId: id, pointerType: "touch", isPrimary: id === 11, bubbles: true, cancelable: true, clientX: p.clientX, clientY: p.clientY }));
  const left = at(0.33, 0.55);
  const right = at(0.67, 0.55);
  const untouched = await read();
  touch("pointerdown", 11, at(0.3, 0.55));
  touch("pointerdown", 12, at(0.7, 0.55));
  await presented(3);
  touch("pointermove", 11, left);
  touch("pointermove", 12, right);
  await presented(20);
  const held = await read();
  touch("pointerup", 11, left);
  touch("pointerup", 12, right);
  extra = { untouched: [knob(untouched, left), knob(untouched, right)], held: [knob(held, left), knob(held, right)] };`
  const touched = await inChromium({ route, expression: starts("arena", { after: TOUCH }), timeoutMs: 120000, chromium })
  const knobs = touched.value?.extra ?? {}
  check(
    "gfx-demos: two touches pushed on the page's arena canvas draw a stick's knob under each, where the frame before had none",
    touched.error === undefined &&
      touched.value?.state === "running" &&
      knobs.held?.every((n) => n >= 20) === true &&
      knobs.untouched?.every((n) => n < 13) === true,
    JSON.stringify({ ...touched, value: { ...touched.value, pixels: touched.value?.pixels?.length } })
  )

  // One finger and then two on the courtyard's canvas. The page's clock is
  // this check's: every animation frame is stamped `clock.t`, which stands
  // still until `clock.step` is set. So the first frames hold the camera at
  // its first pose however slow the GPU, a sphere is where that pose puts it,
  // and what a touch did is read after the same second of the demo's time. The
  // demo turns by itself, but not for three seconds after a touch.
  //
  // The page times each frame to choose the size it draws the next at, and a
  // size changed between two reads changes the pixels with no touch at all. So
  // `performance.now` is this check's too: every read of it is a second after
  // the one before, every frame is over its budget, and the size is at its
  // least after the first few and stays there. `drawn` has an entry for each
  // frame, which opens at its first pass and keeps the size of every one, and
  // the checks below ask that from the frame of the first read on every
  // frame's sizes were the same.
  //
  // The sign's picture comes over the network, on no clock of this check's, so
  // the first read waits for the upload of it: a sign that came between two
  // reads would be pixels no touch changed.
  const STILL_CLOCK = `const clock = { t: 1000, step: 0, reads: 0 };
  let pictures = 0;
  const realUpload = GPUQueue.prototype.copyExternalImageToTexture;
  GPUQueue.prototype.copyExternalImageToTexture = function (...args) {
    pictures += 1;
    return realUpload.apply(this, args);
  };
  performance.now = () => (clock.reads += 1) * 1000;
  const drawn = [];
  let opened = false;
  const realViewport = GPURenderPassEncoder.prototype.setViewport;
  GPURenderPassEncoder.prototype.setViewport = function (x, y, width, height, ...rest) {
    if (!opened) drawn.push("");
    opened = true;
    drawn[drawn.length - 1] += width + "x" + height + " ";
    return realViewport.call(this, x, y, width, height, ...rest);
  };
  const realRequest = globalThis.requestAnimationFrame.bind(globalThis);
  globalThis.requestAnimationFrame = (f) => realRequest(() => { clock.t += clock.step; opened = false; f(clock.t); });`
  // Both points are from the canvas's middle, in canvas heights, which is what
  // the camera's angle spans: a sphere's middle at the first pose, as
  // courtyard.ts --held prints it, and the floor between two spheres.
  const YARD_SPHERE = [0.08, 0.175]
  const YARD_BESIDE = [-0.12, 0.24]
  const YARD_TOUCH = `const box = canvas.getBoundingClientRect();
  const at = ([x, y]) => ({ x: box.left + box.width / 2 + x * box.height, y: box.top + box.height / 2 + y * box.height });
  const finger = (type, id, p) => canvas.dispatchEvent(new PointerEvent(type, {
    pointerId: id, pointerType: "touch", isPrimary: id === 21, bubbles: true, cancelable: true, clientX: at(p).x, clientY: at(p).y }));
  const settled = async () => {
    await presented(2);
    clock.step = 50;
    await presented(20);
    clock.step = 0;
    await presented(3);
    return read();
  };
  const tap = async (p) => {
    finger("pointerdown", 21, p);
    await presented(2);
    finger("pointerup", 21, p);
    return settled();
  };
  const apart = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
  // The mean difference over the middle of the sphere, and the share of the whole picture that moved.
  const onSphere = (a, b) => {
    const cx = Math.round(canvas.width / 2 + ${YARD_SPHERE[0]} * canvas.height);
    const cy = Math.round(canvas.height / 2 + ${YARD_SPHERE[1]} * canvas.height);
    let sum = 0;
    for (let y = cy - 4; y <= cy + 4; y++) for (let x = cx - 4; x <= cx + 4; x++) sum += apart(a, b, (y * canvas.width + x) * 4);
    return sum / 81;
  };
  const moved = (a, b) => {
    let n = 0;
    for (let i = 0; i < a.length; i += 4) if (apart(a, b, i) > 12) n += 1;
    return n / (a.length / 4);
  };
  await wait(() => pictures > 0 || document.body.dataset.state === "error", 60000);
  await presented(3);
  const from = drawn.length - 1;
  const shown = frame.presents;
  const arrived = pictures;
  const first = await read();
  const beside = await tap(${JSON.stringify(YARD_BESIDE)});
  const lit = await tap(${JSON.stringify(YARD_SPHERE)});
  finger("pointerdown", 21, [0, 0]);
  await presented(2);
  finger("pointermove", 21, [0.3, 0]);
  await presented(2);
  finger("pointerup", 21, [0.3, 0]);
  const turned = await settled();
  finger("pointerdown", 21, [-0.2, 0]);
  finger("pointerdown", 22, [0.2, 0]);
  await presented(2);
  finger("pointermove", 21, [-0.3, 0]);
  finger("pointermove", 22, [0.3, 0]);
  const spread = await settled();
  finger("pointermove", 21, [-0.2, 0]);
  finger("pointermove", 22, [0.2, 0]);
  const closed2 = await settled();
  finger("pointerup", 21, [-0.2, 0]);
  finger("pointerup", 22, [0.2, 0]);
  extra = {
    // The sign was there before the first read, and nothing came after it.
    arrived: arrived === 1 && pictures === 1,
    // One entry a frame, the first read's and the last's among them.
    counted: drawn.length - from === frame.presents - shown + 1,
    sizes: [...new Set(drawn.slice(from))],
    beside: [onSphere(first, beside), moved(first, beside)],
    lit: [onSphere(beside, lit), moved(beside, lit)],
    turned: moved(lit, turned),
    spread: moved(turned, spread),
    back: moved(turned, closed2),
  };`
  const yard = await inChromium({
    route,
    expression: starts("courtyard", { before: STILL_CLOCK, after: YARD_TOUCH }),
    timeoutMs: 240000,
    chromium,
  })
  const yarded = yard.value?.extra ?? {}
  const yardRan = yard.error === undefined && yard.value?.state === "running" && yarded.sizes?.length === 1 && yarded.counted === true && yarded.arrived === true
  const yardDetail = JSON.stringify({ ...yard, value: { ...yard.value, pixels: yard.value?.pixels?.length } })
  check(
    "gfx-demos: a tap on a sphere of the page's courtyard changes that sphere's pixels, and a tap on the floor beside it changes none",
    yardRan && yarded.lit?.[0] > 60 && yarded.beside?.[0] === 0 && yarded.beside?.[1] === 0,
    yardDetail
  )
  check(
    "gfx-demos: one finger dragged across the page's courtyard turns the view",
    yardRan && yarded.turned > 0.3,
    yardDetail
  )
  // Closing the fingers undoes the spread. How far a spread goes, and that two
  // fingers turn nothing, are tests/gfx/checks/courtyard.js's to check: here
  // a wrong step or a turn would be undone too.
  check(
    "gfx-demos: two fingers spread on the page's courtyard move the view, and closing them again puts it back",
    yardRan && yarded.spread > 0.3 && yarded.back < 0.05,
    yardDetail
  )

  // One finger on the ballpark, on a page the size of a phone's. The board's
  // picture is written again only when the count on it changes, so each write
  // of a picture of its size after the setup is one home run. `memory` is the
  // module's, whether it makes its own or is given one.
  const PARK_BEFORE = `${STILL_CLOCK}
  const wrote = [];
  const realWrite = GPUQueue.prototype.writeTexture;
  GPUQueue.prototype.writeTexture = function (to, data, layout, size) {
    wrote.push(Array.isArray(size) ? size.slice(0, 2).join("x") : size.width + "x" + size.height);
    return realWrite.call(this, to, data, layout, size);
  };
  let memory = null;
  for (const name of ["instantiate", "instantiateStreaming"]) {
    const real = WebAssembly[name];
    WebAssembly[name] = async function (source, imports, ...rest) {
      const made = await real.call(WebAssembly, source, imports, ...rest);
      const given = Object.values(imports ?? {}).flatMap((of) => Object.values(of));
      const own = Object.values((made.instance ?? made).exports);
      memory ??= [...own, ...given].find((one) => one instanceof WebAssembly.Memory) ?? null;
      return made;
    };
  }`
  const PARK_TOUCH = `
  const sofar = () => wrote.splice(0);
  const pass = async (frames) => { clock.step = 100; await presented(frames); clock.step = 0; await presented(3); };
  const tap = async () => {
    const box = canvas.getBoundingClientRect();
    const finger = (type) => canvas.dispatchEvent(new PointerEvent(type, {
      pointerId: 21, pointerType: "touch", isPrimary: true, bubbles: true, cancelable: true,
      clientX: box.left + box.width / 2, clientY: box.top + box.height / 2,
    }));
    finger("pointerdown");
    await presented(2);
    finger("pointerup");
  };
  await presented(3);
  const setup = sofar();
  await pass(35);
  const idle = sofar();
  await tap();
  await pass(5);
  const flying = sofar();
  await pass(35);
  const landed = sofar();
  const bytes = [memory?.buffer.byteLength];
  for (let hit = 0; hit < 5; hit += 1) { await tap(); await pass(35); }
  bytes.push(memory?.buffer.byteLength);
  const more = sofar();
  // The tab goes away for a minute with the ball in the air and comes back: one
  // long frame, which is one short step to the ball, and then it flies on and
  // lands.
  const show = (visibilityState) => {
    Object.defineProperty(document, "visibilityState", { value: visibilityState, configurable: true });
    Object.defineProperty(document, "hidden", { value: visibilityState === "hidden", configurable: true });
    document.dispatchEvent(new Event("visibilitychange", { bubbles: true }));
  };
  await tap();
  show("hidden");
  clock.step = 60000;
  show("visible");
  await presented(1);
  await pass(3);
  const away = sofar();
  await pass(35);
  const back = sofar();
  const box = canvas.getBoundingClientRect();
  extra = { setup, idle, flying, landed, bytes, more, away, back, box: [box.width, box.height], page: [innerWidth, innerHeight] };`
  const park = await inChromium({
    route,
    drive: async ({ send, evaluate, open }) => {
      await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
      await send("Emulation.setTouchEmulationEnabled", { enabled: true })
      await open("/")
      return evaluate(starts("ballpark", { before: PARK_BEFORE, after: PARK_TOUCH }))
    },
    timeoutMs: 240000,
    chromium,
  })
  const parked = park.value?.extra ?? {}
  const parkRan = park.error === undefined && park.value?.state === "running"
  const parkDetail = JSON.stringify({ ...park, value: { ...park.value, pixels: park.value?.pixels?.length } })
  const BOARD_SIZE = "512x256"
  const isOnly = (writes, count) => writes?.length === count && writes.every((size) => size === BOARD_SIZE)
  // The gallery's own page, what every demo loads through it, and the ballpark's two.
  const PARK_ASKS = /^\/(?:|gallery\.mjs|mark\.svg|favicon\.ico|nish\/page[\w-]*\.mjs|shots\/\w+\.jpg|ballpark\.(?:wasm|mjs))$/
  check(
    "gfx-demos: the ballpark fills a page the size of a phone's and asks for its own module and loader, and no other file of its own",
    parkRan &&
      JSON.stringify(parked.page) === "[390,844]" &&
      JSON.stringify(parked.box) === "[390,844]" &&
      ["/ballpark.wasm", "/ballpark.mjs"].every((file) => park.requested.includes(file)) &&
      park.requested.every((file) => PARK_ASKS.test(file)),
    parkDetail
  )
  check(
    "gfx-demos: a tap on the page's ballpark paints its scoreboard again once, when the ball lands, and no tap paints nothing",
    parkRan && parked.setup?.includes(BOARD_SIZE) && isOnly(parked.idle, 0) && isOnly(parked.flying, 0) && isOnly(parked.landed, 1),
    parkDetail
  )
  check(
    "gfx-demos: five more home runs on the page's ballpark paint its scoreboard five times and leave its memory the size it was",
    parkRan && isOnly(parked.more, 5) && parked.bytes?.[0] > 0 && parked.bytes[0] === parked.bytes[1],
    parkDetail
  )
  check(
    "gfx-demos: a minute away from the page's ballpark leaves its ball in the air, and it still lands for one home run",
    parkRan && isOnly(parked.away, 0) && isOnly(parked.back, 1),
    parkDetail
  )

  // A card's pixel-ratio cap. Only trails sets one, of 1.5, which headless
  // Chromium's ratio of 1 never reaches, so the arena's button is given
  // data-max-pixel-ratio="0.5" before its click: at a ratio of
  // 1, a capped canvas is backed at half its CSS box, and the page hands the
  // module that size too. /arena.mjs is served as a wrapper that notes what
  // `pageSize` was called with and passes the call on to the built loader.
  // Each mutant is the built gallery.mjs with one use of the cap taken out,
  // served in its place, and must show the uncapped size.
  const builtGallery = fs.readFileSync(path.join(out, "gallery.mjs"), "utf8")
  const spy = path.join(scratch, "arena-spy.mjs")
  fs.writeFileSync(
    spy,
    'import { load as built } from "./arena-built.mjs"\nexport const load = async (source, imports) => {\n  const exports = await built(source, imports)\n  return { ...exports, pageSize: (width, height) => {\n    globalThis.pageSized = [width, height]\n    return exports.pageSize(width, height)\n  } }\n}\n'
  )
  const cappedRoute = (gallery) => (pathname) => {
    const headers = served(pathname)
    if (pathname === "/arena.mjs") {
      return { file: spy, headers }
    }
    if (pathname === "/arena-built.mjs") {
      return { file: path.join(out, "arena.mjs"), headers: served("/arena.mjs") }
    }
    return pathname === "/gallery.mjs" && gallery !== null ? { file: gallery, headers } : route(pathname)
  }
  const CAP = {
    before: `document.querySelector('.card[data-demo="arena"]').dataset.maxPixelRatio = "0.5";`,
    after: `const box = canvas.getBoundingClientRect();
  extra = { box: [Math.round(box.width * 0.5), Math.round(box.height * 0.5)], full: [Math.round(box.width), Math.round(box.height)], paged: globalThis.pageSized ?? null };`,
  }
  const capped = async (gallery) => {
    const got = await inChromium({
      route: cappedRoute(gallery),
      expression: starts("arena", CAP),
      timeoutMs: 120000,
      chromium,
    })
    const { size = null, extra = {}, state } = got.value ?? {}
    const same = (a, b) => Array.isArray(a) && Array.isArray(b) && a[0] === b[0] && a[1] === b[1]
    return {
      ran: got.error === undefined && state === "running" && extra.full?.[0] > 1 && extra.full?.[1] > 1,
      canvas: same(size, extra.box),
      paged: same(extra.paged, extra.box),
      detail: JSON.stringify({ error: got.error, state, size, extra }),
    }
  }
  const cap = await capped(null)
  check(
    "gfx-demos: a card with data-max-pixel-ratio backs its demo's canvas at that ratio of its CSS box",
    cap.ran && cap.canvas,
    cap.detail
  )
  check(
    "gfx-demos: a card with data-max-pixel-ratio hands its module's pageSize the capped size",
    cap.ran && cap.paged,
    cap.detail
  )
  const CAP_MUTANTS = [
    { guard: "the maxPixelRatio option the gallery passes startGfx", was: "      maxPixelRatio: cap,\n", to: "", loses: "canvas" },
    { guard: "the cap on the size the gallery hands pageSize", was: "backing(canvas, cap)", to: "backing(canvas, 0)", loses: "paged" },
    {
      guard: "the gallery's read of the card's data-max-pixel-ratio",
      was: "Number(card.dataset.maxPixelRatio) || 0",
      to: "0",
      loses: "canvas",
    },
  ]
  for (const [i, { guard, was, to, loses }] of CAP_MUTANTS.entries()) {
    const name = `gfx-demos: the gallery without ${guard} fails the cap's check`
    if (builtGallery.split(was).length !== 2) {
      check(name, false, `gallery.mjs has ${builtGallery.split(was).length - 1} of ${JSON.stringify(was)}, not one`)
      continue
    }
    const file = path.join(scratch, `gallery-cap-${i}.mjs`)
    fs.writeFileSync(file, builtGallery.replace(was, to))
    const mutant = await capped(file)
    check(name, mutant.ran && !mutant[loses], mutant.detail)
  }
}

// The attribute build.mjs gives a capped demo's card, the one gallery.mjs reads.
check(
  "gfx-demos: a demo row's maxPixelRatio becomes its card's data-max-pixel-ratio, and a row without one gets none",
  capAttribute({ maxPixelRatio: 1.5 }) === ' data-max-pixel-ratio="1.5"' &&
    capAttribute({}) === "" &&
    capAttribute({ maxPixelRatio: 0 }) === "",
  JSON.stringify([capAttribute({ maxPixelRatio: 1.5 }), capAttribute({})])
)

// The trails demo's cap in the page build.mjs wrote: its frame is ten
// full-screen passes, so its card alone is capped, at 1.5. The same reading
// of a page with that attribute cut must find no capped card.
const TRAILS_CAP = ' data-max-pixel-ratio="1.5"'
const cappedCards = (page) =>
  [...page.matchAll(/<button class="card"[^>]*data-demo="([^"]+)"([^>]*)>/g)]
    .filter(([, , rest]) => rest.includes("data-max-pixel-ratio"))
    .map(([, name, rest]) => `${name}${rest}`)
check(
  "gfx-demos: index.html caps the trails card at a pixel ratio of 1.5, and no other card",
  cappedCards(html).join() === `trails${TRAILS_CAP}`,
  JSON.stringify(cappedCards(html))
)
check(
  "gfx-demos: an index.html whose trails card has no data-max-pixel-ratio fails the cap's reading",
  html.split(TRAILS_CAP).length === 2 && cappedCards(html.replace(TRAILS_CAP, "")).length === 0,
  JSON.stringify(cappedCards(html.replace(TRAILS_CAP, "")))
)

/** nish/page/gfx-help, as the gallery serves it. */
const HELP_FILE = "/nish/page-gfx-help.mjs"

// Its twin: the gallery's own address opens no demo and fetches no module.
const QUIET = `(async () => {
  await new Promise((r) => setTimeout(r, 1500));
  return { state: document.body.dataset.state, canvas: document.querySelector("#stage canvas") !== null, path: location.pathname };
})()`
if (chromium !== null) {
  const quiet = await inChromium({ route, expression: QUIET, chromium })
  check(
    "gfx-demos: /, the gallery's own address, opens no demo and fetches no module",
    quiet.error === undefined &&
      quiet.value?.state === "idle" &&
      quiet.value?.canvas === false &&
      quiet.value?.path === "/" &&
      !quiet.requested.some((p) => p.endsWith(".wasm") || /^\/(?!gallery)\w+\.mjs$/.test(p)),
    JSON.stringify(quiet)
  )
  check(
    "gfx-demos: a page with WebGPU never fetches the screen for one without",
    quiet.error === undefined && !quiet.requested.includes(HELP_FILE),
    JSON.stringify(quiet)
  )
}

// With no WebGPU the page says so in nish/page/gfx's words, disables the cards
// and marks each "Needs WebGPU", and a click fetches no module. A disabled
// card's click runs nothing, so each card is enabled again before it is
// clicked: the click reaches run(), and its support guard is what
// keeps the module unfetched (startGfx fetches the module before it asks for
// an adapter, so without the guard each click requests a .wasm).
const NONE = `(async () => {
  const until = performance.now() + 5000;
  while (document.body.dataset.state === "idle" && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
  const disabled = [...document.querySelectorAll(".card")].every((c) => c.disabled);
  // Read while the cards are still disabled: the mark is on a disabled card.
  const mark = getComputedStyle(document.querySelector(".card .shot"), "::before").content;
  for (const card of document.querySelectorAll(".card")) {
    card.disabled = false;
    card.click();
  }
  await new Promise((r) => setTimeout(r, 1500));
  return {
    gpu: navigator.gpu === undefined ? "none" : String(await navigator.gpu.requestAdapter()),
    state: document.body.dataset.state,
    notice: document.getElementById("notice").textContent,
    reason: document.body.dataset.webgpu,
    mark,
    disabled,
    cards: document.querySelectorAll(".card").length,
    canvas: document.querySelector("#stage canvas") !== null,
  };
})()`
if (chromium !== null) {
  const none = await inChromium({ route, expression: NONE, webgpu: false, chromium })
  const value = none.value ?? {}
  check(
    "gfx-demos: with no WebGPU the page says so, disables and marks every card, and a click on a card enabled again fetches no module",
    none.error === undefined &&
      value.gpu === "none" &&
      value.state === "no-webgpu" &&
      value.reason === "no-webgpu" &&
      value.notice.startsWith("This browser has no WebGPU, so this page cannot run here.") &&
      value.mark === '"Needs WebGPU"' &&
      value.disabled === true &&
      value.cards === DEMOS.length &&
      value.canvas === false &&
      !none.requested.some((p) => p.endsWith(".wasm") || /^\/(?!gallery)\w+\.mjs$/.test(p)),
    JSON.stringify(none)
  )
}

// In place of the opening and the notice the page then shows
// nish/page/gfx-help's screen: the steps that turn WebGPU on in this
// Chromium, or, to a browser that has none (Firefox for Android, by its user
// agent), the browsers that do. Where the screen's file does not load, the
// notice is what the viewer reads.
const SCREEN = `(async () => {
  const until = performance.now() + 5000;
  while (document.body.dataset.screen === undefined && performance.now() < until) await new Promise((r) => setTimeout(r, 20));
  const screen = document.getElementById("screen");
  const visible = (e) => e !== null && e.checkVisibility();
  return {
    kind: screen.dataset.kind,
    title: screen.querySelector("h2")?.textContent,
    steps: screen.querySelectorAll("ol > li").length,
    codes: [...screen.querySelectorAll("ol code")].map((c) => c.textContent),
    copies: screen.querySelectorAll("ol button").length,
    again: visible(screen.querySelector(".gfx-help-again")),
    rows: screen.querySelectorAll("tbody tr").length,
    table: visible(screen.querySelector("tbody")),
    first: screen.querySelector("tbody tr")?.textContent,
    hero: visible(document.querySelector(".hero")),
    notice: visible(document.getElementById("notice")),
    wide: document.documentElement.scrollWidth > innerWidth,
  };
})()`
const FIREFOX_ANDROID = `Object.defineProperty(Navigator.prototype, "userAgent", {
  get: () => "Mozilla/5.0 (Android 15; Mobile; rv:146.0) Gecko/146.0 Firefox/146.0",
})`
if (chromium !== null) {
  const enable = await inChromium({ route, expression: SCREEN, webgpu: false, chromium })
  const on = enable.value ?? {}
  check(
    "gfx-demos: with WebGPU off in a browser that has it, the page shows the steps that turn it on, each address with a copy button",
    on.kind === "enable" &&
      on.title === "Turn on WebGPU in Chrome" &&
      on.steps >= 3 &&
      on.codes.includes("chrome://flags/#enable-unsafe-webgpu") &&
      on.copies === on.codes.length &&
      on.again === true &&
      on.rows > 0 &&
      on.table === false &&
      on.hero === false &&
      on.notice === false &&
      on.wide === false,
    JSON.stringify(enable)
  )
  const unsupported = await inChromium({
    route,
    expression: SCREEN,
    webgpu: false,
    init: FIREFOX_ANDROID,
    chromium,
  })
  const off = unsupported.value ?? {}
  check(
    "gfx-demos: in a browser that has no WebGPU, the page shows the browsers that do, the viewer's system first, and no steps",
    off.kind === "unsupported" &&
      off.title === "This browser does not support WebGPU" &&
      off.steps === 0 &&
      off.table === true &&
      off.first?.includes("Android") &&
      off.first?.includes("Your system") &&
      off.hero === false &&
      off.notice === false,
    JSON.stringify(unsupported)
  )
  const lost = await inChromium({
    route: (pathname) => (pathname === HELP_FILE ? null : route(pathname)),
    expression: SCREEN,
    webgpu: false,
    chromium,
  })
  check(
    "gfx-demos: where the screen's file does not load, the notice keeps the advice",
    lost.error === undefined &&
      lost.requested.includes(HELP_FILE) &&
      lost.value?.notice === true &&
      lost.value?.hero === true &&
      lost.value?.kind === undefined,
    JSON.stringify(lost)
  )
}

// ---- the headers ------------------------------------------------------------

/**
 * What is wrong with the headers `text`, a _headers file, gives the served
 * gallery: each path Pages serves (every file in demos/ but _headers, and /)
 * needs COOP same-origin and COEP require-corp to be isolated, takes at most
 * one Cache-Control (Pages joins two rules' values), and the page and its
 * manifest are revalidated on every load. A .wasm, .mjs, .jpg, .png or .txt
 * is kept for a while, so each needs a max-age.
 */
const headerFaults = (text) => {
  let rules
  try {
    rules = parseHeaders(text)
  } catch (error) {
    return [String(error.message)]
  }
  const routes = DEMOS.map(({ name }) => `/${name}`)
  const paths = [
    "/",
    ...routes,
    ...fs
      .readdirSync(out, { recursive: true })
      .filter((name) => fs.statSync(path.join(out, name)).isFile() && name !== "_headers")
      .map((name) => `/${name.split(path.sep).join("/")}`),
  ]
  const faults = []
  for (const pathname of paths) {
    const got = headersFor(rules, pathname)
    const one = (name) => (got.get(name)?.length === 1 ? got.get(name)[0] : got.get(name))
    if (one("cross-origin-opener-policy") !== "same-origin") {
      faults.push(`${pathname}: COOP ${JSON.stringify(got.get("cross-origin-opener-policy"))}`)
    }
    if (one("cross-origin-embedder-policy") !== "require-corp") {
      faults.push(`${pathname}: COEP ${JSON.stringify(got.get("cross-origin-embedder-policy"))}`)
    }
    if ((got.get("cache-control")?.length ?? 0) > 1) {
      faults.push(`${pathname}: Cache-Control ${JSON.stringify(got.get("cache-control"))}`)
    }
    const page = pathname === "/" || pathname.endsWith(".html") || routes.includes(pathname)
    if ((page || pathname === "/manifest.json") && one("cache-control") !== "no-cache") {
      faults.push(`${pathname}: Cache-Control ${JSON.stringify(got.get("cache-control"))}, not no-cache`)
    }
    if (/\.(wasm|mjs|jpg|png|txt)$/.test(pathname) && !/\bmax-age=[1-9]/.test(one("cache-control"))) {
      faults.push(`${pathname}: Cache-Control ${JSON.stringify(got.get("cache-control"))}, no max-age`)
    }
  }
  return faults
}
const headersText = fs.readFileSync(path.join(out, "_headers"), "utf8")
const faults = headerFaults(headersText)
check(
  "gfx-demos: demos/_headers gives every served path COOP same-origin, COEP require-corp and at most one Cache-Control, and every page (each demo's /<name> too) no-cache, and every .wasm, .mjs, .jpg, .png and .txt a max-age",
  faults.length === 0,
  faults.join("; ")
)
// Its twin: the same file with COEP taken off and a second Cache-Control rule
// over the loaders is refused, naming both.
const brokenHeaders = headersText
  .replace(/^\s+Cross-Origin-Embedder-Policy:.*\n/m, "")
  .concat("\n/nish/*\n  Cache-Control: no-store\n")
const brokenFaults = headerFaults(brokenHeaders)
// And a _headers that forgets a demo's address leaves its page cached.
const unrouted = headerFaults(headersText.replace(/^\/nave\n\s+Cache-Control:.*\n/m, ""))
// Nor does a picture or a licence beside the page fall under another rule.
const BESIDE = ["courtyard-sign.png", "LICENSE-roboto.txt"]
const unkept = BESIDE.map((name) => {
  const at = headersText.indexOf(`/${name}\n`)
  return headerFaults(headersText.slice(0, at) + headersText.slice(headersText.indexOf("\n\n", at)))
})
check(
  "gfx-demos: a _headers with no rule for /nave, or none for /courtyard-sign.png or /LICENSE-roboto.txt, is refused, naming that one path",
  unrouted.length === 1 &&
    unrouted[0].startsWith("/nave: Cache-Control") &&
    unkept.every((found, i) => found.length === 1 && found[0].startsWith(`/${BESIDE[i]}: Cache-Control`)),
  [...unrouted, ...unkept.flat()].join("; ")
)
check(
  "gfx-demos: a _headers without COEP and with two Cache-Control rules on nish/page-gfx.mjs is refused, naming both",
  brokenFaults.some((f) => f.startsWith("/: COEP")) &&
    brokenFaults.some((f) => f.startsWith("/nish/page-gfx.mjs: Cache-Control")),
  brokenFaults.join("; ")
)

// The page as Pages serves it is isolated on its first load: the threaded
// demos get a shared memory with no service worker and no reload.
const FIRST_LOAD = `(async () => {
  await new Promise((r) => setTimeout(r, 1500));
  return {
    isolated: globalThis.crossOriginIsolated === true,
    shared: typeof SharedArrayBuffer,
    workers: navigator.serviceWorker ? (await navigator.serviceWorker.getRegistrations()).length : -1,
  };
})()`
if (chromium !== null) {
  const first = await inChromium({ route, expression: FIRST_LOAD, webgpu: false, chromium })
  check(
    "gfx-demos: served with demos/_headers' headers, the page is cross-origin isolated on its first load, with no service worker and coi-sw.js never fetched",
    first.error === undefined &&
      first.value?.isolated === true &&
      first.value?.shared === "function" &&
      first.value?.workers === 0 &&
      !(first.requested ?? ["/coi-sw.js"]).includes("/coi-sw.js"),
    JSON.stringify(first)
  )
  // Its twin: served with no headers (and no coi-sw.js, so the page cannot
  // reload under the expression), the page is not isolated and asks for the
  // worker.
  const bare = await inChromium({
    route: serving({ bare: true, noWorker: true }),
    expression: FIRST_LOAD,
    webgpu: false,
    chromium,
  })
  check(
    "gfx-demos: served with no headers, the page is not cross-origin isolated and asks for coi-sw.js",
    bare.error === undefined && bare.value?.isolated === false && (bare.requested ?? []).includes("/coi-sw.js"),
    JSON.stringify(bare)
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
    answered[0][1]["cross-origin-resource-policy"] === "same-origin" &&
    answered[0][1]["content-type"] === "text/html",
  JSON.stringify(answered)
)

// gallery.mjs's isolate(), run twice in a context that stands in for a page
// the worker controls and that is still not isolated (a browser without the
// headers' support): the session's guard lets it reload once, never in a loop.
const reloads = async () => {
  const source = fs.readFileSync(path.join(out, "gallery.mjs"), "utf8")
  const found = /^const isolate = async \(\) => \{\n[\s\S]*?\n\}\n/m.exec(source)
  if (found === null) {
    return { error: "no isolate in gallery.mjs" }
  }
  const stored = new Map()
  const done = { reloads: 0, registered: [] }
  const page = () =>
    vm.createContext({
      crossOriginIsolated: false,
      isSecureContext: true,
      navigator: { serviceWorker: { register: async (url) => done.registered.push(url), ready: Promise.resolve() } },
      sessionStorage: {
        getItem: (k) => (stored.has(k) ? stored.get(k) : null),
        setItem: (k, v) => stored.set(k, String(v)),
      },
      location: { reload: () => (done.reloads += 1) },
    })
  for (let load = 0; load < 3; load++) {
    await vm.runInContext(`let game = null; ${found[0]}; isolate()`, page())
  }
  return done
}
const reloaded = await reloads()
check(
  "gfx-demos: gallery.mjs registers coi-sw.js on every load of a page that stays unisolated and reloads it only once",
  reloaded.reloads === 1 && reloaded.registered.length === 3 && reloaded.registered.every((u) => u === "coi-sw.js"),
  JSON.stringify(reloaded)
)

fs.rmSync(scratch, { recursive: true, force: true })
const counted = lines.filter((line) => !line.startsWith("skip "))
process.stdout.write(`${lines.join("\n")}\nchecks: ${counted.length}\n`)
