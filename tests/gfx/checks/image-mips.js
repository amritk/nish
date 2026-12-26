// WP113 S2's checks: the smaller levels of nish/gfx/image's images.
// tests/gfx/image-mips.ts draws a 16 by 9 grid of pixels, a row for each thing
// the levels do, natively offscreen through tests/gfx/image-mips-native.ts
// (under Mesa's lavapipe in CI's `gfx` job) and in headless Chromium: both
// legs are held to one golden, tests/gfx/grids/image-mips.txt, and DRAWN is
// that page with one part of the work gone. pageRun drives
// runtime/page-gfx-image.mjs over a fake device that counts the passes, which
// no pixel shows, and PAGE_MUTANTS are edited copies of it with one rule gone.
// tests/gfx/checks/image.js holds the refusals of the `mips` field, and
// tests/gfx/triangle.c the C half's. docs/security/gfx.md cites some of these
// checks by their exact names.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { createGfxImages } from "../../../runtime/page-gfx-image.mjs"
import { answersOf, pageMutants } from "./meshes.js"
import { browserGrid, drawnMutants, nativeRun, pageBuild, TOLERANCE } from "./passes.js"
import { matchGrid } from "../grid.js"

// The images of a page over a device that logs what it makes and each level
// pass it is submitted, as "format: level read > level drawn". A view is its
// texture, level and layer. As in a browser, an encoder with a pass on a
// texture in `lost` has none of its passes run. Memory is 4 KiB, all of it one
// image's source.
const levelsWorld = (createImages) => {
  const memory = { buffer: new ArrayBuffer(4096) }
  const textures = []
  const pipelines = []
  const samplers = []
  const passes = []
  const lost = new Set()
  const createCommandEncoder = () => {
    const recorded = []
    let valid = true
    return {
      beginRenderPass: ({ colorAttachments }) => {
        const drawn = { format: "", above: "", count: 0 }
        const { view } = colorAttachments[0]
        valid &&= !lost.has(Number(view.split(".")[0]))
        return {
          setPipeline: ({ format }) => {
            drawn.format = format
          },
          setBindGroup: (_, above) => {
            drawn.above = above
          },
          draw: (count) => {
            drawn.count += count
          },
          end: () => recorded.push(`${drawn.format}: ${drawn.above} > ${view}`),
        }
      },
      finish: () => (valid ? recorded.splice(0) : []),
    }
  }
  const device = {
    createTexture: ({ size, mipLevelCount, usage }) => {
      const id = textures.push(`${size.join("x")} levels ${mipLevelCount} usage ${usage}`) - 1
      return {
        id,
        createView: ({ dimension, baseMipLevel, mipLevelCount: levels, baseArrayLayer, arrayLayerCount }) =>
          dimension === "2d" && levels === 1 && arrayLayerCount === 1
            ? `${id}.${baseArrayLayer}.${baseMipLevel}`
            : `${dimension} of ${id} from ${baseMipLevel}`,
        destroy: () => undefined,
      }
    },
    createSampler: ({ magFilter, minFilter }) => {
      samplers.push(`${magFilter} ${minFilter}`)
      return "sampler"
    },
    createShaderModule: () => "module",
    createRenderPipeline: ({ fragment }) => {
      const format = fragment.targets[0].format
      pipelines.push(format)
      return { format, getBindGroupLayout: () => "layout" }
    },
    createBindGroup: ({ entries }) => entries[0].resource,
    createCommandEncoder,
    queue: {
      writeTexture: () => undefined,
      submit: (buffers) => passes.push(...buffers.flat()),
    },
  }
  const images = createImages({ device, memory })
  // The passes one frame makes, in order, or what it threw: a mutant that
  // throws has to answer its check to fail it.
  const frame = () => {
    passes.length = 0
    try {
      images.levels()
    } catch (error) {
      return `threw ${error}`
    }
    return passes.join(", ")
  }
  return { images, textures, pipelines, samplers, lost, frame }
}

