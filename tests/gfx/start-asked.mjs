// What nish/page/gfx asks the browser for as a game starts, and when: the
// adapter beside the module, each pipeline beside the others, and a device
// that arrives after a failed load destroyed. Run by
// tests/gfx/checks/support.js in a process of its own over the page-gfx.mjs at
// argv[2] (the real one or a mutant), as startGfx is async and the checks are
// not; it prints one JSON line, each check's answer by name.
import { fakePage, gfxModule } from "./fake-page.mjs"

const { createGfxPasses, gfxSupport, startGfx } = await import(process.argv[2])

const got = {}
let unhandled = 0
process.on("unhandledRejection", () => unhandled++)

/** Every settled promise's turn. */
const settle = async () => {
  for (let i = 0; i < 10; i++) {
    await new Promise(setImmediate)
  }
}
/** Records `name`'s answer, false for one whose test threw, left a rejection nobody awaits or was still waiting after a second. */
const answer = async (name, test) => {
  unhandled = 0
  try {
    const late = new Promise((done) => setTimeout(done, 1000, false))
    const ok = (await Promise.race([test(), late])) === true
    await settle()
    got[name] = ok && unhandled === 0
  } catch {
    got[name] = false
  }
}
/** A promise and what settles it. */
const held = () => Promise.withResolvers()

/** A GPU that keeps what requestAdapter was asked with, and answers when the test says. */
const heldGpu = () => {
  const adapter = held()
  const asked = []
  const requestAdapter = (options) => {
    asked.push(options)
    return adapter.promise
  }
  return { adapter, asked, gpu: { requestAdapter, getPreferredCanvasFormat: () => "rgba8unorm" } }
}
const URL_OF_MODULE = "http://page.test/main.wasm"

await answer("start: the adapter is asked for before the module has arrived, and for the fast GPU", async () => {
  const { canvas } = fakePage()
  const { asked, gpu } = heldGpu()
  globalThis.fetch = () => held().promise
  startGfx(canvas, URL_OF_MODULE, { loader: { load: async () => null }, gpu })
  await settle()
  return asked.length === 1 && asked[0].powerPreference === "high-performance"
})
await answer("start: a page's own powerPreference is the one startGfx asks with", async () => {
  const { canvas } = fakePage()
  const { asked, gpu } = heldGpu()
  startGfx(canvas, URL_OF_MODULE, { loader: { load: () => held().promise }, gpu, powerPreference: "low-power" })
  await settle()
  return asked.length === 1 && asked[0].powerPreference === "low-power"
})
await answer("start: gfxSupport asks as startGfx does, with a page's own powerPreference or for the fast GPU", async () => {
  const { asked, adapter, gpu } = heldGpu()
  adapter.resolve(null)
  await gfxSupport({ gpu, userAgent: "" })
  await gfxSupport({ gpu, userAgent: "", powerPreference: "low-power" })
  return asked.map((o) => o.powerPreference).join() === "high-performance,low-power"
})

/** Each way a load fails before the device is needed: the loader's options, and what the error says. */
const FAILED_LOADS = [
  [{ load: async () => Promise.reject(new Error("no link")) }, "no link"],
  [{}, "has no load(source) export"],
  [{ load: async () => ({ draw: () => undefined }) }, "no export `start`"],
  [
    {
      load: async () => ({
        ...gfxModule(),
        draw: () => undefined,
        start: () => {
          throw new Error("start threw")
        },
      }),
    },
    "start threw",
  ],
]
await answer("start: a failed load rejects before the adapter answers, and destroys the device that arrives later, once", async () => {
  const seen = []
  for (const [loader, says] of FAILED_LOADS) {
    const { canvas } = fakePage()
    const { adapter, gpu } = heldGpu()
    let destroyed = 0
    const why = await startGfx(canvas, URL_OF_MODULE, { loader, gpu }).catch((e) => String(e?.message))
    adapter.resolve({ requestDevice: async () => ({ destroy: () => destroyed++ }) })
    await settle()
    seen.push(String(why).includes(says) && destroyed === 1)
  }
  return seen.length === 4 && seen.every(Boolean)
})
await answer("start: an adapter that rejects after a failed load is no unhandled rejection", async () => {
  const { canvas } = fakePage()
  const { adapter, gpu } = heldGpu()
  const failed = await startGfx(canvas, URL_OF_MODULE, { loader: {}, gpu }).catch(() => "failed")
  adapter.reject(new Error("no GPU process"))
  await settle()
  return failed === "failed"
})

// The pass storage's own shape: the ints of a shader's row and a compute's,
// the bytes of an error, and where the counts are (std/gfx/pass.ts).
const SHADER_INTS = 19
const COMPUTE_INTS = 4
const ERROR_BYTES = 256
const SHADERS = 14
const COMPUTES = 17
const STORAGES = 18
const BUILT = 1
const DEAD = 2

/**
 * A game of three shaders, "a", "b" and "c", and two computes, "d" and "e",
 * over a device whose pipelines answer when the test says and whose error
 * scopes are one stack, as WebGPU's are. `refuses` names the sources whose
 * pipeline reports to the scope open as it is asked for, and `compiler` holds
 * the compiler's own errors, by source.
 */
