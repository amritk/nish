// WP92 S14's comparison: tests/ui-pixels/gpu.ts draws every picture of the CPU painter
// again with the GPU painter, offscreen through nish/gpu, and each has to be the same
// within the tolerance that tests/ui-pixels/compare.js states. Besides the pictures
// that have a PNG there are 64 lists of random ops and lists at each limit of the
// painter's room. What does not fit has to be handed back, never drawn in part.
//
// A PNG is compared through the CPU painter: the picture that it draws in the same
// run is the PNG byte for byte, apart from those of OVER_PINK. They show what a frame
// left alone, painted over pink, where a GPU frame is always whole.
//
// tests/ui-pixels/loop.ts then runs one UI on nish/gfx's own frame loop, where `UiApp`
// picks the painter of each frame: LOOPS is who has to draw which.
//
// Each of MUTANTS edits the painter, the shader or the loop, and has to change a named picture.
// docs/security/gfx.md cites these checks by name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { BOTH, compareAll, LIMITS, LOOPED, MIXES, readDrawn } from "../../ui-pixels/compare.js"
import { mutate } from "../../ui-pixels/mutate.js"
import { decodePng, readPictures } from "../../ui-pixels/png.js"
import { gfxPrefix } from "./game.js"

const OVER_PINK = ["corners-changed", "damage-moved", "damage-none", "damage-paint", "damage-shrunk"]

const READY = ["ready not-plain false", "ready srgb false", "ready plain true", "ready second-device false"]

// The middle of a frame whose second clip is inside itself: blue, which both clips leave.
const CYCLE = "cycle 1 32 96 192"

// A frame of more than the painter takes: handed back, with no upload left to wait for, and
// the CPU painter's damage is still the two places of the box that moved.
const HELD = "held false waits false damage 2 48 8 52 12 then 2 48 8 52 12"

// The runs of loop.ts: its arguments, and who draws each frame, `g` the GPU painter and
// `c` the CPU painter. In `plain` the clips of frames 3 and 4 are more than there is room
// for. `samples` is the same UI in a window that only the CPU painter draws in.
const LOOPS = {
  "turns 320 240 8 plain": "ggccgggg",
  "turns 320 240 8 samples": "cccccccc",
  "stays 320 240 4 plain": "ggcc",
  "stays 320 240 4 samples": "cccc",
  "other 320 240 4 srgb": "gggg",
  "other 320 240 4 depth": "cccc",
  "other 320 240 4 divisor": "cccc",
  "other 320 240 4 dynamic": "cccc",
  "other 320 240 4 scene": "cccc",
  "other 320 240 4 post": "cccc",
  "other 320 240 4 other-samples": "cccc",
  "other 320 240 4 viewport": "cccc",
  "other 320 240 4 viewport-samples": "cccc",
  // Its 1.4 MB go up in two frames.
  "large 320 240 8 picture": "cggggggg",
  "large 320 240 8 picture-samples": "cccccccc",
  // The same on a screen that nothing changes, drawn at every frame or only when asked.
  "still 320 240 8 still": "cggggggg",
  "still 320 240 8 still-wait": "cg",
  "still 320 240 8 still-samples": "cccccccc",
  // Another UI draws in every frame too, so the picture's upload is never finished. The
  // painter gives up on it, and asks for no more frames.
  "still 320 240 8 still-two": "cccccccc",
  "still 320 240 8 still-two-wait": "cc",
  // The UI below is still drawn by the CPU painter when the one above is on the GPU.
  "still 320 240 8 still-over": "gggggggg",
  "still 320 240 8 still-over-samples": "cccccccc",
  // Pixels presented after the UI's frame are on top of it, whoever drew it: a game's own
  // buffer, `GFX_FRAMEBUFFER`, and another UI's `painter`.
  "after 320 240 4 after-lent": "gggg",
  "after 320 240 4 after-copied": "gggg",
  "after 320 240 4 after-app": "gggg",
  "after 320 240 4 after-samples": "cccc",
  // The app runs again, on a second device.
  "again 320 240 2 twice": "ggcc",
  "again 320 240 2 twice-samples": "cccc",
}

