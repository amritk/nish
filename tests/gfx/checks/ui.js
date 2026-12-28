// WP92 S4's checks: nish/ui/app, a nish/ui tree on nish/gfx's idle loop, by
// its three examples. examples/ui/todos.ts waits for events: in a window under
// Xvfb it is held to the bounds bench/gfx-idle is (tests/gfx/checks/bench.js),
// by the same helper, tests/gfx/idle-x11.c. Offscreen, over a counted number
// of turns, a key pressed before the first turn is drawn by that turn's frame,
// a mark the painter makes gets the next one, and the turns left draw nothing.
// examples/ui/hud.ts never waits: every turn draws, and its bar is read off the
// frame over the game's own sprite. Then both are built for wasm32 and drawn
// in headless Chromium, and the todo list is driven through page-gfx.mjs's own
// loop and input with a frame callback this file calls by hand. A third program,
// written here, has no painter: what it lends the page is read over windows of
// several sizes, one of them past what a runner takes. examples/ui/controls.ts
// has no painter either: its controls are used by key and by mouse, offscreen and
// in a page, and read back off the picture.
//
// The offscreen runs are the examples' own text with `main` swapped for one
// that sets an offscreen size and prints what it reached, beside a copy of
// std/ui/app.ts, so that MUTANTS can edit the runner as well as the examples.
// Each mutant still runs to 0 and gives a wrong answer to the check it names.
// docs/security/gfx.md cites these checks by name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"
import { buildWasm } from "./web.js"

// The bounds bench/gfx-idle is held to, which "idles" means here as well.
const IDLE_SECONDS = 10
const IDLE_CPU_MS = 100
const INPUT_MS = 100
const REDRAW_MS = 100
const IDLE_FRAMES = 8

// A mutant that spins says so in far less than the check's own ten seconds.
const MUTANT_IDLE_SECONDS = 2

// The idle app and tests/gfx/idle-x11.c under one Xvfb display: $1 the app,
// $2 the helper, $3 the idle seconds. When the helper fails the app is
// killed, so a missing window fails the check instead of hanging the job.
const UNDER_XVFB = `"$1" & app=$!
"$2" nish-todos $app "$3"; helper=$?
if [ $helper -ne 0 ]; then kill $app; fi
wait $app; status=$?
echo "helper $helper app $status"`

// The start of the `main` each offscreen run has in place of its example's own:
// it runs the turns argv names, then prints the counts and some pixels.
const PIXEL_AT = `import { argv } from "nish:process"

const pixelAt = (pixels: u8[], at: i32): string => {
  const held = toI32(pixels.length)
  if (held < 4 || at < 0 || at > held - 4) {
    return "none"
  }
  return \`\${pixels[at]},\${pixels[at + 1]},\${pixels[at + 2]}\`
}
`

/** The line that prints the pixel at `x`, `y`, whose offset is the Nish expression `offset`. */
const pixelLine = (x, y, offset) => `  console.log(\`at ${x} ${y} \${pixelAt(app.pixels, ${offset})}\`)`

// "click" and "right" draw at twice the example's size, as a dense screen does.
const TODOS_MAIN = `${PIXEL_AT}
import { requestRedraw } from "nish/gfx/clock"
import { gfxPushInput } from "nish/gfx/input"
import { MOUSE_RIGHT } from "nish/term"

/** What follows the first frame, whose tree is marked already: 1 is Down, 2 a click, 3 a right click. */
const LATE = new Int32Array(1)

const press = (key: i32): void => {
  gfxPushInput(EVENT_KEY, key, 0, 0, ACTION_PRESS, 0, 0)
}

const drawThenPress = (alpha: f64): void => {
  draw(alpha)
  const late = LATE[0]
  LATE[0] = 0
  if (late === 1) {
    press(KEY_DOWN)
  } else if (late > 1) {
    // Row 1 of a target 144 high. In one 72 high it is row 2.
    gfxPushInput(EVENT_MOUSE, late === 2 ? MOUSE_LEFT : MOUSE_RIGHT, 0, 0, ACTION_PRESS, 96, 60)
  }
  if (late > 0) {
    // What an event does to a window's wait, which an offscreen run has not.
    requestRedraw()
  }
}

export const main = (): number => {
  const args = argv
  const app = makeApp()
  app.draw = drawThenPress
  app.offscreen = true
  app.frames = toI32(args.length) > 1 ? toI32(parseInt(args[1])) : toI32(1)
  app.fakeFrameMs = 1000.0 / 60.0
  const twice = toI32(args.length) > 2 && args[2] !== "down"
  if (toI32(args.length) > 2) {
    LATE[0] = args[2] === "down" ? 1 : args[2] === "click" ? 2 : 3
    if (twice) {
      app.width = 192
      app.height = 144
    }
  } else {
    press(KEY_SPACE)
  }
  const status = runApp(app)
  const all = TODOS[0]
  const reads = all === null ? 0 : all.reads
  console.log(\`todos frames \${app.framesDrawn} waits \${app.waits} reads \${reads}\`)
${pixelLine(48, 36, `twice ? ${(72 * 192 + 96) * 4} : ${(36 * 96 + 48) * 4}`)}
  return status
}
`

