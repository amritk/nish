// WP111 S4's checks: a nish/gfx shader's depth state, a pass's depth clear and
// the draws with no colour. tests/gfx/depth.ts draws a 16 by 9 grid of cells,
// each of them two draws whose order only a depth state decides, natively
// offscreen through tests/gfx/depth-native.ts (under Mesa's lavapipe in CI's
// `gfx` job) and in headless Chromium through nish/page/gfx: both legs are
// held to one golden, tests/gfx/grids/depth.txt. tests/gfx/depth-refuse.ts
// prints what each refusal answers, with no device, and NATIVE_MUTANTS is that
// program over an edited copy of a module with one refusal gone. The page
// checks a frame again before it draws it: REPLAY_MUTANTS is that check with
// one guard gone, and DRAWN_MUTANTS is the page drawing the grid with one part
// of a depth state dropped.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { passesDrawable } from "../../../runtime/page-gfx.mjs"
import { runScript, writePage } from "./audio.js"
import {
  chromiumRead,
  draw,
  GRID,
  nativeRun,
  pageBuild,
  pass,
  storageOf,
  TOLERANCE,
  WIDTH,
} from "./passes.js"
import { demoKit } from "../demo-kit.js"
import { gridOf, matchGrid } from "../grid.js"

// Each refusal's line of tests/gfx/depth-refuse.ts: a call the rule allows,
// then the calls it refuses. A call inside a frame is two digits, its answer
// and whether the frame was still ready.
const REFUSALS = [
  ["a target with a side under 1 or over the largest answers -1", "target size 1 0 0 0 0 0 0"],
  ["a target with a divisor under 1 or over the largest answers -1", "target divisor 1 0 0"],
  ["a target with a depth format that is not one of the two answers -1", "target depth 1 1 0 0"],
  ["a target with no colour and no depth answers -1", "target colour 1 0 0"],
  [
    "gfxTarget, gfxTargetScaled and their depth forms answer -1 for no colour",
    "colourless by arguments 0 0 0 0",
  ],
  ["a shader with a depth format that is not one of the two answers -1", "depth format 1 1 0 0"],
  ["a shader with a compare that is not one of the six answers -1", "compare 1 0 0 0"],
  ["a shader with a slope that is over the bound or no number answers -1", "slope 1 1 0 0 0"],
  [
    "a shader with a compare, a write or a bias and no depth format answers -1",
    "state with no depth 1 0 0 0 0",
  ],
  ["a shader with a depth mode out of range, or beside a depth format, answers -1", "mode 1 0 0 0"],
  [
    "a shader with no colour and a fragment entry, or with no fragment entry and no depth, answers -1",
    "depth only 1 1 0 0",
  ],
  ["gfxShaderDepth answers -1 for no colour", "colourless shader by arguments 0"],
  ["gfxPassDepth refuses a value under 0, over 1 or not a number", "clear depth 11 11 00 00 00"],
  ["gfxPassDepth refuses a pass that keeps its target", "clear of a kept target 11 00"],
  ["gfxPassDepth refuses a target with no depth", "clear of no depth 11 00 00"],
  ["gfxPassDepth refuses a frame with no pass, and a pass that has drawn", "clear out of turn 11 00 00 00"],
  ["a draw refuses a shader whose depth format is not its target's", "draw format 11 11 00 00 00 00"],
  ["a draw refuses a depth format in a target with no depth", "draw with no depth 11 11 00"],
  [
    "a draw refuses a colour shader in a target with no colour, and the reverse",
    "draw depth only 11 11 00 00",
  ],
  ["a mesh draw refuses a shader whose depth format is not its target's", "mesh format 11 00 00"],
  ["a target with no colour cannot be bound", "bind 11 00"],
  ["a target with no colour cannot be presented", "present 11 00"],
]

