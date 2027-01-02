// The ballpark (examples/gfx/demos/ballpark.ts, WP117 S5), drawn natively and
// in a page. Its frame is held against the grid in tests/gfx/grids/ballpark.txt
// before the ball is hit, and again once it has landed, when the scoreboard
// reads one home run and nothing else has changed. Copies of the demo with one
// thing wrong (the ball's distance, the repaint, the count it paints) are drawn
// too, and each has to be seen to have it wrong. The first checks read the sources: every shape the demo
// promises to build is built by it.
//
// The frames are `--time 0`, which keeps the camera still, and `--frame-ms
// 100`, which makes each of them a tenth of a second: a ball hit in the first
// is down in the 20th, lies there, and is back on the tee in the 30th.
import * as fs from "node:fs"
import * as path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"

const DEMOS = "examples/gfx/demos"
const DEMO = `${DEMOS}/ballpark.ts`
const PAGE = `${DEMOS}/ballpark-page.ts`

const FULL = ["--offscreen", "--size", "320x180", "--time", "0"]
const SMALL = ["--offscreen", "--size", "16x9", "--time", "0"]
const FIRST = [...FULL, "--frames", "1", "--held", "--grid", "--rgba"]
const HIT = ["--frame-ms", "100", "--play", "1,0"]
// The last frame is the one ballpark-page.ts ends on.
const LANDED = [...FULL, ...HIT, "--frames", "24", "--held", "--rgba"]
const BACK = [...FULL, ...HIT, "--frames", "35", "--held", "--rgba"]
const FLYING = [...FULL, ...HIT, "--frames", "11", "--held", "--rgba"]

// A cell is the mean of 25 pixels, so a device's rounding moves it by a few.
const GRID_TOLERANCE = 8
// How far the browser's frame may sit from the native one's. An edge between
// two shapes falls to one side on one device and to the other on the next (the
// worst is 123 between SwiftShader and lavapipe), so the bound on one pixel
// only catches a frame that is wrong as a whole. The mean and the share of
// pixels more than NEAR apart hold it close: 0.35 and 0.006 between those two.
const COMPARE_TOLERANCE = 160
const MEAN_MOST = 1.3
const NEAR = 12
const FAR_SHARE = 0.02

// The pixels of a 320x180 frame that the scoreboard's second digit lies in.
const DIGIT = [122, 57, 135, 74]
// The digit turning from 0 to 1 changes 99 of them.
const DIGIT_LEAST = 50

// The scoreboard's two digits once it reads 01, from DIGITS's pixel on: `#` is
// one lit amber, whose red is over LIT where the board behind is near black.
const DIGITS = [113, 60]
const LIT = 150
const READS_ONE = [
  "...#####.......##.....",
  "..#######....#####....",
  "..########..######....",
  ".#########..######....",
  ".####.####...#####....",
  ".####.####.....###....",
  ".####.####.....###....",
  ".####.####.....###....",
  ".#########.....####...",
  "..########.....####...",
  "..#######......###....",
  "...######......###....",
]
// A few pixels on a digit's edge may fall the other way on another device.
const MISREAD_MOST = 12

// The speed the ball keeps, in metres a second, as ballpark-game.ts has it.
const SPEED = 21
const STEP = 0.1

const BAD_FLAGS = [
  ["--play"],
  ["--play", ""],
  ["--play", "1,"],
  ["--play", "1"],
  ["--play", "1,0,2"],
  ["--play", "1,3"],
  ["--play", "0,0"],
  ["--play", "1,-1"],
  ["--play", "1, 0"],
  ["--play", "1.5,0"],
  ["--play", "100001,0"],
  ["--play", Array(41).fill("1,0").join()],
  ["--frame-ms"],
  ["--frame-ms", "0"],
  ["--frame-ms", "101"],
  ["--frame-ms", "x"],
  ["--scale"],
  ["--scale", "0.4"],
  ["--scale", "1.1"],
  ["--scale", "x"],
]