const HUD_MAIN = `${PIXEL_AT}
export const main = (): number => {
  const args = argv
  const app = makeApp()
  app.offscreen = true
  app.frames = toI32(args.length) > 1 ? toI32(parseInt(args[1])) : toI32(1)
  app.fakeFrameMs = 1000.0 / 60.0
  const status = runApp(app)
  console.log(\`hud frames \${app.framesDrawn} waits \${app.waits}\`)
${[
  [1, 1],
  [4, 4],
  [36, 4],
  [8, 20],
]
  .map(([x, y]) => pixelLine(x, y, (y * 64 + x) * 4))
  .join("\n")}
  return status
}
`

// What a person does to the panel once its first frame is drawn. The keys click its
// button, a press and a release turn the checkbox over, and a drag takes the slider,
// which then has the keyboard, to its end.
const CONTROLS_MAIN = `${PIXEL_AT}
import { requestRedraw } from "nish/gfx/clock"
import { gfxPushInput } from "nish/gfx/input"
import { ACTION_MOVE, ACTION_PRESS, ACTION_RELEASE, EVENT_KEY, EVENT_MOUSE, KEY_SPACE, KEY_TAB, MOUSE_LEFT, MOUSE_NONE } from "nish/term"

const LATE = new Int32Array(1)

const key = (code: i32): void => {
  gfxPushInput(EVENT_KEY, code, 0, 0, ACTION_PRESS, 0, 0)
}

const mouse = (button: i32, action: i32, x: i32, y: i32): void => {
  gfxPushInput(EVENT_MOUSE, button, 0, 0, action, x, y)
}

const drawThenUse = (alpha: f64): void => {
  draw(alpha)
  if (LATE[0] === 0) {
    LATE[0] = 1
    key(KEY_TAB)
    key(KEY_SPACE)
    mouse(MOUSE_LEFT, ACTION_PRESS, 169, 114)
    mouse(MOUSE_LEFT, ACTION_RELEASE, 169, 114)
    mouse(MOUSE_LEFT, ACTION_PRESS, 200, 202)
    mouse(MOUSE_NONE, ACTION_MOVE, 310, 202)
    mouse(MOUSE_LEFT, ACTION_RELEASE, 310, 202)
    requestRedraw()
  }
}

export const main = (): number => {
  const args = argv
  const app = makeApp()
  app.draw = drawThenUse
  app.offscreen = true
  app.frames = toI32(args.length) > 1 ? toI32(parseInt(args[1])) : toI32(1)
  app.fakeFrameMs = 1000.0 / 60.0
  const status = runApp(app)
  console.log(\`controls frames \${app.framesDrawn} waits \${app.waits} \${told()}\`)
${[
  [157, 70],
  [157, 202],
  [163, 108],
]
  .map(([x, y]) => pixelLine(x, y, (y * 320 + x) * 4))
  .join("\n")}
  return status
}
`

// The line that makes the todo list wait, which three mutants drop.
const WAITS = "  app.mode = GFX_RUN_WAIT_EVENTS\n"

// The two passes of a frame: a mutant that moves the first leaves the one for the ring.
const RINGS = "    // The ring goes where this frame put the node"
const FRAMES = `    dirty.frame()\n${RINGS}`

// What brings an event to the nodes, and a frame that hides the ring round the one with the keyboard.
const ROUTES = "        this.route(events, i)\n"
const PAINTS = "    dirty.requestRedraw = ask\n"
const HIDES = `    const hid = this.input.focus.ring\n    if (hid !== null) {\n      hid.opacity(0)\n      dirty.frame()\n    }\n${PAINTS}`

// Each mutant relinks one example's offscreen program over an edit and must change
// what `turns` turns of it print. `fails` is the check it breaks.
const MUTANTS = [
  {
    name: "late",
    what: "the runner puts the hook back only after the painter",
    program: "todos",
    edits: [
      ["    dirty.requestRedraw = ask\n", ""],
      ["      painter(this.ui)\n", "      painter(this.ui)\n      dirty.requestRedraw = ask\n"],
    ],
    turns: 5,
    fails: "marked",
  },
  {
    name: "unhooked",
    what: "the runner never sets the tree's hook",
    program: "todos",
    edits: [["    ui.dirty.requestRedraw = wake\n", ""]],
    turns: 5,
    fails: "marked",
  },
  {
    name: "unswapped",
    what: "an event's mark asks for a frame of its own",
    program: "todos",
    edits: [["    dirty.requestRedraw = already\n", ""]],
    turns: 5,
    key: "down",
    fails: "moved",
  },
  {
    name: "frame-first",
    what: "the tree's frame runs before the events are taken",
    program: "todos",
    edits: [
      [FRAMES, RINGS],
      ["    const onEvent = this.onEvent\n", "    dirty.frame()\n    const onEvent = this.onEvent\n"],
    ],
    turns: 5,
    key: "down",
    fails: "moved",
  },
  {
    name: "painted-first",
    what: "the painter runs before the tree's frame",
    program: "todos",
    edits: [
      [FRAMES, RINGS],
      ["      painter(this.ui)\n", "      painter(this.ui)\n      dirty.frame()\n"],
    ],
    turns: 1,
    fails: "pressed",
  },
  {
    name: "events-dropped",
    what: "the runner hands no event over",
    program: "todos",
    edits: [
      [
        "          onEvent(event)\n",
        "          if (event.key < 0) {\n            onEvent(event)\n          }\n",
      ],
    ],
    turns: 1,
    fails: "pressed",
  },
  {
    name: "continuous",
    what: "the todo list does not wait for events",
    program: "todos",
    edits: [[WAITS, ""]],
    turns: 5,
    fails: "idle",
  },
  {
    name: "all-rows",
    what: "the painter reads every row of the list each frame",
    program: "todos",
    edits: [["      if (row.node === node) {", "      if (row.node === node || row.node !== node) {"]],
    turns: 5,
    fails: "dirty",
  },
  {
    name: "unscaled",
    what: "a click is held to the example's own size, not the size drawn",
    program: "todos",
    edits: [[" / toF64(high) / ", " / toF64(HEIGHT) / "]],
    turns: 2,
    key: "click",
    fails: "clicked",
  },
  {
    name: "any-button",
    what: "every button of the mouse ticks a row",
    program: "todos",
    edits: [["    if (event.button === MOUSE_LEFT) {\n", "    if (event.button >= 0) {\n"]],
    turns: 2,
    key: "right",
    fails: "unclicked",
  },
  {
    name: "hud-under",
    what: "the HUD is drawn before the game",
    program: "hud",
    edits: [
      ["  hud.app.draw()\n", ""],
      ["  batch.rect(game.x", "  hud.app.draw()\n  batch.rect(game.x"],
    ],
    turns: 1,
    fails: "over",
  },
  {
    name: "hud-waits",
    what: "the HUD's game waits for events",
    program: "hud",
    edits: [['  app.title = "nish-hud"\n', '  app.title = "nish-hud"\n  app.mode = 1\n']],
    turns: 30,
    fails: "rate",
  },
  {
    name: "hud-unhurt",
    what: "no step lowers the health",
    program: "hud",
    edits: [["health > 0 ? health - 1 : HEALTH", "health > 0 ? health : HEALTH"]],
    turns: 30,
    fails: "shorter",
  },
  {
    name: "unrouted",
    what: "the runner brings no event to the nodes",
    program: "controls",
    edits: [[ROUTES, ""]],
    turns: 5,
    fails: "used",
  },
  {
    name: "unringed",
    what: "the runner hides the focus ring in each frame",
    program: "controls",
    edits: [[PAINTS, HIDES]],
    turns: 5,
    fails: "ringed",
  },
]

