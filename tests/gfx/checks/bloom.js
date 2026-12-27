// The bloom chain (std/gfx/bloom.ts, issue #4128): tests/gfx/bloom.ts blooms
// a drawn source and writes every texel of the glow out as numbers, which are
// held against tests/gfx/bloom-reference.js, natively over the cases below
// and in Chromium for the first of them. tests/gfx/bloom-refuse.ts checks,
// with no device, what the two calls refuse. The program
// docs/guide/using-nish/gfx-shaders.md shows is taken out of the page and
// drawn on both halves against tests/gfx/grids/bloom.txt. Every mutant is
// named with the case or the line that must fail for it. docs/security/gfx.md
// cites each check by its exact name.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { argumentsOf, caseOf, farthest, glowOf } from "../bloom-reference.js"
import { demoKit } from "../demo-kit.js"
import { gridDifference, gridOf, matchGrid, readGrid } from "../grid.js"
import { gfxPrefix } from "./game.js"
import { refusalRun } from "./meshes.js"
import { chromiumRead, nativeRun, pageBuild } from "./passes.js"

// How far a texel may be from the reference, of 65535. Doubles against half
// floats differ by 57 here and reading an sRGB source by 89, on lavapipe. The
// rest is for Metal and WARP, whose filters may weigh a texel in 1/256ths.
// Every drawn mutant below is further off than this.
const TOLERANCE = 256

// Past the part of the source a scaled frame draws is its clear colour, which
// is this bright so that a tap out there shows.
const PAST = [500, 500, 500]
const NONE = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 0, 0, 0, 0, 0, 0],
]
const SCALED_RECTS = [
  [20, 10, 28, 16, 12, 6, 1],
  [80, 40, 96, 54, 0.5, 2, 8],
]
const SMALL = { flat: [4, 3, 2] }

/** One texel of `v` in the middle of a black source, over a scene whose half is even. */
const texel = (v) => ({
  width: 128,
  height: 128,
  side: 129,
  flat: [0, 0, 0],
  rects: [[64, 64, 65, 65, v, v, v], NONE[1]],
})

/** The case a page draws: tests/gfx/bloom.ts's `startCase` has the same numbers. */
const START = "a 128 by 72 source at 5 levels"

const CASES = {
  [START]: {},
  "1 level": { levels: 1 },
  "2 levels": { levels: 2 },
  "3 levels": { levels: 3 },
  "4 levels": { levels: 4 },
  "a threshold of 0": { threshold: 0 },
  "a threshold of 3": { threshold: 3 },
  "a source of odd sides, 127 by 71": { width: 127, height: 71 },
  "a source of odd sides, 33 by 21": {
    width: 33,
    height: 21,
    rects: [
      [8, 8, 14, 14, 12, 6, 1],
      [28, 16, 33, 21, 1, 2, 8],
    ],
  },
  "a source of 1 pixel": { width: 1, height: 1, ...SMALL },
  "a source of 5 by 3": { width: 5, height: 3, ...SMALL },
  "a source 1 pixel high": { width: 64, height: 1, ...SMALL },
  "a source 1 pixel wide": { width: 1, height: 64, ...SMALL },
  "a frame at half scale": {
    scale: 0.5,
    clear: PAST,
    rects: [
      [20, 10, 28, 16, 12, 6, 1],
      [50, 28, 64, 36, 0.5, 2, 8],
    ],
  },
  "a frame at three quarters scale": { scale: 0.75, clear: PAST, rects: SCALED_RECTS },
  "a frame of odd height at 9/16 scale": {
    height: 71,
    scale: 0.5625,
    clear: PAST,
    rects: [
      [20, 10, 28, 16, 12, 6, 1],
      [60, 30, 72, 39, 0.5, 2, 8],
    ],
  },
  "a narrow, tall frame at 9/16 scale": {
    width: 33,
    height: 71,
    scale: 0.5625,
    clear: PAST,
    rects: [
      [4, 10, 9, 16, 12, 6, 1],
      [9, 30, 18, 39, 0.5, 2, 8],
    ],
  },
  "a source of a fixed size at half scale": {
    scale: 0.5,
    side: 40,
    rects: [
      [10, 10, 16, 14, 12, 6, 1],
      [30, 28, 40, 40, 0.5, 2, 8],
    ],
  },
  "a window resized to 96 by 54": { resize: [96, 54], frames: 5, rects: SCALED_RECTS },
  "an rgba8 source": { format: 1, threshold: 0.25 },
  // The flat colour is three codes of the format exactly, so what is left to
  // differ is how the driver decodes them.
  "an rgba8 sRGB source": {
    format: 2,
    threshold: 0.25,
    flat: [0.25015828472995344, 0.5028864580325687, 0.12477181756095049],
    rects: [
      [40, 20, 48, 26, 1, 1, 0],
      [100, 60, 128, 72, 0, 1, 1],
    ],
  },
  "one bright pixel": texel(40),
}

