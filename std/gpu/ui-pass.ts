/**
 * `nish/gpu/ui-pass` — draws the quads that `nish/ui/paint-gpu` leaves in
 * `nish/ui/ui-shader`, in a native window. The runner of `nish/gfx` holds one
 * `UiPass` and calls it in each frame, so a program has no need to import this.
 */
// Only this module names both the storage and the device, so a painter links no
// graphics library. In a browser `runtime/page-gfx-ui.mjs` is its counterpart: a change
// to the order or the checks here is made there too.
import { GpuContext, GPU_FORMAT_RGBA8 } from "nish/gpu/context"
import { RenderTarget } from "nish/gpu/frame"
import {
  NishGfxView,
  nishgfx_offscreen_view,
  nishgfx_surface_acquire,
  nishgfx_ui_begin,
  nishgfx_ui_draw,
  nishgfx_ui_open,
  nishgfx_ui_texture,
  nishgfx_ui_texture_write,
} from "nish/gpu/sys"
import {
  UI_BATCHES,
  UI_CLIP,
  UI_CLIPS,
  UI_GPU,
  UI_GPU_BACKDROP,
  UI_GPU_BATCHES,
  UI_GPU_BATCH_COUNT,
  UI_GPU_BYTES,
  UI_GPU_CLIPS,
  UI_GPU_CLIP_COUNT,
  UI_GPU_EDITION,
  UI_GPU_QUADS,
  UI_GPU_QUAD_COUNT,
  UI_GPU_READY,
  UI_GPU_SHADER,
  UI_GPU_SHOW,
  UI_GPU_TEXTURES,
  UI_GPU_UPLOADS,
  UI_GPU_UPLOAD_COUNT,
  UI_QUADS,
  UI_UPLOADS,
} from "nish/ui/ui-shader"

// These three take module storage, which `nish c-import` has no type for, so they are
// not in nish-gfx.h and `nish/gpu/sys` does not declare them.
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_ui_quads(data: Float32Array, len: u64, quads: u32): i32
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_ui_frame(data: Float32Array, len: u64, floats: u32): i32
// biome-ignore lint/style/useNamingConvention: the C symbol's own name
declare function nishgfx_ui_batches(batches: Int32Array, len: u64, count: u32): i32

// WGPUTextureFormat_BGRA8Unorm, which a window's surface has and no target is made in.
const BGRA8: i32 = 0x1b

// `n` when it is 0 to `most`, and 0 otherwise.
const within = (n: i32, most: i32): i32 => (n < 0 || n > most ? 0 : n)

const larger = (n: i32): i32 => (n > 0 ? n : 0)

// The functions below take the storage they lend, because the compiler holds a count
// against the length of a parameter and not of module storage. They act on the device
// that `nishgfx_ui_begin` named last.
const start = (bytes: u8[], used: i32, format: i32): boolean => {
  const frame = toU32((UI_CLIPS * UI_CLIP + 4) * 4)
  return nishgfx_ui_open(bytes, toU64(bytes.length), toU64(used), toU32(format), toU32(UI_QUADS), frame) === 0
}

// `at` is where the part starts in `UI_GPU_UPLOADS`, and `across` its width. A texture or
// a place below 0 is a number past every texture as a `u32`, and the shim writes nothing.
const writePart = (bytes: u8[], at: integer<0, 6138>, across: i32): void => {
  const slot = toU32(UI_GPU_UPLOADS[at])
  const x = toU32(UI_GPU_UPLOADS[at + 1])
  const y = toU32(UI_GPU_UPLOADS[at + 2])
  const down = toU32(larger(UI_GPU_UPLOADS[at + 4]))
  const begin = toU64(UI_GPU_UPLOADS[at + 5])
  nishgfx_ui_texture_write(slot, x, y, toU32(larger(across)), down, bytes, toU64(bytes.length), begin)
}

const writeQuads = (quads: Float32Array, count: i32): void => {
  nishgfx_ui_quads(quads, toU64(quads.length), toU32(count))
}

const writeFrame = (clips: Float32Array, floats: i32): void => {
  nishgfx_ui_frame(clips, toU64(clips.length), toU32(floats))
}

const writeBatches = (batches: Int32Array, count: i32): void => {
  nishgfx_ui_batches(batches, toU64(batches.length), toU32(count))
}

/**
 * The pass that draws what a `GpuPainter` left, on one device. A program makes one and
 * calls `open` at the start of each frame, before it draws.
 */
export class UiPass {
  // For each texture the generation that the device holds.
  private made: i32[] = new Array<i32>(16)
  private edition: i32 = 0