const field = (text, name) => {
  const m = new RegExp(`\\b${name} (-?[0-9.e+-]+)`).exec(text)
  return m === null ? Number.NaN : Number(m[1])
}

/** The colour an offscreen run printed for `x`, `y`: `"r,g,b"`. */
const at = (text, x, y) =>
  text
    .split("\n")
    .find((line) => line.startsWith(`at ${x} ${y} `))
    ?.split(" ")[3] ?? ""

const RED = "255,0,0"
const GREEN = "0,255,0"
const BLUE = "0,0,255"
const BLACK = "0,0,0"
const DIM = "64,64,64"
const WHITE = "255,255,255"
// RING_COLOR in std/ui/focus.ts.
const RING = "37,99,235"

// One answer a rule, over what a program printed for the turns a rule names.
const RULES = {
  // Frame 1 shows the press: the picked row is ticked, in the frame the event woke.
  pressed: (out) => field(out, "frames") === 1 && at(out, 48, 36) === RED,
  // The painter's own mark is drawn by the frame after it.
  marked: (out) => field(out, "frames") >= 2 && at(out, 48, 36) === GREEN,
  // Two frames for five turns: the press, and the painter's mark.
  idle: (out) => field(out, "frames") === 2 && field(out, "waits") === 3,
  // Down only moves the highlight: its frame, the second, dims the row it left and owes no other.
  moved: (out) => field(out, "frames") === 2 && field(out, "waits") === 3 && at(out, 48, 36) === DIM,
  // The second frame takes the click, and the row under it is the picked one.
  clicked: (out) => field(out, "frames") === 2 && at(out, 48, 36) === RED,
  // Another button draws its frame and leaves the row grey.
  unclicked: (out) => field(out, "frames") === 2 && /^([0-9]+),\1,\1$/.test(at(out, 48, 36)),
  // Three rows in the first frame, then the one the painter saved.
  dirty: (out) => field(out, "reads") === READS,
  rate: (out) => field(out, "frames") === 30 && field(out, "waits") === 0,
  // The bar ends short of its last pixels once a point is gone.
  shorter: (out) => at(out, 36, 4) === BLACK,
  over: (out) => at(out, 1, 1) === BLACK && at(out, 4, 4) === GREEN && at(out, 8, 20) === BLUE,
  // One frame takes all the input: the button, the checkbox and the slider each answered.
  used: (out) => field(out, "frames") === 2 && out.includes(" clicks 1 sound false dark false volume 1\n"),
  // The ring is round the slider, which was used last, and no longer round the button.
  ringed: (out) => at(out, 157, 202) === RING && at(out, 157, 70) === WHITE,
}
const READS = 4

const IMPORT = /^import \{([^}]*)\} from "([^"]+)"\n/gm

/** `texts` as one module: each name imported once, then the bodies in turn. */
const joined = (texts) => {
  const names = new Map()
  for (const text of texts) {
    for (const [, list, from] of text.matchAll(IMPORT)) {
      const seen = names.get(from) ?? new Set()
      for (const name of list.split(",").map((n) => n.trim())) {
        if (name !== "") {
          seen.add(name)
        }
      }
      names.set(from, seen)
    }
  }
  const imports = [...names].map(([from, seen]) => `import { ${[...seen].join(", ")} } from "${from}"\n`)
  return imports.join("") + texts.map((text) => text.replace(IMPORT, "")).join("\n")
}