/** The cases with nothing over the threshold of 1, each of which leaves every texel 0. */
const DARK = {
  "a frame of 0.9": { flat: [0.9, 0.9, 0.9], rects: NONE },
  "one pixel of 0.9": texel(0.9),
  "one pixel of 2, which its neighbours average down": texel(2),
}

// [what, the line of tests/gfx/bloom-refuse.ts].
const REFUSALS = [
  ["gfxBloomSetup takes 1 to 5 levels", "levels 1 1 0 0 0"],
  [
    "a bloom of n levels is n targets, two shaders and 2n - 1 draws",
    "declares 2t2s1d 1:1 3t2s3d 1:1 4t2s5d 1:1 5t2s7d 1:1 6t2s9d 1:1",
  ],
  ["a second gfxBloomSetup answers false and declares nothing", "second setup 0 4t2s"],
  ["gfxBloomSetup needs its targets left, and declares nothing without them", "targets left 1 0 4t0s 1 8t2s"],
  ["gfxBloomSetup needs two shaders left, and declares nothing without them", "shaders left 1 0 0t31s"],
  [
    "gfxBloomSetup needs its WGSL bytes left, and declares nothing without them",
    "bytes left 1 2t3s 1:1, 0 1t1s -1:0, 0 1t1s -1:0",
  ],
  ["gfxBloom with no setup answers -1 and leaves the frame not ready", "no setup -1:0"],
  ["gfxBloom reads a target, one with depth, and the scene", "source 1:1 1:1 1:1"],
  ["gfxBloom refuses its own first and last levels", "source of its own -1:0 -1:0"],
  ["gfxBloom refuses a source that is not declared or has no colour", "source unknown -1:0 -1:0 -1:0 -1:0"],
  ["gfxBloom takes a threshold of 0 to 65504", "threshold 1:1 1:1 -1:0 -1:0 -1:0"],
  ["gfxBloom without its draws left answers -1 and leaves the frame not ready", "draws left 1:1 -1:0"],
  [
    "gfxBloom keeps the program's uniforms, and only its first level takes the threshold",
    "uniforms 11 12 thresholds 3 0 0",
  ],
  ["a second gfxBloom in a frame draws over the glow of the first", "twice 1 1 thresholds 1 2 ready 1"],
  ["a second app has no bloom until its own setup", "second app -1:0 -1:0 1 1:1"],
  [
    "a tap stops at the last texel drawn, at every size, scale and render divisor tried",
    "clamp past 0 short 0 at full size 0 of 984960",
  ],
  ["a source of a fixed size goes whole into the part of a level drawn", "fixed source 16 9 0.9375 0.875"],
  ["a bloom of the scene stops at the last pixel drawn", "scene source 32 18 492 486"],
]

