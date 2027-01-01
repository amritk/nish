// WP89 S7's checks: std/gpu on a page. runtime/page-gpu.mjs's bounds run
// under Node over fake WebGPU objects, each check failing when its guard is
// removed; the cost of an i64 host import (a BigInt per call) is measured
// against an i32 one; and tests/gfx/web-triangle.ts is built for wasm32 with
// `--host std/gpu/web.ts`, drawn in headless Chromium by tests/gfx/chromium.js
// and read back against the reference pixels the native triangle checks.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { MAX_BINDINGS, ERROR_MESSAGE_MAX, ERROR_RING, createGpuHost } from "../../../runtime/page-gpu.mjs"

const pageGpuUrl = new URL("../../../runtime/page-gpu.mjs", import.meta.url).href

// GPU_* codes std/gpu passes, as runtime/page-gpu.mjs maps them.
const RGBA8 = 0x16
const F32X2 = 0x1d
const F32X3 = 0x1e
const TRIANGLES = 4
const STEP_VERTEX = 1
const STEP_INSTANCE = 2
const INDEX_U16 = 1

/**
 * A fake device that records what reaches it: each `create*` answers an
 * object, `queue` logs writes and submits, and `fire(error)` raises an
 * uncaptured error as the browser would.
 */
export const fakeDevice = () => {
  const log = []
  const listeners = []
  const record =
    (kind) =>
    (...args) => {
      log.push([kind, ...args])
      return {
        kind,
        args,
        destroyed: false,
        destroy() {
          this.destroyed = true
        },
      }
    }
  const pass = () => {
    const calls = []
    return {
      calls,
      setPipeline: (...a) => calls.push(["setPipeline", ...a]),
      setVertexBuffer: (...a) => calls.push(["setVertexBuffer", ...a]),
      setIndexBuffer: (...a) => calls.push(["setIndexBuffer", ...a]),
      setBindGroup: (...a) => calls.push(["setBindGroup", ...a]),
      draw: (...a) => calls.push(["draw", ...a]),
      drawIndexed: (...a) => calls.push(["drawIndexed", ...a]),
      end: () => calls.push(["end"]),
    }
  }
  const device = {
    log,
    destroyed: false,
    destroy() {
      this.destroyed = true
    },
    lost: new Promise(() => undefined),
    addEventListener: (name, f) => {
      if (name === "uncapturederror") {
        listeners.push(f)
      }
    },
    fire: (error) => {
      for (const f of listeners) {
        f({ error })
      }
    },
    queue: {
      writeBuffer: (_buffer, offset, data, dataOffset, size) =>
        log.push(["writeBuffer", offset, Array.from(new Uint8Array(data, dataOffset, size))]),
      writeTexture: (...a) => log.push(["writeTexture", ...a]),
      submit: (...a) => log.push(["submit", ...a]),
    },
    createBuffer: record("createBuffer"),
    createShaderModule: record("createShaderModule"),
    createRenderPipeline: (d) => {
      log.push(["createRenderPipeline", d])
      return { getBindGroupLayout: () => ({}) }
    },
    createTexture: (d) => {
      log.push(["createTexture", d])
      return {
        createView: () => ({ view: true }),
        destroy() {
          this.destroyed = true
        },
        destroyed: false,
      }
    },
    createSampler: record("createSampler"),
    createBindGroup: record("createBindGroup"),
    createCommandEncoder: () => ({
      beginRenderPass: () => pass(),
      finish: () => ({}),
    }),
  }
  return device
}

/** A host over a fake device, with its handles opened as a program opens them. */
const opened = ({ format = "rgba8unorm", canvas = null } = {}) => {
  const device = fakeDevice()
  const gpu = { getPreferredCanvasFormat: () => format }
  const made = createGpuHost({ gpu, adapter: {}, device, canvas })
  const { host } = made
  const d = host.gpuDevice(host.gpuAdapter(host.gpuInstance()))
  return { ...made, device, d }
}

/** Reads every queued error out of `host` with a `n`-byte window. */
export const drain = (host, d, n = 512) => {
  const out = []
  const view = new Uint8Array(n)
  for (let kind = host.gpuErrorNext(d, view, 0, n); kind !== 0; kind = host.gpuErrorNext(d, view, 0, n)) {
    out.push({ kind, message: new TextDecoder().decode(view.subarray(0, view.indexOf(0))) })
  }
  return out
}

/**
 * The host functions that take no handle: `gpuInstance`, `gpuWindowOpen` and
 * `gpuReadTake`, whose 0-length take is a refusal tests/gfx/checks/compute.js
 * checks.
 */
const NO_HANDLE = ["gpuInstance", "gpuWindowOpen", "gpuReadTake"]

/** The host functions `createGpuHost` returns: one per declaration in std/gpu/web.ts. */
const HOST_FUNCTIONS = 54

/** The host functions whose refusal is -1, not 0: their callers read a status. */
const REFUSES_NEGATIVE = ["gpuSurfaceConfigure", "gpuBufferRead"]

/** What `f` threw, or null. */
const thrown = (f) => {
  try {
    f()
    return null
  } catch (error) {
    return error
  }
}