const APP_IMPORT = 'import { UiApp } from "nish/ui/app"\n'

/**
 * The runner's own text, to be joined to a program so that a mutant can edit
 * it. It is not a module beside the program: only a `std/` module may export a
 * class that holds a function reference, and `UiApp` holds its painter.
 */
const runnerText = (root) =>
  fs
    .readFileSync(path.join(root, "std", "ui", "app.ts"), "utf8")
    .replace(/^(import .* from ")\.\.\//gm, "$1nish/")
    .replace(/^(import .* from ")\.\//gm, "$1nish/ui/")
    .replace(/^export /gm, "")

/** Writes the offscreen programs to `dir`, each with the runner in it. */
const writeOffscreen = (root, dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const runner = runnerText(root)
  for (const [name, main] of [
    ["todos", TODOS_MAIN],
    ["hud", HUD_MAIN],
    ["controls", CONTROLS_MAIN],
  ]) {
    const text = fs.readFileSync(path.join(root, "examples", "ui", `${name}.ts`), "utf8")
    const program = text.slice(0, text.indexOf("export const main = ")).replace(APP_IMPORT, "")
    fs.writeFileSync(path.join(dir, `${name}-offscreen.ts`), joined([runner, program, main]))
  }
}

/** The runs with no window: what each turn draws, then the mutants. */
const offscreenChecks = ({ check, skip, shown }, kit, dir, env) => {
  const built = {}
  for (const name of ["todos", "hud", "controls"]) {
    const { exe, result } = kit.link(path.join(dir, `${name}-offscreen.ts`), env)
    check(`gfx: examples/ui/${name}.ts links natively`, exe !== null, shown(result))
    if (exe === null) {
      return
    }
    built[name] = exe
  }
  const first = kit.run(built.todos, ["1"])
  if (first.status === 77) {
    skip(`gfx: no GPU adapter answered (${first.stderr.trim()}), so examples/ui is not run`)
    return
  }
  const holds = (name, ran, rule) =>
    check(`gfx: ${name}`, ran.status === 0 && RULES[rule](ran.stdout), shown(ran))
  holds(
    "nish/ui/app: an event whose handler sets a signal is drawn by the frame that takes the event",
    first,
    "pressed"
  )
  const five = kit.run(built.todos, ["5"])
  holds("nish/ui/app: a mark made while a frame is being drawn is drawn by the next one", five, "marked")
  holds("nish/ui/app: a turn in which nothing changed waits and draws nothing", five, "idle")
  holds("examples/ui/todos.ts: the painter reads only the rows a frame changed", five, "dirty")
  const moved = kit.run(built.todos, ["5", "down"])
  holds(
    "nish/ui/app: an event's mark is drawn by the frame that takes it, and asks for no other",
    moved,
    "moved"
  )
  const clicked = kit.run(built.todos, ["2", "click"])
  holds(
    "examples/ui/todos.ts: a click ticks the row under it in a window of twice the size",
    clicked,
    "clicked"
  )
  const right = kit.run(built.todos, ["2", "right"])
  holds("examples/ui/todos.ts: a button that is not the left one ticks nothing", right, "unclicked")
  const hud = kit.run(built.hud, ["1"])
  holds("examples/ui/hud.ts draws its bar over the game's own sprite, in the same frame", hud, "over")
  const game = kit.run(built.hud, ["30"])
  holds("examples/ui/hud.ts draws a frame every turn, whether or not the HUD changed", game, "rate")
  check(
    "gfx: examples/ui/hud.ts: a step that lowers the health shortens the bar",
    game.status === 0 && at(hud.stdout, 36, 4) === GREEN && RULES.shorter(game.stdout),
    `${shown(hud)}\n${shown(game)}`
  )
  const panel = kit.run(built.controls, ["5"])
  holds(
    "examples/ui/controls.ts: the button, the checkbox and the slider answer keys, a click and a drag",
    panel,
    "used"
  )
  holds("examples/ui/controls.ts: one ring is drawn, round the control used last", panel, "ringed")
  for (const { name, what, program, edits, turns, key, fails } of MUTANTS) {
    const file = `${program}-offscreen.ts`
    const { exe, why } = kit.mutant(name, { from: dir, program: file, target: file, edits }, env)
    const ran = exe === null ? null : kit.run(exe, key === undefined ? [String(turns)] : [String(turns), key])
    check(
      `gfx: nish/ui/app: a mutant where ${what} fails its check`,
      ran !== null && ran.status === 0 && field(ran.stdout, "frames") >= 1 && !RULES[fails](ran.stdout),
      ran === null ? why : shown(ran)
    )
  }
}

/** One windowed run of `exe`, idle for `seconds`: its report and the helper's times. */
const windowed = (exe, helper, seconds) => {
  const ran = spawnSync(
    "xvfb-run",
    ["-a", "-s", "-screen 0 320x200x24", "sh", "-c", UNDER_XVFB, "sh", exe, helper, String(seconds)],
    { encoding: "utf8", timeout: 120000 }
  )
  const lines = ran.stdout.split("\n")
  const report = lines.find((line) => line.startsWith("todos status ")) ?? ""
  return {
    ran,
    report,
    timed: lines.find((line) => line.startsWith("idle cpu-ms ")) ?? "",
    noAdapter: lines.some((line) => /^helper [0-9]+ app 77$/.test(line)),
    done: ran.status === 0 && lines.includes("helper 0 app 0") && report.startsWith("todos status 0 "),
  }
}

const idles = ({ report, timed }, seconds) =>
  field(timed, "seconds") === seconds &&
  field(timed, "cpu-ms") >= 0 &&
  field(timed, "cpu-ms") <= IDLE_CPU_MS &&
  field(report, "waits") >= 1 &&
  field(report, "frames") >= 3 &&
  field(report, "frames") <= IDLE_FRAMES

/** examples/ui/todos.ts in a window under Xvfb, driven and timed as bench/gfx-idle is. */
const windowChecks = ({ has, check, skip, shown, root, buildDir }, kit, env) => {
  if (!has("xvfb-run")) {
    skip("gfx: xvfb-run is not on PATH, so examples/ui/todos.ts is not run in a window")
    return
  }
  const helper = path.join(buildDir, "gfx-ui-idle-x11")
  const helped = spawnSync(
    "clang",
    [
      "-Wall",
      "-Wextra",
      "-Werror",
      "-O1",
      path.join(root, "tests", "gfx", "idle-x11.c"),
      "-lX11",
      "-o",
      helper,
    ],
    { encoding: "utf8", timeout: 60000 }
  )
  const { exe, result } = kit.link(path.join("examples", "ui", "todos.ts"), env)
  check(
    "gfx: examples/ui/todos.ts and tests/gfx/idle-x11.c build for a windowed run",
    helped.status === 0 && exe !== null,
    `${shown(helped)}\n${shown(result)}`
  )
  if (helped.status !== 0 || exe === null) {
    return
  }
  const run = windowed(exe, helper, IDLE_SECONDS)
  if (run.noAdapter) {
    skip(`gfx: no GPU adapter answered (${run.ran.stderr.trim()}), so examples/ui/todos.ts is not run`)
    return
  }
  check(
    "gfx: examples/ui/todos.ts, left idle, pressed and closed by tests/gfx/idle-x11.c under Xvfb, runs to 0",
    run.done,
    shown(run.ran)
  )
  check(
    `gfx: examples/ui/todos.ts: a waiting nish/ui app spends at most ${IDLE_CPU_MS} ms of CPU over ${IDLE_SECONDS} idle seconds`,
    run.done && idles(run, IDLE_SECONDS),
    run.ran.stdout
  )
  const input = field(run.timed, "input-ms")
  check(
    `gfx: examples/ui/todos.ts: a key press reaches its presented frame within ${INPUT_MS} ms`,
    run.done && input > 0 && input <= INPUT_MS,
    run.ran.stdout
  )
  const redraw = field(run.timed, "redraw-ms")
  check(
    `gfx: examples/ui/todos.ts: a mark the painter makes reaches its presented frame within ${REDRAW_MS} ms`,
    run.done && redraw > 0 && redraw <= REDRAW_MS,
    run.ran.stdout
  )
  const spinning = kit.mutant(
    "window-spins",
    {
      from: path.join("examples", "ui"),
      program: "todos.ts",
      target: "todos.ts",
      edits: [[WAITS, ""]],
    },
    env
  )
  const spun = spinning.exe === null ? null : windowed(spinning.exe, helper, MUTANT_IDLE_SECONDS)
  check(
    "gfx: examples/ui/todos.ts: a mutant that does not wait for events fails the idle check",
    spun !== null && spun.report !== "" && !idles(spun, MUTANT_IDLE_SECONDS),
    spun === null ? spinning.why : shown(spun.ran)
  )
}

// Loads the module in `dir` as a page does, with `lent` as what takes a lent frame.
const pageStart = (dir) => `import fs from "node:fs"
import { loadSync } from ${JSON.stringify(pathToFileURL(path.join(dir, "main.mjs")).href)}

const imports = { "nish/page/gfx": { nishPageGfxPresent: (...frame) => lent(...frame) } }
const game = loadSync(fs.readFileSync(${JSON.stringify(path.join(dir, "main.wasm"))}), imports)
`

// Drives the todo list's module as a page does, through page-gfx.mjs's own
// loop and input, but calls the frame callback itself, so that "nothing is
// scheduled" is a fact to read and not a time to wait. It prints one line a
// moment: the frames drawn, whether a callback is owed, and the tint of the
// picked row (GFX_INSTANCES holds 16 floats a sprite, the tint its last four).
const pageDriver = (root, dir) => `${pageStart(dir)}
import { createGfxInput, createGfxLoop } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page-gfx.mjs")).href)}
import { ringOver } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page.mjs")).href)}

// The painter draws sprites, so a frame lent here would be the runner's mistake.
const lent = () => {
  console.log("lent")
  return 1
}
let owed = null
let clock = 0
let tint = "none"
let loop = null
const input = createGfxInput({
  ring: ringOver(game.memory, game.layout.GFX_INPUT),
  canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 96, height: 72 }) },
  size: () => [96, 72],
  onEvent: () => loop?.request(),
})
game.start()
loop = createGfxLoop({
  game,
  poll: () => input.flush(),
  requestFrame: (callback) => {
    owed = callback
    return 1
  },
  cancelFrame: () => {
    owed = null
  },
  now: () => clock,
  render: (storage) => {
    tint = [...storage.GFX_INSTANCES.slice(28, 31)].map((v) => Math.round(v * 255)).join(",")
  },
  onError: (error) => {
    console.log("error " + error)
  },
})
const say = (what) => console.log(what + " frames " + loop.stats.frames + " owed " + (owed !== null) + " tint " + tint)
const turn = () => {
  const callback = owed
  owed = null
  clock += 16
  callback?.(clock)
}
turn()
say("first")
turn()
say("idle")
input.keyDown({ key: " ", code: "Space", preventDefault: () => {} })
say("pressed")
turn()
say("ticked")
turn()
say("saved")
turn()
say("rested")
// 256 moves fill the ring, so the page keeps the release of the held key to
// send later. What it still holds once no frame is owed never reached the app.
for (let i = 0; i < 256; i++) {
  input.pointerMove({ clientX: 5, clientY: 5 })
}
const ring = ringOver(game.memory, game.layout.GFX_INPUT)
console.log("free " + ring.free())
input.keyUp({ key: " ", code: "Space", preventDefault: () => {} })
turn()
say("filled")
turn()
say("released")
turn()
say("settled")
input.flush()
console.log("unsent " + ring.size())
`

const PAGE_LINES = [
  "first frames 1 owed false tint 128,128,128",
  "idle frames 1 owed false tint 128,128,128",
  "pressed frames 1 owed true tint 128,128,128",
  "ticked frames 2 owed true tint 255,0,0",
  "saved frames 3 owed false tint 0,255,0",
  "rested frames 3 owed false tint 0,255,0",
]

const RELEASE_LINES = [
  "free 0",
  "filled frames 4 owed true tint 0,255,0",
  "released frames 5 owed true tint 0,255,0",
  "settled frames 5 owed false tint 0,255,0",
  "unsent 0",
]

// The request a page mutant drops from the runner.
const ASKS_WHEN_FULL =
  "      if (ringFree(GFX_INPUT) < GFX_EVENT_WORDS) {\n        requestRedraw()\n      }\n"

// A red node at the top left of a blue window, and no painter.
const LENDS = `import { Rt } from "nish/signals"
import { UiApp } from "nish/ui/app"
import { makeUi } from "nish/ui/node"

const APPS = new Array<UiApp | null>(1)

export const start = (): void => {
  const app = new UiApp(makeUi(new Rt()))
  app.paint.backdrop = 0x0000ff
  app.ui.row().width(100).height(50).background(0xff0000)
  APPS[0] = app
}

export const draw = (scale: f64): void => {
  const app = APPS[0]
  if (app !== null) {
    app.ui.viewport(-1, -1, scale)
    app.draw()
  }
}
`

// Up, down, past the cap at one scale and at another, and back.
const LENT = [
  { canvas: [1200, 700, 1], line: "1200 700 true ff0000 0000ff 100" },
  { canvas: [1201, 700, 1], line: "1201 700 true ff0000 0000ff 100" },
  { canvas: [3840, 2048, 1], line: "3840 2048 true ff0000 0000ff 100" },
  { canvas: [3840, 2160, 1], line: "3739 2103 true ff0000 0000ff 97" },
  { canvas: [3840, 2160, 2], line: "3739 2103 true ff0000 0000ff 195" },
  { canvas: [1200, 700, 1], line: "1200 700 true ff0000 0000ff 100" },
]
const LENT_LINES = LENT.map(({ line }) => line)

// Draws the module in `dir` as a page does over canvases of several sizes, and prints
// what each frame lent: its sides, whether the runner takes that many pixels (4096 by
// 1920, which is GFX_FRAMEBUFFER_MAX_LENT), its first and last pixel, and how far the node goes.
const lendDriver = (root, dir) => `${pageStart(dir)}
import { writeWindowSize } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page-gfx.mjs")).href)}

let said = "nothing"
const lent = (ptr, at, n, width, height) => {
  const count = width * height
  const pixels = new Int32Array(game.memory.buffer, ptr + at * 4, count)
  const hex = (pixel) => pixel.toString(16).padStart(6, "0")
  const red = pixels.subarray(0, width).lastIndexOf(0xff0000) + 1
  said = [width, height, n >= count && count <= 4096 * 1920, hex(pixels[0]), hex(pixels[count - 1]), red].join(" ")
  return 1
}
game.start()
for (const [width, height, scale] of ${JSON.stringify(LENT.map(({ canvas }) => canvas))}) {
  writeWindowSize(game.memory, game.layout.GFX_FRAMEBUFFER_WINDOW, width, height)
  said = "nothing"
  game.draw(scale)
  console.log(said)
}
`

// Uses the panel in a page as its reader would, through page-gfx.mjs's own input. It
// prints a line a moment: whether each of the button, the checkbox, the toggle and the
// slider has the ring at its left, whether the checkbox and the toggle are blue, the
// last column of the slider's track that is, and how many other texts the button's
// label, which counts its clicks, has shown.
const panelDriver = (root, dir) => `${pageStart(dir)}
import { createGfxInput, writeWindowSize } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page-gfx.mjs")).href)}
import { ringOver } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page.mjs")).href)}

const BLUE = 0x2563eb
const LABELS = []
let said = "nothing"
const lent = (ptr, at, n, width, height) => {
  const pixels = new Int32Array(game.memory.buffer, ptr + at * 4, width * height)
  const blue = (x, y) => (pixels[y * width + x] === BLUE ? 1 : 0)
  const rings = [70, 114, 158, 202].map((y) => blue(157, y)).join("")
  const track = pixels.subarray(202 * width + 160, 202 * width + 304).lastIndexOf(BLUE)
  let label = ""
  for (let y = 56; y < 84; y += 1) {
    label += pixels.subarray(y * width + 16, y * width + 150).join()
  }
  if (!LABELS.includes(label)) {
    LABELS.push(label)
  }
  const saved = LABELS.indexOf(label)
  said = ["ring", rings, "check", blue(163, 108), "toggle", blue(166, 150), "track", track, "saved", saved].join(" ")
  return 1
}
const input = createGfxInput({
  ring: ringOver(game.memory, game.layout.GFX_INPUT),
  canvas: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 320 }) },
  size: () => [320, 320],
  onEvent: () => {},
})
writeWindowSize(game.memory, game.layout.GFX_FRAMEBUFFER_WINDOW, 320, 320)
game.start()
const show = (what) => {
  input.flush()
  game.draw(1)
  console.log(what + " " + said)
}
const press = (key, code = key, shiftKey = false) => {
  const event = { key, code, shiftKey, preventDefault: () => {} }
  input.keyDown(event)
  input.keyUp(event)
}
const mouse = (clientX, clientY) => ({ button: 0, clientX, clientY, preventDefault: () => {} })
show("first")
press("Tab")
show("tab")
press("Enter")
show("saved")
press("Tab")
press(" ", "Space")
show("unchecked")
press("Tab")
press("Enter")
show("switched")
press("Tab")
press("End")
show("full")
press("Tab", "Tab", true)
show("back")
const click = (x, y) => {
  input.pointerDown(mouse(x, y))
  input.pointerUp(mouse(x, y))
}
click(169, 114)
show("clicked")
click(170, 70)
show("again")
click(170, 158)
show("flipped")
input.pointerDown(mouse(200, 202))
input.pointerMove(mouse(100, 20))
show("dragged")
input.pointerUp(mouse(100, 20))
press("Escape")
show("left")
`

const PANEL_LINES = [
  "first ring 0000 check 1 toggle 0 track 79 saved 0",
  "tab ring 1000 check 1 toggle 0 track 79 saved 0",
  "saved ring 1000 check 1 toggle 0 track 79 saved 1",
  "unchecked ring 0100 check 0 toggle 0 track 79 saved 1",
  "switched ring 0010 check 0 toggle 1 track 79 saved 1",
  "full ring 0001 check 0 toggle 1 track 143 saved 1",
  "back ring 0010 check 0 toggle 1 track 143 saved 1",
  "clicked ring 0100 check 1 toggle 1 track 143 saved 1",
  "again ring 1000 check 1 toggle 1 track 143 saved 2",
  "flipped ring 0010 check 1 toggle 0 track 143 saved 2",
  "dragged ring 0001 check 1 toggle 0 track 15 saved 2",
  "left ring 0000 check 1 toggle 0 track 15 saved 2",
]

// The factor a mutant drops so that a picture is as large as its window.
const SHRINKS = " * shrink"

/** Runs what `driver` writes for the module in `dir`. */
const drivePage = (root, dir, driver) => {
  const script = path.join(dir, "drive.mjs")
  fs.writeFileSync(script, driver(root, dir))
  return spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8", timeout: 60000 })
}

/** Builds `text` for a page as the program `name`, and runs what `driver` writes over it. */
const driveText = (helpers, name, text, driver) => {
  const { root, buildDir } = helpers
  const from = path.join(buildDir, `gfx-ui-web-${name}-src`)
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  fs.writeFileSync(path.join(from, "app.ts"), text)
  const dir = path.join(buildDir, `gfx-ui-web-${name}`)
  const built = buildWasm(helpers, path.join(from, "app.ts"), dir)
  return built.status === 0 ? drivePage(root, dir, driver) : built
}

/**
 * Runs `driver` over `program` and the runner in one file, with `was` made
 * `is`. Answers no status when `was` is not there exactly once.
 */
const drivePageMutant = (helpers, name, program, driver, was, is) => {
  const text = joined([runnerText(helpers.root), program.replace(APP_IMPORT, "")])
  return text.split(was).length === 2
    ? driveText(helpers, name, text.replace(was, is), driver)
    : { stdout: "", stderr: `${name}: the text to change is not there exactly once` }
}

/** What Chromium answered for `frames` frames of the module in `dir`. */
const drawInChromium = ({ shown, root }, dir, frames) => {
  const read = spawnSync(
    process.execPath,
    [path.join(root, "tests", "gfx", "chromium.js"), dir, "--gfx", "--frames", String(frames)],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }
  )
  try {
    return JSON.parse(read.stdout)
  } catch {
    return { error: shown(read) }
  }
}

/** The examples in a page. */
const browserChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang and wasm-ld are not on PATH, so examples/ui is not built for a page")
    return
  }
  const dirs = {}
  for (const name of ["todos", "hud", "controls"]) {
    const dir = path.join(buildDir, `gfx-ui-web-${name}`)
    const built = buildWasm(helpers, path.join("examples", "ui", `${name}.ts`), dir)
    const ready = built.status === 0 && fs.existsSync(path.join(dir, "main.mjs"))
    check(`gfx: examples/ui/${name}.ts builds for wasm32 with its loader`, ready, shown(built))
    if (!ready) {
      return
    }
    dirs[name] = dir
  }
  const driven = drivePage(root, dirs.todos, pageDriver)
  check(
    "gfx: in a page, nish/ui/app draws the event's frame and the painter's mark, and owes no frame between",
    driven.status === 0 && driven.stdout.startsWith(`${PAGE_LINES.join("\n")}\n`),
    shown(driven)
  )
  check(
    "gfx: in a page, nish/ui/app asks for the frame that takes a release a full event ring refused",
    driven.status === 0 && driven.stdout.endsWith(`\n${RELEASE_LINES.join("\n")}\n`),
    shown(driven)
  )
  const todos = fs.readFileSync(path.join(root, "examples", "ui", "todos.ts"), "utf8")
  const spun = drivePageMutant(helpers, "spins", todos, pageDriver, WAITS, "")
  check(
    "gfx: in a page, a mutant of examples/ui/todos.ts that does not wait for events owes a frame when idle",
    spun.status === 0 && spun.stdout.includes("idle frames 2 owed true "),
    shown(spun)
  )
  const stuck = drivePageMutant(helpers, "stuck", todos, pageDriver, ASKS_WHEN_FULL, "")
  check(
    "gfx: in a page, a mutant of nish/ui/app that asks for no frame when the ring is full never takes the release",
    stuck.status === 0 &&
      stuck.stdout.startsWith(`${PAGE_LINES.join("\n")}\n`) &&
      stuck.stdout.includes("filled frames 4 owed false ") &&
      stuck.stdout.endsWith("\nunsent 8\n"),
    shown(stuck)
  )
  const lends = driveText(helpers, "lends", LENDS, lendDriver)
  check(
    "gfx: in a page, nish/ui/app with no painter lends a picture as large as the canvas, or as large as the page takes",
    lends.status === 0 && lends.stdout === `${LENT_LINES.join("\n")}\n`,
    shown(lends)
  )
  const large = drivePageMutant(helpers, "uncapped", LENDS, lendDriver, SHRINKS, "")
  check(
    "gfx: in a page, a mutant of nish/ui/app that makes no picture smaller lends nothing to a canvas past what the page takes",
    large.status === 0 && large.stdout.startsWith(`${LENT_LINES.slice(0, 3).join("\n")}\nnothing\nnothing\n`),
    shown(large)
  )
  const used = drivePage(root, dirs.controls, panelDriver)
  check(
    "gfx: in a page, every control of examples/ui/controls.ts works by keyboard and by mouse, with one ring that follows",
    used.status === 0 && used.stdout === `${PANEL_LINES.join("\n")}\n`,
    shown(used)
  )
  const controls = fs.readFileSync(path.join(root, "examples", "ui", "controls.ts"), "utf8")
  const still = PANEL_LINES.map((line) => `${line.split(" ")[0]} ${PANEL_LINES[0].slice("first ".length)}\n`)
  const deaf = drivePageMutant(helpers, "unrouted", controls, panelDriver, ROUTES, "")
  check(
    "gfx: in a page, a mutant of nish/ui/app that brings no event to the nodes leaves every control as it was",
    deaf.status === 0 && deaf.stdout === still.join(""),
    shown(deaf)
  )
  const bare = drivePageMutant(helpers, "unringed", controls, panelDriver, PAINTS, HIDES)
  check(
    "gfx: in a page, a mutant of nish/ui/app that hides the ring draws none",
    bare.status === 0 && bare.stdout === `${PANEL_LINES.join("\n").replace(/ring [01]+/g, "ring 0000")}\n`,
    shown(bare)
  )
  const list = drawInChromium(helpers, dirs.todos, 1)
  if (list.skip !== undefined || list.adapter === false) {
    skip(
      `gfx: ${list.skip ?? "no GPU adapter answered (Chromium's WebGPU)"}, so examples/ui is not drawn in a page`
    )
    return
  }
  const pixel = (answer, x, y) => {
    const from = (y * answer.width + x) * 4
    return (answer.pixels ?? []).slice(from, from + 3).join(",")
  }
  const clean = (answer) =>
    answer.running === true && (answer.errors ?? []).length === 0 && (answer.failures ?? []).length === 0
  const told = (answer) => JSON.stringify({ ...answer, pixels: undefined })
  check(
    "gfx: in Chromium, examples/ui/todos.ts draws its first frame, the picked row grey",
    clean(list) && pixel(list, 48, 36) === "128,128,128",
    told(list)
  )
  const hud = drawInChromium(helpers, dirs.hud, 3)
  check(
    "gfx: in Chromium, examples/ui/hud.ts keeps drawing, its bar over the game",
    clean(hud) && hud.stats.frames >= 3 && pixel(hud, 1, 1) === BLACK && pixel(hud, 4, 4) === GREEN,
    told(hud)
  )
  const panel = drawInChromium(helpers, dirs.controls, 1)
  check(
    "gfx: in Chromium, examples/ui/controls.ts draws its panel, the checkbox blue",
    clean(panel) && pixel(panel, 163, 108) === RING && pixel(panel, 157, 202) === WHITE,
    told(panel)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { skip, root, buildDir } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip("gfx: SDL3 and wgpu-native are not installed, so examples/ui is not run: run scripts/fetch-gfx.sh")
  } else {
    const kit = demoKit(helpers, "ui.js")
    const env = { NISH_GFX_PREFIX: prefix }
    const offscreen = path.join(buildDir, "gfx-ui-offscreen")
    writeOffscreen(root, offscreen)
    offscreenChecks(helpers, kit, offscreen, env)
    // Only on Linux: a windowed run needs X11, Xvfb and /proc, and gfx-macos
    // fails on any SKIP but a missing adapter.
    if (process.platform === "linux") {
      windowChecks(helpers, kit, env)
    }
    kit.done()
  }
  browserChecks(helpers)
}
