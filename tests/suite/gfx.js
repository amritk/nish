/**
 * The graphics modules, their demos and the UI built on them.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { runGfxChecks } from "../gfx.js"
import { runGfxWindowsChecks } from "../gfx/windows.js"
import { writePngImages } from "./png-images.js"
import { decodePng, encodePng, PICTURES, readPictures } from "../ui-pixels/png.js"
import {
  HAS_CLANG,
  HAS_LLVM_AS,
  NISH,
  buildDir,
  casesDir,
  check,
  dealtHere,
  has,
  normaliseProducer,
  only,
  root,
  selects,
  shown,
  skip,
  spawnNish,
  stripHeader,
  picks,
} from "./harness.js"

export const gfxDemosSections = () => {
  // ---- gfx-demos: the gfx demos gallery (docs/wp89-gfx.md §20, §23) ----------------
  // examples/gfx/demos/build.mjs builds demos/, which is committed and which
  // the Cloudflare Worker in wrangler.jsonc serves at demos.nishlang.com.
  // tests/gfx-demos/check.mjs runs its --check and a tampered twin, checks that
  // the manifest and each card state the size the build printed, runs each
  // demo's module 120 frames in headless Chromium through nish/page/gfx and
  // reads a frame that must not be blank, runs each threaded demo (§21) on a
  // worker pool on an isolated page and on one thread on a page that is not,
  // starts a demo from the page's own card, plays the arena's card with a
  // stubbed gamepad (its rumble too) and two touches, loads the page with no WebGPU,
  // checks that demos/_headers isolates the page on its first load (and a page
  // served bare is not), and runs the page's service worker, printing a line
  // per check and one
  // `skip` line for each part a missing Chromium or adapter leaves unrun.
  if (dealtHere("gfxDemos")) {
    const res = spawnSync(process.execPath, [path.join(root, "tests", "gfx-demos", "check.mjs"), NISH], {
      cwd: root,
      encoding: "utf8",
    })
    // The count is pinned, as break-web's is: a check that goes missing is
    // caught. A skip leaves the browser's checks unrun; the fourteen before them,
    // each demo's own page and its twin, and the worker-stack pin, the two
    // left-out links (a lock's wait, a channel), the _headers rules and their
    // two twins, the service worker's and the
    // reload guard's after them, never need one.
    const GFX_DEMOS_CHECKS = 69
    const GFX_DEMOS_CHECKS_NO_BROWSER = 28
    const lines = res.stdout.split("\n")
    const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
    const skips = lines.filter((line) => line.startsWith("skip "))
    const counted = lines.find((line) => line.startsWith("checks: "))
    for (const line of skips) {
      skip(line.slice("skip ".length))
    }
    check(
      "gfx-demos: the checks ran to the end",
      res.status === 0 &&
        counted === `checks: ${results.length}` &&
        (skips.length === 0
          ? results.length === GFX_DEMOS_CHECKS
          : results.length >= GFX_DEMOS_CHECKS_NO_BROWSER && results.length < GFX_DEMOS_CHECKS),
      shown(res)
    )
    for (const line of results) {
      const ok = line.startsWith("ok ")
      const rest = ok ? line.slice(3) : line.slice(7)
      const tab = rest.indexOf("\t")
      check(
        `gfx-demos: ${(tab < 0 ? rest : rest.slice(0, tab)).replace(/^gfx-demos: /, "")}`,
        ok,
        tab < 0 ? "" : rest.slice(tab + 1)
      )
    }
  }
}

export const gfxSections = () => {
  if (dealtHere("gfx")) {
    runGfxChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir })
    runGfxWindowsChecks({ only, has, check, skip, shown, nish: NISH, root, buildDir })
  }
}

// `exp`, `sin` and `cos` are the C library's, and two libraries round them differently.
const PIXEL_LEVELS = 1
// That moves a pixel here and there. More than this many in one picture is the painter's own rounding.
const PIXELS_ROUNDED = 8

/** @returns {string} what is wrong with `got`, or "" when it is the picture in `file`. */
const pictureDiffers = (file, got) => {
  if (!fs.existsSync(file)) {
    return `there is no ${file}`
  }
  const want = decodePng(fs.readFileSync(file))
  if (want.width !== got.width || want.height !== got.height) {
    return `${got.width} by ${got.height} pixels, where the golden has ${want.width} by ${want.height}`
  }
  const off = []
  let rounded = 0
  for (let at = 0; at < want.rgb.length; at += 3) {
    const [a, b] = [want.rgb.subarray(at, at + 3), got.rgb.subarray(at, at + 3)]
    if (a.some((level, channel) => Math.abs(level - b[channel]) > PIXEL_LEVELS)) {
      const pixel = at / 3
      off.push(
        `(${pixel % want.width}, ${Math.floor(pixel / want.width)}) is ${b.toString("hex")}, not ${a.toString("hex")}`
      )
    } else if (!a.equals(b)) {
      rounded++
    }
  }
  if (off.length === 0 && rounded > PIXELS_ROUNDED) {
    return `${rounded} pixels differ by one level, where rounding explains ${PIXELS_ROUNDED}`
  }
  return off.length === 0 ? "" : `${off.length} pixels differ:\n${off.slice(0, 8).join("\n")}`
}

/**
 * The pictures of tests/ui-pixels: `pictures.ts` draws each one with
 * `std/ui/paint-cpu` and prints its pixels, and each has a PNG that it must match.
 */