// What the ballpark is made of: the plan's table, a module's names a row. A
// name counts when a source imports it from its module and uses it below.
const USES = {
  "nish/gfx/solids": [
    "openCylinderShape",
    "torusPartShape",
    "capsuleShape",
    "latheShape",
    "ballShape",
    "extrudeShape",
    "flatShape",
    "ringShape",
  ],
  "nish/gfx/merge": ["GfxMerge", "mergeShape", "mergeAttributes"],
  "nish/gfx/curve": ["curveThrough", "curveAt"],
  "nish/gfx/sweep": ["tubeShape", "ribbonShape", "troughShape"],
  "nish/gfx/drawing": ["GfxDrawing", "DRAWING_INSIDE", "DRAWING_ERASE"],
  "nish/gfx/lettering": ["GfxLettering"],
}

/** The module that holds the demo's font, from the repository's root. */
const FONT = "tests/fonts/roboto-subset-base64.ts"

/** The lines a run printed, one empty line when it did not run. */
const linesOf = (ran) => (ran?.stdout ?? "").split("\n")

/** What a copy of the demo prints with `args`, or null when it was not built. */
const runCopy = (kit, copy, args) => (copy.exe === null ? null : kit.run(copy.exe, args))

/** The JSON line a run printed that begins with the field `first`, or null. */
const lineOf = (ran, first) => {
  const line = linesOf(ran).find((l) => l.startsWith(`{"${first}"`))
  try {
    return line ? JSON.parse(line) : null
  } catch {
    return null
  }
}

const held = (ran) => lineOf(ran, "ready")

/** The held line of every frame, from a run with `--held-each`. */
const heldEach = (ran) =>
  linesOf(ran)
    .filter((l) => l.startsWith("each "))
    .map((l) => JSON.parse(l.slice(5)))

/** The RGBA bytes a run printed, none without its `rgba` line. */
const rgbaOf = (ran) => {
  const line = linesOf(ran).find((l) => l.startsWith("rgba "))
  return line ? [...Buffer.from(line.slice(5), "hex")] : []
}

const gridOf = (ran) =>
  linesOf(ran)
    .filter((l) => /^\d+,\d+,\d+( |$)/.test(l))
    .join("\n")

/**
 * How far frame `b` is from `a`: the `mean` over the colour channels, the
 * share `far` of pixels with one more than NEAR apart, and how many of those
 * lie inside DIGIT and outside it. Two sizes are as far apart as can be.
 */
const distance = (a, b) => {
  if (a.length === 0 || a.length !== b.length) {
    return { mean: Number.POSITIVE_INFINITY, far: 1, inside: 0, outside: Number.POSITIVE_INFINITY }
  }
  let sum = 0
  let inside = 0
  let outside = 0
  for (let i = 0; i < a.length; i += 4) {
    let most = 0
    for (let c = 0; c < 3; c++) {
      const apart = Math.abs(a[i + c] - b[i + c])
      sum += apart
      most = Math.max(most, apart)
    }
    if (most > NEAR) {
      const x = (i / 4) % 320
      const y = Math.floor(i / 4 / 320)
      if (x >= DIGIT[0] && y >= DIGIT[1] && x <= DIGIT[2] && y <= DIGIT[3]) {
        inside++
      } else {
        outside++
      }
    }
  }
  return { mean: sum / ((a.length / 4) * 3), far: (inside + outside) / (a.length / 4), inside, outside }
}

/** How many pixels of the 320x180 frame `pixels` read otherwise than the scoreboard's 01 does. */
const misread = (pixels) => {
  const wrong = READS_ONE.map(
    (row, y) =>
      [...row].filter((lit, x) => {
        const at = ((DIGITS[1] + y) * 320 + DIGITS[0] + x) * 4
        return pixels[at] > LIT !== (lit === "#")
      }).length
  )
  return wrong.reduce((a, b) => a + b, 0)
}

const close = (apart) => apart.mean <= MEAN_MOST && apart.far <= FAR_SHARE

