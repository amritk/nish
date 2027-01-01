/**
 * The shadow map and the pass straight into the window of `nish/gfx`:
 * tests/gfx/shadow-scene.ts bakes a depth map once, samples it with a
 * comparison sampler, and draws into the window's own texture with one and
 * four samples, with and without an sRGB view, with and without sprites.
 *
 * Its three windows are held to one golden each. The native ones read back
 * what lavapipe drew, and the two that a page can show are held to the same
 * goldens by headless Chromium. The third, four samples resolved through an
 * sRGB view, is native only: SwiftShader resolves such a pass in the
 * texture's own format, so a page shows that window's formats through the
 * recording device of tests/gfx/window-run.mjs instead.
 * A fourth window, with no depth, is only recorded that way, and so is what
 * `App.dynamicResolution` does to a frame drawn into the window.
 *
 * `REFUSALS` are the answers of tests/gfx/shadow-refuse.ts, `NATIVE_MUTANTS`
 * the guards in std/gfx that each one needs, `REPLAY_MUTANTS` the same for
 * the page's own reading of a recorded frame, `WINDOW_MUTANTS` for the passes
 * and buffers a page's window frame makes, `SCALE_MUTANTS` for its scale, and `DRAWN_MUTANTS` for what it
 * draws.
 *
 * docs/security/gfx.md cites each check by its exact name.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { passesDrawable, readSettings } from "../../../runtime/page-gfx.mjs"
import { matchGrid } from "../grid.js"
import { runScript, writePages } from "./audio.js"
import { answersOf, pageMutants, refusalRun } from "./meshes.js"
import {
  browserGrid,
  gridCell,
  draw,
  drawnMutants,
  nativeRun,
  pageBuild,
  pass,
  RAN,
  storageOf,
  TOLERANCE,
} from "./passes.js"

/** What each line of tests/gfx/shadow-refuse.ts says, and what it shows. */
const REFUSALS = [
  ["a target has one sample or four", "target samples 1 1 0 0 0"],
  ["a sampled target has a depth and one sample", "target sampled 1 1 1 0 0"],
  ["a shader has one sample or four", "shader samples 1 1 0 0"],
  ["a shader for the window names no samples of its own", "window shader samples 1 0"],
  ["the samples of a shader that is not there, or of no known count, are not written", "samples written 4 4"],
  ["the window's options are the two sample counts and the known depth formats", "window known 1 1 1 0 0 0"],
  ["the window's size is at least one, and its depth a known format or none", "window size 100 50 48 1 1 0"],
  ["a pass into the window is recorded, unless its first one keeps", "window load 11 11 100x50 00"],
  ["a frame is the window's when it draws there and is ready", "window frame 1 0 0 0"],
  ["a window pass after the scene is used is refused", "window after 11 00 00 00"],
  ["the scene used after a window pass is refused", "window before 11 00 00 00"],
  ["the window is never sampled or presented", "window as a texture 00 00"],
  ["a shader draws where the samples are its own", "samples match 11 11 00 00 00"],
  ["a window shader draws in the window alone, and no other does", "window shader 11 00 00 00"],
  ["a shader's depth in the window is the window's", "window depth 11 00"],
  ["a sampled depth is bound, and nothing else is", "bind depth 11 11 11 00 00 00 00 00 00"],
  ["a pass never samples the depth it draws into", "depth of the pass 11 11 00"],
]

/**
 * A copy of std/gfx/pass.ts or std/gfx/mesh.ts with one guard gone when
 * NISH_GFX_MUTANT names it, and the line of REFUSALS that then changes.
 */