/** The checks of runtime/page-gpu.mjs's bounds, over fakes. */
const boundChecks = (check) => {
  const p = "gfx: nish/page/gpu"
  {
    const { host, device, d } = opened()
    const b = host.gpuBufferCreate(d, 16, 0x20)
    host.gpuBufferWriteF32(d, b, 0, new Float32Array(4), 2, 4)
    const errors = drain(host, d)
    check(
      `${p} refuses a buffer write whose window runs past the module's memory`,
      !device.log.some(([k]) => k === "writeBuffer") &&
        errors.length === 1 &&
        errors[0].message.includes("reads past the module's memory"),
      JSON.stringify({ log: device.log, errors })
    )
  }
  {
    const { host, device, d } = opened()
    const b = host.gpuBufferCreate(d, 16, 0x20)
    host.gpuBufferWriteF32(d, b, 4, new Float32Array(4), 0, 4)
    host.gpuBufferWriteF32(d, b, 2, new Float32Array(1), 0, 1)
    host.gpuBufferWriteF32(d, b, 12, new Float32Array(1), 0, 1)
    const writes = device.log.filter(([k]) => k === "writeBuffer")
    const errors = drain(host, d)
    check(
      `${p} refuses a buffer write that reaches past the buffer's end or starts off a 4-byte boundary`,
      writes.length === 1 && writes[0][1] === 12 && errors.length === 2,
      JSON.stringify({ writes, errors })
    )
  }
  {
    const { host, device, d } = opened()
    const b = host.gpuBufferCreate(d, 8, 0x10)
    host.gpuBufferWriteU16(d, b, 0, new Uint16Array([0x101, 0x202, 0x303, 0x404]), 0, 3)
    host.gpuBufferWriteU16(d, b, 4, new Uint16Array(3), 0, 3)
    const writes = device.log.filter(([k]) => k === "writeBuffer")
    check(
      `${p} pads an odd run of u16 with a zero element and refuses one whose padding reaches past the buffer`,
      writes.length === 1 &&
        JSON.stringify(writes[0][2]) === JSON.stringify([1, 1, 2, 2, 3, 3, 0, 0]) &&
        drain(host, d).length === 1,
      JSON.stringify(writes)
    )
  }
  {
    const { host, errors, device, d } = opened()
    for (let k = 0; k < ERROR_RING + 3; k++) {
      device.fire({ message: `error ${k}` })
    }
    const read = drain(host, d)
    check(
      `${p} keeps ${ERROR_RING} queued errors, oldest first, and counts the rest as dropped`,
      read.length === ERROR_RING && read[0].message === "error 0" && errors.dropped === 3,
      JSON.stringify({ read, dropped: errors.dropped })
    )
  }
  {
    const { host, device, d } = opened()
    const long = "a".repeat(ERROR_MESSAGE_MAX + 45)
    device.fire({ message: long })
    device.fire({ message: long })
    device.fire({ message: long })
    device.fire({ message: long })
    const wide = new Uint8Array(1024).fill(7)
    const kind = host.gpuErrorNext(d, wide, 0, 1024)
    const small = new Uint8Array(8).fill(7)
    host.gpuErrorNext(d, small, 0, 4)
    const none = new Uint8Array(8).fill(7)
    host.gpuErrorNext(d, none, 0, 0)
    const past = new Uint8Array(8).fill(7)
    host.gpuErrorNext(d, past, 6, 4)
    check(
      `${p} writes at most ${ERROR_MESSAGE_MAX} bytes of a message and a NUL, inside its window`,
      kind === 1 &&
        wide.indexOf(0) === ERROR_MESSAGE_MAX &&
        wide[ERROR_MESSAGE_MAX + 1] === 7 &&
        JSON.stringify(Array.from(small)) === JSON.stringify([97, 97, 97, 0, 7, 7, 7, 7]) &&
        none.every((x) => x === 7) &&
        past.every((x) => x === 7),
      JSON.stringify({
        kind,
        nul: wide.indexOf(0),
        small: Array.from(small),
        none: Array.from(none),
        past: Array.from(past),
      })
    )
  }
  {
    const { host, device, d } = opened()
    device.fire(new (class GPUOutOfMemoryError extends Error {})("oom"))
    device.fire(new (class GPUInternalError extends Error {})("internal"))
    device.fire(new (class GPUValidationError extends Error {})("bad"))
    const kinds = drain(host, d).map((e) => e.kind)
    check(
      `${p} queues a device's uncaptured errors by kind`,
      JSON.stringify(kinds) === "[2,3,1]",
      JSON.stringify(kinds)
    )
  }
  {
    const { host, device, d } = opened()
    const s = host.gpuShaderCreate(d, "")
    const q = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      0,
      TRIANGLES,
      0,
      STEP_VERTEX,
      new Uint32Array(0),
      0,
      0
    )
    const g = host.gpuBindGroupCreate(d, q, 0)
    const sampler = host.gpuSamplerCreate(d, 0)
    const answers = []
    for (let k = 0; k < MAX_BINDINGS; k++) {
      answers.push(host.gpuBindGroupSampler(g, k, sampler))
    }
    const past = host.gpuBindGroupSampler(g, MAX_BINDINGS, sampler)
    const again = host.gpuBindGroupSampler(g, 0, sampler)
    check(
      `${p} refuses binding ${MAX_BINDINGS + 1} in a bind group and rebinds a bound one`,
      answers.every((a) => a === 0) && past === -1 && again === 0 && device.log.length > 0,
      JSON.stringify({ answers, past, again })
    )
    check(
      `${p} opens no bind group past index 3`,
      host.gpuBindGroupCreate(d, q, 4) === 0 && host.gpuBindGroupCreate(d, q, 3) !== 0,
      ""
    )
  }
  {
    const canvas = {
      width: 0,
      height: 0,
      label: "",
      setAttribute(_, v) {
        this.label = v
      },
      getContext: () => null,
    }
    const { host } = opened({ canvas })
    const zero = host.gpuWindowOpen("t", 0, 8)
    const first = host.gpuWindowOpen("triangle", 8, 8)
    const second = host.gpuWindowOpen("t", 8, 8)
    host.gpuWindowClose(first)
    const reopened = host.gpuWindowOpen("t", 4, 4)
    check(
      `${p} opens its one canvas once at a time, for sides above 0`,
      zero === 0 && first !== 0 && second === 0 && reopened !== 0 && canvas.label === "t",
      JSON.stringify({ zero, first, second, reopened })
    )
  }
  {
    const context = {
      configured: false,
      configure() {
        this.configured = true
      },
    }
    const canvas = { width: 0, height: 0, getContext: () => context }
    const { host, d } = opened({ format: "rgba16float", canvas })
    const s = host.gpuSurfaceCreate(host.gpuWindowOpen("t", 8, 8))
    check(
      `${p} configures no canvas in a format std/gpu does not name`,
      s !== 0 && host.gpuSurfaceConfigure(s, d, 8, 8) === -1 && !context.configured,
      ""
    )
  }
  {
    const { host, device, d } = opened()
    const zero = host.gpuBufferCreate(d, 0, 0x20)
    const odd = host.gpuBufferCreate(d, 6, 0x20)
    const b = host.gpuBufferCreate(d, 8, 0xffffffff)
    const made = device.log.filter(([k]) => k === "createBuffer")
    check(
      `${p} creates no buffer of size 0 or off a multiple of 4, and grants only vertex, index, uniform, storage, copy-src and copy-dst use`,
      zero === 0 && odd === 0 && b !== 0 && made.length === 1 && made[0][1].usage === 0xfc,
      JSON.stringify(made)
    )
  }
  {
    const { host, device, d } = opened()
    const s = host.gpuShaderCreate(d, "")
    const layout = (words) => new Uint32Array(words)
    const ok = [F32X2, 0, 0, F32X3, 8, 1]
    const cases = [
      ["a word count off a multiple of 3", RGBA8, 20, TRIANGLES, 0, [F32X2, 0], "vs", "fs"],
      [
        "more than 16 attributes",
        RGBA8,
        2048,
        TRIANGLES,
        0,
        Array(17 * 3)
          .fill(0)
          .map((_, k) => [F32X2, 0, 0][k % 3]),
        "vs",
        "fs",
      ],
      ["an unknown target format", 0x99, 20, TRIANGLES, 0, ok, "vs", "fs"],
      ["an unknown topology", RGBA8, 20, 3, 0, ok, "vs", "fs"],
      ["a blend other than 0 or 1", RGBA8, 20, TRIANGLES, 2, ok, "vs", "fs"],
      ["a stride off a multiple of 4", RGBA8, 22, TRIANGLES, 0, ok, "vs", "fs"],
      ["a stride past 2048", RGBA8, 2052, TRIANGLES, 0, ok, "vs", "fs"],
      ["an empty entry point", RGBA8, 20, TRIANGLES, 0, ok, "vs", ""],
      ["an unknown vertex format", RGBA8, 20, TRIANGLES, 0, [0x99, 0, 0], "vs", "fs"],
      ["an attribute read past its stride", RGBA8, 20, TRIANGLES, 0, [F32X3, 12, 0], "vs", "fs"],
      ["a location past 15", RGBA8, 20, TRIANGLES, 0, [F32X2, 0, 16], "vs", "fs"],
    ]
    for (const [why, format, stride, topology, blend, words, vs, fsEntry] of cases) {
      const before = device.log.length
      const q = host.gpuPipelineCreate(
        d,
        s,
        vs,
        fsEntry,
        format,
        stride,
        topology,
        blend,
        STEP_VERTEX,
        layout(words),
        0,
        words.length
      )
      check(
        `${p} refuses a pipeline with ${why}`,
        q === 0 && device.log.length === before && drain(host, d).length === 1,
        JSON.stringify(device.log.slice(before))
      )
    }
    const window = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      20,
      TRIANGLES,
      0,
      STEP_VERTEX,
      layout(ok),
      4,
      6
    )
    const made = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      20,
      TRIANGLES,
      1,
      STEP_VERTEX,
      layout(ok),
      0,
      6
    )
    check(
      `${p} refuses a pipeline whose attribute window runs past the module's memory, and makes one in range`,
      window === 0 && made !== 0,
      JSON.stringify({ window, made })
    )
    // The step mode: only GPU_STEP_VERTEX and GPU_STEP_INSTANCE reach the
    // device, and each as the WebGPU step mode it names.
    drain(host, d)
    const stepsBefore = device.log.length
    const badSteps = [0, 3, -1, 1.5].map((step) =>
      host.gpuPipelineCreate(d, s, "vs", "fs", RGBA8, 20, TRIANGLES, 0, step, layout(ok), 0, 6)
    )
    const refusedSteps = drain(host, d).length
    const stepsMade = device.log.length - stepsBefore
    const perVertex = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      20,
      TRIANGLES,
      0,
      STEP_VERTEX,
      layout(ok),
      0,
      6
    )
    const perInstance = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      20,
      TRIANGLES,
      0,
      STEP_INSTANCE,
      layout(ok),
      0,
      6
    )
    const modes = device.log
      .filter(([k]) => k === "createRenderPipeline")
      .slice(-2)
      .map(([, desc]) => desc.vertex.buffers[0].stepMode)
    check(
      `${p} refuses a pipeline whose step is neither vertex nor instance, and passes each step through as its WebGPU mode`,
      badSteps.every((q) => q === 0) &&
        refusedSteps === 4 &&
        stepsMade === 0 &&
        perVertex !== 0 &&
        perInstance !== 0 &&
        JSON.stringify(modes) === '["vertex","instance"]',
      JSON.stringify({ badSteps, refusedSteps, stepsMade, modes })
    )
  }
  {
    // A draw's first vertex and first instance: whole numbers from 0 to the
    // largest u32 reach the pass; anything else is refused before it.
    const { host, tables, d } = opened()
    const pass = host.gpuPassBegin(
      host.gpuEncoderCreate(d),
      0,
      host.gpuOffscreenCreate(d, 4, 4, 0x16),
      0,
      0,
      0,
      0,
      1
    )
    const bad = [
      [-1, 0],
      [0, -1],
      [0.5, 0],
      [0, 2.5],
      [0x100000000, 0],
      [0, 0x100000000],
    ]
    for (const [firstVertex, firstInstance] of bad) {
      host.gpuPassDraw(pass, 6, 2, firstVertex, firstInstance)
    }
    const refused = drain(host, d).length
    const before = tables.passes.get(pass).calls.length
    host.gpuPassDraw(pass, 6, 2, 0, 0)
    host.gpuPassDraw(pass, 6, 2, 3, 0xffffffff)
    const calls = tables.passes.get(pass).calls
    check(
      `${p} refuses a draw whose first vertex or first instance is negative, fractional or past a u32, and passes both through in range`,
      refused === bad.length &&
        before === 0 &&
        JSON.stringify(calls) ===
          JSON.stringify([
            ["draw", 6, 2, 0, 0],
            ["draw", 6, 2, 3, 0xffffffff],
          ]),
      JSON.stringify({ refused, calls })
    )
  }
  {
    const { host, device, d } = opened()
    const t = host.gpuTextureCreate(d, 2, 2, 0x16)
    const short = host.gpuTextureWrite(d, t, new Uint8Array(16), 0, 15, 0, 0, 0, 2, 2, 8)
    const past = host.gpuTextureWrite(d, t, new Uint8Array(16), 4, 16, 0, 0, 0, 2, 2, 8)
    const whole = host.gpuTextureWrite(d, t, new Uint8Array(16), 0, 16, 0, 0, 0, 2, 2, 8)
    const writes = device.log.filter(([k]) => k === "writeTexture")
    check(
      `${p} writes a texture only with exactly its width x height x 4 bytes, inside module memory`,
      short === -1 && past === -1 && whole === 0 && writes.length === 1,
      JSON.stringify({ short, past, whole, writes: writes.length })
    )
    // Each part is refused for one reason alone: the bytes it names are right.
    const part = (n, x, y, w, h, row, start = 0) =>
      host.gpuTextureWrite(d, t, new Uint8Array(64), 0, n, start, x, y, w, h, row)
    const before = device.log.length
    const parts = {
      "past the right": part(4, 2, 0, 1, 1, 4),
      "past the bottom": part(4, 0, 2, 1, 1, 4),
      "wider than the texture": part(12, 0, 0, 3, 1, 12),
      "taller than the texture": part(12, 0, 0, 1, 3, 4),
      "of no columns": part(0, 0, 0, 0, 1, 4),
      "of no rows": part(0, 0, 0, 1, 0, 4),
      "with overlapping rows": part(12, 0, 0, 2, 2, 4),
      "at a fractional x": part(4, 0.5, 0, 1, 1, 4),
      "that starts past its bytes": part(4, 0, 0, 1, 1, 4, 5),
      "that starts too late to fit": part(8, 0, 0, 1, 1, 4, 5),
      "that starts before its bytes": part(8, 0, 0, 1, 1, 4, -4),
    }
    const refused = Object.entries(parts).filter(([, answer]) => answer !== -1)
    check(
      `${p} refuses a write of a part outside its texture, of no pixels, or with overlapping rows`,
      refused.length === 0 && device.log.length === before && part(12, 1, 0, 1, 2, 8) === 0,
      JSON.stringify(parts)
    )
    const mask = host.gpuTextureCreate(d, 2, 2, 0x01)
    check(
      `${p} makes a texture of one byte a pixel, and none of a format std/gpu does not name`,
      host.gpuTextureWrite(d, mask, new Uint8Array(16), 0, 4, 0, 0, 0, 2, 2, 2) === 0 &&
        host.gpuTextureWrite(d, mask, new Uint8Array(16), 0, 3, 0, 0, 0, 2, 2, 2) === -1 &&
        host.gpuTextureCreate(d, 2, 2, 0x17) === 0,
      ""
    )
    check(
      `${p} creates no sampler with a filter std/gpu does not name`,
      host.gpuSamplerCreate(d, 2) === 0 && host.gpuSamplerCreate(d, 1) !== 0,
      ""
    )
    check(`${p} creates no texture with a side of 0`, host.gpuTextureCreate(d, 0, 4, 0x16) === 0, "")
  }
  {
    const { host, tables, device, d } = opened()
    const b = host.gpuBufferCreate(d, 8, 0x30)
    const s = host.gpuShaderCreate(d, "")
    const q = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      0,
      TRIANGLES,
      0,
      STEP_VERTEX,
      new Uint32Array(0),
      0,
      0
    )
    const t = host.gpuOffscreenCreate(d, 4, 4, 0x16)
    const e = host.gpuEncoderCreate(d)
    const pass = host.gpuPassBegin(e, 0, t, 0, 0, 0, 0, 1)
    const fake = tables.passes.get(pass)
    host.gpuPassSetVertexBuffer(pass, b, 12)
    host.gpuPassSetIndexBuffer(pass, b, INDEX_U16, 12)
    host.gpuPassSetIndexBuffer(pass, b, 3, 8)
    const g = host.gpuBindGroupCreate(d, q, 0)
    host.gpuPassSetBindGroup(pass, 4, g)
    const refused = fake.calls.length
    host.gpuPassSetVertexBuffer(pass, b, 8)
    host.gpuPassSetIndexBuffer(pass, b, INDEX_U16, 8)
    host.gpuPassSetBindGroup(pass, 0, g)
    check(
      `${p} refuses a vertex or index range past its buffer, an unknown index format and a bind group index past 3`,
      refused === 0 && fake.calls.length === 3 && drain(host, d).length === 4,
      JSON.stringify(fake.calls)
    )
    host.gpuPassEnd(pass)
    host.gpuEncoderFinish(e)
    let threw = null
    try {
      host.gpuPassEnd(pass)
    } catch (error) {
      threw = error
    }
    check(`${p} throws a RangeError for a handle no table holds`, threw instanceof RangeError, String(threw))
    const buffer = tables.buffers.get(b).buffer
    host.gpuBufferDestroy(b)
    host.gpuDeviceRelease(d)
    check(
      `${p} destroys a buffer on release and leaves the device to the page`,
      buffer.destroyed && !device.destroyed && tables.devices.size === 0,
      ""
    )
  }
  {
    // Every host function but the two that take no handle, each handle and
    // every other argument 0: the list comes from the host object, so a new
    // host function is driven here as soon as it exists.
    const calls = []
    // The canvas starts at 7 x 5, so a write of the 0 the call passed shows.
    const canvas = {
      width: 7,
      height: 5,
      setAttribute: (...a) => calls.push(["setAttribute", ...a]),
      getContext: (...a) => {
        calls.push(["getContext", ...a])
        return null
      },
    }
    const { host, tables, device, errors } = opened({ canvas })
    const sizes = () => Object.values(tables).map((t) => t.size)
    const logged = device.log.length
    const held = JSON.stringify(sizes())
    const answers = {}
    for (const [name, f] of Object.entries(host)) {
      if (NO_HANDLE.includes(name)) {
        continue
      }
      try {
        answers[name] = f(...Array(f.length).fill(0))
      } catch (error) {
        answers[name] = `threw ${error}`
      }
    }
    const refusal = (name) => (REFUSES_NEGATIVE.includes(name) ? -1 : 0)
    const wrong = Object.entries(answers).filter(([name, a]) => a !== refusal(name) && a !== undefined)
    check(
      `${p} answers its refusal for a 0 handle from every host function, and calls nothing`,
      NO_HANDLE.every((name) => typeof host[name] === "function") &&
        Object.keys(host).length === HOST_FUNCTIONS &&
        Object.keys(answers).length === HOST_FUNCTIONS - NO_HANDLE.length &&
        canvas.width === 7 &&
        canvas.height === 5 &&
        wrong.length === 0 &&
        device.log.length === logged &&
        calls.length === 0 &&
        errors.entries.length === 0 &&
        JSON.stringify(sizes()) === held,
      JSON.stringify({
        wrong,
        log: device.log.slice(logged),
        calls,
        errors: errors.entries,
        functions: Object.keys(host).length,
        canvas: [canvas.width, canvas.height],
      })
    )
  }
  {
    // A handle `opt` reads that no table holds, stale (taken) or never
    // answered, throws out of the host function instead of reading as none.
    const { host, d } = opened()
    const b = host.gpuBufferCreate(d, 16, 0x20)
    const s = host.gpuShaderCreate(d, "")
    const q = host.gpuPipelineCreate(
      d,
      s,
      "vs",
      "fs",
      RGBA8,
      0,
      TRIANGLES,
      0,
      STEP_VERTEX,
      new Uint32Array(0),
      0,
      0
    )
    const t = host.gpuOffscreenCreate(d, 4, 4, 0x16)
    const pass = host.gpuPassBegin(host.gpuEncoderCreate(d), 0, t, 0, 0, 0, 0, 1)
    host.gpuBufferDestroy(b)
    const cases = {
      "a stale buffer to a write": () => host.gpuBufferWriteF32(d, b, 0, new Float32Array(4), 0, 4),
      "an unknown buffer to a write": () => host.gpuBufferWriteF32(d, 999, 0, new Float32Array(4), 0, 4),
      "an unknown pipeline to a pass": () => host.gpuPassSetPipeline(pass, 999),
      "a stale buffer to a pass": () => host.gpuPassSetVertexBuffer(pass, b, 4),
      "a negative pass": () => host.gpuPassSetPipeline(-1, q),
      "a fractional texture": () =>
        host.gpuTextureWrite(d, t + 0.5, new Uint8Array(64), 0, 64, 0, 0, 0, 4, 4, 16),
    }
    const missed = Object.entries(cases)
      .map(([why, f]) => [why, thrown(f)])
      .filter(([, error]) => !(error instanceof RangeError))
      .map(([why, error]) => `${why}: ${error}`)
    check(
      `${p} throws a RangeError for a stale or unknown handle a host function reads`,
      missed.length === 0,
      JSON.stringify(missed)
    )
  }
  {
    // Each window `windowOf` reads, and each offset and size `within` checks,
    // refused when it is negative or fractional, not only when it runs past
    // its end. A case for `Number.isInteger` and one for `>= 0` per caller.
    const { host, tables, device, d } = opened()
    const b = host.gpuBufferCreate(d, 32, 0x30)
    const memory = new Float32Array(16)
    const writes = () => device.log.filter(([k]) => k === "writeBuffer").length
    const bufferCases = [
      ["a negative at", -2, 6],
      ["a negative n", 0, -1],
      ["a fractional at", 0.5, 4],
      ["a fractional n", 0, 1.5],
    ]
    const bufferMissed = []
    for (const [why, at, n] of bufferCases) {
      const before = writes()
      const error = thrown(() => host.gpuBufferWriteF32(d, b, 0, memory, at, n))
      const queued = drain(host, d)
      if (
        error !== null ||
        writes() !== before ||
        queued.length !== 1 ||
        !queued[0].message.includes("reads past the module's memory")
      ) {
        bufferMissed.push({ why, error: String(error), queued })
      }
    }
    check(
      `${p} refuses a buffer write whose window has a negative or fractional at or n`,
      bufferMissed.length === 0,
      JSON.stringify(bufferMissed)
    )
    const before = writes()
    host.gpuBufferWriteF32(d, b, -4, memory, 0, 4)
    const offsetQueued = drain(host, d)
    check(
      `${p} refuses a buffer write at a negative offset`,
      writes() === before &&
        offsetQueued.length === 1 &&
        offsetQueued[0].message.includes("reaches past a buffer"),
      JSON.stringify(offsetQueued)
    )
    const t = host.gpuTextureCreate(d, 2, 2, 0x16)
    const textureWrites = () => device.log.filter(([k]) => k === "writeTexture").length
    const negative = host.gpuTextureWrite(d, t, new Uint8Array(32), -16, 16, 0, 0, 0, 2, 2, 8)
    const fractional = host.gpuTextureWrite(d, t, new Uint8Array(32), 0.5, 16, 0, 0, 0, 2, 2, 8)
    const partial = host.gpuTextureWrite(d, t, new Uint8Array(32), 0, 16.5, 0, 0, 0, 2, 2, 8)
    check(
      `${p} refuses a texture write whose window has a negative or fractional at, or a fractional n`,
      negative === -1 && fractional === -1 && partial === -1 && textureWrites() === 0,
      JSON.stringify({ negative, fractional, partial, writes: textureWrites() })
    )
    const s = host.gpuShaderCreate(d, "")
    const words = new Uint32Array([F32X2, 0, 0, F32X3, 8, 1])
    const pipelineCases = [
      ["a negative at", -3, 6],
      ["a negative n", 0, -3],
      ["a fractional at", 0.5, 3],
      ["a fractional n", 0, 1.5],
    ]
    const pipelineMissed = []
    for (const [why, at, n] of pipelineCases) {
      const made = device.log.filter(([k]) => k === "createRenderPipeline").length
      const q = host.gpuPipelineCreate(d, s, "vs", "fs", RGBA8, 20, TRIANGLES, 0, STEP_VERTEX, words, at, n)
      const queued = drain(host, d)
      if (
        q !== 0 ||
        device.log.filter(([k]) => k === "createRenderPipeline").length !== made ||
        queued.length !== 1 ||
        !queued[0].message.includes("attribute window reads past the module's memory")
      ) {
        pipelineMissed.push({ why, q, queued })
      }
    }
    check(
      `${p} refuses a pipeline whose attribute window has a negative or fractional at or n`,
      pipelineMissed.length === 0,
      JSON.stringify(pipelineMissed)
    )
    const pass = host.gpuPassBegin(
      host.gpuEncoderCreate(d),
      0,
      host.gpuOffscreenCreate(d, 4, 4, 0x16),
      0,
      0,
      0,
      0,
      1
    )
    const ranges = []
    for (const size of [-4, 4.5]) {
      host.gpuPassSetVertexBuffer(pass, b, size)
      host.gpuPassSetIndexBuffer(pass, b, INDEX_U16, size)
      ranges.push(drain(host, d).length)
    }
    check(
      `${p} refuses a vertex or index range of a negative or fractional size`,
      JSON.stringify(ranges) === "[2,2]" && tables.passes.get(pass).calls.length === 0,
      JSON.stringify({ ranges, calls: tables.passes.get(pass).calls })
    )
  }
  {
    // runGpu is async and these checks are not, so a child Node runs it over
    // a stand-in navigator.gpu whose load, whose entry, or whose wait for
    // submitted work throws, and prints what each run ended with.
    const script = `
      import { runGpu } from ${JSON.stringify(pageGpuUrl)}
      const ends = []
      for (const fails of ["load", "entry", "wait"]) {
        const queue = { onSubmittedWorkDone: async () => { if (fails === "wait") throw new Error("wait failed") } }
        const device = { destroyed: false, destroy() { this.destroyed = true }, addEventListener() {}, lost: new Promise(() => {}), queue }
        const gpu = { requestAdapter: async () => ({ requestDevice: async () => device }) }
        const load = async () => {
          if (fails === "load") throw new Error("load failed")
          return { run: () => { if (fails === "entry") throw new Error("entry failed"); return 0 } }
        }
        ends.push(await runGpu(load, new Uint8Array(0), { gpu }).then(
          () => ({ fails, rejected: false, destroyed: device.destroyed }),
          (error) => ({ fails, rejected: String(error), destroyed: device.destroyed })))
      }
      process.stdout.write(JSON.stringify(ends))
    `
    const ran = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
      encoding: "utf8",
      timeout: 30000,
    })
    let answers = null
    try {
      answers = JSON.parse(ran.stdout)
    } catch {
      answers = null
    }
    check(
      `${p}'s runGpu destroys the device when the load, the entry or the wait throws`,
      ran.status === 0 &&
        Array.isArray(answers) &&
        JSON.stringify(answers.map((a) => a.fails)) === '["load","entry","wait"]' &&
        answers.every((a) => a.rejected !== false && a.destroyed),
      JSON.stringify({ status: ran.status, answers, stderr: ran.stderr })
    )
  }
}

