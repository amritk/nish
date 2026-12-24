// The browser side of bench/realtime: a loopback server that isolates the pages
// it serves, headless Chromium with its frame limits off, and the GPU timer
// that a --gpu run puts on whichever thread draws.
import { createReadStream, statSync } from "node:fs"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

const repository = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..")

/** Gives `start` a deadline, and says what was waited for when it passes. */
export const within = async (what, ms, start) => {
  const late = new Error(`${what}: no answer within ${ms} ms`)
  const begun = performance.now()
  let timer
  try {
    const answer = await Promise.race([
      start(),
      new Promise((_, fail) => {
        timer = setTimeout(() => fail(late), ms)
      }),
    ])
    // No timer fires while `start` holds the thread, so a late answer can still
    // arrive ahead of its own deadline.
    if (performance.now() - begun > ms) {
      throw late
    }
    return answer
  } finally {
    clearTimeout(timer)
  }
}

const TYPES = {
  ".css": "text/css",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".png": "image/png",
  ".wasm": "application/wasm",
}

/**
 * The file in `folder` that a request's URL names, and the path it asked for.
 * `undefined` covers a URL that cannot name one at all, such as a stray `%` or
 * a zero byte, because a page's bad link is a 404 and not the end of the run.
 */
const fileFor = (folder, url) => {
  try {
    const name = decodeURIComponent(new URL(url, "http://localhost").pathname)
    const file = path.join(folder, name)
    return file.startsWith(folder + path.sep) && statSync(file).isFile() ? { path: name, file } : undefined
  } catch {
    return undefined
  }
}

/**
 * Serves `folder` on a free loopback port. `prelude` goes ahead of every worker
 * script, because Playwright's init scripts reach pages only. `served` lists
 * the files answered, in order, for the row that weighs a page's download.
 * `report` is told of every file the page asked for and did not get.
 */
const serve = async (folder, prelude, report) => {
  const served = []
  const server = createServer((request, response) => {
    // Without both of these the page is not cross-origin isolated, and its
    // performance.now() is rounded to 100 µs instead of 5 µs.
    response.setHeader("Cross-Origin-Opener-Policy", "same-origin")
    response.setHeader("Cross-Origin-Embedder-Policy", "require-corp")
    const found = fileFor(folder, request.url)
    if (found === undefined) {
      // Chromium asks for an icon by itself, so a page without one is not at fault.
      if (request.url !== "/favicon.ico") {
        report(`the page asked for ${request.url}, which is not there`)
      }
      response.writeHead(404).end()
      return
    }
    const { file } = found
    served.push(found)
    response.setHeader("Content-Type", TYPES[path.extname(file)] ?? "application/octet-stream")
    if (request.headers["sec-fetch-dest"] === "worker") {
      response.write(prelude)
    }
    createReadStream(file)
      .on("error", (error) => {
        report(`${found.path} could not be read: ${error.message}`)
        response.destroy()
      })
      .pipe(response)
  })
  await within(
    "the page server listens",
    10_000,
    () => new Promise((ready) => server.listen(0, "127.0.0.1", ready))
  )
  const close = () => {
    const closed = new Promise((done) => server.close(done))
    server.closeAllConnections()
    return closed
  }
  return { origin: `http://127.0.0.1:${server.address().port}`, served, close }
}

/**
 * Logs as errors the two failures that a browser tells nobody else about: a
 * worker that did not start, and a WebGPU error that no scope caught. It runs in
 * the page and in its workers, as text, so it may use nothing from this file.
 */
const watchSilent = () => {
  // A module worker's imports are asked for as worker scripts too, so each of
  // them brings a copy of this. Only the first may wrap anything.
  if (globalThis.nishRealtimeWatched) {
    return
  }
  globalThis.nishRealtimeWatched = true
  const Original = globalThis.Worker
  if (Original !== undefined) {
    globalThis.Worker = class Worker extends Original {
      constructor(url, options) {
        super(url, options)
        this.addEventListener("error", ({ message }) => {
          // What a running worker throws has a message, and is reported already.
          if (!message) {
            console.error(`the worker ${url} did not start`)
          }
        })
      }
    }
  }
  const adapter = globalThis.GPUAdapter?.prototype
  const request = adapter?.requestDevice
  if (request !== undefined) {
    Object.assign(adapter, {
      async requestDevice(descriptor) {
        const device = await request.call(this, descriptor)
        device.addEventListener("uncapturederror", ({ error }) => {
          console.error(`uncaught WebGPU error: ${error.message}`)
        })
        return device
      },
    })
  }
}