// One refusal gone from a copy of `file`: `was` is in it once, and `to` reads
// PICKED as whether NISH_GFX_MUTANT names this one. The run then prints
// another `line`.
const NATIVE_MUTANTS = [
  {
    guard: "a target's depth format",
    file: "pass.ts",
    was: "const depth: i32 = desc.depthFormat\n  if (depth !== 0 && !depthKnown(depth)) {",
    to: "const depth: i32 = desc.depthFormat\n  if (!PICKED && depth !== 0 && !depthKnown(depth)) {",
    line: "target depth 1 1 0 0",
  },
  {
    guard: "a target's divisor",
    file: "pass.ts",
    was: "return desc.divisor < 1 || desc.divisor > side",
    to: "return !PICKED && (desc.divisor < 1 || desc.divisor > side)",
    line: "target divisor 1 0 0",
  },
  {
    guard: "a target's sides",
    file: "pass.ts",
    was: "if (desc.width < 1 || desc.height < 1 || desc.width > side || desc.height > side) {",
    to: "if (!PICKED && (desc.width < 1 || desc.height < 1 || desc.width > side || desc.height > side)) {",
    line: "target size 1 0 0 0 0 0 0",
  },
  {
    guard: "a target with neither colour nor depth",
    file: "pass.ts",
    was: "format === GFX_FORMAT_NONE && depth !== 0 ? format",
    to: "format === GFX_FORMAT_NONE && (PICKED || depth !== 0) ? format",
    line: "target colour 1 0 0",
  },
  {
    guard: "gfxTargetDepth's colour",
    file: "pass.ts",
    was: "return format === GFX_FORMAT_NONE ? toI32(-1) : declareTarget(width",
    to: "return !PICKED && format === GFX_FORMAT_NONE ? toI32(-1) : declareTarget(width",
    line: "colourless by arguments 0 0 0 0",
  },
  {
    guard: "gfxTargetScaledDepth's colour",
    file: "pass.ts",
    was: "return format === GFX_FORMAT_NONE ? toI32(-1) : declareTarget(1, 1, divisor",
    to: "return !PICKED && format === GFX_FORMAT_NONE ? toI32(-1) : declareTarget(1, 1, divisor",
    line: "colourless by arguments 0 0 0 0",
  },
  {
    guard: "gfxShaderDepth's colour",
    file: "pass.ts",
    was: "if (colorFormat === GFX_FORMAT_NONE) {",
    to: "if (!PICKED && colorFormat === GFX_FORMAT_NONE) {",
    line: "colourless shader by arguments 0",
  },
  {
    guard: "a shader's depth format",
    file: "pass.ts",
    was: "if (depth !== 0 && !depthKnown(depth)) {\n    return -1\n  }\n  if (format < 0",
    to: "if (!PICKED && depth !== 0 && !depthKnown(depth)) {\n    return -1\n  }\n  if (format < 0",
    line: "depth format 1 1 0 0",
  },
  {
    guard: "a clear under 0 or no number",
    file: "pass.ts",
    was: "if (!(depth >= 0.0) ||",
    to: "if ((!PICKED && !(depth >= 0.0)) ||",
    line: "clear depth 11 11 00 00 00",
  },
  {
    guard: "a clear over 1",
    file: "pass.ts",
    was: "|| depth > 1.0 ||",
    to: "|| (!PICKED && depth > 1.0) ||",
    line: "clear depth 11 11 00 00 00",
  },
  {
    guard: "a clear after a draw",
    file: "pass.ts",
    was: "if (GFX_PASS_COMMANDS[at] !== toF64(GFX_OP_PASS) ||",
    to: "if ((!PICKED && GFX_PASS_COMMANDS[at] !== toF64(GFX_OP_PASS)) ||",
    line: "clear out of turn 11 00 00 00",
  },
  {
    guard: "a clear of a kept target",
    file: "pass.ts",
    was: "|| GFX_PASS_COMMANDS[at + 2] !== toF64(GFX_LOAD_CLEAR)) {",
    to: "|| (!PICKED && GFX_PASS_COMMANDS[at + 2] !== toF64(GFX_LOAD_CLEAR))) {",
    line: "clear of a kept target 11 00",
  },
  {
    guard: "a clear of no depth",
    file: "pass.ts",
    was: "if (targetDepthFormat(toI32(GFX_PASS_STATE[GFX_PASS_TARGET_AT])) === 0) {",
    to: "if (!PICKED && targetDepthFormat(toI32(GFX_PASS_STATE[GFX_PASS_TARGET_AT])) === 0) {",
    line: "clear of no depth 11 00 00",
  },
  {
    guard: "a bound target's colour",
    file: "pass.ts",
    was: "(target !== -1 && !targetColored(target))",
    to: "(!PICKED && target !== -1 && !targetColored(target))",
    line: "bind 11 00",
  },
  {
    guard: "a draw's depth format",
    file: "pass.ts",
    was: "if (depth !== 0 && depth !== targetDepthFormat(target)) {",
    to: "if (!PICKED && depth !== 0 && depth !== targetDepthFormat(target)) {",
    line: "draw format 11 11 00 00 00 00",
  },
  {
    guard: "the presented target's colour",
    file: "pass.ts",
    was: "if (!targetColored(target)) {",
    to: "if (!PICKED && !targetColored(target)) {",
    line: "present 11 00",
  },
  {
    guard: "a colourless shader's fragment entry",
    file: "mesh.ts",
    was: "(desc.format === GFX_FORMAT_NONE && !none) ||",
    to: "(!PICKED && desc.format === GFX_FORMAT_NONE && !none) ||",
    line: "depth only 1 1 0 0",
  },
  {
    guard: "a mode under the first",
    file: "mesh.ts",
    was: "desc.depth < GFX_DEPTH_OFF ||",
    to: "(!PICKED && desc.depth < GFX_DEPTH_OFF) ||",
    line: "mode 1 0 0 0",
  },
  {
    guard: "a mode over the last",
    file: "mesh.ts",
    was: "desc.depth > GFX_DEPTH_TEST_WRITE",
    to: "(!PICKED && desc.depth > GFX_DEPTH_TEST_WRITE)",
    line: "mode 1 0 0 0",
  },
  {
    guard: "a mode beside a depth format",
    file: "mesh.ts",
    was: "desc.depth === GFX_DEPTH_OFF &&\n    compare",
    to: "(PICKED || desc.depth === GFX_DEPTH_OFF) &&\n    compare",
    line: "mode 1 0 0 0",
  },
  {
    guard: "a compare with no depth format",
    file: "mesh.ts",
    was: "desc.depthCompare === GFX_COMPARE_LESS &&",
    to: "(PICKED || desc.depthCompare === GFX_COMPARE_LESS) &&",
    line: "state with no depth 1 0 0 0 0",
  },
  {
    guard: "a write with no depth format",
    file: "mesh.ts",
    was: "!desc.depthWrite &&",
    to: "(PICKED || !desc.depthWrite) &&",
    line: "state with no depth 1 0 0 0 0",
  },
  {
    guard: "a bias with no depth format",
    file: "mesh.ts",
    was: "desc.depthBias === 0 &&",
    to: "(PICKED || desc.depthBias === 0) &&",
    line: "state with no depth 1 0 0 0 0",
  },
  {
    guard: "a slope with no depth format",
    file: "mesh.ts",
    was: "desc.depthBiasSlope === 0.0 &&",
    to: "(PICKED || desc.depthBiasSlope === 0.0) &&",
    line: "state with no depth 1 0 0 0 0",
  },
  {
    guard: "a depth-only shader with no depth",
    file: "mesh.ts",
    was: "!(none && desc.depth === GFX_DEPTH_OFF)",
    to: "(PICKED || !(none && desc.depth === GFX_DEPTH_OFF))",
    line: "depth only 1 1 0 0",
  },
  {
    guard: "a compare under the first",
    file: "mesh.ts",
    was: "compare >= GFX_COMPARE_LESS &&",
    to: "(PICKED || compare >= GFX_COMPARE_LESS) &&",
    line: "compare 1 0 0 0",
  },
  {
    guard: "a compare over the last",
    file: "mesh.ts",
    was: "compare <= GFX_COMPARE_ALWAYS &&",
    to: "(PICKED || compare <= GFX_COMPARE_ALWAYS) &&",
    line: "compare 1 0 0 0",
  },
  {
    guard: "the not-equal compare",
    file: "mesh.ts",
    was: "compare !== 6 &&",
    to: "(PICKED || compare !== 6) &&",
    line: "compare 1 0 0 0",
  },
  {
    guard: "a slope under the bound",
    file: "mesh.ts",
    was: "desc.depthBiasSlope >= -MAX_SLOPE &&",
    to: "(PICKED || desc.depthBiasSlope >= -MAX_SLOPE) &&",
    line: "slope 1 1 0 0 0",
  },
  {
    guard: "a slope over the bound",
    file: "mesh.ts",
    was: "desc.depthBiasSlope <= MAX_SLOPE",
    to: "(PICKED || desc.depthBiasSlope <= MAX_SLOPE)",
    line: "slope 1 1 0 0 0",
  },
]

