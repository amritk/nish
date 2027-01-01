/**
 * `nish/gfx/mesh` — indexed meshes, drawn many at a time: a shader with a
 * vertex layout, meshes the GPU holds, and one buffer of instances.
 *
 *     import { GFX_CULL_BACK, GFX_MESH_INSTANCES, GFX_VERTEX_F32X3, GFX_VERTEX_F32X4,
 *       GfxShaderDesc, gfxDrawMesh, gfxMesh, gfxShaderFrom } from "nish/gfx/mesh"
 *
 *     app.setup = (): void => {
 *       const s = new GfxShaderDesc(WORLD_WGSL)
 *       s.vertexStride = 24 // a position, then a normal
 *       s.attribute(GFX_VERTEX_F32X3, 0, 0)
 *       s.attribute(GFX_VERTEX_F32X3, 12, 1)
 *       s.instanceStride = 16
 *       s.instanceAttribute(GFX_VERTEX_F32X4, 0, 2)
 *       s.cull = GFX_CULL_BACK
 *       IDS[0] = gfxShaderFrom(s)
 *       IDS[1] = gfxMesh(BOX_VERTICES, BOX_INDICES)
 *     }
 *     app.scene = (t: f64): void => {
 *       gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
 *       // after filling GFX_MESH_INSTANCES[0 .. 4 * count)
 *       gfxDrawMesh(IDS[0], IDS[1], 0, count)
 *     }
 *
 * A mesh draw is a draw of `nish/gfx/pass`: it goes into the open pass,
 * reads the bound targets and storage and the uniform block of binding 4,
 * and counts against `GFX_MAX_DRAWS`. What it adds is where its vertices
 * come from. `@location`s fed by `attribute` advance once a vertex, from the
 * mesh; those fed by `instanceAttribute` advance once an instance, from
 * `GFX_MESH_INSTANCES`, which a frame fills in place and the runner uploads,
 * as far as the frame's draws read it, in one write.
 *
 * `gfxFrameUniform` fills a block every draw of the frame shares, at binding
 * 7 (`array<vec4<f32>, 64>`): the camera and the lights go there, written
 * once a frame, rather than into the 32 floats each draw has at binding 4.
 *
 * `gfxMesh` sends a mesh to the GPU before it returns and keeps nothing of
 * it, so build a large one in a function of its own and its arrays are freed
 * when that returns. Small meshes share their buffers. A triangle whose
 * corners run counter-clockwise on the target faces the viewer;
 * `GFX_CULL_BACK` drops the others, `GFX_CULL_FRONT` keeps only them.
 *
 * A mesh of `gfxMeshMoving` takes new vertices from `gfxMeshWrite` in any
 * frame: cloth, ribbons, water and trails.
 */
// @ts-expect-error `nish/gfx/page` is the page's own module, whose text the compiler holds (src/features/module-storage/page.ts): no file for tsc.
import { nishPageGfxMeshIndices, nishPageGfxMeshNew, nishPageGfxMeshVertices } from "nish/gfx/page"
import {
  GFX_COMPARE_LESS,
  GFX_DEPTH_OFF,
  GFX_DEPTH_TEST_WRITE,
  GFX_FORMAT_DEPTH24,
  GFX_FORMAT_NONE,
  GFX_FORMAT_WINDOW,
  GFX_MAX_INSTANCES,
  GFX_MAX_SHADERS,
  GFX_OP_MESH,
  GFX_PASS_BYTES_AT,
  GFX_PASS_MESHES_AT,
  GFX_PASS_MESH_INDEX_WORDS_AT,
  GFX_PASS_MESH_INSTANCE_FLOATS_AT,
  GFX_PASS_MESH_VERTEX_WORDS_AT,
  GFX_PASS_SHADERS,
  GFX_PASS_STATE,
  GFX_SHADER_CULL_AT,
  GFX_SHADER_ENTRIES_AT,
  GFX_SHADER_INTS,
  GFX_SHADER_LAYOUT_AT,
  gfxPassCompareKnown,
  gfxPassCopyBytes,
  gfxPassDraw,
  gfxPassRefuse,
  gfxPassDeclareShader,
  gfxPassSamplesKnown,
  gfxPassShaderDepthState,
  gfxPassShaderSamples,
} from "nish/gfx/pass"

/** `GfxShaderDesc.cull`: both faces of a triangle are drawn, the default. */
export const GFX_CULL_NONE: i32 = 0

/** `GfxShaderDesc.cull`: triangles that face away from the viewer are not drawn. */
export const GFX_CULL_BACK: i32 = 1

/** `GfxShaderDesc.cull`: triangles that face the viewer are not drawn, which an outline hull uses. */
export const GFX_CULL_FRONT: i32 = 2

/** An attribute of one float, an `f32` in WGSL. */
export const GFX_VERTEX_F32: i32 = 0x1c

