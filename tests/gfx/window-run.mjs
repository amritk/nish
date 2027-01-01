// What the page hands WebGPU for a frame drawn into the window, run by
// tests/gfx/checks/shadow.js in a process of its own: startGfx, from the
// page-gfx.mjs at argv[2], over the wasm built in argv[3] and a device that
// records and draws nothing. argv[4] is a JSON object of options:
//
//   app       GFX_APP slots and the value each is given once the app is
//             declared, for a setting the program does not make
//   start     the export that declares the app, `start` when not given
//   frames    how many frames to run, 4 when not given
//   skips     the frames, from 0, whose passes the program does not record, so
//             they are drawn through the scene
//   frameMs   how long the page is told each frame took
//
// It prints one JSON line: `configured`, each configuration of the canvas;
// `pipelines`, each pipeline's sample count and formats; `frames`, each with
// its passes as text, the sizes of the buffers it wrote, the textures it made
// (`+`) and destroyed (`-`), the colour each clearing pass clears to, the byte
// offset of each draw's uniforms, and App.scale as its hook read it and after
// it; `reused`, how many of each object `handed` names the frames handed over
// between them; and `unknown`, what the program's
// export of that name answers at the end.
// The canvas is halved in width before the fourth.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fakePage, settle } from "./fake-page.mjs"

const [file, dir, json] = process.argv.slice(2)
const wanted = JSON.parse(json)
const { device, gpu, canvas, runFrame } = fakePage()

/** The size the canvas is laid out at: tests/gfx/shadow-scene.ts's world. */
const size = { width: 128, height: 72 }
canvas.getBoundingClientRect = () => ({ left: 0, top: 0, ...size })

let textures = []
const label = ({ format, sampleCount, size: [w, h] }) => `${format} x${sampleCount ?? 1} ${w}x${h}`

// Every view says what it is of, so a pass can be told by what it draws into.
const texture = (of, desc) => {
  const width = desc.size[0] ?? desc.size.width
  const height = desc.size[1] ?? desc.size.height
  return {
    width,
    height,
    createView: (view) =>
      `${of} ${view?.format ?? desc.format} x${desc.sampleCount ?? 1} ${width}x${height}`,
    destroy: () => textures.push(`-${label(desc)}`),
  }
}
const configured = []
const context = canvas.getContext()
context.configure = ({ format, viewFormats }) => configured.push({ format, viewFormats: viewFormats ?? [] })
context.getCurrentTexture = () =>
  texture("canvas", { format: configured.at(-1).format, size: [canvas.width, canvas.height] })

device.createTexture = (desc) => {
  textures.push(`+${label(desc)}`)
  return texture("texture", desc)
}

const pipelines = []
const pipeline = (desc) => {
  const formats = (desc.fragment?.targets ?? []).map((t) => t.format)
  pipelines.push([`x${desc.multisample?.count ?? 1}`, ...formats, desc.depthStencil?.format ?? "none"].join(" "))
  return { getBindGroupLayout: () => ({}) }
}
device.createRenderPipeline = pipeline
device.createRenderPipelineAsync = async (desc) => pipeline(desc)
device.createComputePipeline = () => ({ getBindGroupLayout: () => ({}) })
device.createPipelineLayout = () => ({})
device.createBindGroupLayout = () => ({})
device.pushErrorScope = () => undefined
device.popErrorScope = async () => null
device.limits = { maxStorageBuffersPerShaderStage: 8 }
const shaderModule = { getCompilationInfo: async () => ({ messages: [] }) }
device.createShaderModule = () => shaderModule

