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
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { hasPlaywright } from "./page.mjs"

const repository = fileURLToPath(new URL("../..", import.meta.url))
const folder = path.join(repository, "build", "realtime-scene")
const compiler = path.resolve(repository, process.env.NISH ?? "build/nish")

/** The page: `window.scene` is the running game, and `window.times` a time for each frame drawn. */
const HTML = `<!doctype html>
<meta charset="utf-8">
<title>scene</title>
<style>html, body { margin: 0 } canvas { display: block; width: 100vw; height: 100vh }</style>
<canvas id="screen" width="1920" height="1080"></canvas>
<script type="module">
const next = globalThis.requestAnimationFrame.bind(globalThis)
window.times = []
globalThis.requestAnimationFrame = (frame) =>
  next((now) => {
    const drawn = window.scene?.stats.frames
    const from = performance.now()
    frame(now)
    const time = performance.now() - from
    if (window.scene?.stats.frames > drawn) {
      window.times.push(time)
    }
  })
const { startGfx } = await import("/runtime/page-gfx.mjs")
const loader = await import("./main.mjs")
window.scene = await startGfx(document.getElementById("screen"), "main.wasm", {
  loader,
  onError: (error) => reportError(error),
})
</script>
`

/** Runs one tool of the build, and throws what it printed when it fails. */
const run = (command, args) => {
  const ran = spawnSync(command, args, { cwd: repository, encoding: "utf8" })
  if (ran.status !== 0) {
    throw new Error(`${path.basename(command)} failed: ${ran.error?.message ?? ran.stderr + ran.stdout}`)
  }
}

const buildScene = () => {
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  const types = path.join(folder, "main.d.ts")
  run(compiler, ["bench/realtime/scene.ts", "--target", "wasm32", "--emit-dts", types, "-o", `${folder}/`])
  const modules = readdirSync(folder).filter((name) => name.endsWith(".ll"))
  run("bash", [
    "scripts/build.sh",
    ...modules.map((name) => path.join(folder, name)),
    "runtime/runtime-wasm.c",
    "-o",
    path.join(folder, "main.wasm"),
    "--profile",
    "wasm-host",
  ])
  writeFileSync(path.join(folder, "index.html"), HTML)
}

/**
 * `openScene`'s options for a row about waiting: the look at each submit, on a
 * canvas so small that a software GPU's drawing does not hide the wait.
 */
export const LOOKED = { submits: "looked", viewport: { width: 640, height: 360 } }

let built = false

/**
 * Opens the scene, waits until it draws, and answers `{ page, counts, nextFrames }`:
 * the page, a function that reads the scene's own counts and throws unless
 * every frame was ready and drew something, and one that times the frames to
 * come. Answers `{ notMeasured }` where
 * there is no compiler or no browser, and throws when the scene does not build.
 * `options` goes to the page as it is: `viewport` is its size, and `submits`
 * names an export of the scene to read, with the time, at each submit.
 */
export const openScene = async (openPage, options = {}) => {
  if (!existsSync(compiler)) {
    return { notMeasured: `${path.relative(repository, compiler)} is not built` }
  }
  if (!built) {
    buildScene()
    built = true
  }
  if (!hasPlaywright()) {
    return { notMeasured: "Playwright is not installed" }
  }
  const { page } = await openPage({ path: "/build/realtime-scene/index.html", ...options })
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
   * The callback times of the next `count` frames, in milliseconds. It throws
   * when the scene stops before it has drawn them, because no more would come.
   */
  const nextFrames = async (count) => {
    await page.evaluate(() => {
      window.times.length = 0
    })
    await page.waitForFunction(
      (wanted) => window.times.length >= wanted || !window.scene.running,
      count,
      // The row's own deadline ends a wait for frames that are only slow.
      { timeout: 0 }
    )
    const times = await page.evaluate((wanted) => window.times.slice(0, wanted), count)
    if (times.length < count) {
      throw new Error(`the scene stopped after ${times.length} of ${count} frames`)
    }
    return times
  }
  return { page, counts, nextFrames }
}
