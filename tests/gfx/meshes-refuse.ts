// nish/gfx/mesh's refusals (WP111 S3), without a device: what
// tests/gfx/checks/meshes.js reads. It records with nish/gfx/mesh and
// nish/gfx/pass and stands in for the runner, so it runs wherever a native
// program does. Every line is one rule: what the call the rule allows
// answered, then what each call it refuses did. A draw's answer is two
// digits, whether gfxDrawMesh answered true and whether the frame was still
// ready after it. The program prints and compares nothing.
import {
  GFX_CULL_FRONT,
  GFX_MESH_ATTRIBUTES,
  GFX_MESH_INSTANCES,
  GFX_MESH_TABLE,
  GFX_VERTEX_F32,
  GFX_VERTEX_F32X2,
  GFX_VERTEX_F32X4,
  GfxShaderDesc,
  gfxDrawMesh,
  gfxFrameUniform,
  gfxMesh,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_FORMAT_RGBA8,
  GFX_LOAD_CLEAR,
  GFX_PASS_BYTES_AT,
  GFX_PASS_STATE,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxPassBeginFrame,
  gfxPassesReady,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxShader,
} from "nish/gfx/pass"

const WGSL: string = "// nish/gfx/mesh reads no WGSL: any text declares"
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it.
const INSTANCE_FLOATS: i32 = 65536
const ATTRIBUTES: i32 = 16
const MESHES: i32 = 256
const MESH_INTS: i32 = 6

/** A shader of one attribute, stepped once a vertex or once an instance. */
const one = (instanced: boolean, stride: i32, format: i32, offset: i32, location: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertexStride = stride
  if (instanced) {
    s.instanceStride = stride
    s.instanceAttribute(format, offset, location)
  } else {
    s.attribute(format, offset, location)
  }
  return gfxShaderFrom(s)
}

/** 1 when a shader id is one, 0 when it is -1. */
const ok = (id: i32): i32 => (id >= 0 ? toI32(1) : toI32(0))

/** 1 for true. */
const flag = (b: boolean): i32 => (b ? toI32(1) : toI32(0))

/** A shader of two attributes at `a` and `b`, one a vertex, one an instance. */
const two = (a: i32, b: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertexStride = 8
  s.instanceStride = 16
  s.attribute(GFX_VERTEX_F32X2, 0, a)
  s.instanceAttribute(GFX_VERTEX_F32X4, 0, b)
  return gfxShaderFrom(s)
}

/** A shader of `count` attributes, the ones past the 16th at location 0. */
const many = (count: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertexStride = 128
  for (let i = 0; i < count; i++) {
    const at = i < ATTRIBUTES ? i : toI32(0)
    s.attribute(GFX_VERTEX_F32, 0, at)
  }
  return gfxShaderFrom(s)
}

/** A shader whose cull mode is `cull`. */
const culled = (cull: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.cull = cull
  return gfxShaderFrom(s)
}

/** A shader of strides `vertex` and `instance` and no attribute. */
const strided = (vertex: i32, instance: i32): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertexStride = vertex
  s.instanceStride = instance
  return gfxShaderFrom(s)
}

/** A shader whose vertex entry point is `name`. */
const entered = (name: string): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertex = name
  return gfxShaderFrom(s)
}

/** The shader bytes a refused declaration of a new entry name leaves behind. */
const leaked = (fragment: string, format: i32): f64 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertex = "stored first"
  s.fragment = fragment
  s.format = format
  const before = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  const answer: f64 = gfxShaderFrom(s) < 0 ? 0.0 : 1000.0
  return answer + GFX_PASS_STATE[GFX_PASS_BYTES_AT] - before
}

