/**
 * `nish/gfx/image` — images made from pixels the program holds, for any pass
 * or mesh draw to sample: textures, masks, a glyph atlas.
 *
 *     import { GfxImageDesc, gfxBindImage, gfxImage, gfxImageWrite } from "nish/gfx/image"
 *
 *     app.setup = (): void => {
 *       const walls = new GfxImageDesc(512, 512) // sRGB colour
 *       walls.layers = 2
 *       IDS[0] = gfxImage(walls)
 *       gfxImageWrite(IDS[0], 0, brick) // u8[], 4 bytes a pixel, read during the call
 *       gfxImageWrite(IDS[0], 1, plaster)
 *     }
 *     app.scene = (alpha: f64): void => {
 *       gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
 *       gfxBindImage(0, IDS[0]) // slot 0 is @binding(10)
 *       gfxDrawMesh(shader, mesh, 0, count)
 *     }
 *
 * An image is always an array of `layers` pictures of one size, so a shader
 * declares slot `s` as `@binding(10 + s) var walls: texture_2d_array<f32>`
 * and names the layer when it samples:
 * `textureSample(walls, repeating, uv, layer)`. The sampler at binding 14
 * (`@binding(14) var repeating: sampler`) is linear and repeats both ways,
 * so a `uv` past 1 starts the picture again; binding 0's stops at the edge. A
 * slot nothing was bound to reads one white pixel, and `gfxPass` unbinds all
 * four.
 *
 * An image also holds smaller copies of itself, each half the size of the one
 * before, down to 1 by 1. The GPU makes them from what was written, and both
 * samplers read the ones that fit the size a picture is drawn at, so it does
 * not shimmer in the distance. They cost a third more memory, up to twice as
 * much for an image one pixel high or wide, and `GfxImageDesc.mips` turns them
 * off, as an atlas of separate pictures wants.
 *
 * Pixels are rows from the top, 4 bytes a pixel, red, green, blue, alpha, or
 * 1 for `GFX_FORMAT_R8`. They go straight to the GPU and are the caller's
 * again when the call returns: the module keeps no copy of them.
 *
 * A write may be made in `App.setup` or in any later hook. One made in a
 * frame reaches every draw of that frame, those recorded before it included.
 * An image lives until `runApp` returns: nothing here unloads one.
 */
import {
  GFX_FORMAT_R8,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_RGBA8_SRGB,
  GFX_PASS_IMAGES_AT,
  GFX_PASS_IMAGE_BYTES_AT,
  GFX_PASS_STATE,
  gfxPassBindImage,
} from "nish/gfx/pass"
// @ts-expect-error `nish/gfx/page` is the page's own module, whose text the compiler holds (src/features/module-storage/page.ts): no file for tsc.
import { nishPageGfxImageNew, nishPageGfxImageWrite } from "nish/gfx/page"

/** The images a game makes at most. */
export const GFX_MAX_IMAGES: i32 = 64

/** The widest or tallest image, in pixels. */
export const GFX_MAX_IMAGE_SIDE: i32 = 8192

/** The layers of one image at most. */
export const GFX_MAX_IMAGE_LAYERS: i32 = 256

/** The bytes a game's images hold at most, all together, their smaller copies counted: 512 MiB. */
export const GFX_MAX_IMAGE_BYTES: i32 = 536870912

/** How many images one draw samples at most, and so the slots of `gfxBindImage`. */
export const GFX_IMAGE_SLOTS: i32 = 4

/** The binding of slot 0's image, a `texture_2d_array<f32>`; slot `s` is at this plus `s`. */
export const GFX_IMAGE_BINDING: i32 = 10

/** The binding of the linear `sampler` that repeats an image both ways. */
export const GFX_IMAGE_SAMPLER_BINDING: i32 = 14

/**
 * What each image was made with, 4 ints an image: its width, its height, its
 * layers and its format. A page fetches the file that makes images only for a
 * module that has this storage.
 */
export const GFX_IMAGE_TABLE = new Int32Array(64 * 4)

/** The flag that asks `nishPageGfxImageNew` for the smaller copies. */
const IMAGE_LEVELS: i32 = 1