/** The channel the timer reports on, from the page's thread or from a worker's. */
const GPU_CHANNEL = "nish-realtime-gpu"

/**
 * Times every pass of every submit. It runs in the page and in its workers, as
 * text, so it may use nothing from this file. It wraps the prototypes rather
 * than the runtime's own objects, so nothing in runtime/ has to know of it.
 */
const gpuTimer = (channelName) => {
  const MOST_PASSES = 32
  // Mesa's and Windows' software adapters do not call themselves a fallback.
  const SOFTWARE = /swiftshader|llvmpipe|lavapipe|basic render/i
  // A module worker's imports are asked for as worker scripts too, so each of
  // them brings a copy of this. Only the first may wrap anything.
  if (globalThis.nishRealtimeTimer) {
    return
  }
  globalThis.nishRealtimeTimer = true
  const channel = new BroadcastChannel(channelName)
  if (globalThis.GPUAdapter === undefined) {
    channel.postMessage({ missing: true })
    return
  }
  /** Each encoder's device, and the slot its first pass took. */
  const encoders = new WeakMap()
  const buffers = new WeakMap()
  const spare = []
  /** Puts `replace` in a method's place. It gets the receiver, the original bound to it, and the argument. */
  const wrap = (owner, name, replace) => {
    const original = owner.prototype[name]
    const methods = {
      [name](argument) {
        return replace(this, (given) => original.call(this, given), argument)
      },
    }
    owner.prototype[name] = methods[name]
  }
  const createSlot = (device) => ({
    device,
    passes: 0,
    queries: device.createQuerySet({ type: "timestamp", count: 2 * MOST_PASSES }),
    resolved: device.createBuffer({
      size: 16 * MOST_PASSES,
      usage: GPUBufferUsage.QUERY_RESOLVE | GPUBufferUsage.COPY_SRC,
    }),
    read: device.createBuffer({
      size: 16 * MOST_PASSES,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    }),
  })
  wrap(GPU, "requestAdapter", (_, request, options) => {
    const asked = request(options)
    asked.then((adapter) => channel.postMessage({ missing: adapter === null }))
    return asked
  })
  wrap(GPUAdapter, "requestDevice", ({ info, features }, request, descriptor = {}) => {
    const { vendor, architecture, device, description, isFallbackAdapter } = info
    const adapter = [vendor, architecture, device, description].filter((part) => part !== "").join(" ")
    const timed = features.has("timestamp-query")
    const software = isFallbackAdapter === true || SOFTWARE.test(adapter)
    channel.postMessage({ adapter, timed, software })
    const wanted = [...(descriptor.requiredFeatures ?? []), ...(timed ? ["timestamp-query"] : [])]
    return request({ ...descriptor, requiredFeatures: wanted })
  })
  wrap(GPUDevice, "createCommandEncoder", (device, create, descriptor) => {
    const encoder = create(descriptor)
    if (device.features.has("timestamp-query")) {
      encoders.set(encoder, { device, slot: undefined })
    }
    return encoder
  })
  /** An encoder's slot, taken on its first pass: one that only copies never gives a slot back. */
  const slotFor = (timed) => {
    if (timed.slot === undefined) {
      const at = spare.findIndex((each) => each.device === timed.device)
      timed.slot = at < 0 ? createSlot(timed.device) : spare.splice(at, 1)[0]
      timed.slot.passes = 0
    }
    return timed.slot
  }
  const timePass = (encoder, begin, descriptor = {}) => {
    const timed = encoders.get(encoder)
    if (timed === undefined) {
      return begin(descriptor)
    }
    // A sum that leaves a pass out would read as a faster frame. The page may
    // catch what is thrown at it here, so the harness is told instead.
    if (descriptor.timestampWrites !== undefined) {
      channel.postMessage({ failed: "a pass writes timestamps of its own" })
      return begin(descriptor)
    }
    const slot = slotFor(timed)
    if (slot.passes === MOST_PASSES) {
      channel.postMessage({ failed: `a command encoder has more than ${MOST_PASSES} passes` })
      return begin(descriptor)
    }
    const first = 2 * slot.passes++
    const timestampWrites = {
      querySet: slot.queries,
      beginningOfPassWriteIndex: first,
      endOfPassWriteIndex: first + 1,
    }
    return begin({ ...descriptor, timestampWrites })
  }
  wrap(GPUCommandEncoder, "beginRenderPass", timePass)
  wrap(GPUCommandEncoder, "beginComputePass", timePass)
  wrap(GPUCommandEncoder, "finish", (encoder, finish, descriptor) => {
    const slot = encoders.get(encoder)?.slot
    if (slot === undefined) {
      return finish(descriptor)
    }
    encoder.resolveQuerySet(slot.queries, 0, 2 * slot.passes, slot.resolved, 0)
    encoder.copyBufferToBuffer(slot.resolved, 0, slot.read, 0, 16 * slot.passes)
    const buffer = finish(descriptor)
    buffers.set(buffer, slot)
    return buffer
  })
  const readSlot = async (slot) => {
    const bytes = 16 * slot.passes
    await slot.read.mapAsync(GPUMapMode.READ, 0, bytes)
    const times = new BigInt64Array(slot.read.getMappedRange(0, bytes))
    let sum = 0
    for (let i = 0; i < times.length; i += 2) {
      const pass = Number(times[i + 1] - times[i])
      // WebGPU allows a pass to end before it began, when the GPU resets its
      // clock between the two. That submit has no reading.
      sum = pass < 0 ? Number.NaN : sum + pass
    }
    slot.read.unmap()
    spare.push(slot)
    return sum
  }
  wrap(GPUQueue, "submit", (_, submit, commands) => {
    const list = [...commands]
    const slots = list.map((buffer) => buffers.get(buffer)).filter((slot) => slot !== undefined)
    if (slots.length === 0) {
      submit(list)
      return
    }
    // A submit the device refuses never runs and does not throw. Its buffers
    // still map, all zeros, and would read as a frame that cost nothing.
    const { device } = slots[0]
    device.pushErrorScope("validation")
    submit(list)
    Promise.all([device.popErrorScope(), ...slots.map(readSlot)]).then(
      ([refused, ...sums]) =>
        channel.postMessage(
          refused === null
            ? { ns: sums.reduce((sum, each) => sum + each, 0) }
            : { failed: `the device refused a submit: ${refused.message}` }
        ),
      (error) => channel.postMessage({ failed: String(error) })
    )
  })
}