/** Whether every step of the flight in `frames` carries the ball as far as SPEED says, and there is a flight. */
const isSteady = (frames) => {
  const flight = frames.filter((f, i) => i > 0 && f.runs === 0 && frames[i - 1].runs === 0 && f.flown > 0)
  return (
    flight.length > 10 &&
    flight.every((f) => {
      const before = frames[frames.indexOf(f) - 1]
      const step = Math.hypot(...f.ball.map((v, i) => v - before.ball[i]))
      // A chord is a little shorter than the curve it cuts across.
      return step > SPEED * STEP * 0.98 && step < SPEED * STEP * 1.001
    })
  )
}

/** The names of USES that no text of `sources` both imports from its module and uses. */
const unusedIn = (sources) =>
  Object.entries(USES).flatMap(([module, names]) =>
    names
      .filter(
        (name) =>
          !sources.some((text) => {
            const code = text.replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "")
            const imports = [...code.matchAll(/import \{([^}]*)\} from "([^"]+)"/g)]
            const from = imports.some(
              ([, list, of]) => of === module && list.split(",").some((n) => n.trim() === name)
            )
            const body = code.replace(/import \{[^}]*\} from "[^"]+"/g, "")
            return from && new RegExp(`\\b${name}\\b`).test(body)
          })
      )
      .map((name) => `${module} ${name}`)
  )

/** ballpark-page.ts built for wasm32 in a directory of its own: the directory, or null. */
const pageDir = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(`gfx: clang or wasm-ld not on PATH, so ${PAGE} is not built for the browser`)
    return null
  }
  const dir = path.join(buildDir, "gfx-ballpark-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const run = (command, args) => spawnSync(command, args, { cwd: root, encoding: "utf8", timeout: 300000 })
  const compiled = run(nish, [
    PAGE,
    "--target",
    "wasm32",
    "--emit-dts",
    path.join(dir, "main.d.ts"),
    "-o",
    `${dir}${path.sep}`,
  ])
  const modules = fs.readdirSync(dir).filter((f) => f.endsWith(".ll"))
  const linked =
    compiled.status === 0
      ? run("bash", [
          path.join(root, "scripts", "build.sh"),
          ...modules.map((f) => path.join(dir, f)),
          path.join(root, "runtime", "runtime-wasm.c"),
          "-o",
          path.join(dir, "main.wasm"),
          "--profile",
          "wasm-host",
        ])
      : compiled
  const isBuilt = linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm"))
  check(`gfx: ${PAGE} builds for wasm32 with its loader`, isBuilt, shown(linked))
  return isBuilt ? dir : null
}

/** The page in `dir` after `frames` frames in Chromium: its `pixels` and what it `held`, or null. */
const browserFrame = ({ check, skip, shown, root }, dir, frames) => {
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      dir,
      "--gfx",
      "--frames",
      String(frames),
      "--after",
      "drawn",
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  let answer
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so ${PAGE} is not drawn in the browser`)
    return null
  }
  if (answer.adapter === false) {
    skip(`gfx: no GPU adapter answered (Chromium's WebGPU), so ${PAGE} is not drawn in the browser`)
    return null
  }
  const pixels = answer.pixels ?? []
  const line = held({ stdout: String(answer.answered ?? "") })
  check(
    `gfx: nish/page/gfx draws ${frames} frames of ${PAGE} with no device error`,
    answer.error === undefined &&
      answer.running === true &&
      answer.errors?.length === 0 &&
      answer.failures?.length === 0 &&
      line?.ready === 1,
    JSON.stringify({ ...answer, pixels: pixels.length })
  )
  return { pixels, held: line }
}

