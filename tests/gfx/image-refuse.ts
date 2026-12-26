// nish/gfx/image's refusals (WP113 S1), without a device: what
// tests/gfx/checks/image.js reads. The checks run a copy of it over
// tests/gfx/image-stub.ts in place of the page's module, so a call that
// crosses is counted and answers what the program asks. Every line is one
// rule: what the call the rule allows answered, then what each call it
// refuses did. A bind's answer is two digits, whether gfxBindImage answered
// true and whether the frame was still ready after it. The program prints and
// compares nothing.
//
// It does not link as it stands: image-stub.ts defines the two C symbols
// that `nish/gfx/page` declares, and a program may hold one of the two.
import { IMAGE_STUB_LAST, imageStubAnswer, imageStubMade, imageStubWritten } from "./image-stub"
import {
  GfxImageDesc,
  gfxBindImage,
  gfxImage,
  gfxImageFormat,
  gfxImageHeight,
  gfxImageWidth,
  gfxImageWrite,
  gfxImageWriteRect,
} from "nish/gfx/image"
import {
  GFX_FORMAT_DEPTH32F,
  GFX_FORMAT_R8,
  GFX_FORMAT_RGBA8,
  GFX_FORMAT_RGBA8_SRGB,
  GFX_LOAD_CLEAR,
  GFX_PASS_COMMANDS,
  GFX_TARGET_SCENE,
  gfxDraw,
  gfxPass,
  gfxPassBeginFrame,
  gfxPassesReady,
  gfxPassReset,
  gfxPassSceneFormat,
  gfxPassSceneSize,
  gfxPassShaderBuilt,
  gfxShader,
  gfxTarget,
} from "nish/gfx/pass"

// The caps, spelled here rather than imported, so a cap that moves fails a
// check instead of moving the test with it.
const SIDE: i32 = 8192
const LAYERS: i32 = 256
const IMAGES: i32 = 64

/** 1 for true. */
const flag = (b: boolean): i32 => (b ? toI32(1) : toI32(0))

/** Starts a run with no image in it. */
const fresh = (): void => {
  gfxPassReset()
  gfxPassSceneFormat(GFX_FORMAT_RGBA8)
  gfxPassSceneSize(64, 36)
  imageStubAnswer(1)
}

/** The id of a new image described by `desc` and these two, or -1. */
const described = (desc: GfxImageDesc, layers: i32, format: i32): i32 => {
  desc.layers = layers
  desc.format = format
  return gfxImage(desc)
}

/** The id of a new image of this kind with no smaller copies, or -1. */
const image = (width: i32, height: i32, layers: i32, format: i32): i32 => {
  const desc = new GfxImageDesc(width, height)
  desc.mips = false
  return described(desc, layers, format)
}

/** The id of a new image of this kind with its smaller copies, or -1. */
const mipped = (width: i32, height: i32, layers: i32, format: i32): i32 =>
  described(new GfxImageDesc(width, height), layers, format)

/** 1 when a fresh run makes such an image with its smaller copies. */
const makesMipped = (width: i32, height: i32, layers: i32): i32 => {
  fresh()
  return flag(mipped(width, height, layers, GFX_FORMAT_R8) === 0)
}

/** 1 when a fresh run makes such an image. */
const makes = (width: i32, height: i32, layers: i32, format: i32): i32 => {
  fresh()
  return flag(image(width, height, layers, format) === 0)
}

/** 1 when `n` bytes write that rectangle. */
const rect = (id: i32, layer: i32, x: i32, y: i32, width: i32, height: i32, n: i32): i32 =>
  n >= 0 ? flag(gfxImageWriteRect(id, layer, x, y, width, height, new Array<u8>(n))) : toI32(-1)

/** What a bind in a frame of its own answered, and whether the frame was still ready. */
const bind = (slot: i32, id: i32): string => {
  gfxPassBeginFrame(1.0)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  const answered = flag(gfxBindImage(slot, id))
  return `${answered}${flag(gfxPassesReady())}`
}

/** The images the frame's command `at` carries. */
const carried = (at: i32): f64 => {
  const float: i32 = at >= 0 && at < 256 ? at * 12 + 11 : toI32(0)
  return float < toI32(GFX_PASS_COMMANDS.length) ? GFX_PASS_COMMANDS[float] : -1.0
}

/** How many images a run makes of `asked`, and the id of the last one asked for. */
const many = (asked: i32): string => {
  fresh()
  let made: f64 = 0.0
  let last: i32 = 0
  for (let i = 0; i < asked; i++) {
    last = image(1, 1, 1, GFX_FORMAT_RGBA8)
    made += last >= 0 ? 1.0 : 0.0
  }
  return `${made} ${last}`
}