/** A module importing `h.i64 (i64)` and `h.i32 (i32)`, exporting `i64(n)` and `i32(n)`, each calling its import n times. */
const importLoops = () => {
  const body = (widen) => {
    const code = [0x00, 0x03, 0x40, 0x20, 0x00, ...(widen ? [0xad] : []), 0x10, widen ? 0 : 1]
    code.push(0x20, 0x00, 0x41, 0x01, 0x6b, 0x22, 0x00, 0x0d, 0x00, 0x0b, 0x0b)
    return [code.length, ...code]
  }
  const str = (s) => [s.length, ...Buffer.from(s)]
  const section = (id, bytes) => [id, bytes.length, ...bytes]
  return new Uint8Array([
    0x00,
    0x61,
    0x73,
    0x6d,
    0x01,
    0x00,
    0x00,
    0x00,
    ...section(1, [2, 0x60, 1, 0x7e, 0, 0x60, 1, 0x7f, 0]),
    ...section(2, [2, ...str("h"), ...str("i64"), 0, 0, ...str("h"), ...str("i32"), 0, 1]),
    ...section(3, [2, 1, 1]),
    ...section(7, [2, ...str("i64"), 0, 2, ...str("i32"), 0, 3]),
    ...section(10, [2, ...body(true), ...body(false)]),
  ])
}

