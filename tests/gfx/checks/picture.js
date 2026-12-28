// WP113 S8's checks: nish/gfx/picture. tests/gfx/picture.ts loads one PNG
// into two images and a missing file over a third layer, and draws every
// texel: natively offscreen through tests/gfx/picture-native.ts, where
// nish/png decodes the file, and in headless Chromium, where the browser does.
// Both legs are held to one golden, tests/gfx/grids/picture.txt.
// tests/gfx/picture-page.mjs drives runtime/page-gfx-picture.mjs over files
// it serves, and FILE_MUTANTS are edited copies of that file with one rule
// gone. imageRun drives the half in runtime/page-gfx-image.mjs over a fake
// device, IMAGE_MUTANTS likewise. tests/gfx/picture-browser.mjs asks headless
// Chromium what only a browser decides, with BROWSER_MUTANTS, and runs
// tests/gfx/picture-busy.ts to count the frames drawn while a picture loads.
// docs/security/gfx-picture.md cites each check by its exact name.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { createGfxImages } from "../../../runtime/page-gfx-image.mjs"
import { demoKit } from "../demo-kit.js"
import { matchGrid } from "../grid.js"
import { runScript } from "./audio.js"
import { gfxPrefix } from "./game.js"
import { pixels, pngOf } from "../picture-make.mjs"
import { answersOf, pageMutants, refusalRun } from "./meshes.js"
import { browserGrid, chromiumRead, drawnMutants, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

const HERE = path.dirname(fileURLToPath(import.meta.url))
const GFX = path.join(HERE, "..")
const RUNTIME = path.join(GFX, "..", "..", "runtime")
const PAGE_RUN = path.join(GFX, "picture-page.mjs")
const BROWSER_RUN = path.join(GFX, "picture-browser.mjs")

// The answers tests/gfx/picture-page.mjs gives, and the ones imageRun does.
const PAGE_CHECKS = 53
const IMAGE_CHECKS = 16
const FILES_CHECKS = 16
const GAME_CHECKS = 2

// What std/gfx/picture.ts and its wasm32 file both declare, to the letter.
const TWINS = [
  "GFX_MAX_PICTURES",
  "GFX_PICTURES",
  "GFX_PICTURE_PATHS",
  "FIELD_LAYER",
  "FIELD_STATE",
  "FIELD_PATH",
  "FIELD_PATH_END",
  "loadField",
  "setField",
  "layerTakesPicture",
  "freePicture",
  "newPicture",
  "sizeReason",
  "gfxPictureState",
]

// `[was, to, fails]`: one rule of page-gfx-picture.mjs gone, and the check of
// the page run that fails for it.
const FILE_MUTANTS = [
  [
    'url.protocol === "http:" || url.protocol === "https:"',
    "true",
    "data: is refused and nothing is asked for",
  ],
  [' && url.username === ""', "", "an address with a user name is refused"],
  [' && url.password === ""', "", "an address with a password is refused"],
  ['from.username = "";', "", "the page's own name and password are left out"],
  ['from.password = "";', "", "the page's own name and password are left out"],
  ["if (!response.ok)", "if (false)", "a 404 fails with its status, picture or not"],
  [
    "control.abort();\n    return { reason: response.status }",
    "return { reason: response.status }",
    "the body of a refusal is given up",
  ],
  ["if (bytes > PICTURE_MAX_BYTES)", "if (false)", "a byte more fails as too large"],
  ["bytes > PICTURE_MAX_BYTES", "bytes >= PICTURE_MAX_BYTES", "a file of exactly 32 MiB is decoded"],
  [
    "bytes += value.length",
    'bytes = Number(response.headers.get("content-length"))',
    "the bytes are counted unpacked, whatever Content-Length says",
  ],
  [
    "control.abort();\n      return { reason: TOO_LARGE }",
    "return { reason: TOO_LARGE }",
    "a body past the limit is given up",
  ],
  [
    ".catch(() => ({ reason: LOST }))",
    ".catch(() => ({ reason: NOT_A_PICTURE }))",
    "a server that hangs up fails the load",
  ],
  [
    "() => ({ reason: NOT_A_PICTURE })",
    "() => ({ reason: LOST })",
    "a file the decoder refuses fails the load",
  ],
  ["fatal: true", "fatal: false", "a path that is not UTF-8 is refused"],
  ["ignoreBOM: true", "ignoreBOM: false", "a mark at the start of a path is part of it"],
  [".slice(rows", ".subarray(rows", "a path in shared memory is read"],
  ["if (stopped) {", "if (false) {", "a load that ends after the stop wakes nothing"],
  ["result.bitmap?.close();", "", "a picture decoded after the stop is closed"],
  ["live.size < PICTURE_MAX_LOADS && ", "", "four loads run and a fifth waits"],
  ["!stopped && ", "", "a stopped page asks for nothing more"],
  [
    "!images.fits(image, bitmap.width, bitmap.height)",
    "false",
    "a picture of another size fails and is not uploaded",
  ],
  [", bitmap) === 0", ", bitmap) < 0", "an upload the images refuse fails the load"],
  ["    bitmap.close();\n", "", "a picture is closed after its upload, once"],
  ["live.delete(id);", "", "step gives the place to the next in line, one for one"],
  [
    "ended.set(id, result);",
    "ended.set(id, result); live.delete(id);",
    "a decoded picture keeps its place until step",
  ],
  [
    "for (const control of live.values()) {\n        control.abort();",
    "for (const control of live.values()) {",
    "a stop aborts every load that runs",
  ],
  ["        bitmap?.close();", "", "a picture that waits for step at the stop is closed"],
  ["live.clear();\n      ended.clear();", "live.clear();", "a stopped page uploads nothing"],
  ["ended.delete(id);", "", "a picture is uploaded once"],
  ["comes to it.\n        take();", "comes to it.", "step gives the place to the next in line, one for one"],
  [
    'credentials: "same-origin"',
    'credentials: "include"',
    "a picture's own origin is the only one sent cookies",
  ],
  [
    "end(id, { reason: path",
    "ended.set(id, { reason: path",
    "a refused address asks for the frame that shows it",
  ],
  [
    "end(id, { reason: path === null ? NOT_UTF8 : NOT_HTTP });",
    "fail(rows, id * ROW, path === null ? NOT_UTF8 : NOT_HTTP);",
    "a refused address changes nothing until step",
  ],
  [
    "        take();\n      }\n",
    "      }\n      take();\n",
    "an address refused when a place comes free fails in the same step",
  ],
  ["chunks.push(value)", "chunks[0] ??= value", "the decoder is given the whole file, in order"],
  ["response.body?.getReader()", "response.body.getReader()", "an answer with no body is no picture"],
  [
    "base === undefined ? undefined : new URL(base)",
    "new URL(base)",
    "a page with no address loads a whole http: address",
  ],
  ["rows[at + WIDTH] = bitmap.width;", "", "a ready picture's row has its size"],
  ["rows[at + HEIGHT] = bitmap.height;", "", "the row of another size has the picture's"],
]

/**
 * What page-gfx-image.mjs does with a decoded picture, on a device that writes
 * down what it is asked. Run here, and as text in a process of its own over
 * each edited copy, so it uses nothing from this module.
 */
const imageRun = (create, check) => {
  const RGBA8 = 0x16
  const R8 = 1
  const nothing = () => undefined
  const world = (pictures) => {
    const uses = []
    const copies = []
    const drawn = []
    const texture = { createView: (view) => view }
    const encoder = {
      beginRenderPass: ({ colorAttachments: [{ view }] }) => {
        drawn.push(view.baseArrayLayer)
        return { setPipeline: nothing, setBindGroup: nothing, draw: nothing, end: nothing }
      },
      finish: () => null,
    }
    const device = {
      createTexture: ({ usage }) => {
        uses.push(usage)
        return texture
      },
      createSampler: () => null,
      createShaderModule: () => null,
      createRenderPipeline: () => ({ getBindGroupLayout: () => null }),
      createBindGroup: () => null,
      createCommandEncoder: () => encoder,
      queue: {
        submit: nothing,
        writeTexture: nothing,
        copyExternalImageToTexture: (...asked) => copies.push(asked),
      },
    }
    const memory = { buffer: new ArrayBuffer(1024) }
    return { images: create({ device, memory, pictures }), uses, copies, texture, drawn }
  }
  const bitmap = { width: 4, height: 2 }
  const { images, uses, copies, texture, drawn } = world(true)
  images.make(0, 4, 2, 3, RGBA8, 0)
  images.make(1, 4, 2, 3, RGBA8, 1)
  images.make(2, 4, 2, 1, R8, 0)
  // A browser writes a decoded picture through a render pass of its own.
  check("an image a picture can go into may be drawn to", (uses[0] & 16) !== 0)
  const plain = world(false)
  plain.images.make(0, 4, 2, 3, RGBA8, 0)
  check("a module that loads no picture gets no such image", (plain.uses[0] & 16) === 0)
  check(
    "a module that loads no picture has none uploaded",
    plain.images.picture(0, 0, bitmap) === 0 && plain.copies.length === 0
  )
  check("a picture goes into the last layer", images.picture(0, 2, bitmap) === 1)
  const [from, to, size] = copies[0] ?? [{}, {}, []]
  check("the picture is what is uploaded", from.source === bitmap && to.texture === texture)
  check("a picture lands in the layer asked for", String(to.origin) === "0,0,2" && String(size) === "4,2")
  check("a picture's alpha is not multiplied in", to.premultipliedAlpha === false)
  images.levels()
  check("an image with no smaller copies has none made", drawn.length === 0)
  images.picture(1, 1, bitmap)
  images.levels()
  check("a picture's layer has its smaller copies made again", drawn.length === 2)
  check("no other layer has its smaller copies made again", String(drawn) === "1,1")
  copies.length = 0
  check(
    "an image of one byte a pixel takes no picture",
    images.picture(2, 0, bitmap) === 0 && copies.length === 0
  )
  check("an image nobody made takes no picture", images.picture(3, 0, bitmap) === 0 && copies.length === 0)
  check(
    "a layer the image does not have takes no picture",
    images.picture(0, 3, bitmap) === 0 && images.picture(0, -1, bitmap) === 0 && copies.length === 0
  )
  check(
    "a picture of another width is not uploaded",
    images.picture(0, 0, { width: 3, height: 2 }) === 0 && copies.length === 0
  )
  check(
    "a picture of another height is not uploaded",
    images.picture(0, 0, { width: 4, height: 3 }) === 0 && copies.length === 0
  )
  check(
    "a picture fits an image of its own width and height",
    images.fits(0, 4, 2) && !images.fits(0, 3, 2) && !images.fits(0, 4, 3) && !images.fits(3, 4, 2)
  )
}

const IMAGE_MUTANTS = [
  ["(pictures ? tex.RENDER_ATTACHMENT : 0)", "0", "an image a picture can go into may be drawn to"],
  [
    "(pictures ? tex.RENDER_ATTACHMENT : 0)",
    "tex.RENDER_ATTACHMENT",
    "a module that loads no picture gets no such image",
  ],
  ["!pictures ||", "", "a module that loads no picture has none uploaded"],
  ["made?.bytes !== 4 ||", "made === undefined ||", "an image of one byte a pixel takes no picture"],
  [
    "bitmap.height !== made.height ||\n        !within(layer, 0, made.layers - 1)",
    "bitmap.height !== made.height",
    "a layer the image does not have takes no picture",
  ],
  ["bitmap.width !== made.width ||", "", "a picture of another width is not uploaded"],
  ["bitmap.height !== made.height ||", "", "a picture of another height is not uploaded"],
  ["origin: [0, 0, layer]", "origin: [0, 0, 0]", "a picture lands in the layer asked for"],
  [", premultipliedAlpha: false", "", "a picture's alpha is not multiplied in"],
  ["if (made.levels !== 1) {", "if (false) {", "a picture's layer has its smaller copies made again"],
  ["layer + image * MAX_LAYERS", "image * MAX_LAYERS", "no other layer has its smaller copies made again"],
  ["images[image]?.width === width && ", "", "a picture fits an image of its own width and height"],
  [" && images[image].height === height", "", "a picture fits an image of its own width and height"],
]

const pageChecks = (helpers) => {
  const { check, buildDir } = helpers
  const dir = path.join(buildDir, "gfx-picture-run")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const { got, why } = runScript(PAGE_RUN, [pathToFileURL(path.join(RUNTIME, "page-gfx-picture.mjs")).href])
  const names = Object.keys(got ?? {})
  check(
    "gfx picture: the page run over runtime/page-gfx-picture.mjs answers every check",
    names.length === PAGE_CHECKS,
    got === null ? why : JSON.stringify(got)
  )
  for (const name of names) {
    check(`gfx picture: page-gfx-picture.mjs: ${name}`, got[name] === true, String(got[name]))
  }
  pageMutants(helpers, "gfx picture", dir, PAGE_RUN, "page-gfx-picture.mjs", PAGE_CHECKS, FILE_MUTANTS)

  imageRun(createGfxImages, (name, ok) => check(`gfx picture: page-gfx-image.mjs: ${name}`, ok))
  const script = path.join(dir, "image-run.mjs")
  fs.writeFileSync(
    script,
    `const { createGfxImages } = await import(process.argv[2])
const imageRun = ${imageRun.toString()}
${answersOf("  imageRun(createGfxImages, check)")}`
  )
  pageMutants(helpers, "gfx picture", dir, script, "page-gfx-image.mjs", IMAGE_CHECKS, IMAGE_MUTANTS)
}

/** What the desktop does with each file and each call, and the line of picture-refuse.ts that shows it. */
const REFUSALS = [
  ["a picture of the image's size is ready and uploaded once", "good: state 2 uploads 1 "],
  [
    "a missing file fails with the error's number",
    "missing: state 3 uploads 0 the file could not be read: error 2",
  ],
  [
    "a directory fails with the error's number",
    "directory: state 3 uploads 0 the file could not be read: error 21",
  ],
  ["an empty file fails", "empty: state 3 uploads 0 png: not a PNG file"],
  ["an HTML file fails", "html: state 3 uploads 0 png: not a PNG file"],
  ["a file cut in its pixels fails", "cut: state 3 uploads 0 png: the file ends inside a chunk"],
  [
    "a header that claims more rows than the file has fails",
    "short: state 3 uploads 0 png: IDAT: the image data ends early",
  ],
  [
    "a wider picture fails, and the reason has both sizes",
    "wide: state 3 uploads 0 the picture is 3 by 2, and the image is 2 by 2",
  ],
  [
    "a taller picture fails, and the reason has both sizes",
    "tall: state 3 uploads 0 the picture is 2 by 3, and the image is 2 by 2",
  ],
  [
    "a header that claims 16384 by 16384 fails on its size",
    "huge: state 3 uploads 0 the picture is 16384 by 16384, and the image is 2 by 2",
  ],
  [
    "an upload that is refused fails the load",
    "refused upload: state 3 uploads 1 the image did not take the picture",
  ],
  ["an R8 image takes no picture", "grey: -1"],
  ["a load that failed first keeps its reason", "kept: the file could not be read: error 2"],
  ["a layer the image has not takes no picture", "layer: -1 -1"],
  ["an image that is not there takes no picture", "image: -1 -1 -1"],
  ["the id -1 is a failed load", "id -1: state 3 no picture has this id"],
  ["an id no load has is a failed load", "id 40: state 3 no picture has this id"],
  ["an id past the table is a failed load", "id 64: state 3 no picture has this id"],
  ["all the paths together take 16 KiB and not a byte more", "paths: -1 true"],
  ["64 loads are taken and the 65th is not", "ids: 64 -1"],
]

/** std/gfx/picture.ts with one rule gone. */
const NATIVE_MUTANTS = [
  {
    guard: "the room each load has for its own reason",
    file: "picture.ts",
    was: "textWrite(REASONS, picture * REASON_BYTES, reason)",
    to: "textWrite(REASONS, PICKED ? 0 : picture * REASON_BYTES, reason)",
    line: "kept: the file could not be read: error 2",
  },
  {
    guard: "the test of the width",
    file: "picture.ts",
    was: "width !== gfxImageWidth(image) ||",
    to: "(width !== gfxImageWidth(image) && !PICKED) ||",
    line: "wide: state 3 uploads 0 the picture is 3 by 2, and the image is 2 by 2",
  },
  {
    guard: "the test of the height",
    file: "picture.ts",
    was: "height !== gfxImageHeight(image)) {",
    to: "(height !== gfxImageHeight(image) && !PICKED)) {",
    line: "tall: state 3 uploads 0 the picture is 2 by 3, and the image is 2 by 2",
  },
  {
    guard: "the read's error",
    file: "picture.ts",
    was: "return `the file could not be read",
    to: 'return PICKED ? "" : `the file could not be read',
    line: "missing: state 3 uploads 0 the file could not be read: error 2",
  },
  {
    guard: "the header's error",
    file: "picture.ts",
    was: "return size.error",
    to: 'return PICKED ? "" : size.error',
    line: "html: state 3 uploads 0 png: not a PNG file",
  },
  {
    guard: "the decoder's error",
    file: "picture.ts",
    was: "return decoded.error",
    to: 'return PICKED ? "" : decoded.error',
    line: "short: state 3 uploads 0 png: IDAT: the image data ends early",
  },
  {
    guard: "the upload's answer",
    file: "picture.ts",
    was: "return gfxImageWrite(image, layer, decoded.value.pixels) ?",
    to: "return gfxImageWrite(image, layer, decoded.value.pixels) || PICKED ?",
    line: "refused upload: state 3 uploads 1 the image did not take the picture",
  },
  {
    guard: "the test of the format",
    file: "picture.ts",
    was: "if (format !== GFX_FORMAT_RGBA8 && format !== GFX_FORMAT_RGBA8_SRGB) {",
    to: "if (format !== GFX_FORMAT_RGBA8 && format !== GFX_FORMAT_RGBA8_SRGB && !PICKED) {",
    line: "grey: -1",
  },
  {
    guard: "the first layer",
    file: "picture.ts",
    was: "return layer >= 0 &&",
    to: "return (layer >= 0 || PICKED) &&",
    line: "layer: -1 -1",
  },
  {
    guard: "the last layer",
    file: "picture.ts",
    was: "layer < GFX_IMAGE_TABLE[image * 4 + 2]",
    to: "(layer < GFX_IMAGE_TABLE[image * 4 + 2] || PICKED)",
    line: "layer: -1 -1",
  },
  {
    guard: "the room for paths",
    file: "picture.ts",
    was: "if (end < 0) {",
    to: "if (end < 0 && !PICKED) {",
    line: "paths: -1 true",
  },
  {
    guard: "the 65th load",
    file: "picture.ts",
    was: "if (picture < 0 || picture >= GFX_MAX_PICTURES || !layerTakesPicture(image, layer)) {",
    to: "if (picture < 0 || (picture >= GFX_MAX_PICTURES && !PICKED) || !layerTakesPicture(image, layer)) {",
    line: "ids: 64 -1",
  },
  {
    guard: "the state of an id no load has",
    file: "picture.ts",
    was: "return state === 0 ?",
    to: "return state === 0 && !PICKED ?",
    line: "id 40: state 3 no picture has this id",
  },
]

/** The files picture-refuse.ts loads: 2 by 2 when the name does not say otherwise. */
const refusalFiles = (dir) => {
  const write = (name, bytes) => fs.writeFileSync(path.join(dir, name), bytes)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const good = pngOf(2, 2, pixels)
  write("good.png", good)
  write("empty.png", "")
  write("page.html", "<!doctype html><title>Not found</title>")
  // Its last chunk and the end of the one with the pixels are gone.
  write("cut.png", good.subarray(0, good.length - 20))
  write("short.png", pngOf(2, 1, pixels, { claims: [2, 2] }))
  write("wide.png", pngOf(3, 2, pixels))
  write("tall.png", pngOf(2, 3, pixels))
  write("huge.png", pngOf(2, 2, pixels, { claims: [16384, 16384] }))
}

const refusalChecks = (helpers) => {
  const dir = path.join(helpers.buildDir, "gfx-picture-files")
  refusalFiles(dir)
  process.env.NISH_GFX_PICTURES = dir
  refusalRun(helpers, {
    label: "gfx picture: natively",
    file: "picture.js",
    program: "tests/gfx/picture-refuse.ts",
    dir: "gfx-picture-mutants",
    modules: ["picture", "image", "pass"],
    stub: "tests/gfx/image-stub.ts",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
  })
  delete process.env.NISH_GFX_PICTURES
}

/** What picture-words.ts prints over picture.wasm32.ts: each number of a page's, and its words. */
const WORDS = [
  "loading 0: .",
  "ready: .",
  "1: the path is not UTF-8",
  "2: the path is not an http: or https: address without a user name or password",
  "3: the file did not arrive",
  "4: the file is over 32 MiB",
  "5: the browser cannot decode the file",
  "6: the picture is 3 by 5, and the image is 4 by 2",
  "7: the page refused the load",
  "100: the server answered 100",
  "404: the server answered 404",
  "503: the server answered 503",
]

/** What a page's program says of a load that failed, for each number the page can leave. */
const wordChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  const what = "gfx picture: picture.wasm32.ts has words for each number a page leaves"
  if (!has("clang")) {
    skip(`${what}: clang is not on PATH`)
    return
  }
  const dir = path.join(buildDir, "gfx-picture-words")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  for (const [from, to] of [
    ["tests/gfx/picture-words.ts", "main.ts"],
    ["tests/gfx/image-stub.ts", "page.ts"],
    ["std/gfx/picture.wasm32.ts", "picture.ts"],
    ["std/gfx/image.ts", "image.ts"],
    ["std/gfx/pass.ts", "pass.ts"],
  ]) {
    const text = fs.readFileSync(path.join(root, from), "utf8")
    fs.writeFileSync(
      path.join(dir, to),
      text.replace(/"nish\/gfx\/(picture|image|pass|page)"/g, '"./$1"').replace('"./image-stub"', '"./page"')
    )
  }
  const kit = demoKit(helpers, "picture.js")
  const { exe, result } = kit.link(path.join(dir, "main.ts"))
  const ran = exe === null ? result : kit.run(exe)
  check(what, ran.status === 0 && ran.stdout.trimEnd() === WORDS.join("\n"), shown(ran))
  kit.done()
}

