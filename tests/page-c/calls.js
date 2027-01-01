// WP115 S2's checks: a page module that calls C, and a build the compiler tells
// what to link (`--emit-link`). They live beside `tests/run.js`, whose page-c
// section calls `runPageCallChecks` with its own helpers once it has the tools.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"

/** How many entries a wasm module's section `wanted` holds: the count it opens with, 0 with no such section. */
const sectionCount = (wasm, wanted) => {
  const bytes = fs.readFileSync(wasm)
  let at = 8
  const leb = () => {
    let value = 0
    for (let shift = 0; ; shift += 7) {
      const byte = bytes[at++]
      value += (byte & 127) * 2 ** shift
      if (byte < 128) {
        return value
      }
    }
  }
  while (at < bytes.length) {
    const id = bytes[at++]
    const size = leb()
    if (id === wanted) {
      return leb()
    }
    at += size
  }
  return 0
}

const MEMORIES = 5
const CODE = 10

/** A page that calls a one-line C function, and the C. */
const CALLS_ONE_MORE =
  "declare function one_more(n: i32): i32\nexport const run = (n: i32): i32 => one_more(n)\n"
const ONE_MORE = "int one_more(int n) { return n + 1; }\n"

/**
 * Runs the checks. `out` is the section's build directory, `build` links IR
 * with scripts/build.sh, and `objects` holds count.cpp built for wasm and for
 * this machine: `wasm`, `archive`, `bitcode`, `host`.
 */