/** An attribute of two floats, a `vec2<f32>`. */
export const GFX_VERTEX_F32X2: i32 = 0x1d

/** An attribute of three floats, a `vec3<f32>`. */
export const GFX_VERTEX_F32X3: i32 = 0x1e

/** An attribute of four floats, a `vec4<f32>`. */
export const GFX_VERTEX_F32X4: i32 = 0x1f

/** The attributes one shader takes, vertex and instance together: what every WebGPU device allows. */
export const GFX_MAX_ATTRIBUTES: i32 = 16

/** The bytes a vertex or an instance takes at most: what every WebGPU device allows. */
export const GFX_MAX_STRIDE: i32 = 2048

/** The meshes a game declares at most. */
export const GFX_MAX_MESHES: i32 = 1024

/** The floats the meshes hold together at most, 128 MiB. */
const MESH_FLOATS: i32 = 33554432

/** The indices the meshes hold together at most, two an index word. */
const MESH_INDICES: i32 = 33554432

/** The index words the meshes hold together at most, 64 MiB of 16-bit indices, two a word. */
const MESH_INDEX_WORDS: i32 = 16777216

/** The largest index: the GPU's copy of a mesh's indices is 16 bits wide. */
const MESH_LARGEST_INDEX: i32 = 65535

/**
 * The elements one call lends the GPU's half at most, 256 KiB: a page whose
 * `--memory` is pinned copies them through a 1 MiB exchange area it cannot grow.
 */
const MESH_WINDOW: i32 = 65536

/** The floats a write copies on the stack at most: 4 KiB, the largest array the compiler keeps there. */
const PART_FLOATS: i32 = 1024

/** What a mesh's entry in `GFX_MESH_TABLE` ends in once the GPU holds all of it: one that stays as it is, and one that changes. */
const MESH_FIXED: i32 = 1
const MESH_MOVING: i32 = 2

/** The floats of `GFX_MESH_INSTANCES`. */
export const GFX_MAX_INSTANCE_FLOATS: i32 = 65536

/** The floats of the block at binding 7. */
export const GFX_FRAME_UNIFORM_FLOATS: i32 = 256

/** The ints of one attribute's entry in `GFX_MESH_ATTRIBUTES`. */
export const GFX_ATTRIBUTE_INTS: i32 = 4

/** The ints of one mesh's entry in `GFX_MESH_TABLE`. */
export const GFX_MESH_INTS: i32 = 4

/**
 * The instances the frame's `gfxDrawMesh` calls read, one record of the
 * shader's `instanceStride` bytes after another. Fill it in place. The runner
 * uploads it once a frame, after the frame's last draw is recorded, so give
 * each draw of a frame records of its own: a record filled again after a draw
 * reaches that draw too. It keeps its floats from frame to frame.
 */
export const GFX_MESH_INSTANCES = new Float32Array(65536)

/** For a runner: the block at binding 7, as `gfxFrameUniform` filled it. */
export const GFX_MESH_FRAME = new Float32Array(256)

/**
 * What each mesh is, for `gfxDrawMesh` and `gfxMeshWrite`. Its number of
 * floats, its number of indices, its largest index, and what it is ready for:
 * 0 until the GPU holds all of it, then 1, or 2 for a mesh of `gfxMeshMoving`.
 */
export const GFX_MESH_TABLE = new Int32Array(1024 * 4)

/**
 * For a runner: each shader's attributes, `GFX_MAX_ATTRIBUTES` entries a
 * shader: the `GFX_VERTEX_*` format, the byte offset, the location, and 1
 * for an attribute read once an instance.
 */
export const GFX_MESH_ATTRIBUTES = new Int32Array(2048) // GFX_MAX_SHADERS * GFX_MAX_ATTRIBUTES * GFX_ATTRIBUTE_INTS

/**
 * What `gfxShaderFrom` makes a shader of. Each field starts as the value
 * `gfxShader` uses, so a game sets only what it changes, and one descriptor
 * can be changed and used again for the next shader. The attributes added to
 * it stay, so shaders of different layouts take a descriptor each. Make it in
 * `App.setup`: it is an ordinary object.
 */
