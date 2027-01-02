// runtime/page-gfx-ui.mjs over module storage that the painter never leaves: a
// length, a size or an index past its end, which a fault in the game could write.
// Run by tests/gfx/checks/ui-page.js over the page's file and over mutants of it, it
// prints one JSON line with what reached a device that records. argv[2] is the file.
const [, , pageUrl] = process.argv
const { createGfxUi } = await import(pageUrl)

// UI_GPU's indexes, as std/ui/ui-shader.ts has them.
const READY = 0
const SHOW = 1
const QUAD_COUNT = 5
const CLIP_COUNT = 6
const BATCH_COUNT = 7
const UPLOAD_COUNT = 8
const EDITION = 9
const SHADER = 10
const LARGEST = 2147483647
const BYTES = 4096

/** What the game leaves: two quads in one batch, a 64x32 glyph texture and a 16x16 picture one. */
const tidy = () => {
  // biome-ignore-start lint/style/useNamingConvention: the module's storage names
  const storage = {
    UI_GPU: new Int32Array(16),
    UI_GPU_QUADS: new Float32Array(16384 * 32),
    UI_GPU_CLIPS: new Float32Array(1023 * 12 + 4),
    UI_GPU_BATCHES: new Int32Array(256 * 3),
    UI_GPU_TEXTURES: new Int32Array(16 * 3),
    UI_GPU_UPLOADS: new Int32Array(1024 * 6),
    UI_GPU_BYTES: new Uint8Array(BYTES),
  }
  // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  storage.UI_GPU.set([0, 1, 320, 240, 0, 2, 0, 1, 0, 1, 8])
  storage.UI_GPU_BATCHES.set([0, 2, 1])
  storage.UI_GPU_TEXTURES.set([64, 32, 1, 16, 16, 1])
  return storage
}

const fakeDevice = () => {
  const log = { textures: [], writes: [], buffers: [], draws: [], groups: 0, destroyed: 0 }
  const made = (more) => ({ ...more, destroy: () => log.destroyed++ })
  const device = {
    limits: { maxTextureDimension2D: 8192 },
    createShaderModule: () => ({}),
    createRenderPipeline: () => ({ getBindGroupLayout: () => ({}) }),
    createBuffer: () => made({}),
    createTexture: ({ size: [width, height] }) => {
      log.textures.push(`${width}x${height}`)
      return made({ width, height, createView: () => ({}) })
    },
    createBindGroup: () => {
      log.groups++
      return {}
    },
    queue: {
      writeTexture: ({ origin }, _bytes, { offset }, size) =>
        log.writes.push([...origin, ...size, offset].join(" ")),
      writeBuffer: (_buffer, _at, _data, _from, floats) => log.buffers.push(floats),
    },
  }
  const encoder = {
    beginRenderPass: () => ({
      setPipeline: () => undefined,
      setVertexBuffer: () => undefined,
      setBindGroup: () => undefined,
      draw: (_corners, many, _first, from) => log.draws.push(`${from}+${many}`),
      end: () => undefined,
    }),
  }
  return { log, device, encoder }
}

/** Counts the rows read from the table `name`: one past its end draws nothing, and is seen only here. */
const counted = (storage, name) => {
  const table = storage[name]
  let rows = 0
  table.subarray = (...args) => {
    rows++
    return Int32Array.prototype.subarray.apply(table, args)
  }
  return () => rows
}

/** How many rows of `name` are read where UI_GPU says at `at` that there are `count`. */
const rowsOf = (name, at, count) => {
  let rows = () => 0
  run((s) => (s.UI_GPU[at] = count), { before: (s) => (rows = counted(s, name)) })
  return rows()
}

/** Starts the page's half, lets `change` spoil the storage, and draws `times` frames. */
const run = (change, { times = 1, format = "bgra8unorm", before = () => undefined } = {}) => {
  const { log, device, encoder } = fakeDevice()
  const storage = tidy()
  before(storage)
  const ui = createGfxUi({ device, format, storage })
  const ready = storage.UI_GPU[READY]
  const drawn = []
  for (let i = 0; i < times; i++) {
    change(storage, i)
    drawn.push(ui.draw(encoder, {}, storage))
  }
  return { ...log, ready, drawn, storage, log, ui }
}

/** What `pick` finds after each of `values` is put in the index `at` of UI_GPU. */
const each = (at, values, pick) => values.map((value) => pick(run((s) => (s.UI_GPU[at] = value))))

const upload = (part) =>
  run((s) => {
    s.UI_GPU[UPLOAD_COUNT] = 1
    s.UI_GPU_UPLOADS.set(part)
  }).writes.length