/** The first int of the attribute row after a shader's whose description holds 17 attributes and counts 16. */
const spilled = (): i32 => {
  const s = new GfxShaderDesc(WGSL)
  s.vertexStride = 128
  for (let i = 0; i < ATTRIBUTES; i++) {
    s.attribute(GFX_VERTEX_F32, 0, i)
  }
  for (let i = 0; i < 4; i++) {
    s.attributes.push(GFX_VERTEX_F32)
  }
  const next = (gfxShaderFrom(s) + 1) * ATTRIBUTES * 4
  return next > 0 && next < GFX_MESH_ATTRIBUTES.length ? GFX_MESH_ATTRIBUTES[next] : toI32(-1)
}

/** Declares and refuses shaders. */
const shaders = (): void => {
  console.log(`stride ${ok(one(false, 8, GFX_VERTEX_F32X2, 0, 0))} ${ok(one(false, 8, GFX_VERTEX_F32X2, 4, 0))}`)
  console.log(`instance stride ${ok(one(true, 16, GFX_VERTEX_F32X4, 0, 0))} ${ok(one(true, 16, GFX_VERTEX_F32X4, 4, 0))}`)
  console.log(`location ${ok(two(0, 1))} ${ok(two(1, 1))} ${ok(two(0, 16))} ${ok(two(-1, 1))}`)
  console.log(`format ${ok(one(false, 64, 0x1c, 0, 0))} ${ok(one(false, 64, 0x1f, 0, 0))} ${ok(one(false, 64, 0x1b, 0, 0))} ${ok(one(false, 64, 0x20, 0, 0))}`)
  console.log(`offset ${ok(one(false, 64, GFX_VERTEX_F32, 60, 0))} ${ok(one(false, 64, GFX_VERTEX_F32, 2, 0))} ${ok(one(false, 64, GFX_VERTEX_F32, -4, 0))}`)
  console.log(`count ${ok(many(ATTRIBUTES))} ${ok(many(ATTRIBUTES + 1))}`)
  console.log(`row ${spilled()}`)
  console.log(`cull ${ok(culled(GFX_CULL_FRONT))} ${ok(culled(3))} ${ok(culled(-1))}`)
  console.log(`strides ${ok(strided(2048, 2048))} ${ok(strided(2052, 0))} ${ok(strided(4, 2052))} ${ok(strided(6, 0))} ${ok(strided(-4, 0))} ${ok(strided(0, 4))}`)
  console.log(`entry ${ok(entered("v"))} ${ok(entered(""))}`)
  console.log(`bytes left ${leaked("fs", 0)} ${leaked("", 0)} ${leaked("fs", 99)}`)
}

/** Declares and refuses meshes: the pool is full when it returns. */
const meshes = (): void => {
  const corners: Float32Array = [0.0, 0.0, 1.0, 0.0, 0.0, 1.0]
  // An index is under the mesh's own floats; gfxDrawMesh holds it to the
  // shader's stride, which gfxMesh is not told.
  console.log(`index ${gfxMesh(corners, [0, 1, 2])} ${gfxMesh(corners, [0, 1, 6])} ${gfxMesh(corners, [0, -1, 2])}`)
  const none: Float32Array = []
  console.log(`empty ${gfxMesh(none, [0])} ${gfxMesh(corners, [])}`)
  // The pool holds 49,152 floats and 32,768 indices, and mesh 0 took 6 and 4
  // of them, one index padding: each `over` is one past what is left.
  const over = new Float32Array(49147)
  const rest = new Float32Array(49146)
  const overIndices = new Int32Array(32765)
  const restIndices = new Int32Array(32764)
  console.log(`pool floats ${gfxMesh(over, [0])}`)
  console.log(`pool indices ${gfxMesh(corners, overIndices)}`)
  console.log(`pool ${gfxMesh(rest, restIndices)} ${gfxMesh(corners, [0])}`)
}

/** Opens a new frame with a pass into the scene. */
const frame = (): void => {
  gfxPassBeginFrame(1.0)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
}

/** gfxDrawMesh in a frame of its own: its answer, then the frame's. */
const drawn = (shader: i32, mesh: i32, first: i32, count: i32): string => {
  frame()
  const answered = flag(gfxDrawMesh(shader, mesh, first, count))
  return `${answered}${flag(gfxPassesReady())}`
}