const SHADER = "std/ui/ui-shader.ts"
const PAINTER = "std/ui/paint-gpu.ts"
const APP = "std/ui/app.ts"
const PASS = "std/gpu/ui-pass.ts"
const LOOP = "std/gfx.ts"

// Each mutant builds gpu.ts again over an edited copy of std/. `picture` has to differ
// from the CPU painter's then, or with `calls` to take that many draw calls. One with
// `args` is built from loop.ts instead, and must not end on what LOOPS or `samples` has.
const MUTANTS = [
  {
    what: "a clip inside another is not followed outwards",
    file: SHADER,
    edit: ["select(0u, parent, parent < clip)", "0u"],
    picture: "nested-clips",
  },
  {
    what: "a clip is followed into itself",
    file: SHADER,
    edit: ["select(0u, parent, parent < clip)", "parent"],
    isCycle: true,
    canHang: true,
  },
  ...[
    ["texture", "toU32(UI_GPU_UPLOADS[at])", 0],
    ["x", "toU32(UI_GPU_UPLOADS[at + 1])", 1],
    ["y", "toU32(UI_GPU_UPLOADS[at + 2])", 2],
    ["start", "toU64(UI_GPU_UPLOADS[at + 5])", 5],
  ].map(([what, cast, place]) => ({
    what: `an upload to a ${what} below 0 is written at 0`,
    file: PASS,
    edit: [cast, cast.replace("(", "(larger(").concat(")")],
    picture: `record-${place}`,
  })),
  {
    what: "a border is filled in",
    file: SHADER,
    edit: [" - inside(p, q.more, q.extra); }", "; }"],
    picture: "mix-",
  },
  {
    what: "a shadow is half as wide",
    file: SHADER,
    edit: ["blurred(p, q.box, q.radii, q.more.x)", "blurred(p, q.box, q.radii, q.more.x * 0.5)"],
    picture: "mix-",
  },
  {
    what: "a picture's red and blue are swapped",
    file: SHADER,
    edit: ["vec2<i32>(at), 0).bgra", "vec2<i32>(at), 0)"],
    picture: "shared-first",
  },
  {
    what: "a glyph is a pixel to the right",
    file: SHADER,
    edit: ["floor(p) + q.more.xy)", "floor(p) + q.more.xy - vec2<f32>(1.0, 0.0))"],
    picture: "font-",
  },
  {
    what: "an opacity is not put back",
    file: PAINTER,
    edit: ["      this.opacity = opacities[at]\n", ""],
    picture: "nested-opacity",
  },
  {
    what: "a full texture of small pictures is emptied in the middle of a frame",
    file: PAINTER,
    edit: ["if (this.packX === 0 && this.packY === 0 && this.packDown === 0)", "if (this.packDown === 0)"],
    picture: "shared-full",
  },
  {
    what: "a clip past the last is left out",
    file: PAINTER,
    edit: [
      "    if (n < 0 || n >= UI_CLIPS) {\n      this.fits = false\n",
      "    if (n < 0 || n >= UI_CLIPS) {\n",
    ],
    picture: "held-clips",
    calls: 1,
  },
  {
    what: "the CPU painter draws only the damage of its first frame on a second device",
    file: APP,
    edit: ["      paint.whole()\n", ""],
    args: "again 320 240 2 twice",
  },
  {
    what: "the loop clears what the GPU painter drew",
    file: LOOP,
    edit: ["            isUiFrame,\n", "            false,\n"],
    args: "turns 320 240 8 plain",
  },
  {
    what: "pixels presented after a frame of the GPU painter are left out",
    file: LOOP,
    edit: [
      "            partBytes,\n            framebuffer,\n            pipeline,\n            overlayGroup,\n",
      "            partBytes,\n            framebuffer && !isUiFrame,\n            pipeline,\n            overlayGroup,\n",
    ],
    args: "after 320 240 4 after-lent",
  },
  {
    what: "a frame that is scaled up is the GPU painter's too",
    file: LOOP,
    edit: ["const isUiPlain: boolean = !useOff && ", "const isUiPlain: boolean = "],
    args: "other 320 240 4 divisor",
  },
  {
    what: "a picture still going up is not tried again on a screen that stands still",
    file: APP,
    edit: [" || gpu.isWaiting) && gpu.repaint(paint)", ") && gpu.repaint(paint)"],
    args: "still 320 240 8 still",
  },
  {
    what: "no frame is asked for while a picture goes up",
    file: APP,
    edit: [
      "        // A screen that stands still draws no other frame.\n        requestRedraw()\n",
      "        // A screen that stands still draws no other frame.\n",
    ],
    args: "still 320 240 8 still-wait",
    // It waits for an event that nobody sends, so its time runs out.
    canHang: true,
  },
  {
    what: "a painter draws over what another left on the device",
    file: PAINTER,
    edit: ["      this.claim()\n", "      setWord(UI_GPU_OWNER, this.id)\n"],
    picture: "turn-2",
  },
  {
    what: "the last batch past the room there is is dropped",
    file: PAINTER,
    edit: [
      "    if (n < 0 || n >= UI_BATCHES) {\n      this.fits = false\n",
      "    if (n < 0 || n >= UI_BATCHES) {\n",
    ],
    picture: "held-batches",
    calls: 256,
  },
  {
    what: "a frame handed back leaves the whole window to paint",
    file: PAINTER,
    edit: ["    paint.walk(-1)\n", "    paint.whole()\n    paint.walk(0)\n"],
    isHeld: true,
  },
  {
    what: "a painter that lost the textures to another keeps asking for frames",
    file: PAINTER,
    edit: [
      "    if (wasWaiting && word(UI_GPU_OWNER) !== this.id) {",
      "    if (wasWaiting && word(UI_GPU_OWNER) < 0) {",
    ],
    args: "still 320 240 8 still-two-wait",
    canHang: true,
  },
  {
    what: "another UI's frame stays on the GPU under the pixels of the last UI",
    file: APP,
    edit: ["under these pixels.\n        gpu.forget()\n", "under these pixels.\n"],
    args: "still 320 240 8 still-two",
  },
  {
    what: "pixels presented before a frame of the GPU painter cover it",
    file: APP,
    edit: ["      gfxPresent(0, 0)\n", ""],
    args: "still 320 240 8 still-over",
  },
]

