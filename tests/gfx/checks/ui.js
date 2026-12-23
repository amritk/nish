// WP92 S4's checks: nish/ui/app, a nish/ui tree on nish/gfx's idle loop, by
// its two examples. examples/ui/todos.ts waits for events: in a window under
// Xvfb it is held to the bounds bench/gfx-idle is (tests/gfx/checks/bench.js),
// by the same helper, tests/gfx/idle-x11.c. Offscreen, over a counted number
// of turns, a key pressed before the first turn is drawn by that turn's frame,
// a mark the painter makes gets the next one, and the turns left draw nothing.
// examples/ui/hud.ts never waits: every turn draws, and its bar is read off the
// frame over the game's own sprite. Then both are built for wasm32 and drawn
// in headless Chromium, and the todo list is driven through page-gfx.mjs's own
// loop and input with a frame callback this file calls by hand.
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

/**
 * The `main` an offscreen run has in place of the example's own: it runs the
 * turns argv names and prints the counts and the pixels of the last frame.
 * "click" and "right" draw at twice the example's size, as a dense screen does.
 */
const offscreenMain = (name, { wide, high, press, pixels, extra }) => `import { argv } from "nish:process"
${press ? 'import { requestRedraw } from "nish/gfx/clock"\nimport { gfxPushInput } from "nish/gfx/input"\nimport { MOUSE_RIGHT } from "nish/term"\n' : ""}
const pixelAt = (pixels: u8[], at: i32): string => {
  const held = toI32(pixels.length)
  if (held < 4 || at < 0 || at > held - 4) {
    return "none"
  }
  return \`\${pixels[at]},\${pixels[at + 1]},\${pixels[at + 2]}\`
}

${
  press
    ? `/** What follows the first frame, whose tree is marked already: 1 is Down, 2 a click, 3 a right click. */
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

`
    : ""
}export const main = (): number => {
  const args = argv
  const app = makeApp()
${press ? "  app.draw = drawThenPress\n" : ""}  app.offscreen = true
  app.frames = toI32(args.length) > 1 ? toI32(parseInt(args[1])) : toI32(1)
  app.fakeFrameMs = 1000.0 / 60.0
${
  press
    ? `  const twice = toI32(args.length) > 2 && args[2] !== "down"
  if (toI32(args.length) > 2) {
    LATE[0] = args[2] === "down" ? 1 : args[2] === "click" ? 2 : 3
    if (twice) {
      app.width = ${wide * 2}
      app.height = ${high * 2}
    }
  } else {
    press(KEY_SPACE)
  }
