// WP113 S1's checks: nish/gfx/image. tests/gfx/image.ts draws a 16 by 9 grid
// of pixels, a row for each thing the module does, natively offscreen through
// tests/gfx/image-native.ts (under Mesa's lavapipe in CI's `gfx` job) and in
// headless Chromium through nish/page/gfx: both legs are held to one golden,
// tests/gfx/grids/image.txt. tests/gfx/image-refuse.ts prints what each
// refusal of the module answers, over a stand-in for the page's module, and
// NATIVE_MUTANTS is that program over an edited copy with one refusal gone.
// runtime/page-gfx-image.mjs checks every size and range again before it
// makes or writes a texture: pageRun drives it over a fake device, and
// PAGE_MUTANTS and REPLAY_MUTANTS are edited copies of the page's files with
// one check gone. tests/gfx/triangle.c holds the C half's refusals.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { passesDrawable } from "../../../runtime/page-gfx.mjs"
import { createGfxImages } from "../../../runtime/page-gfx-image.mjs"
import { answersOf, pageMutants, refusalRun } from "./meshes.js"
import { writePage } from "./audio.js"
import { gfxPrefix } from "./game.js"
import {
  browserGrid,
  draw,
  drawnMutants,
  nativeRun,
  pageBuild,
  pass,
  storageOf,
  TOLERANCE,
} from "./passes.js"
import { deterministicBuild } from "./present.js"
import { matchGrid } from "../grid.js"

// Each line of tests/gfx/image-refuse.ts: what the rule allows, then what it
// refuses. A bind is two digits, its answer and whether the frame was still
// ready.
const REFUSALS = [
  ["an image 0 or 8,193 pixels wide answers -1", "width 1 1 0 0"],
  ["an image 0 or 8,193 pixels high answers -1", "height 1 1 0 0"],
  ["an image of 0 or 257 layers answers -1", "layers 1 1 0 0"],
  ["a format that is none of the three answers -1", "format 1 1 1 0 0"],
  ["the page is asked once for each image made and never for a refused one", "made crossed 9"],
  ["two images of 512 MiB together are made and a byte more answers -1", "bytes over two images 1 1 0"],
  ["one image of 512 MiB is made and a layer more answers -1", "bytes in one image 1 0"],
  ["the smaller copies count towards the 512 MiB, to the byte", "bytes with smaller copies 1 1 0"],
  [
    "a side that reaches 1 before the other still counts in every copy",
    "bytes of a wide and a tall image's copies 1 0 1 0",
  ],
  ["64 images are made and a 65th answers -1", "count 64 63 64 -1"],
  ["an image the page refuses answers -1 and takes no id", "a page that refuses -1 -1 then 0"],
  ["the page is given the size, layers, format and flags 0", "made with 0 4 2 3 22 flags 0"],
  ["the page is asked for smaller copies unless mips is false", "made with smaller copies flags 1"],
  ["a target may not be GFX_FORMAT_R8", "a target of one byte a pixel 0 -1"],
  ["the width of an unknown image is -1", "width of 4 -1 -1 -1"],
  ["the height of an unknown image is -1", "height of 2 -1 -1 -1"],
  ["the format of an unknown image is -1", "format of 1 -1 -1 -1"],
  ["an image of the run before is unknown", "after a reset -1"],
  ["a write to an unknown image answers false", "write image 1 0 0 0"],
  ["a write to a layer the image does not have answers false", "write layer 1 0 0"],
  ["a write past the image's left or right edge answers false", "write x 1 0 0 0 0"],
  ["a write past the image's top or bottom edge answers false", "write y 1 0 0 0 0"],
  ["a write no pixel wide answers false", "write no width 0 0"],
  ["a write no pixel high answers false", "write no height 0"],
  ["a write of fewer or more bytes than the rectangle takes answers false", "write length 1 0 0 0"],
  ["the bytes a rectangle takes follow the format", "write length in four bytes 1 0 0 0"],
  ["a write of a whole layer takes all of its bytes", "write a layer 1 0 0"],
  ["the page is asked once for each write allowed and never for a refused one", "writes crossed 7"],
  ["a write the page refuses answers false", "a page that refuses a write 0"],
  ["the page is given every byte, the layer and the rectangle", "written with 12 12 to 1 2 at 1 1 3 1"],
  ["a slot outside 0 to 3 refuses the bind and the frame", "bind slot 11 11 00 00"],
  ["an unknown image refuses the bind and the frame", "bind image 11 11 00 00 00"],
  ["a draw carries the images bound since its pass began", "a draw carries 0 4194305 1 then 0"],
]