const NATIVE_MUTANTS = [
  {
    guard: "a target's samples",
    file: "pass.ts",
    was: "if (!gfxPassSamplesKnown(desc.samples) ||",
    to: "if ((!PICKED && !gfxPassSamplesKnown(desc.samples)) ||",
    line: "target samples 1 1 0 0 0",
  },
  {
    guard: "a sampled target's depth",
    file: "pass.ts",
    was: "(desc.sampled && (depth === 0 ||",
    to: "(desc.sampled && ((!PICKED && depth === 0) ||",
    line: "target sampled 1 1 1 0 0",
  },
  {
    guard: "a sampled target's one sample",
    file: "pass.ts",
    was: "desc.samples !== 1))) {",
    to: "(!PICKED && desc.samples !== 1)))) {",
    line: "target sampled 1 1 1 0 0",
  },
  {
    guard: "the samples gfxPassShaderSamples writes",
    file: "pass.ts",
    was: "|| !gfxPassSamplesKnown(samples)) {",
    to: "|| (!PICKED && !gfxPassSamplesKnown(samples))) {",
    line: "samples written 4 4",
  },
  {
    guard: "a window pass after the scene",
    file: "pass.ts",
    was: "if (GFX_PASS_STATE[GFX_PASS_SCENE_USED_AT] !== 0.0 ||",
    to: "if ((!PICKED && GFX_PASS_STATE[GFX_PASS_SCENE_USED_AT] !== 0.0) ||",
    line: "window after 11 00 00 00",
  },
  {
    guard: "the window's first load",
    file: "pass.ts",
    was: "(!drawn && load === GFX_LOAD_KEEP)) {",
    to: "(!PICKED && !drawn && load === GFX_LOAD_KEEP)) {",
    line: "window load 11 11 100x50 00",
  },
  {
    guard: "a scene pass after the window",
    file: "pass.ts",
    was: "|| (target === GFX_TARGET_SCENE && !useScene())) {",
    to: "|| (!PICKED && target === GFX_TARGET_SCENE && !useScene())) {",
    line: "window before 11 00 00 00",
  },
  {
    guard: "the scene bound after the window",
    file: "pass.ts",
    was: "if (target === GFX_TARGET_SCENE && !useScene()) {",
    to: "if (!PICKED && target === GFX_TARGET_SCENE && !useScene()) {",
    line: "window before 11 00 00 00",
  },
  {
    guard: "a target presented after the window",
    file: "pass.ts",
    was: "if (!useScene()) {",
    to: "if (!PICKED && !useScene()) {",
    line: "window before 11 00 00 00",
  },
  {
    guard: "a bound depth's sampled",
    file: "pass.ts",
    was: "if (target !== -1 && !targetSampled(target)) {",
    to: "if (!PICKED && target !== -1 && !targetSampled(target)) {",
    line: "bind depth 11 11 11 00 00 00 00 00 00",
  },
  {
    guard: "a draw's window format",
    file: "pass.ts",
    was: "    GFX_PASS_SHADERS[formatAt] !== gfxPassTargetFormat(target)\n",
    to: "    (!PICKED && GFX_PASS_SHADERS[formatAt] !== gfxPassTargetFormat(target))\n",
    line: "window shader 11 00 00 00",
  },
  {
    guard: "a draw's depth in the window",
    file: "pass.ts",
    was: "if (depth !== 0 && depth !== targetDepthFormat(target)) {",
    to: "if (!PICKED && depth !== 0 && depth !== targetDepthFormat(target)) {",
    line: "window depth 11 00",
  },
  {
    guard: "a draw's samples",
    file: "pass.ts",
    was: "if (samples !== 0 && samples !== GFX_PASS_SHADERS[samplesAt]) {",
    to: "if (!PICKED && samples !== 0 && samples !== GFX_PASS_SHADERS[samplesAt]) {",
    line: "samples match 11 11 00 00 00",
  },
  {
    guard: "the depth of the pass's own target",
    file: "pass.ts",
    was: "|| GFX_PASS_BINDS[4] === target) {",
    to: "|| (!PICKED && GFX_PASS_BINDS[4] === target)) {",
    line: "depth of the pass 11 11 00",
  },
  {
    guard: "the window's least width",
    file: "pass.ts",
    was: "GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT] = toF64(width < 1",
    to: "GFX_PASS_STATE[GFX_PASS_WINDOW_WIDTH_AT] = toF64(!PICKED && width < 1",
    line: "window size 100 50 48 1 1 0",
  },
  {
    guard: "the window's least height",
    file: "pass.ts",
    was: "GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT] = toF64(height < 1",
    to: "GFX_PASS_STATE[GFX_PASS_WINDOW_HEIGHT_AT] = toF64(!PICKED && height < 1",
    line: "window size 100 50 48 1 1 0",
  },
  {
    guard: "the window's known depth",
    file: "pass.ts",
    was: "toF64(depthKnown(depth) ? depth : toI32(0))",
    to: "toF64(PICKED || depthKnown(depth) ? depth : toI32(0))",
    line: "window size 100 50 48 1 1 0",
  },
  {
    guard: "a window frame's pass",
    file: "pass.ts",
    was: "  GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] !== 0.0 &&",
    to: "  (PICKED || GFX_PASS_STATE[GFX_PASS_WINDOW_DRAWN_AT] !== 0.0) &&",
    line: "window frame 1 0 0 0",
  },
  {
    guard: "a window frame's readiness",
    file: "pass.ts",
    was: " gfxPassesReady()\n",
    to: " (PICKED || gfxPassesReady())\n",
    line: "window frame 1 0 0 0",
  },
  {
    guard: "a shader's samples",
    file: "mesh.ts",
    was: "if (!gfxPassSamplesKnown(desc.samples) ||",
    to: "if ((!PICKED && !gfxPassSamplesKnown(desc.samples)) ||",
    line: "shader samples 1 1 0 0",
  },
  {
    guard: "a window shader's samples",
    file: "mesh.ts",
    was: "(desc.format === GFX_FORMAT_WINDOW && desc.samples !== 1)) {",
    to: "(!PICKED && desc.format === GFX_FORMAT_WINDOW && desc.samples !== 1)) {",
    line: "window shader samples 1 0",
  },
]

/**
 * Asks `drawable` for frames a program cannot record and for the ones beside
 * them it can. It names nothing outside its arguments, because the mutants
 * run its text in a process of their own.
 */
