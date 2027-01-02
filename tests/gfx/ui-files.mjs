// startGfx over a stand-in game that links nish/ui/app, to see that the page asks
// for its UI file before the first frame, and only for a game whose frames that
// file draws. Run by tests/gfx/checks/page-files.js as start-files.mjs is, over
// the same copies of the page; it prints one JSON line. argv[2] is the page
// module and argv[3] the scenario. With `sides` the game leaves a UI's frame each
// time it draws, and presents pixels of those sides after it, none at [0, 0].
import { fakePage, gfxModule, settle } from "./fake-page.mjs"

/** Where page-gfx-ui.mjs reads whether there is a frame, and the length of the shader it makes at the start. */
const UI_SHOW = 1
const UI_SHADER = 10
/** Where page-gfx.mjs reads the sides of the pixels presented. */
const FRAME_SIDES = 4

/** Where page-gfx.mjs reads the part of the canvas's size a game is drawn at. */
const APP_DIVISOR = 14

const SCENARIOS = {
  ui: {},
  none: { plain: true },
  hooks: { passes: true },
  divided: { divisor: 2 },
  alone: { sides: [0, 0] },
  over: { sides: [8, 4] },
  late: { sides: [0, 0], late: true },
}

const [, , pageUrl, scenario] = process.argv
const wanted = SCENARIOS[scenario]
const files = []
globalThis.pageFiles = files
const { startGfx } = await import(pageUrl)

const { device, gpu, canvas, runFrame } = fakePage()
const module = gfxModule()
canvas.ownerDocument = { addEventListener: () => {}, removeEventListener: () => {}, activeElement: null }
canvas.getRootNode = () => canvas.ownerDocument
// biome-ignore-start lint/style/useNamingConvention: the module's storage names
if (wanted.plain !== true) {
  // No shader is written here, so the UI file makes nothing on the stand-in device.
  module.storage.UI_GPU = new Int32Array(16)
  module.storage.UI_GPU_BYTES = new Uint8Array(64)
  module.layout.UI_GPU = { at: 2048, length: 16 }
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
  device.createPipelineLayout = () => ({})
}
if (wanted.divisor !== undefined) {
  const app = new Array(APP_DIVISOR + 1).fill(0)
  module.storage.GFX_APP.forEach((value, i) => {
    app[i] = value
  })
  app[APP_DIVISOR] = wanted.divisor
  module.storage.GFX_APP = app
}
// biome-ignore-end lint/style/useNamingConvention: the module's storage names
// Each render pass of the page: how it starts, and how many draws it has.
const passes = []
if (wanted.sides !== undefined) {
  const { storage, layout } = module
  const lengths = { QUADS: 64, CLIPS: 16, BATCHES: 3, TEXTURES: 6, UPLOADS: 6 }
  for (const [name, length] of Object.entries(lengths)) {
    storage[`UI_GPU_${name}`] = new Int32Array(length)
  }
  storage.UI_GPU[UI_SHADER] = wanted.late === true ? 0 : 1
  layout.GFX_FRAMEBUFFER = { at: 8192, length: 2048 }
  device.limits = { maxTextureDimension2D: 8192 }
  const { createCommandEncoder } = device
  device.createCommandEncoder = () => {
    const encoder = createCommandEncoder()
    return {
      ...encoder,
      beginRenderPass: (d) => {
        const pass = encoder.beginRenderPass(d)
        const { loadOp } = d.colorAttachments[0]
        const end = () => passes.push([loadOp, pass.calls.filter(([call]) => call === "draw").length])
        return { ...pass, end }
      },
    }
  }
}
const game = {
  start: () => {},
  step: () => {},
  draw: () => {
    if (wanted.sides !== undefined) {
      module.storage.UI_GPU[UI_SHADER] = 1
      module.storage.UI_GPU[UI_SHOW] = 1
      module.storage.GFX_FRAME.set(wanted.sides, FRAME_SIDES)
    }
  },
  ...(wanted.passes ? { scene: () => undefined } : {}),
  ...module,
}
const errors = []
const answer = {}
try {
  await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => game },
    gpu,
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
  answer.started = [...files]
  runFrame()
  await settle()
} catch (e) {
  answer.threw = { message: String(e?.message ?? e), advice: e.advice ?? null }
}
answer.files = files
answer.passes = passes
answer.destroyed = device.destroyed
answer.errors = errors
console.log(JSON.stringify(answer))