// [the guard, its source, the source without it, the first words of the line that must change].
const NATIVE_MUTANTS = [
  ["the least levels", "if (levels < 1", "if ((!PICKED && levels < 1)", "levels"],
  [
    "the most levels",
    "|| levels > GFX_BLOOM_MAX_LEVELS || l",
    "|| (!PICKED && levels > GFX_BLOOM_MAX_LEVELS) || l",
    "levels",
  ],
  ["the second setup", "levelsMade() !== 0", "(!PICKED && levelsMade() !== 0)", "second setup"],
  [
    "the targets left",
    "GFX_PASS_STATE[GFX_PASS_TARGETS_AT] + toF64(levels) > toF64(GFX_MAX_TARGETS)",
    "(!PICKED && GFX_PASS_STATE[GFX_PASS_TARGETS_AT] + toF64(levels) > toF64(GFX_MAX_TARGETS))",
    "targets left",
  ],
  [
    "the shaders left",
    "GFX_PASS_STATE[GFX_PASS_SHADERS_AT] + 2.0 > toF64(GFX_MAX_SHADERS)",
    "(!PICKED && GFX_PASS_STATE[GFX_PASS_SHADERS_AT] + 2.0 > toF64(GFX_MAX_SHADERS))",
    "shaders left",
  ],
  [
    "the bytes of WGSL left",
    "GFX_PASS_STATE[GFX_PASS_BYTES_AT] + shaderBytes(DOWN) + shaderBytes(UP) >",
    "GFX_PASS_STATE[GFX_PASS_BYTES_AT] + (PICKED ? 0.0 : shaderBytes(DOWN) + shaderBytes(UP)) >",
    "bytes left",
  ],
  [
    "the app's own shaders",
    "toF64(up) >= GFX_PASS_STATE[GFX_PASS_SHADERS_AT]",
    "(!PICKED && toF64(up) >= GFX_PASS_STATE[GFX_PASS_SHADERS_AT])",
    "second app",
  ],
  [
    "the length of the app's shader",
    "return bytes === shaderBytes(UP)",
    "return PICKED || bytes === shaderBytes(UP)",
    "second app",
  ],
  ["a bloom with no levels", "levels < 1 ||", "levels < 0 || (!PICKED && levels < 1) ||", "no setup"],
  [
    "marking the frame not ready",
    "gfxPassRefuse()\n",
    "if (!PICKED) {\n      gfxPassRefuse()\n    }\n",
    "no setup",
  ],
  ["a source below 0", "source < 0 ||", "(!PICKED && source < 0) ||", "source unknown"],
  [
    "its own last level as a source",
    "source < first + levels)",
    "source < first + (PICKED ? levels - 1 : levels))",
    "source of its own",
  ],
  [
    "a threshold that is no number",
    "!(threshold >= 0.0",
    "!((PICKED && threshold !== threshold) || threshold >= 0.0",
    "threshold",
  ],
  ["the least threshold", "|| threshold >= 0.0", "|| (PICKED || threshold >= 0.0)", "threshold"],
  [
    "the most threshold",
    "threshold <= THRESHOLD_MOST",
    "(PICKED || threshold <= THRESHOLD_MOST)",
    "threshold",
  ],
  [
    "a pass down that is refused",
    "i === 0 ? threshold : 0.0)) {",
    "i === 0 ? threshold : 0.0) && !PICKED) {",
    "source unknown",
  ],
  [
    "a pass up that is refused",
    "up, GFX_LOAD_KEEP, 0.0)) {",
    "up, GFX_LOAD_KEEP, 0.0) && !PICKED) {",
    "draws left",
  ],
  [
    "the draw's own uniforms",
    "const at: i32 = (draws - 1) *",
    "const at: i32 = (PICKED ? 0 : draws - 1) *",
    "uniforms",
  ],
  ["the slack of a width", "divisor, 0.001)", "divisor, PICKED ? 0.0 : 0.001)", "clamp"],
  ["the slack of a height", "f64 = 0.95 +", "f64 = 0.95 - toF64(PICKED ? 1 : 0) * 0.949 +", "clamp"],
  ["the slack of a render divisor", "(roundedUp *", "(roundedUp * toF64(PICKED ? 0 : 1) *", "clamp"],
  ["the one texel drawn at least", "/ divisor), 1.0)", "/ divisor), PICKED ? 0.0 : 1.0)", "clamp"],
  [
    "the whole of a fixed source",
    "divisor >= 1.0 ? Math.max",
    "PICKED || divisor >= 1.0 ? Math.max",
    "fixed source",
  ],
  [
    "the scene's own scale",
    "let divisor: f64 = 1.0",
    "let divisor: f64 = PICKED ? 0.0 : 1.0",
    "scene source",
  ],
  ["the share of a fixed source", "divisor >= 1.0 ? 1.0", "PICKED || divisor >= 1.0 ? 1.0", "fixed source"],
].map(([guard, was, to, start]) => ({
  guard,
  file: "bloom.ts",
  was,
  to,
  line: REFUSALS.find(([, line]) => line.startsWith(`${start} `))[1],
}))