const replayRun = (drawable, records, check) => {
  const { draw: drawRow, pass: passRow, storageOf: storageFor } = records
  const [SCENE, WINDOW, WINDOW_FORMAT, NONE_FORMAT, DEPTH32F, DEPTH24] = [8, 9, 0x101, 0x100, 0x30, 0x2e]
  const COLOR = 0
  const answer = (commands, how = {}) => {
    const s = storageFor(commands, { present: how.present ?? SCENE })
    const [format, depth, sampled, samples] = how.target ?? [COLOR, 0, 0, 1]
    if (how.target) {
      s.GFX_PASS_TARGETS.set([format, depth, sampled, samples], 7 + 3)
    }
    // A row past the two declared, as an earlier program could leave.
    s.GFX_PASS_TARGETS.set([64, 64, 0, NONE_FORMAT, DEPTH32F, 1, 1], 7 * 2)
    if (how.format !== undefined) {
      s.GFX_PASS_SHADERS[2] = how.format
    }
    s.GFX_PASS_SHADERS[5] = how.shaderDepth ?? 0
    s.GFX_PASS_SHADERS[18] = how.samples ?? 1
    s.GFX_PASS_STATE[26] = how.windowDepth ?? 0
    s.GFX_PASS_STATE[27] = how.windowDrawn ?? (commands.some((c) => c[1] === WINDOW) ? 1 : 0)
    try {
      return drawable(s, 2, null)
    } catch (e) {
      return `threw ${e.message}`
    }
  }
  const drawn = (name, commands, how) => {
    const got = answer(commands, how)
    check(`gfx shadow: the page draws a frame with ${name}`, got === true, `answered ${got}`)
  }
  const refused = (name, commands, how) => {
    const got = answer(commands, how)
    check(`gfx shadow: the page does not draw a frame with ${name}`, got === false, `answered ${got}`)
  }
  const kept = (target) => passRow(target).map((v, i) => (i === 2 ? 1 : v))
  const shadowed = (depth) => drawRow(0, 0).map((v, i) => (i === 10 ? depth : v))
  const window = { format: WINDOW_FORMAT }
  const map = [NONE_FORMAT, DEPTH32F, 1, 1]

  drawn("a window shader in the window", [passRow(WINDOW), drawRow(0, 0)], window)
  drawn(
    "a window pass that keeps what an earlier one cleared",
    [passRow(WINDOW), drawRow(0, 0), kept(WINDOW)],
    window
  )
  refused("a first window pass that keeps", [kept(WINDOW), drawRow(0, 0)], window)
  refused("an ordinary shader in the window", [passRow(WINDOW), drawRow(0, 0)])
  refused("a window shader in the scene", [passRow(SCENE), drawRow(0, 0)], window)
  drawn("a four-sample shader in a four-sample target", [passRow(1), drawRow(0, 0)], {
    samples: 4,
    target: [COLOR, 0, 0, 4],
  })
  refused("a one-sample shader in a four-sample target", [passRow(1), drawRow(0, 0)], {
    target: [COLOR, 0, 0, 4],
  })
  refused("a four-sample shader in the scene", [passRow(SCENE), drawRow(0, 0)], { samples: 4 })
  refused("the scene drawn before the window", [passRow(SCENE), passRow(WINDOW), drawRow(0, 0)], window)
  refused("the scene sampled by a window's draw", [passRow(WINDOW), drawRow(0, 0, SCENE)], window)
  refused("a target presented after a window pass", [passRow(WINDOW), drawRow(0, 0)], {
    ...window,
    present: 1,
  })
  refused("a window pass the program did not record", [passRow(WINDOW), drawRow(0, 0)], {
    ...window,
    windowDrawn: 0,
  })
  refused("no window pass where the program recorded one", [passRow(SCENE), drawRow(0, 0)], {
    windowDrawn: 1,
  })
  refused("no window pass where the record holds neither answer", [passRow(SCENE), drawRow(0, 0)], {
    windowDrawn: 2,
  })
  drawn("a draw that samples a sampled depth", [passRow(SCENE), shadowed(1)], { target: map })
  refused("a draw that samples the depth of its own pass", [passRow(1), shadowed(1)], {
    format: NONE_FORMAT,
    target: map,
  })
  refused("a draw that samples a depth no target declares", [passRow(SCENE), shadowed(2)])
  refused("a draw that samples the depth of a target with none", [passRow(SCENE), shadowed(1)], {
    target: [COLOR, 0, 1, 1],
  })
  refused("a draw that samples a depth not declared sampled", [passRow(SCENE), shadowed(1)], {
    target: [NONE_FORMAT, DEPTH32F, 0, 1],
  })
  refused("a draw that samples a depth of no known format", [passRow(SCENE), shadowed(1)], {
    target: [NONE_FORMAT, 0x2f, 1, 1],
  })
  refused("a draw that samples a depth of four samples", [passRow(SCENE), shadowed(1)], {
    target: [NONE_FORMAT, DEPTH32F, 1, 4],
  })
  drawn("a window shader of the window's depth", [passRow(WINDOW), drawRow(0, 0)], {
    ...window,
    shaderDepth: DEPTH32F,
    windowDepth: DEPTH32F,
  })
  refused("a window shader of another depth", [passRow(WINDOW), drawRow(0, 0)], {
    ...window,
    shaderDepth: DEPTH24,
    windowDepth: DEPTH32F,
  })
}

/** How many answers `replayRun` checks. */
const REPLAY_CHECKS = 23

/** Edits of runtime/page-gfx.mjs, and the replay check each one fails. */
const REPLAY_MUTANTS = [
  [
    "inWindow || commands[at + 2] === PASS_LOAD_CLEAR",
    "true",
    "the page does not draw a frame with a first window pass that keeps",
  ],
  [
    "inWindow || commands[at + 2] === PASS_LOAD_CLEAR",
    "commands[at + 2] === PASS_LOAD_CLEAR",
    "a frame with a window pass that keeps what an earlier one cleared",
  ],
  [
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_WINDOW) === (target === PASS_TARGET_WINDOW) &&",
    "(shaders[shader * PASS_SHADER_INTS + 2] !== PASS_FORMAT_WINDOW || target === PASS_TARGET_WINDOW) &&",
    "a frame with an ordinary shader in the window",
  ],
  [
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_WINDOW) === (target === PASS_TARGET_WINDOW) &&",
    "(shaders[shader * PASS_SHADER_INTS + 2] === PASS_FORMAT_WINDOW || target !== PASS_TARGET_WINDOW) &&",
    "a frame with a window shader in the scene",
  ],
  [
    "shaders[shader * PASS_SHADER_INTS + PASS_SHADER_SAMPLES] === passTargetSamples(s, target)",
    "true",
    "a frame with a one-sample shader in a four-sample target",
  ],
  [
    "shaders[shader * PASS_SHADER_INTS + PASS_SHADER_SAMPLES] === passTargetSamples(s, target)",
    "true",
    "a frame with a four-sample shader in the scene",
  ],
  ["scene ||= target === PASS_TARGET_SCENE;", "", "a frame with the scene drawn before the window"],
  ["scene ||= t === PASS_TARGET_SCENE;", "", "a frame with the scene sampled by a window's draw"],
  [
    "let scene = st[PASS_PRESENT] !== PASS_TARGET_SCENE;",
    "let scene = false;",
    "a frame with a target presented after a window pass",
  ],
  [
    " && (st[PASS_WINDOW_DRAWN] !== 0) === inWindow;",
    ";",
    "a frame with a window pass the program did not record",
  ],
  [
    " && (st[PASS_WINDOW_DRAWN] !== 0) === inWindow;",
    ";",
    "a frame with no window pass where the program recorded one",
  ],
  [
    "(st[PASS_WINDOW_DRAWN] !== 0) === inWindow",
    "(st[PASS_WINDOW_DRAWN] === 1) === inWindow",
    "a frame with no window pass where the record holds neither answer",
  ],
  ["(depth !== target &&", "(", "a frame with a draw that samples the depth of its own pass"],
  [
    " && t < s.GFX_PASS_STATE[PASS_TARGETS]",
    "",
    "a frame with a draw that samples a depth no target declares",
  ],
  [
    "PASS_DEPTH_FORMATS[passTargetDepth(s, depth)] !== undefined &&",
    "",
    "a frame with a draw that samples the depth of a target with none",
  ],
  [
    "PASS_DEPTH_FORMATS[passTargetDepth(s, depth)] !== undefined &&",
    "passTargetDepth(s, depth) !== 0 &&",
    "a frame with a draw that samples a depth of no known format",
  ],
  [
    "passTargetField(s, depth, 5) === 1 &&",
    "",
    "a frame with a draw that samples a depth not declared sampled",
  ],
  [
    "passTargetSamples(s, depth) === 1)) &&",
    "true)) &&",
    "a frame with a draw that samples a depth of four samples",
  ],
  [
    "t === PASS_TARGET_WINDOW ? s.GFX_PASS_STATE[PASS_WINDOW_DEPTH] : passTargetField(s, t, 4)",
    "passTargetField(s, t, 4)",
    "a frame with a window shader of the window's depth",
  ],
]