/** Gathers what the timer reports, in the page, whichever thread it came from. */
const gatherGpu = (channelName) => {
  const gathered = {
    missing: false,
    adapter: null,
    timed: false,
    software: false,
    failed: null,
    frames: [],
    unread: 0,
  }
  globalThis.nishRealtimeGpu = gathered
  new BroadcastChannel(channelName).onmessage = ({ data }) => {
    if (data.ns === undefined) {
      Object.assign(gathered, data)
    } else if (Number.isNaN(data.ns)) {
      gathered.unread++
    } else {
      gathered.frames.push(data.ns)
    }
  }
}

/** The channel each submit's time is reported on, from whichever thread submits. */
const SUBMIT_CHANNEL = "nish-realtime-submit"

/**
 * Reports when each frame was submitted, and what the program's export `name`
 * answered then. It runs in the page and in its workers, as text, so it may use
 * nothing from this file. The thread that submits a frame is the one that holds
 * the program, so neither row that reads this has to know which thread it is.
 */
const submitTimer = (channelName, name) => {
  // A module worker's imports are asked for as worker scripts too, so each of
  // them brings a copy of this. Only the first may wrap anything.
  if (globalThis.nishRealtimeSubmitTimer || globalThis.GPUQueue === undefined) {
    return
  }
  globalThis.nishRealtimeSubmitTimer = true
  const channel = new BroadcastChannel(channelName)
  let read
  for (const method of ["instantiate", "instantiateStreaming"]) {
    const original = WebAssembly[method]
    WebAssembly[method] = async (...given) => {
      const made = await original.apply(WebAssembly, given)
      read = (made.instance ?? made).exports[name] ?? read
      return made
    }
  }
  const { submit } = GPUQueue.prototype
  Object.assign(GPUQueue.prototype, {
    submit(commands) {
      // The two threads count from origins of their own, so the time sent is absolute.
      const at = performance.timeOrigin + performance.now()
      submit.call(this, commands)
      channel.postMessage({ at, value: read?.() })
    },
  })
}