const LUMA = "vec3<f32>(0.2126, 0.7152, 0.0722)"
const PASSED = "c * max(luma - u[1].x, 0.0) / max(luma, 0.0001)"

// [what the mutant does, the case that must fail for it, the constant of the
// module whose WGSL it changes or null for its code, the source, the mutant].
const DRAWN_MUTANTS = [
  [
    "takes the threshold off at every level",
    START,
    null,
    "i === 0 ? threshold",
    "PICKED || i === 0 ? threshold",
  ],
  [
    "ignores the threshold given",
    "a threshold of 3",
    null,
    "? threshold : 0.0",
    "? (PICKED ? 1.0 : threshold) : 0.0",
  ],
  [
    "clears a level before it adds to it",
    START,
    null,
    "i - 1, up, GFX_LOAD_KEEP",
    "i - 1, up, PICKED ? GFX_LOAD_CLEAR : GFX_LOAD_KEEP",
  ],
  [
    "writes over a level instead of adding",
    START,
    null,
    "GFX_FORMAT_RGBA16F, GFX_BLEND_ADD",
    "GFX_FORMAT_RGBA16F, PICKED ? GFX_BLEND_NONE : GFX_BLEND_ADD",
  ],
  ["makes a level too few", "4 levels", null, "[LEVELS_AT] = levels", "[LEVELS_AT] = PICKED ? 3 : levels"],
  [
    "makes the levels the same size",
    "2 levels",
    null,
    "gfxTargetScaled(2 << i,",
    "gfxTargetScaled(PICKED ? 2 : 2 << i,",
  ],
  [
    "draws half of a level of a scaled frame",
    "a frame at half scale",
    null,
    "? 1.0 : gfxPassScale()",
    "? (PICKED ? gfxPassScale() : 1.0) : gfxPassScale()",
  ],
  [
    "crops a source of a fixed size",
    "a source of a fixed size at half scale",
    null,
    "const spread: f64 = divisor",
    "const spread: f64 = PICKED || divisor",
  ],
  [
    "reads past the width drawn",
    "a frame at half scale",
    "SCREEN",
    "min(uv, u[0].zw)",
    "vec2<f32>(uv.x, min(uv.y, u[0].w))",
  ],
  [
    "reads past the height drawn",
    "a frame at half scale",
    "SCREEN",
    "min(uv, u[0].zw)",
    "vec2<f32>(min(uv.x, u[0].z), uv.y)",
  ],
  [
    "takes a height's scale from the width alone",
    "a frame of odd height at 9/16 scale",
    null,
    "f64 = 0.95 +",
    "f64 = 0.95 - toF64(PICKED ? 1 : 0) * 0.949 +",
  ],
  ["weighs red, green and blue alike", START, "DOWN", LUMA, "vec3<f32>(0.3333)"],
  ["keeps all of a colour past the threshold", START, "DOWN", PASSED, "c * step(u[1].x, luma)"],
  ["takes the threshold off each channel", START, "DOWN", PASSED, "max(c - u[1].x, vec3<f32>(0.0))"],
  ["draws a frame with nothing bright in it", "a frame of 0.9", "DOWN", PASSED, "c"],
  ["weighs the middle of the 13 taps otherwise", START, "DOWN", "tap(uv) * 0.125", "tap(uv) * 0.14"],
  ["weighs the inner 4 taps otherwise", START, "DOWN", "(1.0, 1.0))) * 0.125", "(1.0, 1.0))) * 0.13"],
  ["weighs the corners of the 13 taps otherwise", START, "DOWN", "0.03125", "0.035"],
  ["weighs the sides of the 13 taps otherwise", START, "DOWN", "0.0625", "0.065"],
  ["reaches further on one side", "one bright pixel", "DOWN", "vec2<f32>(-2.0, 0.0)", "vec2<f32>(-3.0, 0.0)"],
  ["weighs the middle of the tent otherwise", START, "UP", "tap(uv) * 0.25", "tap(uv) * 0.27"],
  ["weighs the sides of the tent otherwise", START, "UP", "0.125", "0.13"],
  ["weighs the corners of the tent otherwise", START, "UP", "0.0625", "0.065"],
]

