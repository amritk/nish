// WP115 S3's checks: when a touch really happened. tests/gfx/touch-time.ts
// prints nish/gfx's step moments and touch times one line a rule, with clang
// alone; tests/gfx/touch-time-app.ts logs what each step of a game reads of a
// finger, natively and, through tests/gfx/touch-time-page.mjs, in a page, and
// the two logs are one table. The numbers the two halves and the C shim agree
// on are read out of the three sources. Each guard has a mutant that drops it:
// NATIVE_MUTANTS relinks tests/gfx/touch-time.ts against edited copies of
// std/gfx/{input,touch,clock}.ts, and PAGE_MUTANTS runs the page over an
// edited page-gfx.mjs. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { runScript, writePages } from "./audio.js"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"
import { pageBuild } from "./passes.js"

/** What tests/gfx/touch-time.ts prints: the rule each group of lines holds, then the lines. */
const RULES = [
  [
    "the steps of one slow frame stand for moments one interval apart, and a cut pause repeats none",
    [
      "first frame",
      "slow frame 10 20 30",
      "next frame 40",
      "cut frame 1010 1020 1030 1040",
      "after the cut 1050",
    ],
  ],
  [
    "a time is eighths of a millisecond, held between 1 and the largest i32, and a NaN is 1",
    ["event time 12 1 1 1 2147483647"],
  ],
  [
    "a tap that lands and lifts inside one step is read by exactly one step",
    ["tap false true true 101.5 104.25", "after the tap false false false 101.5 104.25"],
  ],
  [
    "a finger held across steps is pressed once, released once, and keeps when it landed",
    [
      "landed true true false 111 111",
      "held true false false 111 111",
      "moved true false false 111 132.5",
      "lifted false false true 111 141.125",
      "gone false false false 111 141.125",
    ],
  ],
  [
    "a second tap of one finger inside a step takes the next slot",
    [
      "double tap, first false true true 161 162",
      "double tap, second true true false 163 163",
      "double tap, lifted false false true 163 171",
    ],
  ],
  [
    "a touch with no time of its own happened at its step's moment",
    ["no time true true false 200.5 200.5", "no time, lifted false false true 200.5 210.5"],
  ],
  [
    "an eleventh finger is dropped, and a lifted slot is taken from the next step on",
    [
      "eleven fingers 10 10 0",
      "lifted slot false false true 300 311",
      "its step 9",
      "lifted slot, reused true true false 321 321",
      "all up 0",
    ],
  ],
  [
    "a lift a full ring of 256 records refuses keeps the time it happened",
    ["full ring 2050 1", "kept lift false false true 401 412.5"],
  ],
  [
    "GfxDrag tells a land and a lift inside one step as one tap",
    ["drag tap true false 1", "drag tap, after false false 1"],
  ],
  [
    "GfxDrag tells a tap and the finger that lands after it, inside one step, as a tap and a new drag",
    [
      "tap then land true true 2",
      "tap then land, its lift true false 2",
      "tap then land, after false false 2",
    ],
  ],
  [
    "GfxDrag tells two taps in turn inside one step as a tap",
    ["two taps true false 1", "two taps, after false false 1"],
  ],
  [
    "GfxDrag tells no tap for two fingers down at once inside one step, and follows the next finger",
    ["two at once false false 1", "two at once, the next false true 3", "two at once, its lift true false 3"],
  ],
  [
    "GfxDrag tells a held finger that lifts and lands inside one step as a tap and a new drag",
    ["held false true 1", "held, lifts and lands true true 1"],
  ],
  [
    "GfxDrag ends a held drag with no tap when another finger taps beside it",
    ["held, a tap beside it false false 1"],
  ],
]

/** What touch-time-app.ts's steps read: at, down, pressed, released, downAt, changedAt. */
const ROWS = [
  "10 0 0 0 0 0",
  "20 0 1 1 21.5 24.25",
  "30 0 0 0 21.5 24.25",
  "40 0 0 0 21.5 24.25",
  "970 1 1 0 1040.125 1040.125",
  ...[980, 990, 1000, 1010, 1020, 1030, 1040].map((at) => `${at} 1 0 0 1040.125 1040.125`),
  "1050 1 0 0 1040.125 1050.5",
  "1060 0 0 1 1040.125 1059",
]