// What page-gfx-image.mjs does about levels, each check told to `check` by name.
const pageRun = (createImages, check) => {
  const R8 = 0x01
  const RGBA = 0x16
  const SRGB = 0x17
  const LEVELS = 1
  const w = levelsWorld(createImages)
  w.images.make(0, 5, 3, 2, RGBA, 0)
  check(
    "gfx image-mips: the page makes an image with no levels as one level nothing can draw to",
    w.textures[0] === "5x3x2 levels 1 usage 6" && w.pipelines.length === 0 && w.samplers.length === 0
  )
  w.images.make(1, 5, 3, 3, SRGB, LEVELS)
  w.images.make(2, 1, 8192, 1, R8, LEVELS)
  w.images.make(3, 1, 1, 1, RGBA, LEVELS)
  check(
    "gfx image-mips: the page makes every level of an image down to 1 by 1, by its longer side",
    w.textures.slice(1).join() ===
      "5x3x3 levels 3 usage 22,1x8192x1 levels 14 usage 22,1x1x1 levels 1 usage 6"
  )
  w.images.make(4, 4, 4, 1, SRGB, LEVELS)
  check(
    "gfx image-mips: the page makes one pipeline for each format with levels, and one linear sampler",
    w.pipelines.join() === "rgba8unorm-srgb,r8unorm" && w.samplers.join() === "linear linear"
  )
  check("gfx image-mips: a frame with no write yet draws no level", w.frame() === "")
  const write = (image, layer, x, y, width, height, bytes) =>
    w.images.write(0, 0, bytes, image, layer, x, y, width, height)
  write(1, 1, 0, 0, 5, 3, 60)
  check(
    "gfx image-mips: a write draws its own layer's levels and no other, each from the one above it",
    w.frame() === "rgba8unorm-srgb: 1.1.0 > 1.1.1, rgba8unorm-srgb: 1.1.1 > 1.1.2"
  )
  check("gfx image-mips: the frame after a write draws no level", w.frame() === "")
  write(1, 2, 0, 0, 1, 1, 4)
  write(1, 2, 4, 2, 1, 1, 4)
  write(1, 2, 0, 0, 4, 3, 48)
  check(
    "gfx image-mips: three writes to parts of a layer in a frame draw its levels once",
    w.frame() === "rgba8unorm-srgb: 1.2.0 > 1.2.1, rgba8unorm-srgb: 1.2.1 > 1.2.2"
  )
  write(1, 0, 0, 0, 5, 3, 60)
  write(4, 0, 0, 0, 4, 4, 64)
  check(
    "gfx image-mips: two images written in a frame each have their levels drawn",
    w.frame() ===
      "rgba8unorm-srgb: 1.0.0 > 1.0.1, rgba8unorm-srgb: 1.0.1 > 1.0.2, rgba8unorm-srgb: 4.0.0 > 4.0.1, rgba8unorm-srgb: 4.0.1 > 4.0.2"
  )
  w.lost.add(1)
  write(1, 0, 0, 0, 5, 3, 60)
  write(4, 0, 0, 0, 4, 4, 64)
  check(
    "gfx image-mips: an image the browser had no memory for costs no other image its levels",
    w.frame() === "rgba8unorm-srgb: 4.0.0 > 4.0.1, rgba8unorm-srgb: 4.0.1 > 4.0.2"
  )
  w.lost.clear()
  const refused = write(1, 0, 1, 0, 5, 3, 60)
  check("gfx image-mips: a write the page refuses draws no level", refused === 0 && w.frame() === "")
  const plain = write(0, 1, 0, 0, 5, 3, 60)
  check("gfx image-mips: a write to an image with no levels draws none", plain === 1 && w.frame() === "")
  write(1, 0, 0, 0, 5, 3, 60)
  w.images.destroy()
  check(
    "gfx image-mips: images destroyed with a write not drawn yet leave no level to draw",
    w.frame() === ""
  )
  // 6 layers 8,192 on a side, a byte a pixel, are 536,870,910 bytes with
  // their levels: 2 short of 512 MiB.
  const full = levelsWorld(createImages)
  const held = [
    full.images.make(0, 8192, 8192, 6, R8, LEVELS),
    full.images.make(1, 1, 1, 1, R8, LEVELS),
    full.images.make(2, 1, 1, 1, R8, 0),
    full.images.make(3, 1, 1, 1, R8, LEVELS),
  ]
  check(
    "gfx image-mips: every level counts toward the page's 512 MiB, to the byte",
    held.join() === "1,1,1,0"
  )
  // 12 layers of 8,192 by 4,096 are 4 bytes past the limit, and each layer's
  // levels end in two copies whose short side is held at 1.
  const wide = levelsWorld(createImages).images.make(0, 8192, 4096, 12, R8, LEVELS)
  const high = levelsWorld(createImages).images.make(0, 4096, 8192, 12, R8, LEVELS)
  const fits = levelsWorld(createImages).images.make(0, 8192, 4096, 11, R8, LEVELS)
  check(
    "gfx image-mips: a level's short side counts as 1 pixel once it is halved away",
    wide === 0 && high === 0 && fits === 1
  )
}

