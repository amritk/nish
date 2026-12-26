// WP113 S5's checks: the WGSL functions of nish/gfx/wgsl. tests/gfx/wgsl.ts
// draws every one of them into rows of pixels, natively offscreen (under
// Mesa's lavapipe in CI's `gfx` job) and in headless Chromium, and ROWS below
// lists what each row must hold, worked out here in f64 from the published
// formula and not from the WGSL. Then the properties a formula alone does not
// show: a white surface gives back no more light than it receives, a flat
// bump leaves a normal as it is, and a shadow's edge widens with its radius.
// A program that names one string must carry none of the others. Last, the
// program docs/guide/using-nish/gfx-shaders.md shows is taken out of the page
// and drawn on both halves, and SEEN lists what its picture must hold.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { chromiumRead, nativeRun, pageBuild } from "./passes.js"

const WIDTH = 128
const FULL = 65535
/** How far a GPU's f32 answer may be from the f64 reference, of the row's 0 to 1. */
const NEAR = 0.002
/** The same where the working is short, which tells the 8th octave of a noise and the straight foot of sRGB. */
const NEAR_SHORT = 0.0003
/** The same for a shadow: a device filters a depth comparison in steps of 1/256 of a texel. */
const NEAR_SHADOW = 0.01

const clamp01 = (v) => Math.min(Math.max(v, 0), 1)
const mix = (a, b, t) => a + (b - a) * t
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const scale = (a, s) => a.map((v) => v * s)
const add = (a, b) => a.map((v, i) => v + b[i])
const unit = (a) => scale(a, 1 / Math.hypot(...a))

const aces = (v) => {
  const c = Math.max(v, 0)
  return clamp01((2.51 * c * c + 0.03 * c) / (2.43 * c * c + 0.59 * c + 0.14))
}
const reinhard = (v, white) => {
  const c = Math.max(v, 0)
  return Math.min((c + (c * c) / white ** 2) / (1 + c), 1)
}
const toSrgb = (v) => (v <= 0.0031308 ? 12.92 * Math.max(v, 0) : 1.055 * v ** (1 / 2.4) - 0.055)
const fromSrgb = (v) => (v <= 0.04045 ? Math.max(v, 0) / 12.92 : ((v + 0.055) / 1.055) ** 2.4)

/** MurmurHash3's 32-bit finalizer. */
const finalize = (n) => {
  let h = n >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0
  return (h ^ (h >>> 16)) >>> 0
}
const hash = (x, y, z) => {
  const [a, b, c] = [x, y, z].map((v) => Math.floor(v) >>> 0)
  return (finalize(a ^ finalize(b ^ finalize(c + 0x9e3779b9))) >>> 8) / 2 ** 24
}
/** The random numbers of the 8 whole places round (x, y, z), each weighed by how near it is. */
const noise = (x, y, z) => {
  let sum = 0
  for (const [dx, dy, dz] of [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [k & 1, (k >> 1) & 1, k >> 2])) {
    const near = (v, d) => {
      const f = v - Math.floor(v)
      const s = 3 * f ** 2 - 2 * f ** 3
      return d === 1 ? s : 1 - s
    }
    sum += hash(x + dx, y + dy, z + dz) * near(x, dx) * near(y, dy) * near(z, dz)
  }
  return sum
}
const fbm = (x, y, octaves) => {
  let [sum, most] = [0, 0]
  let [px, py] = [x, y]
  for (let k = 0; k < octaves; k++) {
    sum += noise(px, py, 0) * 0.5 ** k
    most += 0.5 ** k
    px = px * 2 + 17
    py = py * 2 + 31
  }
  return sum / most
}

