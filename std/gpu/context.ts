// WP89 S5: the GPU a program draws with. `GpuContext` owns the window, the
// WebGPU instance, the adapter, the device and the surface, each opened from
// the field before it, and closes them in the reverse of that order with
// `using`. Everything std/gpu opens on a device borrows the `GpuContext` it was
// opened on, so `using` closes it before the device. A lost device is a value:
// `endFrame` answers it as an `Err`, as docs/wp89-gfx.md §2.3 sets out.
import {
  NISHGFX_ERROR_DEVICE_LOST,
  NISHGFX_ERROR_NONE,
  NishGfxAdapter,
  NishGfxDevice,
  NishGfxInstance,
  NishGfxSurface,
  NishGfxWindow,
  nishgfx_adapter_release,
  nishgfx_adapter_request,
  nishgfx_device_lost,
  nishgfx_device_release,
  nishgfx_device_request,
  nishgfx_error_next,
  nishgfx_events_dropped,
  nishgfx_events_poll,
  nishgfx_instance_create,
  nishgfx_instance_error_next,
  nishgfx_instance_release,
  nishgfx_surface_configure,
  nishgfx_surface_create,
  nishgfx_surface_format,
  nishgfx_surface_present,
  nishgfx_surface_release,
  nishgfx_window_create,
  nishgfx_window_release,
} from "nish/gpu/sys"

/** A GPU error's kind: the device refused a call it was given. */
export const GPU_ERROR_VALIDATION: i32 = 1
/** A GPU error's kind: the device ran out of memory. */
export const GPU_ERROR_OUT_OF_MEMORY: i32 = 2
/** A GPU error's kind: the device failed inside wgpu-native. */
export const GPU_ERROR_INTERNAL: i32 = 3
/** A GPU error's kind: the device is lost, and nothing opened on it draws again. */
export const GPU_ERROR_DEVICE_LOST: i32 = 4
/** A GPU error's kind: std/gpu refused the call before the device saw it. */
export const GPU_ERROR_USAGE: i32 = 5

/** The WGPUTextureFormat an offscreen target draws in: RGBA8Unorm. */
export const GPU_FORMAT_RGBA8: i32 = 0x16
/** The WGPUTextureFormat of a texture whose bytes are sRGB: RGBA8UnormSrgb. A shader reads and writes it in linear light. */
export const GPU_FORMAT_RGBA8_SRGB: i32 = 0x17
/** One byte a pixel, which a shader reads as red: what `createAlphaTexture` opens. */
export const GPU_FORMAT_R8: i32 = 0x01

// Each handle's type, named so the wasm32 twin (context.wasm32.ts), which
// holds a page's HostHandle where this holds a shim pointer, spells every
// field the same: an importer reads one class on both targets.
type GpuWindowRef = NishGfxWindow | null
type GpuInstanceRef = NishGfxInstance | null
type GpuAdapterRef = NishGfxAdapter | null
type GpuDeviceRef = NishGfxDevice | null
type GpuSurfaceRef = NishGfxSurface | null

/** The bytes an error message is drained into: NISHGFX_ERROR_MESSAGE_MAX and its NUL. */
const MESSAGE_CAP: i32 = 256

/** An error a std/gpu call answers, or one the device queued. */
export class GpuError {
  /** What failed: a `GPU_ERROR_*` value. */
  kind: i32
  /** What the device, or std/gpu, said about it. */
  message: string
  /**
   * An error of `kind` that says `message`.
   *
   * @param kind a `GPU_ERROR_*` value
   * @param message what failed
   */
  constructor(kind: i32, message: string) {
    this.kind = kind
    this.message = message
  }
}

/** The text of a NUL-terminated message the shim drained into `msg`. */
const messageOf = (msg: u8[]): string => {
  let end = 0
  while (end < msg.length && msg[end] !== 0) {
    end++
  }
  // Always true, but it is the range proof a --deny-panics caller needs.
  return end <= msg.length ? String.fromBytes(msg, 0, end) : ""
}

/**
 * A window (or none, offscreen), the WebGPU instance, adapter and device, and
 * the surface that presents into the window. Open one with `openGpu` or
 * `openOffscreenGpu` and `using`; the surface closes first and the window last.
 */