const WGSL_NAMES = ["SCREEN", "DOWN", "UP"]
const picked = (what) => `((getenv("NISH_GFX_MUTANT") ?? "") === ${JSON.stringify(what)})`

/**
 * Writes tests/gfx/bloom.ts, its native leg and a copy of the module beside
 * them to `from`, with each WGSL constant read through a function that
 * answers the mutant the environment picks.
 */
const writeMutants = (root, from) => {
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const local = (source, name, change) =>
    fs.writeFileSync(path.join(from, name), change(fs.readFileSync(path.join(root, source), "utf8")))
  local("tests/gfx/bloom-native.ts", "bloom-native.ts", (text) => text)
  local("tests/gfx/bloom.ts", "bloom.ts", (text) =>
    text.replace('"nish/gfx/bloom"', () => '"./bloom-module"')
  )
  local("std/gfx/bloom.ts", "bloom-module.ts", (text) => {
    let changed = text.replace('"./pass"', () => '"nish/gfx/pass"')
    for (const name of WGSL_NAMES) {
      const at = `const ${name}: string = \``
      const [before, rest] = changed.split(at)
      const end = rest.indexOf("`")
      const wgsl = rest.slice(0, end)
      const mutants = DRAWN_MUTANTS.filter(([, , constant]) => constant === name).map(
        ([what, , , was, to]) => {
          if (wgsl.split(was).length !== 2) {
            throw new Error(`${JSON.stringify(was)} is not in ${name} of std/gfx/bloom.ts exactly once`)
          }
          return `  if (${picked(what)}) {\n    return \`${wgsl.replace(was, () => to)}\`\n  }\n`
        }
      )
      const uses = (code) =>
        code.replace(new RegExp(`\\b${name}\\b(?= \\+|\\.length|\\)|, GFX)`, "g"), `wgsl${name}()`)
      changed =
        `${uses(before)}${at}${uses(rest)}` +
        `\nconst wgsl${name} = (): string => {\n${mutants.join("")}  return ${name}\n}\n`
    }
    return changed
  })
}

/** What a run of tests/gfx/bloom-native.ts printed. */
const readRun = (ran) => {
  const [counted = "", made = "", ...numbers] = ran.stdout.trimEnd().split("\n")
  return { counted, textures: Number(made.split(" ")[2]), numbers: numbers.map(Number) }
}

const ready = (c, ran, counted) =>
  ran.status === 0 && /^setup 1 glow \d+ /.test(counted) && counted.endsWith(` frames ${c.frames} unready 0`)

