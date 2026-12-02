/**
 * `nish/gfx/texture` — the textures a `nish/gfx` game's sprites sample:
 * RGBA pixels it hands over once, by number afterwards.
 *
 *     const ship = gfxAddTexture(pixels, 16, 16)   // 16 * 16 * 4 bytes, RGBA
 *     const s = new Sprite(ship, toF64(16), toF64(16))
 *
 * A module constant cannot hold an object, and the browser's page has no
 * other way into the program, so the pixels are module storage the runner
 * reads, on both targets: `GFX_TEXELS` holds every texture's pixels, one
 * `i32` each with red in its low byte (the bytes R, G, B, A in memory), and
 * `GFX_TEXTURES` says where each lies. A runner uploads a texture the first
 * frame it sees it, and again whenever its version moves. Texture 0 is
 * `GFX_TEXTURE_WHITE` (`nish/gfx/sprite`), which the runner opens itself, so
 * the first texture added is 1. The module is pure: no capability, no I/O.
 */

import { GFX_MAX_TEXTURES } from "nish/gfx/sprite"

/** The pixels every added texture shares, all told: a 1024 by 1024 atlas, or several smaller. */
export const GFX_MAX_TEXELS: i32 = 1048576

/** The words of a texture's entry in `GFX_TEXTURES`: its first texel, width, height and version. */
export const GFX_TEXTURE_WORDS: i32 = 4

/** Every added texture's pixels, one after another, red in the low byte. */
export const GFX_TEXELS = new Int32Array(1048576)

/**
 * The texture table: slot 0 the count of ids in use, 1 for the white texture
 * alone, then `GFX_TEXTURE_WORDS` words per id from id 0, the first texel,
 * width, height and version. The white texture's entry is all 0: the runner
 * makes its pixel itself.
 */
export const GFX_TEXTURES = new Int32Array(1 + 4 * 256)

/** The widest and tallest a texture may be, in pixels. */
export const GFX_MAX_TEXTURE_SIDE: i32 = 4096

/**
 * Adds a texture of `width` by `height` RGBA pixels, row by row from the top
 * left.
 *
 * @param rgba the pixels, 4 bytes each: red, green, blue, alpha
 * @param width its width in pixels, 1 to `GFX_MAX_TEXTURE_SIDE`
 * @param height its height in pixels, 1 to `GFX_MAX_TEXTURE_SIDE`
 * @returns its number for a `Sprite`, 1 or above, or -1 when a side is out
 * of range, `rgba` is not `width * height * 4` bytes, or the textures,
 * `GFX_MAX_TEXTURES` of them, or their pixels, `GFX_MAX_TEXELS`, are full
 */
export const gfxAddTexture = (rgba: u8[], width: i32, height: i32): i32 => {
  if (width < 1 || height < 1 || width > GFX_MAX_TEXTURE_SIDE || height > GFX_MAX_TEXTURE_SIDE) {
    return -1
  }
  const n: i32 = width * height
  if (n > GFX_MAX_TEXELS || toI32(rgba.length) !== n * 4) {
    return -1
  }
  const used: i32 = gfxTextureCount()
  if (used < 1 || used >= GFX_MAX_TEXTURES) {
    return -1
  }
  const first: i32 = gfxTexelsUsed(used)
  if (first < 0 || first > GFX_MAX_TEXELS - n) {
    return -1
  }
  const at: i32 = toI32(1) + GFX_TEXTURE_WORDS * used
  gfxPackTexels(rgba, first, n)
  GFX_TEXTURES[at] = first
  GFX_TEXTURES[at + 1] = width
  GFX_TEXTURES[at + 2] = height
  GFX_TEXTURES[at + 3] = 1
  GFX_TEXTURES[0] = used + 1
  return used
}

/**
 * Replaces an added texture's pixels, same size, so the runner uploads it
 * again before the next frame.
 *
 * @param id the number `gfxAddTexture` answered
 * @param rgba the pixels, as many bytes as the texture was added with
 * @returns false when `id` is not an added texture or `rgba` is the wrong size
 */
export const gfxUpdateTexture = (id: i32, rgba: u8[]): boolean => {
  if (id < 1 || id >= GFX_MAX_TEXTURES || id >= gfxTextureCount()) {
    return false
  }
  const at: i32 = toI32(1) + GFX_TEXTURE_WORDS * id
  const first: i32 = GFX_TEXTURES[at]
  const width: i32 = GFX_TEXTURES[at + 1]
  const height: i32 = GFX_TEXTURES[at + 2]
  if (width < 1 || height < 1 || width > GFX_MAX_TEXTURE_SIDE || height > GFX_MAX_TEXTURE_SIDE) {
    return false
  }
  const n: i32 = width * height
  if (toI32(rgba.length) !== n * 4) {
    return false
  }
  gfxPackTexels(rgba, first, n)
  const version: i32 = GFX_TEXTURES[at + 3]
  let next: i32 = 1
  if (version >= 1 && version < GFX_MAX_TEXTURE_VERSION) {
    next = version + 1
  }
  GFX_TEXTURES[at + 3] = next
  return true
}

/**
 * The textures in use, the white one among them.
 *
 * @returns 1 and above
 */
export const gfxTextureCount = (): i32 => {
  const n: i32 = GFX_TEXTURES[0]
  return n < 1 ? 1 : n
}

/** The highest version a texture reaches before it starts again from 1, still a change. */
const GFX_MAX_TEXTURE_VERSION: i32 = 1000000000

/** The texels the first `used` ids take, so where the next begins, or -1 for a damaged table. */
const gfxTexelsUsed = (used: i32): i32 => {
  if (used < 2 || used > GFX_MAX_TEXTURES) {
    return 0
  }
  const at: i32 = toI32(1) + GFX_TEXTURE_WORDS * (used - 1)
  const first: i32 = GFX_TEXTURES[at]
  const width: i32 = GFX_TEXTURES[at + 1]
  const height: i32 = GFX_TEXTURES[at + 2]
  if (first < 0 || first > GFX_MAX_TEXELS || width < 0 || height < 0) {
    return -1
  }
  if (width > GFX_MAX_TEXTURE_SIDE || height > GFX_MAX_TEXTURE_SIDE) {
    return -1
  }
  return first + width * height
}

/** Packs `n` RGBA pixels of `rgba` into `GFX_TEXELS` from `first`, red in the low byte. */
const gfxPackTexels = (rgba: u8[], first: i32, n: i32): void => {
  if (first < 0 || n < 0 || n > GFX_MAX_TEXELS || first > GFX_MAX_TEXELS) {
    return
  }
  for (let i: i32 = 0; i < n; i++) {
    const from: i32 = i * 4
    const to: i32 = first + i
    if (from + 3 >= toI32(rgba.length) || to >= GFX_MAX_TEXELS) {
      return
    }
    GFX_TEXELS[to] =
      toI32(rgba[from]) |
      (toI32(rgba[from + 1]) << 8) |
      (toI32(rgba[from + 2]) << 16) |
      (toI32(rgba[from + 3]) << 24)
  }
}