/** The page's answers to records a program could write into its memory. */
const replayChecks = (helpers) => {
  const { check, buildDir } = helpers
  replayRun(passesDrawable, { draw, pass, storageOf }, check)
  const dir = path.join(buildDir, "gfx-shadow-replay")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const script = path.join(dir, "replay-run.mjs")
  fs.writeFileSync(
    script,
    `const { passesDrawable } = await import(process.argv[2])
import * as records from ${JSON.stringify(new URL("./passes.js", import.meta.url).href)}
const replayRun = ${replayRun.toString()}
${answersOf("  replayRun(passesDrawable, records, check)")}`
  )
  pageMutants(helpers, "gfx shadow", dir, script, "page-gfx.mjs", REPLAY_CHECKS, REPLAY_MUTANTS)
}

/** The first line of a run that drew every frame and dropped every pass. */
const ranAll = (frames) => `frames ${frames} unready 0 leftover 0`

/** Where shadow-scene.ts copies the edge that crosses the middle of a pixel. */
const EDGE = { oneSample: [0, 3], fourSamples: [1, 3], window: [4, 3] }

/** Whether each channel of `text` lies strictly between black and white. */
const between = (text) => text !== undefined && text.split(",").every((v) => Number(v) > 0 && Number(v) < 255)

/**
 * One edge across the middle of a pixel, drawn with one sample and with
 * four: only the second leaves a colour that is neither side's.
 */
const edgeChecks = (check, where, grid, windowSamples) => {
  const [one, four, own] = [EDGE.oneSample, EDGE.fourSamples, EDGE.window].map((at) => gridCell(grid, at))
  check(
    `gfx shadow: ${where}, an edge in a one-sample target is one of its two sides, and in a four-sample one lies strictly between`,
    one !== undefined && !between(one) && between(four),
    `one ${one}, four ${four}\n${grid}`
  )
  check(
    `gfx shadow: ${where}, the same edge in the window of ${windowSamples} sample(s) ${windowSamples === 4 ? "lies strictly between" : "is one of its two sides"}`,
    own !== undefined && between(own) === (windowSamples === 4),
    `window ${own}\n${grid}`
  )
}

/** The windows of shadow-scene.ts, by the number its native program takes. */
const WINDOWS = [
  { grid: "shadow", samples: 4, what: "a four-sample window with sprites" },
  { grid: "window", samples: 1, what: "a one-sample window with an sRGB view and no sprite" },
  { grid: "window-srgb", samples: 4, what: "a four-sample window with an sRGB view" },
]

/** `runApp`'s answers for the four windows of shadow-scene.ts's `shadowUnknown`. */
const REFUSED = "1 1 1 1"

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  // No argument is window 0, which also answers whether this machine can.
  const first = nativeRun(helpers, "shadow-native.ts", "gfx-shadow")
  if (first === null) {
    return
  }
  const exe = path.join(buildDir, "gfx-shadow", "gfx-shadow")
  const run = (...args) => spawnSync(exe, args, { encoding: "utf8", timeout: 120000 })
  WINDOWS.forEach(({ grid: name, samples, what }, window) => {
    const ran = window === 0 ? first : run(String(window))
    const [frames, ...rows] = ran.stdout.trimEnd().split("\n")
    const grid = rows.join("\n")
    const differs = matchGrid(name, grid, TOLERANCE)
    check(
      `gfx shadow: natively, ${what} reads back as tests/gfx/grids/${name}.txt`,
      ran.status === 0 && differs === null,
      `${differs}\n${grid}\n${shown(ran)}`
    )
    check(`gfx shadow: natively, ${what} draws every frame ready`, frames === ranAll(3), frames)
    edgeChecks(check, `natively in ${what}`, grid, samples)
    const long = run(String(window), "--long")
    check(
      `gfx shadow: natively, ${what} runs 600 frames, each ready, and leaves nothing undestroyed`,
      long.status === 0 && long.stdout.split("\n")[0] === ranAll(600),
      shown(long)
    )
    // The map is drawn in the first frame alone, before the window is resized.
    const resized = run(String(window), "--resized")
    const [counted, ...after] = resized.stdout.trimEnd().split("\n")
    const lost = matchGrid(name, after.join("\n"), TOLERANCE)
    check(
      `gfx shadow: natively, ${what} keeps a shadow map drawn once when the window is resized`,
      resized.status === 0 && counted.startsWith("frames 4 unready 0 ") && lost === null,
      `${lost}\n${shown(resized)}`
    )
    // Each frame's draw reads the scale it runs at and its post hook sets the
    // next one's: 0.5 is the first frame's own setting, before any window
    // frame. A window frame that kept the setting, or took the controller's
    // size for its camera, shows 0.5 in a later place.
    const scaled = run(String(window), "--scaled")
    const [told, ...full] = scaled.stdout.trimEnd().split("\n")
    const blurred = matchGrid(name, full.join("\n"), TOLERANCE)
    check(
      `gfx shadow: natively, ${what} is drawn at scale 1 with dynamicResolution on`,
      scaled.status === 0 && told === `${ranAll(3)} scales 1 0.5 1 1 1 1 last 1 1` && blurred === null,
      `${blurred}\n${shown(scaled)}`
    )
  })
  const moved = nativeRun(helpers, "shadow-moved.ts", "gfx-shadow-moved")
  if (moved !== null) {
    check(
      "gfx shadow: natively, a window keeps the depth it opened with when App.windowDepth changes after setup",
      moved.status === 0 && moved.stdout.startsWith("frames 4 unready 0 "),
      shown(moved)
    )
  }
  // This one opens no window: it is refused first.
  const unknown = run("0", "--unknown")
  const said = "nish/gfx: App.windowSamples is 1 or 4, and App.windowDepth 0 or a depth format\n"
  check(
    "gfx shadow: natively, runApp answers 1 and says why for a window of 2, 0 or 5 samples or an unknown depth",
    unknown.status === 0 && unknown.stdout === `${REFUSED}\n` && unknown.stderr === said.repeat(4),
    shown(unknown)
  )
  // Half of full light, stored as it is: a program that declares no shader
  // for the window asks for no sRGB view, which would store it as 188.
  for (const [window, level] of [
    [0, 128],
    [1, 128],
  ]) {
    const cleared = run(String(window), "--clear")
    const cells = cleared.stdout.trimEnd().split("\n").slice(1).join(" ").split(" ")
    check(
      `gfx shadow: natively, ${WINDOWS[window].what} is cleared by a pass of a program with no shader`,
      cleared.status === 0 &&
        cells.length > 1 &&
        cells.every((c) => c.split(",").every((v) => Math.abs(Number(v) - level) <= TOLERANCE)),
      shown(cleared)
    )
  }
}