// How many checks pageRun makes.
const PAGE_CHECKS = 14

// One rule of page-gfx-image.mjs gone, and the check that fails.
const PAGE_MUTANTS = [
  [
    "flags === IMAGE_LEVELS ? 32 - Math.clz32(Math.max(width, height)) : 1",
    "32 - Math.clz32(Math.max(width, height))",
    "as one level nothing can draw to",
  ],
  ["Math.clz32(Math.max(width, height))", "Math.clz32(width)", "by its longer side"],
  ["Math.clz32(Math.max(width, height))", "Math.clz32(height)", "by its longer side"],
  ["(levels > 1 ? tex.RENDER_ATTACHMENT : 0)", "tex.RENDER_ATTACHMENT", "as one level nothing can draw to"],
  ["if (shrinkers[format] === undefined) {", "{", "one linear sampler"],
  ["smoothed ??= ", "smoothed = ", "one linear sampler"],
  ["stale.add(image * MAX_LAYERS + layer);", "", "each from the one above it"],
  ["stale.add(image * MAX_LAYERS + layer);", "stale.add(image * MAX_LAYERS);", "each from the one above it"],
  [
    "stale.add(image * MAX_LAYERS + layer);",
    "for (let i = 0; i < made.layers; i++) stale.add(image * MAX_LAYERS + i);",
    "each from the one above it",
  ],
  ["above = below;", "", "each from the one above it"],
  // One encoder for every layer.
  [
    "const encoder = device.createCommandEncoder();",
    "const encoder = (stale.encoder ??= device.createCommandEncoder());",
    "costs no other image its levels",
  ],
  ["if (made.levels > 1) {", "if (made.levels > 1 && width === made.width) {", "draw its levels once"],
  [
    "const stale = new Set();",
    "const stale = Object.assign([], { add(k) { this.push(k); }, get size() { return this.length; }, clear() { this.length = 0; } });",
    "draw its levels once",
  ],
  ["      }\n      stale.clear();\n    },", "      }\n    },", "the frame after a write draws no level"],
  ["images.length = 0;\n      stale.clear();", "images.length = 0;", "leave no level to draw"],
  ["for (let k = 0; k < levels; k++) {", "for (let k = 0; k < 1; k++) {", "to the byte"],
  ["Math.max(1, width >> k)", "(width >> k)", "once it is halved away"],
  ["Math.max(1, height >> k)", "(height >> k)", "once it is halved away"],
]

const pageChecks = (helpers) => {
  pageRun(createGfxImages, helpers.check)
  const dir = path.join(helpers.buildDir, "gfx-image-mips-page-run")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "page-run.mjs")
  fs.writeFileSync(
    script,
    `const { createGfxImages } = await import(process.argv[2])
const levelsWorld = ${levelsWorld.toString()}
const pageRun = ${pageRun.toString()}
${answersOf("  pageRun(createGfxImages, check)")}`
  )
  pageMutants(helpers, "gfx image-mips", dir, script, "page-gfx-image.mjs", PAGE_CHECKS, PAGE_MUTANTS)
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "image-mips-native.ts", "gfx-image-mips")
  if (ran === null) {
    return
  }
  const [frames, refused, ...grid] = ran.stdout.trimEnd().split("\n")
  const off = matchGrid("image-mips", grid.join("\n"), TOLERANCE)
  check("gfx image-mips: natively, tests/gfx/image-mips.ts draws its reference grid", off === null, off ?? "")
  check(
    "gfx image-mips: natively, every image is made and every write reaches it",
    refused === "refused 0 0",
    refused
  )
  check(
    "gfx image-mips: natively, 3 frames are all drawn",
    frames === "frames 3 unready 0 leftover 0",
    frames
  )
  const long = spawnSync(path.join(buildDir, "gfx-image-mips", "gfx-image-mips"), ["--long"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx image-mips: natively, 600 frames that each make levels leave the arena as they found it",
    long.status === 0 && long.stdout.startsWith("frames 600 unready 0 leftover 0\nrefused 0 0\n"),
    shown(long)
  )
}

