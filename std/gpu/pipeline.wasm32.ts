// WP89 S7: pipeline.ts for a page. The wasm32 build compiles this file in
// its place, and it builds through nish/gpu/web, whose functions
// runtime/page-gpu.mjs gives the module. A pipeline's attributes cross in
// one window of three words each, so the page builds the descriptor in one
// call. It imports its sibling twin by path, so TypeScript reads the page's
// `GpuContext` here, as the wasm32 build does.
import {
  GpuContext,
  GpuError,
  GPU_ERROR_DEVICE_LOST,
  GPU_ERROR_USAGE,
  GPU_FORMAT_RGBA8,
  GPU_FORMAT_RGBA8_SRGB,
} from "./context.wasm32"
import {
  GpuHostComputePipeline,
  GpuHostPipeline,
  GpuHostShader,
  gpuComputePipelineCreate,
  gpuComputePipelineRelease,
  gpuPipelineCreate,
  gpuPipelineRelease,
  gpuShaderCreate,
  gpuShaderRelease,
} from "nish/gpu/web"

/** A vertex attribute's format: two f32s (WGPUVertexFormat_Float32x2). */
export const GPU_VERTEX_F32X2: i32 = 0x1d
/** A vertex attribute's format: three f32s (WGPUVertexFormat_Float32x3). */
export const GPU_VERTEX_F32X3: i32 = 0x1e
/** A vertex attribute's format: four f32s (WGPUVertexFormat_Float32x4). */
export const GPU_VERTEX_F32X4: i32 = 0x1f

/** A pipeline draws each vertex as a point (WGPUPrimitiveTopology_PointList). */
export const GPU_TOPOLOGY_POINTS: i32 = 1
/** A pipeline draws each two vertices as a line (WGPUPrimitiveTopology_LineList). */
export const GPU_TOPOLOGY_LINES: i32 = 2
/** A pipeline draws each three vertices as a triangle (WGPUPrimitiveTopology_TriangleList), the default. */
export const GPU_TOPOLOGY_TRIANGLES: i32 = 4
/** A pipeline draws a strip of triangles (WGPUPrimitiveTopology_TriangleStrip). */
export const GPU_TOPOLOGY_TRIANGLE_STRIP: i32 = 5

/** A pipeline writes its colour over what is there, the default. */
export const GPU_BLEND_NONE: i32 = 0
/** A pipeline blends its colour over what is there by its alpha. */
export const GPU_BLEND_ALPHA: i32 = 1

/** A pipeline's vertex buffer advances once a vertex, the default. */
export const GPU_STEP_VERTEX: i32 = 1
/** A pipeline's vertex buffer advances once an instance: what `perInstance()` sets. */
export const GPU_STEP_INSTANCE: i32 = 2

/** The most vertex attributes a pipeline takes: the shim's NISHGFX_MAX_ATTRIBUTES. */
export const GPU_MAX_ATTRIBUTES: i32 = 16

// The page's handles, spelled as pipeline.ts spells its pointers'.
type GpuShaderRef = GpuHostShader
type GpuPipelineRef = GpuHostPipeline
type GpuComputePipelineRef = GpuHostComputePipeline

/** The longest vertex stride `createRenderPipeline` takes: WebGPU's `maxVertexBufferArrayStride`. */
const MAX_STRIDE: i32 = 2048

/** Whether `s` is a name C can read whole: not empty, with no NUL byte. */
const isEntryName = (s: string): boolean => s.length > 0 && s.indexOf("\u0000") < 0

/**
 * A WGSL module compiled on a device. Open one with `createShaderModule` and
 * `using`, after the `GpuContext` it borrows. A WGSL error is the device's:
 * `endFrame` or `nextError` reports it.
 */
export class ShaderModule {
  /** @internal Read by std/gpu. */
  readonly shader: GpuShaderRef