export class GpuContext {
  /** @internal Read by std/gpu. The window, or null offscreen. */
  readonly window: GpuWindowRef
  /** @internal Read by std/gpu. */
  readonly instance: GpuInstanceRef
  /** @internal Read by std/gpu. */
  readonly adapter: GpuAdapterRef
  /** @internal Read by std/gpu. */
  readonly device: GpuDeviceRef
  /** @internal Read by std/gpu. The window's surface, or null offscreen. */
  readonly surface: GpuSurfaceRef
  /** The width in pixels a frame is drawn at. */
  width: u32
  /** The height in pixels a frame is drawn at. */
  height: u32
  /** Whether a frame waits for the display. */
  vsync: boolean
  /** Whether it was opened with a window: its frames present, never read back. */
  windowed: boolean
  /** Whether the surface took the last size it was given. */
  configured: boolean

  /**
   * Opens the window when `windowed`, then the instance, an adapter, its
   * device and, windowed, the window's surface, each from the one before.
   * `openGpu` and `openOffscreenGpu` call it and say what did not open.
   *
   * @param title the window's title
   * @param width the width in pixels
   * @param height the height in pixels
   * @param windowed whether to open a window and its surface
   * @param vsync whether a frame waits for the display
   */
  constructor(title: string, width: u32, height: u32, windowed: boolean, vsync: boolean) {
    // The factories refuse a title with a NUL in it; the search is the proof
    // that leaves the window's open no ffi-nul panic site.
    this.window = windowed && title.indexOf("\u0000") < 0 ? nishgfx_window_create(title, width, height) : null
    this.instance = nishgfx_instance_create()
    const i = this.instance
    this.adapter = i !== null ? nishgfx_adapter_request(i, null, 0) : null
    const a = this.adapter
    this.device = i !== null && a !== null ? nishgfx_device_request(i, a) : null
    const w = this.window
    this.surface = i !== null && w !== null ? nishgfx_surface_create(i, w) : null
    this.width = width
    this.height = height
    this.vsync = vsync
    this.windowed = windowed
    const d = this.device
    const s = this.surface
    this.configured =
      s !== null &&
      a !== null &&
      d !== null &&
      nishgfx_surface_configure(s, a, d, width, height, vsync ? 1 : 0) === 0
  }

  /**
   * Whether it is ready to draw: a device, and windowed a window whose
   * surface is configured.
   *
   * @returns true when a frame can be drawn
   */
  ready(): boolean {
    const d = this.device
    if (d === null) {
      return false
    }
    // A window that did not open leaves no surface, and so no configured one.
    return !this.windowed || this.configured
  }

  /**
   * Whether the device is lost. Nothing opened on a lost device draws again;
   * close it and open another `GpuContext`.
   *
   * @returns true once the device is lost, and when it never opened
   */
  lost(): boolean {
    const d = this.device
    if (d === null) {
      return true
    }
    return nishgfx_device_lost(d) !== 0
  }

  /**
   * The format a render pipeline that draws into this context's frames writes.
   *
   * @returns the surface's WGPUTextureFormat, or `GPU_FORMAT_RGBA8` offscreen
   */
  colorFormat(): u32 {
    const s = this.surface
    if (s === null) {
      return toU32(GPU_FORMAT_RGBA8)
    }
    return nishgfx_surface_format(s)
  }

  /**
   * The oldest error the device or the instance queued, taken off its queue.
   *
   * @returns the error, or null when none is queued
   */
  nextError(): GpuError | null {
    const msg = new Array<u8>(MESSAGE_CAP)
    const d = this.device
    if (d !== null) {
      const kind = nishgfx_error_next(d, msg, toU64(msg.length))
      if (kind !== NISHGFX_ERROR_NONE) {
        return new GpuError(kind, messageOf(msg))
      }
    }
    const i = this.instance
    if (i !== null) {
      const kind = nishgfx_instance_error_next(i, msg, toU64(msg.length))
      if (kind !== NISHGFX_ERROR_NONE) {
        return new GpuError(kind, messageOf(msg))
      }
    }
    return null
  }

  /**
   * Moves the window's pending events into its queue. Windowed, call it once
   * a frame, or the window stops answering its desktop.
   *
   * @returns how many events were queued, or 0 offscreen
   */
  poll(): u32 {
    const w = this.window
    if (w === null) {
      return 0
    }
    return nishgfx_events_poll(w)
  }

  /**
   * How many events found the window's queue full and were dropped.
   *
   * @returns the count since the window opened, or 0 offscreen
   */
  eventsDropped(): u32 {
    const w = this.window
    if (w === null) {
      return 0
    }
    return nishgfx_events_dropped(w)
  }

