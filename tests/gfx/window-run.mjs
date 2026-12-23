// What the page hands WebGPU for a frame drawn into the window, run by
// tests/gfx/checks/shadow.js in a process of its own: startGfx, from the
// page-gfx.mjs at argv[2], over the wasm built in argv[3] and a device that
// records and draws nothing. argv[4] is a JSON object of options:
//
//   srgbAt    a GFX_APP slot set to 1 once the app is declared, so a program
//             that asks for no sRGB view of its window is given one
//
// It prints one JSON line: `configured`, each configuration of the canvas;
// `pipelines`, each pipeline's sample count and formats; and `frames`, four of
// them, each with its passes as text, the sizes of the buffers it wrote, and
// the textures it made (`+`) and destroyed (`-`).
// The canvas is halved in width before the fourth.
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
import { fakePage } from "./fake-page.mjs"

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
      setBindGroup: nothing,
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
const game = loadSync(fs.readFileSync(path.join(dir, "main.wasm")))
const start = game.start
const app = { ...game }
app.start = () => {
  const answered = start()
  if (wanted.srgbAt !== undefined) {
    game.views().storage.GFX_APP[wanted.srgbAt] = 1
  }
  return answered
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

const settle = async () => {
  for (let i = 0; i < 20; i++) {
    await new Promise(setImmediate)
  }
}
const errors = []
const frames = []
let threw = null
try {
  await startGfx(canvas, "http://page.test/main.wasm", {
    loader: { load: async () => app },
    gpu,
    onError: (e) => errors.push(String(e?.message ?? e)),
  })
  await settle()
  for (let i = 0; i < 4; i++) {
    passes = []
    writes = []
    textures = []
    if (i === 3) {
      size.width = 64
      observed()
    }
    runFrame()
    await settle()
    frames.push({ passes, writes, textures })
  }
} catch (e) {
  threw = String(e?.stack ?? e)
}
console.log(JSON.stringify({ configured, pipelines, frames, errors, threw, counts: game.counts() }))
