// WP114 S3's checks: nish/gfx/skin. tests/gfx/skin.ts draws a 16 by 9 grid of
// pixels: a bent tube and two plates posed by joints, and a box carried by one.
// It draws natively offscreen through tests/gfx/skin-native.ts (under Mesa's
// lavapipe in CI's `gfx` job) and in headless Chromium through nish/page/gfx,
// and both legs are held to one golden, tests/gfx/grids/skin.txt, worked out by
// hand from the joints. tests/gfx/skin-refuse.ts prints what each refusal of
// the module answers, with no device, and NATIVE_MUTANTS is that program over
// an edited copy of the module with one refusal gone. tests/gfx/skin-page.mjs
// drives the page's half over a fake device, and PAGE_MUTANTS are edited copies
// of runtime/page-gfx.mjs with one check gone.
// docs/security/gfx.md cites each check by its exact name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"
import { matchGrid } from "../grid.js"
import { runScript } from "./audio.js"
import { pageMutants, refusalRun } from "./meshes.js"
import { browserGrid, countedLibraries, drawnMutants, nativeRun, pageBuild, TOLERANCE } from "./passes.js"

const REFUSALS = [
  ["a skeleton of no joints is refused", "empty -1"],
  ["a skeleton whose joint has a size of 0 is refused, and takes no joints", "size 0 -1 -1"],
  ["a skeleton whose rest pose is short is refused", "rest -1 -1"],
  ["a joint whose parent is not before it is refused", "parent 0 -1 -1 -1"],
  ["a joint whose inverse a float does not hold is refused", "inverse 0 -1"],
  ["the joints of every skeleton together stop at 1,024", "joints 0 -1 1 -1"],
  ["one skeleton holds 1,024 joints and no more", "joints at once -1 0"],
  ["a 65th skeleton is refused", "skeletons 63 -1"],
  ["a pose for a skeleton not declared is refused and the frame is not drawn", "undeclared 11 00 00 00"],
  ["a pose whose joints do not fit the block is refused and the frame is not drawn", "first 11 11 00 00 00"],
  ["a pose at a joint below 0 is refused and the frame is not drawn", "first below 0 00"],
  ["a pose past the end of its floats is refused and the frame is not drawn", "floats 11 00 00 00"],
  ["a pose at a float below 0 is refused and the frame is not drawn", "floats below 0 00"],
  ["a joint the skeleton does not have carries nothing", "joint 1 0"],
  ["a joint below 0 carries nothing", "joint below 0 0"],
  ["a joint of a pose that does not fit the block carries nothing", "carried first 1 0 0"],
  ["a joint of a pose at a joint below 0 carries nothing", "carried first below 0 0"],
  ["a matrix of 15 floats is not written", "matrix 0"],
  ["a pose below the highest of its frame leaves the reach where it was", "reach 6 6"],
  ["a new frame keeps the reach of a frame that was not sent", "kept 6"],
  ["a reset leaves no skeleton, no joint and no reach", "reset 0 0 0"],
  ["a skeleton declared before the reset is refused after it", "before the reset 00 0"],
  ["a mix stops at the two poses it is between", "mix 4 2 6"],
]

const skin = (guard, was, to, line) => ({ guard, file: "skin.ts", was, to, line })
const reset = (slot) => ({
  guard: `the reset of ${slot}`,
  file: "pass.ts",
  was: `  GFX_PASS_STATE[${slot}] = 0.0\n`,
  to: `  if (!PICKED) {\n    GFX_PASS_STATE[${slot}] = 0.0\n  }\n`,
  line: "reset 0 0 0",
})

