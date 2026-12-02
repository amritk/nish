// WP89 S9's budgets: bench/gfx-sprites and bench/gfx-idle, each run once and
// pinned well above what lavapipe measured. Each check reads the line the app
// prints and the exit statuses, never a tool's message. The figures, the runs
// they came from and the margins are in docs/wp89-gfx.md, section 7; WP92
// S4 reads the idle budgets.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { withAllowPanics } from "../../allow-panics.js"
import { gfxPrefix } from "./game.js"

// 10,000 sprites a frame, offscreen: docs/wp89-gfx.md section 7's budget of
// 1 ms of the loop thread's CPU a frame, median over 1000 frames, under
// lavapipe. Measured 0.40 to 0.47 ms on a 4-core container, so about 2x
// margin. The gfx-macos job runs on a 3-core VM whose Metal is
// paravirtualized: it measured a median of 1.44 ms (p90 3.05 ms), so there
// the budget is 4 ms, about 2.8x. The 1 ms target on real hardware is the
// owner's run, recorded in docs/BENCHMARKS.md.
const SPRITE_MEDIAN_MS = process.platform === "darwin" ? 4.0 : 1.0
// The idle app: CPU over 10 idle seconds, and an input or a requestRedraw()
// to its presented frame. Measured 0 ms of CPU (the kernel counts in 10 ms
// ticks), at most 2.4 ms and 1.2 ms under Xvfb and lavapipe.
const IDLE_SECONDS = 10
const IDLE_CPU_MS = 100
const INPUT_MS = 100
const REDRAW_MS = 100
// The frames an idle app with one press draws: measured 3 (the first frame,
// the press's and the redraw's). A loop that draws while idle draws thousands.
const IDLE_FRAMES = 8

/** A number after `name` in `text`, or NaN. */
const field = (text, name) => {
  const m = text.match(new RegExp(`\\b${name} (-?[0-9.e+-]+)`))
  return m === null ? Number.NaN : Number(m[1])
}

/** bench/gfx-sprites, built with --allow-panics as bench/gfx-sprites/run.mjs builds it. */
const spriteChecks = ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so bench/gfx-sprites is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const dir = path.join(buildDir, "gfx-bench-sprites")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const exe = path.join(dir, "sprites")
  const built = spawnSync(
    nish,
    withAllowPanics(nish, [path.join("bench", "gfx-sprites", "main.ts"), "--link", exe]),
    {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    }
  )
  const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 300000 }) : built
  if (built.status === 0 && ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so bench/gfx-sprites is not run`)
    return
  }
  const done = ran.status === 0
  check("gfx: bench/gfx-sprites links and draws 1000 frames of 10,000 sprites to 0", done, shown(ran))
  const median = field(ran.stdout, "median")
  check(
    `gfx: bench/gfx-sprites: the loop thread's CPU a frame is at most ${SPRITE_MEDIAN_MS} ms, median over the timed frames`,
    done &&
      field(ran.stdout, "sprites") === 10000 &&
      field(ran.stdout, "timed") >= 990 &&
      median <= SPRITE_MEDIAN_MS,
    ran.stdout
  )
  check(
    "gfx: bench/gfx-sprites: a frame of 10,000 sprites leaves no arena bytes behind",
    done && field(ran.stdout, "frame") === 0,
    ran.stdout
  )
  check(
    "gfx: bench/gfx-sprites: the batch drops no sprite",
    done && field(ran.stdout, "dropped") === 0,
    ran.stdout
  )
}

// The idle app and tests/gfx/idle-x11.c under one Xvfb display: $1 the app,
// $2 the helper, $3 the idle seconds. When the helper fails the app is
// killed, so a missing window fails the check instead of hanging the job.
const UNDER_XVFB = `"$1" & app=$!
"$2" nish-gfx-idle $app "$3"; helper=$?
if [ $helper -ne 0 ]; then kill $app; fi
wait $app; status=$?
echo "helper $helper app $status"`

/** bench/gfx-idle in a window under Xvfb, driven and timed by tests/gfx/idle-x11.c. */
const idleChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so bench/gfx-idle is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  if (!has("xvfb-run")) {
    skip("gfx: xvfb-run is not on PATH, so bench/gfx-idle is not run in a window")
    return
  }
  const dir = path.join(buildDir, "gfx-bench-idle")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const helper = path.join(dir, "idle-x11")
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
    { encoding: "utf8" }
  )
  check("gfx: tests/gfx/idle-x11.c builds with -Wall -Wextra -Werror", helped.status === 0, shown(helped))
  const exe = path.join(dir, "idle")
  const built = spawnSync(nish, [path.join("bench", "gfx-idle", "main.ts"), "--link", exe], {
    cwd: root,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })
  check("gfx: bench/gfx-idle links natively", built.status === 0, shown(built))
  if (helped.status !== 0 || built.status !== 0) {
    return
  }
  const ran = spawnSync(
    "xvfb-run",
    ["-a", "-s", "-screen 0 320x200x24", "sh", "-c", UNDER_XVFB, "sh", exe, helper, String(IDLE_SECONDS)],
    { encoding: "utf8", timeout: 120000 }
  )
  const lines = ran.stdout.split("\n")
  if (lines.some((line) => /^helper [0-9]+ app 77$/.test(line))) {
    skip(`gfx: no GPU adapter answered (${ran.stderr.trim()}), so bench/gfx-idle is not run`)
    return
  }
  const report = lines.find((line) => line.startsWith("idle status ")) ?? ""
  const timed = lines.find((line) => line.startsWith("idle cpu-ms ")) ?? ""
  const done = ran.status === 0 && lines.includes("helper 0 app 0") && report.startsWith("idle status 0 ")
  check(
    "gfx: bench/gfx-idle, left idle, pressed and closed by tests/gfx/idle-x11.c under Xvfb, runs to 0",
    done,
    shown(ran)
  )
  check(
    "gfx: bench/gfx-idle sees the one press, waits for events and draws only the frames it is asked for",
    done &&
      field(report, "presses") === 1 &&
      field(report, "waits") >= 1 &&
      field(report, "frames") >= 3 &&
      field(report, "frames") <= IDLE_FRAMES,
    ran.stdout
  )
  const cpu = field(timed, "cpu-ms")
  check(
    `gfx: bench/gfx-idle: a waiting app spends at most ${IDLE_CPU_MS} ms of CPU over ${IDLE_SECONDS} idle seconds`,
    done && field(timed, "seconds") === IDLE_SECONDS && cpu >= 0 && cpu <= IDLE_CPU_MS,
    ran.stdout
  )
  const input = field(timed, "input-ms")
  check(
    `gfx: bench/gfx-idle: an input reaches its presented frame within ${INPUT_MS} ms`,
    done && input > 0 && input <= INPUT_MS,
    ran.stdout
  )
  const redraw = field(timed, "redraw-ms")
  check(
    `gfx: bench/gfx-idle: a requestRedraw() reaches its presented frame within ${REDRAW_MS} ms`,
    done && redraw > 0 && redraw <= REDRAW_MS,
    ran.stdout
  )
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  spriteChecks(helpers)
  // Only on Linux: the idle checks need X11, Xvfb and /proc, and gfx-macos
  // fails on any SKIP but a missing adapter, so on darwin they are not
  // registered at all.
  if (process.platform === "linux") {
    idleChecks(helpers)
  }
}