  /**
   * Starts a frame: says whether a `GpuPainter` may leave quads for it. Call it before
   * the program draws. The first device that asks gets the painter's shader, and no
   * later one does, because the textures that were filled went with the first.
   *
   * @param gpu - whose frame it is.
   * @param format - the `GPU_FORMAT_*` of the frame. Only one that is not sRGB blends as
   *   the CPU painter does.
   * @param isPlain - false for a frame that `submit` is not called for.
   */
  open(gpu: GpuContext, format: i32, isPlain: boolean): void {
    const d = gpu.device
    let isReady = false
    if (d !== null && isPlain && (format === GPU_FORMAT_RGBA8 || format === BGRA8)) {
      nishgfx_ui_begin(d)
      isReady = start(UI_GPU_BYTES, larger(UI_GPU[UI_GPU_SHADER]), format)
    }
    if (isReady) {
      UI_GPU[UI_GPU_SHADER] = 0
    }
    UI_GPU[UI_GPU_READY] = isReady ? 1 : 0
  }

  // Makes the textures that are to be made again, then writes the parts that wait.
  private write(gpu: GpuContext): void {
    const d = gpu.device
    if (d === null) {
      return
    }
    nishgfx_ui_begin(d)
    const { made } = this
    for (let i: i32 = 0; i < toI32(made.length) && i < 16; i++) {
      const at = i * 3
      const generation = UI_GPU_TEXTURES[at + 2]
      if (generation !== 0 && generation !== made[i]) {
        const across = toU32(larger(UI_GPU_TEXTURES[at]))
        const down = toU32(larger(UI_GPU_TEXTURES[at + 1]))
        if (nishgfx_ui_texture(toU32(i), across, down) === 0 && i < toI32(made.length)) {
          made[i] = generation
        }
      }
    }
    const count = within(UI_GPU[UI_GPU_UPLOAD_COUNT], UI_UPLOADS)
    for (let i: i32 = 0; i < count && i < 1024; i++) {
      const at = i * 6
      const across = UI_GPU_UPLOADS[at + 3]
      // A part without a width was for a texture that has been made again since.
      if (across > 0) {
        writePart(UI_GPU_BYTES, at, across)
      }
    }
    UI_GPU[UI_GPU_UPLOAD_COUNT] = 0
  }

  /**
   * Whether the painter left a frame to draw.
   *
   * @returns true until `submit` has drawn it.
   */
  hasFrame(): boolean {
    return UI_GPU[UI_GPU_READY] === 1 && UI_GPU[UI_GPU_SHOW] === 1
  }

  /**
   * Writes the textures the painter filled. Call it in a frame that `hasFrame` says has
   * nothing to draw: a large picture takes several frames to reach the device, which the
   * CPU painter draws.
   *
   * @param gpu - whose textures they are.
   */
  upload(gpu: GpuContext): void {
    if (UI_GPU[UI_GPU_READY] === 1 && UI_GPU[UI_GPU_UPLOAD_COUNT] !== 0) {
      this.write(gpu)
    }
  }

  /**
   * Draws the frame the painter left over the whole of a target, which it clears first.
   * On a window it takes the surface's texture for the frame, so what is drawn next is a
   * pass that keeps what the target holds.
   *
   * @param gpu - the context `open` was called with.
   * @param target - what to draw into.
   * @returns the draw calls it took, or -1 when there is no frame to draw or the window
   *   has no texture for one.
   */
  submit(gpu: GpuContext, target: RenderTarget): i32 {
    const d = gpu.device
    if (d === null || !this.hasFrame()) {
      return -1
    }
    this.write(gpu)
    UI_GPU[UI_GPU_SHOW] = 0
    if (this.edition !== UI_GPU[UI_GPU_EDITION]) {
      const quads = within(UI_GPU[UI_GPU_QUAD_COUNT], UI_QUADS)
      const clips = UI_GPU[UI_GPU_CLIP_COUNT]
      const floats: i32 = clips > 0 && clips <= UI_CLIPS ? clips * UI_CLIP + 4 : 4
      writeQuads(UI_GPU_QUADS, quads)
      writeFrame(UI_GPU_CLIPS, floats)
      this.edition = UI_GPU[UI_GPU_EDITION]
    }
    const batches = within(UI_GPU[UI_GPU_BATCH_COUNT], UI_BATCHES)
    const o = target.offscreen
    const s = gpu.surface
    const shown: NishGfxView | null = o === null && s !== null ? nishgfx_surface_acquire(s) : null
    const view: NishGfxView | null = o !== null ? nishgfx_offscreen_view(o) : shown
    if (view === null) {
      return -1
    }
    writeBatches(UI_GPU_BATCHES, batches)
    return nishgfx_ui_draw(d, view, toU32(UI_GPU[UI_GPU_BACKDROP] & 0xffffff))
  }
}