/** One channel of what a light does to a surface: a GGX highlight over a matte coat. */
const light = (n, v, l, colour, roughness, metal) => {
  const [nl, nv] = [dot(n, l), dot(n, v)]
  if (nl <= 0 || nv <= 0) {
    return 0
  }
  const h = unit(add(v, l))
  const a2 = Math.min(Math.max(roughness, 0.08), 1) ** 4
  const spread = a2 / (Math.PI * (dot(n, h) ** 2 * (a2 - 1) + 1) ** 2)
  const smith = (c) => (Math.sqrt(1 + (a2 * (1 - c * c)) / (c * c)) - 1) / 2
  const masked = 1 / (1 + smith(nl) + smith(nv))
  const head = mix(0.04, colour, metal)
  const schlick = (c) => head + (1 - head) * (1 - c) ** 5
  const highlight = (schlick(dot(l, h)) * spread * masked) / (4 * nl * nv)
  const matte = ((1 - metal) * colour * (1 - schlick(nl)) * (1 - schlick(nv))) / Math.PI
  return (highlight + matte) * nl
}

const FURNACE_ROUGHS = [0, 0.05, 0.1, 0.2, 0.35, 0.5, 0.75, 1]
/**
 * The light a white surface gives back, by the scene's own sum: `side` by
 * `side` directions that follow the cosine, and as many the highlight. The
 * scene's `side` is 24.
 */
const furnace = (nv, roughness, metal, side = 24) => {
  const v = [Math.sqrt(1 - nv * nv), 0, nv]
  const a2 = Math.max(roughness, 0.08) ** 4
  const half = side * side
  let sum = 0
  for (let k = 0; k < 2 * half; k++) {
    const u = ((k % side) + 0.5) / side
    const turn = (2 * Math.PI * ((Math.floor(k / side) % side) + 0.5)) / side
    const toward = (out, up) => [out * Math.cos(turn), out * Math.sin(turn), up]
    let l = toward(Math.sqrt(u), Math.sqrt(1 - u))
    if (k >= half) {
      const away = 1 + (a2 - 1) * u
      const h = toward(Math.sqrt((a2 * u) / away), Math.sqrt((1 - u) / away))
      l = add(scale(h, 2 * dot(v, h)), scale(v, -1))
    }
    if (l[2] <= 0) {
      continue
    }
    const h = unit(add(l, v))
    const spread = a2 / (Math.PI * (h[0] ** 2 + h[1] ** 2 + a2 * h[2] ** 2) ** 2)
    const picked = (0.5 * l[2]) / Math.PI + (0.5 * spread * h[2]) / (4 * dot(v, h))
    sum += light([0, 0, 1], v, l, 1, roughness, metal) / picked
  }
  return sum / (2 * half)
}

/**
 * A normal tilted along the directions in which u and v grow fastest across
 * the surface, found by solving for them in the plane of `right` and `down`.
 */
const bump = ({ normal, right, down, uvRight, uvDown, texel }) => {
  const [rr, rd, dd] = [dot(right, right), dot(right, down), dot(down, down)]
  const grows = (i) => {
    const alongRight = (dd * uvRight[i] - rd * uvDown[i]) / (rr * dd - rd * rd)
    const alongDown = (rr * uvDown[i] - rd * uvRight[i]) / (rr * dd - rd * rd)
    return add(scale(right, alongRight), scale(down, alongDown))
  }
  const [u, v] = [grows(0), grows(1)]
  const most = Math.max(Math.hypot(...u), Math.hypot(...v))
  if (most === 0) {
    return normal
  }
  const [red, green, blue] = texel.map((c) => c * 2 - 1)
  const tilted = add(scale(u, red / most), scale(v, -green / most))
  return unit(add(tilted, scale(normal, blue)))
}
const FACING = {
  normal: [0, 0, 1],
  right: [1, 0, 0],
  down: [0, -1, 0],
  uvRight: [1, 0],
  uvDown: [0, 1],
}
const SLANTED = {
  normal: [0.48, 0.6, 0.64],
  right: [0.8, 0, -0.6],
  down: [0.25, -1, 0.75],
  uvRight: [2, -1],
  uvDown: [1, 1],
}
/** The seven uses of rows 30 to 43, each a function of the red or green along x. */
const BUMPS = [
  () => ({ ...SLANTED, texel: [0.5, 0.5, 1] }),
  (t) => ({ ...FACING, texel: [t, 0.5, 0.9] }),
  (t) => ({ ...FACING, texel: [0.5, t, 0.9] }),
  (t) => ({ ...FACING, uvRight: [-1, 0], texel: [t, 0.5, 0.9] }),
  (t) => ({ ...SLANTED, texel: [t, 0.25, 0.9] }),
  (t) => ({ ...FACING, uvRight: [0, 0], uvDown: [0, 0], texel: [t, 0.5, 0.9] }),
  (t) => ({ ...FACING, down: [0, 1, 0], texel: [t, 0.75, 0.9] }),
]

