// WP89 S11's checks: compute and readback on a page. runtime/page-gpu.mjs's
// compute and read bounds run under Node over a fake device whose staging
// maps resolve when the check says, each check failing when its guard is
// removed; and examples/gfx/compute-page.ts, the computation tests/gfx.js
// runs natively as examples/gfx/compute.ts (both are examples/gfx/saxpy.ts), is
// built for wasm32 with `--host std/gpu/web.ts` and run in headless Chromium by
// tests/gfx/chromium.js at the same 1,048,576 floats, its `check` export
// comparing the reads with the same computation in Nish. docs/security/gfx.md cites each check by its exact name.
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { MAX_WORKGROUPS, createGpuHost } from "../../../runtime/page-gpu.mjs"
import { buildWasm, drain, fakeDevice } from "./web.js"

const STORAGE = 0x80

/**
 * web.js's fake device with the compute half added: a compute pipeline, a
 * compute pass that records its calls, and buffers whose `mapAsync` resolves
 * or rejects only when the check calls `settle(i, ok)` for the i-th map.
 * `copyBufferToBuffer` fills the staging buffer with the float index each
 * word holds in the source, so a take shows the offset the read was given.
 */
const computeDevice = () => {
  const device = fakeDevice()
  const maps = []
  const passes = []
  device.createBuffer = (d) => {
    device.log.push(["createBuffer", d])
    const buffer = {
      size: d.size,
      words: new Float32Array(d.size / 4),
      destroyed: false,
      destroy() {
        this.destroyed = true
      },
      mapAsync: () =>
        new Promise((resolve, reject) => {
          maps.push({ resolve, reject })
        }),
      getMappedRange: (at, n) => buffer.words.buffer.slice(at, at + n),
      unmap: () => undefined,
    }
    return buffer
  }
  device.createComputePipeline = (d) => {
    device.log.push(["createComputePipeline", d])
    return { getBindGroupLayout: () => ({}) }
  }
  device.createCommandEncoder = () => ({
    beginComputePass: () => {
      const calls = []
      passes.push(calls)
      return {
        setPipeline: (...a) => calls.push(["setPipeline", ...a]),
        setBindGroup: (...a) => calls.push(["setBindGroup", ...a]),
        dispatchWorkgroups: (...a) => calls.push(["dispatchWorkgroups", ...a]),
        end: () => calls.push(["end"]),
      }
    },
    copyBufferToBuffer: (_src, offset, dst, at, bytes) => {
      device.log.push(["copyBufferToBuffer", offset, bytes])
      for (let k = 0; k < bytes / 4; k++) {
        dst.words[at / 4 + k] = offset / 4 + k
      }
    },
    finish: () => ({}),
  })
  /** Resolves (or, with `ok` false, rejects) the i-th map the page asked for. */
  const settle = async (i, ok) => {
    if (ok) {
      maps[i].resolve()
    } else {
      maps[i].reject(new Error("the map was refused"))
    }
    // Two turns: the map's `then`, then its `finally`.
    await new Promise((resolve) => setImmediate(resolve))
  }
  return { device, passes, settle }
}

/** A host over a compute device, with a device handle open. */
const computeHost = () => {
  const { device, passes, settle } = computeDevice()
  const made = createGpuHost({ gpu: { getPreferredCanvasFormat: () => "rgba8unorm" }, adapter: {}, device })
  const { host } = made
  const d = host.gpuDevice(host.gpuAdapter(host.gpuInstance()))
  return { ...made, device, passes, settle, d }
}