  /**
   * Compiles `wgsl` on `gpu`'s device. `createShaderModule` calls it once it
   * has checked the text.
   *
   * @param gpu the context whose device compiles it
   * @param wgsl the module's WGSL text, with no NUL byte
   */
  constructor(gpu: GpuContext, wgsl: string) {
    // The page answers 0 for a device of 0; a WGSL error is queued on the
    // device, as natively.
    const d = gpu.device
    this.shader = gpuShaderCreate(d, wgsl)
  }

  /**
   * Whether the device gave it a module.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const s = this.shader
    return s !== 0
  }

  /** Releases the module: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const s = this.shader
    if (s !== 0) {
      gpuShaderRelease(s)
    }
  }
}

/**
 * Compiles a WGSL module on `gpu`'s device.
 *
 * @param gpu the context whose device compiles it
 * @param wgsl the module's WGSL text
 * @returns the module, or an Err for a lost device or a NUL in the text
 */
export const createShaderModule = (gpu: GpuContext, wgsl: string): Result<ShaderModule, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (wgsl.indexOf("\u0000") >= 0) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a shader's WGSL holds no NUL byte"))
  }
  return Ok(new ShaderModule(gpu, wgsl))
}

/**
 * What a render pipeline draws with: its two entry points, its vertex
 * layout, its topology and its blend. One vertex buffer, in slot 0, feeds
 * every attribute.
 */
export class RenderPipelineBuilder {
  /** The vertex stage's entry point in the module. */
  vertexEntry: string
  /** The fragment stage's entry point in the module. */
  fragmentEntry: string
  /** The bytes from one vertex to the next. */
  stride: i32
  /** The `GPU_TOPOLOGY_*` value it draws with. */
  topology: i32
  /** The `GPU_BLEND_*` value it writes with. */
  blend: i32
  /** The `GPU_STEP_*` value its vertex buffer advances by. */
  step: i32
  /**
   * The `GPU_FORMAT_*` value it writes: a `RenderTexture`'s, for a pass that
   * draws into one. 0, the default, writes the context's frames' format.
   */
  colorFormat: i32
  /** @internal Each attribute's `GPU_VERTEX_*` format. */
  formats: i32[]
  /** @internal Each attribute's byte offset in a vertex. */
  offsets: i32[]
  /** @internal Each attribute's `@location` in the vertex stage. */
  locations: i32[]

  /**
   * A pipeline of the two entry points that draws triangles with no blend,
   * from vertices `stride` bytes apart with no attributes yet.
   *
   * @param vertexEntry the vertex stage's entry point
   * @param fragmentEntry the fragment stage's entry point
   * @param stride the bytes from one vertex to the next, a multiple of 4
   */
  constructor(vertexEntry: string, fragmentEntry: string, stride: i32) {
    this.vertexEntry = vertexEntry
    this.fragmentEntry = fragmentEntry
    this.stride = stride
    this.topology = GPU_TOPOLOGY_TRIANGLES
    this.blend = GPU_BLEND_NONE
    this.step = GPU_STEP_VERTEX
    this.colorFormat = 0
    this.formats = []
    this.offsets = []
    this.locations = []
  }

  /**
   * Adds a vertex attribute.
   *
   * @param format a `GPU_VERTEX_*` value
   * @param offset its byte offset in a vertex, a multiple of 4
   * @param location its `@location` in the vertex stage
   */
  attribute(format: i32, offset: i32, location: i32): void {
    this.formats.push(format)
    this.offsets.push(offset)
    this.locations.push(location)
  }

  /**
   * Makes the vertex buffer advance once an instance rather than once a
   * vertex: each instance reads the next record, and every vertex of that
   * instance reads the same one. The vertex stage tells its vertices apart by
   * `@builtin(vertex_index)`.
   */
  perInstance(): void {
    this.step = GPU_STEP_INSTANCE
  }
}