export class GfxShaderDesc {
  /** The WGSL source. Shaders of one source share its bytes and its module. */
  wgsl: string
  /** The name of the `@vertex` entry. */
  vertex: string
  /**
   * The name of the `@fragment` entry, or "" for a shader that draws depth
   * only: it writes the target's depth and leaves its colour as it was.
   */
  fragment: string
  /** @internal The attributes kept, as `GFX_MESH_ATTRIBUTES` holds them. */
  attributes: i32[]
  /** What is added to each fragment's depth per unit of the triangle's depth slope. */
  depthBiasSlope: f64
  /**
   * The format of the targets it draws into, as `gfxShader` takes it,
   * `GFX_FORMAT_WINDOW` for the window, or `GFX_FORMAT_NONE` for targets with
   * no colour, which takes a shader with no `fragment`.
   */
  format: i32
  /** `GFX_BLEND_NONE`, `GFX_BLEND_ALPHA` or `GFX_BLEND_ADD`. A shader that draws depth only blends nothing. */
  blend: i32
  /** `GFX_DEPTH_OFF`, `GFX_DEPTH_TEST` or `GFX_DEPTH_TEST_WRITE`: `gfxShaderDepth`'s, for a shader that sets no `depthFormat`. */
  depth: i32
  /**
   * The depth format of the targets it draws into, `GFX_FORMAT_DEPTH24` or
   * `GFX_FORMAT_DEPTH32F`; 0 leaves the depth to `depth`. `depthCompare`,
   * `depthWrite`, `depthBias` and `depthBiasSlope` need one: without it, a
   * value other than their default is refused.
   */
  depthFormat: i32
  /** The compare that keeps a fragment, a `GFX_COMPARE_*` value. */
  depthCompare: i32
  /**
   * What is added to each fragment's depth, in the smallest steps the depth
   * format tells apart. Positive is away from the viewer, and in reversed
   * depth towards them.
   */
  depthBias: i32
  /**
   * The samples of the targets it draws into, 1 or 4: `GfxTargetDesc.samples`.
   * A shader of `GFX_FORMAT_WINDOW` leaves it at 1 and draws with
   * `App.windowSamples`.
   */
  samples: i32
  /** `GFX_CULL_NONE`, `GFX_CULL_BACK` or `GFX_CULL_FRONT`. */
  cull: i32
  /** The bytes from one vertex to the next, a multiple of 4, or 0 for a shader `gfxDraw` draws. */
  vertexStride: i32
  /** The bytes from one instance to the next, a multiple of 4, or 0 for no instance records. */
  instanceStride: i32
  /** @internal The attributes asked for, which may be more than are kept. */
  count: i32
  /** Whether a kept fragment's depth becomes the target's. */
  depthWrite: boolean

  /**
   * Describes a shader over `wgsl` with every other option at its default.
   *
   * @param wgsl the source, with a `@vertex` entry, and a `@fragment` one unless it draws depth only
   */
  constructor(wgsl: string) {
    this.wgsl = wgsl
    this.vertex = "vs"
    this.fragment = "fs"
    this.format = 0
    this.blend = 0
    this.depth = 0
    this.depthFormat = 0
    this.depthCompare = GFX_COMPARE_LESS
    this.depthWrite = false
    this.depthBias = 0
    this.depthBiasSlope = 0.0
    this.samples = 1
    this.cull = GFX_CULL_NONE
    this.vertexStride = 0
    this.instanceStride = 0
    this.count = 0
    this.attributes = []
  }

  /**
   * Feeds `@location(location)` from each vertex of the mesh.
   *
   * @param format a `GFX_VERTEX_*` value
   * @param offset its byte in a vertex, a multiple of 4
   * @param location the location in the shader, 0 to 15
   */
  attribute(format: i32, offset: i32, location: i32): void {
    this.add(format, offset, location, 0)
  }

  /**
   * Feeds `@location(location)` from each record of `GFX_MESH_INSTANCES`.
   *
   * @param format a `GFX_VERTEX_*` value
   * @param offset its byte in a record, a multiple of 4
   * @param location the location in the shader, 0 to 15
   */
  instanceAttribute(format: i32, offset: i32, location: i32): void {
    this.add(format, offset, location, 1)
  }

  /** Keeps an attribute, and past `GFX_MAX_ATTRIBUTES` only counts it, which `gfxShaderFrom` refuses. */
  private add(format: i32, offset: i32, location: i32, step: i32): void {
    const kept: i32 = this.count
    if (kept < 0 || kept >= GFX_MAX_ATTRIBUTES) {
      this.count = GFX_MAX_ATTRIBUTES + 1
      return
    }
    this.count = kept + 1
    this.attributes.push(format)
    this.attributes.push(offset)
    this.attributes.push(location)
    this.attributes.push(step)
  }
}

/** The bytes of an attribute of `format`, or 0 for no `GFX_VERTEX_*` value. */
const formatBytes = (format: i32): i32 =>
  format >= GFX_VERTEX_F32 && format <= GFX_VERTEX_F32X4 ? (format - GFX_VERTEX_F32 + 1) * 4 : 0

/** Whether a record can be `stride` bytes long. */
const strideOk = (stride: i32): boolean => stride >= 0 && stride <= GFX_MAX_STRIDE && stride % 4 === 0

