/**
 * `nish/gfx/picture` — loads a picture file into one layer of an image.
 *
 * ```ts
 * import { GfxImageDesc, gfxBindImage, gfxImage } from "nish/gfx/image"
 * import { GFX_PICTURE_FAILED, gfxLoadPicture, gfxPictureError, gfxPictureState } from "nish/gfx/picture"
 *
 * const IDS = new Int32Array(2)
 *
 * // Called from `App.setup`: the image first, at the picture's size.
 * export const loadBricks = (): void => {
 *   IDS[0] = gfxImage(new GfxImageDesc(256, 256))
 *   IDS[1] = gfxLoadPicture(IDS[0], 0, "textures/brick.png")
 * }
 *
 * // Called from `App.scene`: until the picture is there the image is all 0.
 * export const bindBricks = (): void => {
 *   if (gfxPictureState(IDS[1]) === GFX_PICTURE_FAILED) {
 *     console.log(gfxPictureError(IDS[1]))
 *   }
 *   gfxBindImage(0, IDS[0])
 * }
 * ```
 *
 * **On the desktop** the call reads the file and decodes it before it returns, so
 * the picture is ready or failed at once. The file is a PNG, and the path is
 * relative to the working directory. A load allocates, so make it in `App.setup`.
 *
 * **On a page** the path is an address against the page's own, and the browser
 * fetches and decodes the file while frames go on being drawn: the state is
 * `GFX_PICTURE_LOADING` until the start of a frame that has the picture. Any kind of
 * picture the browser decodes will do, so a program for both targets uses PNG. A
 * page reads 32 MiB of a file at most and loads 4 files at a time, the others
 * waiting their turn. There is no time limit.
 *
 * **The bytes are the file's.** Nothing is scaled, no colour is converted, and a
 * pixel keeps its colour however transparent it is. A picture of another size than
 * the image fails, and the layer keeps what it held until a picture is ready.
 * The two targets do not treat every file alike. One of 16 bits a channel can come
 * out one step of 255 apart, one with an orientation tag may be turned on a page,
 * and one target may load a file that the other refuses.
 */
import {
  GFX_IMAGE_TABLE,
  GFX_MAX_IMAGES,
  GFX_MAX_IMAGE_SIDE,
  gfxImageFormat,
  gfxImageHeight,
  gfxImageWidth,
  gfxImageWrite,
} from "nish/gfx/image"
import { GFX_FORMAT_RGBA8, GFX_FORMAT_RGBA8_SRGB } from "nish/gfx/pass"
import { textWrite } from "nish/host/text"
import { decodePng, readPngSize } from "nish/png"

/** `gfxPictureState`: a page is fetching or decoding the file. */
export const GFX_PICTURE_LOADING: i32 = 1

/** `gfxPictureState`: the layer holds the picture. */
export const GFX_PICTURE_READY: i32 = 2

/** `gfxPictureState`: there is no picture, and `gfxPictureError` says why. */
export const GFX_PICTURE_FAILED: i32 = 3

/** The pictures one program loads at most, the failed ones counted. */
export const GFX_MAX_PICTURES: i32 = 64

/**
 * The loads, 8 ints each: the image, the layer, the state, why it failed, the
 * file's width and height once they are known, and where its path starts and
 * ends in `GFX_PICTURE_PATHS`. A page fetches the file that loads
 * pictures only for a module that has this storage.
 */
export const GFX_PICTURES = new Int32Array(64 * 8)

/** The path of every load, one after another, as UTF-8: 16 KiB for all of them. */
export const GFX_PICTURE_PATHS = new Array<u8>(16384)

const FIELD_LAYER: i32 = 1
const FIELD_STATE: i32 = 2
const FIELD_REASON: i32 = 3
const FIELD_WIDTH: i32 = 4
const FIELD_HEIGHT: i32 = 5
const FIELD_PATH: i32 = 6
const FIELD_PATH_END: i32 = 7

/** The room for one load's reason. The longest there is names two sizes, in 75 bytes at most. */
const REASON_BYTES: i32 = 96

/** Why each load failed, in words: `REASON_BYTES` for each, up to where its `FIELD_REASON` says. */
const REASONS = new Array<u8>(64 * 96)

/** One field of a load, or 0 for an id outside the table. */
const loadField = (picture: i32, field: i32): i32 => {
  if (picture < 0 || picture >= GFX_MAX_PICTURES || field < 0 || field > 7) {
    return 0
  }
  return GFX_PICTURES[picture * 8 + field]
}

const setField = (picture: i32, field: i32, value: i32): void => {
  if (picture < 0 || picture >= GFX_MAX_PICTURES || field < 0 || field > 7) {
    return
  }
  GFX_PICTURES[picture * 8 + field] = value
}

/** Whether a picture fits the layer's kind of pixel, and the image has the layer. */
const layerTakesPicture = (image: i32, layer: i32): boolean => {
  const format: i32 = gfxImageFormat(image)
  if (format !== GFX_FORMAT_RGBA8 && format !== GFX_FORMAT_RGBA8_SRGB) {
    return false
  }
  // Every image there is has a row: the test is what proves the read.
  if (image < 0 || image >= GFX_MAX_IMAGES) {
    return false
  }
  return layer >= 0 && layer < GFX_IMAGE_TABLE[image * 4 + 2]
}