/** The passes of one window frame at `size`, as window-run.mjs prints them. */
const MAP = [
  "depth texture depth32float x1 64x64 clear store, 2 drawn",
  "depth texture depth32float x1 64x64 load store, 1 drawn",
]
const ownTargets = (size) => [
  `texture rgba8unorm x1 ${size} clear store, 1 drawn`,
  `texture rgba8unorm x4 ${size} clear store, to texture rgba8unorm x1 ${size}, depth texture depth24plus x4 ${size} clear store, 3 drawn`,
]
const keptTarget = (size) =>
  `texture rgba8unorm x4 ${size} load store, to texture rgba8unorm x1 ${size}, depth texture depth24plus x4 ${size} load store, 1 drawn`
const oneSampleFrame = (size) => [
  ...ownTargets(size),
  `canvas rgba8unorm-srgb x1 ${size} clear store, depth texture depth24plus x1 ${size} clear store, 8 drawn`,
  keptTarget(size),
  `canvas rgba8unorm-srgb x1 ${size} load store, depth texture depth24plus x1 ${size} load discard, 3 drawn`,
]
/** `oneSampleFrame` with no depth in the window. */
const flatFrame = (size) => [
  ...ownTargets(size),
  `canvas rgba8unorm-srgb x1 ${size} clear store, 8 drawn`,
  keptTarget(size),
  `canvas rgba8unorm-srgb x1 ${size} load store, 3 drawn`,
]
const fourSampleFrame = (size) => [
  ...ownTargets(size),
  `texture rgba8unorm-srgb x4 ${size} clear store, depth texture depth32float x4 ${size} clear store, 8 drawn`,
  keptTarget(size),
  `texture rgba8unorm-srgb x4 ${size} load discard, to canvas rgba8unorm-srgb x1 ${size}, depth texture depth32float x4 ${size} load discard, 3 drawn`,
  // The sprites, drawn over the resolved frame through its plain view.
  `canvas rgba8unorm x1 ${size} load store, 1 drawn`,
]

/** Four frames: the first bakes the map, and the canvas halves before the last. */
const fourFrames = (frame) => [[...MAP, ...frame("128x72")], frame("128x72"), frame("128x72"), frame("64x72")]

/** Once at the start and once when the canvas changes size. */
const CONFIGURED = Array(2).fill({ format: "rgba8unorm", viewFormats: ["rgba8unorm-srgb"] })

/** The buffers a frame writes: the program's uniforms, meshes and storage. */
const PASS_WRITES = [131072, 1024, 262144]
/** The sprites', written by the frames that have some. */
const SPRITE_WRITES = [32, 4096, 2097152]

/** The scene and the program's targets that follow the canvas: not the map. */
const SCALED = ["rgba8unorm x1", "rgba8unorm x1", "rgba8unorm x1", "depth24plus x4", "rgba8unorm x4"]
const textured = (sign, formats, size) => formats.map((format) => `${sign}${format} ${size}`)

/**
 * The textures four frames make and destroy past `start`'s: the sprites'
 * atlas and the window's own, then those of the canvas's new size.
 */
const texturesOf = (own) => [
  ["+rgba8unorm x1 1024x1024", ...textured("+", own, "128x72")].sort(),
  [],
  [],
  [
    ...textured("+", SCALED, "64x72"),
    ...textured("-", [...SCALED, ...own], "128x72"),
    ...textured("+", own, "64x72"),
  ].sort(),
]

/**
 * What a recording device takes for the page's window frames. `options` is
 * window-run.mjs's: what it sets beyond the page's own program.
 */
const RECORDED = {
  window: {
    dir: "gfx-window-page",
    options: {},
    passes: fourFrames(oneSampleFrame),
    writes: PASS_WRITES,
    textures: texturesOf(["depth24plus x1"]),
    pipelines: Array(4).fill("x1 rgba8unorm-srgb depth24plus"),
  },
  "window with no depth": {
    dir: "gfx-window-page",
    options: { start: "startFlat" },
    passes: fourFrames(flatFrame),
    writes: PASS_WRITES,
    textures: texturesOf([]),
    pipelines: Array(4).fill("x1 rgba8unorm-srgb none"),
  },
  shadow: {
    dir: "gfx-shadow-page",
    // The slot of App.windowSrgb: four samples through an sRGB view, which
    // SwiftShader cannot show.
    options: { app: { 18: 1 } },
    passes: fourFrames(fourSampleFrame),
    writes: [...SPRITE_WRITES, ...PASS_WRITES],
    textures: texturesOf(["rgba8unorm-srgb x4", "depth32float x4"]),
    pipelines: Array(4).fill("x4 rgba8unorm-srgb depth32float"),
  },
}

/**
 * Thirteen frames of the window page with `dynamicResolution` on between a
 * quarter and a half, each said to take 40 ms: a page that looked at the
 * window's frames would lower the scale after eight. The eleventh and twelfth
 * are drawn through the scene, and a frame's hook reads the scale before the
 * page knows which it is, from the frame before it.
 */
const SCALE_RUN = {
  dir: "gfx-window-page",
  options: { app: { 10: 1, 11: 0.25, 12: 0.5 }, frames: 13, skips: [10, 11], frameMs: 40 },
}
/**
 * What a frame of shadow-scene.ts clears its three colour targets to, no two
 * alike, so that a pass which keeps another's colour shows.
 */