const makeLines = (): void => {
  const rgba = GFX_FORMAT_RGBA8
  console.log(
    `width ${makes(1, 1, 1, rgba)} ${makes(SIDE, 1, 1, rgba)} ${makes(0, 1, 1, rgba)} ${makes(SIDE + 1, 1, 1, rgba)}`
  )
  console.log(
    `height ${makes(1, 1, 1, rgba)} ${makes(1, SIDE, 1, rgba)} ${makes(1, 0, 1, rgba)} ${makes(1, SIDE + 1, 1, rgba)}`
  )
  console.log(
    `layers ${makes(1, 1, 1, rgba)} ${makes(1, 1, LAYERS, rgba)} ${makes(1, 1, 0, rgba)} ${makes(1, 1, LAYERS + 1, rgba)}`
  )
  const depth = makes(1, 1, 1, GFX_FORMAT_DEPTH32F)
  console.log(
    `format ${makes(1, 1, 1, GFX_FORMAT_R8)} ${makes(1, 1, 1, rgba)} ${makes(1, 1, 1, GFX_FORMAT_RGBA8_SRGB)} ${makes(1, 1, 1, 0)} ${depth}`
  )
  // Every image above that was made crossed, and no refused one did.
  console.log(`made crossed ${imageStubMade()}`)

  // 8192 by 8192 is 256 MiB in four bytes a pixel and 64 MiB in one.
  fresh()
  const half = flag(image(SIDE, SIDE, 1, rgba) >= 0)
  const full = flag(image(SIDE, SIDE, 1, rgba) >= 0)
  console.log(`bytes over two images ${half} ${full} ${flag(image(1, 1, 1, GFX_FORMAT_R8) >= 0)}`)
  console.log(`bytes in one image ${makes(SIDE, SIDE, 8, GFX_FORMAT_R8)} ${makes(SIDE, SIDE, 9, GFX_FORMAT_R8)}`)
  // Six such layers in one byte, with every copy down to 1 by 1, are 2 bytes
  // short of 512 MiB.
  fresh()
  const chain = flag(mipped(SIDE, SIDE, 6, GFX_FORMAT_R8) >= 0)
  const last = flag(mipped(1, 1, 2, GFX_FORMAT_R8) >= 0)
  console.log(`bytes with smaller copies ${chain} ${last} ${flag(mipped(1, 1, 1, GFX_FORMAT_R8) >= 0)}`)
  // Twelve layers half as high, or half as wide, are 4 bytes past it, and 12 of
  // those bytes are the copy made after the shorter side is already 1.
  console.log(
    `bytes of a wide and a tall image's copies ${makesMipped(SIDE, SIDE / 2, 11)} ${makesMipped(SIDE, SIDE / 2, 12)} ${makesMipped(SIDE / 2, SIDE, 11)} ${makesMipped(SIDE / 2, SIDE, 12)}`
  )
  console.log(`count ${many(IMAGES)} ${many(IMAGES + 1)}`)

  fresh()
  imageStubAnswer(0)
  const refused = image(4, 2, 3, rgba)
  imageStubAnswer(1)
  console.log(`a page that refuses ${refused} ${gfxImageWidth(0)} then ${image(4, 2, 3, rgba)}`)
  console.log(
    `made with ${IMAGE_STUB_LAST[0]} ${IMAGE_STUB_LAST[1]} ${IMAGE_STUB_LAST[2]} ${IMAGE_STUB_LAST[3]} ${IMAGE_STUB_LAST[4]} flags ${IMAGE_STUB_LAST[5]}`
  )
  mipped(4, 2, 3, rgba)
  console.log(`made with smaller copies flags ${IMAGE_STUB_LAST[5]}`)
  console.log(`a target of one byte a pixel ${gfxTarget(8, 8, rgba)} ${gfxTarget(8, 8, GFX_FORMAT_R8)}`)
}

const queryLines = (): void => {
  fresh()
  const a = image(4, 2, 3, GFX_FORMAT_R8)
  console.log(
    `width of ${gfxImageWidth(a)} ${gfxImageWidth(-1)} ${gfxImageWidth(1)} ${gfxImageWidth(IMAGES)}`
  )
  console.log(
    `height of ${gfxImageHeight(a)} ${gfxImageHeight(-1)} ${gfxImageHeight(1)} ${gfxImageHeight(IMAGES)}`
  )
  console.log(
    `format of ${gfxImageFormat(a)} ${gfxImageFormat(-1)} ${gfxImageFormat(1)} ${gfxImageFormat(IMAGES)}`
  )
  gfxPassReset()
  console.log(`after a reset ${gfxImageWidth(a)}`)
}