/** The bytes a vertex attribute of format `f` takes, or 0 for no `GPU_VERTEX_*` value. */
const formatBytes = (f: i32): i32 => {
  if (f === GPU_VERTEX_F32X2) {
    return 8
  }
  if (f === GPU_VERTEX_F32X3) {
    return 12
  }
  if (f === GPU_VERTEX_F32X4) {
    return 16
  }
  return 0
}

/** Why `b` cannot be a pipeline, or "" when it can. */
const builderProblem = (b: RenderPipelineBuilder): string => {
  if (!isEntryName(b.vertexEntry) || !isEntryName(b.fragmentEntry)) {
    return "an entry point is a name with no NUL byte"
  }
  const stride = b.stride
  if (stride < 0 || stride > MAX_STRIDE || stride % 4 !== 0) {
    return "a stride is a multiple of 4 from 0 to 2048"
  }
  if (
    b.topology !== GPU_TOPOLOGY_POINTS &&
    b.topology !== GPU_TOPOLOGY_LINES &&
    b.topology !== GPU_TOPOLOGY_TRIANGLES &&
    b.topology !== GPU_TOPOLOGY_TRIANGLE_STRIP
  ) {
    return "a topology is a GPU_TOPOLOGY_* value"
  }
  if (b.blend !== GPU_BLEND_NONE && b.blend !== GPU_BLEND_ALPHA) {
    return "a blend is a GPU_BLEND_* value"
  }
  if (b.step !== GPU_STEP_VERTEX && b.step !== GPU_STEP_INSTANCE) {
    return "a step is a GPU_STEP_* value"
  }
  if (b.colorFormat !== 0 && b.colorFormat !== GPU_FORMAT_RGBA8 && b.colorFormat !== GPU_FORMAT_RGBA8_SRGB) {
    return "a colour format is 0, GPU_FORMAT_RGBA8 or GPU_FORMAT_RGBA8_SRGB"
  }
  const n: i32 = toI32(b.formats.length)
  if (n > GPU_MAX_ATTRIBUTES || toI32(b.offsets.length) !== n || toI32(b.locations.length) !== n) {
    return "a pipeline takes at most GPU_MAX_ATTRIBUTES attributes"
  }
  // The lengths are equal by the test above; the loop reads all three so that
  // each index is proven in range.
  for (let i = 0; i < b.formats.length && i < b.offsets.length && i < b.locations.length; i++) {
    const f = b.formats[i]
    const size = formatBytes(f)
    const at = b.offsets[i]
    if (size === 0) {
      return "an attribute's format is a GPU_VERTEX_* value"
    }
    if (at < 0 || at > stride || at % 4 !== 0) {
      return "an attribute lies inside its vertex, at a multiple of 4"
    }
    if (size > stride - at) {
      return "an attribute lies inside its vertex, at a multiple of 4"
    }
    if (b.locations[i] < 0 || b.locations[i] >= GPU_MAX_ATTRIBUTES) {
      return "an attribute's location is 0 to 15"
    }
  }
  return ""
}

/**
 * A render pipeline: a shader module's two stages, its vertex layout and one
 * colour target in its `GpuContext`'s format. Open one with
 * `createRenderPipeline` and `using`, after the context and the module.
 */
export class RenderPipeline {
  /** @internal Read by std/gpu. */
  readonly pipeline: GpuPipelineRef

  /**
   * Builds the pipeline `b` describes from `shader` on `gpu`'s device.
   * `createRenderPipeline` calls it once it has checked `b`.
   *
   * @param gpu the context whose device builds it, and whose frames it draws into
   * @param shader the module its stages are in
   * @param b what it draws with
   */
  constructor(gpu: GpuContext, shader: ShaderModule, b: RenderPipelineBuilder) {
    const words: i32[] = []
    for (let i = 0; i < b.formats.length && i < b.offsets.length && i < b.locations.length; i++) {
      // Read before the pushes: a push to an `i32[]` may be to one of these.
      const f = b.formats[i]
      const at = b.offsets[i]
      const loc = b.locations[i]
      words.push(f)
      words.push(at)
      words.push(loc)
    }
    // The page answers 0 for a device or shader of 0, and for an entry name,
    // stride, topology, blend, step or attribute it would refuse.
    const d = gpu.device
    const s = shader.shader
    this.pipeline = gpuPipelineCreate(
      d,
      s,
      b.vertexEntry,
      b.fragmentEntry,
      b.colorFormat !== 0 ? toU32(b.colorFormat) : gpu.colorFormat(),
      toU32(b.stride),
      toU32(b.topology),
      toU32(b.blend),
      toU32(b.step),
      words,
      0,
      toU32(words.length)
    )
  }