export const runPageCallChecks = ({ root, nish, out, env, build, check, shown, objects }) => {
  const calls = path.join(root, "tests/page-c/calls/main.ts")
  const runtimeWasm = path.join(root, "runtime/runtime-wasm.c")
  const compile = (entry, ...flags) =>
    spawnSync(nish, [entry, ...flags], { cwd: root, encoding: "utf8", env })
  const node = (script, ...args) =>
    spawnSync(process.execPath, [path.join(root, "tests/page-c", script), ...args], {
      cwd: root,
      encoding: "utf8",
      env,
      timeout: 300000,
    })
  /** An entry compiled as a page, with every file its build is given. */
  const compiled = (entry, name, ...flags) => {
    const file = (ext) => path.join(out, `${name}.${ext}`)
    const ll = `${path.join(out, name)}.ir/`
    fs.rmSync(ll, { recursive: true, force: true })
    const outputs = ["--emit-dts", file("d.ts"), "--emit-link", file("link"), "-o", ll]
    const run = compile(entry, ...flags, ...outputs)
    const modules = run.status === 0 ? fs.readdirSync(ll).map((module) => ll + module) : []
    return { run, modules, link: file("link"), loader: file("mjs"), wasm: file("wasm") }
  }
  const linked = (page, ...flags) =>
    page.run.status === 0
      ? build([...page.modules, runtimeWasm], page.wasm, ["--link-file", page.link, ...flags])
      : page.run
  const text = (file) => (file && fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
  /** A package of its own under `out`: `files` by name, the manifest from `link`. */
  const packageOf = (name, link, files) => {
    const dir = path.join(out, "packages", name)
    for (const [file, body] of Object.entries({
      "package.json": JSON.stringify({ name, private: true, nish: { link } }),
      ...files,
    })) {
      fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
      fs.writeFileSync(path.join(dir, file), body)
    }
    return path.join(dir, "main.ts")
  }

  // The same program for each profile, each count of memories, and `--emit-dts`
  // with no `--target`, whose IR is this machine's.
  const wasm32 = ["--target", "wasm32"]
  const every = "1 7 45 10 [4,6] [0,10] 13\n"
  let main
  for (const [name, target, memories, profile] of [
    ["wasm-host-2", wasm32, "2", "wasm-host"],
    ["wasm-host-1", wasm32, "1", "wasm-host"],
    ["wasm", wasm32, "1", "wasm"],
    ["no-target", [], "1", "wasm-host"],
  ]) {
    const page = compiled(calls, `calls-${name}`, ...target, "--memories", memories)
    const wasm = linked(page, "--memories", memories, "--profile", profile)
    const ran = wasm.status === 0 ? node("load.mjs", page.loader, page.wasm) : wasm
    const held = wasm.status === 0 ? sectionCount(page.wasm, MEMORIES) : 0
    check(
      `page-c: a page module that calls C and lends it a struct and a Float32Array runs in Node (${target.join(" ") || "no --target"}, --profile ${profile}, --memories ${memories})`,
      ran.stdout === every + every && held === Number(memories),
      `memories: ${held}\n${shown(page.run)}\n${shown(ran)}`
    )
    main ??= page
  }
  const gfx = node("gfx.mjs", main.loader, main.wasm)
  check(
    "page-c: runtime/page-gfx.mjs runs a C constructor once, before the page's `start`",
    gfx.stdout === "1\n",
    shown(gfx)
  )
  const vite = node("vite.mjs", nish, out)
  check(
    "page-c: nish/vite links the C a page's nish.link names, runs its constructor once, watches its sources, whether or not the link succeeds, and gives malloc `cHeap` MiB",
    vite.stdout === "1 7 1 c/points.c,c/count.c\n1 7 0 c/points.c,c/count.c\nfailed c/points.c,c/count.c\n",
    shown(vite)
  )

  // docs/guide/using-nish/c-in-a-page.md's program: its titled fences, each a file.
  const guide = path.join(out, "guide")
  fs.rmSync(guide, { recursive: true, force: true })
  fs.mkdirSync(guide)
  const guidePage = text(path.join(root, "docs/guide/using-nish/c-in-a-page.md"))
  for (const [, file, body] of guidePage.matchAll(/^```\w+ (\S+)\n([\s\S]*?)^```$/gm)) {
    fs.writeFileSync(path.join(guide, file), body)
  }
  const pond = compiled(path.join(guide, "pond.ts"), "guide/pond", ...wasm32)
  const pondLinked = linked(pond, "--profile", "wasm-host")
  const pondRan =
    pondLinked.status === 0
      ? spawnSync(process.execPath, ["main.mjs"], { cwd: guide, encoding: "utf8", env })
      : pondLinked
  const pondShows = /\n\/\/ (.*)\n$/.exec(text(path.join(guide, "main.mjs")))?.[1]
  check(
    "page-c: the program docs/guide/using-nish/c-in-a-page.md shows prints what the page says",
    pondShows !== undefined && pondRan.stdout === `${pondShows}\n`,
    `${shown(pond.run)}\n${shown(pondRan)}`
  )

  // A link file is written whatever a page links, and an empty one changes nothing.
  const noC = packageOf("no-c", undefined, {
    "main.ts": "export const twice = (n: u32): u32 => n * 2\n",
  })
  const none = compiled(noC, "none", ...wasm32)
  const noneLinked = linked(none, "--profile", "wasm-host")
  const noneBytes = noneLinked.status === 0 && fs.readFileSync(none.wasm)
  const bare = build([...none.modules, runtimeWasm], path.join(out, "bare.wasm"), ["--profile", "wasm-host"])
  check(
    "page-c: a page that links nothing has an empty --emit-link file, the same bytes with it and no `_initialize` in its loader",
    fs.existsSync(none.link) &&
      text(none.link) === "" &&
      bare.status === 0 &&
      noneBytes !== false &&
      noneBytes.equals(fs.readFileSync(path.join(out, "bare.wasm"))) &&
      !text(none.loader).includes("_initialize") &&
      text(main.loader).includes("raw._initialize?.();"),
    `${shown(none.run)}\n${shown(noneLinked)}\n${shown(bare)}`
  )

  // A dependency's C needs the root's grant, as it does natively. The page of
  // tests/link/pkg_link_dep_granted, whose package holds the C.
  const granted = path.join(root, "tests/link/pkg_link_dep_granted")
  const pageOfDependency = (name, manifest) => {
    const dir = path.join(out, "packages", name)
    fs.cpSync(path.join(granted, "node_modules"), path.join(dir, "node_modules"), { recursive: true })
    fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(manifest))
    const entry = path.join(dir, "main.ts")
    fs.writeFileSync(entry, 'import { mul } from "pkg_mul"\nexport const run = (n: i32): i32 => mul(n, 7)\n')
    return compiled(entry, name, ...wasm32)
  }
  const grantedManifest = JSON.parse(text(path.join(granted, "package.json")))
  const allowed = pageOfDependency("dep-granted", grantedManifest)
  const allowedLinked = linked(allowed, "--profile", "wasm-host")
  const product =
    allowedLinked.status === 0 &&
    new WebAssembly.Instance(new WebAssembly.Module(fs.readFileSync(allowed.wasm)), {}).exports.run(6)
  check(
    "page-c: a page links a dependency's C through --emit-link once its root grants it",
    product === 42,
    `run(6) = ${product}\n${shown(allowed.run)}\n${shown(allowedLinked)}`
  )
  const refusedDependency = pageOfDependency("dep-ungranted", {
    ...grantedManifest,
    nish: { capabilities: grantedManifest.nish.capabilities },
  })
  check(
    "page-c: a dependency's C its root does not grant is NL3061 in a page, and writes no link file",
    refusedDependency.run.status === 1 &&
      refusedDependency.run.stderr.includes(
        "the dependency `pkg_mul` compiles the C source `c/mul.c`, which the root package does not grant it"
      ) &&
      !fs.existsSync(refusedDependency.link),
    shown(refusedDependency.run)
  )

  // Every nish.link key is linked, or refused naming what a page takes instead.
  const usesCount = {
    "main.ts": "declare function counted(): i32\nexport const run = (): i32 => counted()\n",
    "count.o": fs.readFileSync(objects.wasm),
    "libcount.a": fs.readFileSync(objects.archive),
    "bitcode.o": fs.readFileSync(objects.bitcode),
    "host.o": fs.readFileSync(objects.host),
    "count.c": fs.readFileSync(path.join(root, "tests/page-c/count.c")),
    "named.c": '#include "named.h"\nint counted(void) { return NAMED; }\n',
    "inc/named.h": "#define NAMED VALUE\n",
  }
  const count = { sources: ["count.c"] }
  for (const [what, link, wanted] of [
    ["sources", count, 1],
    ["includeDirs and defines", { sources: ["named.c"], includeDirs: ["inc"], defines: ["VALUE=11"] }, 11],
    ["objects", { objects: ["count.o"] }, 1],
    ["objects of LLVM bitcode", { objects: ["bitcode.o"] }, 1],
    ["staticLibraries", { staticLibraries: ["libcount.a"] }, 1],
    ["libraries m, c and pthread", { ...count, libraries: ["m", "c", "pthread"] }, 1],
  ]) {
    const name = `key-${what.split(" ").join("-")}`
    const page = compiled(packageOf(name, link, usesCount), name, ...wasm32)
    const wasm = linked(page, "--profile", "wasm-host")
    let answered
    if (wasm.status === 0) {
      const module = new WebAssembly.Module(fs.readFileSync(page.wasm))
      const { _initialize, run } = new WebAssembly.Instance(module, {}).exports
      _initialize?.()
      answered = run()
    }
    check(
      `page-c: nish.link's ${what} reach a page through --emit-link`,
      answered === wanted,
      `run() = ${answered}\n${text(page.link)}${shown(page.run)}\n${shown(wasm)}`
    )
  }
  const native = (value, key) =>
    `\`${value}\` in \`${key}\` is native code's, and a page is a wasm module: name the library's C files in \`sources\``
  for (const [link, message] of [
    [{ ...count, libraries: ["z"] }, native("z", "libraries")],
    [{ ...count, libraryDirs: ["inc"] }, native("inc", "libraryDirs")],
    [{ ...count, pkgConfig: ["zlib"] }, native("zlib", "pkgConfig")],
    [{ ...count, frameworks: ["Metal"] }, native("Metal", "frameworks")],
    [{ ...count, rpath: ["$ORIGIN/lib"] }, native("$ORIGIN/lib", "rpath")],
    [{ objects: ["host.o"] }, "`host.o` is no object file for wasm32, which is what a page links"],
  ]) {
    const key = Object.keys(link).at(-1)
    const page = compiled(packageOf(`no-${key}`, link, usesCount), `no-${key}`, ...wasm32)
    check(
      `page-c: nish.link's ${key} ${JSON.stringify(link[key])} is NL3060 in a page`,
      page.run.status === 1 && page.run.stderr.includes(message),
      shown(page.run)
    )
  }
  // `--emit-dts` beside `--emit-napi` or `--emit-header` is a native library
  // with types, and its `nish.link` is native code's.
  for (const flag of ["--emit-napi", "--emit-header"]) {
    const entry = packageOf("native-types", { libraries: ["z"] }, { "main.ts": CALLS_ONE_MORE })
    const outputs = ["d.ts", "out", "ll"].map((ext) => path.join(out, `native-types.${ext}`))
    const run = compile(entry, "--emit-dts", outputs[0], flag, outputs[1], "-o", outputs[2])
    check(
      `page-c: ${flag} beside --emit-dts compiles a native library, whose nish.link names what native code links`,
      run.status === 0,
      shown(run)
    )
  }

  // The linker warns of a call whose types are not the C function's, and traps there.
  const mismatched = packageOf(
    "mismatched",
    { sources: ["one.c"] },
    { "main.ts": CALLS_ONE_MORE, "one.c": "int one_more(long long n) { return (int)n + 1; }\n" }
  )
  const mismatch = compiled(mismatched, "mismatched", ...wasm32)
  const mismatchLinked = linked(mismatch, "--profile", "wasm-host")
  check(
    "page-c: a declare function whose types are not its C function's stops the link, naming it, and leaves no module",
    mismatchLinked.status === 2 &&
      mismatchLinked.stderr.includes("function signature mismatch: one_more") &&
      mismatchLinked.stderr.includes("error: a declare function and its C function") &&
      !fs.existsSync(mismatch.wasm),
    `${shown(mismatch.run)}\n${shown(mismatchLinked)}`
  )

  const forWasm = packageOf("native-wasm-object", { objects: ["count.o"] }, usesCount)
  fs.writeFileSync(forWasm, "declare function counted(): i32\nexport const main = (): i32 => counted()\n")
  const nativeRun = compile(forWasm, "--link", path.join(out, "native-wasm-object"))
  check(
    "page-c: a wasm object in nish.link's objects is NL3060 in a native build",
    nativeRun.status === 1 &&
      nativeRun.stderr.includes("`count.o` is no object file") &&
      !nativeRun.stderr.includes("for wasm32"),
    shown(nativeRun)
  )

  // A page's module is wasm32 whatever `--target` says, so the C it imports has
  // wasm32's data model, and a module written for a 64-bit target is refused.
  for (const [model, status] of [
    ["ILP32", 0],
    ["LP64", 1],
  ]) {
    const entry = packageOf(
      `model-${model}`,
      { sources: ["one.c"] },
      {
        "main.ts": `// Generated by nish c-import from one.h. Do not edit; regenerate it.\n// Data model: ${model}\n${CALLS_ONE_MORE}`,
        "one.c": ONE_MORE,
      }
    )
    const { run } = compiled(entry, `model-${model}`)
    check(
      `page-c: --emit-dts with no --target ${status === 0 ? "takes" : "refuses"} a c-import module written for ${model}`,
      run.status === status &&
        (status === 0 || run.stderr.includes("written by nish c-import for LP64, and this build is ILP32")),
      shown(run)
    )
  }

  // The flags, each refused before anything is written.
  const never = path.join(out, "never")
  const asPage = [...wasm32, "-o", `${never}.ll`]
  const withLink = ["--emit-link", `${never}.link`]
  const simd = ["--cpu", "simd128"]
  const wasi = ["--profile", "wasi"]
  const broken = packageOf(
    "line\nbreak",
    { sources: ["one.c"] },
    { "main.ts": CALLS_ONE_MORE, "one.c": ONE_MORE }
  )
  for (const [what, entry, flags, message] of [
    ["a page that links C with no --emit-link", calls, asPage, "pass `--emit-link <file>`"],
    ["--emit-link with no file", noC, [...asPage, "--emit-link"], "--emit-link needs a file"],
    ["--emit-link beside --link", noC, [...withLink, "--link", never], "`--emit-link` cannot be used with"],
    [
      "--emit-link beside --emit-ast",
      noC,
      [...wasm32, ...withLink, "--emit-ast"],
      "cannot be used with --emit-ast",
    ],
    [
      "--emit-link beside --emit-checked",
      noC,
      [...wasm32, ...withLink, "--emit-checked"],
      "cannot be used with --emit-checked",
    ],
    ["--emit-link under --profile wasi", noC, [...asPage, ...withLink, ...wasi], "is for a page's module"],
    ["a path to link that holds a line break", broken, [...asPage, ...withLink], "holds a line break"],
    ["--emit-link in a native build", noC, [...withLink, "-o", `${never}.ll`], "is for a page's module"],
    [
      "--cpu simd128 in a native build",
      noC,
      [...simd, "-o", `${never}.ll`],
      "--cpu simd128 is a wasm32 level",
    ],
    ["--cpu simd128 beside --link", noC, [...wasm32, ...simd, "--link", never], "cannot be used with --link"],
    [
      "--cpu simd128 for wasm32-wasi beside --link",
      noC,
      [...simd, "--target", "wasm32-wasi", "--link", never],
      "cannot be used with --link unless --profile wasi is given",
    ],
  ]) {
    const run = compile(entry, ...flags)
    check(
      `page-c: ${what} is refused with exit 2, and nothing is written`,
      run.status === 2 &&
        run.stderr.includes(message) &&
        !fs.existsSync(never) &&
        !fs.existsSync(`${never}.ll`) &&
        !fs.existsSync(`${never}.link`),
      shown(run)
    )
  }

  // C's functions carry `+simd128` when the page is built with it, and LLVM
  // inlines a function only into a caller whose features include its own.
  const one = packageOf(
    "inlined",
    { sources: ["one.c"] },
    {
      "main.ts": CALLS_ONE_MORE,
      "one.c": ONE_MORE,
    }
  )
  const fast = ["--profile", "wasm-host", "--opt", "speed", "--cpu", "simd128"]
  const inlined = compiled(one, "inlined", ...wasm32, "--cpu", "simd128")
  const called = compiled(one, "called", ...wasm32)
  const [inlinedLinked, calledLinked] = [linked(inlined, ...fast), linked(called, ...fast)]
  const counts = [inlinedLinked, calledLinked].every((run) => run.status === 0)
    ? [sectionCount(inlined.wasm, CODE), sectionCount(called.wasm, CODE)]
    : []
  check(
    "page-c: a one-line C function is inlined into its Nish caller under --opt speed --cpu simd128, given to nish as well",
    counts[1] - counts[0] === 1,
    `functions: ${counts.join(" and ")}\n${shown(inlinedLinked)}\n${shown(calledLinked)}`
  )
  const attributes = /attributes #\d+ = \{ [^}]*"target-features"="\+simd128"/
  check(
    "page-c: --cpu simd128 writes the feature in the IR, and a page without it has none",
    attributes.test(text(inlined.modules[0])) && !text(called.modules[0]).includes("simd128"),
    text(inlined.modules[0])
  )
  // WP38 S19: a WASI build takes the level too, by its profile or by its target.
  for (const [what, name, flags] of [
    ["--profile wasi", "profile-wasi", wasi],
    ["--target wasm32-wasi", "target-wasi", ["--target", "wasm32-wasi"]],
  ]) {
    const at = path.join(out, `simd-${name}.ll`)
    const run = compile(noC, ...simd, ...flags, "-o", at)
    check(
      `page-c: --cpu simd128 with ${what} is accepted and writes the feature in the IR`,
      run.status === 0 && attributes.test(text(at)),
      shown(run)
    )
  }
}