/** How much of the light five taps across an edge at `edge` of the map let through, each blending two texels. */
const across = (at, radius, edge = 0.5) => {
  let lit = 0
  for (const tap of [-2, -1, 0, 1, 2]) {
    lit += clamp01((at - edge) * 64 + tap * 0.5 * radius + 0.5)
  }
  return lit / 5
}

const EYE = [0.48, 0.6, 0.64]
const TILTED = [0, 0.6, 0.8]
const LAMP = [-0.36, 0.48, 0.8]
const swept = (x) => [Math.sin((x - 64) / 32), 0, Math.cos((x - 64) / 32)]
const signed = (v) => 0.5 + 0.5 * v
const squash = (v) => 0.5 + (0.5 * v) / (1 + Math.abs(v))

/** Each row of tests/gfx/wgsl.ts from 0: what it is, its value at x, and how near an answer must be. */
const ROWS = [
  { name: "gfxToneAces", want: (x) => aces((x - 8) / 16), near: NEAR_SHORT },
  { name: "gfxToneReinhard", want: (x) => signed(reinhard((x - 8) / 16, 4)), near: NEAR_SHORT },
  {
    name: "gfxToSrgb",
    want: (x) => signed(toSrgb(((x - 4) / 123) * Math.abs((x - 4) / 123))),
    near: NEAR_SHORT,
  },
  { name: "gfxFromSrgb", want: (x) => signed(fromSrgb((x - 4) / 123)), near: NEAR_SHORT },
  { name: "gfxHash2", want: (x) => hash((x - 64) * 0.5, -7.25, 0), near: NEAR_SHORT },
  { name: "gfxNoise2", want: (x) => noise((x - 64) * 0.171875, 3.375, 0), near: NEAR_SHORT },
  { name: "gfxNoise3", want: (x) => noise((x - 64) * 0.171875, 3.375, 2.25), near: NEAR_SHORT },
  { name: "gfxFbm2 of 5 octaves", want: (x) => fbm((x - 64) * 0.171875, 3.375, 5), near: NEAR_SHORT },
  { name: "gfxFbm2 of 0 octaves", want: (x) => fbm((x - 64) * 0.171875, 3.375, 1), near: NEAR_SHORT },
  { name: "gfxFbm2 of 20 octaves", want: (x) => fbm((x - 64) * 0.171875, 3.375, 8), near: NEAR_SHORT },
  { name: "gfxLight by roughness", want: (x) => squash(light(TILTED, EYE, LAMP, 0.9, x / 100, 0)) },
  {
    name: "gfxLight by roughness on a metal",
    want: (x) => squash(light(TILTED, EYE, LAMP, 0.5, x / 100, 1)),
  },
  { name: "gfxLight by the light's angle", want: (x) => squash(light(TILTED, EYE, swept(x), 0.2, 0.4, 0.5)) },
  { name: "gfxLight by the eye's angle", want: (x) => squash(light(TILTED, swept(x), EYE, 0.9, 0.4, 0)) },
  ...[0, 1].flatMap((metal) =>
    FURNACE_ROUGHS.map((rough) => ({
      name: `gfxLight over the half sphere, roughness ${rough}, metal ${metal}`,
      want: (x) => furnace((x + 1) / 128, rough, metal) / 2,
    }))
  ),
  ...BUMPS.flatMap((use, i) =>
    [0, 1].map(() => ({ name: `gfxBump use ${i}`, want: (x) => bump(use(x / 127))[x % 3] * 0.5 + 0.5 }))
  ),
  ...[0, 2, 4, 8].map((radius) => ({
    name: `gfxShadowSoft of radius ${radius}`,
    want: (x) => across((x + 0.5) / 128, radius),
    near: NEAR_SHADOW,
  })),
  { name: "gfxShadowSoft down the map", want: (x) => across((x + 0.5) / 128, 4), near: NEAR_SHADOW },
  ...["left and right of", "above and below"].map((side) => ({
    name: `gfxShadowSoft ${side} the map`,
    want: (x) => (x < 32 ? 1 : across((x - 31.5) / 64, 4)),
    near: NEAR_SHADOW,
  })),
  {
    name: "gfxShadowSoft through the map's depths",
    want: (x) => ((x - 31.5) / 64 <= 0.3 || x >= 96 ? 1 : 0),
    near: NEAR_SHADOW,
  },
  ...["right of", "below"].map((side) => ({
    name: `gfxShadowSoft ${side} a box at the edge of the map`,
    want: (x) => (x < 32 || x >= 96 ? 1 : 1 - across((x - 31.5) / 64, 4, 0.75)),
    near: NEAR_SHADOW,
  })),
  {
    name: "gfxShadowSoft over a corner",
    want: (x) => 1 - (1 - across(0.25 + (0.375 * (x + 0.5)) / 128, 4)) ** 2,
    near: NEAR_SHADOW,
  },
  { name: "all six strings joined", want: (x) => toSrgb(aces((x - 8) / 16)) },
]
const rowOf = (name) => ROWS.findIndex((row) => row.name.startsWith(name))
const FURNACE = rowOf("gfxLight over the half sphere")
const FLAT_BUMP = rowOf("gfxBump use 0")
const SHADOW = rowOf("gfxShadowSoft of radius 0")
/** What each pixel of each row must hold. */
const WANTED = ROWS.map(({ want }) => Array.from({ length: WIDTH }, (_, x) => want(x)))