const writeLines = (): void => {
  fresh()
  // 4 by 2 pixels and 3 layers, in one byte and in four.
  const r8 = image(4, 2, 3, GFX_FORMAT_R8)
  const rgba = image(4, 2, 3, GFX_FORMAT_RGBA8)
  const before = imageStubWritten()
  console.log(
    `write image ${rect(r8, 0, 0, 0, 1, 1, 1)} ${rect(-1, 0, 0, 0, 1, 1, 1)} ${rect(2, 0, 0, 0, 1, 1, 1)} ${rect(IMAGES, 0, 0, 0, 1, 1, 1)}`
  )
  console.log(
    `write layer ${rect(r8, 2, 0, 0, 1, 1, 1)} ${rect(r8, -1, 0, 0, 1, 1, 1)} ${rect(r8, 3, 0, 0, 1, 1, 1)}`
  )
  console.log(
    `write x ${rect(r8, 0, 3, 0, 1, 1, 1)} ${rect(r8, 0, -1, 0, 1, 1, 1)} ${rect(r8, 0, 4, 0, 1, 1, 1)} ${rect(r8, 0, 3, 0, 2, 1, 2)} ${rect(r8, 0, 1, 0, 2147483647, 1, 1)}`
  )
  console.log(
    `write y ${rect(r8, 0, 0, 1, 1, 1, 1)} ${rect(r8, 0, 0, -1, 1, 1, 1)} ${rect(r8, 0, 0, 2, 1, 1, 1)} ${rect(r8, 0, 0, 1, 1, 2, 2)} ${rect(r8, 0, 0, 1, 1, 2147483647, 1)}`
  )
  console.log(`write no width ${rect(r8, 0, 0, 0, 0, 1, 0)} ${rect(r8, 0, 0, 0, -1, -1, 1)}`)
  console.log(`write no height ${rect(r8, 0, 0, 0, 1, 0, 0)}`)
  console.log(
    `write length ${rect(r8, 0, 0, 0, 4, 2, 8)} ${rect(r8, 0, 0, 0, 4, 2, 7)} ${rect(r8, 0, 0, 0, 4, 2, 9)} ${rect(r8, 0, 0, 0, 4, 2, 32)}`
  )
  console.log(
    `write length in four bytes ${rect(rgba, 0, 0, 0, 4, 2, 32)} ${rect(rgba, 0, 0, 0, 4, 2, 31)} ${rect(rgba, 0, 0, 0, 4, 2, 33)} ${rect(rgba, 0, 0, 0, 4, 2, 8)}`
  )
  const whole = flag(gfxImageWrite(rgba, 1, new Array<u8>(32)))
  const short = flag(gfxImageWrite(rgba, 1, new Array<u8>(28)))
  console.log(`write a layer ${whole} ${short} ${flag(gfxImageWrite(-1, 0, new Array<u8>(1)))}`)
  // Every write above that was allowed crossed, and no refused one did.
  console.log(`writes crossed ${imageStubWritten() - before}`)
  imageStubAnswer(0)
  const refused = rect(rgba, 2, 1, 1, 3, 1, 12)
  console.log(`a page that refuses a write ${refused}`)
  console.log(
    `written with ${IMAGE_STUB_LAST[0]} ${IMAGE_STUB_LAST[1]} to ${IMAGE_STUB_LAST[2]} ${IMAGE_STUB_LAST[3]} at ${IMAGE_STUB_LAST[4]} ${IMAGE_STUB_LAST[5]} ${IMAGE_STUB_LAST[6]} ${IMAGE_STUB_LAST[7]}`
  )
}

const bindLines = (): void => {
  fresh()
  const shader = gfxShader("// any text declares", 0)
  gfxPassShaderBuilt(shader, true, [])
  const a = image(1, 1, 1, GFX_FORMAT_RGBA8)
  const b = image(1, 1, 1, GFX_FORMAT_RGBA8)
  console.log(`bind slot ${bind(0, a)} ${bind(3, a)} ${bind(-1, a)} ${bind(4, a)}`)
  console.log(`bind image ${bind(0, b)} ${bind(0, -1)} ${bind(0, -2)} ${bind(0, 2)} ${bind(0, IMAGES)}`)

  gfxPassBeginFrame(1.0)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxDraw(shader, 3)
  gfxBindImage(0, a)
  gfxBindImage(3, b)
  gfxDraw(shader, 3)
  gfxBindImage(3, -1)
  gfxDraw(shader, 3)
  gfxPass(GFX_TARGET_SCENE, GFX_LOAD_CLEAR, 0.0, 0.0, 0.0, 1.0)
  gfxDraw(shader, 3)
  console.log(`a draw carries ${carried(1)} ${carried(2)} ${carried(3)} then ${carried(5)}`)
}

export const main = (): void => {
  makeLines()
  queryLines()
  writeLines()
  bindLines()
}