/** Gathers in the page, as `nishRealtimeSubmits`, what each submit reported. */
const gatherSubmits = (channelName) => {
  const gathered = []
  globalThis.nishRealtimeSubmits = gathered
  new BroadcastChannel(channelName).onmessage = ({ data }) => gathered.push(data)
}

const asScript = (fn, ...given) => `;(${fn})(${given.map((each) => JSON.stringify(each)).join()});\n`

/** What runs ahead of the code of a page, and of each worker that the server answers. */
const preludes = (gpu, submits) => {
  const watch = asScript(watchSilent)
  const timer =
    (gpu ? asScript(gpuTimer, GPU_CHANNEL) : "") +
    (submits === undefined ? "" : asScript(submitTimer, SUBMIT_CHANNEL, submits))
  const gather =
    (gpu ? asScript(gatherGpu, GPU_CHANNEL) : "") +
    (submits === undefined ? "" : asScript(gatherSubmits, SUBMIT_CHANNEL))
  return { worker: watch + timer, page: watch + gather + timer }
}

/** Playwright, from the machine or from the playground's pinned copy, which is the one CI installs. */
const loadPlaywright = () => {
  for (const from of [import.meta.url, path.join(repository, "playground", "package.json")]) {
    try {
      return createRequire(from)("playwright")
    } catch (error) {
      if (error.code !== "MODULE_NOT_FOUND") {
        throw error
      }
    }
  }
  return undefined
}

/** Whether a page can be opened at all here. */
export const hasPlaywright = () => loadPlaywright() !== undefined

const launch = (gpu) => {
  const playwright = loadPlaywright()
  if (playwright === undefined) {
    throw new Error(
      "Playwright is not installed; `npm ci --prefix playground` and `npx playwright install chromium` add it"
    )
  }
  const args = ["--enable-unsafe-webgpu", "--disable-frame-rate-limit", "--disable-gpu-vsync"]
  if (gpu) {
    // Without the developer features Chromium rounds a GPU timestamp to 100 µs.
    args.push("--enable-webgpu-developer-features")
    if (process.platform === "linux") {
      args.push("--enable-features=Vulkan")
    }
  } else {
    // One software adapter everywhere, so that a GPU in the machine does not
    // move the CPU rows of one run against another's.
    args.push("--use-webgpu-adapter=swiftshader")
    // And one that can show a canvas. The compositor has to be on the same
    // software Vulkan, or the first frame drawn to a canvas loses the device.
    // Each of the three is needed: `--use-angle=vulkan` asks for a window
    // system's Vulkan, which headless Chromium 153 does not have, and its GPU
    // process then falls back to one that cannot share the canvas.
    args.push("--use-angle=swiftshader", "--use-vulkan=swiftshader", "--enable-features=Vulkan")
  }
  return within("Chromium starts", 60_000, () => playwright.chromium.launch({ args }))
}

/**
 * The GPU time of `count` submits, in nanoseconds, or why there is none.
 * `unread` counts the submits a clock reset spoiled, which `ns` leaves out. A
 * software adapter is refused: its passes run on the CPU, and a figure from one
 * would stand in the table as if a GPU had made it. `allowSoftware` is for
 * fixtures/browser, which checks the timer and not the time.
 */