/** What `overshoot` has worked out, by pixel. */
const OVERSHOOTS = new Map()

/**
 * How much of what a furnace row holds is the coarseness of its sum. A polished
 * metal gives back all it receives and 1152 directions put that at up to 1.006,
 * so where they pass 1 the sum is done again over 69 times as many. That takes
 * seconds, so both halves share the answers.
 */
const overshoot = (row, x) => {
  const known = OVERSHOOTS.get(row * WIDTH + x)
  if (known !== undefined) {
    return known
  }
  const at = [
    (x + 1) / 128,
    FURNACE_ROUGHS[row % FURNACE_ROUGHS.length],
    Math.floor(row / FURNACE_ROUGHS.length),
  ]
  const coarse = furnace(...at)
  const over = coarse > 1 ? coarse - furnace(...at, 200) : 0
  OVERSHOOTS.set(row * WIDTH + x, over)
  return over
}

/** The first pixel of each row that is not its reference, as text, or "" when every row matches. */
const misses = (rows) =>
  ROWS.flatMap(({ name, near = NEAR }, y) => {
    const row = rows[y] ?? []
    for (let x = 0; x < WIDTH; x++) {
      const got = (row[x] ?? Number.NaN) / FULL
      if (!(Math.abs(got - WANTED[y][x]) <= near)) {
        return [`row ${y}, ${name}: ${got} at x ${x}, not ${WANTED[y][x]}`]
      }
    }
    return []
  }).join("\n")

/**
 * Checks one half's rows: against the references, and for what the functions promise.
 *
 * @param check the suite's check
 * @param half "natively" or "in the browser"
 * @param rows the numbers of each row, 0 to 65535
 */
