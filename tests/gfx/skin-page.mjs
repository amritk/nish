// What a page does with the joint block of nish/gfx/skin (WP114 S3), over fake
// devices and for the page-gfx.mjs at argv[2]: the layout createGfxPasses
// makes, what createGfxRenderer writes of the block in a frame, and what
// createGfxLoop keeps of a frame that is not sent. Prints one JSON line, each check's answer by name, which checks/skin.js reads for the
// page file and for each mutant of it.
//
//   node tests/gfx/skin-page.mjs <page-gfx.mjs's URL>
import { draw, pass, storageOf } from "./checks/passes.js"
import { fakePage, gfxModule } from "./fake-page.mjs"

const BINDING = 15
const BLOCK_BYTES = 49152
const JOINT_BYTES = 48
const SKELETONS = 33
const REACH = 35
const JOINTS_AT = 4096
const MESH_STORAGE = ["GFX_MESH_INSTANCES", "GFX_MESH_FRAME", "GFX_MESH_ATTRIBUTES"]

const { createGfxLoop, createGfxPasses, createGfxRenderer } = await import(process.argv[2])
const got = {}

/** The layout entries of binding 15 and the joint buffers the passes of a game make, and the skeletons, joints and reach its `setup` finds. */
const declared = async ({ skinned, meshes }) => {
  const module = gfxModule()
  const ints = (n) => new Int32Array(n)
  // biome-ignore-start lint/style/useNamingConvention: the module's storage names
  Object.assign(module.storage, {
    GFX_PASS_STATE: new Float64Array(64),
    GFX_PASS_TARGETS: new Float64Array(64),
    GFX_PASS_SHADERS: ints(32 * 19),
    GFX_PASS_SHADER_BYTES: ints(64),
    GFX_PASS_SHADER_ERRORS: ints(32 * 256),
    GFX_PASS_COMPUTES: ints(64),
    GFX_PASS_COMPUTE_ERRORS: ints(8 * 256),
    GFX_PASS_STORAGES: ints(8),
    GFX_PASS_COMMANDS: ints(64),
    GFX_PASS_UNIFORMS: new Float32Array(64),
    GFX_PASS_PENDING: new Float32Array(64),
    GFX_PASS_BINDS: ints(64),
    GFX_PASS_WRITES: ints(64),
  })
  // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  const layout = { ...module.layout }
  for (const name of [...(meshes ? MESH_STORAGE : []), ...(skinned ? ["GFX_SKIN_JOINTS"] : [])]) {
    layout[name] = { at: 16384, length: 64 }
  }
  const state = module.storage.GFX_PASS_STATE.fill(7, SKELETONS, REACH + 1)
  const { device } = fakePage()
  let found = []
  const entries = []
  const buffers = []
  const createBuffer = device.createBuffer
  Object.assign(device, {
    limits: { maxStorageBuffersPerShaderStage: 8 },
    pushErrorScope: () => undefined,
    popErrorScope: async () => null,
    createBindGroupLayout: (d) => {
      entries.push(...d.entries.filter((e) => e.binding === BINDING))
      return {}
    },
    createPipelineLayout: () => ({}),
    createBuffer: (d) => {
      buffers.push(d.size)
      return createBuffer(d)
    },
  })
  const passes = await createGfxPasses({
    device,
    game: {
      ...module,
      layout,
      setup: () => {
        found = [...state.subarray(SKELETONS, REACH + 1)]
      },
    },
    width: 8,
    height: 8,
    canvasFormat: "rgba8unorm",
  })
  return { entries, blocks: buffers.filter((size) => size === BLOCK_BYTES).length, passes, found }
}

const none = () => undefined

