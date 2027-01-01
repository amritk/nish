// WP89 S3's checks (docs/wp89-gfx.md): which links take the graphics shim in
// runtime/gfx/, and what the shim does once it is linked. They live beside
// `tests/run.js`, which calls `runGfxChecks` with its own helpers, so that file
// stays under Biome's size limit. docs/security/gfx.md cites each check by its
// exact name.
//
// The first group needs no graphics library: it points NISH_GFX_PREFIX at a
// directory that does not exist, so a link that wants the shim stops with
// scripts/build.sh's error and one that does not want it links as before. The
// rest need SDL3 and wgpu-native where scripts/fetch-gfx.sh puts them (or
// NISH_GFX_PREFIX), and a GPU adapter, which CI's `gfx` job gets from Mesa's
// lavapipe; without them each says what is missing in a SKIP line.
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { pathToFileURL } from "node:url"

// Every `tests/gfx/checks/*.js` module, in name order: each exports a default
// function that `runGfxChecks` calls with the helpers it was given, so a later
// stage adds its checks as a file there rather than an edit here.
const CHECKS_DIR = path.join(import.meta.dirname, "gfx", "checks")
const CHECKS = await Promise.all(
  (fs.existsSync(CHECKS_DIR) ? fs.readdirSync(CHECKS_DIR) : [])
    .filter((f) => f.endsWith(".js"))
    .sort()
    .map(async (f) => ({
      name: f,
      run: (await import(pathToFileURL(path.join(CHECKS_DIR, f)).href)).default,
    }))
)

// The files scripts/build.sh requires under a prefix before it links the shim.
export const PREFIX_FILES = [
  "include/SDL3/SDL.h",
  "include/webgpu/webgpu.h",
  "include/webgpu/wgpu.h",
  "lib/libSDL3.a",
  "lib/libwgpu_native.a",
]

