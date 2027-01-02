// nish/gfx/mesh's refusals (WP111 S3, WP114 S4), without a device: what
// tests/gfx/checks/meshes.js reads. It records with nish/gfx/mesh and
// nish/gfx/pass and stands in for the runner, so it runs wherever a native
// program does. Every line is one rule: what the call the rule allows
// answered, then what each call it refuses did. A draw's answer is two
// digits, whether gfxDrawMesh answered true and whether the frame was still
// ready after it. The program prints and compares nothing.
//
// It does not link as it stands: meshes-stub.ts defines the three C symbols
// nish-gfx.c does, so checks/meshes.js links a copy that no window is in.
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
  gfxMeshMoving,
  gfxMeshWrite,
  gfxShaderFrom,
} from "nish/gfx/mesh"
import {
  GFX_FORMAT_RGBA8,
  GFX_LOAD_CLEAR,
  GFX_PASS_BYTES_AT,
  GFX_PASS_MESHES_AT,
  GFX_PASS_MESH_INDEX_WORDS_AT,
  GFX_PASS_MESH_VERTEX_WORDS_AT,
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
import { sphereShape } from "nish/gfx/shapes"
import {
  meshStubAsked,
  meshStubCalls,
  meshStubEnd,
  meshStubMark,
  meshStubMost,
  meshStubPlace,
  meshStubRefuse,
  meshStubReset,
  meshStubWrites,
} from "./meshes-stub"

const WGSL: string = "// nish/gfx/mesh reads no WGSL: any text declares"
// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it.
const INSTANCE_FLOATS: i32 = 65536
const ATTRIBUTES: i32 = 16
const MESHES: i32 = 1024
const MESH_INTS: i32 = 4
const FLOATS: f64 = 33554432.0
const INDEX_WORDS: f64 = 16777216.0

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

/** The meshes the module counts, whose number is the next one's id. */
const declared = (): i32 => toI32(GFX_PASS_STATE[GFX_PASS_MESHES_AT])

/** Declares and refuses meshes: mesh 0 is a triangle, and mesh 1 as many floats under one index. */
const meshes = (): void => {
  const corners: Float32Array = [0.0, 0.0, 1.0, 0.0, 0.0, 1.0]
  // An index is under the mesh's own floats; gfxDrawMesh holds it to the
  // shader's stride, which gfxMesh is not told.
  console.log(`index ${gfxMesh(corners, [0, 1, 2])} ${gfxMesh(corners, [0, 1, 6])} ${gfxMesh(corners, [0, -1, 2])}`)
  gfxMesh(corners, [0])
  const none: Float32Array = []
  console.log(`empty ${gfxMesh(none, [0])} ${gfxMesh(corners, [])}`)
  const wide = new Float32Array(65537)
  console.log(`16 bits ${gfxMesh(wide, [65535])} ${gfxMesh(wide, [65536])}`)
  // A sphere's last index is its last vertex: 65,532 here, then 65,789.
  const fits = sphereShape(1.0, 256, 254)
  const over = sphereShape(1.0, 256, 255)
  console.log(`sphere ${gfxMesh(fits.vertices, fits.indices)} ${gfxMesh(over.vertices, over.indices)}`)
  // Mesh 0 to 3 are all the host was asked for: a refused array never crosses.
  console.log(`asked ${meshStubAsked()}`)
  // The counters are set to what is left, where declaring it takes 192 MiB.
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = FLOATS - 6.0
  console.log(`floats ${gfxMesh(corners, [0])} ${gfxMesh([0.0], [0])}`)
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = 0.0
  // Three indices take two words, the second half empty.
  GFX_PASS_STATE[GFX_PASS_MESH_INDEX_WORDS_AT] = INDEX_WORDS - 2.0
  console.log(`indices ${gfxMesh(corners, [0, 1, 2])} ${gfxMesh(corners, [0])}`)
  GFX_PASS_STATE[GFX_PASS_MESH_INDEX_WORDS_AT] = 0.0
}

/** A mesh of 150,000 floats and as many indices, each its own place's value: three windows of each. */
const large = (): i32 => {
  const vertices = new Float32Array(150000)
  const indices = new Int32Array(150000)
  for (let i: i32 = 0; i < vertices.length; i++) {
    vertices[i] = toF32(meshStubPlace(i))
  }
  for (let i: i32 = 0; i < indices.length; i++) {
    indices[i] = meshStubPlace(i)
  }
  return gfxMesh(vertices, indices)
}

/** Sends a large mesh to a host that refuses `refused`: the answer, the meshes it added and a draw of the last. */
const refusedBy = (refused: i32, shader: i32): string => {
  const before = declared()
  meshStubRefuse(refused)
  const answer = large()
  const added = toI32(toF64(declared()) - toF64(before))
  meshStubRefuse(0)
  return `${answer} ${added} ${drawn(shader, before, 0, 1)}`
}

/** Sends large meshes to a host that takes them, then to one that refuses. */
const host = (shader: i32): void => {
  meshStubRefuse(0)
  const sent = large() >= 0
  console.log(`windows ${flag(sent)} ${meshStubWrites(false)} ${meshStubWrites(true)}`)
  console.log(`vertices refused ${refusedBy(2, shader)}`)
  console.log(`indices refused ${refusedBy(3, shader)}`)
  console.log(`no device ${refusedBy(1, shader)}`)
  console.log(`another id ${refusedBy(4, shader)}`)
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
  // This mesh is not declared: its row is mesh 0's, so only its id refuses it.
  const next = declared()
  if (next >= 0 && next < MESHES) {
    for (let i: i32 = 0; i < MESH_INTS; i++) {
      GFX_MESH_TABLE[next * MESH_INTS + i] = GFX_MESH_TABLE[i]
    }
  }
  // The layout's instance is 4 floats, so 16,384 fit.
  const fit = INSTANCE_FLOATS / 4
  console.log(`instances ${drawn(layout, 0, 0, fit)} ${drawn(layout, 0, 0, fit + 1)} ${drawn(layout, 0, 1, fit)}`)
  console.log(`last instance ${drawn(layout, 0, fit - 1, 1)} ${drawn(layout, 0, fit, 1)}`)
  console.log(`range ${drawn(layout, 0, 0, 1)} ${drawn(layout, 0, 0, 0)} ${drawn(layout, 0, -1, 1)} ${drawn(layout, 0, 2147483647, 2147483647)}`)
  console.log(`mesh ${drawn(layout, 0, 0, 1)} ${drawn(layout, next, 0, 1)} ${drawn(layout, -1, 0, 1)} ${drawn(layout, MESHES, 0, 1)}`)
  console.log(`dead shader ${drawn(layout, 0, 0, 1)} ${drawn(dead, 0, 0, 1)}`)
  console.log(`shader ${drawn(layout, 0, 0, 1)} ${drawn(-1, 0, 0, 1)} ${drawn(32, 0, 0, 1)} ${drawn(31, 0, 0, 1)}`)
  console.log(`no layout ${drawn(layout, 0, 0, 1)} ${drawn(flat, 0, 0, 1)} ${plain(flat)} ${plain(layout)}`)
  console.log(`vertices ${drawn(wide, 1, 0, 1)} ${drawn(wide, 0, 0, 1)}`)
  host(layout)
}

/** gfxMeshWrite in a frame of its own: its answer, then the frame's. */
const written = (mesh: i32, to: i32, data: Float32Array, count: i32): string => {
  frame()
  const answered = flag(gfxMeshWrite(mesh, to, data, count))
  return `${answered}${flag(gfxPassesReady())}`
}

/**
 * `written`, then the most floats a call to the host held. The host refuses
 * most of what the module does, so only that number says which of them did.
 */
const sent = (mesh: i32, to: i32, data: Float32Array, count: i32): string => {
  meshStubRefuse(0)
  const answered = written(mesh, to, data, count)
  return `${answered}/${meshStubMost()}`
}

/** What a write of `count` floats of a longer array, from float 5 of `mesh`, crosses as, and where it ends. */
const part = (mesh: i32, data: Float32Array, count: i32): string => {
  meshStubRefuse(0)
  const answered = written(mesh, 5, data, count)
  return `${answered} ${meshStubWrites(false)} ${meshStubEnd()}`
}

/**
 * The calls the writes of 1 to 1,024 floats of a longer array make: the most
 * one makes, how many they make in all, and how many of them end where they
 * were asked to. Then the calls of four longer writes, and of the whole of
 * `whole`.
 */
const calls = (mesh: i32, long: Float32Array, whole: Float32Array): string => {
  let most: f64 = 0.0
  let all: f64 = 0.0
  let ended: i32 = 0
  for (let count: i32 = 1; count <= 1024; count++) {
    meshStubRefuse(0)
    frame()
    gfxMeshWrite(mesh, 5, long, count)
    const made = meshStubCalls()
    most = made > most ? made : most
    all += made
    if (meshStubEnd() === toF64(count) + 5.0) {
      ended++
    }
  }
  let line = `${most} ${all} ${ended}`
  for (const count of [1025, 65536, 65537, 131073]) {
    meshStubRefuse(0)
    frame()
    gfxMeshWrite(mesh, 5, long, count)
    line = `${line} ${meshStubCalls()}`
  }
  meshStubRefuse(0)
  frame()
  gfxMeshWrite(mesh, 5, whole, toI32(whole.length))
  return `${line} ${meshStubCalls()}`
}

/**
 * How far the arena's mark moved while the host had `count` floats of `data`.
 * It can go down, where a copy opened a new chunk.
 */
const copied = (mesh: i32, data: Float32Array, count: i32): f64 => {
  meshStubRefuse(0)
  frame()
  const before: f64 = toF64(Arena.mark())
  gfxMeshWrite(mesh, 0, data, count)
  return meshStubMark() - before
}

/**
 * How many of the writes of 1 to 1,024 floats of a longer array moved the
 * arena's mark, and how far a whole array of 1,000 floats and one of 65,536
 * moved it, then whether a write of 1,025 floats of a longer one did.
 */
const copies = (mesh: i32, long: Float32Array, whole: Float32Array): string => {
  let moved: i32 = 0
  for (let count: i32 = 1; count <= 1024; count++) {
    if (copied(mesh, long, count) !== 0.0) {
      moved++
    }
  }
  const largest = new Float32Array(65536)
  return `${moved} ${copied(mesh, whole, toI32(whole.length))} ${copied(mesh, largest, 65536)} ${flag(copied(mesh, long, 1025) !== 0.0)}`
}

/** The arena bytes 100 frames leave behind that each write all of `long`. */
const keeps = (mesh: i32, long: Float32Array): f64 => {
  const before: f64 = toF64(Arena.mark())
  for (let i: i32 = 0; i < 100; i++) {
    frame()
    gfxMeshWrite(mesh, 0, long, toI32(long.length))
  }
  return toF64(Arena.mark()) - before
}

/** What a write of 140,000 floats from float 5 of a mesh crosses as: three windows. */
const longWrite = (): string => {
  const mesh = gfxMeshMoving(150000, [0, 1, 2])
  const data = new Float32Array(140003)
  for (let i: i32 = 0; i < 140003 && i < data.length; i++) {
    data[i] = toF32(meshStubPlace(i + 5))
  }
  meshStubRefuse(0)
  const all = written(mesh, 5, data, 140000)
  const crossed = meshStubWrites(false)
  // The second window is refused, and the third is not sent.
  meshStubRefuse(2)
  const refused = written(mesh, 5, data, 140000)
  const after = meshStubWrites(false)
  meshStubRefuse(0)
  const whole = new Float32Array(1000)
  console.log(`write calls ${calls(mesh, data, whole)}`)
  console.log(`write copies ${copies(mesh, data, whole)}`)
  console.log(`write keeps ${keeps(mesh, data)}`)
  return `${all} ${crossed} ${refused} ${after}`
}

/** Opens a game with nothing declared, over a host that takes everything. */
const fresh = (): void => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  meshStubReset()
}