let passes = []
let writes = []
let clears = []
let slots = []
// What every pass and submit of the run was handed, by identity: the page
// makes each once, however many frames it draws.
const handed = {
  descriptors: new Set(),
  colorLists: new Set(),
  noColorLists: new Set(),
  colors: new Set(),
  clearColors: new Set(),
  depths: new Set(),
  offsets: new Set(),
  submits: new Set(),
}
const submit = device.queue.submit
device.queue.submit = (buffers) => {
  handed.submits.add(buffers)
  submit(buffers)
}
const writeBuffer = device.queue.writeBuffer
device.queue.writeBuffer = (buffer, offset, data, from, count) => {
  writes.push(buffer.args?.[0]?.size ?? 0)
  writeBuffer(buffer, offset, data, from, count)
}
device.createCommandEncoder = () => ({
  beginRenderPass: (desc) => {
    const color = desc.colorAttachments[0]
    const depth = desc.depthStencilAttachment
    const at = passes.length
    handed.descriptors.add(desc)
    if (color) {
      handed.colorLists.add(desc.colorAttachments)
      handed.colors.add(color)
      handed.clearColors.add(color.clearValue)
    } else {
      handed.noColorLists.add(desc.colorAttachments)
    }
    if (depth) {
      handed.depths.add(depth)
    }
    if (color?.loadOp === "clear") {
      const { r, g, b, a } = color.clearValue
      clears.push([r, g, b, a])
    }
    const parts = []
    if (color) {
      parts.push(`${color.view} ${color.loadOp} ${color.storeOp}`)
    }
    if (color?.resolveTarget) {
      parts.push(`to ${color.resolveTarget}`)
    }
    if (depth) {
      parts.push(`depth ${depth.view} ${depth.depthLoadOp} ${depth.depthStoreOp}`)
    }
    let draws = 0
    passes.push("")
    const into = passes
    const nothing = () => {}
    const drew = () => {
      draws++
    }
    return {
      setPipeline: nothing,
      setVertexBuffer: nothing,
      setIndexBuffer: nothing,
      setBindGroup: (_index, _group, offsets, first, count) => {
        if (offsets !== undefined) {
          handed.offsets.add(offsets)
          slots.push(count === 1 ? offsets[first] : null)
        }
      },
      setViewport: nothing,
      setScissorRect: nothing,
      draw: drew,
      drawIndexed: drew,
      end: () => {
        into[at] = [...parts, `${draws} drawn`].join(", ")
      },
    }
  },
  copyBufferToBuffer: () => {},
  finish: () => ({}),
})

const { loadSync } = await import(pathToFileURL(path.join(dir, "main.mjs")).href)
const { startGfx } = await import(pathToFileURL(file).href)
let game
/** The program's exports, over the page's own imports: meshes cross through them. */
const app = {}
const load = async (_module, imports) => {
  game = loadSync(fs.readFileSync(path.join(dir, "main.wasm")), imports)
  const start = game[wanted.start ?? "start"]
  const { post } = app
  Object.assign(app, game, { post })
  app.start = () => {
    const answered = start()
    for (const [slot, value] of Object.entries(wanted.app ?? {})) {
      game.views().storage.GFX_APP[slot] = value
    }
    return answered
  }
  return app
}

/** The slot of App.scale. */
const APP_SCALE = 13
const scaleNow = () => game.views().storage.GFX_APP[APP_SCALE]
/** The slots of the window's sides, which a program reads as its target's. */
const WINDOW_SIDES = [28, 29]
const sidesNow = () => WINDOW_SIDES.map((slot) => game.views().storage.GFX_PASS_STATE[slot])
let frame = 0
let hooked = null
let sides = null
app.post = (alpha) => {
  hooked = scaleNow()
  sides = sidesNow()
  if (!wanted.skips?.includes(frame)) {
    game.post?.(alpha)
  }
}

// The page's own observer, so the script can say the canvas was resized.
let observed = () => {}
globalThis.ResizeObserver = class {
  constructor(callback) {
    observed = () => callback([])
  }
  observe() {}
  disconnect() {}
}

const errors = []
const frames = []
let threw = null
try {
  await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load },
    gpu,
    ...(wanted.frameMs !== undefined && { frameMs: wanted.frameMs }),
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
  await settle()
  // What starting the page handed over is not a frame's.
  for (const seen of Object.values(handed)) {
    seen.clear()
  }
  for (; frame < (wanted.frames ?? 4); frame++) {
    passes = []
    writes = []
    clears = []
    slots = []
    textures = []
    if (frame === 3) {
      size.width = 64
      observed()
    }
    runFrame()
    await settle()
    frames.push({ passes, writes, clears, slots, textures, scale: [hooked, scaleNow()], sides })
  }
} catch (e) {
  threw = String(e?.stack ?? e)
}
const reused = Object.fromEntries(Object.entries(handed).map(([name, made]) => [name, made.size]))
console.log(JSON.stringify({ reused, configured, pipelines, frames, errors, threw, counts: game?.counts?.(), unknown: game?.unknown?.() }))
