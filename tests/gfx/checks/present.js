// WP101 S1b's checks: gfxPresentPixels lends a caller-owned buffer to the
// runner, natively and on a nish/page/gfx page, at any size up to the
// window's device pixels, past GFX_FRAMEBUFFER's 960x540, with no copy into
// GFX_FRAMEBUFFER; a buffer one column wider or one row taller than the
// window is refused. tests/gfx/present-lend.ts runs offscreen natively and
// tests/gfx/present-web.ts in headless Chromium at a device pixel ratio of 2.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { demoKit } from "../demo-kit.js"
import { gfxPrefix } from "./game.js"

// What tests/gfx/present-lend.ts prints, each line with the rule it holds.
const LEND_LINES = [
  [
    "a 1280x720 buffer of the game's own is lent to a 1280x720 window, past 960x540, and reads back pixel for pixel",
    "lend presented true lent true far true named true",
  ],
  [
    "a buffer one column wider or one row taller than the window is refused",
    "lend wider refused true taller refused true",
  ],
  [
    "a lent buffer is never copied into GFX_FRAMEBUFFER, which keeps the sentinel written before it",
    "lend framebuffer untouched true",
  ],
]

/** tests/gfx/present-lend.ts natively and offscreen, read back. */
const nativeChecks = (helpers, kit) => {
  const { check, skip, shown, root } = helpers
  const prefix = gfxPrefix(root)
  if (prefix === null) {
    skip(
      "gfx: SDL3 and wgpu-native are not installed, so a lent frame is not drawn: run scripts/fetch-gfx.sh"
    )
    return
  }
  const { exe, result } = kit.link(path.join("tests", "gfx", "present-lend.ts"), { NISH_GFX_PREFIX: prefix })
  const run = exe === null ? result : kit.run(exe)
  if (exe !== null && run.status === 77) {
    skip(`gfx: no GPU adapter answered (${run.stderr.trim()}), so a lent frame is not drawn`)
    return
  }
  check("gfx: tests/gfx/present-lend.ts links and runs to 0", run.status === 0, shown(run))
  const got = run.stdout.split("\n")
  for (const [rule, line] of LEND_LINES) {
    check(`gfx: nish/gfx native lend: ${rule}`, got.includes(line), `want ${line}\n${run.stdout}`)
  }
}

/**
 * tests/gfx/present-sides.ts, which needs no GPU: a side past GFX_LENT_SIDE
 * is refused before the sides are multiplied. Without that refusal the
 * product can overflow, so the link itself fails on the panic site.
 */
const sideChecks = (helpers, kit) => {
  const { check, shown } = helpers
  const { exe, result } = kit.link(path.join("tests", "gfx", "present-sides.ts"))
  const run = exe === null ? result : kit.run(exe)
  check(
    "gfx: nish/gfx/framebuffer refuses a side past 16384 (46341 by 46341, 16385 by 1, 1 by 16385) before it multiplies the sides",
    run.status === 0 && run.stdout.split("\n").includes("sides refused true true true"),
    shown(run)
  )
}

/** The `0xRRGGBB` colour tests/gfx/present-web.ts paints at column `x` and row `y`, as RGBA bytes. */
const named = (x, y) => [x & 255, y & 255, (((x >> 8) & 15) << 4) | ((y >> 8) & 15), 255]

/**
 * tests/gfx/present-web.ts for wasm32, started by nish/page/gfx in headless
 * Chromium at a deviceScaleFactor of 2 on a canvas laid out at 500 by 300
 * CSS pixels: a window of 1000 by 600 device pixels.
 */
const pageChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang") || !(has("wasm-ld") || has("wasm-ld-18"))) {
    skip("gfx: clang or wasm-ld not on PATH, so tests/gfx/present-web.ts is not built")
    return
  }
  const dir = path.join(buildDir, "gfx-present-web")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const compiled = spawnSync(
    nish,
    [
      path.join("tests", "gfx", "present-web.ts"),
      "--target",
      "wasm32",
      "--emit-dts",
      path.join(dir, "main.d.ts"),
      "-o",
      `${dir}${path.sep}`,
    ],
    { cwd: root, encoding: "utf8" }
  )
  const lls = compiled.status === 0 ? fs.readdirSync(dir).filter((f) => f.endsWith(".ll")) : []
  const linked =
    compiled.status === 0
      ? spawnSync(
          "bash",
          [
            path.join(root, "scripts", "build.sh"),
            ...lls.map((f) => path.join(dir, f)),
            path.join(root, "runtime", "runtime-wasm.c"),
            "-o",
            path.join(dir, "main.wasm"),
            "--profile",
            "wasm-host",
          ],
          { cwd: root, encoding: "utf8" }
        )
      : compiled
  check(
    "gfx: tests/gfx/present-web.ts builds for wasm32 with its loader",
    linked.status === 0 && fs.existsSync(path.join(dir, "main.wasm")),
    shown(linked)
  )
  if (linked.status !== 0) {
    return
  }
  const read = spawnSync(
    process.execPath,
    [
      path.join(root, "tests", "gfx", "chromium.js"),
      dir,
      "--gfx",
      "--after",
      "checked",
      "--scale",
      "2",
      "--box",
      "500x300",
    ],
    { cwd: root, encoding: "utf8", timeout: 180000, maxBuffer: 128 * 1024 * 1024 }
  )
  let answer = null
  try {
    answer = JSON.parse(read.stdout)
  } catch {
    answer = { error: shown(read) }
  }
  if (answer.skip !== undefined) {
    skip(`gfx: ${answer.skip}, so a lent frame is not drawn in a page`)
    return
  }
  if (answer.adapter === false) {
    skip("gfx: no GPU adapter answered (Chromium's WebGPU), so a lent frame is not drawn in a page")
    return
  }
  const pixels = answer.pixels ?? []
  const detail = JSON.stringify({ ...answer, pixels: pixels.length })
  // Each digit counts the frames drawn at 1000 by 600 that saw one thing:
  // all six equal and at least 1 is every frame seeing all of them.
  const counts = String(answer.answered ?? "").split("")
  check(
    "gfx: nish/page/gfx lends a 1000x600 buffer to a 1000x600 window, refuses one a column wider or a row taller, and never copies it into GFX_FRAMEBUFFER",
    answer.error === undefined &&
      answer.width === 1000 &&
      answer.height === 600 &&
      counts.length === 6 &&
      counts[0] !== "0" &&
      counts.every((c) => c === counts[0]) &&
      (answer.errors ?? []).length === 0 &&
      (answer.failures ?? []).length === 0,
    detail
  )
  let wrong = pixels.length === 1000 * 600 * 4 ? 0 : -1
  let first = ""
  for (let y = 0, at = 0; y < 600 && wrong >= 0; y++) {
    for (let x = 0; x < 1000; x++, at += 4) {
      const want = named(x, y)
      if (want.some((v, i) => pixels[at + i] !== v)) {
        if (wrong === 0) {
          first = `(${x}, ${y}) = ${pixels.slice(at, at + 4).join(",")}`
        }
        wrong++
      }
    }
  }
  check(
    "gfx: nish/page/gfx shows every one of the 1000 by 600 pixels of a lent buffer, one to one",
    wrong === 0,
    `${wrong} wrong, first ${first}; ${detail}`
  )
}

/**
 * The page's own module is std's, not `ffi`: a `--deterministic` page build of
 * tests/gfx/`program` compiles (src/analysis/attributes.ts
 * `pageModuleFunction`), as the gallery's demos are built.
 */
export const deterministicBuild = ({ check, shown, nish, root, buildDir }, { program, out, name }) => {
  const dir = path.join(buildDir, out)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const source = path.join("tests", "gfx", program)
  const flags = ["--target", "wasm32", "--deterministic", "--deny", "ffi"]
  const compiled = spawnSync(nish, [source, ...flags, "-o", `${dir}${path.sep}`], {
    cwd: root,
    encoding: "utf8",
  })
  check(name, compiled.status === 0, shown(compiled))
}

/** WP101 S1b: `runGfxChecks` calls this with tests/run.js's helpers. */
// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default (helpers) => {
  const kit = demoKit(helpers, "present.js")
  sideChecks(helpers, kit)
  nativeChecks(helpers, kit)
  kit.done()
  deterministicBuild(helpers, {
    program: "present-web.ts",
    out: "gfx-present-deterministic",
    name: "gfx: tests/gfx/present-web.ts builds for wasm32 under --deterministic --deny ffi: nish/gfx/page is no ffi",
  })
  pageChecks(helpers)
}