/** Declares, writes and refuses meshes that change, in a game of their own. Three floats a vertex. */
const moving = (): void => {
  fresh()
  const shader = one(false, 12, GFX_VERTEX_F32, 0, 0)
  gfxPassShaderBuilt(shader, true, [])
  const data: Float32Array = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0]
  const fixed = gfxMesh(data, [0, 1, 2])
  meshStubRefuse(0)
  const mesh = gfxMeshMoving(9, [0, 1, 2])
  const asked = meshStubAsked()
  console.log(`moving ${toF64(mesh) - toF64(fixed)} ${gfxMeshMoving(0, [0])} ${gfxMeshMoving(-1, [0])} ${gfxMeshMoving(9, [])} ${gfxMeshMoving(9, [9])} ${meshStubAsked() - asked}`)
  // Nothing of its vertices is sent until the program writes them.
  console.log(`moving unwritten ${meshStubWrites(false)} ${drawn(shader, mesh, 0, 1)}`)
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = FLOATS - 6.0
  console.log(`moving floats ${flag(gfxMeshMoving(6, [0]) >= 0)} ${gfxMeshMoving(1, [0])}`)
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = 0.0
  meshStubRefuse(1)
  console.log(`moving no device ${gfxMeshMoving(9, [0])}`)
  meshStubRefuse(0)
  console.log(`write ${sent(mesh, 0, data, 9)} ${sent(mesh, 0, data, 9)} ${sent(mesh, 8, data, 1)}`)
  console.log(`write end ${sent(mesh, 0, data, 9)} ${sent(mesh, 0, data, 10)} ${sent(mesh, 1, data, 9)} ${sent(mesh, 9, data, 1)} ${sent(mesh, 2147483647, data, 1)}`)
  console.log(`write to ${sent(mesh, 0, data, 1)} ${sent(mesh, -1, [1.0], 1)}`)
  console.log(`write count ${sent(mesh, 0, data, 1)} ${sent(mesh, 0, data, 0)} ${sent(mesh, 0, data, -1)} ${sent(mesh, 0, new Float32Array(0), 0)}`)
  // Data longer than the 65,536 floats one call may lend.
  const long = gfxMeshMoving(70000, [0])
  const floats = new Float32Array(65540)
  console.log(`write data ${sent(long, 0, floats, 65540)} ${sent(long, 0, floats, 65541)}`)
  console.log(`write fixed ${sent(mesh, 0, data, 1)} ${sent(fixed, 0, data, 1)} ${drawn(shader, fixed, 0, 1)}`)
  // The next mesh is not declared, so its row is 0.
  const next = declared()
  console.log(`write mesh ${sent(mesh, 0, data, 1)} ${sent(next, 0, data, 1)} ${sent(-1, 0, data, 1)} ${sent(MESHES, 0, data, 1)}`)
  const some = new Float32Array(1503)
  for (let i: i32 = 0; i < some.length && i < 1503; i++) {
    some[i] = toF32(meshStubPlace(i + 5))
  }
  console.log(`write parts ${part(long, some, 1500)} ${part(long, some, 1000)} ${part(long, some, 100)} ${part(long, some, 3)}`)
  // The second of its two windows is refused.
  meshStubRefuse(2)
  console.log(`write part refused ${written(long, 5, some, 100)}`)
  console.log(`write windows ${longWrite()}`)
}

/** Declares meshes to the cap, then one past it, in a game with nothing else declared. */
const cap = (): void => {
  fresh()
  let kept = 0
  for (let i = 0; i < MESHES; i++) {
    if (gfxMesh([0.0], [0]) === i) {
      kept++
    }
  }
  console.log(`meshes ${kept} ${gfxMesh([0.0], [0])} ${gfxMeshMoving(1, [0])}`)
}

/** Fills the frame block's ends and refuses past them. */
const block = (): void => {
  console.log(`frame uniform ${flag(gfxFrameUniform(0, 1.0))} ${flag(gfxFrameUniform(255, 1.0))} ${flag(gfxFrameUniform(-1, 1.0))} ${flag(gfxFrameUniform(256, 1.0))}`)
}

/** Prints every rule's line. */
export const main = (): i32 => {
  fresh()
  console.log(`instance floats ${GFX_MESH_INSTANCES.length}`)
  shaders()
  meshes()
  draws()
  moving()
  block()
  cap()
  return 0
}