  /**
   * Draws later frames at `width` x `height`: windowed, the surface is
   * configured again, as a window's resize event asks.
   *
   * @param width the width in pixels, above 0
   * @param height the height in pixels, above 0
   * @returns Ok, or an Err for a side below 1 or a surface that refused the size
   */
  resize(width: i32, height: i32): Result<boolean, GpuError> {
    if (width <= 0 || height <= 0) {
      return Err(new GpuError(GPU_ERROR_USAGE, "a frame's sides are above 0"))
    }
    this.width = toU32(width)
    this.height = toU32(height)
    const s = this.surface
    const a = this.adapter
    const d = this.device
    if (s === null || a === null || d === null) {
      return Ok(true)
    }
    this.configured = nishgfx_surface_configure(s, a, d, this.width, this.height, this.vsync ? 1 : 0) === 0
    if (!this.configured) {
      return Err(new GpuError(GPU_ERROR_USAGE, "the surface refused the size"))
    }
    return Ok(true)
  }

  /**
   * Ends a frame: presents it windowed, then drains the device's errors. Call
   * it after the frame's `RenderPass` has closed.
   *
   * @returns Ok(true), or an Err for a lost device (its message is the
   * loss's) or else the first error the frame queued; every queued error is
   * drained either way
   */
  endFrame(): Result<boolean, GpuError> {
    const s = this.surface
    if (s !== null) {
      nishgfx_surface_present(s)
    }
    const d = this.device
    if (d === null) {
      return Err(new GpuError(GPU_ERROR_DEVICE_LOST, "no device"))
    }
    let first: GpuError | null = null
    const msg = new Array<u8>(MESSAGE_CAP)
    let kind = nishgfx_error_next(d, msg, toU64(msg.length))
    while (kind !== NISHGFX_ERROR_NONE) {
      if (kind === NISHGFX_ERROR_DEVICE_LOST || first === null) {
        first = new GpuError(kind, messageOf(msg))
      }
      kind = nishgfx_error_next(d, msg, toU64(msg.length))
    }
    if (nishgfx_device_lost(d) !== 0) {
      return Err(
        first !== null && first.kind === GPU_ERROR_DEVICE_LOST
          ? first
          : new GpuError(GPU_ERROR_DEVICE_LOST, "the device is lost")
      )
    }
    if (first !== null) {
      return Err(first)
    }
    return Ok(true)
  }

  /**
   * Closes the surface, the device, the adapter, the instance and the
   * window, in that order: what `using` calls when the block ends.
   */
  [Symbol.dispose](): void {
    const s = this.surface
    if (s !== null) {
      nishgfx_surface_release(s)
    }
    const d = this.device
    if (d !== null) {
      nishgfx_device_release(d)
    }
    const a = this.adapter
    if (a !== null) {
      nishgfx_adapter_release(a)
    }
    const i = this.instance
    if (i !== null) {
      nishgfx_instance_release(i)
    }
    const w = this.window
    if (w !== null) {
      nishgfx_window_release(w)
    }
  }
}

/**
 * Opens a window of `width` x `height` pixels and the GPU that draws into it.
 *
 * @param title the window's title
 * @param width the width in pixels, above 0
 * @param height the height in pixels, above 0
 * @param vsync whether a frame waits for the display
 * @returns the context, or an Err for a side below 1 or a NUL in the title; check
 * `ready()` for the rest
 */
export const openGpu = (
  title: string,
  width: i32,
  height: i32,
  vsync: boolean
): Result<GpuContext, GpuError> => {
  if (width <= 0 || height <= 0) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a window's sides are above 0"))
  }
  if (title.indexOf("\u0000") >= 0) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a window's title holds no NUL byte"))
  }
  return Ok(new GpuContext(title, toU32(width), toU32(height), true, vsync))
}

/**
 * Opens a GPU with no window, to draw into offscreen targets.
 *
 * @param width the width in pixels a target is drawn at, above 0
 * @param height the height in pixels, above 0
 * @returns the context, or an Err for a side below 1; check `ready()` for the rest
 */
export const openOffscreenGpu = (width: i32, height: i32): Result<GpuContext, GpuError> => {
  if (width <= 0 || height <= 0) {
    return Err(new GpuError(GPU_ERROR_USAGE, "a target's sides are above 0"))
  }
  return Ok(new GpuContext("", toU32(width), toU32(height), false, false))
}