/** Whether `desc`'s strides and attributes are a layout a device takes. */
const layoutOk = (desc: GfxShaderDesc): boolean => {
  if (!strideOk(desc.vertexStride) || !strideOk(desc.instanceStride)) {
    return false
  }
  if (desc.count > GFX_MAX_ATTRIBUTES || (desc.vertexStride === 0 && desc.instanceStride > 0)) {
    return false
  }
  const attributes = desc.attributes
  let locations: i32 = 0
  for (let k: i32 = 0; k < GFX_MAX_ATTRIBUTES && k < desc.count; k++) {
    const i: i32 = k * GFX_ATTRIBUTE_INTS
    if (i + 3 >= toI32(attributes.length)) {
      return false
    }
    const bytes = formatBytes(attributes[i])
    const offset: i32 = attributes[i + 1]
    const location: i32 = attributes[i + 2]
    const stride: i32 = attributes[i + 3] === 0 ? desc.vertexStride : desc.instanceStride
    if (bytes < 4 || bytes > 16 || offset < 0 || offset >= GFX_MAX_STRIDE || offset % 4 !== 0) {
      return false
    }
    if (offset + bytes > stride) {
      return false
    }
    if (location < 0 || location >= GFX_MAX_ATTRIBUTES) {
      return false
    }
    const bit: i32 = 1 << location
    if ((locations & bit) !== 0) {
      return false
    }
    locations = locations | bit
  }
  return true
}

/** The greatest finite `f32`, which a slope bias of either sign stays within. */
const MAX_SLOPE: f64 = 340282346638528859811704183484516925440.0

/** Whether `desc`'s depth fields agree with each other and with its colour format and fragment entry. */
const depthOk = (desc: GfxShaderDesc): boolean => {
  const none: boolean = desc.fragment === ""
  if (
    (desc.format === GFX_FORMAT_NONE && !none) ||
    desc.depth < GFX_DEPTH_OFF ||
    desc.depth > GFX_DEPTH_TEST_WRITE
  ) {
    return false
  }
  if (desc.depthFormat === 0) {
    return (
      desc.depthCompare === GFX_COMPARE_LESS &&
      !desc.depthWrite &&
      desc.depthBias === 0 &&
      desc.depthBiasSlope === 0.0 &&
      !(none && desc.depth === GFX_DEPTH_OFF)
    )
  }
  return (
    desc.depth === GFX_DEPTH_OFF &&
    gfxPassCompareKnown(desc.depthCompare) &&
    desc.depthBiasSlope >= -MAX_SLOPE &&
    desc.depthBiasSlope <= MAX_SLOPE
  )
}

/**
 * Declares the shader `desc` describes. A second shader of the same WGSL
 * neither stores nor compiles the source again; an entry name other than `vs`
 * and `fs` is stored for each shader. Call it from `App.setup`.
 *
 * @param desc the description, which is read and not kept
 * @returns the shader's id, or -1 for what `gfxShaderDepth` refuses, an
 * unknown cull or attribute format, an attribute past its stride, a location
 * past 15 or used twice, more than `GFX_MAX_ATTRIBUTES` attributes, a stride
 * that is no multiple of 4 or past `GFX_MAX_STRIDE`, an instance stride with
 * no vertex stride, or a vertex entry with no name; or, for its depth, a
 * `depthFormat` with a `depth`, an unknown depth format or compare, a slope
 * bias that is not a finite `f32`, a compare, write or bias with no
 * `depthFormat`, no `fragment` and no depth, or `GFX_FORMAT_NONE` with a
 * `fragment`; or `samples` other than 1 or 4, or other than 1 with
 * `GFX_FORMAT_WINDOW`
 */
