// Builds scene.ts for the page, once a run, and opens it for a row.
//
// It is built wherever there is a compiler, `NISH` or `build/nish`, and before
// the browser is looked for: a scene that no longer compiles fails its rows on a
// machine that cannot draw it too.
//
// The page is written beside the module it loads, in build/realtime-scene/. It
// times each animation-frame callback that draws, whole, so what a frame records,
// checks and encodes is all in the reading, and what the GPU then does is not. A
// callback that finds the GPU still busy draws nothing and is left out: counted,
// it would pull the median down on a slow GPU.
//
// NISH_BENCH_BASE names a second checkout, with a build/nish of its own. Each row
// that opens the scene then races "here" against "base": the other checkout's
// scene, compiler and page runtime, timed by this one's harness. With
// NISH_BENCH_BUILDS set, they race this checkout's module built four ways instead.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { hasPlaywright } from "./page.mjs"

const repository = fileURLToPath(new URL("../..", import.meta.url))
const compiler = path.resolve(repository, process.env.NISH ?? "build/nish")
const base = process.env.NISH_BENCH_BASE

/** The module's four builds, each with what it adds to `scripts/build.sh`. */
const BUILDS = {
  size: [],
  "size-simd128": ["--cpu", "simd128"],
  speed: ["--opt", "speed"],
  "speed-simd128": ["--opt", "speed", "--cpu", "simd128"],
}

/** The build that won, which is the one the guide recommends and every other row runs. */
const BUILT = "speed-simd128"

const raced = base === undefined ? undefined : ["here", "base"]
/** What a row that opens the scene lists as its `candidates`: the builds, or two checkouts, or nothing to race. */
export const commits = process.env.NISH_BENCH_BUILDS ? Object.keys(BUILDS) : raced

/**
 * Where the scene runs: on the page, or in a worker that hears the page's input
 * over shared memory or over messages.
 */
const LAYOUTS = ["page", "worker-shared", "worker-message"]

/** The `candidates` of a row that a layout can move: two checkouts when there are two, else the layouts. */
export const layouts = commits ?? LAYOUTS

/** Carries what a scene in a worker counts, and what the page asks it, past the runtime's own messages. */
const SCENE_CHANNEL = "nish-realtime-scene"

/**
 * The page. `window.scene` is the running game, and `window.times` a time for
 * each frame drawn. `window.replays` is the part of each that came after the
 * program's last function returned, which is the runtime checking, uploading and
 * encoding what the program recorded. `window.shown` is when the GPU had
 * finished the first frame, in milliseconds from the navigation.
 */
const HTML = `<!doctype html>
<meta charset="utf-8">
<title>scene</title>
<style>html, body { margin: 0 } canvas { display: block; width: 100vw; height: 100vh }</style>
<canvas id="screen" width="1920" height="1080"></canvas>
<script type="module">
window.times = []
window.replays = []
const layout = location.hash.slice(1)
if (layout.startsWith("worker-")) {
  await import("./layout.mjs").then(({ startInWorker }) => startInWorker(layout.slice("worker-".length)))
} else {
  await import("./layout.mjs").then(({ startOnPage }) => startOnPage())
}
</script>
`