const batch = (part) => run((s) => s.UI_GPU_BATCHES.set(part)).draws.length
const size = (width, height, generation = 2) =>
  run((s) => s.UI_GPU_TEXTURES.set([width, height, generation], 3)).textures[3] ?? "none"
const start = (used) => run(() => undefined, { before: (s) => (s.UI_GPU[SHADER] = used) }).ready

const ended = run(() => undefined)
ended.ui.destroy()

console.log(
  JSON.stringify({
    formats: ["bgra8unorm", "rgba8unorm", "bgra8unorm-srgb", "rgba16float"].map(
      (format) => run(() => undefined, { format }).ready
    ),
    shader: [8, BYTES, 0, -1, BYTES + 1, LARGEST].map(start),
    // A texture, then x, y, width, height and the byte it starts at: each that fits, then past each side.
    fits: [
      [0, 0, 0, 64, 32, 0],
      [0, 63, 31, 1, 1, BYTES - 1],
      [1, 0, 0, 16, 16, 0],
      [1, 8, 8, 8, 8, BYTES - 256],
    ].map(upload),
    slot: [-1, 2, 15, 16, LARGEST].map((slot) => upload([slot, 0, 0, 1, 1, 0])),
    negative: [
      [1, -1, 0, 1, 1, 0],
      [1, 0, -1, 1, 1, 0],
      [1, 0, 0, 0, 1, 0],
      [1, 0, 0, 1, 0, 0],
      [1, 0, 0, -1, 1, 0],
      [1, 0, 0, 1, -1, 0],
      [1, 0, 0, 1, 1, -1],
    ].map(upload),
    wide: [
      [1, 1, 0, 16, 1, 0],
      [1, LARGEST, 0, LARGEST, 1, 0],
    ].map(upload),
    high: [
      [1, 0, 1, 1, 16, 0],
      [1, 0, LARGEST, 1, LARGEST, 0],
    ].map(upload),
    bytes: [
      [1, 0, 0, 1, 1, BYTES - 3],
      [0, 0, 0, 64, 32, BYTES - 2047],
      [1, 0, 0, 1, 1, LARGEST],
    ].map(upload),
    uploads: [-1, 1024, 1025, LARGEST].map((count) => rowsOf("UI_GPU_UPLOADS", UPLOAD_COUNT, count)),
    sizes: [size(8192, 1), size(0, 4), size(4, 0), size(-4, 4), size(8193, 1), size(1, LARGEST), size(4, 4, 1)],
    quads: each(QUAD_COUNT, [2, 16384, -1, 16385, LARGEST], ({ buffers }) => buffers[0]),
    clips: each(CLIP_COUNT, [0, 3, 1023, -1, 1024, LARGEST], ({ buffers }) => buffers[1]),
    // The first quad, how many, and the picture texture.
    batch: [
      [0, 2, 1],
      [1, 1, 1],
      [-1, 1, 1],
      [0, 0, 1],
      [0, -1, 1],
      [1, 2, 1],
      [LARGEST, LARGEST, 1],
      [0, 2, 0],
      [0, 2, -1],
      [0, 2, 2],
      [0, 2, 16],
    ].map(batch),
    batches: [-1, 256, 257, LARGEST].map((count) => rowsOf("UI_GPU_BATCHES", BATCH_COUNT, count)),
    // One frame is drawn once, and its parts are written once.
    once: (({ drawn, writes }) => [drawn, writes.length])(
      run(
        (s, i) => {
          if (i === 0) {
            s.UI_GPU[UPLOAD_COUNT] = 1
            s.UI_GPU_UPLOADS.set([1, 0, 0, 1, 1, 0])
          }
        },
        { times: 2 }
      )
    ),
    // A large picture's parts are written while the CPU painter still draws.
    waiting: (({ drawn, writes }) => [drawn, writes.length])(
      run((s) => {
        s.UI_GPU[SHOW] = 0
        s.UI_GPU[UPLOAD_COUNT] = 1
        s.UI_GPU_UPLOADS.set([1, 0, 0, 1, 1, 0])
      })
    ),
    // The same edition again writes no buffer, and a new one writes both.
    edition: [1, 2].map(
      (second) =>
        run(
          (s, i) => {
            s.UI_GPU[SHOW] = 1
            s.UI_GPU[EDITION] = i === 0 ? 1 : second
          },
          { times: 2 }
        ).buffers.length
    ),
    // Two buffers, the two textures it starts with, and the two that replaced them.
    destroyed: ended.log.destroyed,
  })
)