/** `edits`: the line of touch-time.ts each loses when its `was` is `to`, PICKED being whether it is the one asked for. */
const NATIVE_MUTANTS = [
  {
    target: "input.ts",
    edits: [
      {
        guard: "the event's own time",
        line: "tap false true true 101.5 104.25",
        was: "const at = toF64(time > 0 ? time : gfxEventTime(input.at))",
        to: "const at = toF64(time > 0 && !PICKED ? time : gfxEventTime(input.at))",
      },
      {
        guard: "the test for no time",
        line: "no time true true false 200.5 200.5",
        was: " / toF64(GFX_TIME_FIXED)\n  let free",
        to: " / toF64(GFX_TIME_FIXED) * (PICKED && time === 0 ? 0.0 : 1.0)\n  let free",
      },
      {
        guard: "a lifted finger's hold on its slot",
        line: "double tap, first false true true 161 162",
        was: "if (!t.down && !t.released && free < 0) {",
        to: "if (!t.down && (PICKED || !t.released) && free < 0) {",
      },
      {
        guard: "the released edge",
        line: "lifted false false true 111 141.125",
        was: "        t.released = true",
        to: "        t.released = !PICKED",
      },
      {
        guard: "the pressed edge",
        line: "landed true true false 111 111",
        was: "    t.pressed = true",
        to: "    t.pressed = !PICKED",
      },
      {
        guard: "the time a finger landed",
        line: "landed true true false 111 111",
        was: "    t.downAt = at",
        to: "    t.downAt = PICKED ? 0.0 : at",
      },
      {
        guard: "a kept release's own time",
        line: "kept lift false false true 401 412.5",
        was: "    GFX_EVENT_AT[0] = GFX_UNRELEASED[base + 7]",
        to: "    GFX_EVENT_AT[0] = PICKED ? 0 : GFX_UNRELEASED[base + 7]",
      },
    ],
  },
  {
    target: "clock.ts",
    edits: [
      {
        guard: "each step's own moment",
        line: "slow frame 10 20 30",
        was: "const after: f64 = toF64(steps) - 1.0 - toF64(step)",
        to: "const after: f64 = PICKED ? 0.0 : toF64(steps) - 1.0 - toF64(step)",
      },
    ],
  },
  {
    target: "touch.ts",
    edits: [
      {
        guard: "GfxDrag's read of the pressed edge",
        line: "drag tap true false 1",
        was: "if (c.down || c.pressed) {",
        to: "if (c.down || (c.pressed && !PICKED)) {",
      },
      {
        guard: "GfxDrag's test that two fingers were down at once",
        line: "tap then land true true 2",
        was: "(o.down || c.downAt < o.changedAt) && (c.down || o.downAt < c.changedAt)",
        to: "(PICKED || ((o.down || c.downAt < o.changedAt) && (c.down || o.downAt < c.changedAt)))",
      },
      {
        guard: "GfxDrag's test for a second finger",
        line: "two at once false false 1",
        was: "together = together || downTogether(input, c)",
        to: "together = together || (!PICKED && downTogether(input, c))",
      },
      {
        guard: "GfxDrag's end of the wait once no finger is down",
        line: "two at once, the next false true 3",
        was: "this.waitLift = wait && first !== null && first.down",
        to: "this.waitLift = wait && first !== null && (PICKED || first.down)",
      },
      {
        guard: "GfxDrag's choice of the finger that is down",
        line: "tap then land true true 2",
        was: "first === null || (c.down && !first.down)",
        to: "first === null || (c.down && !first.down && !PICKED)",
      },
      {
        guard: "GfxDrag's read of a held finger that landed again",
        line: "held, lifts and lands true true 1",
        was: "held !== null && held.pressed ? null : held",
        to: "held !== null && held.pressed && !PICKED ? null : held",
      },
    ],
  },
]

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** What touch-time-page.mjs answers: the rule, its field, and the value. */
const PAGE_ANSWERS = [
  ["a page's steps read a finger's times and edges as the native loop's do", "rows", ROWS],
  ["a page's record carries its event's time on the app's clock", "good", [28002, 28804]],
  ["a page's event with no time, or a NaN, is timed when it arrives", "missing", [32000, 32000]],
  ["a page's event whose time is not a number is timed when it arrives", "text", [32000, 32000]],
  ["a page's event timed ahead of now, or never, is timed when it arrives", "ahead", [32000, 32000]],
  ["a page's event from before the app opened has the first time there is", "early", [1, 1]],
  [
    "a page's event past what a record's time can say has the last time there is",
    "late",
    [2147483647, 2147483647],
  ],
  ["a page's draw stands for its frame's own moment, not its last step's", "drawn", 1066],
  ["a page's lift kept over a full ring keeps its event's time", "kept", [24000, 28000]],
]