const readGpu = async (page, count, { allowSoftware = false, timeout = 60_000 } = {}) => {
  await page.waitForFunction(
    ([wanted, anyAdapter]) => {
      const { missing, adapter, timed, software, failed, frames } = globalThis.nishRealtimeGpu
      const unusable = missing || (adapter !== null && (!timed || (software && !anyAdapter)))
      return failed !== null || unusable || frames.length >= wanted
    },
    [count, allowSoftware],
    { timeout, polling: 50 }
  )
  const { missing, adapter, timed, software, failed, frames, unread } = await page.evaluate(
    () => globalThis.nishRealtimeGpu
  )
  if (failed !== null) {
    throw new Error(`the GPU timer failed: ${failed}`)
  }
  if (missing) {
    return { notMeasured: "the browser has no WebGPU adapter" }
  }
  if (!timed) {
    return { notMeasured: `the adapter ${adapter} has no timestamp-query` }
  }
  if (software && !allowSoftware) {
    return { notMeasured: `the adapter ${adapter} is software; the row needs a GPU` }
  }
  return { adapter, ns: frames.slice(0, count), unread }
}

/** Whether a console entry is Chromium's own line about a file `origin` answered with a 404. */
const isRefusedFile = (entry, origin) =>
  entry.text().startsWith("Failed to load resource: ") && entry.location().url.startsWith(`${origin}/`)

/**
 * The pages of one run. Chromium starts on the first `open` and serves them
 * all; each page gets a context and a server of its own, so its cache is cold.
 */
export const createPages = ({ gpu }) => {
  let browser
  const session = () => {
    let closed = false
    const closers = []
    // A set, because a frame callback that throws does so on every frame.
    const errors = new Set()
    /**
     * Has `closer` run when the session closes, or at once when it has closed
     * already: a row past its deadline can still be halfway through an open.
     */
    const keep = async (closer) => {
      if (closed) {
        await closer()
        throw new Error("the row is over, and opens no more pages")
      }
      closers.push(closer)
    }
    /** `submits` names an export of the program to read at each submit, and turns the submit timer on. */
    const open = async ({
      path: url,
      root = repository,
      viewport = { width: 1920, height: 1080 },
      submits,
    }) => {
      const prelude = preludes(gpu, submits)
      browser ??= launch(gpu)
      const running = await browser
      const server = await serve(path.resolve(root), prelude.worker, (problem) => errors.add(problem))
      await keep(server.close)
      const context = await running.newContext({ viewport, deviceScaleFactor: 1 })
      await keep(() => context.close())
      const page = await context.newPage()
      // Playwright reports what a worker of the page throws here too.
      page.on("pageerror", (error) => errors.add(`the page threw: ${error.message}`))
      // startGfx catches what a frame throws, stops drawing and logs the error,
      // so a logged error is a failure too. Chromium also logs each file that did
      // not load. The server has reported those that were asked of it.
      page.on("console", (entry) => {
        if (entry.type() === "error" && !isRefusedFile(entry, server.origin)) {
          errors.add(`the page logged an error: ${entry.text().split("\n")[0]}`)
        }
      })
      await page.addInitScript({ content: prelude.page })
      await page.goto(new URL(url, server.origin).href, { timeout: 60_000 })
      return { page, served: server.served, gpuTime: (count, options) => readGpu(page, count, options) }
    }
    const close = async () => {
      closed = true
      // Every one of them runs, even after one that fails: a page that will not
      // close must not leave its server open too.
      const refused = []
      for (const each of closers.reverse()) {
        await within("a page or its server closes", 30_000, each).catch((error) =>
          refused.push(error.message)
        )
      }
      if (refused.length > 0) {
        throw new Error(refused.join("; "))
      }
    }
    return { open, errors, close }
  }
  const close = async () => {
    if (browser !== undefined) {
      await within("Chromium closes", 30_000, () =>
        browser.then(
          (running) => running.close(),
          () => undefined // The row that asked for it has already said it did not start.
        )
      )
    }
  }
  return { session, close }
}