/** How far the numbers of the 64 by 64 glow of a 128 by 128 frame are from their mirror images. */
const unevenness = (numbers) => {
  const of = (x, y) => numbers[y * 128 + x]
  let apart = 0
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      for (const other of [of(63 - x, y), of(x, 63 - y), of(y, x)]) {
        apart = Math.max(apart, Math.abs(of(x, y) - other))
      }
    }
  }
  return apart
}

const nativeChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null || !has("clang")) {
    skip("gfx bloom: no clang or no build of the graphics libraries here, so no glow is drawn natively")
    return
  }
  const env = { NISH_GFX_PREFIX: prefix }
  const kit = demoKit(helpers, "bloom.js")
  const linked = kit.link("tests/gfx/bloom-native.ts", env)
  check("gfx bloom: tests/gfx/bloom-native.ts links", linked.exe !== null, shown(linked.result))
  if (linked.exe === null) {
    return
  }
  const seen = {}
  for (const [what, changes] of Object.entries({ ...CASES, ...DARK })) {
    const c = caseOf(changes)
    const ran = kit.run(linked.exe, argumentsOf(c))
    if (ran.status === 77) {
      skip("gfx bloom: no GPU adapter answered, so no glow is drawn natively")
      return
    }
    const { counted, textures, numbers } = readRun(ran)
    const glow = glowOf(c)
    const { apart, at } = farthest(c, glow, numbers)
    seen[what] = { numbers, textures, glow }
    check(
      `gfx bloom: natively, the glow of ${what} is the reference's`,
      ready(c, ran, counted) && apart <= TOLERANCE,
      `${counted}: ${apart} of 65535 apart at ${at}, over ${TOLERANCE}\n${ran.stderr}`
    )
    if (what in DARK) {
      check(
        `gfx bloom: natively, ${what} does not glow`,
        numbers.length === c.width * c.height && numbers.every((n) => n === 0),
        `up to ${Math.max(...numbers)} of 65535`
      )
    }
  }

  const { numbers } = seen["one bright pixel"]
  // 24 texels from the middle of a 64 by 64 level, 48 pixels of the scene.
  const far = numbers[32 * 128 + 8]
  check(
    "gfx bloom: natively, one bright pixel spreads evenly to every side",
    unevenness(numbers) <= TOLERANCE && far > 0 && numbers[32 * 128 + 32] > far,
    `${unevenness(numbers)} apart from a mirror image, ${numbers[32 * 128 + 32]} in the middle, ${far} out`
  )
  // What a resize makes again besides the levels is the test's own, and the
  // same with one level as with five: the rest is one texture a level.
  const resized = CASES["a window resized to 96 by 54"]
  const one = readRun(kit.run(linked.exe, argumentsOf(caseOf({ ...resized, levels: 1 }))))
  const remade = (after, before) => after.textures - before.textures
  const five = remade(seen["a window resized to 96 by 54"], seen[START])
  const alone = remade(one, seen["1 level"])
  check(
    "gfx bloom: natively, a resize makes each level once more",
    five - alone === 4 && alone >= 1,
    `${five} textures made again with 5 levels, ${alone} with 1`
  )

  const from = path.join(buildDir, "gfx-bloom-mutants")
  writeMutants(root, from)
  const mutant = kit.mutant(
    "drawn",
    {
      from,
      program: "bloom-native.ts",
      target: "bloom-module.ts",
      edits: DRAWN_MUTANTS.filter(([, , constant]) => constant === null).map(([what, , , was, to]) => [
        was,
        to.replaceAll("PICKED", picked(what)),
      ]),
    },
    env
  )
  check("gfx bloom: the mutants of std/gfx/bloom.ts link", mutant.exe !== null, mutant.why)
  if (mutant.exe === null) {
    return
  }
  const draw = (what, c) =>
    spawnSync(mutant.exe, argumentsOf(c), {
      encoding: "utf8",
      timeout: 60000,
      env: { ...process.env, NISH_GFX_MUTANT: what },
    })
  const base = readRun(draw("none", caseOf()))
  check(
    "gfx bloom: with no mutant picked, the mutants' module draws the same glow",
    base.numbers.join() === seen[START].numbers.join(),
    base.counted
  )
  for (const [what, name] of DRAWN_MUTANTS) {
    const c = caseOf({ ...CASES, ...DARK }[name])
    const ran = draw(what, c)
    const got = readRun(ran)
    const { apart } = farthest(c, seen[name].glow, got.numbers)
    // A kill is a frame drawn ready with another glow, not a run that failed.
    check(
      `gfx bloom: a mutant that ${what} fails the glow of ${name}`,
      ready(c, ran, got.counted) && apart > TOLERANCE,
      `${got.counted}: ${apart} of 65535 apart\n${ran.stderr}`
    )
    if (name === "one bright pixel") {
      check(
        `gfx bloom: a mutant that ${what} does not spread one bright pixel evenly`,
        unevenness(got.numbers) > TOLERANCE,
        `${unevenness(got.numbers)} apart from a mirror image`
      )
    }
  }
  kit.done()
}