/** The first id no load has, or `GFX_MAX_PICTURES`. */
const freePicture = (): i32 => {
  let picture: i32 = 0
  while (picture < GFX_MAX_PICTURES && loadField(picture, FIELD_STATE) !== 0) {
    picture++
  }
  return picture
}

/** Takes the next id for a load and keeps its path, or answers -1. */
const newPicture = (image: i32, layer: i32, path: string): i32 => {
  const picture: i32 = freePicture()
  if (picture < 0 || picture >= GFX_MAX_PICTURES || !layerTakesPicture(image, layer)) {
    return -1
  }
  const from: i32 = loadField(picture - 1, FIELD_PATH_END)
  const end: i32 = textWrite(GFX_PICTURE_PATHS, from, path)
  if (end < 0) {
    return -1
  }
  setField(picture, 0, image)
  setField(picture, FIELD_LAYER, layer)
  setField(picture, FIELD_PATH, from)
  setField(picture, FIELD_PATH_END, end)
  return picture
}

/** The text of `bytes[from..to)`, or "" for no such range. */
const textOf = (bytes: readonly u8[], from: i32, to: i32): string => {
  if (from < 0 || to < from || to > toI32(bytes.length)) {
    return ""
  }
  return String.fromBytes(bytes, from, to)
}

/** Why a picture of another size failed, with both sizes. */
const sizeReason = (picture: i32): string => {
  const image: i32 = loadField(picture, 0)
  const file: string = `${loadField(picture, FIELD_WIDTH)} by ${loadField(picture, FIELD_HEIGHT)}`
  return `the picture is ${file}, and the image is ${gfxImageWidth(image)} by ${gfxImageHeight(image)}`
}

const failPicture = (picture: i32, reason: string): void => {
  if (picture >= 0 && picture < GFX_MAX_PICTURES) {
    setField(picture, FIELD_REASON, textWrite(REASONS, picture * REASON_BYTES, reason))
  }
  setField(picture, FIELD_STATE, GFX_PICTURE_FAILED)
}

/** Reads, decodes and writes the picture; "" or why there is none. */
const loadedPicture = (picture: i32, image: i32, layer: i32, path: string): string => {
  const read = readBytesSync(path)
  if (read.isErr()) {
    return `the file could not be read: error ${read.error}`
  }
  const size = readPngSize(read.value)
  if (size.isErr()) {
    return size.error
  }
  const { width, height } = size.value
  setField(picture, FIELD_WIDTH, width)
  setField(picture, FIELD_HEIGHT, height)
  // Before the decoder makes room for the pixels: a header can claim any size.
  if (width !== gfxImageWidth(image) || height !== gfxImageHeight(image)) {
    return sizeReason(picture)
  }
  if (width < 1 || width > GFX_MAX_IMAGE_SIDE || height < 1 || height > GFX_MAX_IMAGE_SIDE) {
    return sizeReason(picture)
  }
  const decoded = decodePng(read.value, width * height)
  if (decoded.isErr()) {
    return decoded.error
  }
  return gfxImageWrite(image, layer, decoded.value.pixels) ? "" : "the image did not take the picture"
}

/**
 * Loads a picture file into one layer of an image, over what the layer held.
 * The picture is ready or failed when this returns.
 *
 * @param image an image of `GFX_FORMAT_RGBA8_SRGB` or `GFX_FORMAT_RGBA8`, of
 * the picture's size
 * @param layer the layer, from 0
 * @param path where the file is: a path on the desktop, an address on a page
 * @returns the picture's id, for `gfxPictureState`, or -1, and nothing is
 * loaded, for an unknown image, one of `GFX_FORMAT_R8`, a layer outside it, a
 * load after the 64th or a path that `GFX_PICTURE_PATHS` has no room for
 */
export const gfxLoadPicture = (image: i32, layer: i32, path: string): i32 => {
  const picture: i32 = newPicture(image, layer, path)
  if (picture < 0) {
    return -1
  }
  const reason: string = loadedPicture(picture, image, layer, path)
  if (reason === "") {
    setField(picture, FIELD_STATE, GFX_PICTURE_READY)
  } else {
    failPicture(picture, reason)
  }
  return picture
}

/**
 * How a load stands.
 *
 * @param picture what `gfxLoadPicture` answered
 * @returns `GFX_PICTURE_LOADING`, `GFX_PICTURE_READY` or `GFX_PICTURE_FAILED`,
 * which is also the answer for -1 and any other id no load has
 */
export const gfxPictureState = (picture: i32): i32 => {
  const state: i32 = loadField(picture, FIELD_STATE)
  return state === 0 ? GFX_PICTURE_FAILED : state
}

/**
 * Why a load failed, in words for a log.
 *
 * @param picture what `gfxLoadPicture` answered
 * @returns the reason, or "" for a picture that is loading or ready
 */
export const gfxPictureError = (picture: i32): string => {
  if (gfxPictureState(picture) !== GFX_PICTURE_FAILED) {
    return ""
  }
  if (picture < 0 || picture >= GFX_MAX_PICTURES || loadField(picture, FIELD_STATE) === 0) {
    return "no picture has this id"
  }
  return textOf(REASONS, picture * REASON_BYTES, loadField(picture, FIELD_REASON))
}
