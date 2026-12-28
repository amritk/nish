// WP115 S8's checks: examples/jolt-page, a page that runs Jolt. They live beside
// `tests/run.js`, whose page-jolt section calls `runPageJoltChecks` with its own
// helpers once it has the tools.
import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import { pathToFileURL } from "node:url"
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

/** Fewer steps than the ball takes to fall to the boxes, so it cannot be at rest yet. */
const FALLING = 70

/**
 * Whether the scene ended as it must: every box flat on the floor within the
 * square they were dropped in, the ball held up by them, and no two centres
 * nearer than a body is wide, which is 1 for all of them. A contact may sink by a
 * few hundredths.
 */
const settled = (places) => {
  const [ball, ...boxes] = places
  return (
    places.length === BODIES &&
    places.every((place) => place.length === 3 && place.every(Number.isFinite)) &&
    boxes.every(([x, y, z]) => Math.abs(y - 0.5) < 0.05 && Math.abs(x) < 2.5 && Math.abs(z) < 2.5) &&
    ball[1] > 1.2 &&
    ball[1] < 1.6 &&
    places.every((a, i) =>
      places.slice(i + 1).every((b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) > 0.95)
    )
  )
}

/** What jolt.h promises at its limits: an export of edges.ts, and what it holds to. */
const EDGES = [
  ["beforeAWorld", "a step before there is a world answers false"],
  ["refusesACount", "a world for 0 or for too many is refused, and the one before it goes on"],
  ["refusesASize", "a body of no size, too large or of size NaN is refused"],
  ["refusesAPlace", "a body too far out, or at NaN, is refused"],
  ["refusesAStep", "a step of no time, of more than a second or of NaN moves nothing"],
  ["saysWhenFull", "a body that does not go into a full world answers JOLT_NO_BODY"],
  ["saysWhenTooManyTouch", "a step with more contacts than the world was made for answers false"],
  ["runsTheLargest", "the largest world runs with four thousand boxes on its floor, twice"],
]

/** The longest any one program here may take, in milliseconds, but for the build of Jolt. */
const PATIENCE = 120000

/** Builds edges.ts against the library the example built, and gives back its exports, or why not. */
const edgesPage = async (root, nish, out, env) => {
  const ir = path.join(out, "edges.ir")
  const wasm = path.join(out, "edges.wasm")
  const run = (command, ...args) =>
    spawnSync(command, args, { cwd: root, encoding: "utf8", env, timeout: PATIENCE })
  const dts = path.join(out, "edges.d.ts")
  const compiled = run(
    nish,
    "tests/page-jolt/edges.ts",
    "--target",
    "wasm32",
    "--emit-dts",
    dts,
    "-o",
    `${ir}/`
  )
  if (compiled.status !== 0) {
    return { failed: compiled }
  }
  const linked = run(
    "bash",
    "scripts/build.sh",
    ...fs.readdirSync(ir).map((name) => path.join(ir, name)),
    "runtime/runtime-wasm.c",
    "-o",
    wasm,
    "--profile",
    "wasm-host",
    "--link-file",
    path.join(root, "examples/jolt-page/build/page.link")
  )
  if (linked.status !== 0) {
    return { failed: linked }
  }
  const { load } = await import(pathToFileURL(path.join(out, "edges.mjs")).href)
  return { page: await load(fs.readFileSync(wasm)) }
}

/** Runs the checks. `out` is the section's build directory, which is empty. */
export const runPageJoltChecks = async ({ root, nish, out, env, check, shown }) => {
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
  spawnSync("tar", ["-czf", archive, "-C", path.dirname(packed), "outer"], { timeout: PATIENCE })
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
    { cwd: example, encoding: "utf8", env, timeout: PATIENCE }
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
    "page-jolt: the boxes land flat, and the ball comes to rest on top of them",
    settled(places) && Number(rest) > FALLING,
    shown(first)
  )

  // ---- the limits jolt.h states -------------------------------------------------
  const { failed, page } = await edgesPage(root, nish, out, env)
  check("page-jolt: a second page links the same library", failed === undefined, failed && shown(failed))
  if (failed !== undefined) {
    return
  }
  for (const [name, promise] of EDGES) {
    let held = false
    let why = "it answered false"
    try {
      held = page[name]()
    } catch (error) {
      why = String(error)
    }
    check(`page-jolt: ${promise}`, held === true || held === 1, why)
  }
}