/**
 * The page's own check of a frame with depth-only draws and the two depth
 * formats, over storage no program could leave behind. Its text runs in a
 * process of its own too, over each of REPLAY_MUTANTS, so it names nothing
 * outside its arguments.
 */
const replayRun = (drawable, records, check) => {
  const NONE = 0x100
  const DEPTH24 = 0x2e
  const DEPTH32F = 0x30
  // Target 1 holds `target`'s colour and depth formats, shader 0 `shader`'s.
  const answer = (commands, target, shader, present = 8) => {
    const s = records.storageOf(commands, { present })
    s.GFX_PASS_TARGETS[1 * 5 + 3] = target[0]
    s.GFX_PASS_TARGETS[1 * 5 + 4] = target[1]
    s.GFX_PASS_SHADERS[2] = shader[0]
    s.GFX_PASS_SHADERS[5] = shader[1]
    try {
      return drawable(s, 2, null)
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  const into = (target, shader) => answer([records.pass(1), records.draw(0, 0)], target, shader)
  const drawn = (name, got) => check(`gfx depth: the page draws a frame with ${name}`, got === true)
  const refused = (name, got) =>
    check(`gfx depth: the page does not draw a frame with ${name}`, got === false)
  drawn("a 32-bit depth shader in a 32-bit depth target", into([0, DEPTH32F], [0, DEPTH32F]))
  drawn("a depth-only shader in a target with no colour", into([NONE, DEPTH32F], [NONE, DEPTH32F]))
  drawn(
    "a bind of a target with colour",
    answer([records.pass(8), records.draw(0, 0, 1)], [0, DEPTH32F], [0, 0])
  )
  drawn("a presented target with colour", answer([records.pass(1)], [0, DEPTH32F], [0, 0], 1))
  refused("a 32-bit depth shader in a 24-bit depth target", into([0, DEPTH24], [0, DEPTH32F]))
  refused("a 24-bit depth shader in a 32-bit depth target", into([0, DEPTH32F], [0, DEPTH24]))
  refused("a colour shader in a target with no colour", into([NONE, DEPTH32F], [0, DEPTH32F]))
  refused("a colourless shader in a target with colour", into([0, DEPTH32F], [NONE, DEPTH32F]))
  refused(
    "a bind of a target with no colour",
    answer([records.pass(8), records.draw(0, 0, 1)], [NONE, DEPTH32F], [0, 0])
  )
  refused("a presented target with no colour", answer([records.pass(1)], [NONE, DEPTH32F], [0, 0], 1))
}

const REPLAY_CHECKS = 10

// `[was, to, fails]`: the page with `to` for `was`, and the check that then
// answers false.
const REPLAY_MUTANTS = [
  [
    "shaders[shader * PASS_SHADER_INTS + 5] === passTargetDepth(s, target)",
    "passTargetDepth(s, target) !== 0",
    "a 32-bit depth shader in a 24-bit depth target",
  ],
  [
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_NONE) === passColorless(s, target) &&",
    "",
    "a colour shader in a target with no colour",
  ],
  [
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_NONE) === passColorless(s, target)",
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_NONE || !passColorless(s, target))",
    "a colourless shader in a target with colour",
  ],
  [" && !passColorless(s, t);", ";", "a bind of a target with no colour"],
  ["!passColorless(s, st[PASS_PRESENT])", "true", "a presented target with no colour"],
]

