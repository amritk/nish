// #3331: a std/ module that another std/ module reaches by a relative import
// is package `nish`, with its `std/...` name, as through a `nish/` specifier.
// This program imports nish/gpu/context and nish/gpu/frame and nothing else of
// nish/gpu. std/ spells every sibling import `nish/gpu/...` (#3368), so this
// case reaches no relative one itself: the tests/run.js check "std_relative_import:
// a std/ module's relative import of a sibling twin stays in package nish" puts
// `./buffer.wasm32` back in a copied package's frame twin and compiles this
// program against it. In the root package buffer's `createBuffer` would collide
// with this program's; as package `nish` the program's one refusal is its own
// `bump`, the refusal it gets with every import spelled `nish/`, and no other.
import { GpuContext, GpuError, openGpu } from "nish/gpu/context"
import { beginFrame, createRenderTarget } from "nish/gpu/frame"

/** Clears one frame of `gpu`'s canvas. */
const draw = (gpu: GpuContext): Result<boolean, GpuError> => {
  using target = createRenderTarget(gpu).orReturn()
  {
    using pass = beginFrame(gpu, target, 0.0, 0.0, 0.0, 1.0).orReturn()
    pass.draw(3, 1).orReturn()
  }
  gpu.endFrame().orReturn()
  return Ok(true)
}

/** Opens the page's canvas and clears it; the Ok is the status. */
const drawPage = (): Result<i32, GpuError> => {
  using gpu = openGpu("clear", 8, 8, true).orReturn()
  draw(gpu).orReturn()
  return Ok(0)
}

/**
 * Clears the page's canvas.
 *
 * @returns 0 cleared, 2 when a call answered an error
 */
export const run = (): i32 => {
  return drawPage().unwrapOr(2)
}

/**
 * The name std/gpu/buffer.wasm32.ts exports too.
 *
 * @returns 7
 */
export const createBuffer = (): i32 => {
  return 7
}

export const main = (): i32 => {
  return createBuffer()
}

/**
 * One more than `n`: a panic site of this program's own, so its refusal is
 * the compile's only diagnostic.
 *
 * @param n the count
 * @returns n + 1
 */
export const bump = (n: i32): i32 => {
  return n + 1
}
