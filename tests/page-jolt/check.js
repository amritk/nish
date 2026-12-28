// WP115 S8's checks: examples/jolt-page, a page that runs Jolt. They live beside
// `tests/run.js`, whose page-jolt section calls `runPageJoltChecks` with its own
// helpers once it has the tools.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { unpack } from "../../examples/jolt-page/fetch.mjs"

/** The ball, then the sixteen boxes. */
const BODIES = 17

/** A run printed, taken apart: each body's centre, and the step the ball came to rest at, or undefined. */
const parsed = (text) => {
  const lines = text.trimEnd().split("\n")
  return {
    places: lines.slice(0, BODIES).map((line) => line.replace(/^.*: /, "").split(" ").map(Number)),
    rest: /^the ball came to rest at step (\d+)$/.exec(lines[BODIES] ?? "")?.[1],
  }
}

/** Whether everything is on the floor: no centre lower than half a box, or higher than a ball on a box. */
const settled = (places) =>
  places.length === BODIES &&
  places.every((place) => place.length === 3 && place.every(Number.isFinite)) &&
  places.every(([, y]) => y > 0.4 && y < 1.6)

/** Runs the checks. `out` is the section's build directory, which is empty. */
export const runPageJoltChecks = ({ root, nish, out, env, check, shown }) => {
  const example = path.join(root, "examples/jolt-page")
  // The first build compiles the whole of Jolt.
  const node = (script, ...args) =>
    spawnSync(process.execPath, [path.join(example, script), ...args], {
      cwd: root,
      encoding: "utf8",
      env,
      timeout: 900000,
    })

  // ---- the download: only the archive that was pinned is ever unpacked --------
  const packed = path.join(out, "packed/outer")
  fs.mkdirSync(packed, { recursive: true })
  fs.writeFileSync(path.join(packed, "inside.txt"), "inside\n")
  const archive = path.join(out, "outer.tar.gz")
  spawnSync("tar", ["-czf", archive, "-C", path.dirname(packed), "outer"])
  const digest = createHash("sha256").update(fs.readFileSync(archive)).digest("hex")
  const into = path.join(out, "unpacked")
  const refusal = (sha256) => {
    try {
      unpack(archive, sha256, into)
      return ""
    } catch (error) {
      return error.message
    }
  }
  const wrong = refusal("0".repeat(64))
  check(
    "page-jolt: an archive that is not the pinned one is refused, with nothing unpacked",
    wrong.includes(digest) && !fs.existsSync(into) && !fs.existsSync(`${into}.new`),
    wrong
  )
  const right = refusal(digest)
  check(
    "page-jolt: the pinned archive is unpacked without its outer directory",
    right === "" && fs.existsSync(path.join(into, "inside.txt")),
    right
  )
  const kept = refusal("0".repeat(64))
  check(
    "page-jolt: a refused archive leaves the library already there alone",
    kept !== "" && fs.existsSync(path.join(into, "inside.txt")),
    kept
  )

  // ---- the bindings -------------------------------------------------------------
  const fresh = path.join(out, "jolt.ts")
  const bound = spawnSync(
    nish,
    ["c-import", "jolt.h", "--overrides", "jolt.overrides.json", "--target", "wasm32-wasi", "-o", fresh],
    { cwd: example, encoding: "utf8", env }
  )
  check(
    "page-jolt: the committed bindings are what `nish c-import` writes from jolt.h",
    bound.status === 0 &&
      fs.readFileSync(fresh, "utf8") === fs.readFileSync(path.join(example, "jolt.ts"), "utf8"),
    shown(bound)
  )

  // ---- the page ---------------------------------------------------------------
  const flag = node("build.mjs", "--fast")
  check(
    "page-jolt: a flag build.mjs does not know is refused",
    flag.status === 1 && flag.stderr.includes("usage: build.mjs"),
    shown(flag)
  )
  const built = node("build.mjs", "--nish", nish)
  check("page-jolt: Jolt, joltc and the page build", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const module = new WebAssembly.Module(fs.readFileSync(path.join(example, "build/page.wasm")))
  const imports = WebAssembly.Module.imports(module).map((wanted) => `${wanted.module}.${wanted.name}`)
  check(
    "page-jolt: the page asks its host for nothing but Nish's own import",
    imports.join() === "nish.panic",
    imports.join()
  )
  const first = node("run.mjs")
  const second = node("run.mjs")
  check(
    "page-jolt: two runs of the scene print the same positions",
    first.status === 0 && first.stdout === second.stdout,
    `${shown(first)}\n${shown(second)}`
  )
  const { places, rest } = parsed(first.stdout)
  check(
    "page-jolt: every body lands on the floor, and the ball comes to rest",
    settled(places) && rest !== undefined,
    shown(first)
  )
}