/** The page's two frames, before the hit and after it, beside the native `first` and `landed`. */
const browserChecks = (helpers, kit, first, landed) => {
  const { check } = helpers
  const dir = pageDir(helpers)
  const before = dir === null ? null : browserFrame(helpers, dir, 3)
  if (before === null) {
    return
  }
  const apart = distance(before.pixels, first)
  check(
    "gfx: the browser's ballpark before the hit is the native frame, with no home runs",
    before.held?.runs === 0 && close(apart),
    JSON.stringify({ held: before.held, apart })
  )
  const after = browserFrame(helpers, dir, 6)
  if (after === null) {
    return
  }
  const wrong = kit.compare(after.pixels, landed, COMPARE_TOLERANCE)
  const since = distance(after.pixels, landed)
  const changed = distance(before.pixels, after.pixels)
  check(
    "gfx: the browser's ballpark after the hit is the native frame, and its scoreboard reads 01",
    after.held?.runs === 1 &&
      wrong === null &&
      close(since) &&
      changed.inside >= DIGIT_LEAST &&
      misread(after.pixels) <= MISREAD_MOST,
    JSON.stringify({ held: after.held, wrong, since, changed, misread: misread(after.pixels) })
  )
}

/** The flags: what each refuses, and what `--scale` and an odd size draw. */
const flagChecks = ({ check, shown }, kit, exe, first) => {
  for (const flags of BAD_FLAGS) {
    const refused = kit.run(exe, ["--offscreen", ...flags])
    const given = flags.join(" ").slice(0, 24)
    check(
      `gfx: ballpark.ts refuses \`${given}\` with exit 2 and the flag's name`,
      refused.status === 2 && refused.stdout === "" && refused.stderr.includes(flags[0]),
      shown(refused)
    )
  }
  const scaled = (scale) => rgbaOf(kit.run(exe, [...FULL, "--frames", "1", "--rgba", "--scale", scale]))
  const half = scaled("0.5")
  const soft = distance(first, half)
  check(
    "gfx: ballpark.ts --scale 0.5 draws the same picture softer, and 0.53 is rounded down to it",
    soft.mean > 0.5 && soft.mean < 12 && distance(half, scaled("0.53")).mean === 0,
    JSON.stringify(soft)
  )
  for (const size of ["320x20", "20x320", "1x1", "2000x10"]) {
    const odd = rgbaOf(
      kit.run(exe, ["--offscreen", "--size", size, "--time", "0", "--frames", "1", "--rgba"])
    )
    const [width, height] = size.split("x").map(Number)
    const colours = odd.filter((_, i) => i % 4 !== 3)
    const most = colours.reduce((a, b) => Math.max(a, b), 0)
    const least = colours.reduce((a, b) => Math.min(a, b), 255)
    check(
      `gfx: the ballpark is drawn at ${size}`,
      odd.length === width * height * 4 && most > 20 && (size === "1x1" || most - least > 20),
      JSON.stringify({ bytes: odd.length, least, most })
    )
  }
}

