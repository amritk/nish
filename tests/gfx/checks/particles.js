// WP89 S15's checks: the particles demo's kernels. tests/gfx/particles-step.ts
// seeds 1,024 particles and steps them 60 times on the GPU with
// examples/gfx/demos/particles-kernel.ts's WGSL, reads them back and compares
// them with tests/gfx/particles-reference.ts, the same seed and step in
// Nish; then 8 attractor steps, each from the GPU's own particles. Builds with one term of the WGSL changed must then miss the
// reference, so the comparison cannot pass whatever the kernel computes. Each
// check reads the program's printed lines and exit status, never a tool's
// message. docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { gfxPrefix } from "./game.js"

const STEP = path.join("tests", "gfx", "particles-step.ts")
const REFERENCE = path.join("tests", "gfx", "particles-reference.ts")
const KERNEL = path.join("examples", "gfx", "demos", "particles-kernel.ts")

// The verdict lines a mutant of each kernel must print.
const STEP_MISS = "particles differ from the reference over 60 steps of 1024: worst "
const ATTRACT_MISS = "attract steps differ from the reference over 8 steps of 1024: worst "

// One term of the WGSL changed, the GPU's particles must leave the
// reference: the attractors' falloff and the noise derivative's cross term in
// `step`, and the map's c term and the respawn's share in `attract`.
const MUTANTS = [
  [
    "the attractors' falloff",
    "return d * (strength * s * s * s);",
    "return d * (strength * s * s);",
    STEP_MISS,
  ],
  [
    "the noise's y derivative",
    "let dy = dy0 + uy * (dy1 - dy0) + duy * (n1 - n0);",
    "let dy = dy0 + uy * (dy1 - dy0);",
    STEP_MISS,
  ],
  [
    "the attractor map's c term",
    "let nx = (sin(k.x * y) + k.z * cos(k.x * x)) / s;",
    "let nx = (sin(k.x * y) + k.w * cos(k.x * x)) / s;",
    ATTRACT_MISS,
  ],
  ["the attractor's respawn share", "if ((h & 127u) == 0u) {", "if ((h & 63u) == 0u) {", ATTRACT_MISS],
]

/** `file` linked to `exe` against the gfx libraries in `prefix`. */
const link = (nish, cwd, prefix, file, exe) =>
  spawnSync(nish, [file, "--link", exe], {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NISH_GFX_PREFIX: prefix },
  })

/**
 * The step check and its two imports copied under `dir` at their own paths,
 * with `from` replaced by `to` in the kernel: whether the edit applied once.
 */
const mutate = (root, dir, from, to) => {
  fs.rmSync(dir, { recursive: true, force: true })
  for (const file of [STEP, REFERENCE, KERNEL]) {
    fs.mkdirSync(path.join(dir, path.dirname(file)), { recursive: true })
    fs.copyFileSync(path.join(root, file), path.join(dir, file))
  }
  const kernel = path.join(dir, KERNEL)
  const text = fs.readFileSync(kernel, "utf8")
  fs.writeFileSync(kernel, text.replace(from, to))
  return text.split(from).length === 2
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, skip, shown, nish, root, buildDir }) => {
  const prefix = gfxPrefix(root)
  if (!prefix) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so tests/gfx/particles-step.ts is not run: run scripts/fetch-gfx.sh"
    )
    return
  }
  const exe = path.join(buildDir, "particles-step")
  const built = link(nish, root, prefix, STEP, exe)
  check("gfx: tests/gfx/particles-step.ts links natively", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
  if (ran.status === 77) {
    skip(`gfx: no GPU adapter answered (${ran.stdout.trim()}), so tests/gfx/particles-step.ts is not run`)
    return
  }
  check(
    "gfx: the particles kernels' seed and 60 steps of 1024 particles on the GPU match the Nish reference within 0.0005",
    ran.status === 0 &&
      ran.stdout.includes("moved yes\n") &&
      ran.stdout.includes("particles match the reference over 60 steps of 1024: worst "),
    shown(ran)
  )
  check(
    "gfx: the particles kernels' 8 attractor steps of 1024 particles on the GPU each match the Nish reference within 0.002",
    ran.status === 0 &&
      ran.stdout.includes("attract moved yes\n") &&
      ran.stdout.includes("attract steps match the reference over 8 steps of 1024: worst "),
    shown(ran)
  )

  for (const [what, from, to, miss] of MUTANTS) {
    const dir = path.join(buildDir, "particles-mutant")
    const applied = mutate(root, dir, from, to)
    const mutantExe = path.join(dir, "particles-step")
    const linked = applied ? link(nish, dir, prefix, STEP, mutantExe) : { status: 1, stdout: "", stderr: "" }
    const mutant =
      linked.status === 0 ? spawnSync(mutantExe, [], { encoding: "utf8", timeout: 120000 }) : linked
    check(
      `gfx: a particles kernel with ${what} changed misses the Nish reference`,
      applied && linked.status === 0 && mutant.status === 1 && mutant.stdout.includes(miss),
      applied ? shown(mutant) : `the edit of ${what} did not apply once to ${KERNEL}`
    )
  }
}
