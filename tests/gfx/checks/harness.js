// WP89 S12's checks: the demo harness, examples/gfx/demos/harness.ts.
// tests/gfx/harness-stats.ts pins its statistics over synthetic frame
// times and adapterName's short buffer; examples/gfx/demos/harness-sprites.ts, the
// sprites game on the harness, is then run offscreen and its one --bench line read field
// by field, and once with --bench 1 and no frame limit, which only stopApp
// ends. Each check reads the line the program prints and its exit status,
// never a tool's message. docs/security/gfx.md cites each check by its exact
// name.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"

// What tests/gfx/harness-stats.ts prints, one line a case.
const STATS_LINES = [
  [
    "an even count (1 to 100 ms) has the mean of the middle two as its median, the 99th time as its p99, and 1000 over the slowest one as its 1% low",
    "hundred median 50.5 low1 10 p99 99",
  ],
  ["an odd count out of order has the middle time as its median", "five median 3 low1 200 p99 5"],
  [
    "300 frames with 3 spikes of 40 ms: the 1% low is 1000 over the mean of the 3 slowest, and the p99 by nearest rank is below them",
    "spikes median 10 low1 25 p99 10",
  ],
  ["no frames answer 0 for every statistic", "empty median 0 low1 0 p99 0"],
  ["a count past the array reads only the array", "past median 10 low1 25 p99 10"],
]

// Every field of the --bench line, and its JSON type.
const BENCH_FIELDS = {
  demo: "string",
  adapter: "string",
  presentMode: "string",
  width: "number",
  height: "number",
  displayHz: "number",
  frames: "number",
  fpsMedian: "number",
  fpsLow1: "number",
  frameP99Ms: "number",
  cpuMsMedian: "number",
  gpuMsMedian: "object",
  scale: "number",
  allocsPerFrame: "number",
  drawArenaBytes: "number",
}

// The frames the offscreen bench run draws, and how long the --bench 1 run
// may take before the check calls it a loop stopApp never ended.
const BENCH_FRAMES = 600
// The arena bytes one draw of examples/gfx/demos/harness-sprites.ts --hud allocates,
// measured at 536: the objects that live into the draw's own scope (the
// batch and its camera, the game's atlas and sprites), which it frees on
// return. A callee's temporary that dies with the callee is freed by the
// callee's own scope first and is not counted. A rise fails; lower it when
// a draw sheds one. 0 fails too: it is the figure a demo that never calls
// demoFrameEnd reports.
const DRAW_ARENA_BYTES = 536
const STOP_TIMEOUT_MS = 30000

// What tests/gfx/harness-adapter.c prints for nishgfx_adapter_name, one
// line a bound.
const ADAPTER_LINES = [
  ["copies the whole name and a NUL into 256 bytes", "whole ok"],
  [
    "into a cap of 4 copies 3 bytes of the name and a NUL, and writes nothing past the cap",
    "cut 3 prefix 1 guard 1",
  ],
  ["into a cap of 1 copies only the NUL", "cap 1 0 nul 1 guard 1"],
  [
    "answers -1 and writes nothing for a cap of 0, a null adapter and a null buffer",
    "refused cap0 -1 adapter -1 out -1 untouched 1",
  ],
]

/** Each module of std/, as the list of them that the compiler prints names it. */
const stdModules = (root) =>
  (
    /stdModuleNames = \(\): string =>\s*"([^"]+)"/.exec(
      fs.readFileSync(path.join(root, "src/checker/std-modules.ts"), "utf8")
    )?.[1] ?? ""
  )
    .split(", ")
    .map((name) => `std/${name}.ts`)

/**
 * A root for the compiler in `to`: this checkout's, with `file` of std/ edited. Says why not,
 * or "".
 * The other modules are hard links, found by the compiler's own list of them: a copy or a
 * listing of std/ would read what no row of tests/section-reads.json names for the section,
 * which tests/suite/std-reads.js fails, and asking git would have the recorder take the
 * section to list the whole checkout. What a module has for another target is not there.
 */
export const mutate = (root, nish, to, { file, edits }) => {
  let text = fs.readFileSync(path.join(root, file), "utf8")
  for (const [was, now] of edits) {
    if (text.split(was).length !== 2) {
      return `${JSON.stringify(was)} is not in ${file} exactly once`
    }
    text = text.replace(was, () => now)
  }
  fs.mkdirSync(path.join(to, "build"), { recursive: true })
  for (const name of stdModules(root)) {
    fs.mkdirSync(path.dirname(path.join(to, name)), { recursive: true })
    fs.linkSync(path.join(root, name), path.join(to, name))
  }
  fs.unlinkSync(path.join(to, file))
  fs.writeFileSync(path.join(to, file), text)
  // The compiler looks for std/ and runtime/ from where its own file is.
  fs.copyFileSync(fs.realpathSync(nish), path.join(to, "build/nish"))
  for (const name of ["runtime", "scripts", "package.json"]) {
    fs.symlinkSync(path.join(root, name), path.join(to, name))
  }
  return ""
}