// The lines tests/gfx/errors.ts prints, one check each.
const GPU_ERROR_LINES = [
  "openGpu width 0: 5 a window's sides are above 0",
  "openGpu NUL title: 5 a window's title holds no NUL byte",
  "openOffscreenGpu height 0: 5 a target's sides are above 0",
  "resize width 0: 5 a frame's sides are above 0",
  "resize 8x8: ok",
  "createBuffer size 0: 5 a buffer's size is 1 to GPU_BUFFER_MAX bytes",
  "createBuffer size GPU_BUFFER_MAX + 1: 5 a buffer's size is 1 to GPU_BUFFER_MAX bytes",
  "createBuffer usage 0: 5 a buffer's use is GPU_BUFFER_VERTEX, _INDEX, _UNIFORM or _STORAGE",
  "createBuffer usage 0x100: 5 a buffer's use is GPU_BUFFER_VERTEX, _INDEX, _UNIFORM or _STORAGE",
  "writeF32 offset -4: 5 a write's offset is a multiple of 4 from 0",
  "writeF32 offset 2: 5 a write's offset is a multiple of 4 from 0",
  "writeF32 16 bytes at 0: ok",
  "writeF32 16 bytes at 4: 5 the write runs past the buffer's end",
  "writeF32 at 20: 5 the write runs past the buffer's end",
  "writeU32 12 bytes at 8: 5 the write runs past the buffer's end",
  "writeU16 3 at 8: ok",
  "writeU16 3 at 12: 5 the write runs past the buffer's end",
  "createShaderModule NUL: 5 a shader's WGSL holds no NUL byte",
  "pipeline empty entry: 5 an entry point is a name with no NUL byte",
  "pipeline stride 6: 5 a stride is a multiple of 4 from 0 to 2048",
  "pipeline stride 2052: 5 a stride is a multiple of 4 from 0 to 2048",
  "pipeline topology 3: 5 a topology is a GPU_TOPOLOGY_* value",
  "pipeline blend 2: 5 a blend is a GPU_BLEND_* value",
  "pipeline step 3: 5 a step is a GPU_STEP_* value",
  "pipeline 17 attributes: 5 a pipeline takes at most GPU_MAX_ATTRIBUTES attributes",
  "pipeline format 0: 5 an attribute's format is a GPU_VERTEX_* value",
  "pipeline f32x2 at 4 of 8: 5 an attribute lies inside its vertex, at a multiple of 4",
  "pipeline location 16: 5 an attribute's location is 0 to 15",
  "createTexture width 0: 5 a texture's sides are 1 to GPU_TEXTURE_MAX",
  "createTexture height GPU_TEXTURE_MAX + 1: 5 a texture's sides are 1 to GPU_TEXTURE_MAX",
  "texture write 4 bytes of 16: 5 a texture's write is width * height * 4 bytes",
  "texture part past the right: 5 a part written lies inside its texture",
  "texture part past the bottom: 5 a part written lies inside its texture",
  "texture part at -1: 5 a part written lies inside its texture",
  "texture part at 2147483647: 5 a part written lies inside its texture",
  "texture part of no rows: 5 a part written lies inside its texture",
  "texture part with overlapping rows: 5 a part's rows do not overlap, and lie inside its pixels",
  "texture part past its bytes: 5 a part's rows do not overlap, and lie inside its pixels",
  "texture part from -1: 5 a part's rows do not overlap, and lie inside its pixels",
  "alpha texture write 8 bytes of 4: 5 an alpha texture's write is width * height bytes",
  "createSampler filter 2: 5 a sampler's filter is GPU_FILTER_NEAREST or GPU_FILTER_LINEAR",
  "createBindGroup index -1: 5 a bind group's index is 0 to 3",
  "createBindGroup index 4: 5 a bind group's index is 0 to 3",
  "bindBuffer -1: 5 a binding is 0 or above, and a group takes at most 16",
  "bindTexture -1: 5 a binding is 0 or above, and a group takes at most 16",
  "bindSampler -1: 5 a binding is 0 or above, and a group takes at most 16",
  "16 bindings refused: 0",
  "bindSampler 15 again: ok",
  "bindBuffer 17th: 5 a binding is 0 or above, and a group takes at most 16",
  "bindTexture 17th: 5 a binding is 0 or above, and a group takes at most 16",
  "bindSampler 17th: 5 a binding is 0 or above, and a group takes at most 16",
  "setIndexBuffer format 3: 5 an index format is GPU_INDEX_U16 or GPU_INDEX_U32",
  "setBindGroup 4: 5 a bind group's index is 0 to 3",
  "setBindGroup -1: 5 a bind group's index is 0 to 3",
  "draw -1 vertices: 5 a draw's counts are 0 or above",
  "drawFrom -1 instances: 5 a draw's counts are 0 or above",
  "drawFrom first vertex -1: 5 a draw's first vertex and first instance are 0 or above",
  "drawFrom first instance -1: 5 a draw's first vertex and first instance are 0 or above",
  "drawIndexed -1 instances: 5 a draw's counts are 0 or above",
  "endFrame of a clean frame: ok",
  "read 16 bytes of an 8x8 target: 5 a read takes width * height * 4 bytes",
  "read 256 bytes of an 8x8 target: ok",
  "createShaderModule of bad WGSL: ok",
  "endFrame after bad WGSL: 1",
  "endFrame once drained: ok",
  "compute pipeline empty entry: 5 an entry point is a name with no NUL byte",
  "compute pipeline NUL entry: 5 an entry point is a name with no NUL byte",
  "createComputeBindGroup index -1: 5 a bind group's index is 0 to 3",
  "createComputeBindGroup index 4: 5 a bind group's index is 0 to 3",
  "compute bindBuffer -1: 5 a binding is 0 or above, and a group takes at most 16",
  "compute bindBuffer 0: ok",
  "compute setBindGroup 4: 5 a bind group's index is 0 to 3",
  "compute setBindGroup -1: 5 a bind group's index is 0 to 3",
  "compute setBindGroup 0: ok",
  "dispatch -1 workgroups: 5 a dispatch's counts are 0 to GPU_MAX_WORKGROUPS",
  "dispatch GPU_MAX_WORKGROUPS + 1 high: 5 a dispatch's counts are 0 to GPU_MAX_WORKGROUPS",
  "dispatch 0 deep: ok",
  "dispatch 4 workgroups: ok",
  "readInto 0 floats: 5 a read fills at least one float",
  "readInto offset -4: 5 a read's offset is a multiple of 4 from 0",
  "readInto offset 2: 5 a read's offset is a multiple of 4 from 0",
  "readInto 4 floats at 4: 5 the read runs past the buffer's end",
  "readInto 4 floats at 0: ok",
  "read back: 0 1 2 3",
  "readInto of a vertex buffer: ok",
  "takeRead 0 floats: 5 a take fills at least one float",
  "takeRead 4 floats: ok",
  "read of a windowed target: 5 only an offscreen target is read back",
]

// The platform directory scripts/fetch-gfx.sh installs into, or null where it
// pins nothing.
const fetchPlatform = () => {
  const arch = { x64: "x86_64", arm64: "aarch64" }[os.arch()]
  const system = { linux: "linux", darwin: "macos" }[os.platform()]
  return arch && system ? `${system}-${arch}` : null
}

// What a link of the shim needs beside the two archives: the same list as
// scripts/build.sh's `gfx_objects`.
const systemLibs = () =>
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

/**
 * Runs the checks, each under `tests/run.js`'s filter: `only`, when set, is
 * matched against a group's name as `tests/run.js` matches its own sections.
 */
export const runGfxChecks = (helpers) => {
  const { only, check } = helpers
  if (only && !"gfx checks".includes(only)) {
    return
  }
  // A module that does not export a function is a check that never ran.
  for (const { name, run } of CHECKS) {
    check(
      `gfx: tests/gfx/checks/${name} exports the function runGfxChecks calls`,
      typeof run === "function",
      ""
    )
  }
  try {
    runShimChecks(helpers)
  } finally {
    for (const { run } of CHECKS) {
      if (typeof run === "function") {
        run(helpers)
      }
    }
  }
}