// How many mutants are built at once.
const AT_ONCE = 3

/** Builds and runs each of MUTANTS, a few at once, and says what each printed. */
const runMutants = (root, nish, dir, env) => {
  const roots = MUTANTS.map((_, i) => path.join(dir, `mutant-${i}`))
  const whys = MUTANTS.map((mutant, i) =>
    mutate(root, nish, roots[i], { file: mutant.file, edits: [mutant.edit] })
  )
  for (const [i, { args, canHang }] of MUTANTS.entries()) {
    if (whys[i] === "") {
      fs.writeFileSync(path.join(roots[i], "program"), args === undefined ? "gpu" : "loop")
      fs.writeFileSync(path.join(roots[i], "args"), args ?? "")
      fs.writeFileSync(path.join(roots[i], "seconds"), canHang ? "10" : "60")
    }
  }
  const script =
    '"$0/build/nish" "tests/ui-pixels/$(cat "$0/program").ts" --link "$0/ui" --profile debug > "$0/log" 2>&1 && timeout "$(cat "$0/seconds")" "$0/ui" $(cat "$0/args") > "$0/out" 2>> "$0/log"; echo $? > "$0/status"'
  spawnSync("xargs", ["-P", String(AT_ONCE), "-n", "1", "sh", "-c", script], {
    cwd: root,
    env,
    input: roots
      .filter((_, i) => whys[i] === "")
      .map((to) => `"${to}"\n`)
      .join(""),
    encoding: "utf8",
    timeout: 600_000,
  })
  const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
  return roots.map((to, i) => {
    const ran = {
      isDone: whys[i] === "" && read(path.join(to, "status")).trim() === "0",
      isHung: whys[i] === "" && read(path.join(to, "status")).trim() === "124",
      text: read(path.join(to, "out")),
      why: whys[i] === "" ? read(path.join(to, "log")).slice(-2000) : whys[i],
    }
    fs.rmSync(to, { recursive: true, force: true })
    return ran
  })
}