/** The game: what hits the ball, when, and how it flies. */
const gameChecks = ({ check }, kit, exe, env) => {
  for (const [kind, what] of ["a click", "a finger's tap", "the space key"].entries()) {
    const after = held(
      kit.run(exe, [...SMALL, "--frame-ms", "100", "--play", `1,${kind}`, "--frames", "24", "--held"])
    )
    check(
      `gfx: ${what} hits the ballpark's ball`,
      after?.runs === 1 && after.flown > 30,
      JSON.stringify(after)
    )
  }
  const still = held(kit.run(exe, [...SMALL, "--frame-ms", "100", "--frames", "24", "--held"]))
  check(
    "gfx: with nothing pressed the ball stays on the tee",
    still?.runs === 0 && still.flown === 0,
    JSON.stringify(still)
  )

  // What the flags cannot press: the right button, and the repeat of a space key held down.
  const others = kit.mutant(
    "others",
    {
      from: DEMOS,
      program: "ballpark.ts",
      target: "ballpark-run.ts",
      edits: [
        ["tap(EVENT_MOUSE, MOUSE_LEFT, x, y)", "tap(EVENT_MOUSE, 3, x, y)"],
        ["tap(EVENT_KEY, KEY_SPACE, 0, 0)", "gfxPushInput(EVENT_KEY, KEY_SPACE, 0, 0, ACTION_REPEAT, 0, 0)"],
        ["  ACTION_RELEASE,\n  EVENT_KEY,", "  ACTION_RELEASE,\n  ACTION_REPEAT,\n  EVENT_KEY,"],
      ],
    },
    env
  )
  for (const [kind, what] of [
    [0, "the right button"],
    [2, "the repeat of a held space key"],
  ]) {
    const after = held(
      runCopy(kit, others, [...SMALL, "--frame-ms", "100", "--play", `1,${kind}`, "--frames", "24", "--held"])
    )
    check(
      `gfx: ${what} does not hit the ballpark's ball`,
      after?.runs === 0 && after.flown === 0,
      others.why || JSON.stringify(after)
    )
  }

  // Pressed again while it flies and while it lies there, and then on the tee.
  const play = [
    "--frame-ms",
    "100",
    "--play",
    "1,0,6,0,23,1,32,2",
    "--frames",
    String(kit.frames(60)),
    "--held-each",
  ]
  const game = heldEach(kit.run(exe, [...SMALL, ...play]))
  const runs = game.map((f) => f.runs)
  const counted =
    game.length === 60 && runs[23] === 1 && runs[30] === 1 && game[30].flown === 0 && runs[59] === 2
  check(
    "gfx: a ball in the air or on the ground is not hit again, and one back on the tee is, for a second home run",
    counted && runs.every((n, i) => i === 0 || n === runs[i - 1] || n === runs[i - 1] + 1),
    JSON.stringify(runs)
  )
  check(
    "gfx: the ball rides its curve at a steady 21 metres a second, over the fence",
    isSteady(game) && game.some((f) => f.ball[1] > 6) && game[23]?.ball[2] === -36,
    JSON.stringify(game.slice(0, 24).map((f) => f.ball))
  )

  const capped = kit.mutant(
    "capped",
    {
      from: DEMOS,
      program: "ballpark.ts",
      target: "ballpark-pictures.ts",
      edits: [["BALLPARK_MOST_RUNS: i32 = 99", "BALLPARK_MOST_RUNS: i32 = 1"]],
    },
    env
  )
  const full = heldEach(runCopy(kit, capped, [...SMALL, ...play]))
  check(
    "gfx: the home runs stop at the most the scoreboard has room for",
    full.length === 60 && full[59].flown > 0 && full[59].runs === 1,
    capped.why || JSON.stringify(full[59])
  )
}