/** The writes of the block by frames that posed up to each of `reaches`, and the binding's resource. */
const written = ({ skinned, reaches }) => {
  const view = {}
  const texture = { width: 128, height: 72, createView: () => view, destroy: none }
  const pipeline = { getBindGroupLayout: () => view }
  const encoder = {
    beginRenderPass: () => ({
      setPipeline: none,
      setBindGroup: none,
      setViewport: none,
      setScissorRect: none,
      draw: none,
      end: none,
    }),
    finish: () => view,
  }
  const joints = { destroy: none }
  const memory = { buffer: new ArrayBuffer(65536) }
  const writes = []
  const bound = []
  const device = {
    createBuffer: () => ({ destroy: none }),
    createTexture: () => texture,
    createSampler: () => view,
    createShaderModule: () => view,
    createRenderPipeline: () => pipeline,
    createBindGroup: (d) => {
      bound.push(...d.entries.filter((e) => e.binding === BINDING))
      return {}
    },
    createCommandEncoder: () => encoder,
    queue: {
      writeBuffer: (buffer, to, from, at, bytes) => {
        if (buffer === joints || at === JOINTS_AT) {
          writes.push([buffer === joints, to, from === memory.buffer, at, bytes].join())
        }
      },
      writeTexture: none,
      submit: none,
    },
  }
  const passes = {
    generation: 0,
    placeholder: texture,
    depthPlaceholder: texture,
    imagePlaceholder: texture,
    scene: texture,
    sceneFormat: "rgba8unorm",
    targets: [texture, texture],
    depths: [null, null],
    multisampled: [null, null],
    shaders: [new Map([[0, pipeline]])],
    storages: [],
    meshes: null,
    images: { made: () => true, view: () => view, levels: () => undefined },
    window: { samples: 1, depth: 0, srgb: false },
    upscale: pipeline,
    joints: skinned ? joints : null,
  }
  const renderer = createGfxRenderer({
    device,
    context: { getCurrentTexture: () => texture },
    format: "rgba8unorm",
    memory,
    // biome-ignore lint/style/useNamingConvention: the module's storage names
    layout: { GFX_PASS_UNIFORMS: { at: 0 }, GFX_SKIN_JOINTS: { at: JOINTS_AT } },
    framesInFlight: 1,
    passes,
  })
  const frame = {
    ...storageOf([pass(8), [...draw(0, 0), 1]], { draws: 1 }),
    // biome-ignore-start lint/style/useNamingConvention: the module's storage names
    GFX_FRAME: new Int32Array(64),
    GFX_RUNS: new Int32Array(8),
    GFX_INSTANCES: new Int32Array(64),
    // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  }
  const left = reaches.map((reach) => {
    frame.GFX_PASS_STATE[REACH] = reach
    renderer.render(frame, 0)
    return frame.GFX_PASS_STATE[REACH]
  })
  return { writes, left, bound: bound.filter((e) => e.resource.buffer === joints).length }
}

/** The reach a frame's scene hook finds after `reach` was left by a frame that was not sent. */
const kept = (reach) => {
  let run = none
  let found = -1
  const storage = {
    ...storageOf([], {}),
    // biome-ignore-start lint/style/useNamingConvention: the module's storage names
    GFX_APP: [60, 8, 2, 0, 0, 1, 0, 64, 40, 0, 0, 0, 0, 0, 1],
    GFX_FRAME: new Int32Array(64),
    GFX_RUNS: new Int32Array(8),
    GFX_PASS_BINDS: new Int32Array(64),
    GFX_PASS_PENDING: new Float32Array(64),
    // biome-ignore-end lint/style/useNamingConvention: the module's storage names
  }
  storage.GFX_PASS_STATE[REACH] = reach
  createGfxLoop({
    game: {
      draw: none,
      scene: () => {
        found = storage.GFX_PASS_STATE[REACH]
      },
      views: () => ({ storage }),
    },
    requestFrame: (f) => {
      run = f
      return 1
    },
    cancelFrame: none,
    now: () => 0,
    hooks: true,
  })
  run(1000)
  return found
}

const blockOf = (joints) => `true,0,true,${JOINTS_AT},${joints * JOINT_BYTES}`

try {
  const plain = await declared({ skinned: false, meshes: false })
  const meshed = await declared({ skinned: false, meshes: true })
  const skinned = await declared({ skinned: true, meshes: true })
  got["a game without nish/gfx/skin has no binding 15 and no joint buffer"] =
    plain.entries.length === 0 && plain.blocks === 0 && plain.passes.joints === null
  got["a game that draws meshes and has no skeleton has no binding 15 and no joint buffer"] =
    meshed.passes.meshes !== null &&
    meshed.entries.length === 0 &&
    meshed.blocks === 0 &&
    meshed.passes.joints === null
  got["a game with nish/gfx/skin has binding 15, a uniform block of 49,152 bytes, and one buffer for it"] =
    skinned.entries.length === 1 &&
    skinned.entries[0].buffer.type === "uniform" &&
    skinned.entries[0].buffer.minBindingSize === BLOCK_BYTES &&
    skinned.blocks === 1

  got["a page's reset before setup leaves no skeleton, no joint and no reach"] = skinned.found.join() === "0,0,0"
  got["a new frame keeps the reach of a frame that was not sent"] = kept(5) === 5

  const posed = written({ skinned: true, reaches: [5, 0, 1024] })
  got["a frame writes the joints it posed once, and a frame that posed none writes none"] =
    posed.writes.join(" ") === [blockOf(5), blockOf(1024)].join(" ")
  got["a frame's reach is 0 after it is sent"] = posed.left.every((reach) => reach === 0)
  got["a draw binds the joint buffer"] = posed.bound > 0
  const wrong = (reach) => {
    const { writes, left } = written({ skinned: true, reaches: [reach] })
    return writes.length === 0 && left[0] === 0
  }
  got["a reach past 1,024 writes nothing"] = wrong(1025)
  got["a reach that is no whole number writes nothing"] = wrong(1.5) && wrong(Number.NaN)
  got["a reach below 0 writes nothing"] = wrong(-1)
  const bare = written({ skinned: false, reaches: [5] })
  got["with no joint buffer, a frame writes none and binds none"] = bare.writes.length === 0 && bare.bound === 0
} catch (e) {
  got.threw = String(e?.stack ?? e)
}
console.log(JSON.stringify(got))