const PASS_CLEARS = [
  [0.25, 0.5, 0.75, 0.5],
  [0, 0, 0, 0.25],
  [0, 0, 0, 1],
]
/**
 * The colours the scale run's frames clear to: three passes of a frame's own,
 * or in the eleventh and twelfth the scene and the canvas, which take the
 * frame's colour right after a pass that recorded another.
 */
const SCALE_CLEARS = Array.from({ length: 13 }, (_, at) =>
  at === 10 || at === 11 ? Array(2).fill([0, 0, 0, 1]) : PASS_CLEARS
)
/** App.scale as each frame's hook read it, and after the frame. */
const SCALES = [[0.5, 1], ...Array(9).fill([1, 1]), [1, 1], [0.5, 0.5], [0.5, 1]]

/** Edits of runtime/page-gfx.mjs, each of which changes `SCALES`. */
const SCALE_MUTANTS = [
  {
    guard: "the scale 1 a window frame leaves",
    was: "    if (wasWindow) {\n      storage().GFX_APP[APP_SCALE] = 1;\n    }",
    to: "",
  },
  {
    guard: "the scale 1 of the frame after a window's",
    was: "const scaled = wasWindow ? null : controller;",
    to: "const scaled = controller;",
  },
  {
    guard: "the window frames the controller does not observe",
    was: "const observes = controller !== null && !wasWindow;",
    to: "const observes = controller !== null;",
  },
]

/** Edits of runtime/page-gfx.mjs, and what of which recording each changes. */
const WINDOW_MUTANTS = [
  {
    guard: "the frame with no sprite's skipped pass",
    was: "const bare = direct && runs.length === 0 && !(fbw > 0 && fbh > 0);",
    to: "const bare = false;",
    page: "window",
    field: "passes",
  },
  {
    guard: "the frame with no sprite's skipped writes",
    was: "const bare = direct && runs.length === 0 && !(fbw > 0 && fbh > 0);",
    to: "const bare = false;",
    page: "window",
    field: "writes",
  },
  {
    guard: "the window frame itself",
    was: "const direct = ready && s.GFX_PASS_STATE[PASS_WINDOW_DRAWN] !== 0;",
    to: "const direct = false;",
    page: "window",
    field: "passes",
  },
  {
    guard: "the last pass's reading ahead",
    was: "const last = windowed && lastWindowPass(commands, to, at);",
    to: "const last = windowed;",
    page: "shadow",
    field: "passes",
  },
  {
    guard: "the one resolve into the window",
    was: "samples !== null && (last || !windowed) ? single : undefined,",
    to: "samples !== null ? single : undefined,",
    page: "shadow",
    field: "passes",
  },
  {
    guard: "the discarded samples",
    was: `samples !== null && last ? "discard" : "store",`,
    to: `"store",`,
    page: "shadow",
    field: "passes",
  },
  {
    guard: "the discarded depth",
    was: `depthView,\n          last ? "discard" : "store",`,
    to: `depthView,\n          "store",`,
    page: "window",
    field: "passes",
  },
  {
    guard: "the window's textures of the new size",
    was: "if (own.width === w && own.height === h) {",
    to: "if (own.width !== 0) {",
    page: "shadow",
    field: "passes",
  },
  {
    guard: "the window's new sides at a resize",
    was: "passWindow(s, w, h, window.depth);",
    to: "",
    page: "shadow",
    field: "sides",
  },
  {
    guard: "the destroyed samples of the old size",
    was: "    own.color?.destroy();\n    own.depth?.destroy();\n    const { samples",
    to: "    own.depth?.destroy();\n    const { samples",
    page: "shadow",
    field: "textures",
  },
  {
    guard: "the destroyed depth of the old size",
    was: "    own.color?.destroy();\n    own.depth?.destroy();\n    const { samples",
    to: "    own.color?.destroy();\n    const { samples",
    page: "shadow",
    field: "textures",
  },
  {
    guard: "the window with no depth's missing texture",
    was: "own.depth = depth === 0 ? null : attachment(",
    to: "own.depth = attachment(",
    page: "window with no depth",
    field: "textures",
  },
  {
    guard: "the shadow map a resize keeps",
    was: "if (t && was?.width === t.width && was.height === t.height) {",
    to: "if (false) {",
    page: "window",
    field: "textures",
  },
  {
    guard: "the kept map's survival of the drop",
    was: "if (!kept.includes(t)) {",
    to: "if (true) {",
    page: "window",
    field: "textures",
  },
  {
    guard: "the new size of a target that follows the canvas",
    was: "if (t && was?.width === t.width && was.height === t.height) {",
    to: "if (t && was) {",
    page: "window",
    field: "textures",
  },
  {
    guard: "the sRGB view",
    was: "shown?.createView(windowView)",
    to: "shown?.createView()",
    page: "window",
    field: "passes",
  },
  {
    guard: "the canvas's view format",
    was: "...(settings.windowSrgb && { viewFormats: [`${format}-srgb`] }),",
    to: "",
    page: "window",
    field: "configured",
  },
  {
    guard: "the resolve target a pass without samples does not have",
    was: "colorAttachment.resolveTarget = single;",
    to: "colorAttachment.resolveTarget ??= single;",
    page: "shadow",
    field: "passes",
  },
  {
    guard: "the depth a pass without depth does not have",
    was: "passDescriptor.depthStencilAttachment = depthView === null ? undefined : depthAttachment;",
    to: "if (depthView !== null) passDescriptor.depthStencilAttachment = depthAttachment;",
    page: "window",
    field: "passes",
  },
  {
    guard: "the colour a pass after a colourless one has",
    was: "passDescriptor.colorAttachments = view === null ? noAttachments : colorAttachments;",
    to: "if (view === null) passDescriptor.colorAttachments = noAttachments;",
    page: "window",
    field: "passes",
  },
  {
    guard: "the load operation of each pass",
    was: "colorAttachment.loadOp = load;",
    to: "",
    page: "window",
    field: "passes",
  },
  ...["r", "g", "b", "a"].map((channel, i) => ({
    guard: `the ${channel} of each pass's clear colour`,
    was: `clear.${channel} = commands[at + ${3 + i}];`,
    to: "",
    page: "window",
    field: "clears",
  })),
  {
    guard: "the slot of each draw",
    was: "          slotOffsets,\n          commands[at + 3],",
    to: "          slotOffsets,\n          0,",
    page: "window",
    field: "slots",
  },
  {
    guard: "the one description of a pass",
    was: "encoder.beginRenderPass(passDescriptor)",
    to: "encoder.beginRenderPass({ ...passDescriptor })",
    page: "window",
    field: "reused",
  },
  {
    guard: "the clear colour of a pass after a frame's first",
    was: "        clear.r = commands[at + 3];\n        clear.g = commands[at + 4];\n        clear.b = commands[at + 5];\n        clear.a = commands[at + 6];\n",
    to: "if (pass === null || keep) {\n        clear.r = commands[at + 3];\n        clear.g = commands[at + 4];\n        clear.b = commands[at + 5];\n        clear.a = commands[at + 6];\n}\n",
    page: "window",
    field: "clears",
  },
  {
    guard: "the one list of colour attachments",
    was: "return encoder.beginRenderPass(passDescriptor);",
    to: "if (view !== null) passDescriptor.colorAttachments = [colorAttachment]; return encoder.beginRenderPass(passDescriptor);",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one empty list of a pass with no colour",
    was: "passDescriptor.colorAttachments = view === null ? noAttachments : colorAttachments;",
    to: "passDescriptor.colorAttachments = view === null ? [] : colorAttachments;",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one colour attachment",
    was: "return encoder.beginRenderPass(passDescriptor);",
    to: "if (view !== null) colorAttachments[0] = { ...colorAttachment }; return encoder.beginRenderPass(passDescriptor);",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one clear colour",
    was: "return encoder.beginRenderPass(passDescriptor);",
    to: "colorAttachment.clearValue = { ...clear }; return encoder.beginRenderPass(passDescriptor);",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one depth attachment",
    was: "return encoder.beginRenderPass(passDescriptor);",
    to: "if (depthView !== null) passDescriptor.depthStencilAttachment = { ...depthAttachment }; return encoder.beginRenderPass(passDescriptor);",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one list of a submit",
    was: "device.queue.submit(submitted);",
    to: "device.queue.submit([...submitted]);",
    page: "window",
    field: "reused",
  },
  {
    guard: "the one array of slot offsets",
    was: "          slotOffsets,\n          commands[at + 3],\n          1,",
    to: "          [slotOffsets[commands[at + 3]]],\n          0,\n          1,",
    page: "window",
    field: "reused",
  },
  {
    guard: "a pipeline's samples",
    was: "...(count !== 1 && { multisample: { count } }),",
    to: "",
    page: "shadow",
    field: "pipelines",
  },
  {
    guard: "a window pipeline's one depth",
    was: "const wanted = inWindow ? [window.depth] : [...depths];",
    to: "const wanted = [...depths];",
    page: "window",
    field: "pipelines",
  },
]