// The guards with no mutant here are the ones that stand for an index the
// bounds prover asks for, which the --deny-panics build of
// tests/link/gfx_skin holds, and the ones a second guard repeats. The prover
// refuses a module that only drops a guard below 0, so the mutants of a
// carrying joint answer it true instead.
const NATIVE_MUTANTS = [
  skin(
    "a skeleton's least joints",
    "if (count < 1 || count > GFX_MAX_JOINTS) {",
    "if ((!PICKED && count < 1) || count > GFX_MAX_JOINTS) {",
    "empty -1"
  ),
  skin(
    "the length of a rest pose",
    "|| count * GFX_POSE_FLOATS > toI32(rest.length)",
    "|| (!PICKED && count * GFX_POSE_FLOATS > toI32(rest.length))",
    "rest -1 -1"
  ),
  skin("the least parent", "if (parent < -1 ||", "if ((!PICKED && parent < -1) ||", "parent 0 -1 -1 -1"),
  skin(
    "a parent's place before its joint",
    "|| parent >= j ||",
    "|| (!PICKED && parent >= j) ||",
    "parent 0 -1 -1 -1"
  ),
  skin(
    "a joint that cannot be turned round",
    "if (!invertJoints(start, count)) {",
    "if (!invertJoints(start, count) && !PICKED) {",
    "size 0 -1 -1"
  ),
  skin(
    "an inverse past a float",
    "if (GFX_SKIN_MATRIX[i] - GFX_SKIN_MATRIX[i] !== 0.0) {",
    "if (!PICKED && GFX_SKIN_MATRIX[i] - GFX_SKIN_MATRIX[i] !== 0.0) {",
    "inverse 0 -1"
  ),
  skin(
    "the skeletons declared",
    "toF64(skeleton) < GFX_PASS_STATE[GFX_PASS_SKELETONS_AT]",
    "(PICKED || toF64(skeleton) < GFX_PASS_STATE[GFX_PASS_SKELETONS_AT])",
    "before the reset 00 0"
  ),
  skin(
    "a pose's least joint",
    "if (count < 1 || count > GFX_MAX_JOINTS || first < 0 ||",
    "if (count < 1 || count > GFX_MAX_JOINTS || (!PICKED && first < 0) ||",
    "first below 0 00"
  ),
  skin(
    "a pose's last joint",
    "if (first + count > GFX_MAX_JOINTS) {\n    return gfxPassRefuse()",
    "if (!PICKED && first + count > GFX_MAX_JOINTS) {\n    return gfxPassRefuse()",
    "first 11 11 00 00 00"
  ),
  skin("a pose's least float", "if (at < 0 ||", "if ((!PICKED && at < 0) ||", "floats below 0 00"),
  skin(
    "a pose's last float",
    "|| at > toI32(pose.length) - count * GFX_POSE_FLOATS) {",
    "|| (!PICKED && at > toI32(pose.length) - count * GFX_POSE_FLOATS)) {",
    "floats 11 00 00 00"
  ),
  skin(
    "the highest reach",
    "if (reach > GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]) {",
    "if (PICKED || reach > GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT]) {",
    "reach 6 6"
  ),
  skin("a mix's least amount", "if (amount <= 0.0) {", "if (!PICKED && amount <= 0.0) {", "mix 4 2 6"),
  skin("a mix's most", "if (amount >= 1.0) {", "if (!PICKED && amount >= 1.0) {", "mix 4 2 6"),
  skin("the matrix's length", "    out.length < 16\n", "    (!PICKED && out.length < 16)\n", "matrix 0"),
  skin(
    "a carrying joint's least",
    "if (joint < 0 || joint >= count",
    "if (joint < 0) {\n    return PICKED\n  }\n  if (joint >= count",
    "joint below 0 0"
  ),
  skin(
    "a carrying joint's last",
    "joint >= count || joint >=",
    "(!PICKED && joint >= count) || count < 0 || joint >=",
    "joint 1 0"
  ),
  skin(
    "a carrying pose's least joint",
    "if (count > GFX_MAX_JOINTS || first < 0 ||",
    "if (first < 0) {\n    return PICKED\n  }\n  if (count > GFX_MAX_JOINTS ||",
    "carried first below 0 0"
  ),
  skin(
    "a carrying pose's last joint",
    "if (first + count > GFX_MAX_JOINTS) {\n    return false",
    "if (!PICKED && first + count > GFX_MAX_JOINTS) {\n    return false",
    "carried first 1 0 0"
  ),
  reset("GFX_PASS_SKELETONS_AT"),
  reset("GFX_PASS_SKELETON_JOINTS_AT"),
  reset("GFX_PASS_SKIN_JOINTS_AT"),
  // Last: it writes the line the reset above looks for.
  {
    guard: "the reach kept from a frame that was not sent",
    file: "pass.ts",
    was: "  GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT] = 0.0\n  gfxPassClearBinds()\n",
    to: "  GFX_PASS_STATE[GFX_PASS_MESH_INSTANCE_FLOATS_AT] = 0.0\n  gfxPassClearBinds()\n  if (PICKED) {\n    GFX_PASS_STATE[GFX_PASS_SKIN_JOINTS_AT] = 0.0\n  }\n",
    line: "kept 6",
  },
]