/** page-gfx.mjs with one guard dropped, and the fields of PAGE_ANSWERS that then differ. */
const PAGE_MUTANTS = [
  [
    "each step's own moment",
    ["rows"],
    "storage().GFX_APP[APP_STEP_AT] = sched.clock.stepAt(i, steps) - opened;",
    "storage().GFX_APP[APP_STEP_AT] = nowMs - opened;",
  ],
  [
    "the test that a time is a number",
    ["missing", "text"],
    "Number.isFinite(at) && at <= present",
    "!(at > present)",
  ],
  [
    "the test that a time is not ahead of now",
    ["ahead"],
    "Number.isFinite(at) && at <= present",
    "Number.isFinite(at)",
  ],
  ["the smallest time", ["early"], "Math.max(Math.round(ms * TIME_FIXED), 1)", "Math.round(ms * TIME_FIXED)"],
  [
    "the largest time",
    ["late"],
    "Math.round(ms * TIME_FIXED), 1), TIME_MAX)",
    "Math.round(ms * TIME_FIXED), 1), 2 * TIME_MAX)",
  ],
  [
    "the frame's moment for its draw",
    ["drawn"],
    "        storage().GFX_APP[APP_STEP_AT] = nowMs - opened;\n",
    "",
  ],
  [
    "a kept record's own time",
    ["kept"],
    "    for (const [key, words] of pending) {\n      if (!write(words)) {",
    "    for (const [key, words] of pending) {\n      if (!write([...words.slice(0, 7), stamp()])) {",
  ],
]

/** touch-time.ts as it is, one check a rule. */
const ruleChecks = ({ check, shown, nish, root, buildDir }) => {
  const exe = path.join(buildDir, "gfx-touch-time")
  const linked = spawnSync(nish, [path.join("tests", "gfx", "touch-time.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
  })
  const ran = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) : linked
  const lines = ran.stdout.split("\n")
  for (const [rule, want] of RULES) {
    const at = lines.indexOf(want[0])
    check(
      `gfx touch time: ${rule}`,
      ran.status === 0 && at >= 0 && same(lines.slice(at, at + want.length), want),
      shown(ran)
    )
  }
}

// The `.ts` text with nish/gfx's input imports made local to a mutant's copy.
const localImports = (text) => text.replaceAll(/"nish\/gfx\/(input|touch|actions|clock)"/g, '"./$1"')

