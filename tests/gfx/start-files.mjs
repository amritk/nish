// startGfx over a stand-in game, to see which of the page's files it asks for
// and when. Run by tests/gfx/checks/page-files.js in a process of its own, as
// startGfx is async, the checks are not, and a file is imported once a
// process; it prints one JSON line. argv[2] is the page module, a copy whose
// optional files each push their name onto `pageFiles` when they run, and
// argv[3] the scenario.
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

const [, , pageUrl, scenario] = process.argv
/** What each scenario's game keeps and draws; `gpu: false` is a browser with no adapter. */
const SCENARIOS = {
  plain: {},
  made: { made: true },
  early: { made: true },
  drawn: { made: true, drawn: true },
  stopped: { made: true, drawn: true },
  late: { made: true },
  later: { makesLater: true },
  sound: { sound: true },
  passes: { passes: true },
  mesh: { passes: true, mesh: true },
  image: { passes: true, image: true },
  hookless: { passes: true, image: true, hookless: true },
  broken: { passes: true, broken: true },
  refused: { gpu: false },
}
const wanted = SCENARIOS[scenario]
const files = []
globalThis.pageFiles = files
const logged = []
console.error = (...args) => logged.push(args.join(" "))
const { startGfx } = await import(pageUrl)

const { device, gpu, canvas, runFrame } = fakePage()
/** The sprites each submitted frame drew, one entry a frame. */
const drew = []
const encoderOf = device.createCommandEncoder
device.createCommandEncoder = (...args) => {
  const encoder = encoderOf(...args)
  const begin = encoder.beginRenderPass
  drew.push(0)
  encoder.beginRenderPass = (...desc) => {
    const pass = begin(...desc)
    const draw = pass.draw
    pass.draw = (vertices, instances = 1, ...rest) => {
      // The framebuffer and the upscale draw no instances argument.
      drew[drew.length - 1] += rest.length > 0 ? instances : 0
      return draw(vertices, instances, ...rest)
    }
    return pass
  }
  return encoder
}
const module = gfxModule()
let drawing = wanted.drawn === true
let steps = 0
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
module.storage.GFX_SPRITES_USED = new Int32Array([wanted.made ? 1 : 0])
if (wanted.sound) {
  module.layout.GFX_AUDIO = { at: 2048, length: 8 }
}
if (wanted.passes) {
  const names = ["GFX_PASS_STATE", "GFX_PASS_TARGETS", "GFX_PASS_SHADERS", "GFX_PASS_SHADER_BYTES"]
  names.push("GFX_PASS_SHADER_ERRORS", "GFX_PASS_COMPUTES", "GFX_PASS_STORAGES", "GFX_PASS_COMPUTE_ERRORS")
  names.push("GFX_PASS_COMMANDS", "GFX_PASS_UNIFORMS", "GFX_PASS_PENDING", "GFX_PASS_BINDS", "GFX_PASS_WRITES")
  names.forEach((name, i) => {
    module.layout[name] = { at: 4096 + i * 512, length: 64 }
    module.storage[name] = new Float64Array(64)
  })
  device.pushErrorScope = () => undefined
  device.popErrorScope = async () => null
  device.createBindGroupLayout = () => ({})
  device.limits = { maxStorageBuffersPerShaderStage: 8 }
  device.createPipelineLayout = () => {
    if (wanted.broken) {
      throw new Error("no pipeline layout")
    }
    return {}
  }
}
if (wanted.mesh) {
  const names = ["GFX_MESH_INSTANCES", "GFX_MESH_FRAME", "GFX_MESH_TABLE", "GFX_MESH_ATTRIBUTES"]
  names.forEach((name, i) => {
    module.layout[name] = { at: 16384 + i * 512, length: 64 }
    module.storage[name] = new Float32Array(64)
  })
}
if (wanted.image) {
  module.layout.GFX_IMAGE_TABLE = { at: 16384, length: 256 }
}
// biome-ignore-end lint/style/useNamingConvention: the module's storage names
const answer = {}
/** What the page gave the module to import, and the texture or the buffers `setup` made through it. */
let imports = null
let texture = null
const buffers = []
const game = {
  start: () => {},
  step: () => {
    steps++
  },
  draw: () => {
    if (wanted.hookless) {
      // The page calls no `setup` for it, so its frame asks for the image: its first answer is kept.
      answer.imageMade ??= imports["nish/page/gfx"].nishPageGfxImageNew(0, 1, 1, 1, 0x16, 0)
    }
    if (drawing) {
      // One run: texture 0, two sprites from the first.
      module.storage.GFX_RUNS.set([1, 0, 0, 2])
    }
  },
  // Only an image scenario reports what the page had fetched by `setup`, and
  // makes an image there as its module would.
  ...(wanted.image
    ? {
        setup: () => {
          answer.atSetup = [...files]
          const make = device.createTexture
          device.createTexture = (desc) => {
            texture = make(desc)
            return texture
          }
          // One RGBA8 pixel.
          answer.imageMade = imports["nish/page/gfx"].nishPageGfxImageNew(0, 1, 1, 1, 0x16, 0)
          device.createTexture = make
        },
      }
    : {}),
  // A mesh scenario does the same with a mesh of 3 floats and 3 indices.
  ...(wanted.mesh
    ? {
        setup: () => {
          answer.atSetup = [...files]
          const make = device.createBuffer
          device.createBuffer = (desc) => {
            const buffer = make(desc)
            buffers.push(buffer)
            return buffer
          }
          answer.meshMade = imports["nish/page/gfx"].nishPageGfxMeshNew(3, 3, 0)
          device.createBuffer = make
        },
      }
    : {}),
  // A hook that records nothing: with the pass storage, a game's own passes.
  ...(wanted.passes && !wanted.hookless ? { scene: () => undefined } : {}),
  ...module,
}
const errors = []
let running = null
try {
  running = await startGfx(canvas, "http://page.test/main.wasm", {
    loader: {
      load: async (_, given) => {
        imports = given
        return game
      },
    },
    gpu: wanted.gpu === false ? { requestAdapter: async () => null } : gpu,
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
} catch (e) {
  answer.threw = { message: String(e?.message ?? e), advice: e.advice ?? null }
}
if (scenario === "early") {
  // Before any frame: what is here now, startGfx asked for itself.
  await settle()
}
answer.started = [...files]
if (running !== null) {
  runFrame()
  // Before any import can settle: a held frame has not been submitted.
  answer.first = [...drew]
  if (scenario === "stopped") {
    running.stop()
  }
  await settle()
  answer.settled = [...drew]
  steps = 0
  // Five seconds on: a frame's steps are its own time's, not the wait's.
  runFrame(5000)
  await settle()
  answer.stepsAfter = steps
  if (wanted.makesLater) {
    module.storage.GFX_SPRITES_USED[0] = 1
    runFrame()
    await settle()
  }
  if (scenario === "late") {
    drawing = true
    runFrame()
    await settle()
  }
  answer.drew = drew
  if (wanted.image) {
    answer.imageHeld = texture?.destroyed === false
    running.stop()
    answer.imageDestroyed = texture?.destroyed === true
  }
  if (wanted.mesh) {
    const gone = () => buffers.map((buffer) => buffer.destroyed === true).join()
    answer.meshHeld = gone()
    running.stop()
    answer.meshDestroyed = gone()
  }
}
answer.files = files
// A pipeline with a 64-byte vertex buffer is a sprite's: no other draw has one.
answer.spritePipelines = device.log.filter(
  ([kind, desc]) => kind === "createRenderPipeline" && desc.vertex.buffers?.[0]?.arrayStride === 64
).length
answer.destroyed = device.destroyed
answer.errors = errors
answer.logged = logged
console.log(JSON.stringify(answer))