// The page drawing tests/gfx/depth.ts with one part of a depth state dropped,
// and the cells, `[column, row]`, it then draws in another colour.
const DRAWN_MUTANTS = [
  {
    guard: "a shader's compare",
    was: '(PASS_COMPARES[compare] ?? "")',
    to: '"less"',
    cells: [
      [0, 0],
      [3, 0],
    ],
  },
  {
    guard: "a shader's write off",
    was: "depthWriteEnabled: own !== 0 && write === 1,",
    to: "depthWriteEnabled: own !== 0,",
    cells: [[8, 0]],
  },
  {
    guard: "a shader's bias",
    was: "depthBias: own === 0 ? 0 : bias,",
    to: "depthBias: 0,",
    cells: [
      [9, 0],
      [11, 1],
    ],
  },
  {
    guard: "a shader's slope",
    was: "own === 0 ? 0 : new Float32Array(Int32Array.of(slope).buffer)[0]",
    to: "0",
    cells: [[11, 0]],
  },
  {
    guard: "a pass's depth clear",
    was: "depthClearValue: far >= 0 && far <= 1 ? far : 1,",
    to: "depthClearValue: 1,",
    cells: [[0, 0]],
  },
  {
    guard: "a depth-only draw's colour mask",
    was: "targets: [{ ...color, writeMask: 0 }]",
    to: "targets: [{ ...color }]",
    cells: [[2, 2]],
  },
]