const nativeMutants = (helpers) => {
  const { check, root, buildDir } = helpers
  const from = path.join(buildDir, "gfx-touch-time-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const local = (file, to) =>
    fs.writeFileSync(path.join(from, to), localImports(fs.readFileSync(path.join(root, file), "utf8")))
  local("tests/gfx/touch-time.ts", "main.ts")
  for (const f of ["input", "touch", "actions", "clock"]) {
    local(`std/gfx/${f}.ts`, `${f}.ts`)
  }
  const kit = demoKit(helpers, "touch-time.js")
  const all = RULES.flatMap(([, lines]) => lines)
  for (const { target, edits } of NATIVE_MUTANTS) {
    const { exe, why } = kit.mutant(path.basename(target, ".ts"), {
      from,
      program: "main.ts",
      target,
      edits: edits.map((e, i) => [
        e.was,
        e.to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === "${i}")`),
      ]),
    })
    const pick = (which) =>
      exe === null
        ? []
        : spawnSync(exe, [], {
            encoding: "utf8",
            timeout: 120000,
            env: { ...process.env, NISH_GFX_MUTANT: which },
          }).stdout.split("\n")
    const none = pick("none")
    check(
      `gfx touch time: the ${target} mutant with no edit picked prints every line`,
      all.every((line) => none.includes(line)),
      exe === null ? why : none.join(" | ")
    )
    edits.forEach((e, i) => {
      const lines = pick(String(i))
      check(
        `gfx touch time: a mutant that drops ${e.guard} loses "${e.line}"`,
        lines.length > 1 && !lines.includes(e.line),
        exe === null ? why : lines.join(" | ")
      )
    })
  }
  kit.done()
}

/** Links and runs `file` with the GPU library at `prefix`. */
const linked = ({ nish, root }, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

const PAGE = "docs/guide/using-nish/gfx-games.md"

/** The loop itself, on the native half, and the guide's program. */
const loopChecks = (helpers) => {
  const { check, skip, shown, root, buildDir } = helpers
  const page = fs.readFileSync(path.join(root, PAGE), "utf8")
  const programs = [...page.matchAll(/<!-- nish:ok -->\n```ts\n([\s\S]*?)```/g)]
    .map(([, text]) => text)
    .filter((text) => text.includes(".downAt"))
  check(
    `gfx touch time: ${PAGE} shows one program that times a touch`,
    programs.length === 1,
    `${programs.length}`
  )
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx touch time: no GPU library for this platform, so the native loop and the guide's swing are not linked"
    )
    return
  }
  const exe = path.join(buildDir, "gfx-touch-time-app")
  const built = linked(helpers, prefix, path.join("tests", "gfx", "touch-time-app.ts"), exe)
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 120000 }) : built
  check(
    "gfx touch time: the native loop gives each step its moment, and a tap inside a frame to one step",
    ran.status === 0 && same(ran.stdout.trim().split("\n"), ["outside a step 46", ...ROWS]),
    shown(ran)
  )
  const swing = path.join(buildDir, "gfx-touch-time-swing")
  fs.writeFileSync(`${swing}.ts`, programs[0] ?? "")
  const guide = linked(helpers, prefix, `${swing}.ts`, swing)
  check(`gfx touch time: the swing ${PAGE} times links`, guide.status === 0, shown(guide))
}

/** The same game in a page, and over each mutant of page-gfx.mjs. */
const pageChecks = (helpers) => {
  const { check, buildDir } = helpers
  const module = pageBuild(helpers, "touch-time-app.ts", "gfx-touch-time-page")
  if (module === null) {
    return
  }
  const script = path.join(import.meta.dirname, "..", "touch-time-page.mjs")
  const pages = path.join(buildDir, "gfx-touch-time-pages")
  fs.rmSync(pages, { recursive: true, force: true })
  const run = (name, edits) => {
    const { file, why } = writePages(pages, name, edits)
    return file === null ? { got: null, why } : runScript(script, [file, module])
  }
  const { got, why } = run("page", [])
  for (const [rule, field, want] of PAGE_ANSWERS) {
    check(
      `gfx touch time: ${rule}`,
      same(got?.[field], want),
      got === null ? why : JSON.stringify(got[field])
    )
  }
  for (const [i, [guard, fails, was, to]] of PAGE_MUTANTS.entries()) {
    const mutant = run(`mutant${i}`, [[was, to]])
    const lost = PAGE_ANSWERS.filter(([, field, want]) => !same(mutant.got?.[field], want)).map(
      ([, field]) => field
    )
    check(
      `gfx touch time: a page mutant that drops ${guard} fails its answers and no other`,
      mutant.got !== null && same(lost, fails),
      mutant.got === null ? mutant.why : JSON.stringify(mutant.got)
    )
  }
}

/** The numbers std/gfx, runtime/page-gfx.mjs and runtime/gfx/nish-gfx.h each spell. */
const numberChecks = ({ check, root }) => {
  const read = (file) => fs.readFileSync(path.join(root, file), "utf8")
  const input = read("std/gfx/input.ts")
  const page = read("runtime/page-gfx.mjs")
  const number = (text, before) => Number(text.match(new RegExp(`^${before}\\s*(\\d+)`, "m"))?.[1])
  const pairs = [
    [
      "a record's words",
      number(input, "export const GFX_EVENT_WORDS: i32 ="),
      number(page, "const EVENT_WORDS ="),
    ],
    [
      "a time's parts of a millisecond",
      number(input, "export const GFX_TIME_FIXED: i32 ="),
      number(page, "const TIME_FIXED ="),
    ],
    [
      "a window event's words",
      number(input, "export const GFX_WINDOW_EVENT_WORDS: i32 ="),
      number(read("runtime/gfx/nish-gfx.h"), "#define NISHGFX_EVENT_WORDS"),
    ],
    [
      "the step's moment's slot",
      number(read("std/gfx/clock.ts"), "export const GFX_APP_STEP_AT: i32 ="),
      number(page, "const APP_STEP_AT ="),
    ],
  ]
  for (const [what, a, b] of pairs) {
    check(
      `gfx touch time: ${what} are one number in std/gfx and in the runtime`,
      a > 0 && a === b,
      `${a} and ${b}`
    )
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const { has, skip } = helpers
  numberChecks(helpers)
  if (!has("clang")) {
    skip("gfx touch time: clang not on PATH, so tests/gfx/touch-time.ts is not linked")
    return
  }
  ruleChecks(helpers)
  nativeMutants(helpers)
  loopChecks(helpers)
  if (!(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx touch time: wasm-ld not on PATH, so the page's half is not built")
    return
  }
  pageChecks(helpers)
}