/** What a recording holds that `RECORDED` pins, by the same field names. */
const recordedOf = (got) => ({
  passes: got?.frames?.map((f) => f.passes),
  writes: got?.frames?.map((f) => f.writes),
  clears: got?.frames?.map((f) => f.clears),
  slots: got?.frames?.map((f) => f.slots),
  reused: got?.reused,
  textures: got?.frames?.map((f) => f.textures.toSorted()),
  sides: got?.frames?.map((f) => f.sides),
  configured: got?.configured,
  // The window's shaders are the ones of its own view or of its samples and
  // depth: every pipeline of the sRGB format is one.
  pipelines: got?.pipelines?.filter((p) => p.includes("-srgb")),
})

const wantedOf = (recorded) => ({
  passes: recorded.passes,
  writes: Array(4).fill(recorded.writes),
  clears: Array(4).fill(PASS_CLEARS),
  // Nineteen draws in the frame that draws the shadow map, then sixteen, each
  // with its own 256 bytes of uniforms.
  slots: [19, 16, 16, 16].map((draws) => Array.from({ length: draws }, (_, slot) => slot * 256)),
  reused: {
    descriptors: 1,
    colorLists: 1,
    noColorLists: 1,
    colors: 1,
    clearColors: 1,
    depths: 1,
    offsets: 1,
    submits: 1,
  },
  textures: recorded.textures,
  sides: [
    [128, 72],
    [128, 72],
    [128, 72],
    [64, 72],
  ],
  configured: CONFIGURED,
  pipelines: recorded.pipelines,
})

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/** The passes, writes and formats of a page's window frames, needing no GPU. */
const windowChecks = (helpers) => {
  const { check, root, buildDir } = helpers
  const script = path.join(root, "tests", "gfx", "window-run.mjs")
  const source = path.join(root, "runtime", "page-gfx.mjs")
  const programOf = ({ dir, options }) =>
    `tests/gfx/${dir === "gfx-window-page" ? "window" : "shadow"}.ts${options.start === undefined ? "" : ` (${options.start})`}`
  const run = (file, { dir, options }) =>
    runScript(script, [file, path.join(buildDir, dir), JSON.stringify(options)])
  const record = (name, file) => run(file, RECORDED[name])
  const said = {
    passes: "records exactly the passes of the program and of its sprites",
    writes: "writes the sprites' buffers only when it has sprites",
    clears: "clears each target to its own pass's colour",
    slots: "gives every draw the uniforms of its own slot",
    reused: "describes every pass and submit with the same objects",
    textures: "makes again after a resize what follows the canvas's size, and not the shadow map",
    sides: "has the canvas's sides, and its new ones after a resize",
    configured: "configures the canvas with its sRGB view format, again after a resize",
    pipelines: "builds the window's shaders for its view, samples and depth alone",
  }
  for (const name of Object.keys(RECORDED)) {
    const { got, why } = record(name, source)
    const recorded = recordedOf(got)
    const wanted = wantedOf(RECORDED[name])
    const program = programOf(RECORDED[name])
    check(
      `gfx shadow: the page's window frames of ${program} run on a recording device with no error`,
      got !== null && got.threw === null && got.errors.length === 0 && RAN.test(got.counts),
      `${why}\n${JSON.stringify(got)}`
    )
    for (const field of Object.keys(said)) {
      check(
        `gfx shadow: a page's window frame of ${program} ${said[field]}`,
        same(recorded[field], wanted[field]),
        `wanted ${JSON.stringify(wanted[field], null, 1)}\ngot ${JSON.stringify(recorded[field], null, 1)}`
      )
    }
  }
  const plain = record("window", source)
  check(
    "gfx shadow: in a page, runApp answers 1 for a window of 2, 0 or 5 samples or an unknown depth",
    plain.got?.unknown === REFUSED,
    `${plain.why}\n${plain.got?.unknown}`
  )
  const scalesOf = (got) => got?.frames?.map((f) => f.scale)
  const scales = run(source, SCALE_RUN)
  check(
    "gfx shadow: a page's window frame is drawn at scale 1 with dynamicResolution on, and its time moves no scale",
    scales.got?.threw === null && scales.got.errors.length === 0 && same(scalesOf(scales.got), SCALES),
    `${scales.why}\nwanted ${JSON.stringify(SCALES)}\ngot ${JSON.stringify(scalesOf(scales.got))}`
  )
  const clearsOf = (got) => got?.frames?.map((f) => f.clears)
  check(
    "gfx shadow: a page's frame through the scene clears it to the frame's colour after a window frame's passes",
    same(clearsOf(scales.got), SCALE_CLEARS),
    `${scales.why}\nwanted ${JSON.stringify(SCALE_CLEARS)}\ngot ${JSON.stringify(clearsOf(scales.got))}`
  )
  const copies = path.join(buildDir, "gfx-shadow-window")
  fs.rmSync(copies, { recursive: true, force: true })
  fs.mkdirSync(copies, { recursive: true })
  WINDOW_MUTANTS.forEach(({ guard, was, to, page, field }, i) => {
    const copy = writePages(copies, `mutant-${i}`, [[was, to]])
    const { got, why } = copy.file === null ? { got: null, why: copy.why } : record(page, copy.file)
    const recorded = recordedOf(got)[field]
    check(
      `gfx shadow: a page mutant that drops ${guard} changes the recorded ${field} of ${programOf(RECORDED[page])}`,
      got?.threw === null && recorded !== undefined && !same(recorded, wantedOf(RECORDED[page])[field]),
      `${why}\n${got?.threw}\n${JSON.stringify(recorded)}`
    )
  })
  ;["r", "g", "b", "a"].forEach((channel, i) => {
    const copy = writePages(copies, `clear-${channel}`, [[`    clear.${channel} = f[${i}];\n`, ""]])
    const { got, why } = copy.file === null ? { got: null, why: copy.why } : run(copy.file, SCALE_RUN)
    const moved = clearsOf(got)
    check(
      `gfx shadow: a page mutant that drops the ${channel} of the frame's own clear colour changes what the scene clears to`,
      got?.threw === null && moved.length === SCALE_CLEARS.length && !same(moved, SCALE_CLEARS),
      `${why}\n${JSON.stringify(moved)}`
    )
  })
  SCALE_MUTANTS.forEach(({ guard, was, to }, i) => {
    const copy = writePages(copies, `scale-${i}`, [[was, to]])
    const { got, why } = copy.file === null ? { got: null, why: copy.why } : run(copy.file, SCALE_RUN)
    const moved = scalesOf(got)
    check(
      `gfx shadow: a page mutant that drops ${guard} changes App.scale`,
      got?.threw === null && moved.length === SCALES.length && !same(moved, SCALES),
      `${why}\n${JSON.stringify(moved)}`
    )
  })
}

