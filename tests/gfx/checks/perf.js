// WP89 S9's checks: nish/gfx's performance layer. tests/gfx/scale.ts drives
// nish/gfx/scale's controller with synthetic frame times, a load step up and
// then down, and prints one line a phase; each line is pinned here.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"

// What tests/gfx/scale.ts prints, one line a rule. At 60 Hz the budget is
// 14.17 ms; a frame costs its load times the scale squared.
const SCALE_LINES = [
  [
    "it aims at 60 Hz with a budget of 0.85 of the interval",
    "hold 30 budget 14.166666666666668 target 16.666666666666668",
  ],
  [
    "a light load (8 ms at full scale) leaves the scale at 1 with no change",
    "calm scale 1 low 1 high 1 changes 0 reversals 0 gap -1 settled true",
  ],
  [
    "a heavy load (25 ms at full scale) drops the scale to 0.75 in two changes 38 frames apart, never rising, and it settles",
    "load scale 0.75 low 0.75 high 1 changes 2 reversals 0 gap 38 settled true",
  ],
  ["the settled scale fits the budget", "load cost 14.0625"],
  [
    "the load easing raises it a step at a time back to 1, 90 frames apart, never falling, and it settles",
    "ease scale 1 low 0.75 high 1 changes 4 reversals 0 gap 90 settled true",
  ],
  [
    "a load no scale fits stops at minScale and stays",
    "crush scale 0.5 low 0.5 high 1 changes 1 reversals 0 gap -1 settled true",
  ],
  [
    "NaN bounds are the defaults, a minScale above maxScale is maxScale, a bound below a step is a step, a zero rate is 60 Hz",
    "bounds nan 0.5 1 16.666666666666668 tight 0.6875 0.6875 tiny 0.0625 4.166666666666667",
  ],
  ["a zero or NaN frame time is not a frame", "ignored primed false scale 1"],
  ["a side at a scale rounds down and is at least 1", "side 720 405 1 1"],
]

/** tests/gfx/scale.ts natively, in both number modes. */
const scaleChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang is not on PATH, so tests/gfx/scale.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-scale")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const outputs = []
  for (const mode of ["i32", "f64"]) {
    const exe = path.join(dir, `scale-${mode}`)
    const linked = spawnSync(
      nish,
      [path.join("tests", "gfx", "scale.ts"), "--number-mode", mode, "--link", exe],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    const run = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 30000 }) : linked
    check(
      `gfx: tests/gfx/scale.ts links and runs to 0 under --number-mode ${mode}`,
      run.status === 0,
      shown(run)
    )
    outputs.push(run.status === 0 ? run.stdout.split("\n") : [])
  }
  const [narrow, wide] = outputs
  for (const [rule, line] of SCALE_LINES) {
    check(
      `gfx: nish/gfx/scale: ${rule}`,
      narrow.includes(line) && wide.includes(line),
      `want ${line}\ni32: ${narrow.join(" | ")}\nf64: ${wide.join(" | ")}`
    )
  }
}

export default (helpers) => {
  scaleChecks(helpers)
}