// docs/wp89-gfx.md §5: a ring command costs about 75 ns and an i32 import
// about 8.5 ns, and the import route is revisited if a call costs more than a
// ring command.
const RING_NS = 75
const IMPORT_NS = 8.5

/**
 * Times an i64 host import, which V8 hands JS as a BigInt, against an i32
 * one, the best of five runs of a million calls each. The bound is relative
 * to the i32 call measured on the same machine, so a slow runner moves both.
 */
const importCost = (check) => {
  let acc = 0
  const module = new WebAssembly.Module(importLoops())
  const { exports } = new WebAssembly.Instance(module, {
    h: {
      i64: (x) => {
        acc += Number(x)
      },
      i32: (x) => {
        acc += x
      },
    },
  })
  const n = 1_000_000
  const best = (f) => {
    f(n)
    let least = Number.POSITIVE_INFINITY
    for (let k = 0; k < 5; k++) {
      const start = process.hrtime.bigint()
      f(n)
      least = Math.min(least, Number(process.hrtime.bigint() - start) / n)
    }
    return least
  }
  const i64 = best(exports.i64)
  const i32 = best(exports.i32)
  const ring = (RING_NS / IMPORT_NS) * i32
  console.log(
    `      i64 import ${i64.toFixed(1)} ns/call, i32 import ${i32.toFixed(1)} ns/call, ring command scaled to this machine ${ring.toFixed(0)} ns`
  )
  check(
    "gfx: an i64 host import (a BigInt per call) costs less than a ring command, scaled by the i32 import measured beside it",
    acc === 6 * n * (n + 1) && i64 > 0 && i64 < ring,
    `i64 ${i64} ns, i32 ${i32} ns, ring ${ring} ns`
  )
}