const readChecks = async (check) => {
  const p = "gfx: nish/page/gpu"
  {
    const { host, device, errors, d } = computeHost()
    const b = host.gpuBufferCreate(d, 64, STORAGE)
    const logged = device.log.length
    const refused = [
      ["0 floats", 0, 0],
      ["an offset of 2", 2, 4],
      ["17 floats", 0, 17],
      ["4 floats at 52", 52, 4],
      ["2^30 floats", 0, 2 ** 30],
      ["-1 floats", 0, -1],
      ["0.5 floats", 0, 0.5],
    ].map(([what, offset, n]) => [what, host.gpuBufferRead(d, b, offset, n)])
    const kept = drain(host, d)
    check(
      `${p} refuses a read of 0, a negative or a fractional count of floats, at an unaligned offset or past the buffer's end, before it makes a staging buffer`,
      refused.every(([, answer]) => answer === -1) &&
        device.log.length === logged &&
        kept.length === refused.length &&
        kept.every((e) => e.kind === 1 && e.message.includes("reaches past a buffer of 64")) &&
        errors.entries.length === 0,
      JSON.stringify({ refused, log: device.log.slice(logged), kept })
    )
    const started = host.gpuBufferRead(d, b, 48, 4)
    check(
      `${p} starts a read of the buffer's last 16 bytes with a copy from offset 48`,
      started === 0 &&
        device.log.some(
          ([kind, desc]) => kind === "createBuffer" && desc.size === 16 && desc.usage === (0x01 | 0x08)
        ) &&
        device.log.some(
          ([kind, offset, bytes]) => kind === "copyBufferToBuffer" && offset === 48 && bytes === 16
        ),
      JSON.stringify({ started, log: device.log.slice(logged) })
    )
  }
  {
    const { host, errors, pending, settle, d } = computeHost()
    const b = host.gpuBufferCreate(d, 64, STORAGE)
    const dst = new Float32Array(8).fill(-1)
    const empty = host.gpuReadTake(dst, 0, 4)
    host.gpuBufferRead(d, b, 16, 4)
    host.gpuBufferRead(d, b, 0, 2)
    const early = host.gpuReadTake(dst, 0, 4)
    const awaited = pending.size
    await settle(1, true)
    const second = host.gpuReadTake(dst, 0, 4)
    await settle(0, true)
    const past = host.gpuReadTake(dst, 6, 4)
    const none = host.gpuReadTake(dst, 0, 0)
    const pastErrors = drain(host, d)
    const first = host.gpuReadTake(dst, 2, 4)
    const after = host.gpuReadTake(dst, 2, 3)
    check(
      `${p} takes reads oldest first, only once each has landed, into the window it is given`,
      empty === 0 &&
        early === 0 &&
        awaited === 2 &&
        second === 0 &&
        first === 1 &&
        Array.from(dst).join(",") === "-1,-1,4,5,6,7,-1,-1" &&
        pending.size === 0,
      JSON.stringify({ empty, early, awaited, second, first, dst: Array.from(dst), pending: pending.size })
    )
    check(
      `${p} refuses a take of 0 floats or one that fills past the module's memory, and keeps the read for the next take`,
      past === -1 &&
        none === -1 &&
        pastErrors.length === 2 &&
        pastErrors.every((e) => e.message.includes("fills past the module's memory")) &&
        first === 1,
      JSON.stringify({ past, none, pastErrors, first })
    )
    const mismatched = host.gpuReadTake(dst, 0, 4)
    const mismatchErrors = drain(host, d)
    check(
      `${p} refuses a take whose length is not the oldest read's, and drops that read`,
      after === -1 &&
        mismatchErrors.length === 1 &&
        mismatchErrors[0].message.includes("a take of 3 floats is not the oldest read's 2") &&
        mismatched === 0 &&
        errors.entries.length === 0,
      JSON.stringify({ after, mismatched, mismatchErrors })
    )
  }
  {
    const { host, settle, d } = computeHost()
    const b = host.gpuBufferCreate(d, 64, STORAGE)
    const dst = new Float32Array(4).fill(-1)
    host.gpuBufferRead(d, b, 0, 4)
    await settle(0, false)
    const failed = host.gpuReadTake(dst, 0, 4)
    const kept = drain(host, d)
    const next = host.gpuReadTake(dst, 0, 4)
    check(
      `${p} answers -1 for a take of a read whose map failed, queues why, and drops it`,
      failed === -1 &&
        next === 0 &&
        Array.from(dst).every((v) => v === -1) &&
        kept.length === 1 &&
        kept[0].message.includes("the map was refused"),
      JSON.stringify({ failed, next, kept, dst: Array.from(dst) })
    )
  }
}