const uiPixelChecks = () => {
  const at = path.join(root, "tests", "ui-pixels")
  const out = path.join(buildDir, "ui", "pixels")
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const printed = ["i32", "f64"].map((mode) => {
    const exe = path.join(out, `run-${mode}`)
    const built = spawnNish(
      [PICTURES, "-o", `${path.join(out, mode)}/`, "--link", exe, "--number-mode", mode],
      { cwd: root, encoding: "utf8", timeout: 300000 }
    )
    check(
      `ui_paint: the pictures compile in ${mode} mode with no performance warning`,
      built.status === 0 && !`${built.stdout}${built.stderr}`.includes("performance:"),
      shown(built)
    )
    if (built.status !== 0) {
      return null
    }
    const ran = spawnSync(exe, [], { cwd: root, encoding: "utf8", timeout: 120000 })
    check(`ui_paint: the pictures are drawn in ${mode} mode`, ran.status === 0, ran.stderr)
    return ran.status === 0 ? ran.stdout : null
  })
  const [narrow, wide] = printed
  if (narrow === null) {
    return
  }
  check(
    "ui_paint: both number modes draw the same pixels",
    narrow === wide,
    "the two runs print different text"
  )
  const pictures = readPictures(narrow)
  const files = () =>
    fs
      .readdirSync(at)
      .filter((file) => file.endsWith(".png"))
      .map((file) => file.slice(0, -4))
  if (process.env.UPDATE_GOLDENS) {
    for (const name of files().filter((file) => !pictures.has(file))) {
      fs.rmSync(path.join(at, `${name}.png`))
    }
    for (const [name, picture] of pictures) {
      // Left alone when it matches, so that another C library's rounding does not rewrite it.
      if (pictureDiffers(path.join(at, `${name}.png`), picture) !== "") {
        fs.writeFileSync(path.join(at, `${name}.png`), encodePng(picture))
      }
    }
  }
  for (const [name, picture] of pictures) {
    const differs = pictureDiffers(path.join(at, `${name}.png`), picture)
    check(
      `ui_paint: ${name} matches tests/ui-pixels/${name}.png (run with UPDATE_GOLDENS=1 to rewrite)`,
      differs === "",
      differs
    )
  }
  const undrawn = files().filter((name) => !pictures.has(name))
  check("ui_paint: every PNG has a picture", undrawn.length === 0, undrawn.join(", "))
}

/**
 * WP92 S11: `nish run nish/ui/import-tokens`, the standard library's program that writes a theme
 * module from a design token file, and how `nish run` takes the name of a module.
 */
const uiTokensProgramChecks = () => {
  if (!HAS_CLANG) {
    skip("ui_tokens_module: clang not on PATH, so the importer cannot be linked")
    return
  }
  const work = path.join(buildDir, "ui-tokens-module")
  fs.rmSync(work, { recursive: true, force: true })
  fs.mkdirSync(work, { recursive: true })
  const fixture = path.join(casesDir, "ui_tokens_module")
  const tokens = path.join(fixture, "tokens.json")
  const run = (args) =>
    spawnNish(["run", ...args], {
      cwd: work,
      encoding: "utf8",
      timeout: 300000,
      env: { ...process.env, XDG_CACHE_HOME: path.join(work, "cache") },
    })
  const importer = (args) => run(["nish/ui/import-tokens", ...args])
  const refusal = (label, res, status, words) =>
    check(
      `ui_tokens_module: ${label}`,
      res.status === status && res.stdout === "" && res.stderr.includes(words),
      shown(res)
    )

  const golden = path.join(fixture, "brand.ts")
  const printed = importer([tokens])
  if (process.env.UPDATE_GOLDENS && printed.status === 0) {
    fs.writeFileSync(golden, printed.stdout)
  }
  check(
    "ui_tokens_module: the importer writes brand.ts from tokens.json (run with UPDATE_GOLDENS=1 to rewrite)",
    printed.status === 0 && printed.stdout === fs.readFileSync(golden, "utf8"),
    shown(printed)
  )
  const written = importer([tokens, "-o", "theme.ts", "--name", "Night2"])
  const theme = path.join(work, "theme.ts")
  check(
    "ui_tokens_module: -o writes the module and --name names the theme",
    written.status === 0 &&
      written.stdout === "" &&
      fs.existsSync(theme) &&
      fs.readFileSync(theme, "utf8") === printed.stdout.replace("brandTheme", "night2Theme"),
    shown(written)
  )

  // The name goes into the module as code, so a name that is not one is refused, not escaped.
  for (const name of ["", "2night", "a-b", "a = 1; const b", "a\nb", "\u00e9t\u00e9", "a".repeat(65)]) {
    refusal(
      `--name ${JSON.stringify(name)} is refused`,
      importer([tokens, "-o", "named.ts", "--name", name]),
      2,
      "--name takes a letter and then letters and digits"
    )
  }
  fs.writeFileSync(path.join(work, "cycle.json"), '{ "a": { "$value": "{b}" }, "b": { "$value": "{a}" } }')
  fs.writeFileSync(
    path.join(work, "clear.json"),
    '{ "color": { "$type": "color", "surface": { "$value": { "colorSpace": "srgb", "components": [1, 1, 1], "alpha": 0.5 } } } }'
  )
  refusal("a cycle is refused", importer(["cycle.json", "-o", "named.ts"]), 1, "import-tokens: ")
  refusal(
    "a theme colour with alpha is refused",
    importer(["clear.json", "-o", "named.ts"]),
    1,
    "color.surface"
  )
  refusal(
    "a missing token file is refused",
    importer(["none.json", "-o", "named.ts"]),
    1,
    "cannot read the token file"
  )
  check(
    "ui_tokens_module: a refusal writes no module",
    !fs.existsSync(path.join(work, "named.ts")),
    "named.ts was written"
  )
  refusal(
    "an output that cannot be written is an error",
    importer([tokens, "-o", path.join("none", "theme.ts")]),
    1,
    "cannot write the module"
  )
  refusal("no token file is a usage error", importer([]), 2, "tokens.json")

  // The path of the token file has a link in it, so the two names differ and the file is one.
  const source = path.join(work, "source.json")
  fs.copyFileSync(tokens, source)
  fs.symlinkSync("source.json", path.join(work, "linked.json"))
  refusal(
    "-o does not replace the token file",
    importer(["linked.json", "-o", "source.json"]),
    1,
    "the module would replace the token file: name another file with -o"
  )
  check(
    "ui_tokens_module: and the token file is as it was",
    fs.readFileSync(source, "utf8") === fs.readFileSync(tokens, "utf8"),
    "source.json was written"
  )
  const many = Array.from({ length: 200 }, (_, i) => `"t${i}": { "$value": 1 }`).join(", ")
  fs.writeFileSync(
    path.join(work, "wide.json"),
    `{ "g": { "$type": "number", "$deprecated": "${"x".repeat(100000)}", ${many} } }`
  )
  refusal(
    "a module of more than 16 MiB is refused",
    importer(["wide.json", "-o", "named.ts"]),
    1,
    "the module would be over 16777216 bytes"
  )

  // A name with `..` or an empty part would reach a file beside the library, or one of it by two names.
  for (const name of [
    "nish/ui/import-token",
    "nish/",
    "nish/../compile",
    "nish/../src/compile",
    "nish/ui/../ui/import-tokens",
    "nish//ui/import-tokens",
  ]) {
    refusal(
      `\`nish run ${name}\` is refused, and the modules are listed`,
      run([name]),
      2,
      `run: \`${name}\` is not a file here or a module of the standard library (it has: `
    )
  }
  refusal(
    "`nish run` of a module with no `main` is refused",
    run(["nish/ui/theme"]),
    1,
    "run: `nish/ui/theme` is a library module to import, not a program: it has no `main`"
  )
  fs.mkdirSync(path.join(work, "nish", "ui"), { recursive: true })
  fs.writeFileSync(
    path.join(work, "nish", "ui", "import-tokens"),
    'export const main = (): i32 => {\n  console.log("the file here")\n  return 0\n}\n'
  )
  const local = importer([])
  check(
    "ui_tokens_module: a path that exists is the program, whatever module has its name",
    local.status === 0 && local.stdout === "the file here\n",
    shown(local)
  )
}