const replayChecks = ({ check, buildDir }) => {
  replayRun(passesDrawable, { draw, pass, storageOf }, check)
  const dir = path.join(buildDir, "gfx-depth-replay")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "replay-run.mjs")
  fs.writeFileSync(
    script,
    `const { passesDrawable } = await import(process.argv[2])
import * as records from ${JSON.stringify(new URL("./passes.js", import.meta.url).href)}
const replayRun = ${replayRun.toString()}
const got = {}
replayRun(passesDrawable, records, (name, ok) => {
  got[name] = ok
})
console.log(JSON.stringify(got))
`
  )
  const run = (name, edits) => {
    const page = writePage(dir, name, edits, "page-gfx.mjs")
    return page.file === null
      ? { got: null, why: page.why }
      : runScript(script, [pathToFileURL(page.file).href])
  }
  const base = run("page-none", [])
  const names = Object.keys(base.got ?? {})
  check(
    "gfx depth: the page's frame check over an unedited copy, in a process of its own, answers every check true",
    names.length === REPLAY_CHECKS && names.every((n) => base.got[n] === true),
    base.got === null ? base.why : JSON.stringify(base.got)
  )
  REPLAY_MUTANTS.forEach(([was, to, fails], i) => {
    const { got, why } = run(`page-${i}`, [[was, to]])
    const named = names.find((n) => n.endsWith(fails))
    check(
      `gfx depth: a page mutant ${i} of the frame check fails "${fails}"`,
      got !== null && named !== undefined && got[named] === false,
      got === null ? why : JSON.stringify(got)
    )
  })
}