export const gfxShaderFrom = (desc: GfxShaderDesc): i32 => {
  if (desc.cull < GFX_CULL_NONE || desc.cull > GFX_CULL_FRONT || !layoutOk(desc) || !depthOk(desc)) {
    return -1
  }
  if (!gfxPassSamplesKnown(desc.samples) || (desc.format === GFX_FORMAT_WINDOW && desc.samples !== 1)) {
    return -1
  }
  const used: f64 = GFX_PASS_STATE[GFX_PASS_BYTES_AT]
  const vertexFrom: i32 = toI32(used)
  const vertexTo = entryRow(desc.vertex, "vs")
  const fragmentFrom: i32 = toI32(GFX_PASS_STATE[GFX_PASS_BYTES_AT])
  const fragmentTo: i32 = desc.fragment === "" ? 0 : entryRow(desc.fragment, "fs")
  const depth: i32 =
    desc.depthFormat === 0 && desc.depth !== GFX_DEPTH_OFF ? GFX_FORMAT_DEPTH24 : desc.depthFormat
  const id =
    vertexTo < 0 || fragmentTo < 0
      ? toI32(-1)
      : gfxPassDeclareShader(desc.wgsl, desc.format, desc.blend, depth)
  if (id < 0 || id >= GFX_MAX_SHADERS) {
    GFX_PASS_STATE[GFX_PASS_BYTES_AT] = used
    return -1
  }
  const at: i32 = id * GFX_SHADER_INTS
  const entries: i32 = at + GFX_SHADER_ENTRIES_AT
  const layout: i32 = at + GFX_SHADER_LAYOUT_AT
  if (entries + 3 >= toI32(GFX_PASS_SHADERS.length) || layout + 2 >= toI32(GFX_PASS_SHADERS.length)) {
    return -1
  }
  GFX_PASS_SHADERS[at + GFX_SHADER_CULL_AT] = desc.cull
  if (vertexTo > 0) {
    GFX_PASS_SHADERS[entries] = vertexFrom
    GFX_PASS_SHADERS[entries + 1] = vertexTo
  }
  if (fragmentTo > 0) {
    GFX_PASS_SHADERS[entries + 2] = fragmentFrom
    GFX_PASS_SHADERS[entries + 3] = fragmentTo
  } else if (desc.fragment === "") {
    GFX_PASS_SHADERS[entries + 3] = -1
  }
  gfxPassShaderDepthState(
    id,
    desc.depthCompare,
    desc.depthWrite || desc.depth === GFX_DEPTH_TEST_WRITE,
    desc.depthBias,
    f32ToBits(toF32(desc.depthBiasSlope))
  )
  gfxPassShaderSamples(id, desc.samples)
  GFX_PASS_SHADERS[layout] = desc.vertexStride
  GFX_PASS_SHADERS[layout + 1] = desc.instanceStride
  GFX_PASS_SHADERS[layout + 2] = desc.count
  const attributes = desc.attributes
  let to: i32 = id * GFX_MAX_ATTRIBUTES * GFX_ATTRIBUTE_INTS
  // The shader's own row: `attributes` can hold more than `count` says.
  const end: i32 = to + GFX_MAX_ATTRIBUTES * GFX_ATTRIBUTE_INTS
  for (const field of attributes) {
    if (to >= 0 && to < end && to < 2048 && to < toI32(GFX_MESH_ATTRIBUTES.length)) {
      GFX_MESH_ATTRIBUTES[to] = field
      to++
    }
  }
  return id
}

/** Stores an entry's name: its past-last byte, 0 for `usual`, which is not stored, or -1 when it does not fit. */
const entryRow = (name: string, usual: string): i32 => {
  if (name === usual) {
    return 0
  }
  const to = gfxPassCopyBytes(name)
  if (to > 0) {
    GFX_PASS_STATE[GFX_PASS_BYTES_AT] = toF64(to)
  }
  return to
}

/**
 * Sends elements `from` to `end` of `vertices` to a mesh, from its float `to`.
 * The copy is this call's own, so it is freed before the next one is made: a
 * window is proven in range, and so cannot panic, only when it lends the whole
 * of an array.
 */
const sendVertexPart = (id: i32, to: i32, vertices: Float32Array, from: i32, end: i32): boolean => {
  if (to < 0 || from < 0 || from >= end || end > toI32(vertices.length)) {
    return false
  }
  const size: i32 = end - from
  if (size < 1 || size > MESH_WINDOW) {
    return false
  }
  const part = new Float32Array(size)
  for (let i: i32 = 0; i < toI32(part.length) && i < MESH_WINDOW; i++) {
    const at: i32 = from + i
    if (at >= 0 && at < toI32(vertices.length)) {
      part[i] = vertices[at]
    }
  }
  return nishPageGfxMeshVertices(id, toU32(to), part, 0, toU32(part.length)) === 1
}

/** `sendVertexPart`, of indices. */
const sendIndexPart = (id: i32, indices: Int32Array, from: i32, end: i32): boolean => {
  if (from < 0 || from >= end || end > toI32(indices.length)) {
    return false
  }
  const size: i32 = end - from
  if (size < 1 || size > MESH_WINDOW) {
    return false
  }
  const part = new Int32Array(size)
  for (let i: i32 = 0; i < toI32(part.length) && i < MESH_WINDOW; i++) {
    const at: i32 = from + i
    if (at >= 0 && at < toI32(indices.length)) {
      part[i] = indices[at]
    }
  }
  return nishPageGfxMeshIndices(id, toU32(from), part, 0, toU32(part.length)) === 1
}

/**
 * Sends the first `count` floats of `vertices` to a mesh, from its float `to`,
 * in order. A whole array of one window is not copied.
 */