`
    : ""
}  const status = runApp(app)
${extra}  console.log(\`${name} frames \${app.framesDrawn} waits \${app.waits} reads \${reads}\`)
${pixels.map(([x, y]) => `  console.log(\`at ${x} ${y} \${pixelAt(app.pixels, ${press ? `twice ? ${(4 * y * wide + 2 * x) * 4} : ` : ""}${(y * wide + x) * 4})}\`)`).join("\n")}
  return status
}
`

const TODOS_MAIN = offscreenMain("todos", {
  wide: 96,
  high: 72,
  press: true,
  pixels: [
    [48, 36],
    [48, 10],
  ],
  extra: "  const all = TODOS[0]\n  const reads = all === null ? 0 : all.reads\n",
})
const HUD_MAIN = offscreenMain("hud", {
  wide: 64,
  high: 64,
  press: false,
  pixels: [
    [1, 1],
    [4, 4],
    [36, 4],
    [8, 20],
  ],
  extra: "  const reads = 0\n",
})

// The line that makes the todo list wait, which three mutants drop.
const WAITS = "  app.mode = GFX_RUN_WAIT_EVENTS\n"

// Each mutant relinks one offscreen program over an edit and must change
// what `turns` turns of it print. `fails` is the check it breaks.
const MUTANTS = [
  {
    name: "late",
    what: "the runner puts the hook back only after the painter",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [
      [
        "    dirty.requestRedraw = ask\n    this.painter(this.ui)\n",
        "    this.painter(this.ui)\n    dirty.requestRedraw = ask\n",
      ],
    ],
    turns: 5,
    fails: "marked",
  },
  {
    name: "unhooked",
    what: "the runner never sets the tree's hook",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [["    ui.dirty.requestRedraw = wake\n", ""]],
    turns: 5,
    fails: "marked",
  },
  {
    name: "unswapped",
    what: "an event's mark asks for a frame of its own",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [["    dirty.requestRedraw = already\n", ""]],
    turns: 5,
    key: "down",
    fails: "moved",
  },
  {
    name: "painted-first",
    what: "the painter runs before the tree's frame",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [
      ["    dirty.frame()\n", ""],
      ["    this.painter(this.ui)\n", "    this.painter(this.ui)\n    dirty.frame()\n"],
    ],
    turns: 1,
    fails: "pressed",
  },
  {
    name: "events-dropped",
    what: "the runner hands no event over",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [
      ["        onEvent(event)\n", "        if (event.key < 0) {\n          onEvent(event)\n        }\n"],
    ],
    turns: 1,
    fails: "pressed",
  },
  {
    name: "continuous",
    what: "the todo list does not wait for events",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [[WAITS, ""]],
    turns: 5,
    fails: "idle",
  },
  {
    name: "all-rows",
    what: "the painter reads every row of the list each frame",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [["      if (row.node === node) {", "      if (row.node === node || row.node !== node) {"]],
    turns: 5,
    fails: "dirty",
  },
  {
    name: "unscaled",
    what: "a click is held to the example's own size, not the size drawn",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [[" / toF64(high) / ", " / toF64(HEIGHT) / "]],
    turns: 2,
    key: "click",
    fails: "clicked",
  },
  {
    name: "any-button",
    what: "every button of the mouse ticks a row",
    program: "todos-offscreen.ts",
    target: "todos-offscreen.ts",
    edits: [["    if (event.button === MOUSE_LEFT) {\n", "    if (event.button >= 0) {\n"]],
    turns: 2,
    key: "right",
    fails: "unclicked",
  },
  {
    name: "hud-under",
    what: "the HUD is drawn before the game",
    program: "hud-offscreen.ts",
    target: "hud-offscreen.ts",
    edits: [
      ["  hud.batch = batch\n  hud.app.draw()\n  hud.batch = null\n", ""],
      [
        "  batch.rect(game.x",
        "  hud.batch = batch\n  hud.app.draw()\n  hud.batch = null\n  batch.rect(game.x",
      ],
    ],
    turns: 1,
    fails: "over",
  },
  {
    name: "hud-waits",
    what: "the HUD's game waits for events",
    program: "hud-offscreen.ts",
    target: "hud-offscreen.ts",
    edits: [['  app.title = "nish-hud"\n', '  app.title = "nish-hud"\n  app.mode = 1\n']],
    turns: 30,
    fails: "rate",
  },
  {
    name: "hud-unhurt",
    what: "no step lowers the health",
    program: "hud-offscreen.ts",
    target: "hud-offscreen.ts",
    edits: [["health > 0 ? health - 1 : HEALTH", "health > 0 ? health : HEALTH"]],
    turns: 30,
    fails: "shorter",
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

// One answer a rule, over what a program printed for the turns a rule names.
const RULES = {
  // Frame 1 shows the press: the picked row is ticked, in the frame the event woke.
  pressed: (out) => field(out, "frames") === 1 && at(out, 48, 36) === RED,
  // The painter's own mark is drawn by the frame after it.
  marked: (out) => field(out, "frames") >= 2 && at(out, 48, 36) === GREEN,
  // Two frames for five turns: the press, and the painter's mark.
  idle: (out) => field(out, "frames") === 2 && field(out, "waits") === 3,
  // Down only moves the highlight, so its frame, the second, owes no other.
  moved: (out) => field(out, "frames") === 2 && field(out, "waits") === 3,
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

/**
 * Writes the offscreen programs to `dir`, each with the runner's own text in
 * it, so a mutant can edit the runner. The runner is not a module beside
 * them: only a `std/` module may export a class that holds a function
 * reference, and `UiApp` holds its painter.
 */
const writeOffscreen = (root, dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const runner = fs
    .readFileSync(path.join(root, "std", "ui", "app.ts"), "utf8")
    .replace(/^(import .* from ")\.\.\//gm, "$1nish/")
    .replace(/^(import .* from ")\.\//gm, "$1nish/ui/")
    .replace(/^export /gm, "")
  for (const [name, main] of [
    ["todos", TODOS_MAIN],
    ["hud", HUD_MAIN],
  ]) {
    const text = fs.readFileSync(path.join(root, "examples", "ui", `${name}.ts`), "utf8")
    const program = text
      .slice(0, text.indexOf("export const main = "))
      .replace('import { UiApp } from "nish/ui/app"\n', "")
    fs.writeFileSync(path.join(dir, `${name}-offscreen.ts`), joined([runner, program, main]))
  }
}

/** The runs with no window: what each turn draws, then the mutants. */
const offscreenChecks = ({ check, skip, shown }, kit, dir, env) => {
  const built = {}
  for (const name of ["todos", "hud"]) {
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
  check(
    "gfx: nish/ui/app: an event whose handler sets a signal is drawn by the frame that takes the event",
    first.status === 0 && RULES.pressed(first.stdout),
    shown(first)
  )
  const five = kit.run(built.todos, ["5"])
  check(
    "gfx: nish/ui/app: a mark made while a frame is being drawn is drawn by the next one",
    five.status === 0 && RULES.marked(five.stdout),
    shown(five)
  )
  check(
    "gfx: nish/ui/app: a turn in which nothing changed waits and draws nothing",
    five.status === 0 && RULES.idle(five.stdout),
    shown(five)
  )
  check(
    "gfx: examples/ui/todos.ts: the painter reads only the rows a frame changed",
    five.status === 0 && RULES.dirty(five.stdout),
    shown(five)
  )
  const moved = kit.run(built.todos, ["5", "down"])
  check(
    "gfx: nish/ui/app: an event's mark is drawn by the frame that takes it, and asks for no other",
    moved.status === 0 && RULES.moved(moved.stdout),
    shown(moved)
  )
  const clicked = kit.run(built.todos, ["2", "click"])
  check(
    "gfx: examples/ui/todos.ts: a click ticks the row under it in a window of twice the size",
    clicked.status === 0 && RULES.clicked(clicked.stdout),
    shown(clicked)
  )
  const right = kit.run(built.todos, ["2", "right"])
  check(
    "gfx: examples/ui/todos.ts: a button that is not the left one ticks nothing",
    right.status === 0 && RULES.unclicked(right.stdout),
    shown(right)
  )
  const hud = kit.run(built.hud, ["1"])
  check(
    "gfx: examples/ui/hud.ts draws its bar over the game's own sprite, in the same frame",
    hud.status === 0 && RULES.over(hud.stdout),
    shown(hud)
  )
  const game = kit.run(built.hud, ["30"])
  check(
    "gfx: examples/ui/hud.ts draws a frame every turn, whether or not the HUD changed",
    game.status === 0 && RULES.rate(game.stdout),
    shown(game)
  )
  check(
    "gfx: examples/ui/hud.ts: a step that lowers the health shortens the bar",
    game.status === 0 && at(hud.stdout, 36, 4) === GREEN && RULES.shorter(game.stdout),
    `${shown(hud)}\n${shown(game)}`
  )
  for (const { name, what, program, target, edits, turns, key, fails } of MUTANTS) {
    const { exe, why } = kit.mutant(name, { from: dir, program, target, edits }, env)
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

/** `program` built for wasm32 with its loader in `dir`: the last command's result. */
const buildWeb = ({ nish, root }, program, dir) => {
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [program, "--target", "wasm32", "--emit-dts", path.join(dir, "main.d.ts"), "-o", `${dir}${path.sep}`],
    { cwd: root, encoding: "utf8", timeout: 120000 }
  )
  if (compiled.status !== 0) {
    return compiled
  }
  return spawnSync(
    "bash",
    [
      path.join(root, "scripts", "build.sh"),
      ...fs
        .readdirSync(dir)
        .filter((f) => f.endsWith(".ll"))
        .map((f) => path.join(dir, f)),
      path.join(root, "runtime", "runtime-wasm.c"),
      "-o",
      path.join(dir, "main.wasm"),
      "--profile",
      "wasm-host",
    ],
    { cwd: root, encoding: "utf8", timeout: 120000 }
  )
}

// Drives the todo list's module as a page does, through page-gfx.mjs's own
// loop and input, but calls the frame callback itself, so that "nothing is
// scheduled" is a fact to read and not a time to wait. It prints one line a
// moment: the frames drawn, whether a callback is owed, and the tint of the
// picked row (GFX_INSTANCES holds 16 floats a sprite, the tint its last four).
const pageDriver = (root, dir) => `import fs from "node:fs"
import { loadSync } from ${JSON.stringify(pathToFileURL(path.join(dir, "main.mjs")).href)}
import { createGfxInput, createGfxLoop } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page-gfx.mjs")).href)}
import { ringOver } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page.mjs")).href)}