// What is wrong with a run of loop.ts: who drew each frame, or the last frame, which has to
// be the one of `samples`. Where the CPU painter drew both, they are the same bytes.
const loopFault = (args, text, samples) => {
  const who = /^who \S+ (\S+)$/m.exec(text)?.[1]
  if (who !== LOOPS[args]) {
    return `${args}: ${who}, not ${LOOPS[args]}`
  }
  const name = args.split(" ")[0]
  // A divisor makes one pixel of each block of them, so no other run has its picture.
  if (/(samples|divisor)$/.test(args)) {
    return readPictures(text).has(name) ? "" : `${args}: no frame`
  }
  if (samples === undefined || !readPictures(samples).has(name)) {
    return `${args}: no frame of the CPU painter's to compare with`
  }
  if (who.endsWith("g")) {
    return compareAll(`${samples}\n${text}`).join("\n")
  }
  const [a, b] = [samples, text].map((from) => readPictures(from).get(name)?.rgb)
  return a !== undefined && b !== undefined && a.equals(b) ? "" : `${args}: not the bytes of samples`
}

/** Runs each of LOOPS, a few at once, and gives what each printed. */
const runLoops = (exe, root, dir) => {
  const rows = Object.keys(LOOPS).map((args, i) => ({ args, to: path.join(dir, `loop-${i}`) }))
  for (const { args, to } of rows) {
    fs.writeFileSync(`${to}.args`, args)
  }
  const script = 'timeout 60 "$0" $(cat "$1.args") > "$1.out" 2> "$1.log"; echo $? > "$1.status"'
  spawnSync("xargs", ["-P", String(AT_ONCE), "-n", "1", "sh", "-c", script, exe], {
    cwd: root,
    input: rows.map(({ to }) => `"${to}"\n`).join(""),
    encoding: "utf8",
    timeout: 600_000,
  })
  const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
  return new Map(
    rows.map(({ args, to }) => {
      const status = read(`${to}.status`).trim()
      return [args, status === "0" ? read(`${to}.out`) : `exit ${status} ${read(`${to}.log`)}`]
    })
  )
}