// One refusal of std/gfx/image.ts or std/gfx/pass.ts gone, and the line of
// REFUSALS that shows it. PICKED is true in the run that names the mutant.
// Not here: a bound the module also needs for its own index (a negative image
// or id, one past the table), which the prover stands behind.
const NATIVE_MUTANTS = [
  {
    guard: "the width",
    file: "image.ts",
    was: "if (width < 1 || width > GFX_MAX_IMAGE_SIDE || height",
    to: "if ((!PICKED && (width < 1 || width > GFX_MAX_IMAGE_SIDE)) || height",
    line: "width 1 1 0 0",
  },
  {
    guard: "the height",
    file: "image.ts",
    was: "< 1 || height > GFX_MAX_IMAGE_SIDE) {",
    to: "< (PICKED ? -9 : 1) || (!PICKED && height > GFX_MAX_IMAGE_SIDE)) {",
    line: "height 1 1 0 0",
  },
  {
    guard: "the layer count",
    file: "image.ts",
    was: "if (layers < 1 || layers > GFX_MAX_IMAGE_LAYERS) {",
    to: "if (!PICKED && (layers < 1 || layers > GFX_MAX_IMAGE_LAYERS)) {",
    line: "layers 1 1 0 0",
  },
  {
    guard: "the format",
    file: "image.ts",
    was: "if (pixelBytes === 0) {",
    to: "if (!PICKED && pixelBytes === 0) {",
    line: "format 1 1 1 0 0",
  },
  {
    guard: "the bytes of every image together",
    file: "image.ts",
    was: "if (bytes > toF64(GFX_MAX_IMAGE_BYTES)) {",
    to: "if (!PICKED && bytes > toF64(GFX_MAX_IMAGE_BYTES)) {",
    line: "bytes over two images 1 1 0",
  },
  {
    guard: "the bytes of the smaller copies",
    file: "image.ts",
    was: "while (mips && (across > 1 || down > 1)) {",
    to: "while (!PICKED && mips && (across > 1 || down > 1)) {",
    line: "bytes with smaller copies 1 1 0",
  },
  {
    guard: "the copies after a wide image is 1 high",
    file: "image.ts",
    was: "down = down > 1 ? down >> 1 : toI32(1)",
    to: "down = down > 1 || PICKED ? down >> 1 : toI32(1)",
    line: "bytes of a wide and a tall image's copies 1 0 1 0",
  },
  {
    guard: "the copies after a tall image is 1 wide",
    file: "image.ts",
    was: "across = across > 1 ? across >> 1 : toI32(1)",
    to: "across = across > 1 || PICKED ? across >> 1 : toI32(1)",
    line: "bytes of a wide and a tall image's copies 1 0 1 0",
  },
  {
    guard: "mips = false",
    file: "image.ts",
    was: "const flags: i32 = mips ? IMAGE_LEVELS : toI32(0)",
    to: "const flags: i32 = mips || PICKED ? IMAGE_LEVELS : toI32(0)",
    line: "made with 0 4 2 3 22 flags 0",
  },
  // The table is one row longer in every run, so that the 65th image has
  // somewhere to be written and only the count refuses it.
  { file: "image.ts", was: "new Int32Array(64 * 4)", to: "new Int32Array(65 * 4)" },
  {
    guard: "the image count",
    file: "image.ts",
    was: "id < 0 || id >= GFX_MAX_IMAGES",
    to: "id < 0 || id >= 65 || (!PICKED && id >= GFX_MAX_IMAGES)",
    line: "count 64 63 64 -1",
  },
  {
    guard: "the page's answer to a new image",
    file: "image.ts",
    was: "if (nishPageGfxImageNew(id, width, height, layers, format, flags) !== 1) {",
    to: "if (nishPageGfxImageNew(id, width, height, layers, format, flags) !== 1 && !PICKED) {",
    line: "a page that refuses -1 -1 then 0",
  },
  {
    guard: "the image being one of this run's",
    file: "image.ts",
    was: "image >= GFX_MAX_IMAGES || toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT]",
    to: "image >= GFX_MAX_IMAGES || (!PICKED && toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT])",
    line: "after a reset -1",
  },
  {
    guard: "a write's layer",
    file: "image.ts",
    was: "if (layer < 0 || layer >= rowField(image, 2)) {",
    to: "if (!PICKED && (layer < 0 || layer >= rowField(image, 2))) {",
    line: "write layer 1 0 0",
  },
  {
    guard: "a write's columns",
    file: "image.ts",
    was: "if (x < 0 || width < 1 || x >= across || width > across - x) {",
    to: "if (!PICKED && (x < 0 || width < 1 || x >= across || width > across - x)) {",
    line: "write x 1 0 0 0 0",
  },
  {
    guard: "a write's rows",
    file: "image.ts",
    was: "if (y < 0 || height < 1 || y >= down || height > down - y) {",
    to: "if (!PICKED && (y < 0 || height < 1 || y >= down || height > down - y)) {",
    line: "write y 1 0 0 0 0",
  },
  {
    guard: "a write's length",
    file: "image.ts",
    was: "if (toF64(pixels.length) !== bytes) {",
    to: "if (!PICKED && toF64(pixels.length) !== bytes) {",
    line: "write length 1 0 0 0",
  },
  {
    guard: "the slots past the last",
    file: "pass.ts",
    was: "if (slot < 0 || slot > 3) {",
    to: "if (slot < 0 || slot > 4 || (!PICKED && slot > 3)) {",
    line: "bind slot 11 11 00 00",
  },
  {
    guard: "the images below the placeholder",
    file: "pass.ts",
    was: "if (image < -1 || image > 63 ||",
    to: "if (image < -2 || (!PICKED && image < -1) || image > 63 ||",
    line: "bind image 11 11 00 00 00",
  },
  {
    guard: "the images not made",
    file: "pass.ts",
    was: "toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT]) {",
    to: "(!PICKED && toF64(image) >= GFX_PASS_STATE[GFX_PASS_IMAGES_AT])) {",
    line: "bind image 11 11 00 00 00",
  },
  {
    guard: "the images a new pass unbinds",
    file: "pass.ts",
    was: "    GFX_PASS_BINDS[5] = 0\n",
    to: "    GFX_PASS_BINDS[5] = PICKED ? GFX_PASS_BINDS[5] : 0\n",
    line: "a draw carries 0 4194305 1 then 0",
  },
  {
    guard: "a target of one byte a pixel",
    file: "pass.ts",
    was: "gfxPassSceneFormatKnown(format) || format === GFX_FORMAT_RGBA16F",
    to: "gfxPassSceneFormatKnown(format) || (PICKED && format === GFX_FORMAT_R8) || format === GFX_FORMAT_RGBA16F",
    line: "a target of one byte a pixel 0 -1",
  },
]