/**
 * `file` built for the browser into `name` and drawn in headless Chromium:
 * its answer, whether it ran with no error, and its pixels, or null when it is
 * not built or drawn, which a failed check or a skip that names `what` reports.
 */
const drawnInPage = (helpers, file, name, what) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(`gfx bloom: clang or wasm-ld not on PATH, so ${what} is not built for the browser`)
    return null
  }
  const dir = pageBuild(helpers, file, name)
  if (dir === null) {
    return null
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`gfx bloom: ${why}, so ${what} is not drawn in the browser`)
    return null
  }
  const clean =
    answer.error === undefined &&
    answer.running === true &&
    answer.errors?.length === 0 &&
    answer.failures?.length === 0
  return { answer, clean, pixels: answer.pixels ?? [] }
}

const browserChecks = (helpers) => {
  const drawn = drawnInPage(helpers, "bloom.ts", "gfx-bloom-page", "tests/gfx/bloom.ts")
  if (drawn === null) {
    return
  }
  const { answer, clean, pixels } = drawn
  const numbers = Array.from({ length: pixels.length / 4 }, (_, i) => pixels[i * 4] * 256 + pixels[i * 4 + 1])
  const c = caseOf()
  const { apart, at } = farthest(c, glowOf(c), numbers)
  const frames = Number(/^setup 1 glow \d+ frames (\d+) unready 0$/.exec(answer.answered ?? "")?.[1] ?? 0)
  helpers.check(
    `gfx bloom: in the browser, the glow of ${START} is the reference's`,
    clean && frames >= 5 && apart <= TOLERANCE,
    `${apart} of 65535 apart at ${at}\n${JSON.stringify({ ...answer, pixels: pixels.length })}`
  )
}

const PAGE = "docs/guide/using-nish/gfx-shaders.md"
/** The line of the page's program that asks for a window the GPU encodes sRGB for. */
const ASKS = "app.windowSrgb = true"
/** Where the page's program opens its window, which the native half does not. */
const RUNS = "  return runApp(app)\n"
/** Where the page's program adds the glow. */
const ADDS = "+ 0.2 * textureSample(glow, smoothly, in.uv).rgb"
/** The cells of tests/gfx/grids/bloom.txt over the program's 960 by 540 picture. */
const SHAPE = { columns: 32, rows: 18, cell: 30 }
/**
 * How far a cell may be from the grid, of 255: an 8-bit encode rounds a step
 * apart on two GPUs, and the glow's own TOLERANCE is a step more. The glow
 * itself is over 100 at the cells beside the two bright lamps.
 */
const NEAR = 3

