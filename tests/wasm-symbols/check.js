// The checks of tests/run.js's wasm-symbols section: which runtime symbols a
// freestanding wasm32 module links, whether any `std/` module needs one that does
// not, and whether the searches such a module links answer as the native ones do.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pool, run } from "../pool.js"
import { NOT_IMPORTED, UNLINKED } from "./symbols.js"

/** wasm-ld stops naming undefined symbols after this many. */
const NAMED = 20

/** The page links: the flags of scripts/build.sh, and the memories the IR is compiled for. */
const LINKS = [
  { name: "wasm", memories: "1", flags: ["--profile", "wasm"] },
  { name: "wasm-host-1", memories: "1", flags: ["--profile", "wasm-host", "--memories", "1"] },
  { name: "wasm-host-2", memories: "2", flags: ["--profile", "wasm-host"] },
]

/** The probes main.ts prints for each `i`, in its order, and the module each is exported by. */
const PROBES = [
  { file: "search", kernel: "nish_str_index_of_any" },
  { file: "scan", kernel: "nish_regex_scan" },
  { file: "heading", kernel: null },
]

/** Every `.ll` under `dir`. */
const irFiles = (dir) =>
  fs
    .readdirSync(dir, { recursive: true })
    .filter((file) => file.endsWith(".ll"))
    .map((file) => path.join(dir, file))