/** The page's module: starts the scene in either layout, and fills what the rows read. */
const LAYOUT = `
export const startOnPage = async () => {
const next = globalThis.requestAnimationFrame.bind(globalThis)
let recorded = 0
let queue
const { submit } = GPUQueue.prototype
GPUQueue.prototype.submit = function (buffers) {
  queue = this
  return submit.call(this, buffers)
}
globalThis.requestAnimationFrame = (frame) =>
  next((now) => {
    const drawn = window.scene?.stats.frames
    const from = performance.now()
    frame(now)
    const to = performance.now()
    if (window.scene?.stats.frames > drawn) {
      window.times.push(to - from)
      window.replays.push(to - recorded)
      if (window.times.length === 1) {
        // The one frame that is timed to the GPU's end; the rest pay for no wrapper.
        GPUQueue.prototype.submit = submit
        queue.onSubmittedWorkDone().then(() => {
          window.shown = performance.now()
        })
      }
    }
  })
const { startGfx } = await import("/runtime/page-gfx.mjs")
const { load } = await import("./main.mjs")
/** The game with \`post\`, the last function a frame calls, noting when it returned. */
const loader = {
  load: async (...given) => {
    const game = await load(...given)
    return {
      ...game,
      post: (alpha) => {
        game.post(alpha)
        recorded = performance.now()
      },
    }
  },
}
window.scene = await startGfx(document.getElementById("screen"), "main.wasm", {
  loader,
  onError: (error) => reportError(error),
})
}

export const startInWorker = async (channel) => {
  const heard = new BroadcastChannel("${SCENE_CHANNEL}")
  let answer
  heard.onmessage = ({ data }) => {
    if (data.time !== undefined) {
      window.times.push(data.time)
      window.replays.push(data.replay)
    } else if (data.shown !== undefined) {
      window.shown = data.shown - performance.timeOrigin
    } else if (data.counts !== undefined) {
      answer(data.counts)
    }
  }
  const { startGfxWorker } = await import("/runtime/page-gfx-worker.mjs")
  const game = await startGfxWorker(document.getElementById("screen"), "main.wasm", {
    channel,
    loaderUrl: "worker.mjs",
    onError: (error) => reportError(error),
  })
  let last
  const ask = () =>
    new Promise((resolve) => {
      answer = resolve
      heard.postMessage({ ask: "counts" })
    })
  window.scene = {
    get running() {
      return game.running
    },
    // Asked first: a worker that has stopped answers nothing.
    stop: async () => {
      last = ask()
      await last
      game.stop()
    },
    module: { counts: () => last ?? ask() },
  }
}
`

/** The scene's loader in a worker: times each callback that draws, as the page's module does there. */
const WORKER = `
import { load as loadScene } from "./main.mjs"
const told = new BroadcastChannel("${SCENE_CHANNEL}")
const next = globalThis.requestAnimationFrame.bind(globalThis)
const { submit } = GPUQueue.prototype
let submitted = false
let shown = false
let recorded = 0
GPUQueue.prototype.submit = function (buffers) {
  submit.call(this, buffers)
  submitted = true
  if (!shown) {
    shown = true
    this.onSubmittedWorkDone().then(() => told.postMessage({ shown: performance.timeOrigin + performance.now() }))
  }
}
globalThis.requestAnimationFrame = (frame) =>
  next((now) => {
    submitted = false
    const from = performance.now()
    frame(now)
    const to = performance.now()
    if (submitted) {
      told.postMessage({ time: to - from, replay: to - recorded })
    }
  })
export const load = async (...given) => {
  const game = await loadScene(...given)
  told.onmessage = ({ data }) => {
    if (data.ask === "counts") {
      told.postMessage({ counts: game.counts() })
    }
  }
  return {
    ...game,
    post: (alpha) => {
      game.post(alpha)
      recorded = performance.now()
    },
  }
}
`

/** Runs one tool of the build, and throws what it printed when it fails. */
const run = (root, command, args) => {
  const ran = spawnSync(command, args, { cwd: root, encoding: "utf8" })
  if (ran.status !== 0) {
    throw new Error(`${path.basename(command)} failed: ${ran.error?.message ?? ran.stderr + ran.stdout}`)
  }
}

/** Each folder this run has built the scene in. */
const built = new Set()

/**
 * Builds the scene of `candidate`, a checkout or one of `BUILDS`, once a run, and answers
 * `{ root, folder }`: the checkout, and where in it the scene is. Answers
 * `{ notMeasured }` where there is no compiler, and throws when the scene does
 * not build.
 */