/**
 * Takes the page's bloom program out of the page and draws it natively, with
 * the GPU to encode sRGB and then with the shader to, and in the browser:
 * all three are one picture, tests/gfx/grids/bloom.txt.
 */
const guideChecks = (helpers) => {
  const { check, root, buildDir } = helpers
  const page = fs.readFileSync(path.join(root, PAGE), "utf8")
  const programs = [...page.matchAll(/<!-- nish:ok -->\n```ts\n([\s\S]*?)```/g)]
    .map(([, text]) => text)
    .filter((text) => text.includes("gfxBloomSetup("))
  const program = programs[0] ?? ""
  const once = [ASKS, RUNS, ADDS].filter((text) => program.split(text).length !== 2)
  const shows = programs.length === 1 && once.length === 0
  check(
    `gfx bloom: ${PAGE} shows one program with a bloom, which draws the glow once`,
    shows,
    `${programs.length} programs; not once: ${once.join(" ")}`
  )
  if (!shows) {
    return
  }
  const dir = path.join(buildDir, "gfx-bloom-guide")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const written = (name, text) => {
    fs.writeFileSync(path.join(dir, name), text)
    return path.relative(path.join(root, "tests", "gfx"), path.join(dir, name))
  }
  const apartIn = (pixels) => matchGrid("bloom", gridOf(pixels, 960, SHAPE), NEAR)

  // The page's program opens a window, so here it draws offscreen instead, and
  // the picture goes to a file, past what a spawn keeps of a program's output.
  const drawnNatively = (name, text) => {
    const picture = path.join(dir, `${name}.rgba`)
    const offscreen = `  app.offscreen = true
  app.frames = 5
  app.presentMode = GFX_PRESENT_FIFO
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  return writeFileSync(${JSON.stringify(picture)}, app.pixels).ok ? 0 : 1
`
    const file = written(
      `${name}.ts`,
      `import { GFX_PRESENT_FIFO } from "nish/gfx"\n${text.replace(RUNS, offscreen)}`
    )
    const ran = nativeRun(helpers, file, `gfx-bloom-guide-${name}`)
    return ran === null ? null : fs.readFileSync(picture)
  }
  for (const [who, asks] of [
    ["gpu", ASKS],
    ["shader", "app.windowSrgb = false"],
  ]) {
    const pixels = drawnNatively(who, program.replace(ASKS, asks))
    if (pixels !== null) {
      const difference = apartIn(pixels)
      check(
        `gfx bloom: natively, with the ${who} to encode sRGB, the program of ${PAGE} draws tests/gfx/grids/bloom.txt`,
        difference === null,
        difference
      )
    }
  }
  const dark = drawnNatively("dark", program.replace(ADDS, ""))
  if (dark !== null) {
    check(
      `gfx bloom: the program of ${PAGE} without its glow does not draw tests/gfx/grids/bloom.txt`,
      gridDifference(readGrid("bloom") ?? "", gridOf(dark, 960, SHAPE), NEAR * 4) !== null
    )
  }

  // The page's program as it is, and the `counts` chromiumRead calls.
  const web = written("page.ts", `${program}\nexport const counts = (): i32 => 0\n`)
  const drawn = drawnInPage(helpers, web, "gfx-bloom-guide-web", `the program of ${PAGE}`)
  if (drawn !== null) {
    const difference = apartIn(drawn.pixels)
    check(
      `gfx bloom: in the browser, the program of ${PAGE} draws tests/gfx/grids/bloom.txt`,
      drawn.clean && difference === null,
      `${difference}\n${JSON.stringify({ ...drawn.answer, pixels: drawn.pixels.length })}`
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  refusalRun(helpers, {
    label: "gfx bloom",
    file: "bloom.js",
    program: "tests/gfx/bloom-refuse.ts",
    dir: "gfx-bloom-refusals",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
    modules: ["bloom", "pass"],
  })
  nativeChecks(helpers)
  browserChecks(helpers)
  guideChecks(helpers)
}