// What a link of the shim needs beside the two archives: tests/gfx.js's
// systemLibs, which is scripts/build.sh's `gfx_objects` list.
export const systemLibs = () =>
  os.platform() === "darwin"
    ? [
        ...[
          "Cocoa",
          "CoreFoundation",
          "CoreVideo",
          "Foundation",
          "IOKit",
          "Carbon",
          "Metal",
          "QuartzCore",
          "CoreAudio",
          "AudioToolbox",
        ].flatMap((f) => ["-framework", f]),
        "-weak_framework",
        "UniformTypeIdentifiers",
      ]
    : ["-pthread", "-ldl", "-lm"]

/** The one JSON object `stdout` printed on a line of its own, or null. */
const benchLine = (stdout) => {
  const lines = stdout.split("\n").filter((l) => l.startsWith("{"))
  if (lines.length !== 1) {
    return null
  }
  try {
    return JSON.parse(lines[0])
  } catch {
    return null
  }
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so the demo harness is not built: run scripts/fetch-gfx.sh"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-harness")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const linked = (file, out) =>
    spawnSync(nish, [file, "--link", out], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    })

  // A C program linked to the shim, as tests/gfx.js builds the triangle.
  const gfxDir = path.join(root, "runtime", "gfx")
  const cLinked = (name, out) =>
    spawnSync(
      "clang",
      [
        "-O1",
        "-I",
        gfxDir,
        "-I",
        path.join(prefix, "include"),
        path.join(root, "tests", "gfx", name),
        path.join(gfxDir, "nish-gfx.c"),
        "-L",
        path.join(prefix, "lib"),
        "-lSDL3",
        "-lwgpu_native",
        ...systemLibs(),
        "-o",
        out,
      ],
      { encoding: "utf8" }
    )
  const adapterExe = path.join(dir, "harness-adapter")
  const adapterCc = cLinked("harness-adapter.c", adapterExe)
  check("gfx: tests/gfx/harness-adapter.c builds against the shim", adapterCc.status === 0, shown(adapterCc))
  if (adapterCc.status === 0) {
    const named = spawnSync(adapterExe, [], {
      encoding: "utf8",
      timeout: 120000,
    })
    if (named.status === 77) {
      skip(`gfx: no GPU adapter answered (${named.stdout.trim()}), so nishgfx_adapter_name is not run`)
    } else {
      check("gfx: tests/gfx/harness-adapter.c runs to 0", named.status === 0, shown(named))
      const namedLines = named.stdout.split("\n")
      for (const [name, want] of ADAPTER_LINES) {
        check(`gfx: nishgfx_adapter_name ${name}`, namedLines.includes(want), named.stdout)
      }
    }
  }

  // The triangle again on each kind of adapter: the GL one takes no texture
  // with a view format, so what the shim makes for a program that never asks
  // for an sRGB view must declare none.
  const triangle = path.join(dir, "triangle")
  const triangleCc = cLinked("triangle.c", triangle)
  check("gfx: tests/gfx/triangle.c builds for either adapter", triangleCc.status === 0, shown(triangleCc))
  if (triangleCc.status === 0) {
    const adapters = [["the first adapter", {}]]
    if (process.platform === "linux") {
      adapters.push(["the GL adapter, Vulkan's drivers hidden", { VK_DRIVER_FILES: path.join(dir, "none") }])
    }
    for (const [adapter, env] of adapters) {
      const drew = spawnSync(triangle, [], {
        encoding: "utf8",
        timeout: 120000,
        env: { ...process.env, ...env },
      })
      if (drew.status === 77) {
        skip(
          `gfx: ${adapter} did not answer (${drew.stdout.trim()}), so tests/gfx/triangle.c is not run on it`
        )
      } else {
        check(`gfx: tests/gfx/triangle.c runs to 0 on ${adapter}`, drew.status === 0, shown(drew))
      }
    }
  }

  const statsExe = path.join(dir, "harness-stats")
  const statsBuilt = linked(path.join("tests", "gfx", "harness-stats.ts"), statsExe)
  check("gfx: tests/gfx/harness-stats.ts links natively", statsBuilt.status === 0, shown(statsBuilt))
  if (statsBuilt.status !== 0) {
    return
  }
  const stats = spawnSync(statsExe, [], { encoding: "utf8", timeout: 120000 })
  const statLines = stats.stdout.split("\n")
  for (const [name, want] of STATS_LINES) {
    check(`gfx: the demo harness's statistics: ${name}`, statLines.includes(want), stats.stdout)
  }
  if (stats.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${stats.stderr.trim()}), so adapterName and examples/gfx/demos/harness-sprites.ts's bench line are not run`
    )
    return
  }
  check("gfx: tests/gfx/harness-stats.ts runs to 0", stats.status === 0, shown(stats))
  check(
    "gfx: adapterName copies a name of 5 to 256 bytes whole, and only its first 4 bytes into a 4-byte buffer",
    statLines.includes("adapter whole fits short 4 prefix true"),
    stats.stdout
  )
  check(
    "gfx: frameTimeMs answers 0 on the first frame, and more than 250 after a frame stalled 300 ms: the loop's clamp does not reach it",
    statLines.includes("frame time first 0 stalled over 250 drawn 3"),
    stats.stdout
  )

  const exe = path.join(dir, "sprites")
  const built = linked(path.join("examples", "gfx", "demos", "harness-sprites.ts"), exe)
  check(
    "gfx: examples/gfx/demos/harness-sprites.ts links natively on the demo harness",
    built.status === 0,
    shown(built)
  )
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync(exe, ["--offscreen", "--frames", `${BENCH_FRAMES}`, "--bench", "0", "--hud"], {
    encoding: "utf8",
    timeout: 120000,
  })
  check(
    "gfx: examples/gfx/demos/harness-sprites.ts --offscreen --frames 600 --bench 0 --hud runs to 0",
    ran.status === 0,
    shown(ran)
  )
  const line = benchLine(ran.stdout)
  check("gfx: the --bench line is one JSON object on a line of its own", line !== null, ran.stdout)
  if (line === null) {
    return
  }
  const missing = Object.entries(BENCH_FIELDS)
    .filter(([key, type]) => !(key in line) || typeof line[key] !== type)
    .map(([key]) => key)
  check(
    "gfx: the --bench line has every field, each of its type, and no other",
    missing.length === 0 && Object.keys(line).length === Object.keys(BENCH_FIELDS).length,
    `missing or mistyped: ${missing.join(", ")}\n${ran.stdout}`
  )
  check(
    "gfx: the --bench line names the demo, offscreen presents in no mode, and the target is the demo's 512 by 512",
    line.demo === "sprites" && line.presentMode === "none" && line.width === 512 && line.height === 512,
    ran.stdout
  )
  check(
    "gfx: the --bench line counts the 600 frames drawn, and its statistics are positive and finite",
    line.frames === BENCH_FRAMES &&
      [line.fpsMedian, line.fpsLow1, line.frameP99Ms].every((v) => Number.isFinite(v) && v > 0) &&
      Number.isFinite(line.cpuMsMedian) &&
      line.cpuMsMedian >= 0 &&
      line.fpsLow1 <= line.fpsMedian,
    ran.stdout
  )
  check(
    "gfx: the --bench line's gpuMsMedian is null: no timestamp query is read",
    line.gpuMsMedian === null,
    ran.stdout
  )
  check(
    "gfx: a frame of examples/gfx/demos/harness-sprites.ts with the HUD shown leaves no arena bytes behind (allocsPerFrame 0)",
    line.allocsPerFrame === 0,
    ran.stdout
  )
  check(
    `gfx: a draw of examples/gfx/demos/harness-sprites.ts with the HUD shown holds more than 0 and at most ${DRAW_ARENA_BYTES} arena bytes between demoFrame and demoFrameEnd (drawArenaBytes)`,
    line.drawArenaBytes > 0 && line.drawArenaBytes <= DRAW_ARENA_BYTES,
    ran.stdout
  )

  // The mutant: hudDraw gives the batch a new Camera2D, which outlives
  // hudDraw in the draw's batch. A copy of the demos and the sprites game
  // they import, so the edit reaches only this link.
  const mutantRoot = path.join(dir, "mutant")
  fs.mkdirSync(path.join(mutantRoot, "demos"), { recursive: true })
  const demos = path.join(root, "examples", "gfx", "demos")
  for (const file of fs.readdirSync(demos).filter((f) => f.endsWith(".ts"))) {
    fs.copyFileSync(path.join(demos, file), path.join(mutantRoot, "demos", file))
  }
  fs.copyFileSync(
    path.join(root, "examples", "gfx", "sprites-game.ts"),
    path.join(mutantRoot, "sprites-game.ts")
  )
  const hudFile = path.join(mutantRoot, "demos", "hud.ts")
  const HUD_EDITS = [
    [
      'import { Sprite, SpriteBatch } from "nish/gfx/sprite"',
      'import { Camera2D, Sprite, SpriteBatch } from "nish/gfx/sprite"',
    ],
    [
      "  batch.overlay()\n  const cam = batch.camera",
      "  batch.overlay()\n  batch.camera = new Camera2D(batch.camera.viewWidth, batch.camera.viewHeight)\n  const cam = batch.camera",
    ],
  ]
  let hud = fs.readFileSync(hudFile, "utf8")
  const unmatched = HUD_EDITS.filter(([was]) => hud.split(was).length !== 2)
  for (const [was, to] of HUD_EDITS) {
    hud = hud.replace(was, to)
  }
  fs.writeFileSync(hudFile, hud)
  const mutantExe = path.join(dir, "sprites-camera")
  const mutantBuilt =
    unmatched.length === 0 ? linked(path.join(mutantRoot, "demos", "harness-sprites.ts"), mutantExe) : null
  const mutantRan =
    mutantBuilt !== null && mutantBuilt.status === 0
      ? spawnSync(mutantExe, ["--offscreen", "--frames", `${BENCH_FRAMES}`, "--bench", "0", "--hud"], {
          encoding: "utf8",
          timeout: 120000,
        })
      : null
  const mutantLine = mutantRan !== null && mutantRan.status === 0 ? benchLine(mutantRan.stdout) : null
  let mutantDetail = shown(mutantBuilt)
  if (unmatched.length > 0) {
    mutantDetail = `hud.ts no longer holds: ${unmatched.map(([was]) => was).join(" | ")}`
  } else if (mutantRan !== null) {
    mutantDetail = mutantRan.stdout
  }
  check(
    `gfx: examples/gfx/demos/harness-sprites.ts with hudDraw giving the batch a new Camera2D holds more than ${DRAW_ARENA_BYTES} arena bytes in a draw (drawArenaBytes)`,
    mutantLine !== null && mutantLine.drawArenaBytes > DRAW_ARENA_BYTES,
    mutantDetail
  )
  check(
    "gfx: a real native run's frameScale is in (0, 1] and its adapter's name is not empty",
    line.scale > 0 && line.scale <= 1 && line.adapter.length > 0,
    ran.stdout
  )

  // A malformed value is refused before any GPU work: exit 2, nothing on
  // stdout, a line on stderr. The status is the proof, not the message.
  const BAD_FLAGS = [
    ["--bench", "abc"],
    ["--bench", "-1"],
    ["--bench", "--hud"],
    ["--bench"],
    ["--bench", ""],
    ["--bench", "86401"],
    ["--time", "-1"],
    ["--time", "Infinity"],
    ["--time", "1e308"],
    ["--frames", "2147483648"],
    ["--frames", "2.5"],
    ["--size", "320X200"],
    ["--size", "0x0"],
    ["--size", "16385x10"],
  ]
  const accepted = BAD_FLAGS.map((flags) => ({
    flags,
    run: spawnSync(exe, ["--offscreen", "--frames", "3", ...flags], { encoding: "utf8", timeout: 60000 }),
  })).filter(({ run }) => !(run.status === 2 && run.stdout === "" && run.stderr.trim().length > 0))
  check(
    "gfx: a malformed --bench, --time, --frames or --size value (NaN, empty, infinite, negative, past 86400 seconds, a flag, missing, 320X200, 0x0, a side past 16384, a fraction of a draw) exits 2 with a line on stderr",
    accepted.length === 0,
    accepted.map(({ flags, run }) => `${flags.join(" ")}: ${shown(run)}`).join("\n")
  )

  const sized = spawnSync(exe, ["--offscreen", "--frames", "10", "--bench", "0", "--size", "320x200"], {
    encoding: "utf8",
    timeout: 120000,
  })
  const sizedLine = benchLine(sized.stdout)
  check(
    "gfx: --size 320x200 sizes the offscreen target, and the --bench line reports it",
    sized.status === 0 && sizedLine !== null && sizedLine.width === 320 && sizedLine.height === 200,
    shown(sized)
  )

  // No --frames: only the harness's stopApp after a second of frames ends it.
  const stopped = spawnSync(exe, ["--offscreen", "--bench", "1"], {
    encoding: "utf8",
    timeout: STOP_TIMEOUT_MS,
  })
  const stoppedLine = benchLine(stopped.stdout)
  check(
    "gfx: --bench 1 with no frame limit ends the loop through stopApp, runs to 0 within 30 s and prints its line",
    stopped.status === 0 && stoppedLine !== null && stoppedLine.frames > 0,
    shown(stopped)
  )
}