export const uiProgramsSections = () => {
  // --- WP92 S3, S4 and S6 to S9: std/ui/node, dirty, app, layout, paint, atlas, text, events, focus and controls, std/font and std/png ---
  // Each `tests/cases/ui_app_*/`, `ui_atlas_*/`, `ui_bind_*/`, `ui_editor_*/`, `ui_input_*/`, `ui_layout_*/`,
  // `ui_paint_*/`, `ui_scenario_*/`, `ui_scroll_*/`, `ui_text_*/`, `font_*/` and `png_*/` is one program, a directory
  // because it imports `nish/ui/node`, `nish/font/ttf` or `nish/png`. The entry's IR is pinned as `expected.ll`,
  // every module it brings in is given to llvm-as, and it prints the same in both
  // number modes, because a setter takes i32 pixels whatever a bare literal is. It
  // runs in the root, where a program finds `tests/fonts/` and the pictures in `build/test/png/`, and an `args` file beside
  // `main.ts` holds the flags a program needs, one a line.
  if (dealtHere("uiPrograms")) {
    const programs = fs
      .readdirSync(casesDir)
      .filter(
        (name) =>
          /^(ui_(app|atlas|bind|editor|input|layout|paint|scenario|scroll|text|tokens)|font|png)_/.test(
            name
          ) && fs.existsSync(path.join(casesDir, name, "main.ts"))
      )
      .filter((name) => !only || name.includes(only))
    if (
      !only ||
      "ui_app_ ui_atlas_ ui_bind_ ui_editor_ ui_input_ ui_layout_ ui_paint_ ui_scenario_ ui_scroll_ ui_text_ ui_tokens_ font_ png_".includes(
        only
      )
    ) {
      check("ui: there are bindings and scenarios to run", programs.length > 0, `none under ${casesDir}`)
    }
    if (selects("ui_paint")) {
      uiPixelChecks()
    }
    if (programs.includes("ui_tokens_module")) {
      uiTokensProgramChecks()
    }
    if (programs.some((name) => name.startsWith("png_"))) {
      writePngImages(path.join(buildDir, "png"))
    }
    for (const name of programs) {
      const at = path.join(casesDir, name)
      const out = path.join(buildDir, "ui", name)
      fs.rmSync(out, { recursive: true, force: true })
      fs.mkdirSync(out, { recursive: true })
      const argsFile = path.join(at, "args")
      const flags = fs.existsSync(argsFile)
        ? fs.readFileSync(argsFile, "utf8").split("\n").filter(Boolean)
        : []
      const run = (mode) => {
        const exe = path.join(out, `run-${mode}`)
        const ll = path.join(out, mode)
        const built = spawnNish(
          [path.join(at, "main.ts"), "-o", `${ll}/`, "--link", exe, "--number-mode", mode, ...flags],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
          }
        )
        check(`${name}: compiles and links in ${mode} mode`, built.status === 0, shown(built))
        check(
          `${name}: no performance warning in ${mode} mode`,
          built.status === 0 && !`${built.stdout}${built.stderr}`.includes("performance:"),
          shown(built)
        )
        if (built.status !== 0) {
          return null
        }
        if (HAS_LLVM_AS) {
          const refused = fs
            .readdirSync(ll, { recursive: true })
            .filter((file) => file.endsWith(".ll"))
            .map((file) => ({
              file,
              run: spawnSync("llvm-as", [path.join(ll, file), "-o", "/dev/null"], {
                encoding: "utf8",
                timeout: 60000,
              }),
            }))
            .filter((one) => one.run.status !== 0)
          check(
            `${name}: llvm-as accepts every module in ${mode} mode`,
            refused.length === 0,
            refused.map((one) => `${one.file}: ${shown(one.run)}`).join("\n")
          )
        } else if (selects("ui_") || programs.includes(name)) {
          skip(`${name}: llvm-as is not installed`)
        }
        return spawnSync(exe, [], { cwd: root, encoding: "utf8", timeout: 120000 })
      }
      const ran = run("i32")
      if (ran === null) {
        continue
      }
      const golden = path.join(at, "expected.ll")
      const ir = normaliseProducer(stripHeader(fs.readFileSync(path.join(out, "i32", "main.ll"), "utf8")))
      const wanted = path.join(at, "expected.out")
      if (process.env.UPDATE_GOLDENS) {
        fs.writeFileSync(golden, `${ir}\n`)
        if (ran.status === 0) {
          fs.writeFileSync(wanted, ran.stdout)
        }
      }
      check(
        `${name}: main.ll matches expected.ll (run with UPDATE_GOLDENS=1 to rewrite)`,
        fs.existsSync(golden) && fs.readFileSync(golden, "utf8").trim() === ir,
        `${golden} differs from ${path.join(out, "i32", "main.ll")}`
      )
      check(
        `${name}: exits 0 and prints expected.out`,
        ran.status === 0 && fs.existsSync(wanted) && ran.stdout === fs.readFileSync(wanted, "utf8"),
        shown(ran)
      )
      const wide = run("f64")
      if (wide !== null) {
        check(
          `${name}: prints the same in f64 mode`,
          wide.status === 0 && wide.stdout === ran.stdout,
          shown(wide)
        )
      }
    }
  }
}