const computeChecks = (check) => {
  const p = "gfx: nish/page/gpu"
  const { host, device, passes, d } = computeHost()
  const s = host.gpuShaderCreate(d, "@compute @workgroup_size(1) fn main() {}")
  const logged = device.log.length
  const unnamed = host.gpuComputePipelineCreate(d, s, "")
  const unnamedErrors = drain(host, d)
  check(
    `${p} refuses a compute pipeline with an empty entry point before the device sees it`,
    unnamed === 0 &&
      device.log.length === logged &&
      unnamedErrors.length === 1 &&
      unnamedErrors[0].message.includes("entry point is empty"),
    JSON.stringify({ unnamed, log: device.log.slice(logged), unnamedErrors })
  )
  const q = host.gpuComputePipelineCreate(d, s, "main")
  const b = host.gpuBufferCreate(d, 16, STORAGE)
  const fourth = host.gpuComputeBindGroupCreate(d, q, 4)
  const g = host.gpuComputeBindGroupCreate(d, q, 0)
  host.gpuBindGroupBuffer(g, 0, b)
  check(
    `${p} refuses a compute bind group at index 4 and makes one at index 0`,
    q !== 0 && fourth === 0 && g !== 0,
    JSON.stringify({ q, fourth, g })
  )
  const e = host.gpuEncoderCreate(d)
  const pass = host.gpuComputePassBegin(e)
  host.gpuComputePassSetPipeline(pass, q)
  host.gpuComputePassSetBindGroup(pass, 4, g)
  host.gpuComputePassSetBindGroup(pass, 0, g)
  const over = [
    [MAX_WORKGROUPS + 1, 1, 1],
    [1, MAX_WORKGROUPS + 1, 1],
    [1, 1, MAX_WORKGROUPS + 1],
    [-1, 1, 1],
  ]
  for (const [x, y, z] of over) {
    host.gpuComputePassDispatch(pass, x, y, z)
  }
  host.gpuComputePassDispatch(pass, MAX_WORKGROUPS, 1, 1)
  host.gpuComputePassEnd(pass)
  host.gpuEncoderFinish(e)
  const kept = drain(host, d)
  const calls = passes.length === 1 ? passes[0] : []
  const named = (kind) => calls.filter(([k]) => k === kind)
  check(
    `${p} refuses a compute pass's bind group at index 4 and sets the one at 0`,
    named("setBindGroup").length === 1 &&
      named("setBindGroup")[0][1] === 0 &&
      kept.some((k) => k.message.includes("bind group index 4 is past 3")),
    JSON.stringify({ calls, kept })
  )
  check(
    `${p} refuses a dispatch past ${MAX_WORKGROUPS} workgroups on any axis and passes one of ${MAX_WORKGROUPS}`,
    named("dispatchWorkgroups").length === 1 &&
      named("dispatchWorkgroups")[0].slice(1).join(",") === `${MAX_WORKGROUPS},1,1` &&
      kept.filter((k) => k.message.includes(`workgroups is past ${MAX_WORKGROUPS} on an axis`)).length ===
        over.length &&
      named("end").length === 1,
    JSON.stringify({ calls, kept })
  )
}

/**
 * examples/gfx/compute-page.ts in headless Chromium, the computation
 * examples/gfx/compute.ts runs natively (examples/gfx/saxpy.ts): `run` dispatches the saxpy
 * and the reduction and starts both reads, and `check`, called by `runGpu`
 * once every read has landed, takes them and compares.
 */
const browserCompute = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so examples/gfx/compute-page.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-web-compute-example")
  const linked = buildWasm({ nish, root }, path.join("examples", "gfx", "compute-page.ts"), dir)
  check(
    "gfx: examples/gfx/compute-page.ts, examples/gfx/compute.ts's computation for a page, builds for wasm32 over --host std/gpu/web.ts",
    linked.status === 0,
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const started = Date.now()
  const ran = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "run", "--after", "check"],
    { cwd: root, encoding: "utf8", timeout: 180000 }
  )
  let answer = null
  try {
    answer = JSON.parse(ran.stdout)
  } catch {
    answer = { error: shown(ran) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so the browser compute is not run`)
    return
  }
  if (answer.adapter === false) {
    skip("gfx: no GPU adapter answered (Chromium's WebGPU), so the browser compute is not run")
    return
  }
  check(
    "gfx: the browser compute's saxpy over 1048576 floats and its 4096 workgroup sums, read back through runGpu's after, match the CPU",
    answer.error === undefined &&
      answer.result === 0 &&
      answer.answered === 0 &&
      Array.isArray(answer.errors) &&
      answer.errors.length === 0,
    JSON.stringify({ ...answer, pixels: undefined, ms: Date.now() - started })
  )
}

/**
 * The read checks wait on promises, and `runGfxChecks` calls each module
 * synchronously, so they run in a child Node: this file run as a script
 * prints each check as `[name, ok, detail]`, and the parent reports them.
 */
const readChecksInChild = ({ check, shown }) => {
  const ran = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
    encoding: "utf8",
    timeout: 60000,
  })
  let checks = null
  try {
    checks = JSON.parse(ran.stdout)
  } catch {
    checks = null
  }
  check(
    "gfx: tests/gfx/checks/compute.js runs its read checks in a child and reports each",
    Array.isArray(checks) && checks.length === 6,
    shown(ran)
  )
  for (const [name, ok, detail] of checks ?? []) {
    check(name, ok, detail)
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const checks = []
  await readChecks((name, ok, detail) => checks.push([name, ok, detail]))
  process.stdout.write(JSON.stringify(checks))
}

/** WP89 S11: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  readChecksInChild(helpers)
  computeChecks(helpers.check)
  browserCompute(helpers)
}