const sendVertices = (id: i32, to: i32, vertices: Float32Array, count: i32): boolean => {
  const floats: i32 = toI32(vertices.length)
  if (to > MESH_FLOATS) {
    return false
  }
  if (count === floats && count <= MESH_WINDOW) {
    return nishPageGfxMeshVertices(id, toU32(to), vertices, 0, toU32(vertices.length)) === 1
  }
  for (let from: i32 = 0; from >= 0 && from < count && from < MESH_FLOATS; from += MESH_WINDOW) {
    const end: i32 = count - from < MESH_WINDOW ? count : from + MESH_WINDOW
    if (!sendVertexPart(id, to + from, vertices, from, end)) {
      return false
    }
  }
  return true
}

/** `sendVertices`, of indices. */
const sendIndices = (id: i32, indices: Int32Array): boolean => {
  const count: i32 = toI32(indices.length)
  if (count <= MESH_WINDOW) {
    return nishPageGfxMeshIndices(id, 0, indices, 0, toU32(indices.length)) === 1
  }
  for (let from: i32 = 0; from >= 0 && from < count && from < MESH_INDICES; from += MESH_WINDOW) {
    const end: i32 = count - from < MESH_WINDOW ? count : from + MESH_WINDOW
    if (!sendIndexPart(id, indices, from, end)) {
      return false
    }
  }
  return true
}

/**
 * Declares a mesh of `floats` floats and checks its indices, sending neither.
 * `finishMesh` does the rest.
 *
 * @returns its id, or -1 as `gfxMesh` answers
 */
const declareMesh = (floats: i32, indices: Int32Array, kind: i32): i32 => {
  const n: f64 = GFX_PASS_STATE[GFX_PASS_MESHES_AT]
  const usedFloats: f64 = GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT]
  const usedWords: f64 = GFX_PASS_STATE[GFX_PASS_MESH_INDEX_WORDS_AT]
  const count: i32 = toI32(indices.length)
  if (!(n >= 0.0) || n >= toF64(GFX_MAX_MESHES) || floats < 1 || count < 1) {
    return -1
  }
  // Two indices a word; a last odd one takes a whole word.
  const words: f64 = Math.floor((toF64(count) + 1.0) / 2.0)
  if (
    !(usedFloats + toF64(floats) <= toF64(MESH_FLOATS)) ||
    !(usedWords + words <= toF64(MESH_INDEX_WORDS))
  ) {
    return -1
  }
  let largest: i32 = 0
  for (const index of indices) {
    // The stride is the shader's, so a draw checks the index against it; no
    // stride is shorter than a float.
    if (index < 0 || index >= floats || index > MESH_LARGEST_INDEX) {
      return -1
    }
    if (index > largest) {
      largest = index
    }
  }
  const id: i32 = toI32(n)
  if (id < 0 || id >= GFX_MAX_MESHES) {
    return -1
  }
  const at: i32 = id * GFX_MESH_INTS
  if (at < 0 || at + 3 >= toI32(GFX_MESH_TABLE.length)) {
    return -1
  }
  if (nishPageGfxMeshNew(toU32(floats), toU32(count), kind === MESH_MOVING ? 1 : 0) !== id + 1) {
    return -1
  }
  GFX_MESH_TABLE[at] = floats
  GFX_MESH_TABLE[at + 1] = count
  GFX_MESH_TABLE[at + 2] = largest
  GFX_MESH_TABLE[at + 3] = 0
  GFX_PASS_STATE[GFX_PASS_MESHES_AT] = n + 1.0
  GFX_PASS_STATE[GFX_PASS_MESH_VERTEX_WORDS_AT] = usedFloats + toF64(floats)
  GFX_PASS_STATE[GFX_PASS_MESH_INDEX_WORDS_AT] = usedWords + words
  return id
}

/** Sends a declared mesh its indices, the last of it to come, and marks it ready. */
const finishMesh = (id: i32, indices: Int32Array, kind: i32): i32 => {
  const at: i32 = id * GFX_MESH_INTS + 3
  if (at < 0 || at >= toI32(GFX_MESH_TABLE.length) || !sendIndices(id, indices)) {
    return -1
  }
  GFX_MESH_TABLE[at] = kind
  return id
}

/**
 * Sends a mesh of triangles to the GPU, which keeps it until the game ends.
 * Call it from `App.setup`. Both arrays are read during the call and never
 * after it. A mesh declared by a later frame is drawn too, but each call makes
 * its GPU copy in that frame, and natively a program with no mesh from `setup`
 * then also makes what every mesh's instances cross in.
 *
 * @param vertices the vertices, records of the stride of the shaders that draw it
 * @param indices three indices a triangle, counted in vertices, each 0 to
 * 65535; one or two left over at the end draw nothing
 * @returns the mesh's id, or -1 for no vertices or no indices, an index
 * below 0, past 65535 or not below the number of floats in `vertices`,
 * `GFX_MAX_MESHES` meshes already, vertices past 128 MiB or indices past 64
 * MiB in all, or no GPU to send it to, as in a page whose game sets neither
 * `App.scene` nor `App.post`. An index past the vertices themselves
 * is found by `gfxDrawMesh`, which knows the shader's stride and refuses the draw
 */