/** gfxDraw in a frame of its own: its answer, then the frame's. */
const plain = (shader: i32): string => {
  frame()
  const answered = flag(gfxDraw(shader, 3))
  return `${answered}${flag(gfxPassesReady())}`
}

/** Marks a mesh uploaded or not, as the runner does. */
const uploaded = (mesh: i32, to: i32): void => {
  if (mesh >= 0 && mesh < MESHES) {
    const at = mesh * MESH_INTS + 5
    if (at < GFX_MESH_TABLE.length) {
      GFX_MESH_TABLE[at] = to
    }
  }
}

/** Draws and refuses meshes. */
const draws = (): void => {
  const layout = two(0, 1)
  const dead = two(0, 1)
  const flat = gfxShader(WGSL, 0)
  // Three floats a vertex, so mesh 0's six are two vertices, not three.
  const wide = one(false, 12, GFX_VERTEX_F32, 0, 0)
  gfxPassShaderBuilt(layout, true, [])
  gfxPassShaderBuilt(dead, false, [])
  gfxPassShaderBuilt(flat, true, [])
  gfxPassShaderBuilt(wide, true, [])
  const before = drawn(layout, 0, 0, 1)
  uploaded(0, 1)
  console.log(`not uploaded ${drawn(layout, 0, 0, 1)} ${before}`)
  // Mesh 2 is not declared: its row says uploaded, so only its id refuses it.
  uploaded(2, 1)
  // The layout's instance is 4 floats, so 16,384 fit.
  const fit = INSTANCE_FLOATS / 4
  console.log(`instances ${drawn(layout, 0, 0, fit)} ${drawn(layout, 0, 0, fit + 1)} ${drawn(layout, 0, 1, fit)}`)
  console.log(`last instance ${drawn(layout, 0, fit - 1, 1)} ${drawn(layout, 0, fit, 1)}`)
  console.log(`range ${drawn(layout, 0, 0, 1)} ${drawn(layout, 0, 0, 0)} ${drawn(layout, 0, -1, 1)} ${drawn(layout, 0, 2147483647, 2147483647)}`)
  console.log(`mesh ${drawn(layout, 0, 0, 1)} ${drawn(layout, 2, 0, 1)} ${drawn(layout, -1, 0, 1)} ${drawn(layout, MESHES, 0, 1)}`)
  console.log(`dead shader ${drawn(layout, 0, 0, 1)} ${drawn(dead, 0, 0, 1)}`)
  console.log(`shader ${drawn(layout, 0, 0, 1)} ${drawn(-1, 0, 0, 1)} ${drawn(32, 0, 0, 1)} ${drawn(31, 0, 0, 1)}`)
  console.log(`no layout ${drawn(layout, 0, 0, 1)} ${drawn(flat, 0, 0, 1)} ${plain(flat)} ${plain(layout)}`)
  uploaded(1, 1)
  console.log(`vertices ${drawn(wide, 1, 0, 1)} ${drawn(wide, 0, 0, 1)}`)
}

/** Declares meshes to the cap, then one past it, in a game with nothing else declared. */
const cap = (): void => {
  gfxPassReset()
  let declared = 0
  for (let i = 0; i < MESHES; i++) {
    if (gfxMesh([0.0], [0]) === i) {
      declared++
    }
  }
  console.log(`meshes ${declared} ${gfxMesh([0.0], [0])}`)
}

/** Fills the frame block's ends and refuses past them. */
const block = (): void => {
  console.log(`frame uniform ${flag(gfxFrameUniform(0, 1.0))} ${flag(gfxFrameUniform(255, 1.0))} ${flag(gfxFrameUniform(-1, 1.0))} ${flag(gfxFrameUniform(256, 1.0))}`)
}

/** Prints every rule's line. */
export const main = (): i32 => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  console.log(`instance floats ${GFX_MESH_INSTANCES.length}`)
  shaders()
  meshes()
  draws()
  block()
  cap()
  return 0
}