const PLACE = "examples/gfx/demos/courtyard-place.ts"
/** courtyardSignShow's rule for a sign shown already, and what a copy without it has. */
const SHOWN_ALREADY = ["held < COURTYARD_SIGNED ? held + COURTYARD_SIGNED : held", "held + COURTYARD_SIGNED"]
const SIGN_LINES = ["one frame: 1 moved by 4096", "three frames: 1 moved by 4096", "placed again: 0 moved"]

/** The courtyard hangs its sign in every frame, and the first is all that counts. */
const signShowChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  const what = "gfx picture: the courtyard's sign shown in three frames is what one frame made it"
  if (!has("clang")) {
    skip(`${what}: clang is not on PATH`)
    return
  }
  const source = fs.readFileSync(path.join(root, PLACE), "utf8")
  const kit = demoKit(helpers, "picture.js")
  const run = (name, text) => {
    const dir = path.join(buildDir, name)
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    fs.copyFileSync(path.join(GFX, "picture-sign.ts"), path.join(dir, "main.ts"))
    fs.writeFileSync(path.join(dir, "courtyard-place.ts"), text)
    fs.copyFileSync(
      path.join(root, path.dirname(PLACE), "courtyard-images.ts"),
      path.join(dir, "courtyard-images.ts")
    )
    const { exe, result } = kit.link(path.join(dir, "main.ts"))
    return exe === null ? result : kit.run(exe)
  }
  const own = run("gfx-picture-sign", source)
  check(what, own.status === 0 && own.stdout.trimEnd() === SIGN_LINES.join("\n"), shown(own))
  const [was, to] = SHOWN_ALREADY
  const twice = run("gfx-picture-sign-twice", source.replace(was, to))
  check(
    "gfx picture: a courtyard that adds its sign's bit in every frame is caught",
    source.split(was).length === 2 && twice.stdout.split("\n")[1] === "three frames: 1 moved by 12288",
    shown(twice)
  )
  kit.done()
}