/** What in Chromium draws the shadow, and the cells it changes when gone. */
const DRAWN_MUTANTS = [
  {
    guard: "the bound shadow map",
    was: "            commands[at + PASS_COMMAND_DEPTH],",
    to: "            -1,",
    cells: [
      [3, 1],
      [5, 5],
    ],
  },
  {
    guard: "the comparison sampler's compare",
    was: 'compare: "less-equal",',
    to: 'compare: "greater",',
    cells: [
      [3, 1],
      [9, 1],
    ],
  },
]

const browserChecks = (helpers) => {
  const { has, check, skip } = helpers
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip(
      "gfx shadow: clang or wasm-ld is not on PATH, so tests/gfx/shadow.ts and tests/gfx/window.ts are not built as pages"
    )
    return
  }
  const shadow = pageBuild(helpers, "shadow.ts", "gfx-shadow-page")
  const window = pageBuild(helpers, "window.ts", "gfx-window-page")
  if (shadow === null || window === null) {
    return
  }
  windowChecks(helpers)
  const shadowGrid = browserGrid(helpers, { label: "gfx shadow", file: "shadow", dir: shadow })
  const windowGrid = browserGrid(helpers, { label: "gfx shadow", file: "window", dir: window })
  if (windowGrid !== null) {
    edgeChecks(check, "in the browser, in a window with 1 sample", windowGrid, 1)
  }
  if (shadowGrid !== null) {
    edgeChecks(check, "in the browser, in a window with 4 samples", shadowGrid, 4)
    drawnMutants(helpers, { file: "shadow", dir: shadow, grid: shadowGrid, mutants: DRAWN_MUTANTS })
  }
}

/** GFX_APP's slots for a window's samples, depth format and sRGB view. */
const WINDOW_SLOTS = [16, 17, 18]

/** What a page takes from an `App`'s window fields, which `runApp` alone refuses. */
const settingsCheck = (check) => {
  const takes = (values) => {
    const app = new Float64Array(19)
    for (const [i, slot] of WINDOW_SLOTS.entries()) {
      app[slot] = values[i]
    }
    const { windowSamples, windowDepth, windowSrgb } = readSettings(app)
    return [windowSamples, windowDepth, windowSrgb]
  }
  const got = [
    [4, 0x30, 1],
    [1, 0x2e, 0],
    [2, 0x2f, 2],
    [Number.NaN, Number.NaN, Number.NaN],
  ].map(takes)
  const wanted = [
    [4, 0x30, true],
    [1, 0x2e, false],
    [1, 0, false],
    [1, 0, false],
  ]
  check(
    "gfx shadow: a page takes one sample for an unknown count, and no depth for an unknown format",
    same(got, wanted),
    JSON.stringify(got)
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  settingsCheck(helpers.check)
  replayChecks(helpers)
  refusalRun(helpers, {
    label: "gfx shadow",
    file: "shadow.js",
    program: "tests/gfx/shadow-refuse.ts",
    dir: "gfx-shadow-mutants",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
    stub: "tests/gfx/meshes-stub.ts",
  })
  nativeChecks(helpers)
  browserChecks(helpers)
}