const refusalChecks = (helpers) => {
  const { has, check, skip, shown, root, buildDir } = helpers
  if (!has("clang")) {
    skip("gfx depth: clang is not on PATH, so tests/gfx/depth-refuse.ts is not run")
    return
  }
  const kit = demoKit(helpers, "depth.js")
  const { exe, result } = kit.link("tests/gfx/depth-refuse.ts")
  const ran = exe === null ? result : kit.run(exe)
  const lines = ran.stdout.trimEnd().split("\n")
  for (const [what, line] of REFUSALS) {
    check(`gfx depth: ${what}`, ran.status === 0 && lines.includes(line), shown(ran))
  }
  check(
    "gfx depth: tests/gfx/depth-refuse.ts prints a line for each refusal and no other",
    ran.status === 0 && lines.length === REFUSALS.length,
    shown(ran)
  )
  const from = path.join(buildDir, "gfx-depth-mutants")
  fs.rmSync(from, { recursive: true, force: true })
  fs.mkdirSync(from, { recursive: true })
  const local = (file, name) =>
    fs.writeFileSync(
      path.join(from, name),
      fs
        .readFileSync(path.join(root, file), "utf8")
        .replaceAll('"nish/gfx/mesh"', '"./mesh"')
        .replaceAll('"nish/gfx/pass"', '"./pass"')
    )
  local("tests/gfx/depth-refuse.ts", "main.ts")
  local("std/gfx/mesh.ts", "mesh.ts")
  local("std/gfx/pass.ts", "pass.ts")
  for (const target of ["mesh.ts", "pass.ts"]) {
    const mutants = NATIVE_MUTANTS.filter((m) => m.file === target)
    const edits = mutants.map(({ guard, was, to }) => [
      was,
      to.replaceAll("PICKED", `((getenv("NISH_GFX_MUTANT") ?? "") === ${JSON.stringify(guard)})`),
    ])
    const built = kit.mutant(path.basename(target, ".ts"), { from, program: "main.ts", target, edits })
    const run = (guard) =>
      built.exe === null
        ? { status: null, stdout: "", stderr: built.why }
        : spawnSync(built.exe, [], {
            encoding: "utf8",
            timeout: 60000,
            env: { ...process.env, NISH_GFX_MUTANT: guard },
          })
    const base = run("none")
    check(
      `gfx depth: with no mutant picked, the mutants' ${target} answers every line`,
      base.status === 0 && base.stdout === ran.stdout,
      shown(base)
    )
    for (const { guard, line } of mutants) {
      const got = run(guard)
      const printed = got.stdout.trimEnd().split("\n")
      // A kill is this line's answer changing in a run that reaches the end.
      check(
        `gfx depth: a mutant of ${target} that drops ${guard} changes the line "${line}"`,
        got.status === 0 && printed.length === lines.length && !printed.includes(line),
        shown(got)
      )
    }
  }
  kit.done()
}

// The line that counts a run's frames: none was left undrawn, and `leftover`
// is the arena bytes a frame after the first left behind.
const RAN = /^frames (\d+) unready 0 leftover 0$/

/**
 * Whether rows 3 to 5, a scene drawn with a depth pre-pass and then the equal
 * compare, read as rows 6 to 8, the same scene drawn once.
 */
const sameScene = (grid) => {
  const rows = grid.trimEnd().split("\n")
  return rows.length === GRID.rows && rows.slice(3, 6).join("\n") === rows.slice(6).join("\n")
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "depth-native.ts", "gfx-depth")
  if (ran === null) {
    return
  }
  const [frames, ...rows] = ran.stdout.trimEnd().split("\n")
  const grid = rows.join("\n")
  const differs = matchGrid("depth", grid, TOLERANCE)
  check(
    "gfx depth: natively, each compare, write, bias, depth clear and depth-only draw reads back as tests/gfx/grids/depth.txt",
    differs === null,
    `${differs}\n${grid}`
  )
  check(
    "gfx depth: natively, a depth pre-pass and an equal pass draw the grid one pass draws",
    sameScene(grid),
    grid
  )
  check(
    "gfx depth: natively, 3 frames draw, and the frames after the first leave the arena as they found it",
    frames === "frames 3 unready 0 leftover 0",
    ran.stdout
  )
  const long = spawnSync(path.join(buildDir, "gfx-depth", "gfx-depth"), ["--long"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx depth: natively, 600 frames of depth passes leave the arena as they found it after the first",
    long.status === 0 && long.stdout.split("\n")[0] === "frames 600 unready 0 leftover 0",
    shown(long)
  )
}