export const gfxMat4AllocSections = () => {
  if (!picks("gfxMat4Alloc")) {
    return
  }
  // --- nish/gfx/mat4, quat, cull, ray, ease, noise and skin: no function allocates ---
  // Each of the seven says no function of it allocates on any path. This reads
  // each module's IR as the program of tests/link/ named beside it compiles it:
  // every `call` there must be an LLVM intrinsic, a function the module itself
  // defines, or one of the runtime's named for it below, so a call into the rest
  // of the runtime (an allocation is one) fails it, by name.
  //
  // What of the runtime each module may call. Those of ease and noise are
  // `Math.floor` and the constructor that hands it libm's: a rounding
  // instruction, and three stores into static storage (runtime/runtime-simd.c).
  const floor = ["nish_floor", "nish_round_init"]
  // skin is the one that calls its neighbours: three functions of mat4 and quat,
  // which the same loop reads, and pass's refusal, whose body is read below.
  const neighbours = ["nish.mat4Compose", "nish.mat4Invert", "nish.quatSlerp", "nish.gfxPassRefuse"]
  const programs = [
    ["gfx_math", { mat4: [], quat: [], cull: [], ray: [], ease: floor }],
    ["gfx_noise", { noise: floor }],
    ["gfx_skin", { skin: neighbours }],
  ]
  for (const [program, allowed] of programs) {
    if (only && !"gfx_mat4_alloc".includes(only) && only !== program) {
      continue
    }
    const dir = path.join(buildDir, "gfx_mat4_alloc", program) + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", program, "main.ts"), "--deny-panics", "-o", dir],
      {
        cwd: root,
        encoding: "utf8",
      }
    )
    for (const [module, runtime] of Object.entries(allowed)) {
      const ll = path.join(dir, `${module}.ll`)
      const ir = built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
      const defined = new Set([...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\(/gm)].map((m) => m[1]))
      const called = [...new Set([...ir.matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)].map((m) => m[1]))]
      const outside = called.filter(
        (name) => !name.startsWith("llvm.") && !defined.has(name) && !runtime.includes(name)
      )
      // The source's own exported functions, so one added to the module is named here.
      const source = fs.readFileSync(path.join(root, "std", "gfx", `${module}.ts`), "utf8")
      const exported = [...source.matchAll(/^export const (\w+) = \(/gm)].map((m) => m[1])
      const missing = exported.filter((name) => !defined.has(`nish.${name}`))
      check(
        `nish/gfx/${module}: no function allocates`,
        ir !== "" && exported.length > 0 && missing.length === 0 && called.length > 0 && outside.length === 0,
        ir === ""
          ? shown(built)
          : `${exported.length} exports; not defined in ${module}.ll: ${missing.join(", ") || "none"}; calls that leave the module: ${outside.join(", ") || "none"}`
      )
    }
    if (program === "gfx_skin") {
      const ll = path.join(dir, "pass.ll")
      const ir = built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
      const body = /^define [^\n]*@nish\.gfxPassRefuse\([\s\S]*?^}/m.exec(ir)?.[0] ?? ""
      check(
        "nish/gfx/pass: the refusal nish/gfx/skin answers with calls nothing",
        body !== "" && !/\bcall\b/.test(body),
        body || shown(built)
      )
    }
  }
  // --- nish/sound/parts: only a constructor allocates ---
  // A game calls these parts for every block it plays, so std/sound/parts.ts says a
  // part sets its memory aside when it is made and nothing allocates after that.
  // This reads the module's IR as tests/link/sound_parts compiles it: outside the
  // constructors, a call may reach an LLVM intrinsic, `nish_floor` and the start-up
  // call that picks its routine (`nish_round_init`), or a function of
  // the module that is not a constructor, `silence` (which makes a cleared array for
  // one) or the inlined allocator.
  if (!only || "sound_parts_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_parts_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_parts", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const ll = path.join(dir, "parts.ll")
    const ir = built.status === 0 && fs.existsSync(ll) ? fs.readFileSync(ll, "utf8") : ""
    const allocates = (name) =>
      /\.constructor$/.test(name) || ["nish.silence", "nish_alloc_struct"].includes(name)
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const plays = [...bodies.keys()].filter((name) => !allocates(name))
    const outside = plays.flatMap((name) =>
      [...bodies.get(name).matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)]
        .map((m) => m[1])
        .filter(
          (to) =>
            !to.startsWith("llvm.") &&
            !["nish_floor", "nish_round_init"].includes(to) &&
            (allocates(to) || !bodies.has(to))
        )
        .map((to) => `${name} calls ${to}`)
    )
    // Every method and function the module exports has to have been read.
    const source = fs.readFileSync(path.join(root, "std", "sound", "parts.ts"), "utf8")
    const wanted = []
    let owner = ""
    for (const line of source.split("\n")) {
      owner = /^export class (\w+)/.exec(line)?.[1] ?? (line === "}" ? "" : owner)
      const method = /^ {2}(\w+)\(/.exec(line)?.[1]
      const plain = /^export const (\w+) = \(/.exec(line)?.[1]
      if (owner !== "" && method !== undefined && method !== "constructor") {
        wanted.push(`nish.${owner}.${method}`)
      } else if (plain !== undefined) {
        wanted.push(`nish.${plain}`)
      }
    }
    const missing = wanted.filter((name) => !plays.includes(name))
    check(
      "nish/sound/parts: only a constructor allocates",
      ir !== "" && wanted.length >= 37 && missing.length === 0 && outside.length === 0,
      ir === ""
        ? shown(built)
        : `${wanted.length} read; not defined in parts.ll: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
    )
  }
  // --- nish/sound/ears-measured: the table without its download ---
  // Its size, its symmetry and its delays.
  if (!only || "sound_mixer_ears".includes(only)) {
    const run = spawnSync(process.execPath, [path.join(root, "tests", "sound", "ear-table.mjs"), "--check"], {
      encoding: "utf8",
    })
    check("nish/sound/ears-measured: the table is whole", run.status === 0, shown(run))
  }
  // --- nish/sound/mixer: only set-up allocates ---
  // The same reading of the mixer and its ears, whose bodies are taken together
  // because one calls the other. `add` and `addLoop` are set-up and still only copy
  // into the bank, so no method of `SoundWorld` or `Ear` may reach the allocator.
  if (!only || "sound_mixer_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_mixer_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_mixer", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const units = ["mixer", "ears", "room"].map((name) => path.join(dir, `${name}.ll`))
    const ready = built.status === 0 && units.every((ll) => fs.existsSync(ll))
    const bodies = new Map(
      units.flatMap((ll) =>
        [
          ...(ready ? fs.readFileSync(ll, "utf8") : "").matchAll(
            /^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm
          ),
        ].map((m) => [m[1], m[0]])
      )
    )
    const quiet = ["nish_floor", "nish_round_init"]
    // Walk from every exported method to all that it reaches.
    const wanted = ["mixer", "ears", "room"].flatMap((name) => {
      let owner = ""
      return fs
        .readFileSync(path.join(root, "std", "sound", `${name}.ts`), "utf8")
        .split("\n")
        .flatMap((line) => {
          owner = /^export class (\w+)/.exec(line)?.[1] ?? (line === "}" ? "" : owner)
          const method = /^ {2}(\w+)\(/.exec(line)?.[1]
          return owner === "" || method === undefined || method === "constructor"
            ? []
            : [`nish.${owner}.${method}`]
        })
    })
    const reached = new Set(wanted)
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (to.startsWith("llvm.") || quiet.includes(to)) {
          continue
        }
        if (to === "nish_alloc_struct" || !bodies.has(to)) {
          outside.push(`${name} calls ${to}`)
        } else {
          reached.add(to)
        }
      }
    }
    const missing = wanted.filter((name) => !bodies.has(name))
    check(
      "nish/sound/mixer: only set-up allocates",
      ready && wanted.length >= 29 && missing.length === 0 && outside.length === 0,
      ready
        ? `${wanted.length} read; not defined: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }

  // --- nish/sound/foley: a walker allocates nothing once it is made ---
  // A game calls `moved` every frame and `next` at every step, so std/sound/foley.ts
  // says neither allocates. This follows every call they make through the module's IR
  // and `nish/random`'s, as tests/link/sound_foley compiles them, and fails on one
  // that leaves both and is not an LLVM intrinsic, `nish_floor` or its start-up call.
  if (!only || "sound_foley_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_foley_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_foley", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const units = ["foley.ll", "random.ll"].map((name) => path.join(dir, name))
    const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
    const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const starts = ["nish.Footsteps.moved", "nish.Footsteps.next"]
    const reached = new Set(starts)
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (to.startsWith("llvm.") || ["nish_floor", "nish_round_init"].includes(to)) {
          continue
        }
        // The inlined allocator is defined in the module, so it is named here.
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    const missing = starts.filter((name) => !bodies.has(name))
    check(
      "nish/sound/foley: Footsteps.moved and next allocate nothing",
      read && missing.length === 0 && outside.length === 0,
      read
        ? `${reached.size} read; not defined in foley.ll: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }

  // --- nish/sound/guns: firing a loaded gun allocates nothing ---
  // A game calls `shotInWorld` while it plays, so std/sound/guns.ts says it does
  // not allocate. This follows every call it makes through the IR of the module
  // and of the mixer, as the two above do.
  if (!only || "sound_guns_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_guns_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_guns", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const units = ["guns.ll", "mixer.ll"].map((name) => path.join(dir, name))
    const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
    const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const reached = new Set(["nish.shotInWorld"])
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (to.startsWith("llvm.") || ["nish_floor", "nish_round_init"].includes(to)) {
          continue
        }
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    // It starts a voice in the mixer, so a walk that never left guns.ll read too little.
    const world = [...reached].some((name) => name.startsWith("nish.SoundWorld."))
    check(
      "nish/sound/guns: shotInWorld allocates nothing",
      read && bodies.has("nish.shotInWorld") && world && outside.length === 0,
      read ? `${[...reached].join(", ")} read; ${outside.join(", ") || "no call allocates"}` : shown(built)
    )
  }

  // --- nish/sound/ambience: a bed allocates nothing once it is made ---
  // A game fills every bed every frame, so std/sound/ambience.ts says that only a
  // constructor allocates. This follows every call its public methods and `feed` make
  // through the IR of the modules it is made of, as tests/link/sound_ambience compiles
  // them, and fails on one that reaches the allocator or leaves for anything but an
  // LLVM intrinsic, `nish_floor` or its start-up call.
  if (!only || "sound_ambience_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_ambience_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_ambience", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const units = ["ambience.ll", "parts.ll", "mixer.ll", "ears.ll", "random.ll"].map((name) =>
      path.join(dir, name)
    )
    const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
    const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    // Every public method of every exported class, so a bed added later is read too.
    let owner = ""
    const starts = fs
      .readFileSync(path.join(root, "std", "sound", "ambience.ts"), "utf8")
      .split("\n")
      .flatMap((line) => {
        owner = /^export class (\w+)/.exec(line)?.[1] ?? (line === "}" ? "" : owner)
        const method = /^ {2}(\w+)\(/.exec(line)?.[1]
        return owner === "" || method === undefined || method === "constructor"
          ? []
          : [`nish.${owner}.${method}`]
      })
    // `feed` is one function for each kind of bed it was called with.
    const feeds = [...bodies.keys()].filter((name) => /\bfeed\b/.test(name))
    const reached = new Set([...starts, ...feeds])
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (to.startsWith("llvm.") || ["nish_floor", "nish_round_init"].includes(to)) {
          continue
        }
        // The inlined allocator is defined in the module, so it is named here.
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    const missing = starts.filter((name) => !bodies.has(name))
    check(
      "nish/sound/ambience: only a constructor allocates",
      read && starts.length >= 17 && feeds.length > 0 && missing.length === 0 && outside.length === 0,
      read
        ? `${reached.size} read, ${feeds.length} of them feed; not defined: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }

  // --- nish/gfx/curve: reading a made curve allocates nothing ---
  // A game calls `curveAt` and `curveAlong` every frame, so std/gfx/curve.ts says
  // neither allocates. This follows every call they make through the module's IR, as
  // tests/link/gfx_curve compiles it, and fails on one that leaves it for anything
  // but an LLVM intrinsic, `nish_floor` or its start-up call.
  if (!only || "gfx_curve_alloc".includes(only)) {
    const dir = path.join(buildDir, "gfx_curve_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "gfx_curve", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const unit = path.join(dir, "curve.ll")
    const read = built.status === 0 && fs.existsSync(unit)
    const ir = read ? fs.readFileSync(unit, "utf8") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const starts = ["nish.curveAt", "nish.curveAlong"]
    const reached = new Set(starts)
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (to.startsWith("llvm.") || ["nish_floor", "nish_round_init"].includes(to)) {
          continue
        }
        // The inlined allocator is defined in the module, so it is named here.
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    const missing = starts.filter((name) => !bodies.has(name))
    check(
      "nish/gfx/curve: curveAt and curveAlong allocate nothing",
      read && missing.length === 0 && outside.length === 0,
      read
        ? `${reached.size} read; not defined in curve.ll: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }

  // --- examples/sound/wav.ts writes every sound it names, and refuses what it cannot ---
  // It is the way to hear a sound outside a game, and it writes files, so the
  // smoke suite skips it. Every name it prints is written here, and each file is
  // read back: its header, its length, and samples that are not silence.
  if (!only || "sound_wav".includes(only)) {
    if (!HAS_CLANG) {
      skip("examples/sound/wav.ts: every sound is written", "clang not found")
    } else {
      const dir = path.join(buildDir, "sound_wav")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const exe = path.join(dir, "wav")
      const built = spawnNish([path.join(root, "examples", "sound", "wav.ts"), "--link", exe], {
        cwd: root,
        encoding: "utf8",
      })
      const wav = (...args) => spawnSync(exe, args, { cwd: dir, encoding: "utf8" })
      const list = built.status === 0 ? wav() : built
      const names = list.status === 0 ? list.stdout.trim().split("\n").slice(1) : []
      const file = path.join(dir, "out.wav")
      const written = new Map()
      /** What is wrong with the file one name writes, or "" for a good one. */
      const faultOf = (name) => {
        fs.rmSync(file, { force: true })
        const ran = wav(name, file, "3")
        if (ran.status !== 0 || !fs.existsSync(file)) {
          return `${name}: exit ${ran.status} ${ran.stderr}`
        }
        const bytes = fs.readFileSync(file)
        if (bytes.length < 46) {
          return `${name}: ${bytes.length} bytes`
        }
        const head = [
          bytes.toString("latin1", 0, 4) === "RIFF",
          bytes.readUInt32LE(4) === bytes.length - 8,
          bytes.toString("latin1", 8, 16) === "WAVEfmt ",
          bytes.readUInt32LE(16) === 16,
          bytes.readUInt16LE(20) === 1,
          bytes.readUInt16LE(22) === 1,
          bytes.readUInt32LE(24) === 48000,
          bytes.readUInt32LE(28) === 96000,
          bytes.readUInt16LE(32) === 2,
          bytes.readUInt16LE(34) === 16,
          bytes.toString("latin1", 36, 40) === "data",
          bytes.readUInt32LE(40) === bytes.length - 44,
        ]
        const data = bytes.subarray(44)
        const loud = data.some((byte) => byte !== 0)
        // The beep and the waves have no seed, so two equal files are one sound
        // under two names.
        const print = data.toString("latin1")
        const same = written.get(print)
        written.set(print, name)
        if (same !== undefined) {
          return `${name}: the sound of ${same}`
        }
        return head.every(Boolean) && loud
          ? ""
          : `${name}: header ${head.map(Number).join("")}, ${loud ? "sound" : "silence"}`
      }
      const faults = names.map(faultOf).filter((fault) => fault !== "")
      check(
        "examples/sound/wav.ts: every sound it names is written as a WAV file",
        names.length >= 143 && new Set(names).size === names.length && faults.length === 0,
        `${names.length} names; ${faults.join("; ") || shown(list)}`
      )
      // The tool lists each enum by hand, so a sound added to one is missed unless
      // the names are counted against the library.
      const uncounted = [
        ["guns", "Gun", ["", "suppressed-", "far-", "indoor-"]],
        ["guns", "Handling", ["gun-"]],
        ["guns", "Grenade", ["grenade-"]],
        ["guns", "Bomb", ["bomb-"]],
        ["foley", "Surface", ["walk-", "run-", "crouch-", "jump-", "land-"]],
        ["foley", "Gait", [""], "-concrete"],
        ["foley", "Material", ["impact-", "scrape-", "shatter-"]],
        ["effects", "Start", ["effect-"]],
      ].flatMap(([module, name, prefixes, suffix = ""]) => {
        const source = fs.readFileSync(path.join(root, "std", "sound", `${module}.ts`), "utf8")
        const body = new RegExp(`^export enum ${name} \\{\\n([^}]*)^\\}`, "m").exec(source)?.[1] ?? ""
        const members = [...body.matchAll(/^ {2}(\w+)( = \d+)?,$/gm)].map(([, member]) =>
          member.replace(/(?!^)[A-Z]/g, "-$&").toLowerCase()
        )
        const missing = members.flatMap((member) =>
          prefixes.map((prefix) => prefix + member + suffix).filter((sound) => !names.includes(sound))
        )
        return members.length === 0 ? [`no ${name} in std/sound/${module}.ts`] : missing
      })
      check(
        "examples/sound/wav.ts: every gun, step, material and effect of the library has a name",
        uncounted.length === 0,
        uncounted.join("; ")
      )
      // The tool matches each name to an enum member by its place in two lists, so
      // a swap in one gives a sound the wrong name. The lengths, in seconds, tell.
      const lengths = {
        "gun-dry-fire": 0.12,
        "gun-magazine-out": 0.35,
        "gun-magazine-in": 0.4,
        "gun-bolt": 0.8,
        "gun-slide": 0.4,
        "gun-pump": 0.5,
        "gun-draw": 0.5,
        "gun-casing": 0.7,
        "gun-shell": 0.5,
        "grenade-explosive": 2.5,
        "grenade-flash": 1.5,
        "grenade-ringing": 5,
        "grenade-smoke": 6,
        "bomb-beep": 0.12,
        "bomb-plant": 1.5,
        "bomb-defuse": 1.5,
        "bomb-blast": 4,
        "bullet-crack": 0.15,
        "bullet-whiz": 0.3,
        "bullet-ricochet": 0.8,
      }
      /** The samples `wav` writes for a name and a seed, or none when it writes no file. */
      const samplesOf = (...args) => {
        fs.rmSync(file, { force: true })
        wav(args[0], file, ...args.slice(1))
        return fs.existsSync(file) ? fs.readFileSync(file).subarray(44) : Buffer.alloc(0)
      }
      const misnamed = Object.entries(lengths).flatMap(([name, seconds]) => {
        const got = samplesOf(name).length / 2 / 48000
        return Math.abs(got - seconds) < 0.001 ? [] : [`${name}: ${got} s, not ${seconds}`]
      })
      check(
        "examples/sound/wav.ts: a gun's, a grenade's and a bomb's sounds are as long as the ones they are named after",
        misnamed.length === 0,
        misnamed.join("; ")
      )
      const seeded = [
        "rifle",
        "gun-bolt",
        "grenade-flash",
        "bomb-blast",
        "bullet-whiz",
        "walk-gravel",
        "impact-glass",
      ]
      const deaf = seeded.filter((name) => {
        const first = samplesOf(name)
        return first.length === 0 || !first.equals(samplesOf(name, "1")) || first.equals(samplesOf(name, "7"))
      })
      check(
        "examples/sound/wav.ts: the seed picks the take, and is 1 when there is none",
        deaf.length === 0,
        `the seed does nothing for ${deaf.join(", ")}`
      )
      // A triangle wave at 440 Hz moves a little with each sample. Bytes in the
      // wrong order, or samples that wrapped, jump across the whole range.
      wav("synth-triangle", file)
      const bytes = fs.existsSync(file) ? fs.readFileSync(file) : Buffer.alloc(0)
      const wave = Array.from({ length: Math.max((bytes.length - 44) >> 1, 0) }, (_, i) =>
        bytes.readInt16LE(44 + i * 2)
      )
      const peak = wave.reduce((most, x) => Math.max(most, Math.abs(x)), 0)
      const jump = wave.reduce((most, x, i) => (i === 0 ? 0 : Math.max(most, Math.abs(x - wave[i - 1]))), 0)
      check(
        "examples/sound/wav.ts: the samples of a wave are written in order and to scale",
        wave.length === 24000 && peak > 14000 && peak < 16500 && jump < 700,
        `${wave.length} samples, peak ${peak}, largest step ${jump}`
      )
      // Each row: the arguments, and the exit status the file's header gives them.
      const refused = [
        [["no-such-sound", file], 2],
        [["rifle"], 2],
        [["rifle", file, "x"], 2],
        [["rifle", file, ""], 2],
        [["rifle", file, " "], 2],
        [["rifle", file, "7 "], 2],
        [["rifle", file, "1.5"], 2],
        [["rifle", file, "0x7"], 2],
        [["rifle", file, "-"], 2],
        [["rifle", file, "-7"], 0],
        [["rifle", file, "99999999999"], 2],
        [["rifle", path.join(dir, "missing", "out.wav")], 1],
      ].map(([args, want]) => [args.join(" "), want, built.status === 0 ? wav(...args).status : null])
      check(
        "examples/sound/wav.ts: a bad name, seed or path, or none, has its documented exit status",
        refused.every(([, want, got]) => got === want),
        refused.map(([args, want, got]) => `${args}: exit ${got}, want ${want}`).join("; ")
      )
    }
  }

  // --- nish/sound/music: only set-up allocates ---
  // A game calls `update` every frame and the rest whenever something happens, so
  // std/sound/music.ts says nothing after `new Music` allocates. This follows every call
  // they make, through the mixer as well, as tests/link/sound_music compiles them.
  if (!only || "sound_music_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_music_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_music", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    // The test has an `instruments.ts` of its own, so the library's gets the longer name.
    const units = ["music.ll", "std_sound_instruments.ll", "mixer.ll", "ears.ll", "parts.ll"].map((name) =>
      path.join(dir, name)
    )
    const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
    const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const calls = ["update", "play", "goTo", "stop", "fade", "sting", "section", "bar", "beat"]
    const starts = calls.map((name) => `nish.Music.${name}`)
    const reached = new Set(starts)
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        // `nish_str_eq` compares two names and makes nothing.
        if (to.startsWith("llvm.") || ["nish_floor", "nish_round_init", "nish_str_eq"].includes(to)) {
          continue
        }
        // The inlined allocator is defined in the module, so it is named here.
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    const missing = starts.filter((name) => !bodies.has(name))
    check(
      "nish/sound/music: only set-up allocates",
      read && missing.length === 0 && outside.length === 0,
      read
        ? `${reached.size} read; not defined in music.ll: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }

  // --- nish/sound/compose: only set-up allocates ---
  // The bars are written while the game plays, so what is said of `Music` above holds
  // for a composer and its player too. This follows their calls in the same way.
  // It stops at `Bar.add`, which allocates only for a note past the room a bar has:
  // tests/link/sound_compose/bars.ts checks that no bar goes past its room, when the
  // score is made for as many beats as the composer.
  if (!only || "sound_compose_alloc".includes(only)) {
    const dir = path.join(buildDir, "sound_compose_alloc") + path.sep
    fs.rmSync(dir, { recursive: true, force: true })
    const built = spawnNish(
      [path.join(root, "tests", "link", "sound_compose", "main.ts"), "--deny-panics", "-o", dir],
      { cwd: root, encoding: "utf8" }
    )
    const units = ["compose.ll", "music.ll", "instruments.ll", "mixer.ll", "ears.ll", "parts.ll"].map(
      (name) => path.join(dir, name)
    )
    const read = built.status === 0 && units.every((unit) => fs.existsSync(unit))
    const ir = read ? units.map((unit) => fs.readFileSync(unit, "utf8")).join("\n") : ""
    const bodies = new Map(
      [...ir.matchAll(/^define [^@]*@"?([\w.$]+)"?\([\s\S]*?^\}/gm)].map((m) => [m[1], m[0]])
    )
    const starts = [
      ...["write", "setTension", "setMood", "tension", "mood", "tempo", "inKey"].map(
        (name) => `Composer.${name}`
      ),
      ...["update", "play", "stop", "playing", "beat", "fade"].map((name) => `EndlessMusic.${name}`),
    ].map((name) => `nish.${name}`)
    const reached = new Set(starts)
    const outside = []
    for (const name of reached) {
      for (const [, to] of (bodies.get(name) ?? "").matchAll(/\bcall\b[^@\n]*@"?([\w.$]+)"?\(/g)) {
        if (
          to.startsWith("llvm.") ||
          ["nish_floor", "nish_round_init", "nish_str_eq", "nish.Bar.add"].includes(to)
        ) {
          continue
        }
        if (bodies.has(to) && !/\.constructor$/.test(to) && !to.startsWith("nish_alloc")) {
          reached.add(to)
        } else {
          outside.push(`${name} calls ${to}`)
        }
      }
    }
    const missing = starts.filter((name) => !bodies.has(name))
    check(
      "nish/sound/compose: only set-up allocates",
      read && missing.length === 0 && outside.length === 0,
      read
        ? `${reached.size} read; not defined in compose.ll: ${missing.join(", ") || "none"}; ${outside.join(", ") || "no call allocates"}`
        : shown(built)
    )
  }
}

export const gfxPageScopeSections = () => {
  if (!picks("gfxPageScope")) {
    return
  }
  // --- the security scope sees nish/page/gfx's files and the parts table (WP111 S15) ---
  if (selects("gfx-page-scope")) {
    const files = [
      "runtime/page-gfx.mjs",
      "runtime/page-gfx-advice.mjs",
      "runtime/page-gfx-audio.mjs",
      "runtime/page-gfx-help.mjs",
      "runtime/page-gfx-image.mjs",
      "runtime/page-gfx-input.mjs",
      "runtime/page-gfx-mesh.mjs",
      "runtime/page-gfx-picture.mjs",
      "runtime/page-gfx-screen.mjs",
      "runtime/page-gfx-sprite.mjs",
      "runtime/page-gfx-stream.mjs",
      "runtime/page-gfx-text.mjs",
      "runtime/page-parts.mjs",
    ]
    const tree = fs.mkdtempSync(path.join(os.tmpdir(), "nish-page-scope-"))
    const put = (rel, text) => {
      fs.mkdirSync(path.dirname(path.join(tree, rel)), { recursive: true })
      fs.writeFileSync(path.join(tree, rel), text)
    }
    for (const file of files) {
      put(file, "")
    }
    // The directories the script walks without asking whether they are there.
    for (const walked of ["std/net", "std/crypto", "std/host"]) {
      fs.mkdirSync(path.join(tree, walked), { recursive: true })
    }
    put(
      "docs/security/README.md",
      "## Areas\n\n| Area | Record | Scope |\n| --- | --- | --- |\n\n## Not yet audited\n\n| File | Why |\n| --- | --- |\n"
    )
    const res = spawnSync("node", [path.join(root, "scripts", "security-scope.mjs"), "--root", tree], {
      encoding: "utf8",
    })
    fs.rmSync(tree, { recursive: true, force: true })
    for (const file of files) {
      check(
        `gfx-page-scope: security-scope refuses ${file} when no record's scope names it`,
        res.status === 1 && res.stderr.includes(`${file}: in no record's scope`),
        shown(res)
      )
    }
  }
}