/** What a top-level `const` of `source` declares, up to the blank line after it. */
const declared = (source, name) => {
  const from = source.search(new RegExp(`^(?:export )?const ${name}\\b`, "m"))
  return from < 0 ? null : source.slice(from, source.indexOf("\n\n", from))
}

/**
 * The limits a page keeps before it asks for a file. No run here reaches them
 * in picture.wasm32.ts, so its text is held to picture.ts's. NATIVE_MUTANTS
 * drops the rules there; the guards it leaves keep an index in its array.
 */
const twinChecks = ({ check }) => {
  const [native, page] = ["picture.ts", "picture.wasm32.ts"].map((name) =>
    fs.readFileSync(path.join(GFX, "..", "..", "std", "gfx", name), "utf8")
  )
  for (const name of TWINS) {
    const [here, there] = [declared(native, name), declared(page, name)]
    check(
      `gfx picture: ${name} is the same in both files`,
      here !== null && here === there,
      `${here}\n${there}`
    )
  }
  const first = "  const picture: i32 = newPicture(image, layer, path)\n"
  check(
    "gfx picture: gfxLoadPicture is the same in both files, up to the load itself",
    [native, page].every((source) =>
      declared(source, "gfxLoadPicture")?.split("=> {\n")[1]?.startsWith(first)
    ),
    "one of them does not start with newPicture"
  )
}