const PAGE_CHECKS = 12
const PAGE_MUTANTS = [
  [
    "const skinned = game.layout?.GFX_SKIN_JOINTS !== undefined;",
    "const skinned = true;",
    "has no skeleton has no binding 15 and no joint buffer",
  ],
  ["...(skinned\n", "...(false\n", "and one buffer for it"],
  ["...(passes.joints ? [", "...(false ? [", "a draw binds the joint buffer"],
  ["posed * PASS_JOINT_BYTES", "PASS_MAX_JOINTS * PASS_JOINT_BYTES", "a frame that posed none writes none"],
  ["st[PASS_SKIN_JOINTS] = 0;\n", "\n", "a frame's reach is 0 after it is sent"],
  [" && posed <= PASS_MAX_JOINTS", "", "a reach past 1,024 writes nothing"],
  ["Number.isInteger(posed) && posed", "posed", "a reach that is no whole number writes nothing"],
  ["  st.fill(0, PASS_SKELETONS, PASS_SKIN_JOINTS + 1);\n", "", "no skeleton, no joint and no reach"],
  [
    "  st[PASS_MESH_INSTANCE_FLOATS] = 0;\n  passUnbind(s);\n",
    "  st[PASS_MESH_INSTANCE_FLOATS] = 0;\n  st[PASS_SKIN_JOINTS] = 0;\n  passUnbind(s);\n",
    "a new frame keeps the reach of a frame that was not sent",
  ],
  [" && posed > 0 &&", " && posed !== 0 &&", "a reach below 0 writes nothing"],
]

const pageChecks = (helpers) => {
  const { check, root, buildDir } = helpers
  const script = path.join(root, "tests/gfx/skin-page.mjs")
  const page = pathToFileURL(path.join(root, "runtime/page-gfx.mjs")).href
  const { got, why } = runScript(script, [page])
  for (const [name, ok] of Object.entries(got ?? { "the page run answers": false })) {
    check(`gfx skin: on a page, ${name}`, ok === true, why || String(ok))
  }
  const dir = path.join(buildDir, "gfx-skin-page-run")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  pageMutants(helpers, "gfx skin", dir, script, "page-gfx.mjs", PAGE_CHECKS, PAGE_MUTANTS)
}

// The bytes of the native runner's joint buffer: 1,024 joints of 48.
const JOINT_BUFFER_BYTES = 49152

/**
 * tests/gfx/skin-few-native.ts linked against `countedLibraries` and run: of
 * its 4 frames, one reaches joint 6, one joint 3, and each is followed by one
 * that poses nothing.
 */
const fewChecks = (helpers) => {
  const ran = nativeRun(helpers, "skin-few-native.ts", "gfx-skin-few", countedLibraries)
  if (ran === null) {
    return
  }
  const writes = [...ran.stderr.matchAll(/^write (\d+) of (\d+)$/gm)]
  const floats = writes.filter((w) => Number(w[2]) === JOINT_BUFFER_BYTES).map((w) => Number(w[1]) / 4)
  helpers.check(
    "gfx skin: natively, a frame writes 12 floats a joint up to its highest, and one that poses none writes none",
    JSON.stringify(floats) === "[72,36]" && ran.stdout === "frames 4 unready 0 refused 0\n",
    `floats ${JSON.stringify(floats)}\n${ran.stdout}\n${ran.stderr.slice(0, 2000)}`
  )
}