const rowChecks = (check, half, rows) => {
  const missed = misses(rows)
  check(`gfx: ${half}, every function of nish/gfx/wgsl answers its reference`, missed === "", missed)

  const back = rows.slice(FURNACE, FURNACE + 2 * FURNACE_ROUGHS.length).flat()
  // WGSL lets a device's sin and cos be 2^-11 out, and the scene's directions use both.
  const most = Math.max(...back.map((n, i) => (n / FULL) * 2 - overshoot(Math.floor(i / WIDTH), i % WIDTH)))
  check(
    `gfx: ${half}, a white surface under gfxLight gives back no more than it receives at every roughness`,
    back.length === 2 * FURNACE_ROUGHS.length * WIDTH && most > 0.9 && most <= 1 + NEAR,
    `the most given back is ${most}`
  )

  const flat = rows.slice(FLAT_BUMP, FLAT_BUMP + 2).flat()
  const bent = Math.max(...flat.map((n, i) => Math.abs((n / FULL) * 2 - 1 - SLANTED.normal[(i % WIDTH) % 3])))
  check(
    `gfx: ${half}, a flat texel leaves the normal as it is under gfxBump`,
    flat.length === 2 * WIDTH && bent < 0.0005,
    `off by ${bent}`
  )

  const shadows = rows.slice(SHADOW, SHADOW + 4)
  const widths = shadows.map((row) => row.filter((n) => n > 0.01 * FULL && n < 0.99 * FULL).length)
  check(
    `gfx: ${half}, the edge of gfxShadowSoft widens with its radius, 0 in the middle and 1 outside`,
    shadows.length === 4 &&
      shadows.every((row) => row[16] === 0 && row[112] === FULL) &&
      widths.every((w, i) => i === 0 || w > widths[i - 1]),
    `edges of ${widths.join(", ")} pixels`
  )
}

/** Draws tests/gfx/wgsl.ts natively and checks its rows. */
const nativeChecks = (helpers) => {
  const ran = nativeRun(helpers, "wgsl-native.ts", "wgsl")
  if (ran === null) {
    return
  }
  const lines = ran.stdout.split("\n")
  helpers.check(
    "gfx: natively, each string of nish/gfx/wgsl compiles joined alone, and all six together",
    lines[0] === 'error ""' && lines[1] === "frames 5 unready 0",
    lines.slice(0, 2).join("\n")
  )
  const rows = lines.slice(2, 2 + ROWS.length).map((line) => line.split(" ").map(Number))
  rowChecks(helpers.check, "natively", rows)
}

/**
 * Builds a program for the browser and draws it in headless Chromium.
 *
 * @param helpers the suite's helpers
 * @param file the program, from tests/gfx
 * @param name the build directory's name
 * @param what the program, as a skip line names it
 * @returns what the page answered, whether it ran with no device error and its
 * bytes, or null when it was not drawn
 */
const drawnInPage = (helpers, file, name, what) => {
  const { has, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(`gfx: clang or wasm-ld not on PATH, so ${what} is not built for the browser`)
    return null
  }
  const dir = pageBuild(helpers, file, name)
  if (dir === null) {
    return null
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`gfx: ${why}, so ${what} is not drawn in the browser`)
    return null
  }
  const clean =
    answer.error === undefined &&
    answer.running === true &&
    answer.errors?.length === 0 &&
    answer.failures?.length === 0
  return { answer, clean, pixels: answer.pixels ?? [] }
}