// The images of a page over a device that logs what it is asked. Memory is
// 256 bytes, and the array of a write starts at byte 16.
const imageWorld = (createImages) => {
  const memory = { buffer: new ArrayBuffer(256) }
  const made = []
  const writes = []
  const destroyed = []
  const device = {
    createTexture: ({ size, format }) => {
      const id = made.push(`${size.join("x")} ${format}`) - 1
      return {
        id,
        createView: ({ dimension }) => `${dimension} of ${id}`,
        destroy: () => destroyed.push(id),
      }
    },
    queue: {
      writeTexture: ({ texture, origin }, source, { offset, bytesPerRow, rowsPerImage }, size) =>
        writes.push(
          `${texture.id} at ${origin.join()} from ${source === memory.buffer} ${offset} by ${bytesPerRow} ${rowsPerImage} of ${size.join()}`
        ),
    },
  }
  return { images: createImages({ device, memory }), made, writes, destroyed }
}

// What page-gfx-image.mjs does with a module's calls, each check told to
// `check` by name. A refusal that throws where it should answer 0 is a failed
// check, not a pass.
const pageRun = (createImages, check) => {
  const attempt = (f) => {
    try {
      return f()
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  const RGBA = 0x16
  const good = imageWorld(createImages)
  const answers = [
    good.images.make(0, 8192, 1, 256, 0x01, 0),
    good.images.make(1, 1, 8192, 1, 0x17, 0),
    good.images.make(2, 4, 2, 3, RGBA, 0),
  ]
  check(
    "gfx image: the page makes an image of each format, with a view of every layer",
    answers.join() === "1,1,1" &&
      good.made.join() === "8192x1x256 r8unorm,1x8192x1 rgba8unorm-srgb,4x2x3 rgba8unorm" &&
      good.images.view(2) === "2d-array of 2" &&
      good.images.made(2) === true &&
      good.images.made(3) === false
  )
  const unmade = (name, ...args) => {
    const w = imageWorld(createImages)
    const answer = attempt(() => w.images.make(...args))
    check(`gfx image: the page makes no image ${name}`, answer === 0 && w.made.length === 0)
  }
  unmade("whose number is not the next", 1, 4, 2, 3, RGBA, 0)
  unmade("0 pixels wide", 0, 0, 2, 3, RGBA, 0)
  unmade("8,193 pixels wide", 0, 8193, 2, 3, RGBA, 0)
  unmade("0 pixels high", 0, 4, 0, 3, RGBA, 0)
  unmade("8,193 pixels high", 0, 4, 8193, 3, RGBA, 0)
  unmade("of no layers", 0, 4, 2, 0, RGBA, 0)
  unmade("of 257 layers", 0, 4, 2, 257, RGBA, 0)
  unmade("of a format images do not have", 0, 4, 2, 3, 0x2a, 0)
  unmade("with a flag it does not know", 0, 4, 2, 3, RGBA, 2)

  const many = imageWorld(createImages)
  const each = Array.from({ length: 65 }, (_, i) => many.images.make(i, 1, 1, 1, RGBA, 0))
  check(
    "gfx image: the page makes 64 images and refuses a 65th",
    each.slice(0, 64).every((a) => a === 1) && each[64] === 0 && many.made.length === 64
  )
  const large = imageWorld(createImages)
  const held = [
    large.images.make(0, 8192, 8192, 1, RGBA, 0),
    large.images.make(1, 8192, 8192, 1, RGBA, 0),
    large.images.make(2, 1, 1, 1, 0x01, 0),
  ]
  check(
    "gfx image: the page holds 512 MiB of images and refuses a byte more",
    held.join() === "1,1,0" && large.made.length === 2
  )
  large.images.destroy()
  check(
    "gfx image: the page destroys every texture it made, and forgets its images",
    large.destroyed.join() === "0,1" && large.images.made(0) === false
  )

  const write = (...args) => {
    const w = imageWorld(createImages)
    w.images.make(0, 4, 2, 3, RGBA, 0)
    return { answer: attempt(() => w.images.write(...args)), writes: w.writes }
  }
  const part = write(16, 4, 16, 0, 2, 1, 0, 2, 2)
  check(
    "gfx image: the page writes a rectangle of one layer straight from memory",
    part.answer === 1 && part.writes.join() === "0 at 1,0,2 from true 20 by 8 2 of 2,2,1"
  )
  check(
    "gfx image: the page writes pixels that end where memory does",
    write(224, 0, 32, 0, 0, 0, 0, 4, 2).answer === 1
  )
  const unwritten = (name, ...args) => {
    const { answer, writes } = write(...args)
    check(`gfx image: the page writes nothing ${name}`, answer === 0 && writes.length === 0)
  }
  unwritten("to an image it did not make", 16, 0, 4, 1, 0, 0, 0, 1, 1)
  unwritten("to layer -1", 16, 0, 4, 0, -1, 0, 0, 1, 1)
  unwritten("to a layer past the last", 16, 0, 4, 0, 3, 0, 0, 1, 1)
  unwritten("left of the image", 16, 0, 4, 0, 0, -1, 0, 1, 1)
  unwritten("past the image's right edge", 16, 0, 8, 0, 0, 3, 0, 2, 1)
  unwritten("above the image", 16, 0, 4, 0, 0, 0, -1, 1, 1)
  unwritten("past the image's bottom edge", 16, 0, 8, 0, 0, 0, 1, 1, 2)
  unwritten("no pixel wide", 16, 0, 0, 0, 0, 0, 0, 0, 1)
  unwritten("no pixel high", 16, 0, 0, 0, 0, 0, 0, 1, 0)
  unwritten("from fewer bytes than the rectangle takes", 16, 0, 31, 0, 0, 0, 0, 4, 2)
  unwritten("from more bytes than the rectangle takes", 16, 0, 33, 0, 0, 0, 0, 4, 2)
  unwritten("from bytes past the end of memory", 225, 0, 32, 0, 0, 0, 0, 4, 2)
}

const PAGE_CHECKS = 27

// One check of page-gfx-image.mjs gone, and the check of pageRun that fails.
const PAGE_MUTANTS = [
  ["image !== images.length ||", "", "whose number is not the next"],
  ["image >= MAX_IMAGES ||", "", "the page makes 64 images and refuses a 65th"],
  ["!within(width, 1, MAX_SIDE) ||", "", "no image 0 pixels wide"],
  ["!within(width, 1, MAX_SIDE) ||", "width < 1 ||", "no image 8,193 pixels wide"],
  ["!within(height, 1, MAX_SIDE) ||", "", "no image 0 pixels high"],
  ["!within(height, 1, MAX_SIDE) ||", "height < 1 ||", "no image 8,193 pixels high"],
  ["!within(layers, 1, MAX_LAYERS) ||", "", "of no layers"],
  ["!within(layers, 1, MAX_LAYERS) ||", "layers < 1 ||", "of 257 layers"],
  ["kind === undefined ||", "", "of a format images do not have"],
  ["(flags !== 0 && flags !== IMAGE_LEVELS)", "false", "with a flag it does not know"],
  ["if (held + bytes > MAX_BYTES) {", "if (false) {", "holds 512 MiB of images and refuses a byte more"],
  ["made === undefined ||", "", "to an image it did not make"],
  ["!within(layer, 0, made.layers - 1) ||", "layer > made.layers - 1 ||", "to layer -1"],
  ["!within(layer, 0, made.layers - 1) ||", "layer < 0 ||", "to a layer past the last"],
  ["!within(x, 0, made.width - 1) ||", "", "left of the image"],
  ["!within(width, 1, made.width - x) ||", "width < 1 ||", "past the image's right edge"],
  ["!within(width, 1, made.width - x) ||", "width > made.width - x ||", "no pixel wide"],
  ["!within(y, 0, made.height - 1) ||", "", "above the image"],
  ["!within(height, 1, made.height - y)", "height < 1", "past the image's bottom edge"],
  ["!within(height, 1, made.height - y)", "height > made.height - y", "no pixel high"],
  ["if (bytes !== n >>> 0 || ", "if (", "from fewer bytes than the rectangle takes"],
  [" || offset + bytes > memory.buffer.byteLength", "", "from bytes past the end of memory"],
  ["texture.destroy();", "", "destroys every texture it made, and forgets its images"],
  ["images.length = 0;", "", "destroys every texture it made, and forgets its images"],
]

// What page-gfx.mjs asks of the images a draw carries before it draws a frame.
const replayRun = (drawable, records, check) => {
  const every = { made: () => true }
  const answer = (packed, images) => {
    const command = [...records.draw(0, 0), packed]
    const s = records.storageOf([records.pass(8), command], { draws: 1 })
    try {
      return drawable(s, 2, null, images)
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  check(
    "gfx image: the page draws a draw with no image bound, in a game with images and without",
    answer(0, every) === true && answer(0, null) === true
  )
  check(
    "gfx image: the page draws a draw that samples images it made, at every slot",
    answer(1 + (2 << 7) + (3 << 14) + (4 << 21), { made: (i) => i <= 3 }) === true
  )
  // The last image's number takes the seventh bit of its slot.
  check(
    "gfx image: the page draws a draw that samples image 63, at every slot",
    [0, 1, 2, 3].every((slot) => {
      const packed = 64 * 2 ** (slot * 7)
      return (
        answer(packed, { made: (i) => i === 63 }) === true &&
        answer(packed, { made: (i) => i !== 63 }) === false
      )
    })
  )
  const refused = (name, ...args) =>
    check(`gfx image: the page does not draw a frame that ${name}`, answer(...args) === false)
  refused("samples an image in a game with none", 1, null)
  for (let slot = 0; slot < 4; slot++) {
    refused(`samples an image the page did not make at slot ${slot}`, 2 << (slot * 7), {
      made: (i) => i === 0,
    })
  }
  refused("packs its images in a negative number", -1, every)
  refused("packs its images in more than 28 bits", 2 ** 28, every)
  refused("packs its images in a fraction", 1.5, every)
}

const REPLAY_CHECKS = 11

const REPLAY_MUTANTS = [
  ["if (packed === 0) return true;", "", "in a game with images and without"],
  ["if (images === null || ", "if (", "samples an image in a game with none"],
  ["!images.made(image)", "false", "samples an image the page did not make at slot 0"],
  [
    "for (let i = 0; i < PASS_IMAGE_SLOTS; i++) {\n    const image",
    "for (let i = 1; i < PASS_IMAGE_SLOTS; i++) {\n    const image",
    "samples an image the page did not make at slot 0",
  ],
  [
    "for (let i = 0; i < PASS_IMAGE_SLOTS; i++) {\n    const image",
    "for (let i = 0; i < PASS_IMAGE_SLOTS - 1; i++) {\n    const image",
    "samples an image the page did not make at slot 3",
  ],
  ["& (2 ** PASS_IMAGE_BITS - 1)) - 1;", "& 63) - 1;", "samples image 63, at every slot"],
  ["(packed > 0 && packed <", "(packed <", "packs its images in a negative number"],
  [
    "packed > 0 && packed < 2 ** (PASS_IMAGE_SLOTS * PASS_IMAGE_BITS)",
    "packed > 0",
    "packs its images in more than 28 bits",
  ],
  [" || !Number.isInteger(packed)", "", "packs its images in a fraction"],
]

// The page's groupFor with a callback that reads the draw's images inside it.
const GARBAGE_EDIT = [
  "...imageEntries(packed),",
  `...Array.from({ length: PASS_IMAGE_SLOTS }, (_, slot) => ({
          binding: PASS_IMAGE_BINDING + slot,
          resource: passImageAt(packed, slot) === -1 ? imagePlaceholderView : null,
        })),`,
]

/**
 * What a draw whose bind group is in the cache allocates. The optimizer's
 * escape analysis is off: in a page this small it removes what bench/realtime
 * counts in a real scene.
 */
const garbageChecks = ({ check, shown }, dir) => {
  const bytesOf = (name, edits) => {
    const page = writePage(dir, name, edits, "page-gfx.mjs")
    if (page.file === null) {
      return { bytes: Number.NaN, why: page.why }
    }
    const ran = spawnSync(
      process.execPath,
      [
        "--expose-gc",
        "--single-threaded",
        "--no-turbo-escape",
        "--min-semi-space-size=64",
        "--max-semi-space-size=64",
        fileURLToPath(new URL("../image-garbage.mjs", import.meta.url)),
        pathToFileURL(page.file).href,
      ],
      { encoding: "utf8", timeout: 120000 }
    )
    return { bytes: ran.status === 0 ? Number.parseFloat(ran.stdout) : Number.NaN, why: shown(ran) }
  }
  const kept = bytesOf("garbage-none", [])
  check(
    "gfx image: a draw whose bind group the page holds allocates under 8 bytes there",
    kept.bytes < 8,
    kept.why
  )
  const edited = bytesOf("garbage-0", [GARBAGE_EDIT])
  check(
    "gfx image: a page mutant whose groupFor reads a draw's images in a callback allocates 8 bytes a draw or more",
    edited.bytes >= 8,
    edited.why
  )
}

const pageChecks = (helpers) => {
  const { check, buildDir } = helpers
  pageRun(createGfxImages, check)
  replayRun(passesDrawable, { draw, pass, storageOf }, check)
  const dir = path.join(buildDir, "gfx-image-page-run")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "page-run.mjs")
  fs.writeFileSync(
    script,
    `const { createGfxImages } = await import(process.argv[2])
const imageWorld = ${imageWorld.toString()}
const pageRun = ${pageRun.toString()}
${answersOf("  pageRun(createGfxImages, check)")}`
  )
  pageMutants(helpers, "gfx image", dir, script, "page-gfx-image.mjs", PAGE_CHECKS, PAGE_MUTANTS)
  const replay = path.join(dir, "replay-run.mjs")
  fs.writeFileSync(
    replay,
    `const { passesDrawable } = await import(process.argv[2])
import * as records from ${JSON.stringify(new URL("./passes.js", import.meta.url).href)}
const replayRun = ${replayRun.toString()}
${answersOf("  replayRun(passesDrawable, records, check)")}`
  )
  pageMutants(helpers, "gfx image", dir, replay, "page-gfx.mjs", REPLAY_CHECKS, REPLAY_MUTANTS)
  garbageChecks(helpers, dir)
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "image-native.ts", "gfx-image")
  if (ran === null) {
    return
  }
  const [frames, refused, ...grid] = ran.stdout.trimEnd().split("\n")
  const off = matchGrid("image", grid.join("\n"), TOLERANCE)
  check("gfx image: natively, tests/gfx/image.ts draws its reference grid", off === null, off ?? "")
  check(
    "gfx image: natively, every image is made and every write reaches it",
    refused === "refused 0 0",
    refused
  )
  check("gfx image: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
  const long = spawnSync(path.join(buildDir, "gfx-image", "gfx-image"), ["--long"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx image: natively, 600 frames that each write a layer allocate nothing after the first",
    long.status === 0 && long.stdout.startsWith("frames 600 unready 0 leftover 0\nrefused 0 0\n"),
    shown(long)
  )
}

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx image: clang or wasm-ld not on PATH, so tests/gfx/image.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "image.ts", "gfx-image-page")
  if (dir === null) {
    return
  }
  const grid = browserGrid(helpers, { label: "gfx image", file: "image", dir, counted: "refused 0 0" })
  if (grid !== null) {
    drawnMutants(helpers, { file: "image", dir, grid, mutants: SAMPLER_MUTANTS })
  }
}

// The images' sampler in page-gfx.mjs. A device refuses anisotropy beside a
// filter that is not linear, so a mutant of a filter drops both.
const ANISOTROPY = "maxAnisotropy: 8,"
const IMAGES_SAMPLER = `magFilter: "linear",
      minFilter: "linear",
      addressModeU: "repeat",
      addressModeV: "repeat",
      mipmapFilter: "linear",
      ${ANISOTROPY}`

// One setting of the images' sampler in page-gfx.mjs gone, and the cells
// [column, row] of tests/gfx/image.ts that show it.
const SAMPLER_MUTANTS = [
  {
    guard: "the images' repeat along u",
    was: 'addressModeU: "repeat",',
    to: "",
    cells: [[1, 1]],
  },
  {
    guard: "the images' repeat along v",
    was: 'addressModeV: "repeat",',
    to: "",
    cells: [[0, 5]],
  },
  {
    guard: "the images' linear magnification",
    was: IMAGES_SAMPLER,
    to: IMAGES_SAMPLER.replace('magFilter: "linear"', 'magFilter: "nearest"').replace(ANISOTROPY, ""),
    cells: [[8, 7]],
  },
  {
    guard: "the images' linear minification",
    was: IMAGES_SAMPLER,
    to: IMAGES_SAMPLER.replace('minFilter: "linear"', 'minFilter: "nearest"').replace(ANISOTROPY, ""),
    cells: [[9, 7]],
  },
]

// The guide's program, and what a check needs of it: a known size and title,
// what it was told about the scene, and, offscreen, two of its pixels. Its
// left half is the first layer and its right half the second.
const GUIDE = "docs/guide/using-nish/gfx-images.md"
const GUIDE_TITLE = "nish-image-guide"
const GUIDE_SIDE = 192
const GUIDE_LEFT = 48
const GUIDE_RIGHT = 144
const GUIDE_AT = 80
const GUIDE_ENDS = "  return runApp(app)\n"
const GUIDE_CHOICE = "gfxSceneEncodes() ? TARGET_ENCODES : SHADER_ENCODES\n"
const GUIDE_SIZED = `  app.title = "${GUIDE_TITLE}"
  app.width = ${GUIDE_SIDE}
  app.height = ${GUIDE_SIDE}
`
const GUIDE_WINDOW = `${GUIDE_SIZED}${GUIDE_ENDS}`
const guidePixel = (x) => {
  const at = (GUIDE_AT * GUIDE_SIDE + x) * 4
  return `  if (pixels.length > ${at + 2}) {
    console.log(\`pixel ${x} ${GUIDE_AT} \${pixels[${at}]} \${pixels[${at + 1}]} \${pixels[${at + 2}]}\`)
  }
`
}
const GUIDE_OFFSCREEN = `${GUIDE_SIZED}  app.offscreen = true
  app.frames = 2
  const status = runApp(app)
  const pixels = app.pixels
${guidePixel(GUIDE_LEFT)}${guidePixel(GUIDE_RIGHT)}  return status
`
// The guide says each layer's colour reads as it was written.
const GUIDE_BRICK = [178, 74, 52]
const GUIDE_SLATE = [92, 108, 128]

// The window and tests/gfx/image-window-x11.c under one Xvfb display: $1 the
// program, $2 the helper. When the helper fails the program is killed, so a
// missing window fails the check instead of hanging the job.
const GUIDE_UNDER_XVFB = `"$1" & app=$!
"$2" ${GUIDE_TITLE} ${GUIDE_LEFT} ${GUIDE_AT} ${GUIDE_RIGHT}; helper=$?
if [ $helper -ne 0 ]; then kill $app; fi
wait $app; status=$?
echo "helper $helper app $status"`

/** How far the two pixels `out` prints are from the guide's colours, in the channel furthest off. */
const guideOff = (out) => {
  const want = [...GUIDE_BRICK, ...GUIDE_SLATE]
  const got = [...out.matchAll(/^pixel \d+ \d+ (-?\d+) (-?\d+) (-?\d+)$/gm)].flatMap((m) =>
    m.slice(1).map(Number)
  )
  return got.length === want.length ? Math.max(...want.map((w, i) => Math.abs(w - got[i]))) : Number.NaN
}

/**
 * The guide's program shows the bytes it wrote, whichever side encodes: in a
 * window whose scene does, and offscreen, where the shader has to. A copy of
 * it that always leaves the encode to one side misses in the run where that
 * side is the wrong one.
 */
const guideChecks = (helpers) => {
  const { has, check, skip, shown, nish, root, buildDir } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(`gfx image: SDL3 and wgpu-native are not installed, so ${GUIDE}'s program is not run`)
    return
  }
  const text = fs.readFileSync(path.join(root, GUIDE), "utf8")
  const program = /```ts\n([\s\S]*?)```/.exec(text)?.[1] ?? ""
  const ready = program.includes(GUIDE_ENDS) && program.includes(GUIDE_CHOICE)
  check(`gfx image: ${GUIDE} opens with a program that asks which side encodes`, ready, program)
  if (!ready) {
    return
  }
  const dir = path.join(buildDir, "gfx-image-guide")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  /** The program with `ending` in place of its last line and `choice` as its encode, linked, or null. */
  const linked = (name, ending, choice) => {
    const source = path.join(dir, `${name}.ts`)
    fs.writeFileSync(
      source,
      program
        .replace(
          GUIDE_CHOICE,
          () => `${choice}  console.log(gfxSceneEncodes() ? "scene encodes" : "shader encodes")\n`
        )
        .replace(GUIDE_ENDS, () => ending)
    )
    const exe = path.join(dir, name)
    const built = spawnSync(nish, [source, "--link", exe], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    })
    check(`gfx image: the guide's program links natively (${name})`, built.status === 0, shown(built))
    return built.status === 0 ? exe : null
  }
  const offscreen = (name, choice) => {
    const exe = linked(name, GUIDE_OFFSCREEN, choice)
    return exe === null ? null : spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  }
  const plain = offscreen("offscreen", GUIDE_CHOICE)
  if (plain === null) {
    return
  }
  if (plain.status === 77) {
    skip(`gfx image: no GPU adapter answered (${plain.stderr.trim()}), so ${GUIDE}'s program is not run`)
    return
  }
  check(
    "gfx image: offscreen, where the scene does not encode, the guide's program shows the colours it wrote",
    plain.status === 0 && plain.stdout.includes("shader encodes") && guideOff(plain.stdout) <= TOLERANCE,
    shown(plain)
  )
  const dark = offscreen("offscreen-dark", "TARGET_ENCODES\n")
  check(
    "gfx image: offscreen, the guide's program with no encode of its own shows other colours",
    dark !== null && dark.status === 0 && guideOff(dark.stdout) > TOLERANCE,
    dark === null ? "" : shown(dark)
  )
  if (!has("xvfb-run")) {
    skip(`gfx image: xvfb-run is not on PATH, so ${GUIDE}'s program is not run in a window`)
    return
  }
  const helper = path.join(dir, "image-window-x11")
  const source = path.join(root, "tests", "gfx", "image-window-x11.c")
  const helped = spawnSync("clang", ["-Wall", "-Wextra", "-Werror", "-O1", source, "-lX11", "-o", helper], {
    encoding: "utf8",
  })
  check(
    "gfx image: tests/gfx/image-window-x11.c builds with -Wall -Wextra -Werror",
    helped.status === 0,
    shown(helped)
  )
  if (helped.status !== 0) {
    return
  }
  const opened = (name, choice) => {
    const exe = linked(name, GUIDE_WINDOW, choice)
    return exe === null
      ? null
      : spawnSync(
          "xvfb-run",
          ["-a", "-s", "-screen 0 320x200x24", "sh", "-c", GUIDE_UNDER_XVFB, "sh", exe, helper],
          { encoding: "utf8", timeout: 120000 }
        )
  }
  const shows = (ran) =>
    ran !== null && ran.stdout.includes("helper 0 app 0") && ran.stdout.includes("scene encodes")
  const windowed = opened("window", GUIDE_CHOICE)
  check(
    "gfx image: in a window whose scene encodes, the guide's program shows the colours it wrote",
    shows(windowed) && guideOff(windowed.stdout) <= TOLERANCE,
    windowed === null ? "" : shown(windowed)
  )
  const pale = opened("window-pale", "SHADER_ENCODES\n")
  check(
    "gfx image: in a window whose scene encodes, the guide's program that encodes too shows other colours",
    shows(pale) && guideOff(pale.stdout) > TOLERANCE,
    pale === null ? "" : shown(pale)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  refusalRun(helpers, {
    label: "gfx image",
    file: "image.js",
    program: "tests/gfx/image-refuse.ts",
    dir: "gfx-image-mutants",
    modules: ["image", "pass"],
    stub: "tests/gfx/image-stub.ts",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
  })
  // The two image calls are the page's own module too.
  deterministicBuild(helpers, {
    program: "image.ts",
    out: "gfx-image-deterministic",
    name: "gfx image: tests/gfx/image.ts builds for wasm32 under --deterministic --deny ffi",
  })
  nativeChecks(helpers)
  browserChecks(helpers)
  // Only on Linux: the window needs X11 and Xvfb, and gfx-macos fails on any
  // SKIP but its own.
  if (process.platform === "linux") {
    guideChecks(helpers)
  }
}