// The reference pixels examples/gfx/triangle.ts
// check, on a 32 x 32 frame: black corners above the triangle, each vertex's
// colour leading near its corner, and an even grey at the centre of mass.
const SIDE = 32
const pixelAt = (pixels, x, y) => pixels.slice((y * SIDE + x) * 4, (y * SIDE + x) * 4 + 4)
const leads = (p, c) => [0, 1, 2].every((k) => k === c || p[c] > p[k])

/** Builds the browser triangle and reads its frame back in headless Chromium. */
const browserChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so the browser triangle is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", "web-triangle.ts"),
      "--target",
      "wasm32",
      "--host",
      path.join("std", "gpu", "web.ts"),
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: tests/gfx/web-triangle.ts builds for wasm32 over --host std/gpu/web.ts with its loader",
    linked.status === 0 &&
      fs.existsSync(path.join(dir, "main.wasm")) &&
      fs.existsSync(path.join(dir, "main.mjs")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const read = spawnSync(process.execPath, [path.join(root, "tests", "gfx", "chromium.js"), dir], {
    cwd: root,
    encoding: "utf8",
    timeout: 180000,
  })
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so the browser triangle is not drawn`)
    return
  }
  // Only the harness's own "no adapter" answer is a skip: an exit of 77 with
  // an adapter is a failure the check below reports.
  if (answer.adapter === false) {
    skip(`gfx: no GPU adapter answered (Chromium's WebGPU), so the browser triangle is not drawn`)
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  check(
    "gfx: the browser triangle runs to 0 over nish/page/gpu with no device error",
    answer.error === undefined &&
      answer.result === 0 &&
      answer.errors.length === 0 &&
      answer.label === "triangle",
    detail
  )
  if (pixels.length !== SIDE * SIDE * 4) {
    check("gfx: Chromium reads the browser triangle's frame back", false, detail)
    return
  }
  const shownAt = (x, y) => `(${x},${y}) ${pixelAt(pixels, x, y).join(",")}`
  check(
    "gfx: the browser triangle's corners above it are the black clear",
    pixelAt(pixels, 0, 0).join(",") === "0,0,0,255" && pixelAt(pixels, 31, 0).join(",") === "0,0,0,255",
    `${shownAt(0, 0)} ${shownAt(31, 0)}`
  )
  check(
    "gfx: the browser triangle is red near its bottom left, green near its bottom right and blue near its top",
    leads(pixelAt(pixels, 6, 27), 0) && leads(pixelAt(pixels, 25, 27), 1) && leads(pixelAt(pixels, 16, 6), 2),
    `${shownAt(6, 27)} ${shownAt(25, 27)} ${shownAt(16, 6)}`
  )
  const centre = pixelAt(pixels, 16, 20)
  check(
    "gfx: the browser triangle's centre of mass is an even grey",
    [0, 1, 2].every((k) => Math.abs(centre[k] - 85) <= 12),
    shownAt(16, 20)
  )
}

/**
 * Builds `file` for wasm32 over `--host std/gpu/web.ts` into `dir`, with its
 * loader: the spawn that answered last, whose status is 0 when both ran.
 */
export const buildWasm = ({ nish, root }, file, dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      file,
      "--target",
      "wasm32",
      "--host",
      path.join("std", "gpu", "web.ts"),
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
    { cwd: root, encoding: "utf8" }
  )
  if (compiled.status !== 0) {
    return compiled
  }
  const lls = fs.readdirSync(dir).filter((f) => f.endsWith(".ll"))
  return spawnSync(
    "bash",
    [
      path.join(root, "scripts", "build.sh"),
      ...lls.map((f) => path.join(dir, f)),
      path.join(root, "runtime", "runtime-wasm.c"),
      "-o",
      path.join(dir, "main.wasm"),
      "--profile",
      "wasm-host",
    ],
    { cwd: root, encoding: "utf8" }
  )
}