/** Draws tests/gfx/wgsl.ts in headless Chromium and checks its rows. */
const browserChecks = (helpers) => {
  const { check } = helpers
  const drawn = drawnInPage(helpers, "wgsl.ts", "gfx-wgsl-web", "tests/gfx/wgsl.ts")
  if (drawn === null) {
    return
  }
  const { answer, clean, pixels } = drawn
  const lines = String(answer.answered ?? "").split("\n")
  const frames = /^frames (\d+) unready 0$/.exec(lines[1] ?? "")
  check(
    "gfx: in the browser, each string of nish/gfx/wgsl compiles joined alone, and all six together",
    clean && lines[0] === 'error ""' && frames !== null && Number(frames[1]) >= 5,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  const rows = ROWS.map((_, y) =>
    Array.from(
      { length: WIDTH },
      (_unused, x) => pixels[(y * WIDTH + x) * 4] * 256 + pixels[(y * WIDTH + x) * 4 + 1]
    )
  )
  rowChecks(check, "in the browser", rows)
}

/** Makes the empty directory `name` in the build directory and answers its path. */
const freshDir = (buildDir, name) => {
  const dir = path.join(buildDir, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  return dir
}

/** A function of each string, by the string's name. */
const NAMES = {
  WGSL_TONE: "fn gfxToneAces(",
  WGSL_SRGB: "fn gfxToSrgb(",
  WGSL_NOISE: "fn gfxFbm2(",
  WGSL_LIGHT: "fn gfxLight(",
  WGSL_BUMP: "fn gfxBump(",
  WGSL_SHADOW: "fn gfxShadowSoft(",
}

/** Links a program that names each string in turn, and looks for all six in what was linked. */
const carriedChecks = ({ check, has, nish, root, buildDir, shown, skip }) => {
  if (!has("clang")) {
    skip("gfx: clang not on PATH, so what a program carries of nish/gfx/wgsl is not read")
    return
  }
  const dir = freshDir(buildDir, "wgsl-carried")
  const wrong = Object.keys(NAMES).flatMap((name) => {
    const file = path.join(dir, `${name}.ts`)
    fs.writeFileSync(
      file,
      `import { ${name} } from "nish/gfx/wgsl"\n\nexport const main = (): i32 => {\n  console.log(${name})\n  return 0\n}\n`
    )
    const exe = path.join(dir, name)
    const built = spawnSync(nish, [file, "--link", exe], { cwd: root, encoding: "utf8", timeout: 300000 })
    if (built.status !== 0) {
      return [`${name}: ${shown(built)}`]
    }
    const bytes = fs.readFileSync(exe)
    const carried = Object.keys(NAMES).filter((other) => bytes.includes(NAMES[other]))
    return carried.join() === name ? [] : [`${name} carries ${carried.join(", ")}`]
  })
  check(
    "gfx: a program that names one string of nish/gfx/wgsl carries that one and none of the others",
    wrong.length === 0,
    wrong.join("\n")
  )
}

/** The page whose program is drawn. */
const PAGE = path.join("docs", "guide", "using-nish", "gfx-shaders.md")
/** The size a window opens at when a program sets none, so both halves draw the same picture. */
const PICTURE = [960, 540]
/** What is where in the page's picture, as shares of its width and height, and its colour within 12. */
const SEEN = [
  ["nothing, past the floor", 0.03, 0.05, [0, 0, 0]],
  ["the floor in the light", 0.5, 0.72, [229, 227, 221]],
  ["the floor in the red box's shadow", 0.476, 0.48, [38, 45, 53]],
  ["the floor in the blue box's shadow", 0.703, 0.54, [38, 45, 53]],
  ["the front of the red box", 0.39, 0.458, [165, 40, 21]],
  ["the front of the blue box", 0.617, 0.542, [8, 36, 112]],
]

/**
 * Checks the picture of the page's program.
 *
 * @param check the suite's check
 * @param half "natively" or "in the browser"
 * @param pixels its bytes, four a pixel, row by row
 */
const pictureChecks = (check, half, pixels) => {
  const [width, height] = PICTURE
  const at = (x, y) => (Math.floor(y * height) * width + Math.floor(x * width)) * 4
  const wrong = SEEN.flatMap(([what, x, y, want]) => {
    const got = pixels.slice(at(x, y), at(x, y) + 3)
    return got.length === 3 && got.every((v, i) => Math.abs(v - want[i]) <= 12)
      ? []
      : [`${what} is ${[...got]}, not ${want}`]
  })
  check(
    `gfx: ${half}, the program of ${PAGE} draws two lit boxes and their shadows`,
    pixels.length === width * height * 4 && wrong.length === 0,
    `${pixels.length} bytes\n${wrong.join("\n")}`
  )
  const edge = []
  for (let i = at(0.47, 0.514); i < at(0.53, 0.514); i += 4) {
    edge.push(pixels[i + 1])
  }
  const between = edge.filter((v) => v > 50 && v < 220).length
  check(
    `gfx: ${half}, that program's shadow has a soft edge`,
    between >= 3,
    `${between} between in ${edge.join(" ")}`
  )
}

/** The line of the page's program that asks for a window the GPU encodes sRGB for. */
const ASKS = "app.windowSrgb = true"
/** Where the page's program opens its window, which the native half does not. */
const RUNS = "  return runApp(app)\n"

/**
 * Takes the program out of the guide page and draws it natively and in the
 * browser. A native window may have a GPU that encodes sRGB or one that does
 * not, so the native half draws both, and one picture has to come of the two:
 * encoded twice it is washed out, and not at all it is dark.
 */
const guideChecks = (helpers) => {
  const { check, root, buildDir } = helpers
  const program = /<!-- nish:ok -->\n```ts\n([\s\S]*?)```/.exec(
    fs.readFileSync(path.join(root, PAGE), "utf8")
  )?.[1]
  const shows = program?.split(ASKS).length === 2 && program.split(RUNS).length === 2
  check(`gfx: ${PAGE} shows a program that sets \`${ASKS}\` once and runs its app once`, shows)
  if (!shows) {
    return
  }
  const dir = freshDir(buildDir, "wgsl-guide")
  const written = (file, text) => {
    fs.writeFileSync(path.join(dir, file), text)
    return path.relative(path.join(root, "tests", "gfx"), path.join(dir, file))
  }
  /** The helpers, with `label` in a check's name in place of the path of `file` in the build directory. */
  const calling = (file, label) => {
    const named =
      (say) =>
      (name, ...rest) =>
        say(name.replace(`tests/gfx/${file}`, label), ...rest)
    return { ...helpers, check: named(check), skip: named(helpers.skip) }
  }

  // The page's program opens a window, so here it draws offscreen instead.
  // The picture goes to a file, past what a spawn keeps of a program's output.
  for (const [who, asks] of [
    ["gpu", ASKS],
    ["shader", "app.windowSrgb = false"],
  ]) {
    const picture = path.join(dir, `${who}.rgba`)
    const offscreen = `  app.offscreen = true
  app.frames = 5
  app.presentMode = GFX_PRESENT_FIFO
  const status = runApp(app)
  if (status !== 0) {
    return status
  }
  return writeFileSync(${JSON.stringify(picture)}, app.pixels).ok ? 0 : 1
`
    const native = written(
      `${who}.ts`,
      `import { GFX_PRESENT_FIFO } from "nish/gfx"\n${program.replace(ASKS, asks).replace(RUNS, offscreen)}`
    )
    const what = `the program of ${PAGE}, with the ${who} to encode sRGB,`
    const ran = nativeRun(calling(native, what), native, `wgsl-guide-${who}`)
    if (ran !== null) {
      pictureChecks(check, `natively, with the ${who} to encode sRGB`, fs.readFileSync(picture))
    }
  }

  // The page's program as it is, and the `counts` chromiumRead calls.
  const page = written("page.ts", `${program}\nexport const counts = (): i32 => 0\n`)
  const what = `the program of ${PAGE}`
  const drawn = drawnInPage(calling(page, what), page, "wgsl-guide-web", what)
  if (drawn === null) {
    return
  }
  const { answer, clean, pixels } = drawn
  check(
    `gfx: ${what} runs in the browser with no device error`,
    clean,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  pictureChecks(check, "in the browser", pixels)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  carriedChecks(helpers)
  nativeChecks(helpers)
  browserChecks(helpers)
  guideChecks(helpers)
}