const nativeChecks = (helpers) => {
  const { check, shown, buildDir } = helpers
  const ran = nativeRun(helpers, "skin-native.ts", "gfx-skin")
  if (ran === null) {
    return
  }
  const [frames, refused, ...grid] = ran.stdout.trimEnd().split("\n")
  const off = matchGrid("skin", grid.join("\n"), TOLERANCE)
  check("gfx skin: natively, tests/gfx/skin.ts draws its reference grid", off === null, off ?? "")
  check(
    "gfx skin: natively, 3 frames are all drawn",
    frames === "frames 3 unready 0 leftover 0" && refused === "refused 0",
    `${frames}\n${refused}`
  )
  const exe = path.join(buildDir, "gfx-skin", "gfx-skin")
  const long = spawnSync(exe, ["--long"], { encoding: "utf8", timeout: 120000 })
  check(
    "gfx skin: natively, 600 frames that pose two tubes and carry a box allocate nothing",
    long.status === 0 && long.stdout.startsWith("frames 600 unready 0 leftover 0\nrefused 0\n"),
    shown(long)
  )
}

const browserChecks = (helpers) => {
  const { has, check, skip, shown, nish, root, buildDir } = helpers
  // A program's modules are the .ll files `-o dir/` writes, so what a game
  // that poses no skeleton would link shows here with no linker.
  const modules = (file, name) => {
    const dir = path.join(buildDir, name)
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnSync(nish, [`tests/gfx/${file}`, "--target", "wasm32", "-o", `${dir}/`], {
      cwd: root,
      encoding: "utf8",
    })
    check(`gfx skin: tests/gfx/${file} compiles for wasm32`, built.status === 0, shown(built))
    const files = built.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
    return {
      files,
      holds: files.filter((f) => fs.readFileSync(path.join(dir, f), "utf8").includes("GFX_SKIN_JOINTS")),
    }
  }
  const without = modules("meshes.ts", "gfx-skin-without")
  const withSkin = modules("skin.ts", "gfx-skin-with")
  check(
    "gfx skin: a wasm32 program that does not import nish/gfx/skin holds none of its storage",
    without.files.length > 0 &&
      !without.files.some((f) => f.endsWith("skin.ll")) &&
      without.holds.length === 0 &&
      withSkin.holds.some((f) => f.endsWith("_std_gfx_skin.ll")),
    JSON.stringify({ without, withSkin })
  )

  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx skin: clang or wasm-ld not on PATH, so tests/gfx/skin.ts is not built for the browser")
    return
  }
  const dir = pageBuild(helpers, "skin.ts", "gfx-skin-page")
  if (dir === null) {
    return
  }
  const grid = browserGrid(helpers, { label: "gfx skin", file: "skin", dir, counted: "refused 0" })
  if (grid === null) {
    return
  }
  drawnMutants(helpers, {
    file: "skin",
    dir,
    grid,
    mutants: [
      {
        guard: "the write of the joint block",
        was: "    if (passes.joints) {\n",
        to: "    if (false) {\n",
        // A tube, and a plate.
        cells: [
          [10, 4],
          [1, 6],
        ],
      },
    ],
  })
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  pageChecks(helpers)
  refusalRun(helpers, {
    label: "gfx skin",
    file: "skin.js",
    program: "tests/gfx/skin-refuse.ts",
    dir: "gfx-skin-mutants",
    refusals: REFUSALS,
    mutants: NATIVE_MUTANTS,
    modules: ["skin", "pass"],
  })
  nativeChecks(helpers)
  fewChecks(helpers)
  browserChecks(helpers)
}