export const buildScene = (candidate) => {
  const root = candidate === "base" ? path.resolve(base) : repository
  const nish = candidate === "base" ? path.join(root, "build", "nish") : compiler
  const flags = BUILDS[candidate] ?? BUILDS[BUILT]
  const folder = path.join(
    root,
    "build",
    BUILDS[candidate] === undefined ? "realtime-scene" : `realtime-scene-${candidate}`
  )
  if (!existsSync(nish)) {
    return { notMeasured: `${path.relative(repository, nish)} is not built` }
  }
  if (built.has(folder)) {
    return { root, folder }
  }
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  const types = path.join(folder, "main.d.ts")
  run(root, nish, ["bench/realtime/scene.ts", "--target", "wasm32", "--emit-dts", types, "-o", `${folder}/`])
  const modules = readdirSync(folder).filter((name) => name.endsWith(".ll"))
  run(root, "bash", [
    "scripts/build.sh",
    ...modules.map((name) => path.join(folder, name)),
    "runtime/runtime-wasm.c",
    "-o",
    path.join(folder, "main.wasm"),
    "--profile",
    "wasm-host",
    ...flags,
  ])
  writeFileSync(path.join(folder, "index.html"), HTML)
  writeFileSync(path.join(folder, "layout.mjs"), LAYOUT)
  writeFileSync(path.join(folder, "worker.mjs"), WORKER)
  built.add(folder)
  return { root, folder }
}

/**
 * `openScene`'s options for a row about waiting: the look at each submit, on a
 * canvas so small that a software GPU's drawing does not hide the wait.
 */
export const LOOKED = { submits: "looked", viewport: { width: 640, height: 360 } }

/**
 * Opens the scene of `candidate`'s checkout, waits until it draws, and answers
 * what `openPage` does with `counts` and `nextFrames`: a function that reads the
 * scene's own counts and throws unless every frame was ready and drew something,
 * and one that times the frames to come. Answers `{ notMeasured }` where
 * there is no compiler or no browser, and throws when the scene does not build.
 *
 * The other options go to the page as they are: `viewport` is its size, and
 * `submits` names an export of the scene to read, with the time, at each submit.
 */
export const openScene = async (openPage, { candidate, ...options } = {}) => {
  const { root, folder, notMeasured } = buildScene(candidate)
  if (notMeasured !== undefined) {
    return { notMeasured }
  }
  if (!hasPlaywright()) {
    return { notMeasured: "Playwright is not installed" }
  }
  const opened = await openPage({
    path: `/build/${path.basename(folder)}/index.html${LAYOUTS.includes(candidate) ? `#${candidate}` : ""}`,
    root,
    ...options,
  })
  const { page } = opened
  await page.waitForFunction(() => window.scene !== undefined && window.times.length > 0)
  const counts = async () => {
    const text = await page.evaluate(() => window.scene.module.counts())
    const [, unready, shadow, depth, colour, instances] = text
      .match(/^frames \d+ unready (\d+) draws (\d+), (\d+) and (\d+) instances (\d+)$/)
      .map(Number)
    // The colour is drawn where the depth is equal, so it needs every depth
    // draw, and what is in view is what throws a shadow.
    if (unready !== 0 || depth === 0 || depth !== colour || depth !== shadow) {
      throw new Error(`the scene did not draw: ${text}`)
    }
    return { draws: shadow + depth + colour, instances }
  }
  /**
   * The callback times of the next `count` frames, in milliseconds, or the part
   * of each that `list` "replays" names. It throws
   * when the scene stops before it has drawn them, because no more would come.
   */
  const nextFrames = async (count, list = "times") => {
    await page.evaluate(() => {
      window.times.length = 0
      window.replays.length = 0
    })
    await page.waitForFunction(
      (wanted) => window.times.length >= wanted || !window.scene.running,
      count,
      // The row's own deadline ends a wait for frames that are only slow.
      { timeout: 0 }
    )
    const times = await page.evaluate(([name, wanted]) => window[name].slice(0, wanted), [list, count])
    if (times.length < count) {
      throw new Error(`the scene stopped after ${times.length} of ${count} frames`)
    }
    return times
  }
  return { ...opened, counts, nextFrames }
}