// The run that has the same last frame, drawn by the CPU painter.
const samplesOf = (args, printed) =>
  printed.get(
    args
      .replace(/ plain$/, " samples")
      .replace(/ (srgb|depth|dynamic|scene|post)$/, " other-samples")
      .replace(/ (twice|picture|viewport|still-over)$/, " $1-samples")
      .replace(/ still(-two)?(-wait)?$/, " still-samples")
      .replace(/ after-(lent|copied|app)$/, " after-samples")
  )

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ root, nish, buildDir, check, skip, shown }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so no nish/ui picture is drawn by the GPU: run scripts/fetch-gfx.sh"
    )
    return
  }
  const pixels = path.join(root, "tests/ui-pixels")
  const dir = path.join(buildDir, "ui-gpu")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const out = path.join(dir, "gpu")
  const env = { ...process.env, NISH_GFX_PREFIX: prefix }
  const linked = spawnSync(nish, [BOTH, "--link", out, "--profile", "debug"], {
    cwd: root,
    encoding: "utf8",
    env,
    timeout: 120_000,
  })
  const run =
    linked.status === 0
      ? spawnSync(out, [], { cwd: root, encoding: "utf8", timeout: 120_000, maxBuffer: 256 * 1024 * 1024 })
      : linked
  if (linked.status === 0 && run.status === 77) {
    skip("gfx: no GPU adapter answered, so no nish/ui picture is drawn by the GPU")
    return
  }
  const isDrawn = linked.status === 0 && run.status === 0
  check("ui-gpu: the pictures link and are drawn by both painters", isDrawn, shown(run).slice(-4000))
  if (!isDrawn) {
    return
  }
  const text = run.stdout
  const pictures = readPictures(text)
  const drawn = readDrawn(text)

  const files = fs.readdirSync(pixels).filter((file) => file.endsWith(".png"))
  const names = files.map((file) => file.slice(0, -4))
  const notPng = names.filter((name) => {
    const picture = pictures.get(name)
    const kept = decodePng(fs.readFileSync(path.join(pixels, `${name}.png`)))
    return picture === undefined || picture.rgb.equals(kept.rgb) === OVER_PINK.includes(name)
  })
  check(
    "ui-gpu: the picture compared is the PNG, apart from those painted over pink",
    names.length > 0 && notPng.length === 0,
    notPng.join(" ")
  )
  const faults = compareAll(text)
  check(
    "ui-gpu: each picture is the CPU painter's within 2 levels a channel, and 1 pixel in 200 past that",
    faults.length === 0 && [...pictures.keys()].filter((name) => name.startsWith("mix-")).length === MIXES,
    faults.join("\n")
  )
  const many = names.filter((name) => drawn.get(name)?.calls !== 1)
  check("ui-gpu: each PNG takes one draw call", many.length === 0, many.join(" "))
  const limits = Object.entries(LIMITS).filter(([name, calls]) => drawn.get(name)?.calls !== calls)
  check(
    "ui-gpu: a list at each limit is drawn, and one past it is handed back",
    limits.length === 0,
    limits.map(([name, calls]) => `${name}: ${drawn.get(name)?.calls}, not ${calls}`).join("\n")
  )
  const ready = text.split("\n").filter((line) => line.startsWith("ready "))
  check(
    "ui-gpu: only a plain frame of the first device that is not sRGB is the GPU painter's",
    ready.join("\n") === READY.join("\n"),
    ready.join("\n")
  )
  const cycle = text.split("\n").find((line) => line.startsWith("cycle "))
  check(
    "ui-gpu: a clip that is inside itself does not hold the frame up",
    cycle === CYCLE,
    cycle ?? "no line"
  )
  const held = text.split("\n").find((line) => line.startsWith("held "))
  check(
    "ui-gpu: a frame handed back leaves the CPU painter the damage it had",
    held === HELD,
    held ?? "no line"
  )
  const loop = path.join(dir, "loop")
  const looped = spawnSync(nish, [LOOPED, "--link", loop, "--profile", "debug"], {
    cwd: root,
    encoding: "utf8",
    env,
    timeout: 120_000,
  })
  check("ui-gpu: a UI on the frame loop links", looped.status === 0, shown(looped).slice(-4000))
  if (looped.status !== 0) {
    return
  }
  const printed = runLoops(loop, root, dir)
  const isWrong = Object.keys(LOOPS)
    .map((args) => loopFault(args, printed.get(args), samplesOf(args, printed)))
    .filter((fault) => fault !== "")
  check(
    "ui-gpu: on the frame loop each frame has the painter it should, and the last is the CPU painter's picture",
    isWrong.length === 0,
    isWrong.join("\n").slice(0, 4000)
  )
  const mutants = runMutants(root, nish, dir, env)
  for (const [i, { what, picture, calls, args, isHeld, isCycle, canHang }] of MUTANTS.entries()) {
    const { isDone, isHung, text: now, why } = mutants[i]
    const isMoved = () => {
      if (isCycle) {
        return /^cycle /m.test(now) && !now.includes(`${CYCLE}\n`)
      }
      if (isHeld) {
        return /^held /m.test(now) && !now.includes(`${HELD}\n`)
      }
      if (args !== undefined) {
        return loopFault(args, now, samplesOf(args, printed)) !== ""
      }
      return calls === undefined
        ? compareAll(now).some((fault) => fault.startsWith(picture))
        : readDrawn(now).get(picture)?.calls === calls
    }
    const isCaught = (canHang && isHung) || (isDone && isMoved())
    check(
      `ui-gpu: a mutant where ${what} fails`,
      isCaught,
      isDone ? "it ran, and nothing it should break changed" : why.replace(/^wrote .*\n/gm, "")
    )
  }
}