// The mip filter and the anisotropy of the images' sampler. A device refuses
// anisotropy beside a filter that is not linear, so the filter's mutant drops
// both.
const ANISOTROPY = "maxAnisotropy: 8,"
const EDGED = `      mipmapFilter: "linear",
    });`
const BLEND = `mipmapFilter: "linear",
      ${ANISOTROPY}`

const IMAGES = "page-gfx-image.mjs"

// The shader's one sample, and in its place the average of the four pixels'
// stored bytes, which no brightness enters. It still names the sampler, so
// that the pipeline keeps the binding.
const SAMPLED = "return textureSampleLevel(above, smoothed, at.xy / vec2f(size), 0.0);"
const AVERAGED = `let p = vec2u(at.xy) * 2u;
  let g = vec4f(1.0 / 2.2);
  let sum = pow(textureLoad(above, p, 0), g) + pow(textureLoad(above, p + vec2u(1u, 0u), 0), g)
    + pow(textureLoad(above, p + vec2u(0u, 1u), 0), g) + pow(textureLoad(above, p + vec2u(1u, 1u), 0), g);
  return pow(sum / 4.0, vec4f(2.2)) + 0.0 * textureSampleLevel(above, smoothed, at.xy / vec2f(size), 0.0);`

// One part of the levels gone, and the cells [column, row] that show it.
const DRAWN = [
  {
    guard: "the levels of a frame's writes",
    was: "passes.images?.levels();",
    to: "",
    cells: [[2, 0]],
  },
  {
    guard: "the average in linear light",
    was: SAMPLED,
    to: AVERAGED,
    source: IMAGES,
    cells: [[2, 0]],
  },
  {
    guard: "the smooth sample between two pixels",
    was: 'magFilter: "linear", minFilter: "linear"',
    to: 'magFilter: "nearest", minFilter: "nearest"',
    source: IMAGES,
    cells: [[4, 1]],
  },
  {
    guard: "the layer a level is read from",
    was: "baseArrayLayer: key % MAX_LAYERS",
    to: "baseArrayLayer: 0",
    source: IMAGES,
    cells: [
      [5, 4],
      [10, 4],
    ],
  },
  { guard: "the blend between two levels at binding 14", was: BLEND, to: "", cells: [[5, 1]] },
  { guard: "the blend between two levels at binding 0", was: EDGED, to: "    });", cells: [[8, 7]] },
  { guard: "the images' anisotropy", was: ANISOTROPY, to: "", cells: [[0, 8]] },
  {
    guard: "8 samples along a slope, not 4,",
    was: ANISOTROPY,
    to: "maxAnisotropy: 4,",
    cells: [[1, 8]],
  },
]

const browserChecks = (helpers) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(
      "gfx image-mips: clang or wasm-ld not on PATH, so tests/gfx/image-mips.ts is not built for the browser"
    )
    return
  }
  const dir = pageBuild(helpers, "image-mips.ts", "gfx-image-mips-page")
  if (dir === null) {
    return
  }
  const grid = browserGrid(helpers, {
    label: "gfx image-mips",
    file: "image-mips",
    dir,
    counted: "refused 0 0",
  })
  if (grid !== null) {
    drawnMutants(helpers, { file: "image-mips", dir, grid, mutants: DRAWN })
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  nativeChecks(helpers)
  browserChecks(helpers)
}
