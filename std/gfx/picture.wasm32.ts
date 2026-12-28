// picture.ts for a page. The wasm32 build compiles this file in its place, and
// it leaves each load in GFX_PICTURES for runtime/page-gfx-picture.mjs, which
// fetches the file, writes it to the image and says how it went.
import {
  GFX_IMAGE_TABLE,
  GFX_MAX_IMAGES,
  gfxImageFormat,
  gfxImageHeight,
  gfxImageWidth,
} from "nish/gfx/image"
import { GFX_FORMAT_RGBA8, GFX_FORMAT_RGBA8_SRGB } from "nish/gfx/pass"
import { textWrite } from "nish/host/text"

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

// Why a page's load failed, runtime/page-gfx-picture.mjs's numbers. One of 100
// or more is the status the server answered with.
const REASON_PATH: i32 = 1
const REASON_ADDRESS: i32 = 2
const REASON_LOST: i32 = 3
const REASON_LARGE: i32 = 4
const REASON_KIND: i32 = 5
const REASON_SIZE: i32 = 6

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

/** Why a picture of another size failed, with both sizes. */
const sizeReason = (picture: i32): string => {
  const image: i32 = loadField(picture, 0)
  const file: string = `${loadField(picture, FIELD_WIDTH)} by ${loadField(picture, FIELD_HEIGHT)}`
  return `the picture is ${file}, and the image is ${gfxImageWidth(image)} by ${gfxImageHeight(image)}`
}

/**
 * Loads a picture file into one layer of an image, over what the layer held.
 * The page fetches it, and frames go on being drawn meanwhile.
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
  setField(picture, FIELD_STATE, GFX_PICTURE_LOADING)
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
  if (loadField(picture, FIELD_STATE) === 0) {
    return "no picture has this id"
  }
  const reason: i32 = loadField(picture, FIELD_REASON)
  if (reason === REASON_PATH) {
    return "the path is not UTF-8"
  }
  if (reason === REASON_ADDRESS) {
    return "the path is not an http: or https: address without a user name or password"
  }
  if (reason === REASON_LOST) {
    return "the file did not arrive"
  }
  if (reason === REASON_LARGE) {
    return "the file is over 32 MiB"
  }
  if (reason === REASON_KIND) {
    return "the browser cannot decode the file"
  }
  if (reason === REASON_SIZE) {
    return sizeReason(picture)
  }
  return reason >= 100 ? `the server answered ${reason}` : "the page refused the load"
}