const passPage = (refuses = "", compiler = {}) => {
  const module = gfxModule()
  const ints = (n) => new Int32Array(n)
  const s = module.storage
  // biome-ignore-start lint/style/useNamingConvention: the module's storage names
  Object.assign(s, {
    GFX_PASS_STATE: new Float64Array(64),
    GFX_PASS_TARGETS: new Float64Array(64),
    GFX_PASS_SHADERS: ints(32 * SHADER_INTS),
    GFX_PASS_SHADER_BYTES: ints(64),
    GFX_PASS_SHADER_ERRORS: ints(32 * ERROR_BYTES),
    GFX_PASS_COMPUTES: ints(8 * COMPUTE_INTS),
    GFX_PASS_COMPUTE_ERRORS: ints(8 * ERROR_BYTES),
    GFX_PASS_STORAGES: ints(8),
    GFX_PASS_COMMANDS: ints(64),
    GFX_PASS_UNIFORMS: new Float32Array(64),
    GFX_PASS_PENDING: new Float32Array(64),
    GFX_PASS_BINDS: ints(64),
    GFX_PASS_WRITES: ints(64),
  })
  // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  const setup = () => {
    s.GFX_PASS_STATE[SHADERS] = 3
    s.GFX_PASS_STATE[COMPUTES] = 2
    s.GFX_PASS_STATE[STORAGES] = 1
    s.GFX_PASS_STORAGES[0] = 16
    s.GFX_PASS_SHADER_BYTES.set([..."abcdxey"].map((c) => c.charCodeAt(0)))
    for (let id = 0; id < 3; id++) {
      s.GFX_PASS_SHADERS.set([id, id + 1], id * SHADER_INTS)
      s.GFX_PASS_SHADERS[id * SHADER_INTS + SHADER_INTS - 1] = 1
    }
    s.GFX_PASS_COMPUTES.set([3, 4, 5, 0, 5, 6, 7, 0])
  }
  const { device } = fakePage()
  const scopes = []
  const asked = []
  const pending = new Map()
  device.pushErrorScope = () => {
    scopes.push({ error: null })
  }
  device.popErrorScope = async () => scopes.pop().error
  device.limits = { maxStorageBuffersPerShaderStage: 8 }
  device.createBindGroupLayout = () => ({})
  device.createPipelineLayout = () => ({})
  device.createShaderModule = ({ code }) => ({
    code,
    getCompilationInfo: async () => ({
      messages: compiler[code] === undefined ? [] : [{ type: "error", message: compiler[code] }],
    }),
  })
  const pipeline = (stage) => {
    const { code } = stage.module
    asked.push(code)
    if (refuses.includes(code)) {
      scopes.at(-1).error ??= { message: `scope of ${code}` }
    }
    const p = held()
    pending.set(code, p)
    return p.promise
  }
  device.createRenderPipelineAsync = ({ vertex }) => pipeline(vertex)
  device.createComputePipelineAsync = ({ compute }) => pipeline(compute)
  const making = createGfxPasses({ device, game: { ...module, setup }, width: 8, height: 8, canvasFormat: "rgba8unorm" })
  /** Answers every pipeline, the last asked first, those of `failed` with a rejection. */
  const finish = async (failed = {}) => {
    for (const code of [...pending.keys()].reverse()) {
      if (failed[code] === undefined) {
        pending.get(code).resolve(`pipeline ${code}`)
      } else {
        pending.get(code).reject(new Error(failed[code]))
      }
      await settle()
    }
    return making
  }
  const text = (errors, id) => {
    const bytes = errors.subarray(id * ERROR_BYTES, (id + 1) * ERROR_BYTES)
    return String.fromCharCode(...bytes.subarray(0, bytes.indexOf(0)))
  }
  /** Each shader's and then each compute's `state error`. */
  const states = () => [
    ...[0, 1, 2].map((id) => `${s.GFX_PASS_SHADERS[id * SHADER_INTS + 3]} ${text(s.GFX_PASS_SHADER_ERRORS, id)}`),
    ...[0, 1].map((id) => `${s.GFX_PASS_COMPUTES[id * COMPUTE_INTS + 3]} ${text(s.GFX_PASS_COMPUTE_ERRORS, id)}`),
  ]
  return { asked, finish, states }
}

await answer("start: every shader's and compute's pipeline is asked for before any answers, and each keeps its id", async () => {
  const page = passPage()
  await settle()
  const before = [...page.asked].sort().join("")
  const { shaders, computes } = await page.finish()
  return (
    before === "abcde" &&
    shaders.map((p) => p.get(0)).join() === "pipeline a,pipeline b,pipeline c" &&
    computes.map((c) => c.pipeline).join() === "pipeline d,pipeline e" &&
    page.states().every((state) => state === `${BUILT} `)
  )
})
await answer("start: of shaders built side by side, only the one the device refuses is dead, with its own error", async () => {
  const page = passPage("ae")
  await settle()
  const { shaders } = await page.finish()
  return (
    shaders.map((p) => p === null).join() === "true,false,false" &&
    page.states().join() === `${DEAD} scope of a,${BUILT} ,${BUILT} ,${BUILT} ,${DEAD} scope of e`
  )
})
await answer("start: a pipeline that rejects gives its reason, and the compiler's comes before it", async () => {
  const page = passPage("", { c: "line 3" })
  await settle()
  const { computes } = await page.finish({ a: "no entry point", c: "invalid module", d: "no compute" })
  return (
    computes[0] === null &&
    page.states().join() === `${DEAD} no entry point,${BUILT} ,${DEAD} line 3,${DEAD} no compute,${BUILT} `
  )
})

console.log(JSON.stringify(got))
process.exit(0)
