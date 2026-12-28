// nish/gfx/picture's refusals on the desktop (WP113 S8), without a device:
// what tests/gfx/checks/picture.js reads. The checks run a copy of it over
// tests/gfx/image-stub.ts in place of the page's module, as they do
// tests/gfx/image-refuse.ts, so an upload is counted and keeps no pixels.
// NISH_GFX_PICTURES names the folder of the files, which the checks make.
// Every line is one rule, and ids and path bytes are never given back, so the
// two lines that use them up come last. The program compares nothing.
//
// It does not link as it stands: image-stub.ts defines the C symbols that
// `nish/gfx/page` declares, and a program may hold one of the two.
import { imageStubAnswer, imageStubWritten } from "./image-stub"
import { GfxImageDesc, gfxImage } from "nish/gfx/image"
import { GFX_FORMAT_R8, GFX_FORMAT_RGBA8, gfxPassReset, gfxPassSceneFormat, gfxPassSceneSize } from "nish/gfx/pass"
import { gfxLoadPicture, gfxPictureError, gfxPictureState } from "nish/gfx/picture"

// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it.
const PICTURES: i32 = 64
const PATH_BYTES: i32 = 16384

/** Bytes of path, and ids, that the program has used. */
const USED = new Int32Array(2)

/** The id of a new 2 by 2 image of 2 layers. */
const image = (format: i32): i32 => {
  const desc = new GfxImageDesc(2, 2)
  desc.mips = false
  desc.layers = 2
  desc.format = format
  return gfxImage(desc)
}

/** Loads a file, and counts what a load that is taken uses. */
const load = (to: i32, layer: i32, path: string): i32 => {
  const id = gfxLoadPicture(to, layer, path)
  const bytes = USED[0]
  const more = toI32(path.length)
  const loads = USED[1]
  // The bounds are the module's own, which the prover cannot read from here.
  if (id >= 0 && bytes >= 0 && bytes <= PATH_BYTES && more >= 0 && more <= PATH_BYTES && loads >= 0 && loads < PICTURES) {
    USED[0] = bytes + more
    USED[1] = loads + 1
  }
  return id
}

/** A path of `length` letters. */
const longPath = (length: i32): string => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < length; i++) {
    bytes.push(120)
  }
  return String.fromBytes(bytes, 0, bytes.length)
}

/** One load's state, how many uploads it made and its reason. */
const outcome = (to: i32, path: string): string => {
  const before = imageStubWritten()
  const id = load(to, 1, path)
  return `state ${gfxPictureState(id)} uploads ${imageStubWritten() - before} ${gfxPictureError(id)}`
}

export const main = (): i32 => {
  const dir: string = getenv("NISH_GFX_PICTURES") ?? "."
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  imageStubAnswer(1)
  const color = image(GFX_FORMAT_RGBA8)
  const grey = image(GFX_FORMAT_R8)
  const good: string = `${dir}/good.png`

  console.log(`good: ${outcome(color, good)}`)
  console.log(`missing: ${outcome(color, `${dir}/none.png`)}`)
  console.log(`directory: ${outcome(color, dir)}`)
  console.log(`empty: ${outcome(color, `${dir}/empty.png`)}`)
  console.log(`html: ${outcome(color, `${dir}/page.html`)}`)
  console.log(`cut: ${outcome(color, `${dir}/cut.png`)}`)
  console.log(`short: ${outcome(color, `${dir}/short.png`)}`)
  console.log(`wide: ${outcome(color, `${dir}/wide.png`)}`)
  console.log(`tall: ${outcome(color, `${dir}/tall.png`)}`)
  console.log(`huge: ${outcome(color, `${dir}/huge.png`)}`)
  imageStubAnswer(0)
  console.log(`refused upload: ${outcome(color, good)}`)
  imageStubAnswer(1)
  // The second load, after every other that failed.
  console.log(`kept: ${gfxPictureError(1)}`)

  console.log(`grey: ${load(grey, 0, good)}`)
  console.log(`layer: ${load(color, -1, good)} ${load(color, 2, good)}`)
  console.log(`image: ${load(-1, 0, good)} ${load(2, 0, good)} ${load(64, 0, good)}`)
  for (const id of [-1, 40, 64]) {
    console.log(`id ${id}: state ${gfxPictureState(id)} ${gfxPictureError(id)}`)
  }

  const used = USED[0]
  const room: i32 = used >= 0 && used <= PATH_BYTES ? PATH_BYTES - used : 0
  const over = load(color, 0, longPath(room) + "x")
  const last = USED[1]
  const full = load(color, 0, longPath(room))
  console.log(`paths: ${over} ${full === last}`)
  let id: i32 = 0
  while (USED[1] < PICTURES && id >= 0) {
    id = load(color, 0, "")
  }
  console.log(`ids: ${USED[1]} ${load(color, 0, "")}`)
  return 0
}