export const gfxMesh = (vertices: Float32Array, indices: Int32Array): i32 => {
  const floats: i32 = toI32(vertices.length)
  const id: i32 = declareMesh(floats, indices, MESH_FIXED)
  if (id < 0 || id >= GFX_MAX_MESHES || !sendVertices(id, 0, vertices, floats)) {
    return -1
  }
  return finishMesh(id, indices, MESH_FIXED)
}

/**
 * Declares a mesh whose vertices change: room for `floats` floats, all 0 until
 * `gfxMeshWrite` writes them, and triangles that stay as they are. Call it
 * from `App.setup`, as `gfxMesh`; it takes one of the same ids, and counts
 * against the same limits. `gfxDrawMesh` draws it.
 *
 * @param floats the floats of its vertices, records of the stride of the
 * shaders that draw it
 * @param indices as `gfxMesh` takes them
 * @returns the mesh's id, or -1 for `floats` below 1 and for each reason
 * `gfxMesh` answers -1
 */
export const gfxMeshMoving = (floats: i32, indices: Int32Array): i32 => {
  const id: i32 = declareMesh(floats, indices, MESH_MOVING)
  if (id < 0 || id >= GFX_MAX_MESHES) {
    return -1
  }
  return finishMesh(id, indices, MESH_MOVING)
}

/**
 * Writes the first `count` floats of `data` to a changing mesh, from its float
 * `to`, each window of them copied to `part` and sent from there. The last
 * window ends where the floats do, so it can send some of the one before it
 * again.
 */
const writeWindows = (id: i32, to: i32, data: Float32Array, count: i32, part: Float32Array): boolean => {
  const size: i32 = toI32(part.length)
  if (to < 0 || to > MESH_FLOATS || size < 1 || size > PART_FLOATS || size > count) {
    return false
  }
  for (let sent: i32 = 0; sent >= 0 && sent < count && sent < PART_FLOATS; sent += size) {
    const from: i32 = count - sent < size ? count - size : sent
    if (from < 0 || from > PART_FLOATS) {
      return false
    }
    for (let i: i32 = 0; i < toI32(part.length) && i < PART_FLOATS; i++) {
      const at: i32 = from + i
      if (at >= 0 && at < toI32(data.length)) {
        part[i] = data[at]
      }
    }
    if (nishPageGfxMeshVertices(id, toU32(to + from), part, 0, toU32(part.length)) !== 1) {
      return false
    }
  }
  return true
}

/**
 * Writes 1 to `PART_FLOATS` floats that are part of an array, in one window or
 * two. Each array here is one the compiler keeps on the stack, as its size is
 * fixed and at most 4 KiB, and the largest that fits the floats is more than
 * half of them, so a second window always ends the write.
 */
const writePart = (id: i32, to: i32, data: Float32Array, count: i32): boolean => {
  if (count >= 1024) {
    return writeWindows(id, to, data, count, new Float32Array(1024))
  }
  if (count >= 512) {
    return writeWindows(id, to, data, count, new Float32Array(512))
  }
  if (count >= 256) {
    return writeWindows(id, to, data, count, new Float32Array(256))
  }
  if (count >= 128) {
    return writeWindows(id, to, data, count, new Float32Array(128))
  }
  if (count >= 64) {
    return writeWindows(id, to, data, count, new Float32Array(64))
  }
  if (count >= 32) {
    return writeWindows(id, to, data, count, new Float32Array(32))
  }
  if (count >= 16) {
    return writeWindows(id, to, data, count, new Float32Array(16))
  }
  if (count >= 8) {
    return writeWindows(id, to, data, count, new Float32Array(8))
  }
  if (count >= 4) {
    return writeWindows(id, to, data, count, new Float32Array(4))
  }
  if (count >= 2) {
    return writeWindows(id, to, data, count, new Float32Array(2))
  }
  return writeWindows(id, to, data, count, new Float32Array(1))
}

/**
 * Writes the first `count` floats of `data` into a mesh of `gfxMeshMoving`,
 * from float `to` of it. The rest of the mesh keeps what it had, and `data` is
 * the program's again when this returns.
 *
 * Every write of a frame lands before any draw of that frame, whichever was
 * called first. Of two writes to one place the second is what every draw of
 * the frame shows, so a ribbon drawn twice in two shapes needs two meshes.
 *
 * A whole array of at most 65,536 floats is sent as it is, and part of an array
 * of at most 1,024 is copied on the stack, so neither allocates. A longer write
 * is copied through temporary memory, 65,536 floats at a time, each freed in the
 * call.
 *
 * On a page with two memories, the default, each call this makes to the page
 * also copies the module's storage out and back, so a few large writes cost less
 * than many small ones.
 *
 * @param mesh a mesh of `gfxMeshMoving`
 * @param to the first float of the mesh to write
 * @param data the floats
 * @param count how many of them to write, at least 1
 * @returns false for a mesh `gfxMeshMoving` did not declare, `to` below 0,
 * `count` below 1 or past the end of `data`, or floats past the mesh's end.
 * Nothing is written then. Refused in `App.scene` or `App.post`, the frame is
 * not ready either; anywhere else, this answer is the only sign
 */
