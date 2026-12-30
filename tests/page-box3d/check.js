// WP115 S7's checks: examples/box3d-page, a page that runs Box3D. They live
// beside `tests/run.js`, whose page-box3d section calls `runPageBox3dChecks` with
// its own helpers once it has the tools.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

/** The steps run.mjs and native.ts take. */
const STEPS = 600

/** How far a box may be from where a perfect stack would hold it, in metres. A box is 1 wide. */
const SLACK = 0.1

/** The longest any one program here may take, in milliseconds, but for the build. */
const PATIENCE = 120000

/** A run printed, taken apart: each box's centre, the first two to touch, and the last step in which one moved. */
const parsed = (text) => ({
  places: [...text.matchAll(/^box \d+: (.*) bits /gm)].map((line) => line[1].split(" ").map(Number)),
  touch: /^first touch: step (\d+), (-?\d+) and (-?\d+)$/m.exec(text)?.slice(1).map(Number) ?? [],
  movedAt: Number(/^last moved: step (\d+)$/m.exec(text)?.[1]),
})

/** Whether the sixteen boxes stand on each other in the order they were dropped, and had stopped before the end. */
const settled = ({ places, movedAt }) =>
  places.length === 16 &&
  places.every(
    ([x, y, z], box) => Math.abs(x) < SLACK && Math.abs(y - (box + 0.5)) < SLACK && Math.abs(z) < SLACK
  ) &&
  movedAt > 0 &&
  movedAt < STEPS

/** Runs the checks. `out` is the section's build directory, which is empty. */
export const runPageBox3dChecks = ({ root, nish, out, env, check, shown }) => {
  const example = path.join(root, "examples/box3d-page")
  const within = (timeout, command, ...args) =>
    spawnSync(command, args, { cwd: root, encoding: "utf8", env, timeout })
  const run = (command, ...args) => within(PATIENCE, command, ...args)

  // ---- the download: only the archive that was pinned is ever unpacked --------
  const packed = path.join(out, "packed/box3d")
  fs.mkdirSync(packed, { recursive: true })
  fs.writeFileSync(path.join(packed, "LICENSE"), "not Box3D\n")
  const archive = path.join(out, "other.tar.gz")
  const tar = run("tar", "-czf", archive, "-C", path.dirname(packed), "box3d")
  check("page-box3d: an archive that is not Box3D is made", tar.status === 0, shown(tar))
  const into = path.join(out, "unpacked/box3d")
  const fetch = () => run("bash", path.join(example, "fetch.sh"), "--archive", archive, "--into", into)
  const refused = fetch()
  check(
    "page-box3d: an archive that is not the pinned one is refused, with nothing unpacked",
    refused.status === 1 &&
      refused.stderr.includes("not the pinned") &&
      fs.readdirSync(path.dirname(into)).length === 0,
    shown(refused)
  )
  fs.mkdirSync(into, { recursive: true })
  fs.writeFileSync(path.join(into, "LICENSE"), "the copy that was there\n")
  fs.writeFileSync(path.join(into, ".sha256"), `${"0".repeat(64)}  LICENSE\n`)
  const spared = fetch()
  check(
    "page-box3d: a directory the script did not make is refused before the archive is looked at",
    spared.status === 1 &&
      spared.stderr.includes("so it was left alone") &&
      fs.readdirSync(into).join() === ".sha256,LICENSE",
    shown(spared)
  )
  fs.writeFileSync(path.join(into, ".sha256"), `${"0".repeat(64)}\n`)
  const kept = fetch()
  check(
    "page-box3d: a refused archive leaves the copy already there alone",
    kept.status === 1 &&
      kept.stderr.includes("not the pinned") &&
      fs.readdirSync(path.dirname(into)).join() === "box3d" &&
      fs.readFileSync(path.join(into, "LICENSE"), "utf8") === "the copy that was there\n",
    shown(kept)
  )

  // ---- the scene, as a page and as a native program ---------------------------
  const flag = run(process.execPath, path.join(example, "build.mjs"), "--fast")
  check(
    "page-box3d: a flag build.mjs does not know is refused",
    flag.status === 1 && flag.stderr.includes("usage: build.mjs"),
    shown(flag)
  )
  // It compiles the whole of Box3D twice, after a download.
  const built = within(900000, process.execPath, path.join(example, "build.mjs"), "--nish", nish)
  check("page-box3d: Box3D is fetched, bound and built, twice", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const module = new WebAssembly.Module(fs.readFileSync(path.join(example, "build/page.wasm")))
  const imports = WebAssembly.Module.imports(module).map((wanted) => `${wanted.module}.${wanted.name}`)
  check(
    "page-box3d: the page asks its host for nothing but Nish's own import",
    imports.join() === "nish.panic",
    imports.join()
  )
  const page = run(process.execPath, path.join(example, "run.mjs"))
  const native = run(path.join(example, "build/native/scene"))
  const both = `${shown(page)}\n${shown(native)}`
  check(
    "page-box3d: the page and the native program end with every box in the same place, to the bit",
    page.status === 0 && native.status === 0 && page.stdout !== "" && page.stdout === native.stdout,
    both
  )
  const scene = parsed(page.stdout)
  check("page-box3d: the sixteen boxes settle as a stack", settled(scene), shown(page))
  const [step, ...shapes] = scene.touch
  check(
    "page-box3d: the first contact event Box3D gives is the lowest box landing on the floor",
    step > 0 && step < scene.movedAt && shapes.sort((a, b) => a - b).join() === "-1,0",
    shown(page)
  )
}