/** What `gfxImage` makes: a size, and the fields below when their defaults will not do. */
export class GfxImageDesc {
  /** The width in pixels, 1 to `GFX_MAX_IMAGE_SIDE`. */
  width: i32
  /** The height in pixels, 1 to `GFX_MAX_IMAGE_SIDE`. */
  height: i32
  /** How many pictures of that size it holds, 1 to `GFX_MAX_IMAGE_LAYERS`. 1 by default. */
  layers: i32
  /**
   * What a pixel is. `GFX_FORMAT_RGBA8_SRGB`, the default, is colour as a
   * picture file or a colour picker holds it, which a sample reads as linear
   * light; `GFX_FORMAT_RGBA8` is numbers read as written; `GFX_FORMAT_R8` is
   * one byte a pixel, read as red, with green and blue 0 and alpha 1.
   */
  format: i32
  /**
   * Whether it holds smaller copies of itself for a draw far away or at a
   * slant: a third more memory or, in a long thin image, up to twice as much.
   * True by default. Turn it off for an atlas, whose neighbours would run
   * together in the copies, and for an image only ever drawn at its own size
   * or larger.
   */
  mips: boolean

  /**
   * One sRGB picture of a size.
   *
   * @param width the width in pixels
   * @param height the height in pixels
   */
  constructor(width: i32, height: i32) {
    this.width = width
    this.height = height
    this.layers = 1
    this.format = GFX_FORMAT_RGBA8_SRGB
    this.mips = true
  }
}

/** The bytes of one pixel of `format`, or 0 for one an image does not have. */
const bytesPerPixel = (format: i32): i32 => {
  if (format === GFX_FORMAT_R8) {
    return 1
  }
  return format === GFX_FORMAT_RGBA8 || format === GFX_FORMAT_RGBA8_SRGB ? toI32(4) : 0
}

/** The pixels of one layer: the full size, and with `mips` every smaller copy to 1 by 1. */
const layerPixels = (width: i32, height: i32, mips: boolean): f64 => {
  let across: i32 = width
  let down: i32 = height
  let pixels: f64 = toF64(across) * toF64(down)
  while (mips && (across > 1 || down > 1)) {
    across = across > 1 ? across >> 1 : toI32(1)
    down = down > 1 ? down >> 1 : toI32(1)
    pixels += toF64(across) * toF64(down)
  }
  return pixels
}

/**
 * Makes an image, its pixels 0 until `gfxImageWrite`. Call it from
 * `App.setup`.
 *
 * @param desc its size, its layers, its format and whether it has smaller copies
 * @returns the image's id, or -1 for a side outside 1 to `GFX_MAX_IMAGE_SIDE`,
 * layers outside 1 to `GFX_MAX_IMAGE_LAYERS`, a format it cannot have, a game
 * that already has `GFX_MAX_IMAGES`, one whose images would hold more than
 * `GFX_MAX_IMAGE_BYTES`, or a program with no GPU device to make it on
 */
export const gfxImage = (desc: GfxImageDesc): i32 => {
  const { width, height, layers, format, mips } = desc
  if (width < 1 || width > GFX_MAX_IMAGE_SIDE || height < 1 || height > GFX_MAX_IMAGE_SIDE) {
    return -1
  }
  if (layers < 1 || layers > GFX_MAX_IMAGE_LAYERS) {
    return -1
  }
  const pixelBytes: i32 = bytesPerPixel(format)
  if (pixelBytes === 0) {
    return -1
  }
  const bytes: f64 =
    GFX_PASS_STATE[GFX_PASS_IMAGE_BYTES_AT] +
    layerPixels(width, height, mips) * toF64(layers) * toF64(pixelBytes)
  if (bytes > toF64(GFX_MAX_IMAGE_BYTES)) {
    return -1
  }
  const id: i32 = toI32(GFX_PASS_STATE[GFX_PASS_IMAGES_AT])
  if (id < 0 || id >= GFX_MAX_IMAGES) {
    return -1
  }
  const at: i32 = id * 4
  if (at + 3 >= toI32(GFX_IMAGE_TABLE.length)) {
    return -1
  }
  const flags: i32 = mips ? IMAGE_LEVELS : toI32(0)
  if (nishPageGfxImageNew(id, width, height, layers, format, flags) !== 1) {
    return -1
  }
  GFX_IMAGE_TABLE[at] = width
  GFX_IMAGE_TABLE[at + 1] = height
  GFX_IMAGE_TABLE[at + 2] = layers
  GFX_IMAGE_TABLE[at + 3] = format
  GFX_PASS_STATE[GFX_PASS_IMAGES_AT] = toF64(id) + 1.0
  GFX_PASS_STATE[GFX_PASS_IMAGE_BYTES_AT] = bytes
  return id
}