/** The shim's own checks: what S3 to S5 added, before the per-stage files. */
const runShimChecks = ({ has, check, skip, shown, nish, root, buildDir }) => {
  if (!has("clang")) {
    skip("gfx: clang not on PATH, so nothing can be linked")
    return
  }
  const dir = path.join(buildDir, "gfx")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const write = (name, text) => {
    const file = path.join(dir, name)
    fs.writeFileSync(file, text)
    return file
  }
  // A `CC` that logs every argument it is handed, so a link's inputs are read
  // off what reached the compiler.
  const ccLog = path.join(dir, "cc.log")
  const tools = path.join(dir, "tools")
  fs.mkdirSync(tools)
  fs.writeFileSync(
    path.join(tools, "cc-log"),
    `#!/bin/sh\nfor a in "$@"; do echo "$a" >> '${ccLog}'; done\nexec clang "$@"\n`,
    { mode: 0o755 }
  )
  const takeLog = () => {
    const seen = fs.existsSync(ccLog) ? fs.readFileSync(ccLog, "utf8").split("\n") : []
    fs.rmSync(ccLog, { force: true })
    return seen
  }
  const build = (ll, out, profile, extraEnv = {}) =>
    spawnSync(
      "bash",
      ["scripts/build.sh", ll, "runtime/runtime.c", "-o", path.join(dir, out), "--profile", profile],
      {
        cwd: root,
        encoding: "utf8",
        env: { ...process.env, CC: "cc-log", PATH: `${tools}:${process.env.PATH}`, ...extraEnv },
      }
    )

  // ---- which links take the shim ---------------------------------------------------
  // scripts/build.sh links runtime/gfx/ for a module whose IR has a `declare`
  // line naming an `@nishgfx_` function before any string, and src/driver/run-cache.ts
  // `callsGfx` keys `nish run`'s binary on runtime/gfx/ under the same rule.
  // A name inside a string constant, or one the module defines, is not a call
  // into the shim.
  const plainTs = write("plain.ts", 'export const main = (): void => {\n  console.log("plain")\n}\n')
  const plainLl = path.join(dir, "plain.ll")
  const compiled = spawnSync(nish, [plainTs, "-o", plainLl], { cwd: root, encoding: "utf8" })
  if (compiled.status !== 0) {
    check("gfx: the link fixture compiles", false, shown(compiled))
    return
  }
  const plainIr = fs.readFileSync(plainLl, "utf8")
  const variant = (name, extra) => {
    const file = path.join(dir, `${name}.ll`)
    fs.writeFileSync(file, `${plainIr}\n${extra}\n`)
    return file
  }
  const notCalls = {
    plain: plainLl,
    defined: variant("defined", "define void @nishgfx_local() {\n  ret void\n}"),
    after: variant("after", 'declare void @nish_gfx_other() ; "@nishgfx_x"'),
  }
  const calls = variant("calls", "declare ptr @nishgfx_instance_create()")
  const absent = { NISH_GFX_PREFIX: path.join(dir, "no-such-prefix") }
  for (const [name, ll] of Object.entries(notCalls)) {
    const r = build(ll, name, "debug", absent)
    const args = takeLog()
    const ran = r.status === 0 ? spawnSync(path.join(dir, name), [], { encoding: "utf8" }) : r
    check(
      `gfx: a module that does not declare an @nishgfx_ function (${name}) links without runtime/gfx/ or its libraries`,
      r.status === 0 &&
        ran.stdout === "plain\n" &&
        !args.some(
          (a) => a.includes("runtime/gfx") || a.includes("no-such-prefix") || /^-l(SDL3|wgpu_native)$/.test(a)
        ),
      shown(r) + args.filter((a) => /gfx|SDL|wgpu/.test(a)).join(" ")
    )
  }
  const missing = build(calls, "calls", "debug", absent)
  takeLog()
  check(
    "gfx: a module that declares an @nishgfx_ function, with no SDL3 or wgpu-native installed, is refused naming scripts/fetch-gfx.sh",
    missing.status === 2 &&
      missing.stderr.includes("no-such-prefix/include/SDL3/SDL.h is not there") &&
      missing.stderr.includes("scripts/fetch-gfx.sh") &&
      !fs.existsSync(path.join(dir, "calls")),
    shown(missing)
  )
  for (const profile of ["wasm", "wasm-host", "wasi"]) {
    const r = build(calls, `calls-${profile}`, profile)
    takeLog()
    check(
      `gfx: a module that declares an @nishgfx_ function is refused under --profile ${profile}`,
      r.status === 2 && r.stderr.includes(`which the ${profile} profile cannot link`),
      shown(r)
    )
  }
  // The rule is written twice, once in each language. Both run here on the
  // same IR: build.sh's own grep line, taken from the script, and run-cache.ts's
  // `declaresPrefixed` with the prefixes `callsGfx` passes it, taken from the
  // source with its type annotations dropped. An edit to either that changes
  // an answer turns this red.
  const buildSh = fs.readFileSync(path.join(root, "scripts", "build.sh"), "utf8")
  const runCache = fs.readFileSync(path.join(root, "src", "driver/run-cache.ts"), "utf8")
  const grepLine = /grep -Eq '(\^declare [^']*@nishgfx_)'/.exec(buildSh)
  const gfxPrefixes = /const callsGfx = \(ir: string\): boolean => declaresPrefixed\(ir, (\[[^\]]*\])\)/.exec(
    runCache
  )
  const fnText = /const declaresPrefixed = [\s\S]*?\n}\n/.exec(runCache)
  let callsGfx = null
  try {
    if (gfxPrefixes && fnText) {
      const js = fnText[0].replace(/: (string\[\]|string|boolean)(?=[\s,)=])/g, "")
      callsGfx = new Function(`${js}\nreturn (ir) => declaresPrefixed(ir, ${gfxPrefixes[1]})`)()
    }
  } catch {
    callsGfx = null
  }
  const samples = { ...notCalls, calls }
  const answers = Object.entries(samples).map(([name, ll]) => {
    const sh = grepLine ? spawnSync("grep", ["-Eq", grepLine[1], ll]).status === 0 : null
    const ts = callsGfx ? callsGfx(fs.readFileSync(ll, "utf8")) : null
    return { name, sh, ts, want: name === "calls" }
  })
  check(
    "gfx: scripts/build.sh and src/driver/run-cache.ts callsGfx select the shim by the same declare prefix",
    answers.every((a) => a.sh === a.want && a.ts === a.want),
    answers.map((a) => `${a.name}: build.sh ${a.sh}, callsGfx ${a.ts}`).join("; ")
  )

  // ---- std/gpu/sys.ts is c-import's binding of the shim, as it stands -------------
  // The module is written by the command on its own `Regenerate:` line, run
  // from std/gpu/. That command runs again here into a scratch file, and any
  // byte that differs from the checked-in module turns this red, the way
  // `node scripts/gen-reference.mjs --check` holds docs/reference/.
  const sysFile = path.join(root, "std", "gpu", "sys.ts")
  const sysText = fs.existsSync(sysFile) ? fs.readFileSync(sysFile, "utf8") : ""
  const regenLine = /^\/\/ Regenerate: nish (c-import .*) -o sys\.ts$/m.exec(sysText)
  const regenDir = path.join(dir, "sys")
  fs.mkdirSync(regenDir)
  const regen = regenLine
    ? spawnSync(nish, [...regenLine[1].split(" "), "-o", path.join(regenDir, "sys.ts")], {
        cwd: path.dirname(sysFile),
        encoding: "utf8",
      })
    : null
  const regenText = regen?.status === 0 ? fs.readFileSync(path.join(regenDir, "sys.ts"), "utf8") : null
  let regenWhy = "it differs: run the Regenerate line from std/gpu/"
  if (regen === null) {
    regenWhy = "std/gpu/sys.ts has no `// Regenerate: nish c-import ... -o sys.ts` line"
  } else if (regenText === null) {
    regenWhy = shown(regen)
  }
  check(
    "gfx: std/gpu/sys.ts is what nish c-import writes from runtime/gfx/nish-gfx.h and its overrides",
    regenLine !== null &&
      regenLine[1].startsWith(
        "c-import ../../runtime/gfx/nish-gfx.h --overrides ../../runtime/gfx/nish-gfx.overrides.json "
      ) &&
      regenText === sysText,
    regenWhy
  )

  // ---- what scripts/fetch-gfx.sh counts as installed -------------------------------
  // A copy of the script runs in a scratch root (it works from its own `..`)
  // with a PATH that holds the few tools its "already there" test reads and no
  // curl: an install it accepts exits 0 there, and one it does not stops at the
  // tool check with 2. No byte is downloaded either way.
  const platform = fetchPlatform()
  if (platform) {
    const fake = path.join(dir, "fetch-root")
    fs.mkdirSync(path.join(fake, "scripts"), { recursive: true })
    fs.copyFileSync(path.join(root, "scripts", "fetch-gfx.sh"), path.join(fake, "scripts", "fetch-gfx.sh"))
    const fetchBin = path.join(dir, "fetch-bin")
    fs.mkdirSync(fetchBin)
    const toolsFound = ["sh", "uname", "cat", "dirname"].every((t) => {
      const where = spawnSync("sh", ["-c", `command -v ${t}`], { encoding: "utf8" }).stdout.trim()
      if (where.startsWith("/")) {
        fs.symlinkSync(where, path.join(fetchBin, t))
      }
      return where.startsWith("/")
    })
    const fetchDest = path.join(fake, "build", "gfx", platform)
    const runFetch = () =>
      spawnSync(path.join(fetchBin, "sh"), ["scripts/fetch-gfx.sh"], {
        cwd: fake,
        encoding: "utf8",
        env: { PATH: fetchBin, HOME: fake },
      })
    const fetchSh = fs.readFileSync(path.join(fake, "scripts", "fetch-gfx.sh"), "utf8")
    const stampText = /^want="(.*)"$/m.exec(fetchSh)
    const versions = /^wgpu_version=(\S+)$[\s\S]*^sdl_version=(\S+)$/m.exec(fetchSh)
    if (toolsFound && stampText && versions) {
      const want = stampText[1].replace("$wgpu_version", versions[1]).replace("$sdl_version", versions[2])
      for (const f of PREFIX_FILES.filter((p) => p.startsWith("lib/"))) {
        fs.mkdirSync(path.dirname(path.join(fetchDest, f)), { recursive: true })
        fs.writeFileSync(path.join(fetchDest, f), "")
      }
      fs.writeFileSync(path.join(fetchDest, ".fetched"), `${want}\n`)
      const headers = PREFIX_FILES.filter((f) => f.startsWith("include/"))
      const lackingOne = headers.map((h) => {
        for (const other of headers) {
          fs.mkdirSync(path.dirname(path.join(fetchDest, other)), { recursive: true })
          fs.writeFileSync(path.join(fetchDest, other), "")
        }
        fs.rmSync(path.join(fetchDest, h))
        return { h, status: runFetch().status }
      })
      fs.rmSync(path.join(fetchDest, "include"), { recursive: true })
      const noInclude = runFetch()
      for (const h of headers) {
        fs.mkdirSync(path.dirname(path.join(fetchDest, h)), { recursive: true })
        fs.writeFileSync(path.join(fetchDest, h), "")
      }
      const whole = runFetch()
      check(
        "gfx: scripts/fetch-gfx.sh fetches again over a stamped install that lacks include/ or any header, and accepts a whole one",
        noInclude.status === 2 && lackingOne.every((l) => l.status === 2) && whole.status === 0,
        `no include/: ${noInclude.status}; ${lackingOne.map((l) => `no ${l.h}: ${l.status}`).join("; ")}; whole: ${whole.status}\n${shown(whole)}`
      )
    } else {
      check(
        "gfx: scripts/fetch-gfx.sh fetches again over a stamped install that lacks include/ or any header, and accepts a whole one",
        false,
        `tools found: ${toolsFound}; want line read: ${Boolean(stampText)}; versions read: ${Boolean(versions)}`
      )
    }
  } else {
    skip(
      `gfx: scripts/fetch-gfx.sh pins nothing for ${os.platform()}-${os.arch()}, so its install test is not run`
    )
  }

  // ---- the shim, linked ------------------------------------------------------------
  const prefix = process.env.NISH_GFX_PREFIX || (platform ? path.join(root, "build", "gfx", platform) : "")
  const lacking = prefix ? PREFIX_FILES.filter((f) => !fs.existsSync(path.join(prefix, f))) : PREFIX_FILES
  if (lacking.length > 0) {
    skip(
      `gfx: ${prefix ? `${prefix}/${lacking[0]}` : "SDL3 and wgpu-native"} is not there, so the shim is not built: run scripts/fetch-gfx.sh`
    )
    return
  }
  const gfxDir = path.join(root, "runtime", "gfx")
  const include = ["-I", gfxDir, "-I", path.join(prefix, "include")]
  const libs = ["-L", path.join(prefix, "lib"), "-lSDL3", "-lwgpu_native", ...systemLibs()]

  // Every C symbol the shim calls, less SDL's and wgpu-native's own, is one
  // src/capabilities/c-symbols.ts reserves, as tests/run.js's c-symbols section asks of the
  // runtime: a Nish function of that name would otherwise take the call.
  const nm = ["llvm-nm", "llvm-nm-18"].find(has)
  const shimObj = path.join(dir, "nish-gfx.o")
  const shimCc = spawnSync(
    "clang",
    ["-O2", ...include, "-c", path.join(gfxDir, "nish-gfx.c"), "-o", shimObj],
    {
      encoding: "utf8",
    }
  )
  if (nm === undefined) {
    skip("gfx: no llvm-nm on PATH, so the shim's C symbols are not read")
  } else {
    const symbols = shimCc.status === 0 ? spawnSync(nm, ["-u", "-j", shimObj], { encoding: "utf8" }) : shimCc
    const cSymbols = fs.readFileSync(path.join(root, "src", "capabilities/c-symbols.ts"), "utf8")
    const listed = new Set([...cSymbols.matchAll(/name === "([^"]+)"/g)].map((m) => m[1]))
    const prefixes = [...cSymbols.matchAll(/name\.startsWith\("([^"]+)"\)/g)].map((m) => m[1])
    const unreserved =
      symbols.status === 0
        ? symbols.stdout
            .split("\n")
            .map((s) => (os.platform() === "darwin" ? s.trim().replace(/^_/, "") : s.trim()))
            .filter((s) => s.length > 0 && !/^(SDL_|wgpu)/.test(s))
            .filter((s) => !listed.has(s) && !prefixes.some((p) => s.startsWith(p)))
        : null
    check(
      "gfx: every C symbol runtime/gfx/nish-gfx.c calls, less SDL's and wgpu-native's, is one src/capabilities/c-symbols.ts reserves",
      unreserved !== null && unreserved.length === 0,
      unreserved === null ? shown(symbols) : `add to isCLibrarySymbol: ${unreserved.sort().join(" ")}`
    )
  }

  // The C triangle: one offscreen frame, read back and sampled, then the error
  // and event rings overrun and the builder and size caps pushed on purpose.
  // tests/gfx/triangle.c answers 77 when no adapter answers, which is a machine
  // without a GPU or a software Vulkan.
  const triangle = path.join(dir, "triangle")
  const triangleCc = spawnSync(
    "clang",
    [
      "-O1",
      ...include,
      path.join(root, "tests", "gfx", "triangle.c"),
      path.join(gfxDir, "nish-gfx.c"),
      ...libs,
      "-o",
      triangle,
    ],
    { encoding: "utf8" }
  )
  const drawn =
    triangleCc.status === 0 ? spawnSync(triangle, [], { encoding: "utf8", timeout: 120000 }) : triangleCc
  if (triangleCc.status === 0 && drawn.status === 77) {
    skip(`gfx: no GPU adapter answered (${drawn.stdout.trim()}), so the triangle is not drawn`)
  } else {
    // Each bound the triangle exercises is one line it prints on stdout.
    const printed = [
      [
        "gfx: tests/gfx/triangle.c draws a red triangle on a blue clear offscreen and reads it back",
        "centre red, corner blue",
      ],
      [
        "gfx: the device's error ring keeps 16 reports and counts the 4 past it as dropped",
        "error ring kept 16, dropped 4",
      ],
      [
        "gfx: a window's event ring takes 64 events in order and leaves the 6 past it with SDL for the next poll, dropping none",
        "event ring took 64 in order, left 6 with SDL for the next poll, dropped 0",
      ],
      [
        "gfx: the shim carries SDL's key repeat as button 1, reads a NaN place as 0 and refuses a read into NULL",
        "a repeat key reads button 1 and a press 0, a NaN place reads 0, a read into NULL is -1",
      ],
      [
        "gfx: an error message is kept to 255 bytes and drained to the caller's cap less its NUL",
        "a long error keeps 255 bytes, a drain into 8 keeps 7",
      ],
      [
        "gfx: the pipeline and bind group builders take 16 entries each and refuse the 17th",
        "builders took 16 attributes and 16 bindings",
      ],
      [
        "gfx: a bind group entry of size 0 binds the rest of the buffer instead of aborting the process",
        "a size-0 binding reached the device and the process lived",
      ],
      [
        "gfx: nishgfx_buffer_new builds a buffer from scalars that takes a write, and a bad usage is one validation report",
        "buffer_new from scalars takes a write, and a bad usage is one validation report",
      ],
      [
        "gfx: nishgfx_buffer_read refuses a NULL, a 0 or unaligned length, a range past the buffer or past dst and a buffer without CopySrc, with dst untouched",
        "buffer_read refuses NULL, 0 or unaligned lengths, ranges past the buffer or dst and a buffer without CopySrc, untouched, and reads an in-range one",
      ],
      [
        "gfx: offscreen_create refuses 0 and 16385 a side and hands 16384 to the device",
        "offscreen refuses 0 and 16385, hands 16384 to the device",
      ],
      [
        "gfx: the shim refuses a texture side of 0 or 16385, a texture write of the wrong length, an unnamed filter, blend or step, and a 17th binding, takes the additive blend, of a texture or an offscreen target, and an offscreen target in a format but RGBA8",
        "textures refuse 0 and 16385, writes refuse 15 and 17 of 16 bytes, filter 2, blend 3 and steps 0 and 3 are refused and blend add taken, a group takes 16 bindings and refuses the 17th, and an offscreen target binds as a texture does and refuses a format but RGBA8",
      ],
      [
        "gfx: nishgfx_compute_pipeline_create_storage refuses 0 and 9 storages and a null device, shader or entry, and builds 1 and 8",
        "a compute layout refuses 0 and 9 storages and a null device, shader or entry, and builds 1 and 8",
      ],
      [
        "gfx: the shim's image calls refuse an id, a side, a layer count, a format, a flag, a total, a rectangle and a length past their limits, a group an image that was not made, a group on another device, and all of them with no device lent",
        "an image call holds every number it is handed to its own limits, and to nothing with no device lent",
      ],
      [
        "gfx: what is typed and what an input method makes reach the program as bytes, and a text the window has no room for is left out whole and counted",
        "a typed text and a composition read as bytes, one over the room is left out and counted",
      ],
      [
        "gfx: text input starts for a field, starts again for the next, takes the cursor's place and stops",
        "text input starts, starts again for another field, has an area and stops",
      ],
      [
        "gfx: the clipboard takes and gives 65536 bytes, and one more is refused whole, with dst untouched",
        "the clipboard takes and gives 65536 bytes, and one more is refused whole",
      ],
      ["gfx: a resize SDL reports below zero reaches the program as 0", "a resize to -5 x 7 reads 0 x 7"],
      [
        "gfx: a finger keeps its id's low 31 bits at its window pixel, a pad event from no open slot or an unopenable pad queues nothing, and event_read refuses 9 words, saturates a place and masks a key's top bit",
        "finger 5 at 32,16; a stray pad button, axis, add and remove queue nothing; a 9-word read is refused, a place past an int32 saturates and a key's top bit is masked",
      ],
      [
        "gfx: surface_create refuses a window on a video driver other than wayland, x11 or cocoa and reports why",
        "the offscreen driver gets no surface, and the instance is told why",
      ],
    ]
    for (const [name, line] of printed) {
      check(name, drawn.status === 0 && drawn.stdout.includes(`triangle: ${line}\n`), shown(drawn))
    }
    check(
      "gfx: offscreen_read refuses a buffer one byte short and leaves it untouched",
      drawn.status === 0 && !drawn.stderr.includes("a short buffer was not refused"),
      shown(drawn)
    )
  }

  // A Nish program, through `nish c-import`'s binding of the header and
  // `--link`, reaches the shim: scripts/build.sh compiles runtime/gfx/ and
  // links the libraries because its IR declares the shim's functions.
  const binding = path.join(dir, "binding.ts")
  const imported = spawnSync(
    nish,
    [
      "c-import",
      path.join(gfxDir, "nish-gfx.h"),
      "--overrides",
      path.join(gfxDir, "nish-gfx.overrides.json"),
      "-o",
      binding,
    ],
    { cwd: root, encoding: "utf8" }
  )
  const header = fs.readFileSync(path.join(gfxDir, "nish-gfx.h"), "utf8")
  const headerFns = new Set([...header.matchAll(/\b(nishgfx_\w+)\(/g)].map((m) => m[1]))
  const bound = imported.status === 0 ? fs.readFileSync(binding, "utf8") : ""
  const boundFns = new Set([...bound.matchAll(/declare function (nishgfx_\w+)\(/g)].map((m) => m[1]))
  check(
    "gfx: nish c-import binds every function runtime/gfx/nish-gfx.h declares",
    imported.status === 0 && headerFns.size > 0 && [...headerFns].every((f) => boundFns.has(f)),
    imported.status === 0
      ? `unbound: ${[...headerFns].filter((f) => !boundFns.has(f)).join(" ")}`
      : shown(imported)
  )
  const program = write(
    "instance.ts",
    `${bound}\nexport const main = (): void => {\n  const instance = nishgfx_instance_create()\n  if (instance !== null) {\n    console.log("instance")\n    nishgfx_instance_release(instance)\n  } else {\n    console.log("no instance")\n  }\n}\n`
  )
  const exe = path.join(dir, "instance")
  const linked =
    imported.status === 0
      ? spawnSync(nish, [program, "--link", exe, "--profile", "debug"], {
          cwd: root,
          encoding: "utf8",
          env: { ...process.env, NISH_GFX_PREFIX: prefix },
        })
      : imported
  const ran = linked.status === 0 ? spawnSync(exe, [], { encoding: "utf8" }) : linked
  check(
    "gfx: a Nish program that calls nishgfx_instance_create links runtime/gfx/ with --link and gets an instance",
    ran.status === 0 && ran.stdout === "instance\n",
    shown(ran)
  )

  // examples/gfx/clear.ts, through std/gpu/sys.ts: six offscreen frames, each
  // cleared to its own colour and read back. Frame f clears to red f/5 and
  // green (5 - f)/5, whose unorm bytes round exactly; the program prints each
  // frame's first pixel and whether every pixel matches it. It answers 77 when
  // no adapter answers, as the C triangle does.
  const clearExe = path.join(dir, "clear")
  const clearLinked = spawnSync(
    nish,
    [path.join(root, "examples", "gfx", "clear.ts"), "--link", clearExe, "--profile", "debug"],
    {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    }
  )
  const cleared =
    clearLinked.status === 0
      ? spawnSync(clearExe, ["--offscreen"], { encoding: "utf8", timeout: 120000 })
      : clearLinked
  if (clearLinked.status === 0 && cleared.status === 77) {
    skip(`gfx: no GPU adapter answered (${cleared.stdout.trim()}), so examples/gfx/clear.ts is not drawn`)
  } else {
    const byte = (x) => Math.round(x * 255)
    const expected = [0, 1, 2, 3, 4, 5]
      .map((f) => `frame ${f}: ${byte(f / 5)},${byte((5 - f) / 5)},0,255 on every pixel\n`)
      .join("")
    check(
      "gfx: examples/gfx/clear.ts clears six offscreen frames to their own colours and reads each back on every pixel",
      cleared.status === 0 && cleared.stdout === expected,
      `${shown(cleared)}\nexpected:\n${expected}`
    )
  }

  // examples/gfx/triangle.ts, through std/gpu's handle classes: an indexed
  // triangle drawn offscreen with a uniform buffer, a texture, a sampler and
  // a bind group, read back and checked against reference pixels (black
  // corners, each corner's colour leading near it, an even mix at the
  // centroid) by the program itself.
  const nishLinked = (file, out) =>
    spawnSync(nish, [file, "--link", out, "--profile", "debug"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, NISH_GFX_PREFIX: prefix },
    })
  const triangleExe = path.join(dir, "triangle-nish")
  const triangleLinked = nishLinked(path.join(root, "examples", "gfx", "triangle.ts"), triangleExe)
  const drawnNish =
    triangleLinked.status === 0
      ? spawnSync(triangleExe, ["--offscreen"], { encoding: "utf8", timeout: 120000 })
      : triangleLinked
  if (triangleLinked.status === 0 && drawnNish.status === 77) {
    skip(
      `gfx: no GPU adapter answered (${drawnNish.stdout.trim()}), so examples/gfx/triangle.ts is not drawn`
    )
  } else {
    check(
      "gfx: examples/gfx/triangle.ts draws an indexed coloured triangle offscreen that matches its reference pixels",
      drawnNish.status === 0 &&
        drawnNish.stdout.endsWith("matches the reference pixels\n") &&
        !drawnNish.stdout.includes("does not match"),
      shown(drawnNish)
    )
  }

  // tests/gfx/instanced.ts: a perInstance() pipeline and drawFrom(6, 2, 0, 2)
  // over four instance records. Records 0 and 1 sit before firstInstance and
  // stay black; 2 and 3 are drawn in their own colours. A pipeline built per
  // vertex, or a first instance dropped on the way to the device, moves a colour.
  const instancedExe = path.join(dir, "gpu-instanced")
  const instancedLinked = nishLinked(path.join(root, "tests", "gfx", "instanced.ts"), instancedExe)
  const instanced =
    instancedLinked.status === 0
      ? spawnSync(instancedExe, [], { encoding: "utf8", timeout: 120000 })
      : instancedLinked
  if (instancedLinked.status === 0 && instanced.status === 77) {
    skip(`gfx: no GPU adapter answered (${instanced.stdout.trim()}), so tests/gfx/instanced.ts is not drawn`)
  } else {
    check(
      "gfx: tests/gfx/instanced.ts draws instances 2 and 3 of four with drawFrom(6, 2, 0, 2) and leaves 0 and 1 undrawn",
      instanced.status === 0 &&
        instanced.stdout ===
          "instance 0 0,0,0,255\ninstance 1 0,0,0,255\ninstance 2 0,0,255,255\ninstance 3 255,255,255,255\n",
      shown(instanced)
    )
  }

  // examples/gfx/compute.ts: a saxpy over 2^20 floats and a per-workgroup sum
  // of the result, both dispatched on the GPU, read back with Buffer.readInto
  // and compared by the program with the same computation on the CPU.
  const computeExe = path.join(dir, "gpu-compute")
  const computeLinked = nishLinked(path.join(root, "examples", "gfx", "compute.ts"), computeExe)
  const computed =
    computeLinked.status === 0
      ? spawnSync(computeExe, [], { encoding: "utf8", timeout: 120000 })
      : computeLinked
  if (computeLinked.status === 0 && computed.status === 77) {
    skip(`gfx: no GPU adapter answered (${computed.stdout.trim()}), so examples/gfx/compute.ts is not run`)
  } else {
    check(
      "gfx: examples/gfx/compute.ts runs a saxpy over 1048576 floats and a per-workgroup sum on the GPU and reads both back matching the CPU",
      computed.status === 0 &&
        computed.stdout.includes("saxpy matches over 1048576 floats\n") &&
        computed.stdout.includes("reduction matches over 4096 workgroups\n"),
      shown(computed)
    )
  }

  // tests/gfx/errors.ts: every Err std/gpu answers before the device sees a
  // call, each printed as "<case>: <kind> <message>" (kind 5 is
  // GPU_ERROR_USAGE), with the Ok beside it that shows the guard is no wider
  // than its rule, then a WGSL error the device queues (kind 1,
  // GPU_ERROR_VALIDATION). A guard removed from std/gpu changes its line, and
  // the check that names it fails. docs/security/gfx.md cites them by name.
  const errorsExe = path.join(dir, "gpu-errors")
  const errorsLinked = nishLinked(path.join(root, "tests", "gfx", "errors.ts"), errorsExe)
  const errors =
    errorsLinked.status === 0 ? spawnSync(errorsExe, [], { encoding: "utf8", timeout: 120000 }) : errorsLinked
  if (errorsLinked.status === 0 && errors.status === 77) {
    skip(`gfx: no GPU adapter answered (${errors.stdout.trim()}), so tests/gfx/errors.ts does not run`)
  } else {
    check("gfx: tests/gfx/errors.ts links and runs to its end", errors.status === 0, shown(errors))
    const said = new Set(errors.stdout.split("\n"))
    for (const line of GPU_ERROR_LINES) {
      check(`gfx: std/gpu answers "${line}"`, said.has(line), shown(errors))
    }
  }
}
