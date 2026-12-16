// The page's read-only stats hook over stand-ins: createGfxLoop's `timing()`
// on a clock this script moves, then startGfx's `info()` over a fake device,
// adapter and module, and `gameInfo`'s parse. Run by tests/gfx/checks/info.js
// in a process of its own over the page-gfx.mjs at argv[2] (the real one or
// a mutant), as startGfx is async and the checks are not; it prints one JSON
// line, each check's answer by name, or what threw.
const [page, web] = process.argv.slice(2)
const { createGfxLoop, gameInfo, startGfx } = await import(page)
const { fakeDevice } = await import(web)

const got = {}
const answer = (name, ok) => {
  got[name] = ok
}
const near = (a, b) => Math.abs(a - b) < 1e-9

/** A loop over a module with no hooks, whose frames run when `at` says. */
const loopOver = () => {
  let pending = null
  const app = [60, 8, 2, 0, 0, 1, 0, 64, 40, 0, 0, 0, 0, 0, 1]
  const game = {
    step: () => {},
    draw: () => {},
    views: () => ({ storage: { GFX_APP: app, GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) } }),
  }
  const loop = createGfxLoop({
    game,
    requestFrame: (f) => {
      pending = f
      return 1
    },
    cancelFrame: () => {},
    now: () => 0,
  })
  const at = (ms) => {
    const f = pending
    pending = null
    f?.(ms)
  }
  return { loop, at }
}

try {
  {
    const { loop, at } = loopOver()
    const before = loop.timing()
    answer("timing: before a frame, fps and worstMs are 0", before.fps === 0 && before.worstMs === 0)
    // Frames 20 ms apart, one 100 ms hitch, then 20 ms again.
    let t = 1000
    at(t)
    for (let i = 0; i < 10; i++) {
      t += 20
      at(t)
    }
    const steady = loop.timing()
    answer("timing: frames 20 ms apart read as 50 fps", near(steady.fps, 50) && near(steady.meanMs, 20))
    answer("timing: each 20 ms frame of a 60 Hz app ran one step", steady.steps === 1)
    t += 100
    at(t)
    const hitch = loop.timing()
    answer("timing: a 100 ms frame is the worst of the last second", hitch.worstMs === 100)
    answer("timing: the mean moves a tenth of the way to a 100 ms frame", near(hitch.meanMs, 28))
    for (let i = 0; i < 60; i++) {
      t += 20
      at(t)
    }
    const later = loop.timing()
    answer("timing: a 100 ms frame more than a second old is not the worst", later.worstMs === 20)
  }

  globalThis.fetch = async () =>
    new Response(new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]), { headers: { "content-type": "application/wasm" } })
  globalThis.devicePixelRatio = 2
  let frames = []
  globalThis.requestAnimationFrame = (f) => {
    frames.push(f)
    return frames.length
  }
  globalThis.cancelAnimationFrame = () => {}
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  }
  const memory = new WebAssembly.Memory({ initial: 1 })
  const field = (i) => ({ at: i * 64, length: 16 })
  const layout = Object.fromEntries(
    ["GFX_APP", "GFX_INSTANCES", "GFX_RUNS", "GFX_FRAME", "GFX_TEXELS", "GFX_TEXTURES", "GFX_FRAMEBUFFER_WINDOW"].map(
      (n, i) => [n, field(i + 1)]
    )
  )
  // 60 steps a second, a render divisor of 2, no dynamic resolution.
  const app = [60, 8, 2, 0, 0, 1, 0, 64, 40, 0, 0, 0, 0, 0, 2]
  let asked = 0
  const game = {
    start: () => {},
    draw: () => {},
    memory,
    layout,
    pageInfo: () => {
      asked++
      return "velocity grid: 128x72\nno colon here\n: no label\ndye grid: 512x288"
    },
    views: () => ({ storage: { GFX_APP: app, GFX_RUNS: new Int32Array(16), GFX_FRAME: new Int32Array(16) } }),
  }
  const device = fakeDevice()
  // Each frame's work settles at once, so no frame waits on the one before.
  device.queue.onSubmittedWorkDone = () => Promise.resolve()
  const gpu = {
    requestAdapter: async () => ({ info: { description: " Test GPU " }, requestDevice: async () => device }),
    getPreferredCanvasFormat: () => "rgba8unorm",
  }
  const context = { configure: () => {}, getCurrentTexture: () => ({ createView: () => ({}) }) }
  const canvas = {
    width: 128,
    height: 80,
    tabIndex: 0,
    style: { width: "", height: "" },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 64, height: 40 }),
    getContext: () => context,
    focus() {},
    addEventListener() {},
    removeEventListener() {},
  }
  let failed = null
  const running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    onError: (e) => {
      failed = String(e?.message ?? e)
    },
  })
  for (let i = 0; i < 8 && frames.length > 0; i++) {
    const now = frames
    frames = []
    for (const f of now) {
      f(2000 + i * 25)
    }
  }
  answer("info: the frames never ask the module for its pageInfo", asked === 0 && failed === null)
  const info = running.info()
  answer("info: fps and worstMs are the loop's timing", near(info.fps, 40) && info.worstMs === 25)
  answer(
    "info: the canvas's backing, its CSS box and the device pixel ratio",
    info.width === canvas.width && info.height === canvas.height && info.cssWidth === 64 && info.cssHeight === 40 && info.ratio === 2
  )
  answer(
    "info: the app's step rate, render divisor and frames in flight, with no dynamic scale",
    info.stepsPerSecond === 60 && info.divisor === 2 && info.scale === null && info.framesInFlight === 2 && info.inFlight >= 0
  )
  answer("info: the adapter's name, trimmed", info.adapter === "Test GPU")
  answer("info: one thread with no workers", info.threads === 1)
  answer(
    "info: the module's labelled pageInfo lines, asked once a call",
    asked === 1 &&
      JSON.stringify(info.game) ===
        JSON.stringify([
          { label: "velocity grid", value: "128x72" },
          { label: "dye grid", value: "512x288" },
        ])
  )
  running.stop()

  const many = Array.from({ length: 40 }, (_, i) => `row ${i}: ${"x".repeat(200)}`).join("\n")
  const parsed = gameInfo(many)
  answer(
    "gameInfo: at most 16 values of at most 80 characters",
    parsed.length === 16 && parsed.every((p) => p.value.length === 80) && parsed[15].label === "row 15"
  )
  answer("gameInfo: no text gives no values", gameInfo(undefined).length === 0 && gameInfo("").length === 0)
} catch (e) {
  got.threw = String(e?.stack ?? e)
}
console.log(JSON.stringify(got))