/** Field `field` of `image`'s row of `GFX_IMAGE_TABLE`, or -1 for no image. */
const rowField = (image: i32, field: i32): i32 => {
  if (image < 0 || image >= GFX_MAX_IMAGES || toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT]) {
    return -1
  }
  const at: i32 = image * 4 + field
  return at >= 0 && at < toI32(GFX_IMAGE_TABLE.length) ? GFX_IMAGE_TABLE[at] : toI32(-1)
}

/**
 * The width `image` was made with.
 *
 * @param image an image's id
 * @returns the width in pixels, or -1 for an unknown image
 */
export const gfxImageWidth = (image: i32): i32 => rowField(image, 0)

/**
 * The height `image` was made with.
 *
 * @param image an image's id
 * @returns the height in pixels, or -1 for an unknown image
 */
export const gfxImageHeight = (image: i32): i32 => rowField(image, 1)

/**
 * The format `image` was made with.
 *
 * @param image an image's id
 * @returns a `GFX_FORMAT_*` value, or -1 for an unknown image
 */
export const gfxImageFormat = (image: i32): i32 => rowField(image, 3)

/**
 * Writes a rectangle of one layer. `pixels` is read during the call and is
 * the caller's again when it returns.
 *
 * @param image an image's id
 * @param layer the layer, from 0
 * @param x the rectangle's left edge, in pixels
 * @param y its top edge, in pixels
 * @param width its width, 1 or more
 * @param height its height, 1 or more
 * @param pixels its rows from the top, with nothing between them: exactly
 * `width * height` pixels of the image's format
 * @returns false, and nothing is written, for an unknown image, a layer or a
 * rectangle outside it, or `pixels` of any other length
 */
export const gfxImageWriteRect = (
  image: i32,
  layer: i32,
  x: i32,
  y: i32,
  width: i32,
  height: i32,
  pixels: u8[]
): boolean => {
  // -1 for an unknown image, which no x, y or layer is inside.
  const across: i32 = rowField(image, 0)
  const down: i32 = rowField(image, 1)
  if (layer < 0 || layer >= rowField(image, 2)) {
    return false
  }
  if (x < 0 || width < 1 || x >= across || width > across - x) {
    return false
  }
  if (y < 0 || height < 1 || y >= down || height > down - y) {
    return false
  }
  const bytes: f64 = toF64(width) * toF64(height) * toF64(bytesPerPixel(rowField(image, 3)))
  if (toF64(pixels.length) !== bytes) {
    return false
  }
  return nishPageGfxImageWrite(pixels, 0, toU32(pixels.length), image, layer, x, y, width, height) === 1
}

/**
 * Writes the whole of one layer, as `gfxImageWriteRect` does.
 *
 * @param image an image's id
 * @param layer the layer, from 0
 * @param pixels its rows from the top: exactly the image's width times its
 * height pixels of its format
 * @returns false, and nothing is written, for an unknown image, a layer
 * outside it, or `pixels` of any other length
 */
export const gfxImageWrite = (image: i32, layer: i32, pixels: u8[]): boolean =>
  gfxImageWriteRect(image, layer, 0, 0, gfxImageWidth(image), gfxImageHeight(image), pixels)

/**
 * Names the image the next draws sample at `@binding(10 + slot)`, until the
 * next bind of that slot or `gfxPass`.
 *
 * @param slot 0 to 3
 * @param image an image's id, or -1 for the placeholder, one white pixel
 * @returns false, and the frame is not ready, for a slot outside 0 to 3 or an
 * unknown image
 */
export const gfxBindImage = (slot: i32, image: i32): boolean => gfxPassBindImage(slot, image)