/**
 * GFX-9: std/gpu's wasm32 step and first-index guards, run under Node by
 * tests/gfx/web-guards.mjs over a host that records what std/gpu passes and
 * refuses nothing: a guard std/gpu drops shows as a value the record holds and
 * as an Ok where the program wanted an Err.
 */
const wasmGuardChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/web-guards.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-web-guards")
  const linked = buildWasm({ nish, root }, path.join("tests", "gfx", "web-guards.ts"), dir)
  check(
    "gfx: tests/gfx/web-guards.ts builds for wasm32 over --host std/gpu/web.ts",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const ran = spawnSync(process.execPath, [path.join(root, "tests", "gfx", "web-guards.mjs"), dir], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
  })
  let answer = null
  try {
    answer = JSON.parse(ran.stdout)
  } catch {
    answer = { result: null, steps: [], firsts: [], errors: [shown(ran)] }
  }
  const { result, steps, firsts } = answer
  const detail = JSON.stringify(answer)
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a pipeline of step 3 and passes no step but 1 and 2 to a host that takes any",
    typeof result === "number" &&
      (result & 1) === 1 &&
      steps.length > 0 &&
      steps.every((s) => s === STEP_VERTEX || s === STEP_INSTANCE),
    detail
  )
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a draw from first vertex or first instance -1 and passes no first past 2^31 to a host that takes any",
    typeof result === "number" &&
      (result & 6) === 6 &&
      result < 8 &&
      firsts.length === 1 &&
      firsts.every(([v, i]) => v <= 0x7fffffff && i <= 0x7fffffff),
    detail
  )
}