  /**
   * Whether the device gave it a pipeline.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const p = this.pipeline
    return p !== 0
  }

  /** Releases the pipeline: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pipeline
    if (p !== 0) {
      gpuPipelineRelease(p)
    }
  }
}

/**
 * Builds a render pipeline from `shader` as `b` describes it, drawing into
 * `gpu`'s frames.
 *
 * @param gpu the context whose device builds it
 * @param shader the module its stages are in
 * @param b what it draws with
 * @returns the pipeline, or an Err for a lost device or a builder whose
 * entry names, stride, topology, blend, step or attributes are out of range
 */
export const createRenderPipeline = (
  gpu: GpuContext,
  shader: ShaderModule,
  b: RenderPipelineBuilder
): Result<RenderPipeline, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (!shader.ready()) {
    return Err(new GpuError(GPU_ERROR_USAGE, "the shader module did not compile"))
  }
  const problem = builderProblem(b)
  if (problem !== "") {
    return Err(new GpuError(GPU_ERROR_USAGE, problem))
  }
  return Ok(new RenderPipeline(gpu, shader, b))
}

/**
 * A compute pipeline: one `@compute` entry point of a shader module, with the
 * layout the device reads from it. Open one with `createComputePipeline` and
 * `using`, after the context and the module.
 */
export class ComputePipeline {
  /** @internal Read by std/gpu. */
  readonly pipeline: GpuComputePipelineRef

  /**
   * Builds the pipeline from `entry` in `shader` on `gpu`'s device.
   * `createComputePipeline` calls it once it has checked the name.
   *
   * @param gpu the context whose device builds it
   * @param shader the module its entry point is in
   * @param entry the `@compute` function's name
   */
  constructor(gpu: GpuContext, shader: ShaderModule, entry: string) {
    const d = gpu.device
    const s = shader.shader
    // The page answers 0 for a device or shader of 0, and for an entry name
    // it would refuse.
    this.pipeline = gpuComputePipelineCreate(d, s, entry)
  }

  /**
   * Whether the device gave it a pipeline.
   *
   * @returns false when the device refused it
   */
  ready(): boolean {
    const p = this.pipeline
    return p !== 0
  }

  /** Releases the pipeline: what `using` calls when the block ends. */
  [Symbol.dispose](): void {
    const p = this.pipeline
    if (p !== 0) {
      gpuComputePipelineRelease(p)
    }
  }
}

/**
 * Builds a compute pipeline from the `@compute` function `entry` in `shader`.
 *
 * @param gpu the context whose device builds it
 * @param shader the module its entry point is in
 * @param entry the `@compute` function's name
 * @returns the pipeline, or an Err for a lost device, a module that did not
 * compile or an entry name that is empty or holds a NUL byte
 */
export const createComputePipeline = (
  gpu: GpuContext,
  shader: ShaderModule,
  entry: string
): Result<ComputePipeline, GpuError> => {
  if (gpu.lost()) {
    return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost"))
  }
  if (!shader.ready()) {
    return Err(new GpuError(GPU_ERROR_USAGE, "the shader module did not compile"))
  }
  if (!isEntryName(entry)) {
    return Err(new GpuError(GPU_ERROR_USAGE, "an entry point is a name with no NUL byte"))
  }
  return Ok(new ComputePipeline(gpu, shader, entry))
}