const nativeChecks = (helpers) => {
  const { check } = helpers
  const ran = nativeRun(helpers, "picture-native.ts", "gfx-picture")
  if (ran === null) {
    return
  }
  const [frames, counted, ...grid] = ran.stdout.trimEnd().split("\n")
  const off = matchGrid("picture", grid.join("\n"), TOLERANCE)
  check("gfx picture: natively, tests/gfx/picture.ts draws its reference grid", off === null, off ?? "")
  check(
    "gfx picture: natively, both pictures are ready and the missing file has failed when the load returns",
    counted === "refused 0 pictures 2 3 2",
    counted
  )
  check("gfx picture: natively, 3 frames are all drawn", frames === "frames 3 unready 0 leftover 0", frames)
}

// What keeps the browser's decoder from changing the file's bytes, gone one at
// a time, and the cells [column, row] of tests/gfx/picture.ts that show it.
const DRAWN_MUTANTS = [
  {
    guard: "the picture's own colours",
    source: "page-gfx-picture.mjs",
    was: 'colorSpaceConversion: "none", ',
    to: "",
    cells: [[3, 1]],
  },
  {
    guard: "the picture's own alpha",
    source: "page-gfx-picture.mjs",
    was: ', premultiplyAlpha: "none"',
    to: ', premultiplyAlpha: "premultiply"',
    cells: [[3, 0]],
  },
  {
    guard: "the upload's own alpha",
    source: "page-gfx-image.mjs",
    was: "premultipliedAlpha: false",
    to: "premultipliedAlpha: true",
    cells: [[3, 0]],
  },
]