/**
 * std/gpu's wasm32 compute and readback guards (WP89 S11), run under
 * Node by tests/gfx/web-compute-guards.mjs over a host that records what
 * std/gpu passes and refuses nothing.
 */
const wasmComputeGuardChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/web-compute-guards.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-web-compute-guards")
  const linked = buildWasm({ nish, root }, path.join("tests", "gfx", "web-compute-guards.ts"), dir)
  check(
    "gfx: tests/gfx/web-compute-guards.ts builds for wasm32 over --host std/gpu/web.ts",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const ran = spawnSync(process.execPath, [path.join(root, "tests", "gfx", "web-compute-guards.mjs"), dir], {
    cwd: root,
    encoding: "utf8",
    timeout: 60000,
  })
  let answer = null
  try {
    answer = JSON.parse(ran.stdout)
  } catch {
    answer = {
      result: null,
      entries: [],
      groups: [],
      bindings: [],
      sets: [],
      dispatches: [],
      reads: [],
      takes: [],
    }
    answer.errors = [shown(ran)]
  }
  const { result, entries, groups, bindings, sets, dispatches, reads, takes } = answer
  const detail = JSON.stringify(answer)
  const bits = (mask) =>
    typeof result === "number" && result >= 0 && result < 1024 && (result & mask) === mask
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for an empty compute entry point and passes none to a host that takes any",
    bits(1) && entries.length === 1 && entries.every((e) => typeof e === "string" && e.length > 0),
    detail
  )
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a compute bind group at index 4, at binding -1 and a pass's group at index 4, and passes no index past 3 or binding past 2^31 to a host that takes any",
    bits(2 | 4 | 8) &&
      groups.length === 1 &&
      groups.every((i) => i <= 3) &&
      bindings.length === 1 &&
      bindings.every((b) => b <= 0x7fffffff) &&
      sets.length === 1 &&
      sets.every((i) => i <= 3),
    detail
  )
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a dispatch of -1 or 65536 workgroups and passes no count past 65535 to a host that takes any",
    bits(16 | 32) && dispatches.length === 1 && dispatches.every((xyz) => xyz.every((n) => n <= 65535)),
    detail
  )
  check(
    "gfx: wasm32 std/gpu answers GPU_ERROR_USAGE for a read of 0 floats, at offset 2 or past the buffer's end and a take of 0 floats, and passes none of them to a host that takes any",
    bits(64 | 128 | 256 | 512) &&
      reads.length === 1 &&
      reads.every(([offset, n]) => n > 0 && offset % 4 === 0 && offset + n * 4 <= 16) &&
      takes.every((n) => n > 0),
    detail
  )
}