/** The functions `ir` declares for the linker to find: not an `llvm.` one, nor an import the page's loader answers. */
const externs = (ir) => {
  const imports = new Set([...ir.matchAll(/^attributes (#\d+) = .*"wasm-import-module"/gm)].map((m) => m[1]))
  return [...ir.matchAll(/^declare .*?@([\w.]+)\(.*\)(?: (#\d+))?/gm)]
    .filter((m) => !m[1].startsWith("llvm.") && !imports.has(m[2]))
    .map((m) => m[1])
}

/** `items` in runs of at most `n`. */
const chunks = (items, n) =>
  Array.from({ length: Math.ceil(items.length / n) }, (_, i) => items.slice(i * n, i * n + n))

/**
 * Runs the checks. `std` names every `std/` module as `std/<path>.ts`, and `out`
 * is an empty directory they may write in.
 */
export const runWasmSymbolChecks = async ({ root, nish, out, std, check, shown }) => {
  // Each job is one small compile or link, of a few tens of megabytes.
  const jobs = Math.max(1, Math.min(8, os.availableParallelism()))
  const here = path.join(root, "tests", "wasm-symbols")
  const at = (...names) => path.join(out, ...names)
  const spawn = (command, args, cwd = root) => run(command, args, { cwd, encoding: "utf8" })
  const link = (inputs, wasm, flags) =>
    spawn("bash", ["scripts/build.sh", ...inputs, "runtime/runtime-wasm.c", ...flags, "-o", wasm])

  // ---- The runtime table -------------------------------------------------------
  //
  // A module that takes the address of a set of runtime functions, linked as a
  // page is. Taking the address needs the definition a call would, and no
  // arguments made up for it.
  const tables = {}
  for (const memories of ["1", "2"]) {
    const ll = at(`table-${memories}.ll`)
    const compiled = spawnSync(
      nish,
      [
        "tests/cases/string_params.ts",
        "--runtime-decls",
        "--target",
        "wasm32",
        "--memories",
        memories,
        "-o",
        ll,
      ],
      { cwd: root, encoding: "utf8" }
    )
    tables[memories] = compiled.status === 0 ? fs.readFileSync(ll, "utf8") : ""
  }
  const table = externs(tables["1"])
  const unlinked = Object.values(UNLINKED).flat()
  const linked = table.filter((name) => !unlinked.includes(name))

  /** Links a module that needs each of `names`, as `target` says. */
  const probe = (label, names, target) => {
    const ir = tables[target.memories]
    const declared = new Map(
      [...ir.matchAll(/^(declare .*?@([\w.]+)\(.*\))(?: #\d+)?$/gm)].map((m) => [m[2], m[1]])
    )
    const ll = at(`${label}-${target.name}.ll`)
    fs.writeFileSync(
      ll,
      [
        // The template's export line names its own functions: without one naming
        // `probe`, a wasm-host link drops it, and links whatever it needs or not.
        ...ir.split("\n").filter((line) => /^(target |; nish\.(?!exports)|%[\w.]+ = type )/.test(line)),
        "; nish.exports probe",
        ...names.map((name) => declared.get(name) ?? `declare void @${name}()`),
        "@sink = internal global i64 0",
        "define void @probe() {",
        ...names.map((name) => `  store volatile i64 ptrtoint (ptr @${name} to i64), ptr @sink`),
        "  ret void",
        "}",
        "",
      ].join("\n")
    )
    return link([ll], at(`${label}-${target.name}.wasm`), target.flags)
  }

  // Each by itself under --profile wasm, because scripts/build.sh adds a runtime
  // unit for the names it reads in the IR: a function it links only beside
  // another one would pass in the module that needs them all.
  const [all, alone, byLinker, byScript] = await Promise.all([
    Promise.all(LINKS.map((target) => probe("all", linked, target))),
    pool(linked, jobs, async (name) =>
      (await probe(`alone-${name}`, [name], LINKS[0])).status === 0 ? [] : [name]
    ),
    pool(chunks([...UNLINKED.compiler, ...UNLINKED.root, ...UNLINKED.linker], NAMED), jobs, async (names) => {
      const r = await probe(`left-${names[0]}`, names, LINKS[1])
      return names.filter((name) => !new RegExp(`undefined symbol: ${name}$`, "m").test(r.stderr))
    }),
    pool(UNLINKED.script, jobs, async (name) => {
      const r = await probe(`script-${name}`, [name], LINKS[1])
      return r.status !== 0 && /^error: .*--profile/m.test(r.stderr) && !r.stderr.includes("undefined symbol")
        ? []
        : [name]
    }),
  ])
  for (const [i, target] of LINKS.entries()) {
    check(
      `wasm-symbols: every runtime function tests/wasm-symbols/symbols.js does not list links into a ${target.name} module`,
      linked.length > 0 && all[i].status === 0,
      `link it (runtime/runtime-wasm.c, or an archive member of scripts/build.sh), or refuse it and list it\n${shown(all[i])}`
    )
  }
  check(
    "wasm-symbols: each of them links by itself too, whichever others the module needs",
    alone.flat().length === 0,
    `scripts/build.sh links these only beside another: ${alone.flat().join(", ")}`
  )
  const missing = [...UNLINKED.compiler, ...UNLINKED.script, ...UNLINKED.root].filter(
    (name) => !table.includes(name)
  )
  const stale = [...byLinker, ...byScript].flat()
  check(
    "wasm-symbols: every runtime function tests/wasm-symbols/symbols.js lists is in the runtime table, and stops the link its group says",
    missing.length === 0 && stale.length === 0,
    `not in the table: ${missing.join(", ")}\nlinks now, or stops another way: ${stale.join(", ")}`
  )

  // ---- The standard library ----------------------------------------------------
  //
  // A program that imports one name of each module, which compiles the whole
  // module: `--profile wasm` exports every function of it, so a call the program
  // never reaches still has to link.
  const allowed = [...linked, ...UNLINKED.script, ...UNLINKED.linker]
  // A `.windows.ts` twin is what its module is on that target alone.
  const modules = std.filter((file) => !file.endsWith(".windows.ts"))
  const swept = await pool(modules, jobs, async (file) => {
    const name = /^export (?:const|function|class|enum|interface|type) (\w+)/m.exec(
      fs.readFileSync(path.join(root, file), "utf8")
    )?.[1]
    const dir = at("std", file.replaceAll("/", "_"))
    fs.mkdirSync(dir, { recursive: true })
    const specifier = file.replace(/^std\//, "nish/").replace(/\.ts$/, "")
    fs.writeFileSync(
      path.join(dir, "main.ts"),
      `import { ${name} } from "${specifier}"\n\nexport const nothing = (): i32 => 0\n`
    )
    const r = await spawn(
      nish,
      [
        "main.ts",
        ...["--allow-panics", "--target", "wasm32", "--memories", "1"],
        // `nish/gpu`'s classes are the page's, so a build of it names the page's half.
        ...(file.startsWith("std/gpu/") ? ["--host", path.join(root, "std/gpu/web.ts")] : []),
        ...["-o", `ll${path.sep}`],
      ],
      dir
    )
    if (r.status !== 0) {
      // Refused for the target, in the words every such refusal has.
      const refused = / error: .*\ba (?:freestanding )?wasm32 build\b/.test(r.stderr)
      return { file, linked: false, wrong: refused || NOT_IMPORTED.includes(file) ? "" : shown(r) }
    }
    if (NOT_IMPORTED.includes(file)) {
      return { file, linked: true, wrong: "compiles now: take it out of NOT_IMPORTED in symbols.js" }
    }
    const irs = irFiles(path.join(dir, "ll")).map((ll) => fs.readFileSync(ll, "utf8"))
    const defined = new Set(
      irs.flatMap((ir) => [...ir.matchAll(/^define .*?@([\w.]+)\(/gm)].map((m) => m[1]))
    )
    // A module with root storage writes the arena reset that keeps it.
    const answered = defined.has("nish_reset_arena") ? [...allowed, ...UNLINKED.root] : allowed
    const needs = [...new Set(irs.flatMap(externs))].filter(
      (symbol) => !defined.has(symbol) && !answered.includes(symbol)
    )
    return { file, linked: true, wrong: needs.join(", ") }
  })
  const wrong = swept.filter((m) => m.wrong !== "")
  check(
    "wasm-symbols: every std/ module either compiles for wasm32 to calls that link there or is refused by a diagnostic that says the target is why",
    wrong.length === 0 && swept.filter((m) => m.linked).length > 100,
    `${swept.filter((m) => m.linked).length} compiled\n${wrong.map((m) => `${m.file}: ${m.wrong}`).join("\n")}`
  )

  // ---- The searches, run -------------------------------------------------------
  //
  // main.ts prints each module's probes natively; the page calls the same probes.
  // `-g` keeps the function names, which is how a wasm-host module shows what it
  // carries, and the other two are the paths a flag of the link chooses.
  const native = at("native")
  const built = await spawn(nish, [
    path.join(here, "main.ts"),
    "--allow-panics",
    "-o",
    at("native-ll") + path.sep,
    "--link",
    native,
  ])
  const answers =
    built.status === 0 ? spawnSync(native, [], { encoding: "utf8" }).stdout.trimEnd().split("\n") : []
  check(
    "wasm-symbols: the probes compile natively, and the two searches find something in a third of them or more",
    answers.length === 3000 &&
      [0, 1].every((k) => answers.filter((line) => Number(line.split(" ")[k]) >= 0).length > 1000),
    shown(built)
  )
  const programs = [...PROBES.map((p) => p.file), "plain"]
  const compiled = await pool(
    programs.flatMap((file) => ["1", "2"].map((memories) => [file, memories])),
    jobs,
    ([file, memories]) =>
      spawn(nish, [
        path.join(here, `${file}.ts`),
        "--allow-panics",
        "--target",
        "wasm32",
        "--memories",
        memories,
        "-o",
        at(`${file}-${memories}`) + path.sep,
      ])
  )
  if (
    !check(
      "wasm-symbols: the probes compile for wasm32, over one memory and over two",
      compiled.every((r) => r.status === 0),
      compiled.map(shown).join("\n")
    )
  ) {
    return
  }
  const builds = programs.flatMap((file) =>
    LINKS.flatMap((target) =>
      [[], ["-g"], ["--cpu", "simd128"], ["--opt", "speed"]].map((extra) => ({ file, target, extra }))
    )
  )
  const results = await pool(builds, jobs, async ({ file, target, extra }) => {
    const wasm = at(`${file}-${target.name}${extra.join("")}.wasm`)
    const r = await link(irFiles(at(`${file}-${target.memories}`)), wasm, [...target.flags, ...extra])
    return { file, target, extra, r, bytes: r.status === 0 ? fs.readFileSync(wasm) : null }
  })
  const column = Object.fromEntries(
    PROBES.map((p, k) => [p.file, answers.map((line) => Number(line.split(" ")[k]))])
  )
  for (const { file } of PROBES) {
    const differ = results
      .filter((b) => b.file === file)
      .map((b) => {
        const name = [b.target.name, ...b.extra].join(" ")
        if (b.bytes === null) {
          return `${name}: ${shown(b.r)}`
        }
        const exported = new WebAssembly.Instance(new WebAssembly.Module(b.bytes), {}).exports[file]
        const i = column[file].findIndex((want, k) => exported(k) !== want)
        return i < 0 ? "" : `${name}: ${file}(${i}) is ${exported(i)}, natively ${column[file][i]}`
      })
      .filter((line) => line !== "")
    check(
      `wasm-symbols: ${file}.ts links into every page module with no runtime but runtime-wasm.c named, and answers in Node as it does natively`,
      column[file].length > 0 && differ.length === 0,
      differ.join("\n")
    )
  }
  const named = results.filter((b) => b.extra[0] === "-g" && b.bytes !== null)
  // The section of function names, and not the DWARF, which describes every one a module declares.
  const functionNames = (bytes) =>
    WebAssembly.Module.customSections(new WebAssembly.Module(bytes), "name")
      .map((section) => Buffer.from(section).toString("latin1"))
      .join("")
  // --profile wasm keeps every function of the files it links, so there plain.ts,
  // which imports the file that calls the search, has it.
  const carried = named.filter(
    (b) =>
      !(b.file === "plain" && b.target.name === "wasm") &&
      PROBES.some(
        (p) => p.kernel !== null && functionNames(b.bytes).includes(p.kernel) !== (b.file === p.file)
      )
  )
  check(
    "wasm-symbols: a module that calls one search carries it and not the other, and one that calls neither carries neither",
    named.length === programs.length * LINKS.length && carried.length === 0,
    carried.map((b) => `${b.file} ${b.target.name}`).join("\n")
  )
}