// `[was, to, fails]`, as FILE_MUTANTS: the choices page-gfx-picture.mjs
// leaves to the browser, and the check of picture-browser.mjs that fails.
const BROWSER_MUTANTS = [
  [
    'url.protocol === "http:" || url.protocol === "https:"',
    "true",
    "a data: address of a picture is refused",
  ],
  [
    'url.protocol === "http:" || url.protocol === "https:"',
    'url.protocol !== "data:"',
    "a blob: address of a picture is refused",
  ],
  ['credentials: "same-origin"', 'credentials: "include"', "another server is sent no cookie"],
  ['credentials: "same-origin"', 'credentials: "omit"', "the page's own server is sent the page's cookie"],
  [
    'redirect: "follow"',
    'redirect: "error"',
    "a redirect to a server that lets the page read it is followed",
  ],
]

/** One check for each answer of a picture-browser.mjs run, `count` of them. */
const browserAnswers = ({ check }, name, answer, count) => {
  const checks = Object.entries(answer?.checks ?? {})
  const detail = JSON.stringify(answer)
  check(`gfx picture: ${name} answers all ${count} checks`, checks.length === count, detail)
  for (const [what, held] of checks) {
    check(`gfx picture: ${name}: ${what}`, held, detail)
  }
}

/** The addresses and files a browser decides about, in one browser. */
const browserFileChecks = (helpers) => {
  const { check, skip, buildDir } = helpers
  const source = fs.readFileSync(path.join(RUNTIME, "page-gfx-picture.mjs"), "utf8")
  const dir = path.join(buildDir, "gfx-picture-browser")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const versions = [["", ""], ...BROWSER_MUTANTS].map(([was, to], i) => {
    const file = path.join(dir, `${i}.mjs`)
    fs.writeFileSync(file, source.replace(was, to))
    return file
  })
  const { got, why } = runScript(BROWSER_RUN, ["files", ...versions])
  if (got?.skip !== undefined) {
    skip(`gfx picture: ${got.skip}, so no browser is asked which addresses and files it loads`)
    return
  }
  const [real, ...mutants] = Array.isArray(got) ? got : []
  browserAnswers(helpers, "in the browser", real ?? got ?? why, FILES_CHECKS)
  for (const [i, [was, to, fails]] of BROWSER_MUTANTS.entries()) {
    check(
      `gfx picture: with ${was} as ${to}, "${fails}" fails in the browser`,
      source.split(was).length === 2 && mutants[i]?.checks[fails] === false,
      JSON.stringify(mutants[i] ?? why)
    )
  }
}