/**
 * WP101 S1: tests/gfx/native-size-web.ts for wasm32, started by
 * nish/page/gfx in headless Chromium at a deviceScaleFactor of 2 on a canvas
 * a stylesheet lays out at 100 by 60 CSS pixels. startGfx sizes the canvas,
 * GFX_FRAMEBUFFER_WINDOW and the frame texture at 200 by 120 device pixels,
 * and the program paints and presents every one of them.
 */
const nativeSizePageChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/native-size-web.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-native-size-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", "native-size-web.ts"),
      "--target",
      "wasm32",
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: tests/gfx/native-size-web.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      dir,
      "--gfx",
      "--after",
      "sized",
      "--scale",
      "2",
      "--box",
      "100x60",
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so the page is not drawn at a device pixel ratio of 2`)
    return
  }
  if (answer.adapter === false) {
    skip(
      "gfx: no GPU adapter answered (Chromium's WebGPU), so the page is not drawn at a device pixel ratio of 2"
    )
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  check(
    "gfx: nish/page/gfx at a device pixel ratio of 2 sizes a canvas laid out at 100 by 60 CSS pixels, and GFX_FRAMEBUFFER_WINDOW, at 200 by 120",
    answer.error === undefined &&
      answer.ratio === 2 &&
      answer.width === 200 &&
      answer.height === 120 &&
      answer.answered === "2000120" &&
      (answer.errors ?? []).length === 0 &&
      (answer.failures ?? []).length === 0,
    detail
  )
  // Each device pixel holds its own x and y, so a frame drawn at 100 by 60
  // and stretched, or a corner left unpainted, reads back wrong.
  let wrong = pixels.length === 200 * 120 * 4 ? 0 : -1
  let first = ""
  let at = 0
  for (let y = 0; y < 120 && wrong >= 0; y++) {
    for (let x = 0; x < 200; x++) {
      const p = pixels.slice(at, at + 4)
      at += 4
      if (p[0] !== x || p[1] !== y || p[2] !== 0x40 || p[3] !== 255) {
        if (wrong === 0) {
          first = `(${x}, ${y}) = ${p.join(",")}`
        }
        wrong++
      }
    }
  }
  check(
    "gfx: nish/page/gfx at a device pixel ratio of 2 shows every one of the 200 by 120 pixels the program presents, one to one",
    wrong === 0,
    `${wrong} wrong, first ${first}; ${detail}`
  )
}

/** WP89 S7: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  boundChecks(helpers.check)
  importCost(helpers.check)
  wasmGuardChecks(helpers)
  wasmComputeGuardChecks(helpers)
  browserChecks(helpers)
  nativeSizePageChecks(helpers)
}