/** The frames after a hit, and the copies of the demo that must not draw them. */
const pictureChecks = ({ check, shown }, kit, exe, env, first) => {
  const landed = kit.run(exe, LANDED)
  const flying = rgbaOf(kit.run(exe, FLYING))
  const back = kit.run(exe, BACK)
  const since = distance(first, rgbaOf(back))
  check(
    "gfx: once the ball is back on the tee the scoreboard's 1 is all that has changed in the picture",
    held(landed)?.runs === 1 && held(back)?.runs === 1 && since.inside >= DIGIT_LEAST && since.outside === 0,
    JSON.stringify({ held: held(back), since, ran: landed.status === 0 ? "" : shown(landed) })
  )
  const read = [landed, back].map((ran) => misread(rgbaOf(ran)))
  check(
    "gfx: the ballpark's scoreboard reads 01 when the ball lands and after it",
    read.every((n) => n <= MISREAD_MOST),
    JSON.stringify(read)
  )

  const mutant = (name, edits) =>
    kit.mutant(name, { from: DEMOS, program: "ballpark.ts", target: "ballpark-game.ts", edits }, env)
  const unpainted = mutant("unpainted", [
    ["    if (!ballparkRepaint(toI32(GAME[RUNS]))) {", "    if (GAME[RUNS] < 0.0) {"],
  ])
  const stale = runCopy(kit, unpainted, BACK)
  const missed = distance(first, rgbaOf(stale))
  check(
    "gfx: a copy of the ballpark that does not repaint is seen: it counts the home run and shows none",
    held(stale)?.runs === 1 && missed.inside === 0,
    unpainted.why || JSON.stringify(missed)
  )

  const miscounted = mutant("miscounted", [
    ["ballparkRepaint(toI32(GAME[RUNS]))", "ballparkRepaint(7)"],
  ])
  const seven = runCopy(kit, miscounted, BACK)
  const other = misread(rgbaOf(seven))
  check(
    "gfx: a copy of the ballpark that paints 7 for its first home run is seen not to read 01",
    held(seven)?.runs === 1 &&
      distance(first, rgbaOf(seven)).inside >= DIGIT_LEAST &&
      other > 2 * MISREAD_MOST,
    miscounted.why || JSON.stringify(other)
  )

  const unmoved = mutant("unmoved", [["  ballparkFlown(GAME[FLOWN], BALL)", "  ballparkFlown(0.0, BALL)"]])
  const stuck = runCopy(kit, unmoved, [...FLYING, "--held-each"])
  const flown = distance(first, flying)
  const stayed = distance(first, rgbaOf(stuck))
  check(
    "gfx: a copy of the ballpark that forgets the ball's distance is seen: its ball is drawn on the tee in mid flight",
    flown.outside > 20 && stayed.outside === 0 && held(stuck)?.flown > 20,
    unmoved.why || JSON.stringify({ flown, stayed })
  )

  // The distance as a share of the flight squared: both ends are right, the speed is not.
  const uneven = mutant("uneven", [
    [
      "  ballparkFlown(GAME[FLOWN], BALL)",
      "  ballparkFlown((GAME[FLOWN] * GAME[FLOWN]) / Math.max(ballparkFlight(), 1.0), BALL)",
    ],
  ])
  const eased = heldEach(runCopy(kit, uneven, [...SMALL, ...HIT, "--frames", "24", "--held-each"]))
  check(
    "gfx: a copy of the ballpark whose ball speeds up is seen not to be steady",
    eased.length === 24 && eased[23].ball[2] === -36 && !isSteady(eased),
    uneven.why || JSON.stringify(eased.map((f) => f.ball))
  )
  return rgbaOf(landed)
}

/** What the camera does: it turns with the clock, and a tall window still sees the scoreboard. */
const cameraChecks = ({ check }, kit, exe, first) => {
  const later = rgbaOf(
    kit.run(exe, ["--offscreen", "--size", "320x180", "--time", "5", "--frames", "1", "--rgba"])
  )
  const turned = distance(first, later)
  check("gfx: the ballpark's camera turns with the clock", turned.far > 0.1, JSON.stringify(turned))
  const tall = ["--offscreen", "--size", "180x390", "--time", "0", "--rgba"]
  const before = rgbaOf(kit.run(exe, [...tall, "--frames", "1"]))
  const after = rgbaOf(kit.run(exe, [...tall, ...HIT, "--frames", "35"]))
  const changed = distance(before, after)
  check(
    "gfx: a phone's tall window of the ballpark still shows the scoreboard, which changes after a hit",
    before.length === 180 * 390 * 4 && changed.inside + changed.outside > 10,
    JSON.stringify(changed)
  )
}