/** A game's frames while its picture is on the way. */
const busyChecks = (helpers) => {
  const dir = pageBuild(helpers, "picture-busy.ts", "gfx-picture-busy")
  if (dir === null) {
    return
  }
  const { got, why } = runScript(BROWSER_RUN, ["game", dir])
  if (got?.skip !== undefined) {
    helpers.skip(`gfx picture: ${got.skip}, so no game is drawn while its picture loads`)
    return
  }
  browserAnswers(helpers, "in the browser", got ?? why, GAME_CHECKS)
}

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  browserFileChecks(helpers)
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx picture: clang or wasm-ld not on PATH, so tests/gfx/picture.ts is not built for the browser")
    return
  }
  busyChecks(helpers)
  const dir = pageBuild(helpers, "picture.ts", "gfx-picture-page")
  if (dir === null) {
    return
  }
  fs.copyFileSync(path.join(GFX, "picture.png"), path.join(dir, "picture.png"))
  const counted = "refused 0 pictures 2 3 2"
  const grid = browserGrid(helpers, { label: "gfx picture", file: "picture", dir, counted })
  if (grid !== null) {
    drawnMutants(helpers, { file: "picture", dir, grid, mutants: DRAWN_MUTANTS })
  }
}

// The guide's program, which is the second of its page, the size it is run at,
// and what a check adds to it. A page draws the picture whenever it arrives,
// so the program asks for its next frame only once the picture has ended:
// the frames a check waits for then come after it, however slow the server.
const GUIDE = "docs/guide/using-nish/gfx-images.md"
const GUIDE_SIDE = 64
const GUIDE_RUN = "  return runApp(app)\n"
const GUIDE_SCENE = "export const scene = (alpha: f64): void => {\n"
const GUIDE_FILE = '"crate.png"'
const GUIDE_AT = [
  [8, 8],
  [56, 8],
  [8, 56],
  [56, 56],
]
const GUIDE_IMPORTS = `import { GFX_RUN_WAIT_EVENTS, requestRedraw } from "nish/gfx/clock"
import { GFX_PICTURE_LOADING, gfxPictureState } from "nish/gfx/picture"
`
const GUIDE_WAITS = `${GUIDE_SCENE}  if (gfxPictureState(IDS[2]) !== GFX_PICTURE_LOADING) {
    requestRedraw()
  }
`
const GUIDE_SIZED = `  app.width = ${GUIDE_SIDE}
  app.height = ${GUIDE_SIDE}
  app.offscreen = true
`
const GUIDE_PAGE = `${GUIDE_SIZED}  app.mode = GFX_RUN_WAIT_EVENTS
${GUIDE_RUN}`
// `chromiumRead` calls the export named `counts` once the frames are drawn.
const GUIDE_COUNTS = "\nexport const counts = (): string => problem()\n"
const GUIDE_NATIVE = `${GUIDE_SIZED}  app.frames = 2
  const status = runApp(app)
  const pixels = app.pixels
  console.log(\`problem \${problem()}\`)
  for (let at: i32 = 0; at < pixels.length; at++) {
    console.log(\`\${pixels[at]}\`)
  }
  return status
`

