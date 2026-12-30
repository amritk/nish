// WP119 S6's checks: nish/gfx/noise answers what WGSL_NOISE does.
// tests/gfx/noise.ts asks both at 4,096 places a function, natively offscreen
// (under Mesa's lavapipe in CI's `gfx` job) and in headless Chromium, where the
// program's side is the wasm32 build's. A hash must be the same number to the
// last bit, and a smooth answer within 1/4096: the program works those in f64
// and a shader in f32.
import { browserRun, nativeRun } from "./passes.js"

const WIDTH = 128
/** What an answer of 1 is written as. */
const STEPS = 2 ** 24
const NEAR = STEPS / 4096

/** The functions in the order of their rows, 32 rows each, and how far apart the two sides may be. */
const PARTS = [
  { name: "noiseHash2 is gfxHash2 to the last bit", near: 0 },
  { name: "noiseHash3 is gfxHash3 to the last bit", near: 0 },
  { name: "noise2 is within 1/4096 of gfxNoise2", near: NEAR },
  { name: "noise3 is within 1/4096 of gfxNoise3", near: NEAR },
  { name: "noiseFbm2 is within 1/4096 of gfxFbm2, at 0 to 9 octaves", near: NEAR },
]
const PART = 32 * WIDTH

/**
 * Checks one half: the program's answers against its shader's.
 *
 * @param check the suite's check
 * @param half "natively" or "in the browser"
 * @param program the program's numbers, row by row
 * @param shader the shader's
 */
const partChecks = (check, half, program, shader) => {
  for (const [i, { name, near }] of PARTS.entries()) {
    const ours = program.slice(i * PART, (i + 1) * PART)
    const theirs = shader.slice(i * PART, (i + 1) * PART)
    const off = ours.map((n, at) => Math.abs(n - theirs[at]))
    // A missing number makes NaN, which is not within any distance.
    const wrong = off.findIndex((n) => !(n <= near))
    const most = Math.max(...off)
    // A target left one colour, or a program that answers one number, would agree on little else.
    const spread = new Set(ours).size
    check(
      `gfx: ${half}, ${name} at 4,096 places`,
      ours.length === PART && theirs.length === PART && wrong === -1 && spread > 1000,
      wrong === -1
        ? `${ours.length} and ${theirs.length} answers, ${spread} different, at most ${most} of 2^24 apart`
        : `row ${Math.floor(wrong / WIDTH)}, x ${wrong % WIDTH}: ${ours[wrong]} here and ${theirs[wrong]} in the shader, of 2^24`
    )
  }
}

const numbers = (lines) => lines.flatMap((line) => line.split(" ").map(Number))

/** Both sides of tests/gfx/noise.ts natively. */
const nativeChecks = (helpers) => {
  const ran = nativeRun(helpers, "noise-native.ts", "noise")
  if (ran === null) {
    return
  }
  const lines = ran.stdout.trimEnd().split("\n")
  helpers.check(
    "gfx: natively, tests/gfx/noise.ts compiles its shader and draws 5 frames",
    lines[0] === 'error ""' && lines[1] === "frames 5 unready 0",
    lines.slice(0, 2).join("\n")
  )
  const rows = (PARTS.length * PART) / WIDTH
  partChecks(helpers.check, "natively", numbers(lines.slice(2, 2 + rows)), numbers(lines.slice(2 + rows)))
}

/** Both sides of tests/gfx/noise.ts in headless Chromium. */
const browserChecks = (helpers) => {
  const ran = browserRun(helpers, "noise.ts", "gfx-noise-web")
  if (ran === null) {
    return
  }
  helpers.check(
    "gfx: in the browser, tests/gfx/noise.ts compiles its shader",
    ran.lines[0] === 'error ""',
    ran.lines[0]
  )
  const shader = Array.from(
    { length: Math.floor(ran.pixels.length / 4) },
    (_, i) => ran.pixels[i * 4] * 65536 + ran.pixels[i * 4 + 1] * 256 + ran.pixels[i * 4 + 2]
  )
  partChecks(helpers.check, "in the browser", numbers(ran.lines.slice(2)), shader)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  nativeChecks(helpers)
  browserChecks(helpers)
}