const game = loadSync(fs.readFileSync(${JSON.stringify(path.join(dir, "main.wasm"))}))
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
`

const PAGE_LINES = [
  "first frames 1 owed false tint 128,128,128",
  "idle frames 1 owed false tint 128,128,128",
  "pressed frames 1 owed true tint 128,128,128",
  "ticked frames 2 owed true tint 255,0,0",
  "saved frames 3 owed false tint 0,255,0",
  "rested frames 3 owed false tint 0,255,0",
]

/** Runs `pageDriver` over the module in `dir`. */
const drivePage = (root, dir) => {
  const script = path.join(dir, "drive.mjs")
  fs.writeFileSync(script, pageDriver(root, dir))
  return spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8", timeout: 60000 })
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

/** Both examples in a page. */
const browserChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang and wasm-ld are not on PATH, so examples/ui is not built for a page")
    return
  }
  const dirs = {}
  for (const name of ["todos", "hud"]) {
    const dir = path.join(buildDir, `gfx-ui-web-${name}`)
    const built = buildWeb(helpers, path.join("examples", "ui", `${name}.ts`), dir)
    const ready = built.status === 0 && fs.existsSync(path.join(dir, "main.mjs"))
    check(`gfx: examples/ui/${name}.ts builds for wasm32 with its loader`, ready, shown(built))
    if (!ready) {
      return
    }
    dirs[name] = dir
  }
  const driven = drivePage(root, dirs.todos)
  check(
    "gfx: in a page, nish/ui/app draws the event's frame and the painter's mark, and owes no frame between",
    driven.status === 0 && driven.stdout.trim() === PAGE_LINES.join("\n"),
    shown(driven)
  )
  const copy = path.join(buildDir, "gfx-ui-web-spins-src")
  fs.rmSync(copy, { recursive: true, force: true })
  fs.mkdirSync(copy, { recursive: true })
  const example = fs.readFileSync(path.join(root, "examples", "ui", "todos.ts"), "utf8")
  fs.writeFileSync(path.join(copy, "todos.ts"), example.replace(WAITS, ""))
  const spins = path.join(buildDir, "gfx-ui-web-spins")
  const built = buildWeb(helpers, path.join(copy, "todos.ts"), spins)
  const spun = built.status === 0 ? drivePage(root, spins) : built
  check(
    "gfx: in a page, a mutant of examples/ui/todos.ts that does not wait for events owes a frame when idle",
    example.split(WAITS).length === 2 &&
      spun.status === 0 &&
      spun.stdout.includes("idle frames 2 owed true "),
    shown(spun)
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
    "gfx: in Chromium, examples/ui/todos.ts draws its first frame and no other",
    clean(list) && list.stats.frames === 1 && pixel(list, 48, 36) === "128,128,128",
    told(list)
  )
  const hud = drawInChromium(helpers, dirs.hud, 3)
  check(
    "gfx: in Chromium, examples/ui/hud.ts keeps drawing, its bar over the game",
    clean(hud) && hud.stats.frames >= 3 && pixel(hud, 1, 1) === BLACK && pixel(hud, 4, 4) === GREEN,
    told(hud)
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