// The crate's quarters: top left, top right, bottom left, bottom right.
const CRATE = [
  [180, 110, 50],
  [230, 200, 90],
  [70, 140, 60],
  [40, 90, 180],
]

/** The crate: a colour in each quarter, so a flip or a swapped channel shows. */
const cratePixels = (side) =>
  Uint8Array.from({ length: side * side * 4 }, (_, i) => {
    const right = (i >> 2) % side >= side / 2 ? 1 : 0
    const low = (i >> 2) / side >= side / 2 ? 2 : 0
    return i % 4 === 3 ? 255 : CRATE[low + right][i % 4]
  })

/** How far a frame's quarters are from the crate's, in the channel furthest off. */
const crateOff = (frame) => {
  const crate = cratePixels(GUIDE_SIDE)
  if (frame.length !== crate.length) {
    return Number.NaN
  }
  const channels = GUIDE_AT.flatMap(([x, y]) => [0, 1, 2].map((c) => (y * GUIDE_SIDE + x) * 4 + c))
  return Math.max(...channels.map((at) => Math.abs(frame[at] - crate[at])))
}

/** The guide's program run natively beside its crate, and beside one of another size. */
const guideNative = ({ check, skip, shown, nish, root }, dir, program) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(`gfx picture: SDL3 and wgpu-native are not installed, so ${GUIDE}'s program is not run natively`)
    return
  }
  const source = path.join(dir, "native.ts")
  fs.writeFileSync(
    source,
    program.replace(GUIDE_RUN, () => GUIDE_NATIVE)
  )
  const exe = path.join(dir, "native")
  const built = spawnSync(nish, [source, "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check("gfx picture: the guide's program links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  // The guide says the path is from the folder the program is started in.
  const run = (cwd) => {
    const ran = spawnSync(exe, [], { cwd, encoding: "utf8", timeout: 120000 })
    const [problem, ...bytes] = ran.stdout.trimEnd().split("\n")
    return { ran, problem, off: crateOff(bytes.map(Number)) }
  }
  const drawn = run(dir)
  if (drawn.ran.status === 77) {
    skip(`gfx picture: no GPU adapter answered, so ${GUIDE}'s program is not run natively`)
    return
  }
  check(
    "gfx picture: natively, the guide's program draws the crate it is started beside",
    drawn.ran.status === 0 && drawn.problem === "problem " && drawn.off <= TOLERANCE,
    `${drawn.problem}, ${drawn.off} off\n${drawn.ran.stderr}`
  )
  const small = path.join(dir, "small")
  fs.mkdirSync(small)
  fs.writeFileSync(path.join(small, "crate.png"), pngOf(32, 32, cratePixels(32)))
  const refused = run(small)
  check(
    "gfx picture: natively, the guide's program beside a crate of 32 by 32 runs on and gives the guide's reason",
    refused.ran.status === 0 &&
      refused.problem === "problem the picture is 32 by 32, and the image is 64 by 64" &&
      refused.off > TOLERANCE,
    `${refused.problem}, ${refused.off} off\n${refused.ran.stderr}`
  )
}

/** The guide's program built for a page and drawn in headless Chromium. */
const guidePage = (helpers, dir, program) => {
  const { has, check, skip, root } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(`gfx picture: clang or wasm-ld not on PATH, so ${GUIDE}'s program is not built for a page`)
    return
  }
  const source = path.join(dir, "page.ts")
  // The page serves the build's folder at /app/.
  fs.writeFileSync(
    source,
    `${GUIDE_IMPORTS}${program
      .replace(GUIDE_RUN, () => GUIDE_PAGE)
      .replace(GUIDE_SCENE, () => GUIDE_WAITS)
      .replace(GUIDE_FILE, '"app/crate.png"')}${GUIDE_COUNTS}`
  )
  const built = pageBuild(
    helpers,
    path.relative(path.join(root, "tests", "gfx"), source),
    "gfx-picture-guide-page"
  )
  if (built === null) {
    return
  }
  fs.copyFileSync(path.join(dir, "crate.png"), path.join(built, "crate.png"))
  const answer = chromiumRead(helpers, built)
  if (answer.skip !== undefined || answer.adapter === false) {
    skip(
      `gfx picture: ${answer.skip ?? "no GPU adapter answered"}, so ${GUIDE}'s program is not drawn in a page`
    )
    return
  }
  const off = crateOff(answer.pixels ?? [])
  check(
    "gfx picture: in a page, the guide's program draws the crate, and its `problem` is empty",
    answer.running === true &&
      answer.errors.length === 0 &&
      answer.failures.length === 0 &&
      answer.answered === "" &&
      off <= TOLERANCE,
    `${off} off, ${JSON.stringify({ ...answer, pixels: answer.pixels?.length })}`
  )
}

/** The guide's program draws its picture, from one source, on both targets. */
const guideChecks = (helpers) => {
  const { check, root, buildDir } = helpers
  const text = fs.readFileSync(path.join(root, GUIDE), "utf8")
  const programs = [...text.matchAll(/```ts\n([\s\S]*?)```/g)].map((found) => found[1])
  const program = programs.find((one) => one.includes("gfxLoadPicture(")) ?? ""
  const ready = [GUIDE_RUN, GUIDE_SCENE, GUIDE_FILE].every((part) => program.includes(part))
  check(`gfx picture: ${GUIDE} has a program that loads a picture`, ready, program)
  if (!ready) {
    return
  }
  const dir = path.join(buildDir, "gfx-picture-guide")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, "crate.png"), pngOf(GUIDE_SIDE, GUIDE_SIDE, cratePixels(GUIDE_SIDE)))
  guideNative(helpers, dir, program)
  guidePage(helpers, dir, program)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  wordChecks(helpers)
  signShowChecks(helpers)
  twinChecks(helpers)
  pageChecks(helpers)
  refusalChecks(helpers)
  nativeChecks(helpers)
  browserChecks(helpers)
  guideChecks(helpers)
}