/** Each of DRAWN_MUTANTS drawn by the page built in `dir`, whose cells read `grid`. */
const drawnMutants = (helpers, dir, grid) => {
  const { check, root, buildDir } = helpers
  const cell = (text, [column, row]) => text.split("\n")[row]?.split(" ")[column]
  const pages = path.join(buildDir, "gfx-depth-drawn")
  fs.rmSync(pages, { recursive: true, force: true })
  fs.mkdirSync(pages, { recursive: true })
  const source = fs.readFileSync(path.join(root, "runtime", "page-gfx.mjs"), "utf8")
  DRAWN_MUTANTS.forEach(({ guard, was, to, cells }, i) => {
    let detail = `${JSON.stringify(was)} is not in page-gfx.mjs exactly once`
    let killed = false
    if (source.split(was).length === 2) {
      const file = path.join(pages, `page-${i}.mjs`)
      fs.writeFileSync(
        file,
        source.replace(was, () => to)
      )
      const answer = chromiumRead(helpers, dir, file)
      const pixels = answer.pixels ?? []
      const drawn = pixels.length === WIDTH * GRID.rows * GRID.cell * 4
      const got = drawn ? gridOf(pixels, WIDTH, GRID) : ""
      detail = `${got}\n${JSON.stringify({ ...answer, pixels: pixels.length })}`
      // A kill is a grid read back with each named cell another colour, not a
      // page that failed to draw.
      killed = answer.running === true && drawn && cells.every((c) => cell(got, c) !== cell(grid, c))
    }
    check(
      `gfx depth: a page mutant that drops ${guard} changes cell${cells.length === 1 ? "" : "s"} ${cells.map((c) => c.join(",")).join(" and ")} of tests/gfx/depth.ts in the browser`,
      killed,
      detail
    )
  })
}

const browserChecks = (helpers) => {
  const { has, check, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx depth: clang or wasm-ld is not on PATH, so tests/gfx/depth.ts is not built as a page")
    return
  }
  const dir = pageBuild(helpers, "depth.ts", "gfx-depth-page")
  if (dir === null) {
    return
  }
  const answer = chromiumRead(helpers, dir)
  if (answer.skip !== undefined || answer.adapter === false) {
    const why = answer.skip ?? "no GPU adapter answered (Chromium's WebGPU)"
    skip(`gfx depth: ${why}, so tests/gfx/depth.ts is not drawn in a browser`)
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  const frames = RAN.exec((answer.answered ?? "").split("\n")[0])
  check(
    "gfx depth: in the browser, tests/gfx/depth.ts runs with no error, and its frames leave the arena as they found it",
    answer.error === undefined &&
      answer.running === true &&
      (answer.errors ?? []).length === 0 &&
      (answer.failures ?? []).length === 0 &&
      frames !== null &&
      Number(frames[1]) >= 5,
    detail
  )
  if (pixels.length !== WIDTH * GRID.rows * GRID.cell * 4) {
    check("gfx depth: in the browser, tests/gfx/depth.ts reads back", false, detail)
    return
  }
  const grid = gridOf(pixels, WIDTH, GRID)
  const differs = matchGrid("depth", grid, TOLERANCE)
  check(
    "gfx depth: in the browser, each compare, write, bias, depth clear and depth-only draw reads back as tests/gfx/grids/depth.txt",
    differs === null,
    `${differs}\n${grid}`
  )
  check(
    "gfx depth: in the browser, a depth pre-pass and an equal pass draw the grid one pass draws",
    sameScene(grid),
    grid
  )
  drawnMutants(helpers, dir, grid)
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  replayChecks(helpers)
  refusalChecks(helpers)
  nativeChecks(helpers)
  browserChecks(helpers)
}