/** What `text` names that a program could load: a model, picture or font file, or a call that reads any file. */
const filesIn = (text) =>
  text.match(
    /["'`][^"'`\n]*\.(?:png|jpe?g|webp|glb|gltf|obj|hdr|ttf|otf|woff2?)["'`]|\b(?:read(?:File|Bytes)|fileOpen|gfxLoad)\w*\(/g
  ) ?? []

/** The text of each of the ballpark's own modules that `entry` reaches by its imports, itself the first. */
const reached = (root, entry) => {
  const files = [path.join(root, entry)]
  const texts = []
  for (const file of files) {
    const text = fs.readFileSync(file, "utf8")
    texts.push(text)
    for (const [, from] of text.matchAll(
      /^(?:import|export|\}) .*?"(\.{1,2}\/(?:[^"]*\/)?ballpark[^"/]*\.ts)"/gm
    )) {
      const next = path.join(path.dirname(file), from)
      if (!files.includes(next)) {
        files.push(next)
      }
    }
  }
  return texts
}

/** The ballpark's sources use what they promise, and name no file of a model or a picture. */
const sourceChecks = ({ check, root }) => {
  const sources = reached(root, DEMO)
  const unused = unusedIn(sources)
  check(
    "gfx: the ballpark uses each of the six modules that make models and pictures in code",
    unused.length === 0,
    unused.join("; ")
  )
  const unseen = Object.keys(USES).filter(
    (module) =>
      !unusedIn(sources.map((text) => text.replaceAll(module, "nish/gfx/none"))).some((name) =>
        name.startsWith(module)
      )
  )
  check(
    "gfx: a ballpark without one of the six modules is seen to lack it",
    unseen.length === 0,
    unseen.join("; ")
  )
  const pages = [PAGE, `${DEMOS}/web/ballpark.ts`].flatMap((entry) => reached(root, entry))
  const files = [...sources, ...pages].flatMap(filesIn)
  check(
    "gfx: a ballpark that names a picture, a font or a file to read is seen to",
    [
      "`sky.webp`",
      "'letters.otf'",
      '"field.glb"',
      'readFileSync("field.bin")',
      'readBytesSync("field.bin")',
      "gfxLoadPicture(0, 0, argv[1])",
    ].every((text) => filesIn(text).length === 1)
  )
  check("gfx: the ballpark names no model, picture or font file", files.length === 0, files.join("; "))
}

const demoChecks = (helpers, kit, env) => {
  const { check, skip, shown } = helpers
  const { exe, result } = kit.link(DEMO, env)
  check(`gfx: ${DEMO} links natively with no panic site`, exe !== null, shown(result))
  if (exe === null) {
    return
  }
  const ran = kit.run(exe, FIRST)
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered, so ${DEMO} is not drawn`)
    return
  }
  const first = rgbaOf(ran)
  const line = held(ran)
  const grid = kit.grid("ballpark", gridOf(ran), GRID_TOLERANCE)
  check(
    "gfx: the ballpark's first frame is the one in tests/gfx/grids/ballpark.txt",
    ran.status === 0 && line?.ready === 1 && line.runs === 0 && line.scenes === 1 && grid === null,
    `${grid ?? ""} ${ran.stderr} ${JSON.stringify(line)}`
  )
  flagChecks(helpers, kit, exe, first)
  gameChecks(helpers, kit, exe, env)
  cameraChecks(helpers, kit, exe, first)
  const landed = pictureChecks(helpers, kit, exe, env, first)

  // A landing and its repaint are among the frames counted.
  const bench = lineOf(
    kit.run(exe, [...SMALL.slice(0, 3), "--bench", "0", "--frames", String(kit.frames(60)), ...HIT]),
    "demo"
  )
  check(
    "gfx: a frame of the ballpark after the first leaves no arena bytes behind (allocsPerFrame 0)",
    bench !== null && bench.allocsPerFrame === 0,
    JSON.stringify(bench)
  )
  browserChecks(helpers, kit, first, landed)
}

/**
 * The ballpark demo's checks: native, in a page, and of its sources.
 *
 * @param {object} helpers tests/run.js's helpers
 */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  sourceChecks(helpers)
  const prefix = gfxPrefix(helpers.root)
  if (!prefix) {
    helpers.skip(
      `gfx: SDL3 and wgpu-native are not installed, so ${DEMO} is not run: run scripts/fetch-gfx.sh`
    )
    return
  }
  // The font is imported by a path that climbs three directories, and the kit
  // links a changed copy two below its own, so the font goes one below the build's.
  fs.mkdirSync(path.join(helpers.buildDir, path.dirname(FONT)), { recursive: true })
  fs.copyFileSync(path.join(helpers.root, FONT), path.join(helpers.buildDir, FONT))
  const kit = demoKit({ ...helpers, buildDir: path.join(helpers.buildDir, "gfx-ballpark") }, "ballpark.js")
  demoChecks(helpers, kit, { NISH_GFX_PREFIX: prefix })
  kit.done()
}