export const gfxMeshWrite = (mesh: i32, to: i32, data: Float32Array, count: i32): boolean => {
  if (mesh < 0 || mesh >= GFX_MAX_MESHES) {
    return gfxPassRefuse()
  }
  const at: i32 = mesh * GFX_MESH_INTS
  if (at + 3 >= toI32(GFX_MESH_TABLE.length) || GFX_MESH_TABLE[at + 3] !== MESH_MOVING) {
    return gfxPassRefuse()
  }
  const floats: i32 = toI32(data.length)
  if (to < 0 || count < 1 || count > floats) {
    return gfxPassRefuse()
  }
  // In f64, where the sum cannot overflow.
  if (toF64(to) + toF64(count) > toF64(GFX_MESH_TABLE[at])) {
    return gfxPassRefuse()
  }
  // A whole array is never cut up. sendVertices copies only past one window.
  const part: boolean = count < floats && count <= PART_FLOATS
  const sent: boolean = part ? writePart(mesh, to, data, count) : sendVertices(mesh, to, data, count)
  return sent || gfxPassRefuse()
}

/**
 * Sets float `index` of the block every draw of the frame reads at binding
 * 7, `array<vec4<f32>, 64>`. The runner writes the block once, before the
 * frame's passes, so a value set after a draw reaches that draw too. It
 * keeps its floats from frame to frame.
 *
 * @param index the float, 0 to 255
 * @param value its value
 * @returns false for an index past 0 to 255, which sets nothing
 */
export const gfxFrameUniform = (index: i32, value: f64): boolean => {
  if (index < 0 || index >= GFX_FRAME_UNIFORM_FLOATS || index >= toI32(GFX_MESH_FRAME.length)) {
    return false
  }
  GFX_MESH_FRAME[index] = toF32(value)
  return true
}

/**
 * Draws `count` instances of a mesh into the open pass, reading instance
 * `first` of `GFX_MESH_INSTANCES` first.
 *
 * @param shader a shader of `gfxShaderFrom` with a vertex stride
 * @param mesh a mesh of `gfxMesh` or `gfxMeshMoving`
 * @param first the first instance's record, counted in the shader's `instanceStride`
 * @param count the instances, at least 1
 * @returns false, and the frame is not ready, for each other refusal of
 * `gfxDraw`, a shader with no vertex stride, a mesh neither of them declared,
 * a mesh with an index past its vertices at the shader's stride, or instances
 * past `GFX_MESH_INSTANCES`
 */
export const gfxDrawMesh = (shader: i32, mesh: i32, first: i32, count: i32): boolean => {
  if (shader < 0 || shader >= GFX_MAX_SHADERS || mesh < 0 || mesh >= GFX_MAX_MESHES) {
    return gfxPassRefuse()
  }
  if (toF64(mesh) >= GFX_PASS_STATE[GFX_PASS_MESHES_AT]) {
    return gfxPassRefuse()
  }
  if (first < 0 || first > GFX_MAX_INSTANCES || count < 1 || count > GFX_MAX_INSTANCES) {
    return gfxPassRefuse()
  }
  const layout: i32 = shader * GFX_SHADER_INTS + GFX_SHADER_LAYOUT_AT
  const at: i32 = mesh * GFX_MESH_INTS
  if (layout + 1 >= toI32(GFX_PASS_SHADERS.length) || at + 3 >= toI32(GFX_MESH_TABLE.length)) {
    return gfxPassRefuse()
  }
  if (GFX_MESH_TABLE[at + 3] < MESH_FIXED) {
    return gfxPassRefuse()
  }
  // In f64, where neither product can overflow.
  const vertexFloats: f64 = toF64(GFX_PASS_SHADERS[layout]) / 4.0
  if ((toF64(GFX_MESH_TABLE[at + 2]) + 1.0) * vertexFloats > toF64(GFX_MESH_TABLE[at])) {
    return gfxPassRefuse()
  }
  const floats: f64 = ((toF64(first) + toF64(count)) * toF64(GFX_PASS_SHADERS[layout + 1])) / 4.0
  if (floats > toF64(GFX_MESH_INSTANCES.length)) {
    return gfxPassRefuse()
  }
  if (!gfxPassDraw(GFX_OP_MESH, shader, mesh, count, first)) {
    return false
  }
  if (floats > GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT]) {
    GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT] = floats
  }
  return true
}
