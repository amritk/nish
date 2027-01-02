/**
 * The WebAssembly targets: the host module, the pages and WASI.
 */
import { spawnSync } from "node:child_process"
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"
import zlib from "node:zlib"
import { createRequire } from "node:module"
import { tsUnder } from "../self/corpus.js"
import { NISH_STORE_SIZE_BUDGET, WASM_HOST_SIZE_BUDGETS, WASM_PLAIN_DIGESTS } from "../runtime-budgets.js"
import { ALLOW_PANICS, listsAllowPanics } from "../allow-panics.js"
import { defaultJobs, pool, run as spawnAsync } from "../pool.js"
import { typeCheckProject } from "../typecheck.js"
import { NODE_FLAGS as emitTsNodeFlags } from "../differential/emit-ts.js"
import { runPageBox3dChecks } from "../page-box3d/check.js"
import { runPageJoltChecks } from "../page-jolt/check.js"
import { runWasmSymbolChecks } from "../wasm-symbols/check.js"
import {
  HAS_CLANG,
  HAS_LLVM_AS,
  NISH,
  WASI_SYSROOT,
  buildDir,
  casesDir,
  check,
  dealtHere,
  has,
  linkDir,
  normaliseProducer,
  only,
  relayDatagram,
  root,
  runUnderPrelude,
  selects,
  shown,
  skip,
  spawnNish,
  stdModuleFiles,
  stripHeader,
  wasmHostCompile,
  wasmHostLink,
  wasmHostTools,
  picks,
} from "./harness.js"

export const nishRunnerSections = () => {
  // ---- The golden runner written in Nish ---------------------------------------------
  // `tests/nish/run.ts` is the suite's section A — the golden cases — implemented in
  // the language instead of in Node, on top of `std/testing`, `std/text` and the three
  // builtins that made it possible (`readdirSync`, `spawnSyncTo`, `monotonicNanos`).
  // It is the only thing here that exercises those three together on a real workload
  // rather than in a case written to pin one rule.
  //
  // This runs it over the `pop` and `host_import` cases and not over the corpus, deliberately: the
  // runner spawns a compiler per case, so a full pass costs about four and a half
  // minutes, and paying that on every `npm test` would double the suite to prove
  // what a handful of cases already prove — one golden, one native round trip and
  // three rejections. `npm run test:nish` is the full pass, and CI's `runner` job
  // runs it on the Release PR and the release tag (`.claude/testing.md`).
  if (dealtHere("nishRunner")) {
    const irDir = path.join(buildDir, "nish-runner.ir") + path.sep
    const runnerExe = path.join(buildDir, "nish-runner")
    const built = spawnNish([path.join("tests", "nish", "run.ts"), "-o", irDir, "--link", runnerExe], {
      cwd: root,
    })
    if (check("tests/nish/run.ts compiles and links", built.status === 0, String(built.stderr))) {
      // cwd is the repository root because the runner addresses `tests/cases` and
      // the compiler by relative path: there is no `cwd` builtin for it to build
      // an absolute one from, which is also why it folds `<root>/` out of a
      // golden rather than into its own output. `--compiler` names the compiler
      // under test, where the runner's own default is build/nish.
      const ran = spawnSync(runnerExe, ["pop", "--compiler", path.relative(root, NISH), "--jobs", "1"], {
        cwd: root,
      })
      const report = String(ran.stdout)
      check(
        "the Nish runner agrees with the goldens over the `pop` cases (one golden, one native run, three rejections)",
        ran.status === 0 && / 0 failed, /.test(report),
        report + String(ran.stderr)
      )
      // A wasm32 case compiles with `--memories 1` unless its `.args` name a count
      // (`caseCompileArgs`). The runner restates that rule, and CI walks the whole
      // corpus through it only on the Release PR, so a drift in this rule shows here first.
      const wasm = spawnSync(
        runnerExe,
        ["host_import", "--compiler", path.relative(root, NISH), "--jobs", "1"],
        {
          cwd: root,
        }
      )
      check(
        "the Nish runner agrees with the wasm32 goldens over the `host_import` cases, which pin one memory",
        wasm.status === 0 && / [1-9]\d* passed, 0 failed, /.test(String(wasm.stdout)),
        String(wasm.stdout) + String(wasm.stderr)
      )
      // A link program's `ulimit` file. This one exits 1 only when the runner
      // applies it: with descriptors to spare the relay opens and it exits 0.
      const limited = spawnSync(
        runnerExe,
        ["net_relay_no_poll", "--compiler", path.relative(root, NISH), "--jobs", "1"],
        { cwd: root, encoding: "utf8" }
      )
      check(
        "the Nish runner runs a link program under its `ulimit` file (`net_relay_no_poll`)",
        limited.status === 0 && / [1-9]\d* passed, 0 failed, /.test(limited.stdout),
        limited.stdout + limited.stderr
      )
      // `--shard`, which CI's `runner` job splits the corpus with: two halves of
      // the same selection pass between them exactly the checks the whole does,
      // so no program is dropped or run twice. A spec outside 1..n is refused.
      // `--jobs 1` is the runner in one process, the way a `--jobs` child runs.
      const passed = (args) => {
        const r = spawnSync(
          runnerExe,
          ["pop", "--compiler", path.relative(root, NISH), "--jobs", "1", ...args],
          {
            cwd: root,
          }
        )
        const m = / (\d+) passed, 0 failed, /.exec(String(r.stdout))
        return r.status === 0 && m ? Number(m[1]) : -1
      }
      const whole = passed([])
      const halves = [passed(["--shard", "1/2"]), passed(["--shard", "2/2"])]
      const refused = spawnSync(
        runnerExe,
        ["pop", "--compiler", path.relative(root, NISH), "--shard", "3/2"],
        {
          cwd: root,
        }
      )
      check(
        "the Nish runner's --shard 1/2 and 2/2 pass the `pop` cases' checks between them, and 3/2 is refused",
        whole > 0 && halves.every((n) => n > 0) && halves[0] + halves[1] === whole && refused.status !== 0,
        `whole ${whole}, halves ${halves.join(" + ")}, 3/2 exited ${refused.status}`
      )
      // `--jobs`, which CI's `runner` job runs with: the two processes of each
      // half pass between them exactly the checks that half passes alone, and
      // the last line is their summaries summed in the runner's own words, so
      // the slice arithmetic and the summing are pinned.
      const parallel = (shard) => {
        const r = spawnSync(
          runnerExe,
          ["pop", "--compiler", path.relative(root, NISH), "--shard", shard, "--jobs", "2"],
          { cwd: root, encoding: "utf8" }
        )
        const m = /\ngolden cases: (\d+) passed, 0 failed, \d+ skipped\n$/.exec(r.stdout)
        return r.status === 0 && m ? Number(m[1]) : -1
      }
      const parallelHalves = [parallel("1/2"), parallel("2/2")]
      check(
        "the Nish runner's --jobs 2 passes, over each half, the checks its --shard does in one process",
        parallelHalves[0] === halves[0] && parallelHalves[1] === halves[1],
        `runner halves ${halves.join(" + ")}, parallel halves ${parallelHalves.join(" + ")}`
      )
    }
  }

  // ---- Paths only one runner creates ---------------------------------------------------
  // tests/run.js builds a link program in `build/test/link/<name>/`, and
  // tests/nish/run.ts builds it elsewhere and creates only `build/test/`. A
  // program that opens a file under the first directory passes here and fails in
  // CI's `runner` job, which runs on the Release PR alone.
  if (dealtHere("nishRunner")) {
    const sources = [path.join("tests", "cases"), path.join("tests", "link")].flatMap((dir) =>
      tsUnder(path.join(root, dir)).map((file) => path.join(dir, file))
    )
    const named = sources.flatMap((file) =>
      fs
        .readFileSync(path.join(root, file), "utf8")
        .split("\n")
        .flatMap((line, i) =>
          line.includes("build/test/link") && !/^\s*(?:\/\/|\/?\*)/.test(line)
            ? [`${file}:${i + 1}: ${line.trim()}`]
            : []
        )
    )
    check(
      "nish-runner: no test program names `build/test/link`, a directory only tests/run.js creates",
      sources.length > 0 && named.length === 0,
      `write under \`build/test/\` itself instead:\n${named.join("\n")}`
    )
  }

  // ---- The Nish runner's deal ----------------------------------------------------------
  // The section above built `build/nish-runner` in this shard; these read the deal it makes from `tests/runner-costs.json`
  // through `--list`, which runs nothing, and the `TIME` lines that table is
  // measured from.
  if (dealtHere("nishRunner")) {
    const runnerExe = path.join(buildDir, "nish-runner")
    const list = (...args) =>
      String(
        spawnSync(runnerExe, ["--list", ...args], { cwd: root, encoding: "utf8", timeout: 60000 }).stdout
      )
        .split("\n")
        .filter((line) => line.length > 0)
    const dealt = spawnSync(
      process.execPath,
      [path.join("scripts", "shard-costs.mjs"), "--check-runner", runnerExe, "6", "4"],
      { cwd: root, encoding: "utf8", timeout: 120000 }
    )
    const carried = /items carry ([\d., ]+) s,/.exec(String(dealt.stdout))
    const loads = carried ? carried[1].split(", ").map(Number) : []
    check(
      "the Nish runner deals its cases and link programs by cost: six slices cover the corpus once and carry the same seconds to within 2",
      dealt.status === 0 && loads.length === 6 && Math.max(...loads) - Math.min(...loads) <= 2,
      String(dealt.stdout) + String(dealt.stderr)
    )
    // The two cases write one file under `build/test`, so two processes must
    // never hold one each. They cost much the same, so a deal that took them for
    // two items would put one in each half.
    const halves = [list("io_nish_import", "--shard", "1/2"), list("io_nish_import", "--shard", "2/2")]
    check(
      "the Nish runner deals `io_nish_import` and `io_nish_import_global`, which share a file, to one process",
      halves.some(
        (half) => half.includes("case io_nish_import") && half.includes("case io_nish_import_global")
      ),
      halves.map((half) => half.join(", ")).join(" | ")
    )
    const timed = spawnSync(runnerExe, ["pop", "--compiler", path.relative(root, NISH), "--jobs", "1"], {
      cwd: root,
      encoding: "utf8",
      timeout: 300000,
    })
    const popCases = list("pop").filter((line) => line.startsWith("case "))
    const untimed = popCases.filter(
      (line) => !new RegExp(`^TIME  case/${line.slice(5)} \\d+ ms$`, "m").test(timed.stdout)
    )
    check(
      "the Nish runner prints a `TIME  case/<name> <ms> ms` line for each golden case it runs",
      popCases.length > 0 && untimed.length === 0,
      `${popCases.length} cases, without a line: ${untimed.join(", ")}`
    )
  }
}

/**
 * A page's module that hashes the keys of a `Map` or `Set` gets its two hash
 * keys from the page, through the import `nish.entropy` (#3693). The programs
 * are tests/host-import/hash-seed, built as a page builds them and run in Node
 * through the loaders the compiler wrote, two processes each.
 */
const hashSeedChecks = async () => {
  const why = wasmHostTools()
  if (why !== null) {
    skip(`wasm-hash-seed: ${why}`)
    return
  }
  const source = (name) => path.join(root, "tests", "host-import", "hash-seed", name)
  const dir = path.join(buildDir, "wasm-hash-seed")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const at = (name) => path.join(dir, name)
  // A key of each type: an `f64` hashes its bits under no key, so that program
  // asks for none, and an `i32` one needs no more of the runtime than the arena.
  const counting = (type) =>
    [
      `export const distinct = (xs: ${type}[]): i32 => {`,
      `  const seen = new Set<${type}>()`,
      "  for (const x of xs) {",
      "    seen.add(x)",
      "  }",
      "  return seen.size",
      "}",
      "",
    ].join("\n")
  fs.writeFileSync(at("unkeyed.ts"), counting("f64"))
  fs.writeFileSync(at("numbers.ts"), counting("i32"))
  const one = ["--memories", "1"]
  const programs = [
    { as: "repro1", file: source("repro.ts"), flags: one },
    { as: "repro2", file: source("repro.ts"), flags: [] },
    { as: "keys1", file: source("keys.ts"), flags: one },
    { as: "keys2", file: source("keys.ts"), flags: [] },
    { as: "hosted", file: source("hosted.ts"), flags: ["--host", source("host.ts")] },
    { as: "unkeyed", file: at("unkeyed.ts"), flags: one },
    { as: "numbers", file: at("numbers.ts"), flags: one },
    { as: "threaded", file: source("threaded.ts"), flags: ["--threads"] },
    { as: "wasi", file: source("repro.ts"), flags: [], target: "wasm32-wasi" },
    { as: "native", file: source("repro.ts"), flags: [], target: null },
  ]
  const compiled = await pool(programs, defaultJobs(), ({ as, file, flags, target = "wasm32" }) => {
    fs.mkdirSync(at(as), { recursive: true })
    const triple = target === null ? [] : ["--target", target]
    const types = ["--emit-dts", at(`${as}/main.d.ts`)]
    // strict: a page's library with a keyed Map or Set builds under the default, as #3693's did.
    return spawnAsync(NISH, [file, ...triple, ...flags, ...types, "-o", `${at(as)}${path.sep}`], {
      cwd: root,
      encoding: "utf8",
    })
  })
  const built = compiled.every((r) => r.status === 0)
  check(
    "wasm-hash-seed: programs with a keyed Map or Set compile for a page and for WASI",
    built,
    compiled.map(shown).join("\n")
  )
  if (!built) {
    return
  }
  const units = (as) =>
    fs
      .readdirSync(at(as))
      .filter((f) => f.endsWith(".ll"))
      .sort()
      .map((f) => at(`${as}/${f}`))
  const irOf = (as) =>
    units(as)
      .map((f) => fs.readFileSync(f, "utf8"))
      .join("\n")
  const loaderOf = (as) => at(`${as}/main.mjs`)
  const entropyImport = /^attributes #\d+ = \{ "wasm-import-module"="nish" "wasm-import-name"="entropy" \}$/m
  check(
    "wasm-hash-seed: a page's module defines both keys and fills them from nish.entropy, and a WASI one from getentropy",
    ["repro1", "repro2"].every(
      (as) =>
        /^@nish_hash_key = linkonce_odr global /m.test(irOf(as)) &&
        entropyImport.test(irOf(as)) &&
        !irOf(as).includes("getentropy")
    ) &&
      irOf("wasi").includes("call i32 @getentropy(") &&
      !irOf("wasi").includes("nish_entropy"),
    irOf("repro2")
      .split("\n")
      .filter((line) => /hash_key = |entropy/.test(line))
      .join("\n")
  )
  check(
    "wasm-hash-seed: a program whose keys no secret hashes has no entropy import and a loader that does not mention one",
    !irOf("unkeyed").includes("entropy") && !fs.readFileSync(loaderOf("unkeyed"), "utf8").includes("entropy")
  )
  check(
    "wasm-hash-seed: the loader of a compile for WASI or for the host does not mention the entropy import",
    ["wasi", "native"].every((as) => !fs.readFileSync(loaderOf(as), "utf8").includes("entropy"))
  )

  const probe = source("probe.c")
  const page = ["--profile", "wasm-host"]
  const plain = ["--profile", "wasm"]
  const links = [
    { name: "--profile wasm", as: "repro1", flags: plain },
    { name: "--profile wasm-host, one memory", as: "repro1", flags: [...page, ...one] },
    { name: "--profile wasm-host, two memories", as: "repro2", flags: page },
    { name: "--profile wasm, its keys read", as: "keys1", c: [probe], flags: plain },
    { name: "--profile wasm -g, its keys read", as: "keys1", c: [probe], flags: [...plain, "-g"] },
    { name: "one memory, its keys read", as: "keys1", c: [probe], flags: [...page, ...one] },
    { name: "two memories, its keys read", as: "keys2", c: [probe], flags: page },
    { name: "beside a host module", as: "hosted", flags: page },
  ]
  // IR handed to build.sh as bitcode and as objects, which it links too.
  if (HAS_LLVM_AS) {
    const forms = units("numbers").map((ll) => [ll, `${ll}.bc`, `${ll}.o`])
    const made = forms.flatMap(([ll, bitcode, object]) => [
      spawnSync("llvm-as", [ll, "-o", bitcode], { encoding: "utf8" }),
      spawnSync("clang", ["--target=wasm32-unknown-unknown", "-mbulk-memory", "-c", bitcode, "-o", object], {
        encoding: "utf8",
      }),
    ])
    check(
      "wasm-hash-seed: the modules assemble to bitcode and to objects",
      made.every((r) => r.status === 0),
      made.map(shown).join("\n")
    )
    for (const [column, form] of [
      [1, "bitcode"],
      [2, "objects"],
    ]) {
      links.push({
        name: `--profile wasm from ${form}`,
        as: "numbers",
        main: forms.map((files) => files[column]),
        flags: plain,
      })
    }
  } else {
    skip("wasm-hash-seed: no llvm-as: the links from bitcode and from objects are not made")
  }
  // C the compile never heard of: the loader still calls the `_initialize`
  // that runs the constructors of a page with C.
  if (WASI_SYSROOT) {
    links.push({ name: "with C linked in", as: "keys2", flags: [...page, "--link-source", probe] })
  } else {
    skip("wasm-hash-seed: no WASI sysroot (set WASI_SYSROOT): a page with C linked in is not run")
  }
  const env = WASI_SYSROOT ? { ...process.env, WASI_SYSROOT } : process.env
  const link = ({ as, main = units(as), c = [], flags }, out) =>
    spawnAsync("bash", ["scripts/build.sh", ...main, "runtime/runtime-wasm.c", ...c, "-o", out, ...flags], {
      cwd: root,
      encoding: "utf8",
      env,
    })
  const wasmOf = (i) => at(`link${i}.wasm`)
  const others = [
    { as: "unkeyed", flags: plain },
    { as: "unkeyed", flags: [...page, ...one] },
    { as: "threaded", c: [probe], flags: [...page, "--threads"] },
  ]
  const linked = await pool([...links, ...others], defaultJobs(), (it, i) => link(it, wasmOf(i)))
  for (const [i, it] of links.entries()) {
    check(
      `wasm-hash-seed: ${it.name}: links with nothing beside the runtime to define the key`,
      linked[i].status === 0,
      shown(linked[i])
    )
  }
  if (linked.some((r) => r.status !== 0)) {
    check("wasm-hash-seed: the unkeyed and threaded modules link", false, linked.map(shown).join("\n"))
    return
  }
  const importsOf = (i) =>
    WebAssembly.Module.imports(new WebAssembly.Module(fs.readFileSync(wasmOf(i)))).map(
      (it) => `${it.module}.${it.name}`
    )
  const unkeyed = [importsOf(links.length), importsOf(links.length + 1)]
  check(
    "wasm-hash-seed: the unkeyed module imports nothing under --profile wasm or wasm-host",
    unkeyed.every((names) => names.length === 0),
    JSON.stringify(unkeyed)
  )

  // The last pair is the mutant: keys2's loader answering one constant word.
  const loader = fs.readFileSync(loaderOf("keys2"), "utf8")
  const constant = loader.replace("crypto.getRandomValues(new Uint32Array(1))[0]", "7")
  fs.writeFileSync(at("constant.mjs"), constant)
  const keyed = links.findIndex((it) => it.as === "keys2")
  const pairs = [
    ...links.map((it, i) => `${loaderOf(it.as)}=${wasmOf(i)}`),
    `${at("constant.mjs")}=${wasmOf(keyed)}`,
  ]
  const node = (args) => spawnAsync(process.execPath, args, { cwd: dir, encoding: "utf8", timeout: 60000 })
  const [first, second, shared] = await Promise.all([
    node([source("drive.mjs"), ...pairs]),
    node([source("drive.mjs"), ...pairs]),
    node([source("shared.mjs"), loaderOf("threaded"), wasmOf(links.length + 2)]),
  ])
  const ran = first.status === 0 && second.status === 0
  check(
    "wasm-hash-seed: every module loads and runs in Node, in two processes",
    ran,
    `${shown(first)}\n${shown(second)}`
  )
  if (!ran) {
    return
  }
  const rows = [first, second].map((r) =>
    r.stdout
      .trim()
      .split("\n")
      .map((line) => JSON.parse(line))
  )
  /** Whether both keys are filled, every half of them, and no half is the same in the two processes. */
  const fresh = (a, b) =>
    a.keys.flat().every((half) => half !== 0) && a.keys.flat().every((half, i) => half !== b.keys.flat()[i])
  for (const [i, it] of links.entries()) {
    const [a, b] = [rows[0][i], rows[1][i]]
    const words = it.as === "hosted" || it.as === "numbers" ? 4 : 8
    check(
      `wasm-hash-seed: ${it.name}: counts 3 distinct numbers, and draws each key once, four random words`,
      a.imports.includes("entropy") && a.answers.every((n) => n === 3) && a.words === words,
      JSON.stringify(a)
    )
    check(
      `wasm-hash-seed: ${it.name}: runs under no fixed key when the source throws or the host withholds it`,
      a.failures.every((f) => String(f).includes("no entropy")) && a.withheld.startsWith("LinkError"),
      JSON.stringify(a)
    )
    if (it.name === "with C linked in") {
      check(
        "wasm-hash-seed: with C linked in: a second _initialize after a source that threw fills the key",
        a.retried !== null && a.retried.first.includes("no entropy") && a.retried.key !== 0,
        JSON.stringify(a)
      )
    }
    if (a.keys !== null) {
      check(
        `wasm-hash-seed: ${it.name}: both keys are filled, and differ between two processes`,
        fresh(a, b),
        JSON.stringify([a.keys, b.keys])
      )
    }
  }
  const [fixedA, fixedB] = rows.map((r) => r[links.length])
  check(
    "wasm-hash-seed: a loader that answers a constant gives two processes one key, which the check above refuses",
    constant !== loader && fixedA.keys !== null && !fresh(fixedA, fixedB),
    JSON.stringify([fixedA.keys, fixedB.keys])
  )
  const sides = shared.status === 0 ? JSON.parse(shared.stdout) : null
  check(
    "wasm-hash-seed: --threads: a worker makes no key of its own, and reads the page's once it is filled",
    sides !== null &&
      sides.early === "a worker reached a page import" &&
      sides.page.every((half) => half !== 0) &&
      String(sides.page) === String(sides.worker),
    shown(shared)
  )
}

export const wasiLinksSections = async () => {
  // What the wasm page tests run a host module with an `enum` under: see tests/ts-transform.js.
  const TS_TRANSFORM = pathToFileURL(path.join(root, "tests", "ts-transform.js")).href

  // WP29 P3: on wasm32 a channel's tasks run one after another in spawn order,
  // every sender before the one receiver (C6), so the receiver never finds a
  // channel empty and still open, and the runtime's fallback, which has no lock
  // and no wait, prints what the native binary prints. `thread_channel_exit_paths`
  // is the scope that closes its channels whether or not its join runs a task,
  // and `thread_channel_kinds` the widening and narrowing of each scalar type,
  // which a 32-bit target could get wrong where a 64-bit one does not.
  // `thread_channel_ctor_reads` is the carrier whose constructor reads and
  // updates its own fields (#567). `thread_atomic_tasks` and `par_atomic`, and
  // their array twins `thread_atomic_array` and `par_atomic_array`, pin that
  // an atomic's seq_cst `atomicrmw`, `cmpxchg`, `load atomic` and `store atomic`
  // lower for wasm32, a module without shared memory, where its tasks run in turn.
  // `thread_task_string`, `par_map_string`, `thread_channel_string` and
  // `thread_mutex_string` are the strings and scalar arrays that cross by copy,
  // `thread_mutex_null_store` frees a guard's copy when `null` is stored over it,
  // whose transfer block carries a tag in its pointer's low bit on a 32-bit
  // pointer as on a 64-bit one; `thread_adopt_lifetime` adopts those blocks, and
  // a 24-byte transfer state, on wasm32 as on a 64-bit target.
  // `par_map_reclaim`, `par_map_reclaim_escapes` and `par_map_reclaim_strings`
  // free a map's result, and the blocks it adopted, with the frame or block that
  // ran it, and keep every result that escapes it, on a 32-bit target as on a
  // 64-bit one; `thread_scope_reclaim` and `thread_scope_reclaim_escapes` do
  // the same for what a frame spawns into its scope.
  // The escapes fixture grows its memory to some 120 MB, and Node 22 then
  // collects garbage inside the fast call of WASI's `fd_write`, whose frame walk
  // segfaults (`InnerPointerToCodeCache::GetCacheEntry`) after line 23 or 24
  // (three of three crashed with fast API calls on, none of six with them off).
  // examples/wasi-host.mjs turns them off itself, so the slow call is what runs.
  // #732 tracks the Node bug and when the host can drop the flag.
  // `sqlite_memory` builds the vendored SQLite for wasm32 against wasi-libc
  // (scripts/build.sh's wasi `sqlite_objects`) and opens an in-memory database
  // with it, so a wasi compile of the amalgamation that breaks fails here.
  // `std_sqlite_wasi` runs `nish/sqlite` itself there: prepare, bind, step,
  // `columnInto` and a constraint error, as docs/LANGUAGE.md says it does.
  if (dealtHere("wasiLinks")) {
    for (const name of [
      "sqlite_memory",
      "std_sqlite_wasi",
      "thread_atomic_tasks",
      "par_atomic",
      "thread_atomic_array",
      "par_atomic_array",
      "thread_channel_pipeline",
      "thread_channel_two_producers",
      "thread_channel_parent_drain",
      "thread_channel_exit_paths",
      "thread_channel_kinds",
      "thread_channel_ctor_reads",
      "thread_task_string",
      "par_map_string",
      "thread_channel_string",
      "thread_mutex_string",
      "thread_mutex_null_store",
      "thread_adopt_lifetime",
      "par_map_reclaim",
      "par_map_reclaim_escapes",
      "par_map_reclaim_strings",
      "thread_scope_reclaim",
      "thread_scope_reclaim_escapes",
      "par_json_lines",
      // Every figure nish/sound/mixer is measured by, taken again on wasm32.
      "sound_mixer",
      // Written music lands each note on the same frame there, and rounds as natively.
      "sound_music",
      // Composed bars are the same notes there.
      "sound_compose",
      "sound_room",
    ]) {
      if (only && !name.includes(only) && !"wasi".includes(only)) {
        continue
      }
      if (WASI_SYSROOT && has("wasm-ld")) {
        const dir = path.join(buildDir, `wasi_${name}`)
        const wasm = path.join(dir, "app.wasm")
        const built = spawnNish(
          [
            path.join(linkDir, name, "main.ts"),
            "-o",
            `${dir}${path.sep}`,
            "--link",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const ran =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        const want = fs.readFileSync(path.join(linkDir, name, "expected.out"), "utf8")
        check(
          `link/${name}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints expected.out under Node's WASI`,
          built.status === 0 && ran.status === 0 && ran.stdout === want,
          shown(ran)
        )
      } else {
        skip(
          `skipped: link/${name}: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of the fixture is not run`
        )
      }
    }
    // `std_sqlite_vfs_wasi` answers differently on wasi, which is its point
    // (docs/sqlite-vfs.md): `?vfs=unix-excl` opens there, but wasi-libc has no
    // record locks, so WAL and the first write answer SQLITE_IOERR_LOCK (3850).
    // Its native run is held to expected.out by the link section, this one to
    // expected.wasi.out.
    if (!only || "std_sqlite_vfs_wasi".includes(only) || "wasi".includes(only)) {
      const name = "std_sqlite_vfs_wasi"
      if (WASI_SYSROOT && has("wasm-ld")) {
        const dir = path.join(buildDir, `wasi_${name}`)
        const wasm = path.join(dir, "app.wasm")
        const built = spawnNish(
          [
            path.join(linkDir, name, "main.ts"),
            "-o",
            `${dir}${path.sep}`,
            "--link",
            wasm,
            "--profile",
            "wasi",
          ],
          { cwd: root, encoding: "utf8" }
        )
        const ran =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        const want = fs.readFileSync(path.join(linkDir, name, "expected.wasi.out"), "utf8")
        check(
          `link/${name}: on \`--profile wasi\` \`?vfs=unix-excl\` opens and its first lock answers SQLITE_IOERR_LOCK (expected.wasi.out)`,
          built.status === 0 && ran.status === 0 && ran.stdout === want,
          shown(ran)
        )
      } else {
        skip(
          `skipped: link/${name}: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasi build of the fixture is not run`
        )
      }
    }
  }
  /**
   * What in a loader keeps a bundler from inlining it as it is: a static or dynamic
   * `import`, `import.meta.url`, `new URL(`, or an `await` outside a function (a line at
   * the top level, unindented, that awaits). The `imports` parameter is no import.
   */
  const unbundlable = (text) =>
    [
      [/^\s*import[\s{*"']/m, "an import statement"],
      [/\bimport\s*\(/, "a dynamic import"],
      [/import\.meta\.url/, "import.meta.url"],
      [/new URL\(/, "new URL("],
      [/^(?!\s)[^\n]*\bawait\b/m, "a top-level await"],
    ]
      .filter(([pattern]) => pattern.test(text.replace(/^\s*(?:\/\/|\*|\/\*\*).*$/gm, "")))
      .map(([, what]) => what)

  if (dealtHere("wasmHost")) {
    if (!only || "wasm-host".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(why)
      } else {
        const dir = path.join(buildDir, "wasm-host")
        // These checks pin the one-memory module (`--memories 1`, the Safari fallback):
        // its bytes beside clang's `--export-all` link, its exports, its fixed memory.
        // The two-memory default's link, exports and calls are pinned under wasm-memories;
        // the bundler, `-g` and async `load` checks below read the one-memory module only.
        const one = ["--memories", "1"]
        const addLl = wasmHostCompile(dir, "add", one)
        const arraysLl = wasmHostCompile(dir, "arrays", one)
        check(
          "wasm-host: examples/add.ts and examples/arrays.ts compile with --emit-dts",
          addLl !== null && arraysLl !== null
        )
        if (addLl !== null && arraysLl !== null) {
          const runtimeWasm = "runtime/runtime-wasm.c"
          const at = (name) => path.join(dir, name)

          // `--profile wasm` is the link it was before the profile beside it: build.sh's
          // module and the one clang writes from the flags the profile always passed.
          for (const [stem, inputs] of [
            ["add", [addLl]],
            ["arrays", [arraysLl, runtimeWasm]],
          ]) {
            const viaScript = wasmHostLink(inputs, [
              "-o",
              at(`${stem}.wasm-profile.wasm`),
              "--profile",
              "wasm",
            ])
            const direct = spawnSync(
              "clang",
              [
                "-Wno-override-module",
                "--target=wasm32-unknown-unknown",
                "-Oz",
                "-nostdlib",
                "-mbulk-memory",
                "-Wl,--no-entry",
                "-Wl,--export-all",
                "-Wl,--strip-all",
                "-Wl,--gc-sections",
                ...inputs,
                "-o",
                at(`${stem}.direct.wasm`),
              ],
              { cwd: root, encoding: "utf8" }
            )
            check(
              `wasm-host: --profile wasm still links ${stem} byte for byte as --export-all did`,
              viaScript.status === 0 &&
                direct.status === 0 &&
                fs
                  .readFileSync(at(`${stem}.wasm-profile.wasm`))
                  .equals(fs.readFileSync(at(`${stem}.direct.wasm`))),
              `${shown(viaScript)}\n${shown(direct)}`
            )
          }

          const addLink = wasmHostLink(
            [addLl],
            ["-o", at("add.wasm"), "--profile", "wasm-host", ...one, "--inline", at("add.bytes.mjs")]
          )
          const arraysLink = wasmHostLink(
            [arraysLl, runtimeWasm],
            ["-o", at("arrays.wasm"), "--profile", "wasm-host", ...one, "--inline", at("arrays.bytes.mjs")]
          )
          check(
            "wasm-host: the build line names the profile and whether wasm-opt ran",
            addLink.status === 0 &&
              arraysLink.status === 0 &&
              /\(wasm-host, (?:wasm-opt -Oz|no wasm-opt)\)\n$/.test(addLink.stdout) &&
              /\(wasm-host, (?:wasm-opt -Oz|no wasm-opt)\)\n$/.test(arraysLink.stdout),
            `${shown(addLink)}\n${shown(arraysLink)}`
          )
          if (addLink.status === 0 && arraysLink.status === 0) {
            const exportsOf = (file) =>
              WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(file)))
                .map((e) => e.name)
                .sort()
            const arraysExports = exportsOf(at("arrays.wasm"))
            const arraysWanted = [
              "memory",
              "sumF64",
              "sumI32",
              "scale",
              "squares",
              "fill",
              "widen",
              "sumI64",
              "nish_reset_arena",
              "nish_free_arena",
              "nish_arena_mark",
              "nish_arena_release",
              "nish_alloc_array",
            ].sort()
            check(
              "wasm-host: arrays exports its functions, memory and the five runtime entry points, nothing else",
              JSON.stringify(arraysExports) === JSON.stringify(arraysWanted),
              `exports: ${arraysExports.join(", ")}`
            )
            const addExports = exportsOf(at("add.wasm"))
            check(
              "wasm-host: add, linked without the runtime, exports add and memory alone",
              JSON.stringify(addExports) === JSON.stringify(["add", "memory"]),
              `exports: ${addExports.join(", ")}`
            )

            // `-g` on a wasm link keeps the `name` section (so V8's profiler and devtools
            // name a function, not `wasm-function[N]`) and the runtime's DWARF; a plain
            // link strips both (#3176).
            /** The function names in a module's `name` section (subsection 1); null without one. */
            const functionNames = (file) => {
              const sections = WebAssembly.Module.customSections(
                new WebAssembly.Module(fs.readFileSync(file)),
                "name"
              )
              if (sections.length === 0) {
                return null
              }
              const bytes = new Uint8Array(sections[0])
              let offset = 0
              const leb = () => {
                let value = 0
                let shift = 0
                let byte
                do {
                  byte = bytes[offset++]
                  value |= (byte & 0x7f) << shift
                  shift += 7
                } while (byte & 0x80)
                return value >>> 0
              }
              const names = []
              while (offset < bytes.length) {
                const id = bytes[offset++]
                const size = leb()
                const end = offset + size
                if (id === 1) {
                  for (let count = leb(); count > 0; count--) {
                    leb()
                    const length = leb()
                    names.push(Buffer.from(bytes.subarray(offset, offset + length)).toString("utf8"))
                    offset += length
                  }
                }
                offset = end
              }
              return names
            }
            const dwarfOf = (file) =>
              WebAssembly.Module.customSections(new WebAssembly.Module(fs.readFileSync(file)), ".debug_info")
                .length > 0
            for (const profile of ["wasm-host", "wasm"]) {
              const debugOut = at(`arrays.${profile}.g.wasm`)
              const debugLink = wasmHostLink(
                [arraysLl, runtimeWasm],
                ["-g", "-o", debugOut, "--profile", profile, ...one]
              )
              const names = debugLink.status === 0 ? functionNames(debugOut) : null
              check(
                `wasm-host: a -g --profile ${profile} link keeps a name section naming sumF64 and the runtime's DWARF`,
                names !== null &&
                  names.includes("sumF64") &&
                  names.includes("nish_alloc_array") &&
                  dwarfOf(debugOut),
                `${shown(debugLink)}\nnames: ${names === null ? "no name section" : names.join(", ")}`
              )
            }
            check(
              "wasm-host: a plain --profile wasm-host link has no name section and no DWARF",
              functionNames(at("arrays.wasm")) === null && !dwarfOf(at("arrays.wasm"))
            )
            const inlined = await import(pathToFileURL(at("arrays.bytes.mjs")).href)
            check(
              "wasm-host: --inline writes the module's bytes as `export const bytes`",
              inlined.bytes instanceof Uint8Array &&
                Buffer.from(inlined.bytes).equals(fs.readFileSync(at("arrays.wasm")))
            )

            // The loader: `load` with one argument as before, `loadSync` on bytes and on a
            // compiled module, and one body behind both.
            const loader = await import(pathToFileURL(at("arrays.mjs")).href)
            const wasmBytes = fs.readFileSync(at("arrays.wasm"))
            const sample = (x) =>
              [x.sumF64(new Float64Array([1, 2, 3.5])), [...x.squares(4)].join(",")].join(" ")
            const viaLoad = sample(await loader.load(wasmBytes))
            const viaSync = sample(loader.loadSync(inlined.bytes))
            const viaModule = sample(loader.loadSync(new WebAssembly.Module(wasmBytes), {}))
            const viaLoadModule = sample(await loader.load(new WebAssembly.Module(wasmBytes), {}))
            check(
              "wasm-host: load(bytes) with one argument, loadSync(bytes), loadSync(module) and load(module, {}) agree",
              [viaLoad, viaSync, viaModule, viaLoadModule].every((s) => s === "6.5 0,1,4,9"),
              `load: ${viaLoad}; loadSync: ${viaSync}; loadSync(module): ${viaModule}; load(module): ${viaLoadModule}`
            )
            for (const stem of ["add", "arrays"]) {
              for (const file of [`${stem}.mjs`, `${stem}.bytes.mjs`]) {
                const found = unbundlable(fs.readFileSync(at(file), "utf8"))
                check(
                  `wasm-host: ${file} imports nothing, reads no URL and awaits nothing at the top level`,
                  found.length === 0,
                  `found ${found.join(", ")}`
                )
              }
            }
            // The check itself, on the four things it refuses.
            const refused = [
              'import { x } from "./y.mjs"\n',
              'const m = await import("./y.mjs")\n',
              "const u = new URL('a.wasm', import.meta.url)\n",
              "export const e = await load(bytes)\n",
            ].filter((text) => unbundlable(text).length > 0)
            check(
              "wasm-host: the bundler check refuses an import, a URL and a top-level await",
              refused.length === 4
            )
          }

          // `--memory`: initial and maximum the same, so the buffer never moves.
          const fixed = wasmHostLink(
            [arraysLl, runtimeWasm],
            ["-o", at("arrays.16.wasm"), "--profile", "wasm-host", ...one, "--memory", "16"]
          )
          let fixedReading = shown(fixed)
          let fixedOk = false
          if (fixed.status === 0) {
            const instance = new WebAssembly.Instance(
              new WebAssembly.Module(fs.readFileSync(at("arrays.16.wasm"))),
              {}
            )
            const memory = instance.exports.memory
            let grew = true
            try {
              memory.grow(1)
            } catch (e) {
              grew = !(e instanceof RangeError)
            }
            fixedOk = memory.buffer.byteLength === 16 * 1048576 && !grew
            fixedReading = `buffer ${memory.buffer.byteLength} bytes, grow ${grew ? "succeeded" : "refused"}`
          }
          check(
            "wasm-host: --memory 16 fixes the memory at 16 MiB, initial and maximum",
            fixedOk,
            fixedReading
          )

          // A function returning a constant table, linked for a page: the module exports
          // the function, and the loader's `loadSync` hands back a copy of the table, so
          // a page's store into it never reaches the read-only data (#1640).
          const tableTs = at("const_table_return.ts")
          fs.writeFileSync(
            tableTs,
            "const TAB: readonly u8[] = [1, 2, 3];\nexport const table = (): readonly u8[] => TAB;\nexport const at = (i: u8): u8 => TAB[i % 3];\n"
          )
          const tableCompiled = spawnNish(
            [
              tableTs,
              "--target",
              "wasm32",
              "--emit-dts",
              at("const_table_return.d.ts"),
              "-o",
              at("const_table_return.ll"),
            ],
            { cwd: root, encoding: "utf8" }
          )
          const tableLink =
            tableCompiled.status === 0
              ? wasmHostLink(
                  [at("const_table_return.ll"), runtimeWasm],
                  ["-o", at("const_table_return.wasm"), "--profile", "wasm-host"]
                )
              : null
          let tableReading = tableLink === null ? shown(tableCompiled) : shown(tableLink)
          let tableOk = false
          if (tableLink?.status === 0) {
            const tableExports = WebAssembly.Module.exports(
              new WebAssembly.Module(fs.readFileSync(at("const_table_return.wasm")))
            ).map((e) => e.name)
            const tableLoader = await import(pathToFileURL(at("const_table_return.mjs")).href)
            const api = tableLoader.loadSync(fs.readFileSync(at("const_table_return.wasm")))
            const t = api.table()
            t[0] = 9
            tableReading = `exports ${tableExports.sort().join(", ")}; ${t.constructor.name} ${[...api.table()].join(",")} ${api.at(4)}`
            tableOk =
              tableExports.includes("table") &&
              tableExports.includes("at") &&
              tableExports.includes("memory") &&
              t instanceof Uint8Array &&
              [...api.table()].join(",") === "1,2,3" &&
              api.at(4) === 2
          }
          check(
            "wasm-host: a returned constant table is exported, and loadSync hands back a copy",
            tableOk,
            tableReading
          )

          // The refusals: both flags take wasm-host alone, and the size is checked.
          for (const [flags, what] of [
            [["--profile", "wasm", "--memory", "16"], "--memory on --profile wasm"],
            [["--profile", "speed", "--memory", "16"], "--memory on --profile speed"],
            [["--profile", "wasm", "--inline", at("refused.mjs")], "--inline on --profile wasm"],
            [["--profile", "wasi", "--inline", at("refused.mjs")], "--inline on --profile wasi"],
            [["--profile", "wasm-host", "--memory", "0"], "--memory 0"],
            [["--profile", "wasm-host", "--memory", "4097"], "--memory 4097"],
            [["--profile", "wasm-host", "--memory", "016"], "--memory 016"],
            [["--profile", "wasm-host", "--memory", "1.5"], "--memory 1.5"],
          ]) {
            const r = wasmHostLink([addLl], ["-o", at("refused.wasm"), ...flags])
            check(
              `wasm-host: build.sh refuses ${what} with exit 2`,
              r.status === 2 &&
                /^error: --(memory|inline) /m.test(r.stderr) &&
                !fs.existsSync(at("refused.mjs")),
              shown(r)
            )
          }

          // The wasm link modes: `--opt speed` (-O2 + LTO) and `--cpu simd128` (-msimd128),
          // both off by default. Each mode links bench/wasm-host-json's typed-JSON decoder,
          // decodes one orders document, and must give the checksum the page computes. The
          // links skip wasm-opt, as CI's runners have no binaryen: its pass alone makes the
          // bytes differ, so a mode that compiled nothing different would still pass with it.
          const jsonTs = "bench/wasm-host-json/main.ts"
          const jsonIr = at("json-modes-ir")
          fs.rmSync(jsonIr, { recursive: true, force: true })
          const jsonCompiled = spawnNish(
            [jsonTs, "--target", "wasm32", "--emit-dts", at("json-modes.d.ts"), "-o", `${jsonIr}/`],
            { cwd: root, encoding: "utf8", timeout: 300000 }
          )
          check(
            "wasm-link modes: bench/wasm-host-json/main.ts compiles for wasm32",
            jsonCompiled.status === 0,
            shown(jsonCompiled)
          )
          if (jsonCompiled.status === 0) {
            const jsonLls = fs
              .readdirSync(jsonIr)
              .filter((f) => f.endsWith(".ll"))
              .map((f) => path.join(jsonIr, f))
            const orders = Array.from({ length: 64 }, (_, i) => ({
              id: 1000 + i * 7,
              customer: `customer-${i % 13}`,
              status: ["open", "paid", "shipped"][i % 3],
              total: (i * 37) / 4,
              quantity: i % 9,
              paid: i % 2 === 0,
            }))
            let wanted = 0
            for (const o of orders) {
              wanted += o.total + o.quantity + o.id + o.customer.length + o.status.length
              if (o.paid) {
                wanted += 1
              }
            }
            const docBytes = new TextEncoder().encode(JSON.stringify({ orders }))
            const loader = await import(pathToFileURL(at("json-modes.mjs")).href)
            /** Link the decoder with <flags>; its bytes and the checksum it decodes, or the failure. */
            const linkMode = (name, flags) => {
              const out = at(`json-${name}.wasm`)
              fs.rmSync(out, { force: true })
              const r = spawnSync(
                "bash",
                ["scripts/build.sh", ...jsonLls, runtimeWasm, "-o", out, "--profile", "wasm-host", ...flags],
                { cwd: root, encoding: "utf8", timeout: 300000, env: { ...process.env, NISH_WASM_OPT: "0" } }
              )
              if (r.status !== 0) {
                return { bytes: null, sum: null, reading: shown(r) }
              }
              const bytes = fs.readFileSync(out)
              const api = loader.loadSync(bytes)
              api.views().storage.INBOX.set(docBytes)
              const sum = api.decode(docBytes.length)
              return {
                bytes,
                sum,
                reading: `${r.stdout.trim()}; ${bytes.length} bytes; checksum ${sum}, wanted ${wanted}`,
              }
            }
            const modes = {
              default: linkMode("default", []),
              size: linkMode("size", ["--opt", "size"]),
              speed: linkMode("speed", ["--opt", "speed"]),
              simd: linkMode("simd", ["--cpu", "simd128"]),
              both: linkMode("both", ["--opt", "speed", "--cpu", "simd128"]),
            }
            check(
              "wasm-link modes: the default link decodes the orders document, and --opt size is the same bytes",
              modes.default.sum === wanted &&
                modes.size.bytes !== null &&
                modes.default.bytes?.equals(modes.size.bytes) === true,
              `${modes.default.reading}\n--opt size: ${modes.size.reading}`
            )
            check(
              "wasm-link modes: --opt speed links other bytes, and they decode the same checksum",
              modes.speed.sum === wanted &&
                modes.default.bytes !== null &&
                !modes.speed.bytes.equals(modes.default.bytes),
              modes.speed.reading
            )
            check(
              "wasm-link modes: --cpu simd128 decodes the same checksum",
              modes.simd.sum === wanted &&
                modes.default.bytes !== null &&
                !modes.simd.bytes.equals(modes.default.bytes),
              modes.simd.reading
            )
            check(
              "wasm-link modes: --opt speed --cpu simd128 decodes the same checksum",
              modes.both.sum === wanted,
              modes.both.reading
            )
            // `-g` keeps the custom sections `--strip-all` drops, wasm-ld's
            // `target_features` among them, so these two links can be asked what
            // their objects were compiled for.
            const kept = {
              default: linkMode("default-g", ["-g"]),
              simd: linkMode("simd-g", ["-g", "--cpu", "simd128"]),
            }
            /**
             * The features wasm-ld recorded in the module's `target_features`
             * section, one `+name` per feature an object was compiled with, or
             * null when the link failed or the module does not compile. Read in-process: a
             * disassembler's listing of a 30 KB module runs past 100 MB, and
             * llvm-objdump 18 never finished on the wasi build of one.
             */
            const features = (bytes) => {
              if (bytes === null) {
                return null
              }
              try {
                const sections = WebAssembly.Module.customSections(
                  new WebAssembly.Module(bytes),
                  "target_features"
                )
                return sections.map((section) => Buffer.from(section).toString("latin1")).join("")
              } catch {
                return null
              }
            }
            const defaultFeatures = features(kept.default.bytes)
            const simdFeatures = features(kept.simd.bytes)
            check(
              "wasm-link modes: --cpu simd128 compiles the runtime for simd128, and the default link does not",
              defaultFeatures !== null &&
                simdFeatures !== null &&
                !defaultFeatures.includes("simd128") &&
                simdFeatures.includes("simd128"),
              `default: ${JSON.stringify(defaultFeatures)} (${kept.default.reading}); --cpu simd128: ${JSON.stringify(simdFeatures)} (${kept.simd.reading})`
            )
          }
          for (const [flags, what] of [
            [["--profile", "speed", "--opt", "speed"], "--opt speed on --profile speed"],
            [["--profile", "wasm-host", "--opt", "fast"], "--opt fast"],
            [["--profile", "speed", "--cpu", "simd128"], "--cpu simd128 on --profile speed"],
            [["--profile", "wasm-host", "--cpu", "x86-64-v3"], "--cpu x86-64-v3 on --profile wasm-host"],
            [["--profile", "wasm", "--cpu", "sse2"], "--cpu sse2 on --profile wasm"],
          ]) {
            const r = spawnSync(
              "bash",
              ["scripts/build.sh", addLl, "-o", at("refused-mode.wasm"), ...flags],
              {
                cwd: root,
                encoding: "utf8",
                timeout: 60000,
              }
            )
            check(
              `wasm-link modes: build.sh refuses ${what} with exit 2`,
              r.status === 2 &&
                /^error: --(opt|cpu) /m.test(r.stderr) &&
                !fs.existsSync(at("refused-mode.wasm")),
              shown(r)
            )
          }
        }
      }
    }

    // ---- named_files: what a module exports of a file the build does not name -------
    // `api.ts` calls `twice` of `util.ts`. Named alone, it is all a page gets: the
    // `wasm-host` link exports what the loader calls, and `--profile wasm`, which
    // exports every symbol, can offer `twice` only under the name no source spells.
    if (!only || "named_files".includes(only) || "wasm-host".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`named_files wasm exports: ${why}`)
      } else {
        const dir = path.join(buildDir, "named-files-wasm")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        fs.writeFileSync(
          path.join(dir, "api.ts"),
          'import { twice } from "./util"\n\nexport const quad = (n: f64): f64 => twice(twice(n))\n'
        )
        fs.writeFileSync(path.join(dir, "util.ts"), "export const twice = (n: f64): f64 => n + n\n")
        for (const [stem, sources, offered] of [
          ["alone", ["api.ts"], { "wasm-host": "quad", wasm: "quad twice$" }],
          ["both", ["api.ts", "util.ts"], { "wasm-host": "quad twice", wasm: "quad twice" }],
        ]) {
          const named = sources.length > 1
          const out = path.join(dir, stem)
          const loader = path.join(out, "api.d.ts")
          const built = spawnNish(
            [...sources, "--target", "wasm32", "--memories", "1", "--emit-dts", loader, "-o", `${stem}/`],
            { cwd: dir, encoding: "utf8", timeout: 120000 }
          )
          check(
            `named_files ${stem}: the .d.ts ${named ? "declares" : "is silent on"} \`twice\``,
            built.status === 0 && /\btwice\b/.test(fs.readFileSync(loader, "utf8")) === named,
            shown(built)
          )
          if (built.status !== 0) {
            continue
          }
          for (const profile of ["wasm-host", "wasm"]) {
            const file = path.join(out, `${profile}.wasm`)
            const linked = wasmHostLink(
              [path.join(out, "api.ll"), path.join(out, "util.ll")],
              ["-o", file, "--profile", profile, "--memories", "1"]
            )
            const names =
              linked.status === 0
                ? WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(file)))
                    .map((e) => e.name)
                    .filter((name) => /^(quad|twice)/.test(name))
                    .sort()
                    .join(" ")
                : shown(linked)
            check(
              `named_files ${stem}: --profile ${profile} exports ${offered[profile]}`,
              names === offered[profile],
              names
            )
          }
        }
      }
    }

    // ---- wasm-memories: every crossing goes through the exchange area (WP59 S2) -----
    // Under NISH_WASM_MEMORIES=2 the page reads memory 1 alone, so the loader moves
    // every array and string through the exchange area and a storage program's
    // statics through the same-offset mirror (docs/wp59-wasm-arena-memory.md,
    // §5.6). Each program is compiled and linked once per memory count and driven the same
    // way: the two links answer alike, or a crossing lost a value.
    if (!only || "wasm-memories".includes(only) || "wasm-host".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-memories crossings: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-crossings")
        fs.rmSync(dir, { recursive: true, force: true })
        // The count is read when the program compiles: each memory count compiles
        // into its own directory, with NISH_WASM_MEMORIES set for the link too.
        // Two is the default, so the one-memory side names its count as well.
        const sideEnv = (m) => ({ ...process.env, NISH_WASM_MEMORIES: m })
        const at = (m, name) => path.join(dir, m, name)
        for (const m of ["1", "2"]) {
          fs.mkdirSync(path.join(dir, m), { recursive: true })
          // The arrays driver is renamed: --emit-dts writes arrays.ts's loader as arrays.mjs.
          // The Nish program sits under tests/host-import, which knip leaves alone.
          fs.copyFileSync(
            path.join(root, "tests", "host-import", "wasm-memories", "crossings.ts"),
            at(m, "crossings.ts")
          )
          fs.copyFileSync(path.join(root, "examples", "arrays.ts"), at(m, "arrays.ts"))
          for (const [name, as] of [
            ["drive.mjs", "drive.mjs"],
            ["arrays.mjs", "drive-arrays.mjs"],
            ["lazy.mjs", "drive-lazy.mjs"],
          ]) {
            fs.copyFileSync(path.join(root, "tests", "wasm-memories", name), at(m, as))
          }
          for (const name of ["main.ts", "page.ts", "lazy.ts"]) {
            fs.copyFileSync(path.join(root, "tests", "module-storage", name), at(m, name))
          }
        }
        const runtimeWasm = path.join(root, "runtime", "runtime-wasm.c")
        const linkWith = (m, ll, out, flags) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              at(m, ll),
              runtimeWasm,
              "-o",
              at(m, out),
              "--profile",
              "wasm-host",
              ...flags,
            ],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 300000,
              env: sideEnv(m),
            }
          )
        const node = (m, args) =>
          spawnSync(
            process.execPath,
            ["--import", TS_TRANSFORM, "--no-warnings", ...args.map((a) => (a.includes(".") ? at(m, a) : a))],
            {
              cwd: path.join(dir, m),
              encoding: "utf8",
              timeout: 120000,
            }
          )
        const compile = (m, stem, extra = []) =>
          spawnNish(
            [
              at(m, `${stem}.ts`),
              ...extra,
              "--target",
              "wasm32",
              "--emit-dts",
              at(m, `${stem}.d.ts`),
              "-o",
              at(m, `${stem}.ll`),
            ],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 120000,
              env: sideEnv(m),
            }
          )
        const sides = (f) => ["1", "2"].map(f)

        // examples/arrays.ts has no storage and no host source, so its loader is the
        // plain one: arrays in, out and copied back, a trap, and the call after it.
        const arraysRuns = sides((m) => {
          const compiled = compile(m, "arrays")
          if (compiled.status !== 0) {
            return compiled
          }
          const linked = linkWith(m, "arrays.ll", "arrays.wasm", [])
          return linked.status === 0 ? node(m, ["drive-arrays.mjs", "arrays.mjs", "arrays.wasm"]) : linked
        })
        check(
          "wasm-memories crossings: arrays.ts answers alike over one memory and two, arrays in, out and copied back, and a call after a trap",
          arraysRuns.every((r) => r.status === 0) &&
            arraysRuns[0].stdout === arraysRuns[1].stdout &&
            arraysRuns[0].stdout.includes('"filled":[7,7,7,7]') &&
            arraysRuns[0].stdout.includes('"trap":true'),
          `${shown(arraysRuns[0])}\n${shown(arraysRuns[1])}`
        )

        // crossings.ts: a string the arena builds and one the static data holds, an
        // array copied back and one returned, the exchange's mark over a thousand
        // calls, and forged values handed to the helpers.
        const crossed = sides((m) => compile(m, "crossings"))
        check(
          "wasm-memories crossings: crossings.ts compiles for wasm32 with --emit-dts for one memory and for two",
          crossed.every((r) => r.status === 0),
          `${shown(crossed[0])}\n${shown(crossed[1])}`
        )
        if (crossed.every((r) => r.status === 0)) {
          // Under NISH_WASM_MEMORIES=1 the compile is the one-memory one: no
          // mirror or crossing lines, no lend before a return, and a loader that
          // never asks for the exchange area.
          const plainLl = fs.readFileSync(at("1", "crossings.ll"), "utf8")
          const plainMjs = fs.readFileSync(at("1", "crossings.mjs"), "utf8")
          const crossLl = fs.readFileSync(at("2", "crossings.ll"), "utf8")
          check(
            "wasm-memories crossings: under NISH_WASM_MEMORIES=1 the IR and the loader carry none of the crossing, and under =2 each export lends what it returns",
            !/^; nish\.(cross|mirror) /m.test(plainLl) &&
              !plainLl.includes("nish_lend_result") &&
              !plainMjs.includes("nish_exchange") &&
              !plainMjs.includes("nish_export_out") &&
              crossLl.includes("call void @nish_lend_result(i8* ") &&
              crossLl.includes(", i64 8)") &&
              crossLl.includes(", i64 0)"),
            crossLl
              .split("\n")
              .filter((l) => l.includes("nish_lend_result"))
              .join("\n")
          )
          const runs = sides((m) => {
            const linked = linkWith(m, "crossings.ll", "crossings.wasm", [])
            return linked.status === 0 ? node(m, ["drive.mjs", "crossings.mjs", "crossings.wasm"]) : linked
          })
          const seen = runs.map((r) => {
            try {
              return r.status === 0 ? JSON.parse(r.stdout) : null
            } catch {
              return null
            }
          })
          const [one, two] = seen
          check(
            "wasm-memories crossings: strings from the arena and from static data, and arrays in, back and out, answer alike over one memory and two",
            one !== null &&
              two !== null &&
              JSON.stringify(one.answers) === JSON.stringify(two.answers) &&
              one.answers.greet === "hello 42" &&
              one.answers.motto === "the page reads memory 1" &&
              JSON.stringify(one.answers.bumped) === "[2,-1,4,2147483647]" &&
              JSON.stringify(one.answers.repeat) === "[1.5,1.5,1.5]",
            `${shown(runs[0])}\n${shown(runs[1])}`
          )
          check(
            "wasm-memories crossings: the two-memory module exports memory 1 alone, apart from the program's memory 0",
            two !== null && JSON.stringify(two.memories) === '{"exported":["memory"],"apart":true}',
            JSON.stringify(two?.memories)
          )
          check(
            "wasm-memories crossings: a thousand calls that copy a string and an array out leave the exchange area's mark where one call left it",
            two !== null &&
              two.high !== null &&
              two.high.once === two.high.after &&
              Number(two.high.once) > 0,
            JSON.stringify(two?.high)
          )
          const forged = two?.forged ?? {}
          check(
            "wasm-memories crossings: a string or array header the program does not hold, a window past the exchange area, and a page copy into or out of the program's static data, are refused, and the next call answers",
            JSON.stringify([
              forged.string,
              forged.array,
              forged.window,
              forged.copyIn,
              forged.copyOut,
              forged.free,
              forged.after,
            ]) === '["refused","refused","refused","refused","refused",null,"hello 7"]',
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: a page copy out of arena bytes a call released is refused: the span starts at the arena's highest top",
            forged.released === "refused",
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: an array the page lent goes out once, at its own element size, never as a string, a returned string goes out once, never as an array, and a returned array goes out once, never as a string",
            JSON.stringify([
              forged.argAsString,
              forged.wrongElem,
              forged.twice,
              forged.result,
              forged.returned,
            ]) ===
              '["refused","refused",[null,"refused"],["refused",null,"refused"],["refused",null,"refused"]]',
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: a window below the exchange area, past its mark, of element size 0 or 32, or of a wrapping length, is refused, and a call lends at most 64 arrays",
            JSON.stringify([
              forged.belowBase,
              forged.pastMark,
              forged.elemZero,
              forged.elemWide,
              forged.wraps,
              forged.lentMany,
            ]) === '["refused","refused","refused","refused","refused","refused"]',
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: a page copy out of arena bytes a loop pass rewound is refused: the pass's rewind keeps the arena's highest top",
            forged.passRewound === "refused",
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: a lend record goes with its block: once the arena's top is lowered past a returned array, the page cannot take it out",
            forged.lentReleased === "refused",
            JSON.stringify(two?.forged)
          )
          check(
            "wasm-memories crossings: a mark the page hands back to nish_arena_release past memory 0, above the arena's top or below its base is refused",
            JSON.stringify([forged.markFar, forged.markAbove, forged.markBelow]) ===
              '["refused","refused","refused"]',
            JSON.stringify(two?.forged)
          )
          // A module compiled for two memories is refused by a one-memory link: its
          // exports would lend into a memory the page does not read. The other way
          // round is a warning, so a module with no crossing exports still links.
          const crossLink = (m, other) =>
            spawnSync(
              "bash",
              [
                "scripts/build.sh",
                at(m, "crossings.ll"),
                runtimeWasm,
                "-o",
                at(m, "mixed.wasm"),
                "--profile",
                "wasm-host",
              ],
              { cwd: root, encoding: "utf8", timeout: 300000, env: sideEnv(other) }
            )
          const [markedPlain, plainMarked] = [crossLink("2", "1"), crossLink("1", "2")]
          check(
            "wasm-memories crossings: a module compiled with NISH_WASM_MEMORIES=2 and linked with =1 is refused, and one compiled with =1 and linked with =2 is warned about",
            markedPlain.status === 2 &&
              markedPlain.stderr.includes(
                "compile it with --memories 1, or link it with --profile wasm-host and the same setting"
              ) &&
              plainMarked.status === 0 &&
              plainMarked.stderr.includes(
                "no array, string or module storage will cross between it and the page, only numbers and booleans"
              ),
            `${shown(markedPlain)}\n${shown(plainMarked)}`
          )
        }

        // A page module compiled with --emit-dts and no target is a page module
        // too: over two memories its exports lend what they return, or the
        // loader's copy out would be refused.
        const untargeted = spawnNish(
          [
            path.join(root, "tests", "host-import", "wasm-memories", "crossings.ts"),
            "--emit-dts",
            at("2", "untargeted.d.ts"),
            "-o",
            at("2", "untargeted.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000, env: sideEnv("2") }
        )
        const untargetedLl = untargeted.status === 0 ? fs.readFileSync(at("2", "untargeted.ll"), "utf8") : ""
        check(
          "wasm-memories crossings: under NISH_WASM_MEMORIES=2 an --emit-dts compile with no target lends each export's result",
          untargeted.status === 0 &&
            untargetedLl.includes("call void @nish_lend_result(i8* ") &&
            untargetedLl.includes("; nish.memories 2"),
          shown(untargeted)
        )

        // `--no-strict-exports` puts a function the module does not export in the
        // loader as well, so its values cross like an export's. It is unnamed on
        // the memory count: this is the default build.
        const looseEnv = { ...process.env }
        delete looseEnv.NISH_WASM_MEMORIES
        fs.writeFileSync(
          at("2", "loose.ts"),
          [
            "const first = (xs: Float64Array): f64 => (xs.length > 0 ? xs[0] : 0.0)",
            "const label = (n: i32): string => `n=${n}`",
            "export const both = (n: i32): i32 => label(n & 7).length + (first(new Float64Array(1)) > 0.0 ? 1 : 0)",
            "",
          ].join("\n")
        )
        fs.writeFileSync(
          at("2", "loose-drive.mjs"),
          [
            'import { readFileSync } from "node:fs"',
            'import { loadSync } from "./loose.mjs"',
            'const m = loadSync(readFileSync("loose.wasm"))',
            "console.log(m.label(5), m.first(new Float64Array([42])), m.both(3))",
            "",
          ].join("\n")
        )
        const looseCompiled = spawnNish(
          [
            at("2", "loose.ts"),
            "--allow-panics",
            "--target",
            "wasm32",
            "--no-strict-exports",
            "--emit-dts",
            at("2", "loose.d.ts"),
            "-o",
            at("2", "loose.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000, env: looseEnv }
        )
        const looseLinked =
          looseCompiled.status === 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  at("2", "loose.ll"),
                  runtimeWasm,
                  "-o",
                  at("2", "loose.wasm"),
                  "--profile",
                  "wasm-host",
                ],
                { cwd: root, encoding: "utf8", timeout: 300000, env: looseEnv }
              )
            : looseCompiled
        const loose = looseLinked.status === 0 ? node("2", ["loose-drive.mjs"]) : looseLinked
        check(
          "wasm-memories crossings: under --no-strict-exports a string and an array of a function the module does not export cross too",
          loose.status === 0 && loose.stdout.trim() === "n=5 42 3",
          shown(loose)
        )

        // tests/module-storage/main.ts has storage, so its loader is the guarded one
        // and its statics cross through the mirror: copied in before each export
        // call, and out after it, where the page's views read and write them.
        const stored = sides((m) => compile(m, "main"))
        check(
          "wasm-memories crossings: the module-storage program compiles for wasm32 with --emit-dts for one memory and for two",
          stored.every((r) => r.status === 0),
          `${shown(stored[0])}\n${shown(stored[1])}`
        )
        if (stored.every((r) => r.status === 0)) {
          const ll = fs.readFileSync(at("2", "main.ll"), "utf8")
          const plain = fs.readFileSync(at("1", "main.ll"), "utf8")
          check(
            "wasm-memories crossings: the module-storage program names each exported storage's bytes for the mirror, and only over two memories",
            ll.includes("; nish.mirror nish_storage_0_bodies.data 128") &&
              ll.includes("; nish.mirror nish_storage_0_input.data 16") &&
              ll.includes("; nish.mirror nish_storage_0_scale.data 16") &&
              !/^; nish\.(cross|mirror) /m.test(plain),
            ll
              .split("\n")
              .filter((l) => l.startsWith("; nish."))
              .join("\n")
          )
          fs.writeFileSync(
            at("2", "storage.mjs"),
            [
              'import { readFileSync } from "node:fs"',
              'import { loadSync } from "./main.mjs"',
              'import { run } from "./page.ts"',
              "const [wasm, grow] = process.argv.slice(2)",
              'console.log(run(loadSync(readFileSync(wasm)), grow === "grow"))',
              "",
            ].join("\n")
          )
          const grown = linkWith("2", "main.ll", "main.wasm", [])
          const fixed = linkWith("2", "main.ll", "fixed.wasm", ["--memory", "1"])
          const growing = grown.status === 0 ? node("2", ["storage.mjs", "main.wasm", "grow"]) : grown
          const pinned = fixed.status === 0 ? node("2", ["storage.mjs", "fixed.wasm", "grow"]) : fixed
          check(
            "wasm-memories crossings: over two memories the page's storage views and the module's statics see each other's writes, and a grown memory 1 answers new views",
            growing.status === 0 && growing.stdout.trim() === "2,2 3 -4 6 -4 0.5 true true 0.5",
            shown(growing)
          )
          check(
            "wasm-memories crossings: over two memories with --memory, memory 1 is fixed and the mirror still carries the storage",
            pinned.status === 0 && pinned.stdout.trim() === "2,2 3 -4 6 -4 0.5 fixed true true",
            shown(pinned)
          )
        }

        // tests/module-storage/lazy.ts is one export a rule of WP114 S7's hulls: a
        // call copies only what it touches of the arrays std/gfx records a pass in, and the page
        // sees what it saw when every call copied the whole of each.
        const lazyAnswers = [
          "raw 41",
          "untouched 2 1 1 42 65536 42",
          "branch -1 42 42",
          "loop 0 50",
          "bump 53 53 8",
          "raw after a call that touched it 54",
          "lent 62",
          "between 3008 8",
          "gap 1 0.5 2",
          "small 6",
          "own 11",
          "record 4 2 4 4 9",
          "lend 19",
          "uniform 5 3",
          "record ends 1 6 3 7 2",
          "trap true 77 12",
        ]
        const lazyRuns = sides((m) => {
          // Several modules, so the units go to a directory of their own.
          const compiled = spawnNish(
            [
              at(m, "lazy.ts"),
              "--allow-panics",
              "--target",
              "wasm32",
              "--emit-dts",
              at(m, "lazy.d.ts"),
              "-o",
              `${at(m, "lazy")}${path.sep}`,
            ],
            { cwd: root, encoding: "utf8", timeout: 120000, env: sideEnv(m) }
          )
          if (compiled.status !== 0) {
            return compiled
          }
          const linked = linkWith(m, path.join("lazy", "lazy.ll"), "lazy.wasm", [
            at(m, path.join("lazy", "pass.ll")),
          ])
          return linked.status === 0 ? node(m, ["drive-lazy.mjs", "lazy.mjs", "lazy.wasm"]) : linked
        })
        check(
          "wasm-memories crossings: a call copies only what it touches of a storage with a hull, and lazy.ts answers alike over one memory and two for each rule of a hull",
          lazyRuns.every((r) => r.status === 0) &&
            lazyRuns[0].stdout === lazyRuns[1].stdout &&
            lazyRuns[1].stdout === `${lazyAnswers.join("\n")}\n`,
          `${shown(lazyRuns[0])}\n${shown(lazyRuns[1])}`
        )
        if (lazyRuns.every((r) => r.status === 0)) {
          const ll = fs.readFileSync(at("2", path.join("lazy", "lazy.ll")), "utf8")
          const plain = fs.readFileSync(at("1", path.join("lazy", "lazy.ll")), "utf8")
          const body = (name) => new RegExp(`^define [^\\n]*@${name}\\([^]*?^}`, "m").exec(ll)?.[0] ?? ""
          // The attributes stand behind a `#N`, not on the `define` line.
          const attributesOf = (name) => {
            const group = / (#\d+) \{$/.exec(body(name).split("\n")[0])?.[1]
            return ll.split("\n").find((l) => l.startsWith(`attributes ${group} =`)) ?? ""
          }
          const touchOf = (name) =>
            new RegExp(`call void @nish\\.touch\\.nish_storage_\\d+_${name}\\(\\)`, "g")
          check(
            "wasm-memories crossings: a function that reads a hulled storage in a loop touches it once and is not readonly, one that reads its length touches nothing and is, and one memory has none of it",
            body("loop").match(touchOf("GFX_PASS_SHADER_BYTES"))?.length === 1 &&
              attributesOf("first").includes("nounwind willreturn") &&
              !/readonly|readnone/.test(attributesOf("first")) &&
              body("sizeOf") !== "" &&
              !body("sizeOf").includes("nish.touch") &&
              /readonly|readnone/.test(attributesOf("sizeOf")) &&
              !/nish[._]touch|\.hull/.test(plain),
            [body("loop"), body("first"), attributesOf("first"), body("sizeOf"), attributesOf("sizeOf")].join(
              "\n"
            )
          )
          check(
            "wasm-memories crossings: a program's own 80,000 bytes have neither a hull nor a touch",
            /^; nish\.mirror nish_storage_\d+_own\.data 80000$/m.test(ll) &&
              body("ownAt") !== "" &&
              !body("ownAt").includes("nish.touch"),
            `${ll.match(/^; nish\.mirror .*$/gm)?.join("\n")}\n${body("ownAt")}`
          )
          // The list of hulls is read from every module of `std/gfx` on disk, one
          // import each, so a storage of any of them that gains or loses a hull
          // moves it, and so does one of a module added later. A module may have a
          // `.wasm32.ts` file beside its `.ts` one or in place of it, and that file
          // is what this target compiles.
          const gfxFiles = new Map()
          for (const file of stdModuleFiles().filter((f) => /^std\/gfx[./]/.test(f))) {
            const name = file.replace(/^std\/|(\.wasm32)?\.ts$/g, "")
            if (file.endsWith(".wasm32.ts") || !gfxFiles.has(name)) {
              gfxFiles.set(name, file)
            }
          }
          const gfxModules = [...gfxFiles]
          fs.writeFileSync(
            at("2", "every.ts"),
            `${gfxModules
              .map(([module, file], i) => {
                const text = fs.readFileSync(path.join(root, file), "utf8")
                const name = /^export (?:const|function|class) (\w+)/m.exec(text)?.[1]
                return `import { ${name} as a${i} } from "nish/${module}"\n`
              })
              .join("")}export const f = (): i32 => 1\n`
          )
          const every = spawnNish(
            [at("2", "every.ts"), "--allow-panics", "--target", "wasm32", "-o", at("2", "every") + path.sep],
            { cwd: root, encoding: "utf8", timeout: 120000, env: sideEnv("2") }
          )
          const everyIr =
            every.status === 0
              ? fs
                  .readdirSync(at("2", "every"))
                  .map((unit) => fs.readFileSync(at("2", path.join("every", unit)), "utf8"))
                  .join("\n")
              : ""
          const missed = gfxModules.filter(([, file]) => !everyIr.includes(`source_filename = "${file}"`))
          const hulled = [
            ...everyIr.matchAll(/^; nish\.mirror nish_storage_\d+_(\w+)\.data (\d+) \S+\.hull$/gm),
          ]
          check(
            "wasm-memories crossings: of every module of std/gfx, four storages have a hull, those of the pass recorder",
            missed.length === 0 &&
              hulled
                .map((m) => m[1])
                .sort()
                .join(" ") === "GFX_PASS_COMMANDS GFX_PASS_SHADER_BYTES GFX_PASS_UNIFORMS GFX_PASS_WRITES",
            `${shown(every)}\nmissed: ${missed.join(" ")}\n${hulled.map((m) => m[0]).join("\n")}`
          )
          // `nish_touch` rounds a hull outward to 4 KiB and does not look for the end
          // of the storage, so one of any other size would show the page its neighbour.
          check(
            "wasm-memories crossings: every storage with a hull is a whole number of 4 KiB, so a hull rounded outward stays inside it",
            hulled.length > 0 && hulled.every((m) => Number(m[2]) % 4096 === 0),
            hulled.map((m) => m[0]).join("\n")
          )
          // `late` names a storage before the variable of its loop has an alloca. One
          // outside the entry's head is a real stack slot, which mem2reg leaves.
          const late = body("late").split("\n")
          check(
            "wasm-memories crossings: a function's touches stand after every alloca of its entry block, one made after a storage was named included",
            late.some((l) => touchOf("GFX_PASS_SHADER_BYTES").test(l)) &&
              late.findLastIndex((l) => l.includes(" = alloca ")) > late.findIndex((l) => l === "entry:") &&
              late.findLastIndex((l) => l.includes(" = alloca ")) <
                late.findIndex((l) => l.includes("call void @nish.touch.")),
            late.join("\n")
          )
          // A hull is matched by the module and its package too, so the same names in a
          // user's program are any other storage of its own, even in a file whose name
          // is the one `std/gfx/pass.ts` has in the IR.
          const project = at("2", "project")
          fs.mkdirSync(path.join(project, "std", "gfx"), { recursive: true })
          fs.writeFileSync(
            path.join(project, "std", "gfx", "pass.ts"),
            [
              "export const GFX_PASS_COMMANDS: f64[] = new Array<f64>(10000)",
              "export const GFX_PASS_SHADER_BYTES = new Int32Array(65536)",
              "export const set = (i: i32, v: f64): void => {",
              "  GFX_PASS_COMMANDS[i] = v",
              "  GFX_PASS_SHADER_BYTES[i] = 1",
              "}",
              "",
            ].join("\n")
          )
          const named = spawnNish(
            ["std/gfx/pass.ts", "--allow-panics", "--target", "wasm32", "-o", `named${path.sep}`],
            { cwd: project, encoding: "utf8", timeout: 120000, env: sideEnv("2") }
          )
          const own =
            named.status === 0 ? fs.readFileSync(path.join(project, "named", "pass.ll"), "utf8") : ""
          check(
            "wasm-memories crossings: gfx's pass arrays are touched by element, and a program's own arrays of gfx's names, in a file of gfx's name, not at all",
            body("record").includes("@nish.touch.at.") &&
              body("recordUniform").includes("@nish.touch.at.") &&
              own.includes('source_filename = "std/gfx/pass.ts"') &&
              own.includes("; nish.mirror nish_storage_0_GFX_PASS_SHADER_BYTES.data 262144\n") &&
              !/nish[._]touch|\.hull/.test(own),
            `${shown(named)}\n${body("record")}\n${body("recordUniform")}\n${own}`
          )
        }
      }
    }

    // ---- wasm-string-param: a page passes a string to an export (WP97 S10) ------
    // tests/link/wasm_string_param built for wasm32 and driven through its loader:
    // format.ts has the plain loader, main.ts the guarded one with root storage,
    // page.ts the guarded one under a fixed `--memory` and under `--threads`.
    if (!only || "wasm-string-param".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-string-param: ${why}`)
      } else {
        const fixture = path.join(linkDir, "wasm_string_param")
        const base = path.join(buildDir, "wasm-string-param")
        fs.rmSync(base, { recursive: true, force: true })
        const runtimeWasm = "runtime/runtime-wasm.c"
        const builds = []
        for (const m of ["1", "2"]) {
          const memories = ["--memories", m]
          const over = m === "1" ? "over one memory" : "over two memories"
          builds.push(
            {
              mode: "plain",
              stem: "format",
              over,
              compile: memories,
              link: memories,
              checks: 16 + 2 * Number(m),
            },
            { mode: "guarded", stem: "main", over, compile: memories, link: memories, checks: 3 + Number(m) },
            {
              mode: "fixed",
              stem: "page",
              over,
              compile: memories,
              link: [...memories, "--memory", "4"],
              checks: 2,
            }
          )
        }
        builds.push({
          mode: "threads",
          stem: "page",
          over: "over a shared memory",
          compile: ["--threads"],
          link: ["--threads"],
          units: ["runtime/runtime-parallel.c"],
          checks: 1,
        })
        for (const { mode, stem, over, compile, link, units = [], checks } of builds) {
          const dir = path.join(base, `${mode} ${over}`.replaceAll(" ", "-"))
          fs.mkdirSync(dir, { recursive: true })
          for (const name of ["format.ts", "main.ts", "page.ts"]) {
            fs.copyFileSync(path.join(fixture, name), path.join(dir, name))
          }
          const at = (name) => path.join(dir, name)
          const compiled = spawnNish(
            [
              at(`${stem}.ts`),
              // main.ts's page calls exports of page.ts too.
              ...(stem === "main" ? [at("page.ts")] : []),
              "--allow-panics",
              "--target",
              "wasm32",
              ...compile,
              "--emit-dts",
              at(`${stem}.d.ts`),
              "-o",
              at("out") + "/",
            ],
            { cwd: root, encoding: "utf8", timeout: 120000 }
          )
          const linked =
            compiled.status === 0
              ? wasmHostLink(
                  [
                    ...fs
                      .readdirSync(at("out"))
                      .filter((name) => name.endsWith(".ll"))
                      .map((name) => at(path.join("out", name))),
                    runtimeWasm,
                    ...units,
                  ],
                  ["-o", at(`${stem}.wasm`), "--profile", "wasm-host", ...link]
                )
              : compiled
          check(
            `wasm-string-param ${mode} ${over}: ${stem}.ts, whose exports take strings, compiles and links`,
            linked.status === 0,
            shown(linked)
          )
          if (linked.status === 0) {
            relayDatagram(
              `wasm-string-param ${mode} ${over}`,
              ["..", "link", "wasm_string_param", "drive.mjs"],
              [dir, mode],
              "the driver runs every check",
              checks
            )
          }
        }

        // The reasons a string is still left out inside another type, and the
        // helper named only where an export takes one.
        const plain = path.join(base, "plain-over-two-memories")
        const dts = fs.existsSync(path.join(plain, "format.d.ts"))
          ? fs.readFileSync(path.join(plain, "format.d.ts"), "utf8")
          : ""
        const runtimeReason = "which needs the Nish runtime the freestanding wasm profile does not include"
        check(
          "wasm-string-param: the .d.ts declares each string argument, and leaves out `string | null`, `string[]` and a class that holds a string with the reason it gave before",
          dts.includes("  format(path: string, source: string): string;") &&
            dts.includes(
              `// maybe(s: string | null): number  -- not exported to JS: argument 1 (s) is \`string | null\`, ${runtimeReason}`
            ) &&
            dts.includes(
              `// many(names: string[]): number  -- not exported to JS: argument 1 (names) is \`string[]\`, ${runtimeReason}`
            ) &&
            dts.includes(
              `// tagged(tag: Tag): string  -- not exported to JS: argument 1 (tag) is \`Tag\`, ${runtimeReason}`
            ),
          dts
        )
        const label = path.join(base, "label")
        fs.mkdirSync(label, { recursive: true })
        fs.copyFileSync(path.join(root, "examples", "label.ts"), path.join(label, "label.ts"))
        const labelled = spawnNish(
          [
            path.join(label, "label.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(label, "label.d.ts"),
            "-o",
            path.join(label, "label.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000 }
        )
        const labelText =
          labelled.status === 0
            ? ["label.ll", "label.mjs"]
                .map((name) => fs.readFileSync(path.join(label, name), "utf8"))
                .join("\n")
            : ""
        check(
          "wasm-string-param: a module whose exports only answer strings names no nish_string_from and its loader makes no encoder",
          labelText.includes("nish_string_out") &&
            !labelText.includes("nish_string_from") &&
            !labelText.includes("TextEncoder"),
          shown(labelled)
        )
      }
    }

    // WP59 S3: `--memories 1|2` spells NISH_WASM_MEMORIES as a flag, on `nish` and
    // on scripts/build.sh, and wins over the variable. 2 is the default for a
    // wasm32 page module; 1 is the one-memory module Safari runs, byte for byte
    // what NISH_WASM_MEMORIES=1 writes.
    if (!only || "wasm-memories".includes(only) || "wasm-host".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-memories flag: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-memories-flag")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of ["main.ts", "page.ts"]) {
          fs.copyFileSync(path.join(root, "tests", "module-storage", name), path.join(dir, name))
        }
        const flagEnv = (value) => {
          const env = { ...process.env }
          delete env.NISH_WASM_MEMORIES
          return value === null ? env : { ...env, NISH_WASM_MEMORIES: value }
        }
        const compileAs = (stem, flags, value) =>
          spawnNish(
            [
              path.join(dir, "main.ts"),
              ...flags,
              "--target",
              "wasm32",
              "--emit-dts",
              path.join(dir, `${stem}.d.ts`),
              "-o",
              path.join(dir, `${stem}.ll`),
            ],
            { cwd: root, encoding: "utf8", timeout: 120000, env: flagEnv(value) }
          )
        const linkAs = (stem, out, flags, profile = "wasm-host") =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              path.join(dir, `${stem}.ll`),
              path.join(root, "runtime", "runtime-wasm.c"),
              "-o",
              path.join(dir, out),
              "--profile",
              profile,
              ...flags,
            ],
            { cwd: root, encoding: "utf8", timeout: 300000, env: flagEnv(null) }
          )
        // The count of the memory section (id 5) a module declares, or -1.
        const memoriesOf = (file) => {
          const bytes = fs.readFileSync(file)
          let at = 8
          const leb = () => {
            let value = 0
            let shift = 0
            for (;;) {
              const b = bytes[at++]
              value |= (b & 0x7f) << shift
              shift += 7
              if ((b & 0x80) === 0) {
                return value
              }
            }
          }
          while (at < bytes.length) {
            const id = bytes[at++]
            const size = leb()
            if (id === 5) {
              return leb()
            }
            at += size
          }
          return -1
        }
        const runs = [
          compileAs("plain", [], null),
          compileAs("one", ["--memories", "1"], "2"),
          compileAs("two", ["--memories", "2"], null),
          compileAs("envone", [], "1"),
        ]
        check(
          "wasm-memories flag: tests/module-storage/main.ts compiles with no --memories, with --memories 1, with --memories 2 and under NISH_WASM_MEMORIES=1",
          runs.every((r) => r.status === 0),
          runs.map(shown).join("\n")
        )
        if (runs.every((r) => r.status === 0)) {
          const read = (name) => fs.readFileSync(path.join(dir, name), "utf8")
          check(
            "wasm-memories flag: --memories 2 marks the IR and names the mirror, a compile with neither writes the IR and loader --memories 2 writes, and --memories 1 under NISH_WASM_MEMORIES=2 writes those NISH_WASM_MEMORIES=1 writes",
            read("two.ll").includes("; nish.memories 2") &&
              read("two.ll").includes("; nish.mirror nish_storage_0_bodies.data 128") &&
              read("plain.ll") === read("two.ll").split("two").join("plain") &&
              read("plain.mjs") === read("two.mjs").split("two").join("plain") &&
              read("one.ll") === read("envone.ll").split("envone").join("one") &&
              !read("one.ll").includes("; nish.memories 2") &&
              read("one.mjs") === read("envone.mjs").split("envone").join("one"),
            read("two.ll")
              .split("\n")
              .filter((l) => l.startsWith("; nish."))
              .join("\n")
          )
          const [two, refused, wrongProfile] = [
            linkAs("two", "two.wasm", ["--memories", "2"]),
            linkAs("two", "refused.wasm", ["--memories", "1"]),
            linkAs("plain", "wrong.wasm", ["--memories", "2"], "wasm"),
          ]
          check(
            "wasm-memories flag: build.sh --memories 2 links the marked IR into a module that declares two memories, --memories 1 refuses it with exit 2, and --memories 2 under --profile wasm exits 2",
            two.status === 0 &&
              memoriesOf(path.join(dir, "two.wasm")) === 2 &&
              refused.status === 2 &&
              refused.stderr.includes(
                "compile it with --memories 1, or link it with --profile wasm-host and the same setting"
              ) &&
              wrongProfile.status === 2 &&
              wrongProfile.stderr.includes("--memories 2 links only --profile wasm-host"),
            [two, refused, wrongProfile].map(shown).join("\n")
          )
          const one = linkAs("one", "one.wasm", ["--memories", "1"])
          check(
            "wasm-memories flag: build.sh --memories 1 links the one-memory module, and refuses --exchange with exit 2",
            one.status === 0 &&
              memoriesOf(path.join(dir, "one.wasm")) === 1 &&
              linkAs("one", "ex.wasm", ["--memories", "1", "--exchange", "2"]).status === 2,
            shown(one)
          )
          const unnamedExchange = linkAs("one", "ex.wasm", ["--exchange", "2"])
          check(
            "wasm-memories flag: --exchange on IR compiled for one memory, with no count at the link, exits 2 naming the IR to recompile",
            unnamedExchange.status === 2 &&
              unnamedExchange.stderr.includes(
                "one.ll was compiled for one memory: compile it with --target wasm32"
              ),
            shown(unnamedExchange)
          )
        }
        // The one-shot link (`nish --link`) hands build.sh the compile's
        // --memories, so a module compiled for one memory is linked with one. A
        // wasm32 one-shot link takes the compile's profile (`speed` here), which
        // links one memory, so `--memories 2` reaching build.sh is what refuses
        // it: dropped on the way, the link would exit 0.
        fs.writeFileSync(path.join(dir, "shot.ts"), "export const main = (): number => 0\n")
        const oneShot = (out, flags) =>
          spawnNish(
            [path.join(dir, "shot.ts"), "--target", "wasm32", ...flags, "--link", path.join(dir, out)],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 300000,
              env: flagEnv(null),
            }
          )
        const [shotOne, shotTwo] = [
          oneShot("shot-one", ["--memories", "1"]),
          oneShot("shot-two", ["--memories", "2"]),
        ]
        check(
          "wasm-memories flag: a one-shot --link passes --memories to build.sh: --memories 1 links, and --memories 2 under the speed profile fails naming wasm-host",
          shotOne.status === 0 &&
            shotTwo.status !== 0 &&
            shotTwo.stderr.includes("--memories 2 links only --profile wasm-host"),
          `${shown(shotOne)}\n${shown(shotTwo)}`
        )

        // A host compile with --emit-dts writes IR the native build links too, so
        // it stays one memory, and a wasm-host link with neither flag nor variable
        // follows its unmarked IR and links one: the loader's scale returns its
        // scaled copy, not an empty array read from the wrong memory.
        const hostDts = spawnNish(
          [
            "examples/arrays.ts",
            "--emit-dts",
            path.join(dir, "arrays.d.ts"),
            "-o",
            path.join(dir, "arrays.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000, env: flagEnv(null) }
        )
        const hostLink = hostDts.status === 0 ? linkAs("arrays", "arrays.wasm", []) : hostDts
        fs.writeFileSync(
          path.join(dir, "scale.mjs"),
          'import fs from "node:fs"\nconst m = await import(process.argv[2])\nconst api = await m.load(fs.readFileSync(process.argv[3]))\nconsole.log(JSON.stringify(Array.from(api.scale(new Float64Array([1, 2, 3]), 2))))\n'
        )
        const hostRun =
          hostLink.status === 0
            ? spawnSync(
                process.execPath,
                [path.join(dir, "scale.mjs"), path.join(dir, "arrays.mjs"), path.join(dir, "arrays.wasm")],
                {
                  cwd: dir,
                  encoding: "utf8",
                  timeout: 120000,
                }
              )
            : hostLink
        check(
          "wasm-memories flag: a host --emit-dts compile of examples/arrays.ts stays one memory, and the wasm-host default links it with one, scaling [1,2,3] to [2,4,6] with no warning",
          hostRun.status === 0 &&
            hostRun.stdout.trim() === "[2,4,6]" &&
            !hostLink.stderr.includes("warning:") &&
            memoriesOf(path.join(dir, "arrays.wasm")) === 1 &&
            !fs.readFileSync(path.join(dir, "arrays.ll"), "utf8").includes("; nish.memories 2"),
          `${shown(hostDts)}\n${shown(hostLink)}\n${shown(hostRun)}`
        )

        const badCompile = compileAs("bad", ["--memories", "3"], null)
        const badLink = linkAs("plain", "bad.wasm", ["--memories", "3"])
        check(
          "wasm-memories flag: --memories 3 exits 2 on nish and on build.sh, each naming the Safari fallback",
          badCompile.status === 2 &&
            badCompile.stderr.includes("--memories takes 1 (one memory, the Safari fallback) or 2") &&
            badLink.status === 2 &&
            badLink.stderr.includes("--memories takes 1 (one memory, the Safari fallback) or 2"),
          `${shown(badCompile)}\n${shown(badLink)}`
        )
      }
    }

    // ---- wasm-fallible: a `string | null` and a `Result<string, E>` an export answers -----
    // Neither has a wasm value of its own: null is the pointer 0, and the Result is an
    // object in the arena, which the loader reads before the call's mark is released.
    // Over two memories the page cannot reach that object, so the export lends its live
    // arm to the runtime. tests/host-import/wasm-memories/fallible.ts is the plain
    // loader's program and fallible-page/ the guarded one's; both are held to one answer
    // over one memory and over two.
    if (
      !only ||
      "wasm-fallible".includes(only) ||
      "wasm-memories".includes(only) ||
      "wasm-host".includes(only)
    ) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-fallible: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-fallible")
        fs.rmSync(dir, { recursive: true, force: true })
        const at = (m, name) => path.join(dir, m, name)
        const sources = path.join(root, "tests", "host-import", "wasm-memories")
        // A directory's first character is its memory count: 1, 2, 1-page, 2-page.
        const env = (m) => ({ ...process.env, NISH_WASM_MEMORIES: m[0] })
        /** Compiles `entry` for `m` memories, links it, and drives it; the first step that fails is the answer. */
        const built = (m, entry, flags, driver) => {
          const stem = entry.replace(/\.ts$/, "")
          const compiled = spawnNish(
            [
              at(m, entry),
              "--target",
              "wasm32",
              ...flags,
              "--emit-dts",
              at(m, `${stem}.d.ts`),
              "-o",
              at(m, "out") + "/",
            ],
            { cwd: root, encoding: "utf8", timeout: 120000, env: env(m) }
          )
          if (compiled.status !== 0) {
            return compiled
          }
          const lls = fs.readdirSync(at(m, "out")).filter((name) => name.endsWith(".ll"))
          const linked = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls.map((name) => at(m, `out/${name}`)),
              "runtime/runtime-wasm.c",
              "-o",
              at(m, `${stem}.wasm`),
              "--profile",
              "wasm-host",
            ],
            { cwd: root, encoding: "utf8", timeout: 300000, env: env(m) }
          )
          return linked.status !== 0
            ? linked
            : spawnSync(
                process.execPath,
                [
                  "--import",
                  TS_TRANSFORM,
                  "--no-warnings",
                  at(m, driver),
                  at(m, `${stem}.mjs`),
                  at(m, `${stem}.wasm`),
                ],
                { cwd: path.join(dir, m), encoding: "utf8", timeout: 120000 }
              )
        }
        for (const m of ["1", "2"]) {
          fs.mkdirSync(at(m, "out"), { recursive: true })
          fs.copyFileSync(path.join(sources, "fallible.ts"), at(m, "fallible.ts"))
          fs.copyFileSync(
            path.join(root, "tests", "wasm-memories", "fallible.mjs"),
            at(m, "drive-fallible.mjs")
          )
          fs.mkdirSync(at(`${m}-page`, "out"), { recursive: true })
          for (const name of fs.readdirSync(path.join(sources, "fallible-page"))) {
            fs.copyFileSync(
              path.join(sources, "fallible-page", name),
              at(`${m}-page`, name.replace(/\.in$/, ""))
            )
          }
        }

        const runs = ["1", "2"].map((m) => built(m, "fallible.ts", [], "drive-fallible.mjs"))
        const both = `${shown(runs[0])}\n${shown(runs[1])}`
        const [one, two] = runs.map((r) => {
          try {
            return r.status === 0 ? JSON.parse(r.stdout) : null
          } catch {
            return null
          }
        })
        const same = (got, want) => JSON.stringify(got) === JSON.stringify(want)
        const ok = (value) => ({ ok: true, value })
        const err = (error) => ({ ok: false, error })
        /** The four samples, in fallible.ts's order: 1 MiB is twenty doublings of one `x`. */
        const texts = ["", "\u{FEFF}é€\u{1D11E}", "1048576 all x", "built 3"]
        check(
          "wasm-fallible: a string | null result is null or the string, the empty one, a leading U+FEFF, four-byte characters and 1 MiB included, over one memory and two",
          one !== null &&
            two !== null &&
            [one, two].every((side) => same(side.answers.maybe, [null, ...texts])),
          both
        )
        check(
          "wasm-fallible: a Result<string, E> result is { ok: true, value } or { ok: false, error }, with those strings in either arm, over one memory and two",
          one !== null &&
            two !== null &&
            [one, two].every(
              ({ answers }) =>
                same(answers.fallible, [err(-7), ...texts.map(ok)]) &&
                same(answers.values, texts.map(ok)) &&
                same(answers.errors, texts.map(err))
            ),
          both
        )
        check(
          "wasm-fallible: the error arrives as its own type's result does: every integer width, f32, f64, a ranged integer, a real boolean and a typed array",
          one !== null &&
            two !== null &&
            [one, two].every(
              ({ answers }) =>
                same(answers.arms, {
                  i8: [ok("i8"), err(-128)],
                  u8: [ok("u8"), err(255)],
                  i16: [ok("i16"), err(-32768)],
                  u16: [ok("u16"), err(65535)],
                  u32: [ok("u32"), err(4294967295)],
                  i64: [ok("i64"), err("-9007199254740993n")],
                  u64: [ok("u64"), err("18446744073709551615n")],
                  f32: [ok("f32"), err(1.5)],
                  f64: [ok("f64"), err(0.1)],
                  ranged: [ok("ranged"), err(7)],
                  bytes: [ok("bytes"), err("Uint8Array 255,255,255")],
                  floats: [ok("floats"), err("Float64Array 0,0")],
                }) && same(answers.bool, [ok("boolean"), err(true), err(false)])
            ),
          both
        )
        check(
          "wasm-fallible: an error orReturn() propagates, another export's answer handed on, an array argument copied back beside a Result, and parameters named as the loader's readers",
          one !== null &&
            two !== null &&
            [one, two].every(
              ({ answers }) =>
                same(answers.propagated, [err(-3), ok("[]"), ok("[built 4]")]) &&
                same(answers.forwarded, [err(-3), ok("built 4")]) &&
                same(answers.drain, [err(2), [0, 0, 0, 7], ok("last 1")]) &&
                same(answers.shadowed, [ok("1"), err(2), null, "9"])
            ),
          both
        )
        check(
          "wasm-fallible: a string argument handed back as a string | null or in either arm, those strings included, and string parameters named as the loader's readers",
          one !== null &&
            two !== null &&
            [one, two].every(({ answers }) =>
              same(answers.taken, [
                ...texts.slice(0, 3).map(ok),
                err("bad é€"),
                "haystack",
                null,
                "",
                ok("a"),
                err("b"),
              ])
            ),
          both
        )
        check(
          "wasm-fallible: 40,000 calls leave the arena mark and the memory size where they were",
          one !== null && two !== null && [one, two].every((side) => same(side.held, [true, true, true])),
          both
        )
        const forged = two?.forged ?? {}
        check(
          "wasm-fallible: nish_arms_out refuses a pointer the call did not return and a second copy, and the Result itself goes out neither as a string nor as an array of any element size",
          same(
            [forged.foreign, forged.nothing, forged.twice, forged.asString, forged.asArray],
            ["refused", "refused", [null, "refused"], "refused", ["refused", "refused", "refused", "refused"]]
          ) && same(forged.after, ok("built 5")),
          JSON.stringify(two?.forged)
        )
        check(
          "wasm-fallible: the arm that is not live, and the padding beside a narrow error, reach the page as zero, never as the bytes the arena held before",
          same([forged.deadError, forged.narrow], ["0", [0, "255"]]),
          JSON.stringify(two?.forged)
        )
        check(
          "wasm-fallible: once the call's arena is released, the string an answer named is refused",
          forged.released === "refused",
          JSON.stringify(two?.forged)
        )

        const pages = ["1-page", "2-page"].map((m) =>
          built(m, "main.ts", ["--allow-panics", "--host", at(m, "host.ts")], "drive.mjs")
        )
        const page = [
          'say "describing 3"',
          'ok {"ok":true,"value":"shape 3 é\u{1D11E}"}',
          "stored [3]",
          'handle {"ok":false,"error":99}',
          'label [null,"","n=4"]',
          'strict [{"ok":true,"value":"good 1"},{"ok":false,"error":"bad -1"}]',
          "panic true",
          "dead true",
          "",
        ].join("\n")
        check(
          "wasm-fallible: through the guarded loader, a host import inside the call, a host handle as the error, and a panic in place of an answer, alike over one memory and two",
          pages.every((r) => r.status === 0 && r.stdout === page),
          `${shown(pages[0])}\n${shown(pages[1])}`
        )
        if (pages[1].status === 0) {
          // `./main` is the Nish source to tsc, so the declarations are read under a name of their own.
          fs.copyFileSync(at("2-page", "main.d.ts"), at("2-page", "app.d.ts"))
          const tsc = spawnSync(
            process.execPath,
            [
              path.join(root, "node_modules", "typescript", "bin", "tsc"),
              "--ignoreConfig",
              "--noEmit",
              "--strict",
              "--target",
              "es2022",
              "--module",
              "esnext",
              "--moduleResolution",
              "bundler",
              "--skipLibCheck",
              at("2-page", "page.ts"),
            ],
            { cwd: root, encoding: "utf8", timeout: 120000 }
          )
          check(
            "wasm-fallible: the .d.ts narrows a Result on ok and a string | null on null under tsc --strict, and names HostHandle for a handle error",
            tsc.status === 0,
            shown(tsc)
          )
        }

        // What still does not cross, and a module that answers neither type.
        fs.writeFileSync(
          at("2", "refused.ts"),
          [
            "export const takesNull = (s: string | null): i32 => (s === null ? 0 : 1)",
            "export const takesResult = (r: Result<string, i32>): boolean => r.ok",
            "const maybe = (n: i32): string | null => (n < 0 ? null : `${n}`)",
            "export const nested = (n: i32): Result<string, string | null> => (n > 0 ? Ok(`${n}`) : Err(maybe(n)))",
            "export const wide = (n: i32): Result<i64, string> => (n > 0 ? Ok(toI64(n)) : Err(`${n}`))",
            "export const plain = (n: i32): string => `${n}`",
            "",
          ].join("\n")
        )
        const refused = spawnNish(
          [
            at("2", "refused.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            at("2", "refused.d.ts"),
            "-o",
            at("2", "refused.ll"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000, env: env("2") }
        )
        const dts = refused.status === 0 ? fs.readFileSync(at("2", "refused.d.ts"), "utf8") : ""
        const loader = refused.status === 0 ? fs.readFileSync(at("2", "refused.mjs"), "utf8") : ""
        const ll = refused.status === 0 ? fs.readFileSync(at("2", "refused.ll"), "utf8") : ""
        check(
          "wasm-fallible: a string | null or a Result<string, E> parameter, a nullable error and a Result whose value is not a string stay out of the .d.ts and the loader",
          ["takesNull", "takesResult", "nested", "wide"].every(
            (name) =>
              new RegExp(`^  // ${name}\\(.*-- not exported to JS: `, "m").test(dts) &&
              !loader.includes(`    ${name}:`)
          ) && dts.includes("  plain(n: number): string;"),
          `${shown(refused)}\n${dts}`
        )
        check(
          "wasm-fallible: a module that answers neither type has neither reader in its loader and links no nish_arms_out",
          loader.includes("const stringOut") &&
            !/nullableOut|armsOut|nish_arms_out/.test(loader) &&
            !/nish_arms_out|nish_lend_arms/.test(ll),
          loader
        )
      }
    }

    // ---- store_class: a class of signals the page reads and watches (WP97 S12) -----
    // A class exported from a wasm32 entry whose constructor takes `Rt` first is a
    // store: Nish writes the module that holds its instances for the page, and the
    // loader carries `create`, one `{ read, watch }` per public signal, its methods
    // and `dispose`. tests/link/store_class has three programs and the page script of
    // each: todos.ts the store of the WP97 plan (two stores side by side, a slot used
    // again, a call on a store that is gone, listeners that call actions, 3,000
    // creates), kinds.ts every type that crosses, and panics.ts what is left after a
    // panic. Each prints one answer over one memory, over two, and in f64 mode.
    if (!only || "store_class".includes(only) || "wasm-host".includes(only)) {
      const sources = path.join(linkDir, "store_class")
      const dir = path.join(buildDir, "store-class")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const env = (m) => ({ ...process.env, NISH_WASM_MEMORIES: m })
      const compile = (entry, m, out, flags) =>
        spawnNish([entry, ...flags, "-o", out], {
          cwd: root,
          encoding: "utf8",
          timeout: 120000,
          env: env(m),
        })
      const why = wasmHostTools()
      if (why !== null) {
        skip(`store_class: ${why}`)
      } else {
        /** Compiles, links and drives one program; the first step that fails is the answer. */
        const built = (name, m, side, flags) => {
          const at = path.join(dir, side, name)
          fs.mkdirSync(at, { recursive: true })
          const compiled = compile(path.join(sources, `${name}.ts`), m, `${at}/`, [
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(at, `${name}.d.ts`),
            ...flags,
          ])
          if (compiled.status !== 0) {
            return compiled
          }
          const lls = fs.readdirSync(at).filter((file) => file.endsWith(".ll"))
          const linked = spawnSync(
            "bash",
            [
              "scripts/build.sh",
              ...lls.map((file) => path.join(at, file)),
              "runtime/runtime-wasm.c",
              "-o",
              path.join(at, `${name}.wasm`),
              "--profile",
              "wasm-host",
            ],
            { cwd: root, encoding: "utf8", timeout: 300000, env: env(m) }
          )
          if (linked.status !== 0) {
            return linked
          }
          fs.copyFileSync(path.join(sources, `${name}.drive.mjs`), path.join(at, `${name}.drive.mjs`))
          return spawnSync(process.execPath, [path.join(at, `${name}.drive.mjs`)], {
            cwd: at,
            encoding: "utf8",
            timeout: 120000,
          })
        }
        const programs = [
          ["todos", []],
          ["kinds", []],
          ["panics", ["--allow-panics"]],
        ]
        const sides = [
          ["1", "over one memory", []],
          ["2", "over two memories", []],
          ["1", "under --number-mode f64", ["--number-mode", "f64"]],
        ]
        for (const [name, flags] of programs) {
          const wanted = path.join(sources, `${name}.expected.out`)
          for (const [side, [m, where, mode]] of sides.entries()) {
            const ran = built(name, m, `${side}`, [...flags, ...mode])
            if (process.env.UPDATE_GOLDENS && side === 0 && ran.status === 0) {
              fs.writeFileSync(wanted, ran.stdout)
            }
            check(
              `store_class: the page drives ${name}.ts through its loader ${where} and prints ${name}.expected.out`,
              ran.status === 0 && fs.existsSync(wanted) && ran.stdout === fs.readFileSync(wanted, "utf8"),
              shown(ran)
            )
          }
        }

        // The module Nish writes is checked and emitted as the program's own are, so
        // its IR is pinned as a program's is.
        const bridge = path.join(dir, "0", "todos", "todos.store.ll")
        const golden = path.join(sources, "todos.store.ll")
        const ir = fs.existsSync(bridge)
          ? normaliseProducer(stripHeader(fs.readFileSync(bridge, "utf8")))
          : ""
        if (process.env.UPDATE_GOLDENS && ir !== "") {
          fs.writeFileSync(golden, `${ir}\n`)
        }
        check(
          "store_class: the module Nish writes for todos.ts matches todos.store.ll (run with UPDATE_GOLDENS=1 to rewrite)",
          ir !== "" && fs.existsSync(golden) && fs.readFileSync(golden, "utf8").trim() === ir,
          `${golden} differs from ${bridge}`
        )
        // docs/cookbook/regen.sh shows the modules of a program it was given, and
        // this one is written by the compiler, so the entry is held to the golden.
        const cookbook = /^### A store class:[\s\S]*?```llvm\n([\s\S]*?)```/m.exec(
          fs.readFileSync(path.join(root, "docs", "IR_COOKBOOK.md"), "utf8")
        )
        check(
          "store_class: docs/IR_COOKBOOK.md shows a function of todos.store.ll as the golden has it",
          cookbook !== null && ir.includes(cookbook[1].trim()),
          "the llvm block under `### A store class:` is not in the golden: copy the function again"
        )
        if (!HAS_LLVM_AS) {
          skip("store_class: llvm-as is not installed")
        } else {
          const assembled = spawnSync("llvm-as", [bridge, "-o", "/dev/null"], {
            encoding: "utf8",
            timeout: 60000,
          })
          check("store_class: llvm-as accepts that module", assembled.status === 0, shown(assembled))
        }

        // What the page's own TypeScript sees: the types, and none of the private members.
        // `./todos` is the Nish source to tsc, so the declarations are read under another name.
        const typed = path.join(dir, "0", "todos")
        if (fs.existsSync(path.join(typed, "todos.d.ts"))) {
          fs.copyFileSync(path.join(typed, "todos.d.ts"), path.join(typed, "app.d.ts"))
        }
        fs.writeFileSync(
          path.join(typed, "page.ts"),
          [
            'import { loadSync } from "./app"',
            "const todos = loadSync(new Uint8Array()).Todos.create()",
            "const left: number = todos.signals.left.read()",
            "const text: string = todos.signals.items.item(0).text",
            "const added: void = todos.actions.add(text)",
            "const off: () => void = todos.signals.items.watch(() => {})",
            "// @ts-expect-error `next` is private",
            "todos.signals.next",
            "// @ts-expect-error a signal is read, never written",
            "todos.signals.left = todos.signals.left",
            "// @ts-expect-error `toggle` takes a number",
            "todos.actions.toggle(text)",
            "export { added, left, off }",
            "",
          ].join("\n")
        )
        const tsc = spawnSync(
          process.execPath,
          [
            path.join(root, "node_modules", "typescript", "bin", "tsc"),
            "--ignoreConfig",
            "--noEmit",
            "--strict",
            "--target",
            "es2022",
            "--module",
            "esnext",
            "--moduleResolution",
            "bundler",
            "--skipLibCheck",
            path.join(typed, "page.ts"),
          ],
          { cwd: root, encoding: "utf8", timeout: 120000 }
        )
        check(
          "store_class: the .d.ts types the signals, the items and the methods under tsc --strict, and has no private member",
          tsc.status === 0,
          shown(tsc)
        )
      }

      // What stays refused. A diagnostic is about the program, so none may name the
      // module Nish writes, which the person who reads it has never seen.
      const wasm = ["--target", "wasm32"]
      const refusal = (name, source, flags = wasm) => {
        const entry = path.join(dir, `${name}.ts`)
        fs.writeFileSync(entry, `${source.join("\n")}\n`)
        return compile(entry, "2", `${path.join(dir, `${name}-out`)}/`, [
          ...flags,
          ...(flags === wasm ? ["--emit-dts", path.join(dir, `${name}.d.ts`)] : []),
        ])
      }
      const refuses = (run, text) =>
        run.status === 1 && run.stderr.includes(text) && !run.stderr.includes(".store")
      const reached =
        "Field `updaters` of `Rt` holds a function reference that code outside this program can reach"
      const good = [
        'import { Rt, Signal, signal } from "nish/signals"',
        "export class Good {",
        "  readonly n: Signal<i32>",
        "  constructor(rt: Rt) {",
        "    this.n = signal(rt, toI32(1))",
        "  }",
        "}",
      ]
      for (const [name, what, source] of [
        [
          "function",
          "an exported function that takes Rt",
          ['import { Rt } from "nish/signals"', "export const opened = (rt: Rt): void => rt.begin()"],
        ],
        [
          "second",
          "an exported class whose constructor takes Rt second",
          good.map((line) => line.replace("(rt: Rt)", "(start: i32, rt: Rt)")),
        ],
        [
          "beside",
          "an exported function that takes Rt beside a store class",
          [...good, "export const opened = (rt: Rt): void => rt.begin()"],
        ],
        [
          "argument",
          "an exported function that takes the store class",
          [...good, "export const peek = (g: Good): i32 => g.n.peek()"],
        ],
      ]) {
        const run = refusal(name, source)
        check(`store_class: ${what} stays refused`, refuses(run, reached), shown(run))
      }
      // Every other kind of build has no page to hand a store to, so there nothing is
      // generated and the export is refused for the `Rt` its constructor takes.
      for (const [name, what, flags] of [
        ["native", "a native build", []],
        ["loose", "--no-strict-exports", [...wasm, "--no-strict-exports"]],
        ["header", "--emit-header", [...wasm, "--emit-header", path.join(dir, "header.h")]],
      ]) {
        const run = refusal(name, good, flags)
        check(
          `store_class: under ${what} no store is generated, and the export stays refused`,
          refuses(run, reached),
          shown(run)
        )
      }
      const single = compile(path.join(sources, "todos.ts"), "2", path.join(dir, "single.ll"), wasm)
      check(
        "store_class: -o with one .ll file is refused, since a store entry is two modules at least",
        single.status === 1 &&
          !fs.existsSync(path.join(dir, "single.ll")) &&
          single.stderr.includes("and one the compiler adds") &&
          !single.stderr.includes(".store"),
        shown(single)
      )

      // The loader answers one member per name, so a store class takes none that is
      // there already: its own, and the functions the other files the build names export.
      const loaderNames = ["memory", "layout", "views", "threads"]
      const takers = [
        ...good.filter((line) => line.startsWith("import")),
        ...loaderNames.flatMap((name) =>
          good
            .filter((line) => !line.startsWith("import"))
            .map((line) => line.replace("class Good", `class ${name}`))
        ),
      ]
      const sidecars = ["--emit-dts", path.join(dir, "name.d.ts")]
      const clash = refusal("name", takers, [...wasm, "--threads", ...sidecars])
      for (const name of loaderNames) {
        check(
          `store_class: a store class named \`${name}\`, which the loader has, is refused`,
          refuses(clash, `\`${name}\` is the name of a member the wasm loader has of its own`),
          shown(clash)
        )
      }
      fs.writeFileSync(path.join(dir, "named.ts"), "export const Good = (): i32 => 7\n")
      const same = ['import { Good as seven } from "./named"', ...good, "export const n = (): i32 => seven()"]
      const named = refusal("same", same, [path.join(dir, "named.ts"), ...wasm])
      check(
        "store_class: a store class named like a function another named file exports is refused",
        refuses(named, "`Good` is the name of a function"),
        shown(named)
      )
      // The loader has no member for an export of a file the build does not name.
      const unnamed = refusal("same", same)
      check(
        "store_class: a store class may share the name of an export no host is offered",
        unnamed.status === 0,
        shown(unnamed)
      )
      // A store class in such a file is the program's own: no bridge, nothing in the
      // declarations or the loader, and no symbol of it that a linker can see.
      fs.writeFileSync(path.join(dir, "inner.ts"), `${good.join("\n")}\n`)
      const keeps = [
        'import { Rt } from "nish/signals"',
        'import { Good } from "./inner"',
        "export const first = (): i32 => new Good(new Rt()).n.peek()",
      ]
      const own = refusal("own", keeps)
      const ownOut = path.join(dir, "own-out")
      const written = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
      const loader = [".d.ts", ".mjs"].map((end) => written(path.join(dir, `own${end}`)))
      const innerIr = written(path.join(ownOut, "inner.ll"))
      const seen = innerIr
        .split("\n")
        .filter((line) => line.startsWith("define ") && !/^define (?:hidden|internal) /.test(line))
      check(
        "store_class: a store class in a file the build does not name stays hidden from the page",
        own.status === 0 &&
          !fs.existsSync(path.join(ownOut, "own.store.ll")) &&
          !fs.existsSync(path.join(ownOut, "inner.store.ll")) &&
          loader.every((text) => text.includes("first") && !text.includes("Good")) &&
          innerIr.includes("Good") &&
          seen.length === 0,
        `${shown(own)}\n${seen.join("\n")}`
      )
      // Naming that file as well offers its exports, so the class is refused there.
      const second = refusal("own", keeps, [path.join(dir, "inner.ts"), ...wasm])
      check(
        "store_class: a store class in a second file the build names stays refused",
        refuses(second, reached),
        shown(second)
      )
      // The class is hidden from the page, not from the program: a module the entry
      // imports may import it back and call its methods.
      fs.writeFileSync(
        path.join(dir, "asks.ts"),
        'import { Good } from "./back"\nexport const ask = (g: Good): i32 => g.one()\n'
      )
      const back = refusal("back", [
        'import { Rt } from "nish/signals"',
        'import { ask } from "./asks"',
        "export class Good {",
        "  private n: i32",
        "  constructor(rt: Rt) {",
        "    this.n = 1",
        "  }",
        "  one(): i32 {",
        "    return this.n",
        "  }",
        "  two(): i32 {",
        "    return ask(this)",
        "  }",
        "}",
      ])
      check("store_class: a module the entry imports calls the store class", back.status === 0, shown(back))

      // The rows of the "what crosses" table of docs/guide/using-nish/interop.md that do
      // not: a field a store cannot keep, private ones included, a public member, and an
      // item's field. tests/wordings pins the whole message of each code; these hold
      // that every row reaches one. Each is the class below with one field more.
      const store = (declared, set, before = []) => [
        'import { ListSignal, Rt, Signal, signal } from "nish/signals"',
        ...before,
        "export class Bad {",
        "  readonly n: Signal<i32>",
        `  ${declared}`,
        "  constructor(rt: Rt) {",
        "    this.n = signal(rt, toI32(1))",
        `    ${set}`,
        "  }",
        "}",
      ]
      const rows = (declared, set, before = []) =>
        store("readonly rows: ListSignal<Row>", "this.rows = new ListSignal<Row>(rt)", [
          ...before,
          "class Row {",
          `  ${declared}`,
          "  constructor() {",
          `    ${set}`,
          "  }",
          "}",
        ])
      const kept = (field, type) =>
        `cannot be kept between two calls from the page: \`${field}\` is \`${type}\``
      const box = ["class Box {", "  n: i32 = 0", "}"]
      for (const [what, text, source] of [
        [
          "a private Map",
          kept("seen", "Map<string, i32>"),
          store("private seen: Map<string, i32>", "this.seen = new Map<string, i32>()"),
        ],
        [
          "a private Set",
          kept("seen", "Set<i32>"),
          store("private seen: Set<i32>", "this.seen = new Set<i32>()"),
        ],
        [
          "a private class that holds a Map",
          kept("held.seen", "Map<string, i32>"),
          store("private held: Held", "this.held = new Held()", [
            "class Held {",
            "  seen: Map<string, i32> = new Map<string, i32>()",
            "}",
          ]),
        ],
        [
          "a private interface a class implements",
          kept("shape", "Shape"),
          store("private shape: Shape", "this.shape = new Square(1)", [
            "interface Shape { side: i32 }",
            "class Square implements Shape {",
            "  side: i32",
            "  constructor(side: i32) {",
            "    this.side = side",
            "  }",
            "}",
          ]),
        ],
        [
          "a private Region",
          "The store class `Bad` cannot be exported from a program that loads `nish/threads` or `nish:region`",
          store("private area: Region<Box>", "this.area = region(make)", [
            'import { Region, region } from "nish:region"',
            ...box,
            "const make = (): Box => new Box()",
          ]),
        ],
        [
          "a private class that holds a Secret",
          kept("held.key", "Secret<u8[]>"),
          store("private held: Held", "this.held = new Held(toU8(7))", [
            'import { Secret, secret, wipe } from "nish:secret"',
            "class Held {",
            "  readonly key: Secret<u8[]>",
            "  constructor(b: u8) {",
            "    const bytes: u8[] = [b, b]",
            "    this.key = secret(bytes)",
            "  }",
            "  wipe(): void {",
            "    wipe(this.key)",
            "  }",
            "}",
          ]),
        ],
        [
          "a private handle, which holds a CPtr",
          kept("log", "Log"),
          store("private log: Log", "this.log = new Log()", [
            "declare function fopen(path: string, mode: string): CPtr | null",
            "declare function fclose(p: CPtr): i32",
            "class Log {",
            "  readonly file: CPtr | null",
            "  constructor() {",
            '    this.file = fopen("log", "r")',
            "  }",
            "  [Symbol.dispose](): void {",
            "    const p = this.file",
            "    if (p !== null) {",
            "      fclose(p)",
            "    }",
            "  }",
            "}",
          ]),
        ],
        ["a public class", "make it `private`", store("readonly box: Box", "this.box = new Box()", box)],
        ["a public number", "make it `private`", store("readonly start: i32", "this.start = toI32(1)")],
        [
          "a public signal of an array",
          "make it `private`",
          store("readonly past: Signal<i32[]>", "this.past = signal(rt, [toI32(1)])"),
        ],
        [
          "a public signal that is not readonly",
          "mark it `readonly` and write to it with `set`",
          store("m: Signal<i32>", "this.m = signal(rt, toI32(1))"),
        ],
        [
          "an item's array",
          "`tags` of `Row`, the item of `rows`, is `string[]`",
          rows("readonly tags: string[]", "this.tags = []"),
        ],
        [
          "an item's class",
          "`box` of `Row`, the item of `rows`, is `Box`",
          rows("readonly box: Box", "this.box = new Box()", box),
        ],
        [
          "an item's field that is not readonly",
          "replace the item with `set(i, new Row(…))`",
          rows("done: boolean", "this.done = false"),
        ],
        [
          "a constructor parameter that is not a Store",
          "take the value in a method",
          store("private start: i32", "this.start = start").map((line) =>
            line.replace("(rt: Rt)", "(rt: Rt, start: i32)")
          ),
        ],
      ]) {
        const run = refusal("row", source)
        check(
          `store_class: ${what} is refused, and the message says what to write`,
          refuses(run, text),
          shown(run)
        )
      }
      // An array of a class is the rewrite the messages name, so it is taken.
      const taken = refusal("taken", store("private boxes: Box[]", "this.boxes = [new Box()]", box))
      check("store_class: a private array of a class is taken", taken.status === 0, shown(taken))

      // The reader never sees the module Nish writes, so no warning is about it. The
      // flag has to say something of the program's own for the silence to mean it.
      const warned = compile(path.join(sources, "kinds.ts"), "1", `${path.join(dir, "warned")}/`, [
        ...wasm,
        "--warn-portability",
      ])
      check(
        "store_class: --warn-portability reports the program's own lines and none of the module Nish writes",
        warned.status === 0 &&
          warned.stderr.includes("portability:") &&
          !warned.stderr.includes("kinds.store:"),
        shown(warned)
      )
    }

    // ---- wasm-memories: a host import's strings and windows cross memory 1 (WP59 S2) -----
    // tests/host-import/wasm-memories/hosted declares a host source, so its loader is the
    // guarded one: an array argument, strings and windows handed to the page's
    // imports, a window over exported storage, two windows over one array, the
    // exchange mark over 100,000 calls, and a panic whose text passes the 4 KiB
    // reserve. Linked over one memory and two, the page sees the same values.
    if (!only || "wasm-memories".includes(only) || "wasm-host".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-memories hosted: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-hosted")
        fs.rmSync(dir, { recursive: true, force: true })
        // The count is read when the program compiles: each memory count compiles
        // into its own directory, with NISH_WASM_MEMORIES set for the link too.
        // Two is the default, so the one-memory side names its count as well.
        const sideEnv = (m) => ({ ...process.env, NISH_WASM_MEMORIES: m })
        const at = (m, name) => path.join(dir, m, name)
        const source = path.join(root, "tests", "host-import", "wasm-memories", "hosted")
        const runtimeWasm = path.join(root, "runtime", "runtime-wasm.c")
        // Under tests/host-import, which knip leaves alone: drive.mjs imports host.ts.
        // The host module is kept as host.ts.in: src/features/module-storage/host.ts reads `export
        // function`, which the arrow corpus refuses in a tests/*.ts file.
        const compiled = ["1", "2"].map((m) => {
          fs.mkdirSync(at(m, "out"), { recursive: true })
          for (const name of fs.readdirSync(source)) {
            fs.copyFileSync(path.join(source, name), at(m, name.replace(/\.in$/, "")))
          }
          return spawnNish(
            [
              at(m, "main.ts"),
              "--target",
              "wasm32",
              "--host",
              at(m, "host.ts"),
              "--emit-dts",
              at(m, "main.d.ts"),
              "-o",
              at(m, "out") + "/",
            ],
            { cwd: root, encoding: "utf8", timeout: 120000, env: sideEnv(m) }
          )
        })
        check(
          "wasm-memories hosted: a program with host imports compiles for wasm32 with --host for one memory and for two",
          compiled.every((r) => r.status === 0),
          `${shown(compiled[0])}\n${shown(compiled[1])}`
        )
        if (compiled.every((r) => r.status === 0)) {
          const lls = (m) =>
            fs
              .readdirSync(at(m, "out"))
              .filter((name) => name.endsWith(".ll"))
              .map((name) => at(m, `out/${name}`))
          const ir = (m) =>
            lls(m)
              .map((ll) => fs.readFileSync(ll, "utf8"))
              .join("\n")
          const crossIr = ir("2")
          const plainIr = ir("1")
          check(
            "wasm-memories hosted: each host import has a crossing wrapper the link sends its calls through, and only over two memories",
            ["say", "quiet", "measure", "doubleI32", "sumF64", "addInto", "write", "fail"].every(
              (name) =>
                crossIr.includes(`; nish.cross ${name}\n`) &&
                crossIr.includes(`@__wrap_${name}(`) &&
                !plainIr.includes(`@__wrap_${name}(`)
            ) && !/^; nish\.(cross|mirror) /m.test(plainIr),
            crossIr
              .split("\n")
              .filter((line) => line.startsWith("; nish."))
              .join("\n")
          )
          const link = (m, out, flags) =>
            spawnSync(
              "bash",
              [
                "scripts/build.sh",
                ...lls(m),
                runtimeWasm,
                "-o",
                at(m, out),
                "--profile",
                "wasm-host",
                ...flags,
              ],
              {
                cwd: root,
                encoding: "utf8",
                timeout: 300000,
                env: sideEnv(m),
              }
            )
          const drive = (m, wasm, mode) =>
            spawnSync(
              process.execPath,
              [
                "--import",
                TS_TRANSFORM,
                "--no-warnings",
                at(m, "drive.mjs"),
                at(m, "main.mjs"),
                at(m, wasm),
                ...mode,
              ],
              { cwd: path.join(dir, m), encoding: "utf8", timeout: 120000 }
            )
          const sides = ["1", "2"].map((m) => {
            const linked = link(m, "main.wasm", [])
            return linked.status === 0 ? drive(m, "main.wasm", []) : linked
          })
          const lines = sides.map((r) => r.stdout.split("\n"))
          const shownBoth = `${shown(sides[0])}\n${shown(sides[1])}`
          check(
            "wasm-memories hosted: an array argument, strings, windows, a storage window and two windows over one array reach the page alike over one memory and two",
            sides.every((r) => r.status === 0) &&
              lines[0].slice(0, 14).join("\n") === lines[1].slice(0, 14).join("\n") &&
              [
                "sum 46 0",
                'say "n=7 é"',
                'say ""',
                'measure 7 "é\u{1D11E}" "#7"',
                "talk 5",
                "doubled 1464 stored 1464 view 1,4,6,4",
                "overlap 12595 mean 3.75",
                "chatter 400000",
              ].every((line, i) => lines[1][i] === line),
            shownBoth
          )
          check(
            "wasm-memories hosted: 100,000 host-import calls leave memory 1's exchange mark where it was",
            lines[1][8] === "exchange stable true",
            shownBoth
          )
          check(
            "wasm-memories hosted: a storage the host writes during an import is read back by the module, untouched, touched or lent, over one memory and two",
            lines.every(
              (l) => l[9] === "written 0,3,4,3,3 | 3,4,5,4,3004" && l[10] === "recorded 5.5,5,5.25"
            ),
            shownBoth
          )
          check(
            "wasm-memories hosted: a storage with a hull lent to a host function's window is read and written there by the host, and read back by the module and the page, over one memory and two",
            lines.every((l) => l[11] === "windowed 20,42 20 42" && l[12] === "window alone 40 84"),
            shownBoth
          )
          // The page's bytes are the storage's here with or without the touch, so
          // what says that the window is a use of it is the IR.
          const windowAlone = /^define [^\n]*@windowAlone\([\s\S]*?^}/m.exec(crossIr)?.[0] ?? ""
          check(
            "wasm-memories hosted: a function that names a storage only in a host function's window touches it",
            /call void @nish\.touch\.nish_storage_\d+_GFX_PASS_SHADER_BYTES\(\)/.test(windowAlone),
            windowAlone
          )
          const throws = ["1", "2"].map((m, i) =>
            sides[i].status === 0 ? drive(m, "main.wasm", ["throws"]) : sides[i]
          )
          check(
            "wasm-memories hosted: a host function that writes and then throws, and an onPanic that writes, keep the write over two memories only in what the call had not touched, which an element assigned the function's answer is not yet",
            throws.every((t) => t.status === 0) &&
              throws[0].stdout ===
                "failed the page failed 8 9 9 9\nfailedRecord the page failed 0 6 6 6\npanicked stop 5 9 9 0\n" &&
              throws[1].stdout ===
                "failed the page failed 8 0 9 9\nfailedRecord the page failed 0 6 6 6\npanicked stop 5 0 9 0\n",
            `${shown(throws[0])}\n${shown(throws[1])}`
          )
          check(
            "wasm-memories hosted: a panic's text crosses whole over one memory, and over two is cut at a character boundary to memory 1's 4 KiB reserve",
            lines[0][13] === "panic true" &&
              lines[0][14] === "text false 3001 true" &&
              lines[1][13] === "panic true" &&
              lines[1][14] === "text true 2048 true",
            shownBoth
          )
          check(
            "wasm-memories hosted: a call after the panic is refused with the panic's text over one memory and two",
            lines[0][15] === "after dead true" && lines[1][15] === "after dead true",
            shownBoth
          )
          // The same program compiled with --emit-dts and no --target. Its panics
          // carry no site, so it is compared up to the line before the panic's.
          const hostOut = at("2", "untargeted")
          fs.mkdirSync(hostOut)
          for (const name of ["main.ts", "host.ts", "drive.mjs"]) {
            fs.copyFileSync(at("2", name), path.join(hostOut, name))
          }
          const hostCompiled = spawnNish(
            [
              path.join(hostOut, "main.ts"),
              "--host",
              path.join(hostOut, "host.ts"),
              "--emit-dts",
              path.join(hostOut, "main.d.ts"),
              "-o",
              path.join(hostOut, "out") + "/",
            ],
            { cwd: root, encoding: "utf8", timeout: 120000, env: sideEnv("2") }
          )
          const hostLls =
            hostCompiled.status === 0
              ? fs
                  .readdirSync(path.join(hostOut, "out"))
                  .filter((name) => name.endsWith(".ll"))
                  .map((name) => path.join(hostOut, "out", name))
              : []
          const hostLinked =
            hostCompiled.status === 0
              ? spawnSync(
                  "bash",
                  [
                    "scripts/build.sh",
                    ...hostLls,
                    runtimeWasm,
                    "-o",
                    path.join(hostOut, "main.wasm"),
                    "--profile",
                    "wasm-host",
                  ],
                  { cwd: root, encoding: "utf8", timeout: 300000, env: sideEnv("2") }
                )
              : hostCompiled
          const hostRun =
            hostLinked.status === 0
              ? spawnSync(
                  process.execPath,
                  [
                    "--import",
                    TS_TRANSFORM,
                    "--no-warnings",
                    path.join(hostOut, "drive.mjs"),
                    path.join(hostOut, "main.mjs"),
                    path.join(hostOut, "main.wasm"),
                  ],
                  { cwd: hostOut, encoding: "utf8", timeout: 120000 }
                )
              : hostLinked
          check(
            "wasm-memories hosted: compiled for two memories with --emit-dts and no target, the same values reach the page",
            hostRun.stdout.split("\n").slice(0, 11).join("\n") === lines[1].slice(0, 11).join("\n") &&
              lines[1][8] === "exchange stable true",
            shown(hostRun)
          )
          // Under --memory 4 memory 1 is fixed: the exchange area ends at its 4 KiB
          // panic reserve, so an array that fills the area to the byte crosses and
          // one element more panics "exchange area full", its text still crossing.
          const fixed = link("2", "fixed.wasm", ["--memory", "4"])
          const full = fixed.status === 0 ? drive("2", "fixed.wasm", ["full"]) : fixed
          check(
            'wasm-memories hosted: under --memory, an array that fills the exchange area to its panic reserve crosses, and one element more panics "exchange area full"',
            full.status === 0 && full.stdout === "small 1000\nedge true\nfull exchange area full\n",
            shown(full)
          )
        }
      }
    }

    // `nish/collate` (std/collate.ts) against its fixtures, which
    // scripts/gen-collate.mjs writes under the Node that ci.yml pins: CLDR's own
    // conformance file, pairs ICU ordered, every code point against its neighbour,
    // and malformed UTF-8 against `TextDecoder`. No check reads this machine's ICU.
    if (!only || "collate".includes(only) || only.startsWith("collate")) {
      const dir = path.join(buildDir, "collate")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const fixtureDir = path.join(root, "tests", "collate")
      const fixtures = path.join(root, "tests", "link", "std_collate", "fixtures.ts")
      const conformance = path.join(dir, "conformance.txt")
      fs.writeFileSync(
        conformance,
        zlib.gunzipSync(fs.readFileSync(path.join(fixtureDir, "cldr-non-ignorable-short.txt.gz")))
      )
      // What each fixture is, and how many cases it holds natively and under Node,
      // where a string has no malformed bytes and lone surrogates stand for them.
      const kinds = [
        [
          "pairs",
          path.join(fixtureDir, "pairs.txt"),
          13260,
          13260,
          'pairs of strings compare as Node\'s localeCompare(b, "en") ordered them',
        ],
        [
          "neighbours",
          path.join(fixtureDir, "neighbours.txt"),
          272,
          272,
          "every code point compares with the next one as ICU ordered them",
        ],
        ["conformance", conformance, 206268, 206268, "CollationTest_CLDR_NON_IGNORABLE is in order"],
        [
          "malformed",
          path.join(fixtureDir, "malformed.txt"),
          2850,
          6,
          "malformed text reads as U+FFFD, one for each maximal subpart",
        ],
        ["long", "8000", 9, 9, "long strings compare without a panic and in linear time"],
      ]
      const args = kinds.map(([kind, value]) => `${kind}=${value}`)
      const checkKinds = (host, run, count) => {
        for (const kind of kinds) {
          check(
            `collate: ${host}, ${kind[4]}`,
            run.status === 0 &&
              String(run.stdout).split("\n").includes(`${kind[0]}: ${kind[count]} asked, 0 wrong`),
            shown(run)
          )
        }
      }
      checkKinds("under Node", runUnderPrelude(fixtures, args, "main", { timeout: 120000 }), 3)

      // The generator refuses any Node but one that carries the pinned CLDR
      // release, before it reads the network or writes a file.
      const otherCldr = spawnSync(
        "node",
        [
          "--import",
          'data:text/javascript,Object.defineProperty(process,"versions",{value:{...process.versions,cldr:"47.0"}});globalThis.fetch=()=>{throw Error("reached the network")}',
          path.join(root, "scripts", "gen-collate.mjs"),
          "--check",
        ],
        { cwd: root, encoding: "utf8", timeout: 60000 }
      )
      check(
        "collate: scripts/gen-collate.mjs refuses a Node whose ICU carries another CLDR release",
        otherCldr.status === 1 && otherCldr.stderr.includes("CLDR 47.0"),
        shown(otherCldr)
      )

      // `scripts/old-idioms.mjs` blanks a string's contents and takes time quadratic in
      // a run of blanks, so the generator writes its tables in pieces.
      const longestLine = Math.max(
        ...fs
          .readFileSync(path.join(root, "std", "collate.ts"), "utf8")
          .split("\n")
          .map((line) => line.length)
      )
      check(
        "collate: std/collate.ts writes no table as one long literal",
        longestLine <= 2 * 1024,
        `the longest line is ${longestLine} characters`
      )

      if (!HAS_CLANG) {
        skip(
          "clang not installed: the collate fixtures, the carried size and the .ll were not checked natively"
        )
      } else {
        const build = (name, file) => {
          const exe = path.join(dir, name)
          const run = spawnNish([file, ALLOW_PANICS, "--link", exe], {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
          })
          return check(`collate: the ${name} program links`, run.status === 0, shown(run)) ? exe : null
        }
        const fixturesExe = build("fixtures", fixtures)
        if (fixturesExe !== null) {
          checkKinds(
            "natively",
            spawnSync(fixturesExe, args, { cwd: root, encoding: "utf8", timeout: 60000 }),
            2
          )
        }

        const program = (name, answer) => {
          const file = path.join(dir, `${name}.ts`)
          fs.writeFileSync(
            file,
            `import { collateCompare } from "nish/collate"\nexport const main = (): i32 => ${answer}\n`
          )
          return build(name, file)
        }
        const calls = program("calls", "collateCompare(process.argv[0], process.argv[1]) + 1")
        const imports = program("imports", "0")
        if (calls !== null && imports !== null) {
          // Bytes of a table that nothing else in either program could spell.
          const source = fs.readFileSync(path.join(root, "std", "collate.ts"), "utf8")
          const table = Buffer.from(/RUNS: string =\s*"([^"\\]{64})/.exec(source)?.[1] ?? "no table found")
          const [withTables, without] = [calls, imports].map((exe) => fs.readFileSync(exe))
          check(
            "collate: a program that never calls collateCompare carries none of its tables",
            withTables.includes(table) && !without.includes(table) && without.length < 16 * 1024,
            `calls holds it: ${withTables.includes(table)}, imports holds it: ${without.includes(table)}, imports is ${without.length} bytes`
          )
          const COLLATE_CARRIED_BUDGET = 280000
          check(
            `collate: a program that calls collateCompare carries at most ${COLLATE_CARRIED_BUDGET} bytes for it`,
            withTables.length - without.length <= COLLATE_CARRIED_BUDGET,
            `${withTables.length - without.length} bytes`
          )

          // Everything the ASCII loop and the common walk can call, but for
          // `reorder`, which may allocate. The compiler names a function of
          // the language `nish.<name>` and one of its runtime `nish_<name>`, so
          // a path that stays among the first calls no allocator.
          const ll = fs.readFileSync(path.join(`${calls}.modules`, "collate.ll"), "utf8")
          const bodies = new Map(
            [...ll.matchAll(/^define [^@\n]*@"?([\w.$]+)"?\([^\n]*\{\n([\s\S]*?)^\}/gm)].map((m) => [
              m[1],
              m[2],
            ])
          )
          const reached = (from, stop) => {
            const seen = new Set()
            const next = [from]
            while (next.length > 0) {
              const name = next.pop()
              if (seen.has(name) || name === stop) {
                continue
              }
              seen.add(name)
              for (const [, callee] of (bodies.get(name) ?? "").matchAll(
                /\b(?:call|invoke) [^@\n]*@"?([\w.$]+)/g
              )) {
                next.push(callee)
              }
            }
            return [...seen]
          }
          const foreign = (names) =>
            names.filter((name) => !name.startsWith("nish.") && !name.startsWith("llvm."))
          const common = reached("nish.collateCompare", "nish.reorder")
          check(
            "collate: the ASCII loop, the common walk and all they call allocate nothing",
            common.includes("nish.walk") &&
              common.every((name) => bodies.has(name)) &&
              foreign(common).length === 0,
            `reached ${common.length} functions; outside the module: ${foreign(common).join(", ")}`
          )
          const reordering = foreign(reached("nish.reorder", ""))
          check(
            "collate: the reordering path is the one that allocates, so the check above can see an allocation",
            reordering.includes("nish_alloc_struct"),
            reordering.join(", ")
          )
        }
      }
    }

    // ---- WP59 stage 1: a second memory, exported as `memory` -------------------------
    // docs/wp59-wasm-arena-memory.md §3.2. Under NISH_WASM_MEMORIES=2 a wasm-host link
    // keeps memory 0 to the program and exports memory 1, which runtime/wasm-memories.mjs
    // adds after wasm-ld and sizes from the `__data_end` the link exports for it. The
    // rewrite's own checks run over tests/wasm-memories/fixture.mjs; the link's over
    // examples/arrays.ts, instantiated by hand, since the loader reads the module's
    // memory as the program's until stage 2.
    // The section links wasm-host modules, so `wasm-host` runs it too.
    if (!only || "wasm-memories".includes(only) || "wasm-host".includes(only)) {
      const rewrite = await import(pathToFileURL(path.join(root, "runtime/wasm-memories.mjs")).href)
      const { fixture, sectionsOf } = await import(
        pathToFileURL(path.join(root, "tests/wasm-memories/fixture.mjs")).href
      )
      const attempt = (f) => {
        try {
          return { value: f(), error: null }
        } catch (e) {
          return { value: null, error: e instanceof Error ? e.message : String(e) }
        }
      }
      const memoryLimits = (bytes) => {
        const body = sectionsOf(bytes).find((s) => s.id === 5).bytes
        // The fixture's sections are short: one byte of id, one of size, then the count.
        return [...body.subarray(2)]
      }

      const base = fixture()
      check("wasm-memories: the fixture is a valid module", WebAssembly.validate(base))
      const top = attempt(() => [rewrite.dataEnd(base), rewrite.dataEnd(fixture({ dataEnd: 70000 }))])
      check(
        "wasm-memories: __data_end is read past an imported global, an i64 global and a multi-byte initializer",
        top.error === null && top.value[0] === 1040 && top.value[1] === 70000,
        JSON.stringify(top)
      )
      check(
        "wasm-memories: memory 1 is the data's end plus the exchange, in whole pages, at least one",
        rewrite.pagesFor(1040, rewrite.EXCHANGE_BYTES) === 17 &&
          rewrite.pagesFor(0, rewrite.EXCHANGE_BYTES) === 16 &&
          rewrite.pagesFor(65536, 0) === 1 &&
          rewrite.pagesFor(65537, 0) === 2 &&
          rewrite.pagesFor(0, 0) === 1
      )

      const grown = attempt(() => rewrite.addMemory(base, { min: 17 }))
      const fixedOut = attempt(() => rewrite.addMemory(base, { min: 17, max: 17 }))
      if (grown.error !== null || fixedOut.error !== null) {
        check("wasm-memories: the rewrite takes the fixture", false, `${grown.error} ${fixedOut.error}`)
      } else {
        const before = sectionsOf(base)
        const after = sectionsOf(grown.value)
        const others = (list) =>
          list.filter((s) => s.id !== 5 && s.id !== 7).map((s) => s.bytes.toString("hex"))
        check(
          "wasm-memories: every section but memory and export is copied byte for byte, in order",
          JSON.stringify(others(before)) === JSON.stringify(others(after)) &&
            JSON.stringify(before.map((s) => s.id)) === JSON.stringify(after.map((s) => s.id))
        )
        check(
          "wasm-memories: the memory section declares two memories, memory 1 growable from 17 pages, or fixed at 17",
          JSON.stringify(memoryLimits(grown.value)) === JSON.stringify([2, 0, 2, 0, 17]) &&
            JSON.stringify(memoryLimits(fixedOut.value)) === JSON.stringify([2, 0, 2, 1, 17, 17]),
          `${JSON.stringify(memoryLimits(grown.value))} ${JSON.stringify(memoryLimits(fixedOut.value))}`
        )
        const module = new WebAssembly.Module(grown.value)
        const exported = WebAssembly.Module.exports(module)
        check(
          "wasm-memories: the module exports one memory, `memory`, keeps its other exports and drops __data_end",
          JSON.stringify(exported) ===
            JSON.stringify([
              { name: "memory", kind: "memory" },
              { name: "f", kind: "function" },
            ]),
          JSON.stringify(exported)
        )
        const growable = new WebAssembly.Instance(module, { env: { g: 0 } }).exports.memory
        const fixedMemory = new WebAssembly.Instance(new WebAssembly.Module(fixedOut.value), {
          env: { g: 0 },
        }).exports.memory
        const fixedGrow = attempt(() => fixedMemory.grow(1))
        // The data segment is memory 0's: memory 1 starts zeroed.
        check(
          "wasm-memories: `memory` is memory 1: 17 pages, zeroed where memory 0 holds the data, and the fixed one refuses to grow",
          growable.buffer.byteLength === 17 * 65536 &&
            new Uint8Array(growable.buffer)[1024] === 0 &&
            growable.grow(1) === 17 &&
            fixedGrow.error !== null,
          `${growable.buffer.byteLength} ${JSON.stringify(fixedGrow)}`
        )
      }

      for (const [shape, limits, wanted, what] of [
        [{ memories: 2 }, { min: 1 }, /exactly one memory/, "a module that declares two memories"],
        [{ memories: 0 }, { min: 1 }, /exactly one memory/, "a module that declares none"],
        [{ importMemory: true }, { min: 1 }, /imports its memory/, "a module that imports its memory"],
        [
          { memoryName: "heap" },
          { min: 1 },
          /export memory 0 as `memory`/,
          "a module whose memory is exported as another name",
        ],
        [{}, { min: 2, max: 1 }, /maximum is below its minimum/, "a maximum below the minimum"],
      ]) {
        const r = attempt(() => rewrite.addMemory(fixture(shape), limits))
        check(
          `wasm-memories: the rewrite refuses ${what}`,
          r.error !== null && wanted.test(r.error),
          JSON.stringify(r)
        )
      }
      const noEnd = attempt(() => rewrite.dataEnd(fixture({ exportDataEnd: false })))
      check(
        "wasm-memories: a module that does not export __data_end is refused, not sized as empty",
        noEnd.error !== null && /does not export the global __data_end/.test(noEnd.error),
        JSON.stringify(noEnd)
      )

      // The command line build.sh runs.
      const dir = path.join(buildDir, "wasm-memories")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      fs.writeFileSync(path.join(dir, "fixture.wasm"), base)
      const cli = (args) =>
        spawnSync(process.execPath, ["runtime/wasm-memories.mjs", ...args], {
          cwd: root,
          encoding: "utf8",
          timeout: 60000,
        })
      const cliFixed = cli([
        path.join(dir, "fixture.wasm"),
        path.join(dir, "fixture.2.wasm"),
        "--exchange",
        "65536",
        "--fixed",
      ])
      check(
        "wasm-memories: the command line sizes memory 1 from __data_end and --exchange, and --fixed sets its maximum",
        cliFixed.status === 0 &&
          JSON.stringify(memoryLimits(fs.readFileSync(path.join(dir, "fixture.2.wasm")))) ===
            JSON.stringify([2, 0, 2, 1, 2, 2]),
        shown(cliFixed)
      )
      const cliBad = cli([
        path.join(dir, "fixture.wasm"),
        path.join(dir, "fixture.3.wasm"),
        "--exchange",
        "-1",
      ])
      check(
        "wasm-memories: the command line refuses a negative --exchange and writes nothing",
        cliBad.status === 1 &&
          /--exchange takes a byte count/.test(cliBad.stderr) &&
          !fs.existsSync(path.join(dir, "fixture.3.wasm")),
        shown(cliBad)
      )

      const why = wasmHostTools()
      const arraysLl = why === null ? wasmHostCompile(dir, "arrays") : null
      if (why !== null) {
        skip(`wasm-memories: ${why}`)
      } else if (arraysLl === null) {
        check("wasm-memories: examples/arrays.ts compiles for wasm32", false)
      } else {
        const link = (out, flags, memories) =>
          spawnSync(
            "bash",
            [
              "scripts/build.sh",
              arraysLl,
              "runtime/runtime-wasm.c",
              "-o",
              path.join(dir, out),
              "--profile",
              "wasm-host",
              ...flags,
            ],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 300000,
              env:
                memories === undefined
                  ? { ...process.env, NISH_WASM_MEMORIES: "" }
                  : { ...process.env, NISH_WASM_MEMORIES: memories },
            }
          )
        const twos = []
        for (const [flags, what, out] of [
          [[], "a plain link", "arrays.two.wasm"],
          [["--opt", "speed"], "--opt speed", "arrays.two-speed.wasm"],
          [["--memory", "16"], "--memory 16", "arrays.two-16.wasm"],
        ]) {
          // Two memories are the wasm-host default: a link with the variable
          // unset is the NISH_WASM_MEMORIES=2 link, byte for byte.
          const unset = link("arrays.unset.wasm", flags, undefined)
          const two = link(out, flags, "2")
          twos.push(two)
          check(
            `wasm-memories: with NISH_WASM_MEMORIES unset, ${what} links byte for byte as NISH_WASM_MEMORIES=2`,
            unset.status === 0 &&
              two.status === 0 &&
              fs
                .readFileSync(path.join(dir, "arrays.unset.wasm"))
                .equals(fs.readFileSync(path.join(dir, out))),
            `${shown(unset)}\n${shown(two)}`
          )
        }

        const read = (out) => {
          const bytes = fs.readFileSync(path.join(dir, out))
          const module = new WebAssembly.Module(bytes)
          return {
            bytes,
            memories: WebAssembly.Module.exports(module)
              .filter((e) => e.kind === "memory")
              .map((e) => e.name),
            dataEnd: WebAssembly.Module.exports(module).some((e) => e.name === "__data_end"),
            imports: WebAssembly.Module.imports(module).length,
            exports: new WebAssembly.Instance(module, {}).exports,
          }
        }
        const [plain, speed, sixteen] = twos
        check(
          "wasm-memories: NISH_WASM_MEMORIES=2 links plain, --opt speed and --memory 16",
          plain.status === 0 && speed.status === 0 && sixteen.status === 0,
          `${shown(plain)}\n${shown(speed)}\n${shown(sixteen)}`
        )
        if (plain.status === 0 && speed.status === 0 && sixteen.status === 0) {
          const views = ["arrays.two.wasm", "arrays.two-speed.wasm", "arrays.two-16.wasm"].map(read)
          check(
            "wasm-memories: each two-memory module validates, imports nothing, exports one memory, `memory`, and no __data_end",
            views.every(
              (v) =>
                WebAssembly.validate(v.bytes) &&
                v.imports === 0 &&
                JSON.stringify(v.memories) === '["memory"]' &&
                !v.dataEnd
            ),
            JSON.stringify(views.map((v) => [v.memories, v.dataEnd, v.imports]))
          )
          for (const [v, what] of [
            [views[0], "a plain link"],
            [views[1], "--opt speed"],
          ]) {
            const e = v.exports
            const old = e.memory.buffer
            const pages = old.byteLength / 65536
            const zero = new Uint8Array(old).every((b) => b === 0)
            const grew = e.nish_page_grow(1)
            check(
              `wasm-memories: under ${what}, \`memory\` starts at 17 zeroed pages (the data and 1 MiB) apart from memory 0, and nish_page_grow grows it and detaches the old buffer`,
              pages === 17 &&
                zero &&
                Number(e.nish_memory_bytes()) !== old.byteLength &&
                grew === 17 &&
                old.byteLength === 0 &&
                e.memory.buffer.byteLength === 18 * 65536,
              `pages ${pages}, zeroed ${zero}, memory 0 ${e.nish_memory_bytes()}, grow ${grew}, old ${old.byteLength}, now ${e.memory.buffer.byteLength}`
            )
          }
          const fixedView = views[2].exports
          const old = fixedView.memory.buffer
          const grew = fixedView.nish_page_grow(1)
          check(
            "wasm-memories: under --memory 16, memory 0 is 16 MiB, memory 1 is fixed, nish_page_grow answers -1 and the buffer is not detached",
            Number(fixedView.nish_memory_bytes()) === 16 << 20 &&
              grew === -1 &&
              old.byteLength === 17 * 65536 &&
              fixedView.memory.buffer === old,
            `memory 0 ${fixedView.nish_memory_bytes()}, grow ${grew}, buffer ${old.byteLength}`
          )
          // Memory 0's first static is at 1024, and it is never zero for arrays.ts: a fill
          // that wrote memory 0 would show nowhere in `memory`.
          const e = views[0].exports
          e.nish_page_fill(1024, 0xab, 4)
          const bytes = new Uint8Array(e.memory.buffer)
          check(
            "wasm-memories: nish_page_fill writes `memory` and nothing past its count",
            bytes[1023] === 0 && bytes[1024] === 0xab && bytes[1027] === 0xab && bytes[1028] === 0,
            [...bytes.subarray(1022, 1030)].join(" ")
          )
          // A pattern goes from `memory` into the top page of memory 0, which arrays.ts never
          // reaches, and back out to another offset: a copy that read or wrote the wrong memory
          // brings back zeros. Past the end of `memory`, the copy traps and writes nothing short.
          const c = views[1].exports
          const scratch = Number(c.nish_memory_bytes()) - 4096
          new Uint8Array(c.memory.buffer).set([1, 2, 3, 4, 5, 6, 7, 8], 8192)
          c.nish_page_copy_in(scratch, 8192, 8)
          c.nish_page_copy_out(12288, scratch, 8)
          const back = [...new Uint8Array(c.memory.buffer).subarray(12288, 12296)].join(" ")
          const end = c.memory.buffer.byteLength
          let trapped = false
          try {
            c.nish_page_copy_out(end - 2, scratch, 4)
          } catch (err) {
            trapped = err instanceof WebAssembly.RuntimeError
          }
          const tail = [...new Uint8Array(c.memory.buffer).subarray(end - 2)].join(" ")
          check(
            "wasm-memories: nish_page_copy_in and nish_page_copy_out move bytes between `memory` and memory 0, and a copy past `memory`'s end traps writing nothing",
            back === "1 2 3 4 5 6 7 8" && trapped && tail === "0 0",
            `back ${back}, trapped ${trapped}, tail ${tail}`
          )
        }

        // arrays.ts calls nothing of the runtime's, so only the flag links it in.
        const unnamed = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            arraysLl,
            "-o",
            path.join(dir, "arrays.unnamed.wasm"),
            "--profile",
            "wasm-host",
          ],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
            env: { ...process.env, NISH_WASM_MEMORIES: "2" },
          }
        )
        check(
          "wasm-memories: NISH_WASM_MEMORIES=2 links the runtime for its helpers when the inputs do not name it",
          unnamed.status === 0 &&
            WebAssembly.Module.exports(
              new WebAssembly.Module(fs.readFileSync(path.join(dir, "arrays.unnamed.wasm")))
            ).some((e) => e.name === "nish_page_grow"),
          shown(unnamed)
        )
        // The plainest build a page makes: a default compile, and a link that names neither
        // a count nor the runtime. A module whose loader calls the arena's mark and release has
        // to export both (the compiler marks it `; nish.arena`); the others keep neither.
        const bareDir = path.join(dir, "bare")
        fs.mkdirSync(path.join(bareDir, "host"), { recursive: true })
        fs.writeFileSync(
          path.join(bareDir, "host", "ticker.ts"),
          "export const tick = (n: i32): i32 => n + 1\n"
        )
        fs.writeFileSync(
          path.join(bareDir, "drive.mjs"),
          [
            'import { readFileSync } from "node:fs"',
            "const [stem, name, ...args] = process.argv.slice(2)",
            "const { loadSync } = await import(`./${stem}.mjs`)",
            "const host = { tick: (n) => n + 1 }",
            "const page = loadSync(readFileSync(new URL(`./${stem}.wasm`, import.meta.url)), { host })",
            "const given = args.map((a) => (a.startsWith('[') ? new Uint8Array(JSON.parse(a)) : a.startsWith('i32[') ? new Int32Array(JSON.parse(a.slice(3))) : Number(a)))",
            "// Twice: the second call runs on the arena the first one released.",
            "const answers = [page[name](...given), page[name](...given)]",
            "console.log(JSON.stringify(answers.map((v) => (ArrayBuffer.isView(v) ? [...v] : v))))",
            "",
          ].join("\n")
        )
        // `crosses` says the same of the crossing runtime (the exchange area): only a string or an
        // array the loader carries, or a storage array the page views, links it.
        fs.writeFileSync(
          path.join(bareDir, "shout.ts"),
          'export const shout = (n: i32): string => (n > 0 ? "HEY" : "hey")\n'
        )
        fs.writeFileSync(
          path.join(bareDir, "total.ts"),
          'import { wrappingAdd } from "nish:unsafe"\n\nexport const total = (xs: i32[]): i32 => {\n  let sum = 0\n  for (const x of xs) {\n    sum = wrappingAdd(sum, x)\n  }\n  return sum\n}\n'
        )
        for (const [stem, source, call, want, { arena, crosses }, flags = []] of [
          [
            "text",
            'export const greet = (): string => "hello"\n',
            ["greet"],
            '["hello","hello"]',
            { arena: true, crosses: true },
          ],
          [
            "bytes",
            "export const first = (xs: u8[]): i32 => (xs.length > 0 ? toI32(xs[0]) : -1)\n",
            ["first", "[7,8]"],
            "[7,7]",
            { arena: true, crosses: true },
          ],
          [
            "table",
            "export const three = (): i32[] => [1, 2, 3]\n",
            ["three"],
            "[[1,2,3],[1,2,3]]",
            { arena: true, crosses: true },
          ],
          [
            "number",
            "export const same = (n: i32): i32 => n\n",
            ["same", "5"],
            "[5,5]",
            { arena: false, crosses: false },
          ],
          // The loader carries what a second named module exports too.
          [
            "nested",
            'import { shout } from "./shout.ts"\nexport const size = (n: i32): i32 => shout(n).length\n',
            ["shout", "1"],
            '["HEY","HEY"]',
            { arena: true, crosses: true },
            [path.join(bareDir, "shout.ts")],
          ],
          [
            "summed",
            'import { total } from "./total.ts"\nexport const three = (): i32 => total([1, 2])\n',
            ["total", "i32[1,2,3]"],
            "[6,6]",
            { arena: true, crosses: true },
            [path.join(bareDir, "total.ts")],
          ],
          // It carries neither a standard module's exports nor an export whose signature it
          // skips (an array with no typed array, one of strings included, a class, a callback, a
          // nullable type), so neither links a helper
          // (`library` has the arena because `base64Encode` allocates in it).
          [
            "library",
            'import { base64Encode } from "nish/base64"\nexport const size = (n: i32): i32 => {\n  const text = base64Encode([1, 2, 3])\n  return text === null ? 0 : text.length + (n % 2)\n}\n',
            ["size", "3"],
            "[5,5]",
            { arena: true, crosses: false },
            ["--allow-panics"],
          ],
          [
            "skipped",
            'export const same = (n: i32): i32 => n\nexport const len = (s: string[]): i32 => s.length\nexport const up = (s: string | null): string => (s === null ? "" : s)\nexport const flags = (xs: boolean[]): i32 => xs.length\nexport const both = (xs: i32[], s: string[]): i32 => xs.length\nexport class Point {\n  x: i32\n  constructor(x: i32) {\n    this.x = x\n  }\n}\nexport const wrap = (xs: i32[]): Point => new Point(xs.length)\nexport const apply = (xs: i32[], f: (n: i32) => i32): i32 => f(xs.length)\nexport const pick = (xs: i32[]): i32[] | null => (xs.length > 0 ? xs : null)\nexport const named = (xs: i32[], s: string | null): i32 => (s === null ? xs.length : s.length)\n',
            ["same", "5"],
            "[5,5]",
            { arena: false, crosses: false },
          ],
          // The loader carries no string or array in the last four; `store`, a mirrored storage
          // array, links the crossing runtime for its copy. A guarded loader (module storage or a host import)
          // brackets every call once an export takes a ranged integer (its range check) or the
          // module has root storage (its keep, whose call links the runtime by itself).
          [
            "ranged",
            "const store: i32[] = new Array<i32>(4)\nexport const digit = (n: integer<0, 9>): i32 => {\n  store[n % 4] = n\n  return n + 1\n}\n",
            ["digit", "3"],
            "[4,4]",
            { arena: true, crosses: true },
            ["--allow-panics"],
          ],
          [
            "rooted",
            "class Link {\n  next: Link | null = null\n}\nconst head = new Array<Link | null>(1)\nexport const push = (n: i32): i32 => {\n  const link = new Link()\n  link.next = head[0]\n  head[0] = link\n  let count = n\n  let at: Link | null = head[0]\n  while (at !== null) {\n    count = count + 1\n    at = at.next\n  }\n  return count\n}\n",
            ["push", "3"],
            "[4,5]",
            { arena: true, crosses: false },
            ["--allow-panics"],
          ],
          [
            "imported",
            'import { tick } from "./host/ticker.ts"\nexport const go = (n: integer<0, 9>): i32 => tick(n)\n',
            ["go", "3"],
            "[4,4]",
            { arena: true, crosses: false },
            ["--allow-panics", "--host", path.join(bareDir, "host", "ticker.ts")],
          ],
          // The loader counts the range of an export it does not carry (`len`).
          [
            "unlisted",
            "const store: i32[] = new Array<i32>(4)\nexport const len = (s: string[], n: integer<0, 9>): i32 => s.length + n\nexport const put = (n: i32): i32 => {\n  store[0] = n\n  return store[0]\n}\n",
            ["put", "3"],
            "[3,3]",
            { arena: true, crosses: true },
            ["--allow-panics"],
          ],
        ]) {
          const file = (ext) => path.join(bareDir, `${stem}.${ext}`)
          const env = { ...process.env, NISH_WASM_MEMORIES: "" }
          fs.writeFileSync(file("ts"), source)
          // One .ll per module: a program that imports one is several.
          const out = file("out")
          fs.rmSync(out, { recursive: true, force: true })
          const compiled = spawnNish(
            [file("ts"), "--target", "wasm32", ...flags, "--emit-dts", file("d.ts"), "-o", `${out}/`],
            { cwd: root, encoding: "utf8", env }
          )
          const linked =
            compiled.status === 0
              ? wasmHostLink(
                  fs
                    .readdirSync(out)
                    .filter((f) => f.endsWith(".ll"))
                    .map((f) => path.join(out, f)),
                  ["-o", file("wasm"), "--profile", "wasm-host"],
                  env
                )
              : compiled
          const ran =
            linked.status === 0
              ? spawnSync(process.execPath, [path.join(bareDir, "drive.mjs"), stem, ...call], {
                  encoding: "utf8",
                  timeout: 60000,
                })
              : linked
          const names =
            linked.status === 0
              ? WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(file("wasm")))).map(
                  (e) => e.name
                )
              : []
          check(
            `wasm-memories: a default link that names no runtime answers ${call[0]} through the loader, ${arena ? "with" : "without"} the arena's mark and release and ${crosses ? "with" : "without"} the crossing runtime`,
            ran.status === 0 &&
              ran.stdout.trim() === want &&
              ["nish_arena_mark", "nish_arena_release"].every((name) => names.includes(name) === arena) &&
              names.includes("nish_exchange") === crosses,
            `${shown(ran)}\nexports: ${names.join(", ")}`
          )
        }
        const bad = link("arrays.bad.wasm", [], "3")
        check(
          "wasm-memories: NISH_WASM_MEMORIES=3 is refused with exit 2",
          bad.status === 2 &&
            /NISH_WASM_MEMORIES must be 1 or 2/.test(bad.stderr) &&
            !fs.existsSync(path.join(dir, "arrays.bad.wasm")),
          shown(bad)
        )
        const threads = link("arrays.threads.wasm", ["--threads"], "2")
        check(
          "wasm-memories: NISH_WASM_MEMORIES=2 refuses --threads with exit 2",
          threads.status === 2 &&
            /cannot link --threads/.test(threads.stderr) &&
            !fs.existsSync(path.join(dir, "arrays.threads.wasm")),
          shown(threads)
        )
        const otherProfile = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            arraysLl,
            "runtime/runtime-wasm.c",
            "-o",
            path.join(dir, "arrays.other.wasm"),
            "--profile",
            "wasm",
          ],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
            env: { ...process.env, NISH_WASM_MEMORIES: "2" },
          }
        )
        check(
          "wasm-memories: NISH_WASM_MEMORIES=2 under another profile is refused with exit 2",
          otherProfile.status === 2 &&
            /links only --profile wasm-host/.test(otherProfile.stderr) &&
            !fs.existsSync(path.join(dir, "arrays.other.wasm")),
          shown(otherProfile)
        )

        // WP59 S3: --exchange sizes the exchange area of memory 1 in MiB, beside --memory.
        // arrays.ts's data ends under one page, so 4 MiB of exchange is 65 pages to the
        // default's 17, fixed under --memory as memory 1 always is there.
        const wide = link("arrays.two-x4.wasm", ["--exchange", "4"], "2")
        const wideFixed = link("arrays.two-x4-16.wasm", ["--exchange", "4", "--memory", "16"], "2")
        if (wide.status !== 0 || wideFixed.status !== 0) {
          check(
            "wasm-memories: --exchange 4 links, alone and with --memory 16",
            false,
            `${shown(wide)}\n${shown(wideFixed)}`
          )
        } else {
          const w = read("arrays.two-x4.wasm").exports
          const f = read("arrays.two-x4-16.wasm").exports
          const before = f.memory.buffer
          check(
            "wasm-memories: --exchange 4 starts `memory` at 65 pages (the data and 4 MiB), growable, and fixed at 65 under --memory 16",
            w.memory.buffer.byteLength === 65 * 65536 &&
              w.nish_page_grow(1) === 65 &&
              before.byteLength === 65 * 65536 &&
              f.nish_page_grow(1) === -1,
            `${w.memory.buffer.byteLength} ${before.byteLength}`
          )
        }
        // The top of the range links: 4095 MiB of exchange and arrays.ts's data fit
        // wasm32's 4 GiB (65536 pages), so runtime/wasm-memories.mjs declares memory 1
        // and the module validates; allocating it is the engine's call, so it is not run.
        const biggest = link("arrays.two-xtop.wasm", ["--exchange", "4095"], "2")
        const topValid =
          biggest.status === 0 &&
          WebAssembly.validate(fs.readFileSync(path.join(dir, "arrays.two-xtop.wasm")))
        check(
          "wasm-memories: --exchange 4095, the top of the range, links a valid module",
          topValid,
          shown(biggest)
        )
        for (const [flags, memories, pattern, what] of [
          [["--exchange", "0"], "2", /--exchange takes a whole number of MiB from 1 to 4095/, "--exchange 0"],
          [
            ["--exchange", "4096"],
            "2",
            /--exchange takes a whole number of MiB from 1 to 4095/,
            "--exchange 4096",
          ],
          [
            ["--exchange", "1.5"],
            "2",
            /--exchange takes a whole number of MiB from 1 to 4095/,
            "--exchange 1.5",
          ],
          [["--exchange", "4"], "1", /which only a two-memory link has/, "--exchange under one memory"],
          [["--exchange"], "2", /--exchange needs a size in MiB/, "--exchange with no size"],
        ]) {
          const out = "arrays.exchange-bad.wasm"
          const refused = link(out, flags, memories)
          check(
            `wasm-memories: ${what} is refused with exit 2`,
            refused.status === 2 && pattern.test(refused.stderr) && !fs.existsSync(path.join(dir, out)),
            shown(refused)
          )
        }
        const exchangeOther = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            arraysLl,
            "runtime/runtime-wasm.c",
            "-o",
            path.join(dir, "arrays.exchange-other.wasm"),
            "--profile",
            "wasm",
            "--exchange",
            "4",
          ],
          { cwd: root, encoding: "utf8", timeout: 300000, env: { ...process.env, NISH_WASM_MEMORIES: "" } }
        )
        check(
          "wasm-memories: --exchange under another profile is refused with exit 2",
          exchangeOther.status === 2 && /--exchange takes the wasm-host profile/.test(exchangeOther.stderr),
          shown(exchangeOther)
        )

        // No CI job installs binaryen, so a stand-in wasm-opt first on PATH pins
        // the call build.sh makes when one is there: what it passes and which
        // module it is handed. Real binaryen on the rewritten module is untested.
        const stubBin = path.join(dir, "stub-bin")
        const stubLog = path.join(dir, "wasm-opt.log")
        const stubIn = path.join(dir, "wasm-opt.in.wasm")
        fs.rmSync(stubLog, { force: true })
        fs.rmSync(stubIn, { force: true })
        fs.mkdirSync(stubBin, { recursive: true })
        fs.writeFileSync(
          path.join(stubBin, "wasm-opt"),
          [
            "#!/usr/bin/env bash",
            'printf \'%s\\n\' "$*" >> "$WASM_OPT_STUB_LOG"',
            "in= out=",
            'while [ $# -gt 0 ]; do case "$1" in -o) out=$2; shift 2 ;; -*) shift ;; *) in=$1; shift ;; esac; done',
            'cp "$in" "$WASM_OPT_STUB_IN"',
            '[ "$in" = "$out" ] || cp "$in" "$out"',
            "",
          ].join("\n"),
          { mode: 0o755 }
        )
        const { NISH_WASM_OPT: _unpinned, ...unpinnedEnv } = process.env
        const stubbedLink = spawnSync(
          "bash",
          [
            "scripts/build.sh",
            arraysLl,
            "runtime/runtime-wasm.c",
            "-o",
            path.join(dir, "arrays.two-opt.wasm"),
            "--profile",
            "wasm-host",
          ],
          {
            cwd: root,
            encoding: "utf8",
            timeout: 300000,
            env: {
              ...unpinnedEnv,
              PATH: `${stubBin}${path.delimiter}${process.env.PATH}`,
              WASM_OPT_STUB_LOG: stubLog,
              WASM_OPT_STUB_IN: stubIn,
              NISH_WASM_MEMORIES: "2",
            },
          }
        )
        const stubCalls = fs.existsSync(stubLog)
          ? fs.readFileSync(stubLog, "utf8").split("\n").filter(Boolean)
          : []
        let handed = null
        if (fs.existsSync(stubIn)) {
          const module = new WebAssembly.Module(fs.readFileSync(stubIn))
          // The rewrite refuses a module that already declares two memories.
          const again = attempt(() => rewrite.addMemory(fs.readFileSync(stubIn), { min: 1 }))
          handed = {
            twoMemories: again.error !== null && /exactly one memory/.test(again.error),
            dataEnd: WebAssembly.Module.exports(module).some((e) => e.name === "__data_end"),
          }
        }
        check(
          "wasm-memories: NISH_WASM_MEMORIES=2 runs wasm-opt -Oz --enable-multimemory --strip-target-features on the rewritten module",
          stubbedLink.status === 0 &&
            stubCalls.length === 1 &&
            /^-Oz .*--enable-multimemory .*--strip-target-features /.test(stubCalls[0]) &&
            /, wasm-opt -Oz\)/.test(stubbedLink.stdout) &&
            handed !== null &&
            handed.twoMemories &&
            !handed.dataEnd,
          `${shown(stubbedLink)}\ncalls: ${JSON.stringify(stubCalls)}\nhanded: ${JSON.stringify(handed)}`
        )
      }
    }

    if (!only || "vite".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(why)
      } else {
        // The plugin's hooks driven as Vite would, with no Vite: through the package's own
        // `nish/vite` export, the compiler under test, and an app directory of one entry.
        const { default: nish } = await import("nish/vite")
        const app = path.join(buildDir, "vite-app")
        fs.rmSync(app, { recursive: true, force: true })
        fs.mkdirSync(path.join(app, "src"), { recursive: true })
        // The plugin builds as a user's `nish` does, strict. The copied examples build
        // strict too, but clash.ts's `n + 1` may overflow, and the plugin has no flags
        // option, so its compiler here is one that adds the flag.
        const relaxed = path.join(app, "nish-relaxed")
        const relax = listsAllowPanics(NISH) ? ` ${ALLOW_PANICS}` : ""
        fs.writeFileSync(
          relaxed,
          [
            "#!/usr/bin/env bash",
            `if [ "$1" = --version ]; then exec ${JSON.stringify(NISH)} "$@"; fi`,
            `exec ${JSON.stringify(NISH)}${relax} "$@"`,
            "",
          ].join("\n"),
          { mode: 0o755 }
        )
        fs.copyFileSync(path.join(root, "examples", "arrays.ts"), path.join(app, "src", "arrays.ts"))
        fs.writeFileSync(
          path.join(app, "src", "clash.ts"),
          "export const bytes = (n: number): number => n + 1\nexport const loadSync = (n: number): number => n * 2\n"
        )
        const main = path.join(app, "src", "main.ts")
        const plugin = nish({ compiler: relaxed, entries: ["src/arrays.ts", "src/clash.ts"] })
        check(
          "vite: nish/vite's default export is the plugin, enforced before Vite's own",
          typeof nish === "function" && plugin.name === "nish" && plugin.enforce === "pre"
        )
        plugin.configResolved({ root: app, command: "serve", cacheDir: path.join(app, ".cache") })
        const served = await plugin.resolveId("./arrays.ts", main)
        check("vite: under `vite serve` the entry is left to Vite", served === null, `resolved to ${served}`)
        plugin.configResolved({ root: app, command: "build", cacheDir: path.join(app, ".cache") })
        const relative = await plugin.resolveId("./arrays.ts", main)
        const fromRoot = await plugin.resolveId("/src/arrays.ts", path.join(app, "index.html"))
        const other = await plugin.resolveId("./other.ts", main)
        check(
          "vite: in a build an entry resolves to the generated module, from the importer or the root, and nothing else does",
          typeof relative === "string" &&
            relative.startsWith("\0") &&
            fromRoot === relative &&
            other === null,
          `relative ${JSON.stringify(relative)}, from root ${JSON.stringify(fromRoot)}, other ${JSON.stringify(other)}`
        )
        let code = null
        let failure = ""
        try {
          code = typeof relative === "string" ? await plugin.load(relative) : null
        } catch (e) {
          failure = String(e.stderr ?? e)
        }
        check("vite: load compiles and links the entry", typeof code === "string", failure)
        if (typeof code === "string") {
          const found = unbundlable(code.replace(/^import \{ \w+ as \w+ \} from "[^"]+";$/gm, ""))
          check(
            "vite: the generated module imports the loader and the bytes and awaits nothing",
            /^import \{ loadSync as __nishLoadSync \} from /m.test(code) &&
              /^import \{ bytes as __nishBytes \} from /m.test(code) &&
              code.includes("__nishLoadSync(__nishBytes, {})") &&
              found.length === 0,
            `${found.join(", ")}\n${code}`
          )
          const kept = path.join(app, ".cache", "nish", "src_arrays.ts", "arrays")
          check(
            "vite: a one-file entry's generated module is these five lines, byte for byte",
            code ===
              [
                `import { loadSync as __nishLoadSync } from ${JSON.stringify(`${kept}.mjs`)};`,
                `import { bytes as __nishBytes } from ${JSON.stringify(`${kept}.bytes.mjs`)};`,
                "const __nishExports = __nishLoadSync(__nishBytes, {});",
                "export default __nishExports;",
                "export const { memory, nish_reset_arena, nish_free_arena, sumF64, sumI32, scale, squares, fill, widen, sumI64 } = __nishExports;",
                "",
              ].join("\n"),
            code
          )
          const generated = path.join(app, "generated.mjs")
          fs.writeFileSync(generated, code)
          const page = await import(pathToFileURL(generated).href)
          check(
            "vite: the generated module's named and default exports call the wasm build",
            page.sumF64(new Float64Array([1, 2, 3.5])) === 6.5 &&
              [...page.squares(4)].join(",") === "0,1,4,9" &&
              page.default.memory instanceof WebAssembly.Memory,
            Object.keys(page).join(", ")
          )
        }
        // An export named like one of the generated module's own bindings is still
        // exported, and the module still parses.
        let clash = null
        let clashFailure = ""
        try {
          const id = await plugin.resolveId("./clash.ts", main)
          clash = typeof id === "string" ? await plugin.load(id) : null
        } catch (e) {
          clashFailure = String(e.stderr ?? e)
        }
        if (typeof clash === "string") {
          const generated = path.join(app, "generated-clash.mjs")
          fs.writeFileSync(generated, clash)
          try {
            const page = await import(pathToFileURL(generated).href)
            check(
              "vite: an entry exporting `bytes` and `loadSync` gets both, named and on the default export",
              page.bytes(2) === 3 && page.loadSync(5) === 10 && page.default.bytes(4) === 5,
              Object.keys(page).join(", ")
            )
          } catch (e) {
            check(
              "vite: an entry exporting `bytes` and `loadSync` gets both, named and on the default export",
              false,
              `${e}\n${clash}`
            )
          }
        } else {
          check(
            "vite: an entry exporting `bytes` and `loadSync` gets both, named and on the default export",
            false,
            clashFailure
          )
        }
        check(
          "vite: load leaves every other id to Vite",
          (await plugin.load(path.join(app, "src", "main.ts"))) === null
        )

        // An entry imported as TypeScript writes it: without the `.ts`, or by its directory
        // for an `index.ts`, from a module outside the entry's own directory.
        fs.mkdirSync(path.join(app, "ent", "sum"), { recursive: true })
        fs.copyFileSync(path.join(root, "examples", "add.ts"), path.join(app, "ent", "add.ts"))
        fs.copyFileSync(path.join(root, "examples", "add.ts"), path.join(app, "ent", "sum", "index.ts"))
        // Vite tries `.js` before `.ts`: `../ent/both` is the sibling `both.js`, not the entry.
        fs.copyFileSync(path.join(root, "examples", "add.ts"), path.join(app, "ent", "both.ts"))
        fs.writeFileSync(path.join(app, "ent", "both.js"), "export const add = (a, b) => a + b\n")
        const spelled = nish({
          compiler: relaxed,
          entries: ["ent/add.ts", "ent/sum/index.ts", "ent/both.ts"],
        })
        spelled.configResolved({ root: app, command: "build", cacheDir: path.join(app, ".cache") })
        const forms = {}
        const spellings = [
          "../ent/add",
          "../ent/add.ts",
          "/ent/add",
          "../ent/sum",
          "../ent/sum/index.ts",
          "../ent/ad",
          "../ent/add?raw",
          "../ent/both",
          "../ent/both.ts",
        ]
        for (const source of spellings) {
          forms[source] = await spelled.resolveId(source, main)
        }
        const addId = `\0nish-entry:${path.join(app, "ent", "add.ts")}`
        const sumId = `\0nish-entry:${path.join(app, "ent", "sum", "index.ts")}`
        const bothId = `\0nish-entry:${path.join(app, "ent", "both.ts")}`
        check(
          "vite: an entry resolves with or without its `.ts`, and a directory to its `index.ts`, as Vite orders them",
          forms["../ent/add"] === addId &&
            forms["../ent/add.ts"] === addId &&
            forms["/ent/add"] === addId &&
            forms["../ent/sum"] === sumId &&
            forms["../ent/sum/index.ts"] === sumId &&
            forms["../ent/ad"] === null &&
            forms["../ent/add?raw"] === null &&
            forms["../ent/both"] === null &&
            forms["../ent/both.ts"] === bothId,
          JSON.stringify(forms)
        )
        let added = null
        try {
          const generated = path.join(app, "generated-add.mjs")
          fs.writeFileSync(generated, await spelled.load(forms["../ent/add"]))
          added = JSON.stringify((await import(pathToFileURL(generated).href)).add(2, 3))
        } catch (e) {
          added = String(e.stderr ?? e)
        }
        check(
          'vite: `import { add } from "../ent/add"` gets the wasm build of ent/add.ts',
          added === '{"ok":true,"value":5}',
          added
        )

        // A compiler older than `loadSync` writes a loader without it. The plugin says so,
        // naming the compiler and its version, rather than leaving Rollup to report a
        // missing export of a file in its cache. The stand-in compiler is this one with
        // the loader's `loadSync` made private and an old version.
        const oldCompiler = path.join(app, "old-nish")
        fs.writeFileSync(
          oldCompiler,
          [
            "#!/usr/bin/env bash",
            'if [ "$1" = --version ]; then echo "nish 0.34.1"; exit 0; fi',
            `${JSON.stringify(relaxed)} "$@" || exit`,
            'dts=; prev=; for a in "$@"; do [ "$prev" = --emit-dts ] && dts=$a; prev=$a; done',
            `${JSON.stringify(process.execPath)} -e 'const fs = require("fs"); const f = process.argv[1]; fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace(/^export function loadSync\\(/m, "function loadSync("))' "\${dts%.d.ts}.mjs"`,
            "",
          ].join("\n"),
          { mode: 0o755 }
        )
        const old = nish({ compiler: oldCompiler, entries: ["ent/add.ts"] })
        old.configResolved({ root: app, command: "build", cacheDir: path.join(app, ".cache-old") })
        let oldError = ""
        try {
          await old.load(await old.resolveId("../ent/add", main))
        } catch (e) {
          oldError = String(e.message ?? e)
        }
        check(
          "vite: a compiler whose loader has no `loadSync` fails the build naming the compiler, its version and the cause",
          oldError.includes(oldCompiler) &&
            oldError.includes("nish 0.34.1") &&
            oldError.includes("predates `loadSync`"),
          oldError || "load did not fail"
        )

        // WP50 stage 2: an entry importing a host module is instantiated with it. The
        // generated module imports the host file whole and passes it as `host`, so the
        // page passes nothing, and Node's type stripping runs the host file as it is.
        const hostFile = path.join(app, "src", "page.ts")
        fs.writeFileSync(
          hostFile,
          'import type { f64 } from "nish"\nexport const twice = (x: f64): f64 => x * 2\n'
        )
        fs.writeFileSync(
          path.join(app, "src", "quad.ts"),
          'import { twice } from "./page"\nexport const quad = (x: f64): f64 => {\n  return twice(twice(x)) + 1\n};\n'
        )
        const hosted = nish({ compiler: NISH, entries: ["src/quad.ts"], host: ["src/page.ts"] })
        hosted.configResolved({ root: app, command: "build", cacheDir: path.join(app, ".cache") })
        let hostCode = null
        let hostFailure = ""
        try {
          const id = await hosted.resolveId("./quad.ts", main)
          hostCode = typeof id === "string" ? await hosted.load(id) : null
        } catch (e) {
          hostFailure = String(e.stderr ?? e)
        }
        const hostName =
          "vite: an entry importing a host module gets it as `host`, and its exports call the page's function"
        if (typeof hostCode === "string") {
          const generated = path.join(app, "generated-host.mjs")
          fs.writeFileSync(generated, hostCode)
          let quad = null
          try {
            quad = (await import(pathToFileURL(generated).href)).quad(5)
          } catch (e) {
            hostFailure = String(e)
          }
          check(
            hostName,
            hostCode.includes(`import * as __nishHost0 from ${JSON.stringify(hostFile)};`) &&
              hostCode.includes("__nishLoadSync(__nishBytes, { host: __nishHost0 })") &&
              quad === 21,
            `${hostFailure}\n${hostCode}`
          )
        } else {
          check(hostName, false, hostFailure)
        }

        // WP97 S9: an entry that imports other modules. `make` is one plugin over `multi/`,
        // `text` loads an entry as `main.ts` imports it, and `page` runs what that gave.
        const multi = path.join(app, "multi")
        fs.mkdirSync(multi, { recursive: true })
        const inMulti = (name, text) => fs.writeFileSync(path.join(multi, name), text)
        const multiMain = path.join(multi, "main.ts")
        // Every file a build linked, a line for each build: the plugin's build script, noted.
        const links = path.join(app, "links.txt")
        const noting = path.join(app, "noting-build.sh")
        fs.writeFileSync(
          noting,
          [
            "#!/usr/bin/env bash",
            `echo "$*" >> ${JSON.stringify(links)}`,
            `exec bash ${JSON.stringify(path.join(root, "scripts", "build.sh"))} "$@"`,
            "",
          ].join("\n")
        )
        const make = (command, names, more = {}) => {
          const made = nish({
            compiler: NISH,
            buildScript: noting,
            entries: names.map((name) => `multi/${name}.ts`),
            ...more,
          })
          made.configResolved({ root: app, command, cacheDir: path.join(app, `.cache-multi-${command}`) })
          return made
        }
        // A hook that never answers fails its check by name instead of holding the shard.
        const within = async (what, hook) => {
          let timer
          const late = new Promise((_, no) => {
            timer = setTimeout(() => no(new Error(`${what} gave no answer in 120 s`)), 120000)
          })
          try {
            return await Promise.race([hook, late])
          } finally {
            clearTimeout(timer)
          }
        }
        const resolved = (made, name) =>
          within(`resolveId of ${name}`, made.resolveId(`./${name}`, multiMain)).catch(String)
        let pages = 0
        const page = async (made, name, onto = []) => {
          try {
            const id = await within(`resolveId of ${name}`, made.resolveId(`./${name}`, multiMain))
            if (id === null) {
              return { typescript: true }
            }
            const text = await within(
              `load of ${name}`,
              made.load.call({ addWatchFile: (file) => onto.push(file) }, id)
            )
            pages += 1
            const generated = path.join(app, `generated-multi-${pages}.mjs`)
            // Node keeps a module by its URL, and a build writes its loader to one path. What a
            // dev server loads has a URL for each build already, and is run as it is.
            const once = made === dev ? text : text.replaceAll('.mjs";', `.mjs?${pages}";`)
            fs.writeFileSync(generated, once)
            return { text, ...(await import(pathToFileURL(generated).href)) }
          } catch (e) {
            return { failure: String(e.stderr || e) }
          }
        }
        // What `handleHotUpdate` says to reload when `file` of `multi/` is edited, over a module
        // graph that holds the generated module of every entry and the entry's own TypeScript,
        // each with a module that imports it.
        const edited = (made, file) => {
          const invalidated = []
          const moduleGraph = {
            getModuleById: (id) => ({ id, importers: new Set([{ id: "imports-wasm" }]) }),
            getModulesByFile: (id) => new Set([{ id, importers: new Set([{ id: "imports-typescript" }]) }]),
            invalidateModule: (module) => invalidated.push(module.id),
          }
          const found = made.handleHotUpdate({
            file: path.resolve(multi, file),
            modules: [],
            server: { moduleGraph },
          })
          return { found: (found ?? []).map((module) => module.id), invalidated }
        }
        const gave = (got) => got.failure ?? JSON.stringify(got)

        inMulti("two.ts", "export const twice = (x: i32): i32 => x ^ 5\n")
        inMulti("plain.ts", 'import { twice } from "./two"\nexport const run = (x: i32): i32 => twice(x)\n')
        inMulti(
          "counter.ts",
          `import { Rt, signal, Signal } from "nish/signals"
import { twice } from "./two"
class App {
  count: Signal<i32>
  constructor(rt: Rt) {
    this.count = signal(rt, 0)
  }
}
const APP = new Array<App | null>(1)
export const start = (): void => {
  APP[0] = new App(new Rt())
}
export const run = (x: i32): i32 => {
  const app = APP[0]
  if (app === null) {
    return -1
  }
  app.count.set(twice(x))
  return app.count.get()
}
`
        )
        inMulti("above.ts", 'import { run } from "./counter"\nexport const count = (x: i32): i32 => run(x)\n')
        // Only the second file's IR calls the runtime, and the loader does not use the arena.
        inMulti(
          "words.ts",
          'export const same = (n: i32): boolean => (n > 3 ? "red" : "blue") === (n > 1 ? "red" : "green")\n'
        )
        inMulti(
          "quiet.ts",
          'import { same } from "./words"\nexport const run = (x: i32): boolean => same(x)\n'
        )

        const dev = make("serve", ["counter", "plain", "above"])
        const first = await page(dev, "counter")
        first.start?.()
        check(
          "vite: a dev server runs an entry over nish/signals and a second local file, as wasm",
          first.run?.(1) === 4 && first.default?.memory instanceof WebAssembly.Memory,
          gave(first)
        )
        check(
          "vite: under `vite serve` an entry of only the app's files stays TypeScript, and one that reaches nish/ through another file does not",
          (await resolved(dev, "plain")) === null &&
            (await resolved(dev, "above")) === `\0nish-entry:${path.join(multi, "above.ts")}`
        )

        // An npm package's files are found by the compiler alone, so an entry that imports one
        // is compiled to learn whether it reaches nish/.
        const packed = (name, text) => {
          const dir = path.join(app, "node_modules", name)
          fs.mkdirSync(dir, { recursive: true })
          fs.writeFileSync(path.join(dir, "index.ts"), text)
          const manifest = { name, version: "1.0.0", exports: { ".": { nish: "./index.ts" } } }
          fs.writeFileSync(path.join(dir, "package.json"), JSON.stringify(manifest))
        }
        packed("kit-plain", "export const flip = (x: i32): i32 => x ^ 6\n")
        packed(
          "kit-signals",
          'import { Rt } from "nish/signals"\nconst hold = (_rt: Rt): i32 => 1\nexport const flip = (x: i32): i32 => x ^ hold(new Rt())\n'
        )
        inMulti(
          "kitplain.ts",
          'import { flip } from "kit-plain"\nexport const run = (x: i32): i32 => flip(x)\n'
        )
        inMulti(
          "kitsignals.ts",
          'import { flip } from "kit-signals"\nexport const run = (x: i32): i32 => flip(x)\n'
        )
        const kits = make("serve", ["kitplain", "kitsignals"])
        const kitPlain = await page(kits, "kitplain")
        const kitSignals = await page(kits, "kitsignals")
        check(
          "vite: under `vite serve` an entry runs as wasm when an npm package it imports reads nish/, and as TypeScript when none does",
          kitPlain.typescript === true && kitSignals.run?.(4) === 5,
          `${gave(kitPlain)}\n${gave(kitSignals)}`
        )
        const kitFile = path.join(app, "node_modules", "kit-signals", "index.ts")
        const kitWatched = []
        const kitBuilt = await page(make("build", ["kitsignals"]), "kitsignals", kitWatched)
        check(
          "vite: a build runs an entry over an npm package that reads nish/",
          kitBuilt.run?.(4) === 5,
          gave(kitBuilt)
        )
        check(
          "vite: an edit to an npm package's file an entry reads loads its module again, and a build watches the file",
          edited(kits, kitFile).found.length === 1 && kitWatched.join() === kitFile,
          kitWatched.join()
        )

        // The dev server is told of an edit of the second file, and what it then loads is the
        // new build under a new URL, which neither Vite nor the browser has kept.
        inMulti("two.ts", "export const twice = (x: i32): i32 => x ^ 9\n")
        const counterId = `\0nish-entry:${path.join(multi, "counter.ts")}`
        const told = edited(dev, "two.ts")
        const second = await page(dev, "counter")
        second.start?.()
        check(
          "vite: an edit to the second file loads the entry's module again, and an edit to a file no entry reads does not",
          told.found.includes(counterId) &&
            told.invalidated.includes(counterId) &&
            edited(dev, "other.ts").found.length === 0,
          JSON.stringify(told)
        )
        check(
          "vite: an edit to the second file has what imports the entry transformed again, as wasm or as TypeScript",
          told.invalidated.includes("imports-wasm") && told.invalidated.includes("imports-typescript"),
          JSON.stringify(told)
        )
        check(
          "vite: the module loaded after the edit runs the edited second file",
          second.run?.(1) === 8 && first.run?.(1) === 4,
          gave(second)
        )

        const built = make("build", ["plain", "counter", "quiet"])
        const watched = []
        const plain = await page(built, "plain", watched)
        check("vite: a build links an entry over a second local file", plain.run?.(1) === 8, gave(plain))
        const quiet = await page(built, "quiet")
        // build.sh links the runtime itself for a module with two memories, so the page's
        // answers alone do not say whether the plugin asked for it.
        const linked = fs.readFileSync(links, "utf8").trim().split("\n")
        const named = (stem) =>
          linked.some((line) => line.includes(`/fresh/${stem}.ll `) && line.includes("runtime-wasm.c"))
        check(
          "vite: the runtime is linked when only a file the entry imports calls it",
          quiet.run?.(4) === 1 && quiet.run?.(2) === 0 && named("quiet") && !named("plain"),
          `${gave(quiet)}\n${linked.join("\n")}`
        )
        const starts = []
        built.buildStart.call({ addWatchFile: (file) => starts.push(file) })
        const counterWatched = []
        const counterBuilt = await page(built, "counter", counterWatched)
        counterBuilt.start?.()
        check(
          "vite: a build runs an entry over nish/signals and a second local file",
          counterBuilt.run?.(1) === 8 && counterBuilt.default?.memory instanceof WebAssembly.Memory,
          gave(counterBuilt)
        )
        check(
          "vite: a build watches its entries and each of the app's files they read, and none of the library's",
          starts.includes(path.join(multi, "plain.ts")) &&
            watched.join() === path.join(multi, "two.ts") &&
            counterWatched.join() === path.join(multi, "two.ts"),
          JSON.stringify({ starts, watched, counterWatched })
        )

        // `vite build --watch` watches the loader and the bytes, which the generated module
        // imports, so a build that moves neither may not write them.
        const long = new Date(2000, 0, 1)
        const imported = [...(plain.text ?? "").matchAll(/ from "([^"]+)";$/gm)].map((m) => m[1])
        for (const file of imported) {
          fs.utimesSync(file, long, long)
        }
        const again = await page(built, "plain")
        check(
          "vite: a build that changes nothing leaves the files the generated module imports untouched",
          again.run?.(1) === 8 &&
            imported.length === 2 &&
            imported.every((file) => fs.statSync(file).mtimeMs === long.getTime()),
          `${gave(again)}\n${imported.join(", ")}`
        )

        // An error in the second file is reported there, and the file is watched, so that
        // mending it builds again.
        inMulti("two.ts", '\nexport const twice = (x: i32): i32 => "no"\n')
        const broken = []
        const wrong = await page(built, "plain", broken)
        check(
          "vite: a type error in the second file fails the build naming that file and line, and the file is still watched",
          (wrong.failure ?? "").includes(`${path.join(multi, "two.ts")}:2:`) &&
            broken.includes(path.join(multi, "two.ts")),
          gave(wrong)
        )

        // The import is removed: nothing of the file it named is linked.
        const linkedBefore = fs.readFileSync(links, "utf8")
        inMulti("plain.ts", "export const run = (x: i32): i32 => x ^ 3\n")
        const alone = await page(built, "plain")
        const linkedAfter = fs.readFileSync(links, "utf8").slice(linkedBefore.length)
        check(
          "vite: after an import is removed the build does not link the old file's IR",
          alone.run?.(1) === 2 &&
            /\/two\.ll /.test(linkedBefore) &&
            /\/plain\.ll /.test(linkedAfter) &&
            !/\/two\.ll /.test(linkedAfter),
          `${gave(alone)}\n${linkedAfter}`
        )

        // The compiler reads `./counter.js` as `counter.ts`.
        inMulti("two.ts", "export const twice = (x: i32): i32 => x ^ 9\n")
        inMulti(
          "dotjs.ts",
          'import { run } from "./counter.js"\nexport const count = (x: i32): i32 => run(x)\n'
        )
        const dotjs = await page(make("serve", ["dotjs"]), "dotjs")
        check(
          "vite: under `vite serve` an entry that reaches nish/ through a `./x.js` specifier runs as wasm",
          dotjs.count?.(1) === -1,
          gave(dotjs)
        )

        // Each comment used to double the time the scan for imports took: seconds for these.
        const members = Array.from({ length: 27 }, (_, i) => `  /** Member ${i}. */\n  M${i},\n`)
        inMulti("enums.ts", `export enum Kind {\n${members.join("")}}\n`)
        const scanning = Date.now()
        const enums = await resolved(make("serve", ["enums"]), "enums")
        const scanned = Date.now() - scanning
        check(
          "vite: an entry of many commented lines and no import is scanned in well under a second",
          enums === null && scanned < 1000,
          `${scanned} ms`
        )

        // `multi/a_b.ts` and `multi/a/b.ts` flatten to one cache name, and each load empties
        // its entry's directory, as a second load of one entry does to the first's.
        fs.mkdirSync(path.join(multi, "a"), { recursive: true })
        inMulti("a_b.ts", "export const run = (x: i32): i32 => x ^ 1\n")
        inMulti("a/b.ts", "export const run = (x: i32): i32 => x ^ 2\n")
        const crowd = make("build", ["a_b", "a/b"])
        const together = await Promise.all(["a_b", "a/b", "a_b", "a/b"].map((name) => page(crowd, name)))
        check(
          "vite: entries whose paths differ by `/` and `_`, and two loads of one entry, build at once",
          together.map((got) => got.run?.(0)).join() === "1,2,1,2",
          together.map(gave).join("\n")
        )
        // A file system that ignores case takes `multi_c_d.ts` and `multi_C_d.ts` for one.
        fs.mkdirSync(path.join(multi, "C"), { recursive: true })
        inMulti("c_d.ts", "export const run = (x: i32): i32 => x ^ 1\n")
        inMulti("C/d.ts", "export const run = (x: i32): i32 => x ^ 2\n")
        const cased = make("build", ["c_d", "C/d"])
        const loaders = []
        for (const name of ["c_d", "C/d"]) {
          loaders.push(path.dirname(/ from "([^"]+)";/.exec((await page(cased, name)).text ?? "")?.[1] ?? ""))
        }
        check(
          "vite: entries whose cache names differ only by case get a directory each",
          new Set(loaders.map((dir) => dir.toLowerCase())).size === 2,
          loaders.join("\n")
        )

        // An entry that imports nish/ needs no compile to be served as wasm, so resolving it
        // again finds no package file, and what its last build read still stands.
        inMulti(
          "both.ts",
          'import { Rt } from "nish/signals"\nimport { flip } from "kit-plain"\nconst hold = (_rt: Rt): i32 => 1\nexport const run = (x: i32): i32 => flip(x) ^ hold(new Rt())\n'
        )
        const both = make("serve", ["both"])
        const bothRan = await page(both, "both")
        await resolved(both, "both")
        const plainKit = path.join(app, "node_modules", "kit-plain", "index.ts")
        check(
          "vite: an npm package's file stays among an entry's after the entry is resolved again",
          bothRan.run?.(0) === 7 && edited(both, plainKit).found.length === 1,
          gave(bothRan)
        )

        // Only a compile tells whether this entry reads nish/, and now it fails.
        inMulti(
          "kitsignals.ts",
          'import { flip } from "kit-signals"\nexport const run = (x: i32): i32 => flip("no")\n'
        )
        const failing = `${path.join(multi, "kitsignals.ts")}:2:`
        const kitBroken = await page(kits, "kitsignals")
        check(
          "vite: an entry that ran as wasm and no longer compiles gives the page the compiler's error",
          (kitBroken.failure ?? "").includes(failing) && edited(kits, kitFile).found.length === 1,
          gave(kitBroken)
        )
        const warnings = []
        const unknown = Object.assign(make("serve", ["kitsignals"]), { warn: (text) => warnings.push(text) })
        const kitUnknown = await page(unknown, "kitsignals")
        check(
          "vite: an entry that has not compiled yet runs as TypeScript with the compiler's error as a warning",
          kitUnknown.typescript === true && warnings.length === 1 && warnings[0].includes(failing),
          `${gave(kitUnknown)}\n${warnings.join("\n")}`
        )

        // An error inside the package names a file no scan finds, in the first build and in
        // the first request of a dev server alike.
        packed("kit-broken", '\nexport const flip = (x: i32): i32 => "no"\n')
        inMulti(
          "kitbroken.ts",
          'import { flip } from "kit-broken"\nexport const run = (x: i32): i32 => flip(x)\n'
        )
        const brokenKit = path.join(app, "node_modules", "kit-broken", "index.ts")
        const brokenWatched = []
        const neverBuilt = await page(make("build", ["kitbroken"]), "kitbroken", brokenWatched)
        const neverServed = make("serve", ["kitbroken"])
        await page(neverServed, "kitbroken")
        check(
          "vite: a type error inside an npm package fails the first build naming its file, which is then watched",
          (neverBuilt.failure ?? "").includes(`${brokenKit}:2:`) &&
            brokenWatched.includes(brokenKit) &&
            edited(neverServed, brokenKit).found.length === 1,
          `${gave(neverBuilt)}\n${brokenWatched.join("\n")}`
        )

        // A host module is the page's own JavaScript: what it imports is not the entry's.
        inMulti("panel.ts", 'import { run } from "./counter"\nexport const shown = (x: i32): i32 => run(x)\n')
        inMulti(
          "overhost.ts",
          'import { shown } from "./panel"\nexport const run = (x: i32): i32 => shown(x)\n'
        )
        const overHost = make("serve", ["overhost"], { host: ["multi/panel.ts"] })
        const onHost = await page(overHost, "overhost")
        check(
          "vite: under `vite serve` an entry whose host module imports nish/ through another file stays TypeScript, and does not read that file",
          onHost.typescript === true &&
            edited(overHost, "panel.ts").found.length === 1 &&
            edited(overHost, "counter.ts").found.length === 0,
          gave(onHost)
        )

        const stored = await page(
          make("serve", ["counter"], { store: { "multi/counter.ts": { readOnly: [] } } }),
          "counter"
        )
        const before = stored.version?.()
        stored.start?.()
        check(
          "vite: under `vite serve` a store entry over nish/signals runs as wasm",
          stored.run?.(1) === 8 && stored.version() > before && !stored.text.includes("?nish-source"),
          gave(stored)
        )
      }
    }

    // ---- WP97 S6: the Nish store, and its React, Vue and Solid bindings --------------
    //
    // An entry the plugin's `store` option names gains `subscribe` and `version`
    // (docs/wp97-web-frameworks.md section 6). One trial runs the contract on the module
    // a build generates and on the one `vite serve` gets, which must answer alike, and
    // each binding then reads the build's module with a stub in its framework's place.
    if (!only || "web_store".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`web_store: ${why}`)
      } else {
        const { default: nish } = await import("nish/vite")
        const app = path.join(buildDir, "web-store")
        fs.rmSync(app, { recursive: true, force: true })
        fs.mkdirSync(path.join(app, "src"), { recursive: true })
        const at = (name) => path.join(app, name)
        const main = at("src/main.js")
        // The host module's one function answers whatever the trial left on `globalThis`,
        // so a call can throw, or call the store again, while an export runs.
        const host =
          'import type { f64 } from "nish"\nexport const answer = (x: f64): f64 => (globalThis as any).webStoreAnswer(x)\n'
        fs.writeFileSync(at("src/page.ts"), host)
        const counter = [
          'import { answer } from "./page.ts"',
          "const COUNT = new Int32Array(1)",
          "export const count = (): i32 => COUNT[0]",
          "export const increment = (): void => {",
          "  const n: i32 = COUNT[0]",
          "  if (n >= 0 && n < 1000000) {",
          "    COUNT[0] = n + 1",
          "  }",
          "};",
          "export const ask = (x: f64): f64 => {",
          "  increment()",
          "  return answer(x)",
          "};",
          "",
        ].join("\n")
        fs.writeFileSync(at("src/counter.ts"), counter)
        fs.copyFileSync(path.join(root, "examples", "add.ts"), at("src/add.ts"))
        fs.writeFileSync(
          at("src/uses.ts"),
          'import { count } from "./counter"\nexport const twice = (): i32 => count()\n'
        )
        fs.writeFileSync(
          at("src/shadow.ts"),
          "export const Set = (): i32 => 1\nexport const Object = (): i32 => 2\n"
        )
        fs.writeFileSync(at("src/taken-subscribe.ts"), "export const subscribe = (): i32 => 1\n")
        fs.writeFileSync(at("src/taken-version.ts"), "export const version = (): i32 => 1\n")

        const plugin = (command, entries, store) => {
          const made = nish({ compiler: NISH, entries, host: ["src/page.ts"], ...(store ? { store } : {}) })
          made.configResolved({ root: app, command, cacheDir: at(`.cache-${command}`) })
          return made
        }
        const generate = async (made, source) => made.load(await made.resolveId(source, main))
        // The message a step fails with, or what it gave when it did not.
        const refusal = async (step) => {
          try {
            return `no error: ${await step()}`
          } catch (e) {
            return String(e.message ?? e)
          }
        }
        const importText = (name, text) => {
          fs.writeFileSync(at(name), text)
          return import(pathToFileURL(at(name)).href)
        }

        const trial = (module) => {
          const store = module.default
          const seen = {}
          const thrown = (step) => {
            try {
              step()
              return ""
            } catch (e) {
              return e.message
            }
          }
          seen.shape =
            store.subscribe === module.subscribe &&
            store.version === module.version &&
            store.increment === module.increment
          const told = []
          const run = (m) => told.push(m === store ? m.count() : "another module")
          const stop = store.subscribe(run)
          seen.atOnce = told.join()
          const before = store.version()
          module.count()
          seen.afterRead = [told.join(), store.version() - before]
          module.increment()
          seen.afterWrite = [told.join(), store.version() - before]
          const stopSecond = store.subscribe(run)
          store.increment()
          seen.twice = told.join()
          stopSecond()
          store.increment()
          seen.oneStopped = told.join()
          stop()
          store.increment()
          seen.silent = told.join()

          seen.writeInside = thrown(() => store.subscribe((m) => m.increment()))
          store.increment()
          seen.refusedBeforeItRan = store.count()
          // The same for a subscriber told of a change, not only at once.
          let writes = false
          const stopWriter = store.subscribe((m) => {
            if (writes) {
              m.increment()
            }
          })
          writes = true
          seen.writeWhenTold = [thrown(() => store.increment()), store.count()]
          stopWriter()

          // A subscription stopped by an earlier one, in the same change, is not told.
          const order = []
          const stops = []
          stops.push(
            store.subscribe(() => {
              order.push("a")
              if (stops.length === 2) {
                stops[1]()
              }
            })
          )
          stops.push(store.subscribe(() => order.push("b")))
          store.increment()
          stops[0]()
          seen.stoppedWhileTold = order.join()

          // One subscriber that throws hides the change from no other, and the call's
          // caller gets the error.
          let armed = false
          const late = []
          const stopThrower = store.subscribe(() => {
            if (armed) {
              throw new Error("from a subscriber")
            }
          })
          const stopLate = store.subscribe((m) => late.push(m.count()))
          const stopSecondThrower = store.subscribe(() => {
            if (armed) {
              throw new Error("from another")
            }
          })
          armed = true
          const logged = []
          const log = console.error
          console.error = (e) => logged.push(e.message)
          seen.thrower = [thrown(() => store.increment()), late.join()]
          console.error = log
          seen.otherErrors = logged.join()
          stopThrower()
          stopSecondThrower()

          // A host function that calls the store again: its subscribers read, so they are
          // told once the outer call is over and the module takes calls again.
          late.length = 0
          globalThis.webStoreAnswer = (x) => {
            thrown(() => store.increment())
            return x + late.length
          }
          seen.nested = [store.ask(1), late.length]
          stopLate()

          // An export that throws may have written first. Last, and with a subscriber that
          // does not read: a wasm module is dead after a throw.
          let tells = -1
          store.subscribe(() => {
            tells += 1
          })
          globalThis.webStoreAnswer = () => {
            throw new Error("from the host")
          }
          const beforeThrow = store.version()
          seen.throwing = [thrown(() => store.ask(1)), tells, store.version() - beforeThrow]
          return seen
        }
        const refusedInside =
          "nish/vite: `increment` was called while the store's subscribers were being told of a change. If it only reads, name it in the entry's `readOnly`; if it writes, call it after they return."
        const expected = {
          shape: true,
          atOnce: "0",
          afterRead: ["0", 0],
          afterWrite: ["0,1", 1],
          twice: "0,1,1,2,2",
          oneStopped: "0,1,1,2,2,3",
          silent: "0,1,1,2,2,3",
          writeInside: refusedInside,
          refusedBeforeItRan: 5,
          writeWhenTold: [refusedInside, 6],
          stoppedWhileTold: "a,b,a",
          thrower: ["from a subscriber", "7,8"],
          otherErrors: "from another",
          nested: [1, 1],
          throwing: ["from the host", 1, 1],
        }
        const contract = async (label, file, text, names) => {
          let got = null
          try {
            const module = await importText(file, text)
            const store = Object.keys(module.default).sort().join()
            got =
              store === names &&
              Object.keys(module).sort().join() === `ask,count,default${names.slice("ask,count".length)}`
                ? trial(module)
                : `the store has ${store}, the module ${Object.keys(module)}`
          } catch (e) {
            got = String(e.stack ?? e)
          }
          const wrong =
            typeof got === "string"
              ? got
              : Object.keys(expected)
                  .filter((k) => JSON.stringify(got[k]) !== JSON.stringify(expected[k]))
                  .map((k) => `${k}: ${JSON.stringify(got[k])}`)
                  .join("\n")
          check(
            `web_store: ${label} keeps the contract: told at once and after each write, silent once stopped, a write refused while telling`,
            wrong === "",
            wrong
          )
        }

        const marks = { "src/counter.ts": { readOnly: ["count"] } }
        const both = ["src/counter.ts", "src/add.ts", "src/uses.ts"]
        const built = plugin("build", both, marks)
        const served = plugin("serve", both, marks)
        const [builtText, servedText] = await Promise.all(
          [generate(built, "./counter.ts"), generate(served, "./counter")].map((p) =>
            p.catch((e) => String(e.stderr || e))
          )
        )
        await contract(
          "the module a build generates",
          "built.mjs",
          builtText,
          "ask,count,increment,layout,memory,subscribe,version,views"
        )
        await contract(
          "the module `vite serve` gets",
          "served.mjs",
          servedText,
          "ask,count,increment,subscribe,version"
        )

        // The store's own code sits in the generated module, beside the exports.
        const shadowing = []
        for (const command of ["build", "serve"]) {
          shadowing.push(
            await refusal(async () => {
              const made = plugin(command, ["src/shadow.ts"], { "src/shadow.ts": { readOnly: [] } })
              const module = await importText(`shadow-${command}.mjs`, await generate(made, "./shadow.ts"))
              return [module.Set(), module.Object(), module.version()].join()
            })
          )
        }
        check(
          "web_store: an entry may export a name the store's own code uses, `Set` or `Object`",
          shadowing.every((s) => s === "no error: 1,2,2"),
          shadowing.join("\n")
        )

        // Until Vite gives its root, a relative path and an absolute one do not match.
        const mixed = await refusal(async () =>
          generate(plugin("serve", [at("src/counter.ts")], marks), "./counter.ts")
        )
        check(
          "web_store: `store` may name by a relative path what `entries` names by an absolute one",
          mixed === `no error: ${servedText}`,
          mixed
        )

        // Outside the option nothing moved: the text is what the plugin wrote before stores.
        const cached = path.join(at(".cache-build"), "nish", "src_add.ts")
        const before = [
          `import { loadSync as __nishLoadSync } from ${JSON.stringify(path.join(cached, "add.mjs"))};`,
          `import { bytes as __nishBytes } from ${JSON.stringify(path.join(cached, "add.bytes.mjs"))};`,
          "const __nishExports = __nishLoadSync(__nishBytes, {});",
          "export default __nishExports;",
          "export const { memory, add } = __nishExports;",
          "",
        ].join("\n")
        const beside = await refusal(async () => generate(built, "./add.ts"))
        const alone = await refusal(async () => generate(plugin("build", ["src/add.ts"]), "./add.ts"))
        check(
          "web_store: an entry the option does not name generates the module it did before, beside a store entry or alone",
          beside === `no error: ${before}` && alone === beside,
          `${beside}\n${alone}`
        )
        const toVite = [
          await served.resolveId("./add.ts", main),
          await plugin("serve", both).resolveId("./counter.ts", main),
        ]
        check(
          "web_store: under `vite serve` an entry the option does not name is left to Vite",
          toVite.every((id) => id === null),
          JSON.stringify(toVite)
        )

        // The importer is a store entry's TypeScript in the second: Vite adds the query.
        const fromEntry = [
          await served.resolveId("./counter", at("src/uses.ts")),
          await served.resolveId("./counter", `${at("src/add.ts")}?nish-source`),
          await built.resolveId("./counter.ts", main),
        ]
        check(
          "web_store: under `vite serve` an entry importing a store entry gets its TypeScript, as it is compiled into it in a build",
          fromEntry[0] === `${at("src/counter.ts")}?nish-source` &&
            fromEntry[1] === fromEntry[0] &&
            fromEntry[2] === `\0nish-entry:${at("src/counter.ts")}`,
          JSON.stringify(fromEntry)
        )
        const invalidated = []
        const generated = { id: `\0nish-entry:${at("src/counter.ts")}` }
        const server = {
          moduleGraph: {
            getModuleById: (id) => (id === generated.id ? generated : undefined),
            invalidateModule: (m) => invalidated.push(m),
          },
        }
        const written = { id: "the TypeScript" }
        const hot = served.handleHotUpdate({ file: at("src/counter.ts"), modules: [written], server })
        const cold = served.handleHotUpdate({ file: at("src/add.ts"), modules: [written], server })
        check(
          "web_store: an edit of a store entry loads its generated module again, and of another entry does not",
          hot?.length === 2 &&
            hot[0] === written &&
            hot[1] === generated &&
            invalidated.length === 1 &&
            cold === undefined,
          JSON.stringify({ hot, cold, invalidated })
        )

        // Each refusal, in both modes.
        const refusals = [
          [
            "a store entry missing from `entries`",
            ["src/add.ts"],
            marks,
            null,
            "nish/vite: `store` names src/counter.ts, which is not in `entries`.",
          ],
          ...[{}, { readOnly: "count" }, true].map((given) => [
            `\`readOnly\` missing or not an array (${JSON.stringify(given)})`,
            ["src/counter.ts"],
            { "src/counter.ts": given },
            null,
            "nish/vite: the `store` entry src/counter.ts needs `readOnly`, an array of the exports that only read. It may be empty: every other export counts as a write.",
          ]),
          [
            "a `readOnly` name the entry does not export",
            ["src/counter.ts"],
            { "src/counter.ts": { readOnly: ["count", "cuont"] } },
            "./counter.ts",
            "nish/vite: `readOnly` names `cuont`, which src/counter.ts does not export to JavaScript. It exports ",
          ],
          ...["subscribe", "version"].map((name) => [
            `an entry that exports \`${name}\``,
            [`src/taken-${name}.ts`],
            { [`src/taken-${name}.ts`]: { readOnly: [] } },
            `./taken-${name}.ts`,
            `nish/vite: src/taken-${name}.ts exports \`${name}\`, which the store adds to its module: rename the export.`,
          ]),
        ]
        for (const [label, entries, store, load, message] of refusals) {
          const answers = []
          for (const command of ["build", "serve"]) {
            answers.push(
              await refusal(async () => {
                const made = plugin(command, entries, store)
                return load === null ? "the plugin took it" : await generate(made, load)
              })
            )
          }
          check(
            `web_store: ${label} is refused, in a build and under \`vite serve\``,
            answers.every((a) => a.startsWith(message)),
            answers.join("\n")
          )
        }

        // The bindings, by their package names, each over a stub that records what the
        // framework is asked for. A stub stands in through a loader hook, in a process of
        // its own.
        fs.writeFileSync(
          at("react.mjs"),
          [
            "export const asked = []",
            "let memo = null",
            "export const useMemo = (make, deps) => {",
            "  if (memo === null || deps.some((d, i) => d !== memo.deps[i])) memo = { deps, value: make() }",
            "  return memo.value",
            "}",
            "export const useSyncExternalStore = (subscribe, snapshot, serverSnapshot) => {",
            "  asked.push({ subscribe, snapshot, serverSnapshot })",
            "  return snapshot()",
            "}",
            "",
          ].join("\n")
        )
        fs.writeFileSync(
          at("vue.mjs"),
          [
            "export const mounted = [], unmounted = [], triggered = []",
            "export const shallowRef = (value) => ({ value })",
            "export const triggerRef = (ref) => { triggered.push(ref) }",
            "export const onMounted = (f) => { mounted.push(f) }",
            "export const onUnmounted = (f) => { unmounted.push(f) }",
            "",
          ].join("\n")
        )
        for (const [file, hook] of [
          ["solid-1.mjs", "onMount"],
          ["solid-2.mjs", "onSettled"],
        ]) {
          fs.writeFileSync(
            at(file),
            [
              "export const mounted = [], cleaned = [], state = { sets: 0, untracked: 0 }",
              "export const createSignal = (value) => {",
              '  if (typeof value === "function") throw new Error("a function computes the signal")',
              "  return [() => value, (next) => { state.sets += 1; value = next }]",
              "}",
              "export const untrack = (f) => { state.untracked += 1; return f() }",
              "export const onCleanup = (f) => { cleaned.push(f) }",
              `export const ${hook} = (f) => { mounted.push(f) }`,
              "",
            ].join("\n")
          )
        }
        fs.writeFileSync(
          at("stubs.mjs"),
          [
            'import { registerHooks } from "node:module"',
            "const at = (name) => new URL(name, import.meta.url).href",
            "registerHooks({",
            "  resolve: (specifier, context, next) => {",
            '    if (specifier === "react" || specifier === "vue") return { url: at(`./${specifier}.mjs`), shortCircuit: true }',
            '    if (specifier === "solid-js") return { url: at(context.parentURL.endsWith("?two") ? "./solid-2.mjs" : "./solid-1.mjs"), shortCircuit: true }',
            "    return next(specifier, context)",
            "  },",
            "})",
            "",
          ].join("\n")
        )
        fs.writeFileSync(
          at("bindings.mjs"),
          [
            "// Driven by tests/run.js's web_store section: each binding over the built store.",
            'import store from "./built.mjs"',
            'import { useNish as useReact } from "nish/react"',
            'import { useNish as useVue } from "nish/vue"',
            'import * as react from "./react.mjs"',
            'import * as vue from "./vue.mjs"',
            "const got = {}",
            'const thrown = (step) => { try { step(); return "" } catch (e) { return e.message } }',
            "const start = store.count()",
            "const since = () => store.count() - start",
            "// The built store, counting its live subscriptions.",
            "let live = 0",
            "const mod = { ...store, subscribe: (run) => { live += 1; const stop = store.subscribe(run); return () => { live -= 1; stop() } } }",
            "const unmarked = (m) => { m.increment(); return 0 }",
            "",
            "let reads = 0",
            "const list = (m) => { reads += 1; return [m.count()] }",
            "const first = useReact(mod, list)",
            "const { subscribe, snapshot, serverSnapshot } = react.asked[0]",
            "const cached = snapshot() === snapshot() && serverSnapshot() === snapshot() && reads === 1",
            "let renders = 0",
            "const stopReact = subscribe(() => { renders += 1 })",
            "store.increment()",
            "const second = useReact(mod, list)",
            "const otherStore = useReact({ ...mod, count: () => -1 }, list)[0]",
            "const otherRead = useReact(mod, (m) => m.count() * 10) - store.count() * 10",
            "stopReact()",
            "// React renders again when the snapshot is another one after a change.",
            "const rendersFor = (read) => {",
            "  useReact(mod, read)",
            "  const { snapshot } = react.asked.at(-1)",
            "  const before = snapshot()",
            "  store.increment()",
            "  return snapshot() !== before",
            "}",
            "const held = [0]",
            "const again = [(m) => { held[0] = m.count(); return held }, () => since, () => 7, () => null].map(rendersFor)",
            "got.react = { cached, subscribed: subscribe === mod.subscribe, renders, moved: second[0] - first[0], reads, otherStore, otherRead, again, refused: thrown(() => useReact(mod, unmarked)) }",
            "",
            "const view = [0]",
            "const trialOf = (use, valueOf, mounted, gone) => {",
            "  live = 0",
            "  let calls = 0",
            "  const from = store.count()",
            "  const plain = use(mod, (m) => { calls += 1; return m.count() - from })",
            "  const same = use(mod, (m) => { view[0] = m.count(); return view })",
            "  use(mod, () => since)",
            "  const steady = use(mod, () => 7)",
            "  const none = use(mod, () => null)",
            "  // Back at its first value after the second write.",
            "  const parity = use(mod, (m) => (m.count() - from) % 2)",
            "  const seen = { atSetup: [valueOf(plain), live] }",
            "  store.increment()",
            "  for (const f of mounted) f()",
            "  seen.mounted = [valueOf(plain), live]",
            "  store.increment()",
            "  seen.written = [valueOf(plain), valueOf(same)[0] - from, valueOf(steady), valueOf(none), valueOf(parity)]",
            "  for (const f of gone) f()",
            "  const before = calls",
            "  store.increment()",
            "  seen.gone = [valueOf(plain), live, calls - before]",
            "  seen.refused = thrown(() => use(mod, unmarked))",
            "  return seen",
            "}",
            "got.vue = trialOf(useVue, (r) => r.value, vue.mounted, vue.unmounted)",
            "got.vueTriggered = vue.triggered.length",
            'for (const [name, query] of [["solid1", ""], ["solid2", "?two"]]) {',
            `  const { createNish } = await import(query === "" ? "nish/solid" : ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "store-solid.mjs")).href)} + query)`,
            '  const stub = await import(query === "" ? "./solid-1.mjs" : "./solid-2.mjs")',
            "  got[name] = trialOf(createNish, (read) => read(), stub.mounted, stub.cleaned)",
            "  got[`${name}Set`] = [stub.state.sets, stub.state.untracked]",
            "  // A value that is a function is the value, not one that computes the signal.",
            "  got[`${name}Function`] = createNish(mod, () => since)() === since",
            "}",
            "console.log(JSON.stringify(got))",
            "",
          ].join("\n")
        )
        const ran = spawnSync(
          process.execPath,
          ["--import", pathToFileURL(at("stubs.mjs")).href, at("bindings.mjs")],
          { cwd: app, encoding: "utf8", timeout: 60_000 }
        )
        let bound = {}
        try {
          bound = JSON.parse(ran.stdout)
        } catch {
          // Left empty: every check below then fails and shows the run.
        }
        const refusedBy = (name) =>
          `nish/${name}: \`read\` called an export that counts as a write. Name the exports it calls in the entry's \`readOnly\`.`
        const same = (got, want) => JSON.stringify(got) === JSON.stringify(want)
        check(
          "web_store: nish/react subscribes to the store, reads once a version, reads again for a new `read`, renders again for an object or function given twice and not for an equal value, and refuses a `read` that writes",
          same(bound.react, {
            cached: true,
            subscribed: true,
            renders: 2,
            moved: 1,
            reads: 3,
            otherStore: -1,
            otherRead: 0,
            again: [true, true, false, false],
            refused: refusedBy("react"),
          }),
          shown(ran)
        )
        // A write between setup and mount is seen at the mount; nothing subscribes before it.
        const life = (name) => ({
          atSetup: [0, 0],
          mounted: [1, 6],
          written: [2, 2, 7, null, 0],
          gone: [2, 0, 0],
          refused: refusedBy(name),
        })
        check(
          "web_store: nish/vue subscribes on mount, follows each write, announces an object or function it was given twice, and stops on unmount",
          same(bound.vue, life("vue")) && bound.vueTriggered === 4,
          shown(ran)
        )
        for (const version of [1, 2]) {
          check(
            `web_store: nish/solid subscribes on mount, follows each write untracked, holds a function as a value, and stops on cleanup, on Solid ${version}`,
            same(bound[`solid${version}`], life("solid")) &&
              same(bound[`solid${version}Set`], [8, 12]) &&
              bound[`solid${version}Function`] === true,
            shown(ran)
          )
        }
        const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
        check(
          "web_store: react, vue and solid-js are optional peers of the package and no dependency",
          ["react", "vue", "solid-js"].every(
            (name) =>
              manifest.peerDependencies?.[name] &&
              manifest.peerDependenciesMeta?.[name]?.optional === true &&
              !manifest.dependencies?.[name]
          )
        )
      }
    }

    // ---- WP97 stage S13: nish/store, and the signal hooks -----------------------------
    //
    // tests/web-store/ is a page of its own, with React, Vue, Solid and Svelte pinned by
    // its lock file. It is copied out, installed, and given this package's `exports` map and
    // what a page imports or links. `drive.mjs` serves, server-renders and builds
    // tests/link/store_class/'s stores with `nish/vite`, mounts one component of each
    // framework, counts renders, subscriptions and copied items, and prints a JSON
    // `[name, ok, detail]` a check.
    if (!only || "web_signals_store".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`web_signals_store: ${why}`)
      } else {
        const from = path.join(root, "tests", "web-store")
        const app = path.join(buildDir, "web-signals-store")
        const modules = path.join(app, "node_modules")
        const copiedLock = path.join(modules, ".nish-lock")
        const lock = fs.readFileSync(path.join(from, "package-lock.json"), "utf8")
        const installed = fs.existsSync(copiedLock) && fs.readFileSync(copiedLock, "utf8") === lock
        for (const entry of fs.existsSync(app) ? fs.readdirSync(app) : []) {
          if (entry !== "node_modules" || !installed) {
            fs.rmSync(path.join(app, entry), { recursive: true, force: true })
          }
        }
        fs.cpSync(from, app, {
          recursive: true,
          filter: (source) => path.basename(source) !== "node_modules",
        })
        for (const name of ["todos.ts", "kinds.ts"]) {
          fs.copyFileSync(path.join(root, "tests", "link", "store_class", name), path.join(app, "src", name))
        }
        const bounded = (command, args, cwd, env = process.env) =>
          spawnSync(command, args, { cwd, env, encoding: "utf8", timeout: 240000, killSignal: "SIGKILL" })
        const install = installed
          ? { status: 0, stdout: "", stderr: "" }
          : bounded("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], app)
        const ready = check(
          "web_signals_store: the page's pinned packages install",
          install.status === 0,
          shown(install)
        )
        if (ready) {
          fs.writeFileSync(copiedLock, lock)
          // A copy and not a link: from the repository the bindings would not find the
          // page's react, vue and solid-js.
          const packed = path.join(modules, "nish")
          fs.rmSync(packed, { recursive: true, force: true })
          fs.mkdirSync(path.join(packed, "runtime"), { recursive: true })
          fs.copyFileSync(path.join(root, "package.json"), path.join(packed, "package.json"))
          for (const name of fs.readdirSync(path.join(root, "runtime"))) {
            if (/\.[ch]$|^(nish|signals|store|store-\w+|vite|wasm-memories)\.(mjs|d\.ts)$/.test(name)) {
              fs.copyFileSync(path.join(root, "runtime", name), path.join(packed, "runtime", name))
            }
          }
          fs.mkdirSync(path.join(packed, "scripts"))
          fs.copyFileSync(path.join(root, "scripts", "build.sh"), path.join(packed, "scripts", "build.sh"))
          const env = { ...process.env, NISH_WASM_MEMORIES: "1" }
          const ran = bounded(process.execPath, ["drive.mjs", NISH], app, env)
          const results = ran.stdout
            .split("\n")
            .filter((line) => line.startsWith("["))
            .map((line) => JSON.parse(line))
          check(
            "web_signals_store: the page serves, builds and runs every check",
            ran.status === 0 && results.length === 60,
            shown(ran)
          )
          for (const [name, ok, detail] of results) {
            check(`web_signals_store: ${name}`, ok, detail)
          }
          const sized = ran.stdout.split("\n").find((line) => line.startsWith('{"storeBytes":'))
          const storeBytes = sized === undefined ? [] : JSON.parse(sized).storeBytes
          check(
            `web_signals_store: nish/store alone, minified, fits ${NISH_STORE_SIZE_BUDGET.join(" bytes and ")} gzipped`,
            storeBytes.length === 2 && storeBytes.every((bytes, i) => bytes <= NISH_STORE_SIZE_BUDGET[i]),
            `${storeBytes.join(" bytes and ")} gzipped: shrink it, or raise NISH_STORE_SIZE_BUDGET in tests/runtime-budgets.js with the measurement and why`
          )
          // `skipLibCheck` is off, so the declarations the package ships are checked as well.
          // The one clash allowed is that of `"types": ["nish"]` with the DOM's: runtime/nish.d.ts
          // declares a global `crypto` of its own.
          const typed = typeCheckProject(path.join(app, "tsconfig.json"), app)
          const errors = typed.output.split("\n").filter((line) => /error TS\d+/.test(line))
          check(
            "web_signals_store: the page and every store declaration type-check under the strict flags, with a wrong argument, a private member and a write to `value` refused",
            errors.every((line) => /nish\.d\.ts\(\d+,\d+\): error TS2403: .*'crypto'/.test(line)) &&
              errors.length <= 1,
            typed.output
          )
          // No clash at all is allowed in a page that writes no store class: it does not ask
          // for the language's declarations, so the hooks' own must not reach them.
          const plain = typeCheckProject(path.join(app, "tsconfig.entry-store.json"), app)
          check(
            "web_signals_store: a page that only reads an entry's store through the hooks type-checks without the language's declarations",
            plain.ok,
            plain.output
          )
        }
      }
    }

    // ---- WP50 stage 5: Math and float `%` on a page module ---------------------------
    //
    // A page module links no libm (docs/wp50-wasm-host.md §14 row 5), so `Math.sin`,
    // `cos`, `exp`, `log`, `pow` and a float `%` there call `std/math.ts`'s
    // fdlibm-derived functions, copied into the module. Both page profiles link the
    // program with no import, and every export agrees with V8's `Math` and `%` to
    // one ulp, the remainders exactly. A native build and `--profile wasi` keep the
    // intrinsics and `frem`, and an integer `%` copies nothing.
    if (!only || "wasm-math".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-math: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-math")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        fs.writeFileSync(
          at("main.ts"),
          [
            "export const sinOf = (x: f64): f64 => Math.sin(x)",
            "export const cosOf = (x: f64): f64 => Math.cos(x)",
            "export const expOf = (x: f64): f64 => Math.exp(x)",
            "export const logOf = (x: f64): f64 => Math.log(x)",
            "export const powOf = (x: f64, y: f64): f64 => Math.pow(x, y)",
            "export const remOf = (x: f64, y: f64): f64 => x % y",
            "export const remF32 = (x: f32, y: f32): f32 => {",
            "  let r = x",
            "  r %= y",
            "  return r",
            "};",
            "",
          ].join("\n")
        )
        const compile = (flags, out) =>
          spawnNish([at("main.ts"), ...flags, "-o", at(out)], { cwd: root, encoding: "utf8" })
        const wasm = compile(
          ["--target", "wasm32", "--memories", "1", "--emit-dts", at("main.d.ts")],
          "main.ll"
        )
        check(
          "wasm-math: a program using every Math transcendental and `%` compiles for wasm32",
          wasm.status === 0,
          shown(wasm)
        )
        if (wasm.status === 0) {
          const ir = fs.readFileSync(at("main.ll"), "utf8")
          const names = ["sinF64", "cosF64", "expF64", "logF64", "powF64", "fmodF64"]
          check(
            "wasm-math: on a page module each call is to its copied `@nish.<name>F64`, with no intrinsic and no `frem`",
            names.every((name) =>
              new RegExp(`^define internal noundef double @nish\\.${name}\\(`, "m").test(ir)
            ) &&
              !/@llvm\.(?:sin|cos|exp|log|pow)\.f64|\bfrem\b|^declare double @fmod/m.test(ir) &&
              /fpext float [^\n]+\n[^\n]*fpext float [^\n]+\n[^\n]*call double @nish\.fmodF64\([^\n]+\n[^\n]*fptrunc double/.test(
                ir
              ),
            ir
              .split("\n")
              .filter((line) => /call double|frem|^declare/.test(line))
              .join("\n")
          )
          const host = wasmHostLink(
            [at("main.ll")],
            ["-o", at("host.wasm"), "--profile", "wasm-host", "--memories", "1"]
          )
          const plain = wasmHostLink([at("main.ll")], ["-o", at("plain.wasm"), "--profile", "wasm"])
          check(
            "wasm-math: the module links with --profile wasm-host and with --profile wasm",
            host.status === 0 && plain.status === 0,
            `${shown(host)}\n${shown(plain)}`
          )
          if (host.status === 0 && plain.status === 0) {
            const importsOf = (file) =>
              WebAssembly.Module.imports(new WebAssembly.Module(fs.readFileSync(file))).map(
                (i) => `${i.module}.${i.name}`
              )
            const imported = [...importsOf(at("host.wasm")), ...importsOf(at("plain.wasm"))]
            check(
              "wasm-math: neither module imports anything: no `sin`, `exp`, `fmod` or `fmodf` is left for the page",
              imported.length === 0,
              imported.join(", ")
            )
            fs.writeFileSync(
              at("agree.mjs"),
              [
                "// Driven by tests/run.js's wasm-math section: each export, through the loader",
                "// (wasm-host) and as a bare instance (wasm), against V8's Math and `%`, in ulps.",
                'import { readFileSync } from "node:fs"',
                'import { loadSync } from "./main.mjs"',
                "",
                'const viaLoader = loadSync(readFileSync(new URL("./host.wasm", import.meta.url)))',
                'const bare = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(new URL("./plain.wasm", import.meta.url))), {}).exports',
                "const ordered = (x) => {",
                "  const b = new BigInt64Array(new Float64Array([x]).buffer)[0]",
                "  return b < 0n ? -(b & 0x7fffffffffffffffn) : b",
                "}",
                "// ordered() maps -0 and +0 to the same integer, so a zero of the wrong sign is a mismatch here.",
                "const ulps = (a, b) =>",
                "  Object.is(a, b) || (Number.isNaN(a) && Number.isNaN(b)) ? 0 : a === 0 && b === 0 ? 1e9 : Math.abs(Number(ordered(a) - ordered(b)))",
                "// -4, -0.5, 5 and -0 give the -0 results (-4 % 2, -0 % 5, -0.5 % 0.5, sin(-0), pow(-0, 3)); 0.444596136099278",
                "// is where fdlibm's sin without a tail rounds differently from its tail form.",
                "const xs = [0, -0, 1, -1, 0.5, -0.5, 2, 3, -4, 5, Math.PI, -Math.PI / 4, 1e-300, 1e300, 709.7, -745.2, 1e22, 1e-10, 100, NaN, Infinity, -Infinity, 1.5, -2.5, 7, 0.1, 0.444596136099278]",
                "const worst = {}",
                "const one = (name, got, want) => { worst[name] = Math.max(worst[name] ?? 0, ulps(got, want)) }",
                "for (const m of [viaLoader, bare]) {",
                "  for (const x of xs) {",
                '    one("sin", m.sinOf(x), Math.sin(x))',
                '    one("cos", m.cosOf(x), Math.cos(x))',
                '    one("exp", m.expOf(x), Math.exp(x))',
                '    one("log", m.logOf(x), Math.log(x))',
                "    for (const y of xs) {",
                '      one("pow", m.powOf(x, y), Math.pow(x, y))',
                '      one("rem", m.remOf(x, y), x % y)',
                '      one("remF32", m.remF32(Math.fround(x), Math.fround(y)), Math.fround(Math.fround(x) % Math.fround(y)))',
                "    }",
                "  }",
                "}",
                "console.log(JSON.stringify(worst))",
                "",
              ].join("\n")
            )
            const run = spawnSync(process.execPath, [at("agree.mjs")], { cwd: dir, encoding: "utf8" })
            let worst = null
            try {
              worst = JSON.parse(run.stdout)
            } catch {
              worst = null
            }
            check(
              "wasm-math: through the loader and bare, sin is V8's bits, cos, exp, log and pow are within one ulp of V8, and both remainders are exact, zero signs included",
              run.status === 0 &&
                worst !== null &&
                ["sin", "cos", "exp", "log", "pow"].every((name) => worst[name] <= 1) &&
                worst.sin === 0 &&
                worst.rem === 0 &&
                worst.remF32 === 0,
              shown(run)
            )
          }
        }
        const intrinsicsKept = (ir) =>
          ["sin", "cos", "exp", "log", "pow"].every((name) =>
            ir.includes(`call double @llvm.${name}.f64(`)
          ) &&
          /= frem double /.test(ir) &&
          /= frem float /.test(ir) &&
          !ir.includes("@nish.")
        for (const [label, flags, out] of [
          ["a native build", [], "native.ll"],
          ["--profile wasi", ["--profile", "wasi"], "wasi.ll"],
        ]) {
          const r = compile(flags, out)
          const ir = r.status === 0 ? fs.readFileSync(at(out), "utf8") : ""
          check(
            `wasm-math: ${label} keeps the intrinsics and \`frem\`, and copies nothing from std/math.ts`,
            r.status === 0 && intrinsicsKept(ir),
            shown(r) || ir
          )
        }
        fs.writeFileSync(at("int.ts"), "export const remI32 = (x: i32, y: i32): i32 => x % y\n")
        const int = spawnNish([at("int.ts"), "--target", "wasm32", "-o", at("int.ll")], {
          cwd: root,
          encoding: "utf8",
        })
        const intIr = int.status === 0 ? fs.readFileSync(at("int.ll"), "utf8") : ""
        check(
          "wasm-math: an integer `%` on a page module is `srem` and copies nothing from std/math.ts",
          int.status === 0 && intIr.includes("srem i32") && (intIr.match(/^define /gm) ?? []).length === 1,
          shown(int) || intIr
        )
        // std/math.ts is checked under the program's number mode, where a bare
        // literal is f64: every one in an integer expression must still be i32.
        const f64Mode = compile(["--target", "wasm32", "--number-mode", "f64"], "f64mode.ll")
        check(
          "wasm-math: std/math.ts's copies compile under --number-mode f64",
          f64Mode.status === 0,
          shown(f64Mode)
        )
      }
    }

    // ---- A checked i64 multiply on a page module -------------------------------------
    //
    // LLVM lowers `llvm.smul.with.overflow.i64` on wasm32 to compiler-rt's `__multi3`,
    // which neither page profile links, so before scripts/build.sh linked runtime-wasm.c's
    // a program multiplying two i64 parameters failed at wasm-ld on the undefined symbol.
    // Both profiles now link it with no runtime named, and every product and every
    // overflow agrees with BigInt's. It is linked as an archive member is, only when
    // called: a module with no such multiply has no `__multi3`, and a program that
    // brings its own keeps it.
    if (!only || ["wasm-hash-seed", "wasm-host", "host-import"].some((name) => name.includes(only))) {
      await hashSeedChecks()
    }
    if (!only || "wasm-multi3".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-multi3: ${why}`)
      } else {
        const dir = path.join(buildDir, "wasm-multi3")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const at = (name) => path.join(dir, name)
        fs.writeFileSync(at("main.ts"), "export const mulI64 = (a: i64, b: i64): i64 => a * b\n")
        const compiled = spawnNish(
          [at("main.ts"), "--target", "wasm32", "--memories", "1", "-o", at("main.ll")],
          { cwd: root, encoding: "utf8" }
        )
        const ir = compiled.status === 0 ? fs.readFileSync(at("main.ll"), "utf8") : ""
        check(
          "wasm-multi3: an i64 multiply of two parameters compiles for wasm32 to llvm.smul.with.overflow.i64",
          compiled.status === 0 && ir.includes("call { i64, i1 } @llvm.smul.with.overflow.i64("),
          shown(compiled) || ir
        )
        if (compiled.status === 0) {
          const host = wasmHostLink(
            [at("main.ll")],
            ["-o", at("host.wasm"), "--profile", "wasm-host", "--memories", "1"]
          )
          const plain = wasmHostLink([at("main.ll")], ["-o", at("plain.wasm"), "--profile", "wasm"])
          check(
            "wasm-multi3: the module links with --profile wasm-host and with --profile wasm, no __multi3 given",
            host.status === 0 && plain.status === 0,
            `${shown(host)}\n${shown(plain)}`
          )
          // The default, two memories, is a link command of its own in build.sh.
          const twoIr = spawnNish([at("main.ts"), "--target", "wasm32", "-o", at("two.ll")], {
            cwd: root,
            encoding: "utf8",
          })
          const two =
            twoIr.status === 0
              ? wasmHostLink([at("two.ll")], ["-o", at("two.wasm"), "--profile", "wasm-host"])
              : twoIr
          check(
            "wasm-multi3: the default two-memory module links too, no __multi3 given",
            two.status === 0 && /^; nish\.memories 2$/m.test(fs.readFileSync(at("two.ll"), "utf8")),
            shown(two)
          )
          fs.writeFileSync(at("own.c"), "__int128 __multi3(__int128 a, __int128 b) { (void)b; return a; }\n")
          const own = wasmHostLink([at("main.ll"), at("own.c")], ["-o", at("own.wasm"), "--profile", "wasm"])
          // The stand-in answers `a`, so 3 * 5 is 3 (or a trap, if LLVM checks the overflow first).
          const ownAnswer = (() => {
            if (own.status !== 0) {
              return null
            }
            try {
              return new WebAssembly.Instance(
                new WebAssembly.Module(fs.readFileSync(at("own.wasm"))),
                {}
              ).exports.mulI64(3n, 5n)
            } catch {
              return "trap"
            }
          })()
          check(
            "wasm-multi3: a program that brings its own __multi3 links and calls its own, not runtime-wasm.c's",
            own.status === 0 && ownAnswer !== 15n,
            `${shown(own)}\nanswer: ${ownAnswer}`
          )
          fs.writeFileSync(at("plain.ts"), "export const addI64 = (a: i64, b: i64): i64 => a + b\n")
          const plainIr = spawnNish(
            [at("plain.ts"), "--target", "wasm32", "--memories", "1", "-o", at("plain.ll")],
            { cwd: root, encoding: "utf8" }
          )
          const plainLinked =
            plainIr.status === 0
              ? wasmHostLink([at("plain.ll")], ["-o", at("add.wasm"), "--profile", "wasm"])
              : plainIr
          const plainExports =
            plainLinked.status === 0
              ? WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(at("add.wasm")))).map(
                  (e) => e.name
                )
              : []
          check(
            "wasm-multi3: a module with no 128-bit multiply links no __multi3, even under --profile wasm's --export-all",
            plainLinked.status === 0 && plainExports.includes("addI64") && !plainExports.includes("__multi3"),
            `${shown(plainLinked)}\nexports: ${plainExports.join(", ")}`
          )
          if (host.status === 0 && plain.status === 0 && two.status === 0) {
            fs.writeFileSync(
              at("agree.mjs"),
              [
                "// Driven by tests/run.js's wasm-multi3 section: mulI64 in each module against BigInt.",
                "// A trap leaves the instance's stack pointer where the call left it, so the",
                "// next call gets a fresh instance.",
                'import { readFileSync } from "node:fs"',
                "",
                "const MIN = -(1n << 63n)",
                "const MAX = (1n << 63n) - 1n",
                "const edges = [0n, 1n, -1n, 2n, -2n, MIN, MAX, 1n << 31n, -(1n << 32n), 3037000499n, 3037000500n, -3037000500n, 4294967296n, 4294967295n]",
                "let seed = 12345n",
                "const next = () => (seed = (seed * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n))",
                "const pick = () => {",
                "  const r = next()",
                "  const v = BigInt.asIntN(64, next())",
                "  return [v, v >> (r % 64n), edges[Number(r % BigInt(edges.length))], BigInt.asIntN(32, v)][Number(r % 4n)]",
                "}",
                "const pairs = edges.flatMap((a) => edges.map((b) => [a, b]))",
                "for (let i = 0; i < 20000; i++) pairs.push([pick(), pick()])",
                "let wrong = 0",
                "let fitting = 0",
                "for (const file of process.argv.slice(2)) {",
                "  const module = new WebAssembly.Module(readFileSync(file))",
                "  let m = new WebAssembly.Instance(module, {}).exports",
                "  for (const [a, b] of pairs) {",
                "    const want = a * b",
                "    const fits = want >= MIN && want <= MAX",
                "    let got = null",
                "    try {",
                "      got = m.mulI64(a, b)",
                "    } catch {",
                "      m = new WebAssembly.Instance(module, {}).exports",
                "    }",
                "    if (fits) fitting++",
                "    if (fits ? got !== want : got !== null) wrong++",
                "  }",
                "}",
                "console.log(JSON.stringify({ pairs: pairs.length, fitting, wrong }))",
                "",
              ].join("\n")
            )
            const run = spawnSync(
              process.execPath,
              [at("agree.mjs"), at("host.wasm"), at("two.wasm"), at("plain.wasm")],
              { cwd: dir, encoding: "utf8" }
            )
            let result = null
            try {
              result = JSON.parse(run.stdout)
            } catch {
              result = null
            }
            check(
              "wasm-multi3: in all three modules mulI64 returns BigInt's product where it fits and traps where it overflows",
              run.status === 0 &&
                result !== null &&
                result.wrong === 0 &&
                result.fitting > 1000 &&
                result.fitting < result.pairs * 3,
              shown(run)
            )
          }
        }
      }
    }

    // ---- WP50 stage 5: --deterministic, the same float bits on every target ---------
    //
    // docs/wp50-wasm-host.md §9. Under the flag every target -- native, wasm32 and
    // the --emit-ts reading -- calls std/math.ts for the transcendentals, `pow` and a
    // float `%`, and quiets a NaN's payload before f64ToBits and f32ToBits read it;
    // without it a native build keeps the LLVM intrinsics and `frem`. `Number` and
    // `parseFloat` of a string call std/math.ts's `numberExact` and
    // `parseFloatExact` on every target, the --emit-ts reading included, and
    // `parseInt` already agrees (tests/cases/deterministic_parse). The refusals
    // the flag adds are tests/cases/reject_deterministic_*.
    if (!only || "deterministic".includes(only)) {
      const dir = path.join(buildDir, "deterministic")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const at = (name) => path.join(dir, name)
      fs.writeFileSync(
        at("main.ts"),
        [
          "export const main = (): i32 => {",
          "  const x: f64 = 0.5",
          "  const y: f32 = 1.5",
          "  console.log(Math.sin(x) + Math.cos(x) + Math.exp(x) + Math.log(x) + Math.pow(x, 3.0))",
          "  console.log(x % 0.3)",
          "  console.log(y % toF32(0.7))",
          "  console.log(f64ToBits(x))",
          "  console.log(f32ToBits(y))",
          "  return 0",
          "}",
          "",
        ].join("\n")
      )
      const compile = (flags, outFile) =>
        spawnNish([at("main.ts"), ...flags, "-o", at(outFile)], { cwd: root, encoding: "utf8" })
      const routed = [
        "sinF64",
        "cosF64",
        "expF64",
        "logF64",
        "powF64",
        "fmodF64",
        "quietBitsF64",
        "quietBitsF32",
      ]
      const on = compile(["--deterministic"], "on.ll")
      const onIr = on.status === 0 ? fs.readFileSync(at("on.ll"), "utf8") : ""
      check(
        "deterministic: a native build calls std/math.ts's copies for sin, cos, exp, log, pow, `%` and the bit reads, with no libm intrinsic and no `frem`",
        on.status === 0 &&
          routed.every((name) => onIr.includes(`@nish.${name}(`)) &&
          !/@llvm\.(?:sin|cos|exp|log|pow)\.f64|\bfrem\b/.test(onIr),
        shown(on) ||
          onIr
            .split("\n")
            .filter((line) => /call (?:double|i64|i32) @|frem/.test(line))
            .join("\n")
      )
      const off = compile([], "off.ll")
      const offIr = off.status === 0 ? fs.readFileSync(at("off.ll"), "utf8") : ""
      check(
        "deterministic: without the flag the same program keeps the intrinsics and `frem`, and copies nothing from std/math.ts",
        off.status === 0 &&
          ["sin", "cos", "exp", "log", "pow"].every((name) => offIr.includes(`@llvm.${name}.f64(`)) &&
          /\bfrem\b/.test(offIr) &&
          !offIr.includes("@nish."),
        shown(off)
      )
      const out = at("ts")
      const ts = spawnNish([at("main.ts"), "--deterministic", "--emit-ts", out], {
        cwd: root,
        encoding: "utf8",
      })
      const entry = ts.status === 0 ? fs.readFileSync(path.join(out, "main.ts"), "utf8") : ""
      check(
        "deterministic: the --emit-ts reading imports the routed calls from its own nish/math.ts and calls them for Math's",
        ts.status === 0 &&
          /^import \{ [^}]*\bsinF64\b[^}]* \} from "\.\/nish\/math\.ts"$/m.test(entry) &&
          ["sinF64(", "powF64(", "quietBitsF64(", "quietBitsF32("].every((call) => entry.includes(call)) &&
          !entry.includes("Math.sin("),
        shown(ts) || entry
      )
      const tsOff = spawnNish([at("main.ts"), "--emit-ts", at("ts-off")], { cwd: root, encoding: "utf8" })
      const entryOff = tsOff.status === 0 ? fs.readFileSync(path.join(at("ts-off"), "main.ts"), "utf8") : ""
      check(
        "deterministic: without the flag the reading calls the platform's Math and imports no nish/math.ts",
        tsOff.status === 0 && entryOff.includes("Math.sin(") && !entryOff.includes("nish/math"),
        shown(tsOff) || entryOff
      )
      // tests/cases/deterministic_parse as the --emit-ts reading under Node: the
      // string `Number` and `parseFloat` call numberExact and parseFloatExact, so
      // Node prints the case's .out, which the native round trip prints.
      const parseCase = path.join(root, "tests", "cases", "deterministic_parse.ts")
      const parseTs = spawnNish([parseCase, "--deterministic", "--emit-ts", at("parse-ts")], {
        cwd: root,
        encoding: "utf8",
      })
      const parseEntry =
        parseTs.status === 0
          ? fs.readFileSync(path.join(at("parse-ts"), "deterministic_parse.ts"), "utf8")
          : ""
      const parseRun =
        parseTs.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(at("parse-ts"), "entry.ts")], {
              cwd: root,
              encoding: "utf8",
            })
          : parseTs
      check(
        "deterministic: the --emit-ts reading of deterministic_parse calls numberExact and parseFloatExact and prints the native .out",
        parseRun.status === 0 &&
          parseEntry.includes("numberExact(") &&
          parseEntry.includes("parseFloatExact(") &&
          parseRun.stdout ===
            fs.readFileSync(path.join(root, "tests", "cases", "deterministic_parse.out"), "utf8"),
        parseRun.status === 0 ? `${parseRun.stdout}\n${parseEntry}` : shown(parseRun)
      )
    }

    // The float corpus (tests/differential/corpus/float/float.ts): every operator and
    // float Math builtin over the operands where targets part ways, printed as bits,
    // built with --deterministic and held byte for byte to the committed
    // expected.txt natively (x86-64 here, aarch64 on CI's simd-arm64 row), as
    // wasm32-wasi under Node's WASI and as the --emit-ts reading under Node.
    if (!only || "float-corpus".includes(only)) {
      const corpus = path.join(root, "tests", "differential", "corpus", "float")
      const source = path.join(corpus, "float.ts")
      const expected = fs.readFileSync(path.join(corpus, "expected.txt"), "utf8")
      const dir = path.join(buildDir, "float-corpus")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const at = (name) => path.join(dir, name)
      // The first line that differs, with its number, which names the operation.
      const firstDiff = (got) => {
        const want = expected.split("\n")
        const lines = got.split("\n")
        const i = lines.findIndex((line, k) => line !== want[k])
        return i < 0
          ? `${lines.length} lines against ${want.length}`
          : `line ${i + 1}\n  got:  ${lines[i]}\n  want: ${want[i]}`
      }
      const agree = (label, r) =>
        check(
          `float-corpus: ${label}: ${expected.split("\n").length - 1} lines of bits agree with expected.txt`,
          r.status === 0 && r.stdout === expected,
          r.status === 0 ? firstDiff(r.stdout) : shown(r)
        )
      const native = spawnNish([source, "--deterministic", "-o", dir + path.sep, "--link", at("float")], {
        cwd: root,
        encoding: "utf8",
      })
      agree(
        `native ${process.arch}`,
        native.status === 0 ? spawnSync(at("float"), [], { cwd: root, encoding: "utf8" }) : native
      )
      const ts = spawnNish([source, "--deterministic", "--emit-ts", at("ts")], {
        cwd: root,
        encoding: "utf8",
      })
      agree(
        "the --emit-ts reading under Node",
        ts.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(at("ts"), "entry.ts")], {
              cwd: root,
              encoding: "utf8",
            })
          : ts
      )
      if (WASI_SYSROOT && has("wasm-ld")) {
        const wasm = at("float.wasm")
        const built = spawnNish(
          [source, "--deterministic", "-o", at("wasi") + path.sep, "--link", wasm, "--profile", "wasi"],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        agree(
          `wasm32-wasi under Node's WASI (sysroot ${WASI_SYSROOT})`,
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", wasm], {
                cwd: root,
                encoding: "utf8",
              })
            : built
        )
      } else if (process.env.WASI_SYSROOT) {
        // A sysroot was asked for (CI's test job sets one), so the wasm32 row is
        // owed: a skip here would let the row go unrun with the section green.
        check(
          "float-corpus: WASI_SYSROOT is set, so the wasm32 build runs",
          false,
          `WASI_SYSROOT=${process.env.WASI_SYSROOT} has no lib/${has("wasm-ld") ? "" : ", and there is no wasm-ld"}`
        )
      } else {
        skip(
          `skipped: float-corpus: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasm32 build is not run`
        )
      }
      // Number(s) over the strings whose grammar differs: without the flag the
      // native reading lets strtod read a hex float (0x1p3 is 8) and the --emit-ts
      // reading under Node does not (NaN); under --deterministic std/math.ts's
      // `numberExact` reads it on both, so the native build prints what Node
      // prints. The corpus's 94 strings hold the three targets to one answer under
      // the flag.
      fs.writeFileSync(
        at("number.ts"),
        [
          'const inputs: string[] = ["0b101", "0x1p3", "1e400", " 12 "]',
          "for (const s of inputs) {",
          "  console.log(`${s}: ${Number(s)}`)",
          "}",
          "",
        ].join("\n")
      )
      const numNative = spawnNish(
        [at("number.ts"), "-o", at("number") + path.sep, "--link", at("number-bin")],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      const numRun =
        numNative.status === 0 ? spawnSync(at("number-bin"), [], { cwd: root, encoding: "utf8" }) : numNative
      const numFlagged = spawnNish(
        [at("number.ts"), "--deterministic", "-o", at("number-d") + path.sep, "--link", at("number-d-bin")],
        { cwd: root, encoding: "utf8" }
      )
      const numFlaggedRun =
        numFlagged.status === 0
          ? spawnSync(at("number-d-bin"), [], { cwd: root, encoding: "utf8" })
          : numFlagged
      const numTs = spawnNish([at("number.ts"), "--emit-ts", at("number-ts")], {
        cwd: root,
        encoding: "utf8",
      })
      const numNode =
        numTs.status === 0
          ? spawnSync("node", [...emitTsNodeFlags, path.join(at("number-ts"), "entry.ts")], {
              cwd: root,
              encoding: "utf8",
            })
          : numTs
      check(
        "float-corpus: Number(s): native reads 0x1p3 as 8 without the flag and NaN with it, as the --emit-ts reading does",
        numRun.status === 0 &&
          numNode.status === 0 &&
          numFlaggedRun.status === 0 &&
          numRun.stdout === "0b101: NaN\n0x1p3: 8\n1e400: Infinity\n 12 : 12\n" &&
          numNode.stdout === "0b101: NaN\n0x1p3: NaN\n1e400: Infinity\n 12 : 12\n" &&
          numFlaggedRun.stdout === numNode.stdout,
        [
          `native:\n${numRun.status === 0 ? numRun.stdout : shown(numRun)}`,
          `native --deterministic:\n${numFlaggedRun.status === 0 ? numFlaggedRun.stdout : shown(numFlaggedRun)}`,
          `node:\n${numNode.status === 0 ? numNode.stdout : shown(numNode)}`,
        ].join("\n")
      )
    }

    // ---- WP50 stage 2: a wasm module imports the page's host functions --------------
    //
    // tests/host-window: WP50 stage 3's buffer windows (docs/wp50-wasm-host.md
    // §5.3). A host function lends a window of a module array: the import takes the
    // data pointer, `at` and `n`, the module checks `at + n` against the length in
    // 64 bits, and the loader hands the page a view of all memory and the absolute
    // first index. Named `host-import-window` so the `host-import` filter runs it.
    if (!only || "host-import-window".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-import-window: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-window")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of fs.readdirSync(path.join(root, "tests", "host-window"))) {
          fs.copyFileSync(path.join(root, "tests", "host-window", name), path.join(dir, name))
        }
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            at("main.ts"),
            "--target",
            "wasm32",
            "--host",
            at("host.ts"),
            "--emit-dts",
            at("main.d.ts"),
            "-o",
            at("main.ll"),
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-import-window: a program lending windows compiles for wasm32 with --host",
          compiled.status === 0,
          shown(compiled)
        )
        if (compiled.status === 0) {
          const ir = fs.readFileSync(at("main.ll"), "utf8")
          const declared = ["doubleU8", "doubleU16", "doubleU32", "doubleI32", "doubleF32"].every((name) =>
            new RegExp(`^declare void @${name}\\(i8\\*, i32, i32\\) #\\d+$`, "m").test(ir)
          )
          check(
            "host-import-window: a window is the data pointer then `at` and `n`, each an i32, in the import",
            declared && /^declare double @sumF64\(i8\*, i32, i32\) #\d+$/m.test(ir),
            ir
              .split("\n")
              .filter((line) => line.startsWith("declare"))
              .join("\n")
          )
          const body = (name) => {
            const start = ir.indexOf(`@${name}(`, ir.indexOf("define"))
            const from = ir.lastIndexOf("define", start)
            return from < 0 ? "" : ir.slice(from, ir.indexOf("\n}\n", from))
          }
          check(
            "host-import-window: `at + n` is added in i64 and held against the length, so a sum that wraps in 32 bits still panics",
            /zext i32 [^\n]+ to i64[\s\S]*add i64[\s\S]*icmp ule i64[\s\S]*ffi\.length/.test(body("past")),
            body("past")
          )
          check(
            "host-import-window: lending `0, toU32(xs.length)` is proven, so the call has no window check",
            body("whole") !== "" && !body("whole").includes("ffi.length"),
            body("whole")
          )
          const linked = wasmHostLink([at("main.ll")], ["-o", at("main.wasm"), "--profile", "wasm-host"])
          check(
            "host-import-window: the module links with --profile wasm-host",
            linked.status === 0,
            shown(linked)
          )
          const loader = fs.readFileSync(at("main.mjs"), "utf8")
          check(
            "host-import-window: the loader's adapter passes a whole-memory view, the pointer as an index plus `at`, and `n`",
            loader.includes(
              "doubleF32: (a0, a1, a2) => host_doubleF32(win().f32, (a0 >>> 2) + (a1 >>> 0), a2 >>> 0),"
            ) &&
              loader.includes(
                "doubleU8: (a0, a1, a2) => host_doubleU8(win().u8, (a0 >>> 0) + (a1 >>> 0), a2 >>> 0),"
              ) &&
              loader.includes(
                "sumF64: (a0, a1, a2) => host_sumF64(win().f64, (a0 >>> 3) + (a1 >>> 0), a2 >>> 0),"
              ) &&
              loader.includes("if (b !== windowBuffer) {"),
            loader
              .split("\n")
              .filter((line) => line.includes("win"))
              .join("\n")
          )
          if (linked.status === 0) {
            fs.writeFileSync(
              at("round-trip.mjs"),
              '// Driven by tests/run.js\'s host-import-window section: every export through the\n// loader, against the page\'s own host.ts.\nimport { readFileSync } from "node:fs"\nimport * as host from "./host.ts"\nimport { loadSync } from "./main.mjs"\n\nconst bytes = readFileSync(new URL("./main.wasm", import.meta.url))\nconst out = []\nconst m = loadSync(bytes, { host, onPanic: () => {} })\nfor (const name of ["u8s", "u16s", "u32s", "i32s", "f32s", "f64s", "whole", "stored", "stored"]) out.push(`${name} ${m[name]()}`)\nfor (const name of ["past", "wraps"]) {\n  const fresh = loadSync(bytes, { host, onPanic: () => {} })\n  try {\n    out.push(`${name} ok ${fresh[name]()}`)\n  } catch (e) {\n    out.push(`${name} ${e.constructor.name} ${e.message}`)\n  }\n}\nconsole.log(out.join("\\n"))'
            )
            const run = spawnSync(
              process.execPath,
              ["--import", TS_TRANSFORM, "--no-warnings", at("round-trip.mjs")],
              {
                cwd: dir,
                encoding: "utf8",
              }
            )
            const lines = run.stdout.split("\n")
            check(
              "host-import-window: every element type crosses, and the page's writes through a mutable window are the module's",
              run.status === 0 &&
                ["u8s 15", "u16s 15", "u32s 15", "i32s 15", "f32s 15", "f64s 5", "whole 20"].every(
                  (line, i) => lines[i] === line
                ),
              shown(run)
            )
            check(
              "host-import-window: module storage lends to a window, and the host's writes stay in storage for the next call",
              lines[7] === "stored 15" && lines[8] === "stored 40",
              shown(run)
            )
            const reach =
              "`doubleI32`: argument 2 (at) plus argument 3 (n) reaches past the end of argument 1 (xs)"
            check(
              "host-import-window: a window past the end panics before the page runs, and one whose `at + n` wraps does too",
              lines[9] !== undefined &&
                lines[9].startsWith(`past NishPanic ${reach}`) &&
                lines[10] !== undefined &&
                lines[10].startsWith(`wraps NishPanic ${reach}`),
              shown(run)
            )
          }
        }
      }
    }

    // tests/host-import/text: WP50 stage 4's strings (docs/wp50-wasm-host.md §7). A host
    // import takes a string as its UTF-8 bytes, lent for the call; an export's string
    // result is decoded by the loader before the call's arena mark is released; and
    // `nish/host/text` reads and writes text in module storage. parity.ts is the
    // formatting corpus, built native and for wasm32 and compared line for line.
    // Named `host-import-text` so the `host-import` filter runs it.
    if (!only || "host-import-text".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-import-text: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-text")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of fs.readdirSync(path.join(root, "tests", "host-import", "text"))) {
          fs.copyFileSync(path.join(root, "tests", "host-import", "text", name), path.join(dir, name))
        }
        const at = (name) => path.join(dir, name)
        const runtimeWasm = "runtime/runtime-wasm.c"
        const compiled = spawnNish(
          [
            at("main.ts"),
            "--target",
            "wasm32",
            "--host",
            at("host.ts"),
            "--emit-dts",
            at("main.d.ts"),
            "-o",
            at("out") + "/",
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-import-text: a program passing and answering strings compiles for wasm32 with --host",
          compiled.status === 0,
          shown(compiled)
        )
        if (compiled.status === 0) {
          const ir = fs.readFileSync(at("out/main.ll"), "utf8")
          check(
            "host-import-text: a string parameter of a host function is the data pointer then the byte count, each an i32",
            ir.includes("declare void @say(i8*, i32) #") &&
              ir.includes("declare i32 @measure(i8*, i32, i32) #"),
            ir
              .split("\n")
              .filter((line) => line.startsWith("declare"))
              .join("\n")
          )
          const dts = fs.readFileSync(at("main.d.ts"), "utf8")
          check(
            "host-import-text: the .d.ts declares an export's string argument and its string result as `string`",
            dts.includes("  takes(s: string): number;") &&
              dts.includes("  label(n: number): string;") &&
              !dts.includes("not exported to JS"),
            dts
          )
          const linked = wasmHostLink(
            [at("out/main.ll"), at("out/text.ll"), runtimeWasm],
            ["-o", at("main.wasm"), "--profile", "wasm-host"]
          )
          check(
            "host-import-text: the module links with --profile wasm-host",
            linked.status === 0,
            shown(linked)
          )
          const loader = fs.readFileSync(at("main.mjs"), "utf8")
          check(
            "host-import-text: the loader decodes a string argument from the pointer and byte count before the page's function sees it",
            loader.includes("say: (a0, a1) => host_say(text(a0, a1)),") &&
              loader.includes("measure: (a0, a1, a2) => host_measure(text(a0, a1), a2),"),
            loader
              .split("\n")
              .filter((line) => line.includes("text("))
              .join("\n")
          )
          if (linked.status === 0) {
            const run = spawnSync(
              process.execPath,
              ["--import", TS_TRANSFORM, "--no-warnings", at("round-trip.mjs")],
              {
                cwd: dir,
                encoding: "utf8",
              }
            )
            const lines = run.stdout.split("\n")
            check(
              "host-import-text: ASCII, a concatenation, an i32 and f64 template, 4-byte UTF-8 and the empty string reach the page as its own strings",
              run.status === 0 &&
                [
                  'say "plain ascii"',
                  'say "hello, 42!"',
                  'say "n=42 x=0.30000000000000004"',
                  'say "clef \u{1D11E} é"',
                  'say ""',
                  'measure 42 "é\u{1D11E}"',
                  "speak 3",
                ].every((line, i) => lines[i] === line),
              shown(run)
            )
            check(
              "host-import-text: an export's string result is a JS string, the empty one included, and an export takes one",
              lines[7] === 'label "#-7 é\u{1D11E}" fixed "constant" nothing "" takes 6',
              shown(run)
            )
            check(
              "host-import-text: 10,000 calls of a string export leave the arena mark and the memory size where they were",
              lines[8] === "label x10000 true mark true memory true",
              shown(run)
            )
            check(
              "host-import-text: the module's writers chain into storage the page decodes, and one that does not fit writes nothing",
              lines[9] === 'compose 11 "n=-12 x=0.5"' &&
                lines[10] === 'compose overflow -1 "n=7 x=" rest untouched true',
              shown(run)
            )
            check(
              "host-import-text: text the page writes with encodeInto, non-ASCII included, is read by the module and echoed back",
              lines[11] === 'echo 11 11 "héllo \u{1D11E}"' &&
                lines[12] === 'readBack "[héllo \u{1D11E}]" "refused" "refused" "[]"',
              shown(run)
            )
            check(
              "host-import-text: an echo that overflows its storage answers -1 and leaves the bytes untouched",
              lines[13] === "echo overflow -1 untouched true",
              shown(run)
            )
            check(
              "host-import-text: a leading U+FEFF reaches the page as text, through an import's argument and an export's result",
              lines[14] === 'say "\u{FEFF}A"' && lines[15] === 'bom "\u{FEFF}A"',
              shown(run)
            )
            check(
              "host-import-text: a -1 offset passes through every writer, and the end of the buffer takes only the empty text",
              lines[16] === "chained -1 -1 -1 16 -1 -1 untouched true",
              shown(run)
            )
            // WH-9: only the module makes a string's (p, n) or its { i64 len }
            // header, but a forged one is still read inside memory or not at all.
            // The adapter is called with pairs past the end and wrapping it, and a
            // string export is made to return a header whose count, or whose
            // address, reaches past the end; three bytes that are not UTF-8 decode
            // as U+FFFD. The forge reads the one-memory loader's own decoding of a
            // pointer into the exported memory, so it is built with --memories 1
            // (the Safari fallback), beside the two-memory module above.
            const oneDir = at("one")
            fs.mkdirSync(oneDir, { recursive: true })
            const oneCompiled = spawnNish(
              [
                at("main.ts"),
                "--target",
                "wasm32",
                "--memories",
                "1",
                "--host",
                at("host.ts"),
                "--emit-dts",
                path.join(oneDir, "main.d.ts"),
                "-o",
                path.join(oneDir, "out") + "/",
              ],
              { cwd: root, encoding: "utf8", timeout: 120000 }
            )
            const oneLinked =
              oneCompiled.status === 0
                ? wasmHostLink(
                    [path.join(oneDir, "out", "main.ll"), path.join(oneDir, "out", "text.ll"), runtimeWasm],
                    ["-o", path.join(oneDir, "main.wasm"), "--profile", "wasm-host", "--memories", "1"]
                  )
                : oneCompiled
            fs.writeFileSync(
              path.join(oneDir, "forged.mjs"),
              [
                'import { readFileSync } from "node:fs"',
                'import { loadSync } from "./main.mjs"',
                "const Real = WebAssembly.Instance",
                "let linked = null",
                "let forge = 0",
                "WebAssembly.Instance = function (module, imports) {",
                "  linked = imports",
                "  const made = new Real(module, imports)",
                "  return { exports: { ...made.exports, label: () => forge } }",
                "}",
                "const said = []",
                "const host = { say: (s) => said.push(s), measure: () => 0 }",
                "const load = () => loadSync(readFileSync(process.argv[2]), { host, onPanic: () => {} })",
                "const caught = (f) => { try { return JSON.stringify(f()) } catch (e) { return e.constructor.name } }",
                "let m = load()",
                "const size = m.memory.buffer.byteLength",
                "new Uint8Array(m.memory.buffer).set([0x68, 0xff, 0xc3], size - 3)",
                "console.log(caught(() => linked.host.say(size - 4, 8)))",
                "console.log(caught(() => linked.host.say(-16, 32)))",
                "linked.host.say(size - 3, 3)",
                "console.log(JSON.stringify(said))",
                "const header = (len) => new DataView(m.memory.buffer).setBigUint64(size - 11, len, true)",
                "forge = size - 11",
                "header(3n)",
                "console.log(caught(() => m.label(0)))",
                "header(64n)",
                "console.log(caught(() => m.label(0)))",
                "console.log(caught(() => m.fixed()))",
                "m = load()",
                "forge = -8",
                "console.log(caught(() => m.label(0)))",
                "",
              ].join("\n")
            )
            const forged =
              oneLinked.status === 0
                ? spawnSync(
                    process.execPath,
                    [path.join(oneDir, "forged.mjs"), path.join(oneDir, "main.wasm")],
                    { cwd: oneDir, encoding: "utf8", timeout: 60_000 }
                  )
                : oneLinked
            check(
              "host-import-text: WH-9: a forged string pair or header past the end of memory is a RangeError, and bytes that are not UTF-8 read as U+FFFD",
              forged.status === 0 &&
                forged.stdout ===
                  [
                    "RangeError",
                    "RangeError",
                    '["h\u{FFFD}\u{FFFD}"]',
                    '"h\u{FFFD}\u{FFFD}"',
                    "RangeError",
                    "NishPanic",
                    "RangeError",
                    "",
                  ].join("\n"),
              shown(forged)
            )
          }
        }
        // The TypeScript reading calls host.ts's own `say` and `measure`, the
        // functions the wasm page passes as `typeof import("./host")`: one signature,
        // a JS string, in both readings.
        const readingDir = at("emit-ts")
        const reading = spawnNish([at("reading.ts"), "--host", at("host.ts"), "--emit-ts", readingDir], {
          cwd: root,
          encoding: "utf8",
        })
        const readingRan =
          reading.status === 0
            ? spawnSync(
                process.execPath,
                ["--import", TS_TRANSFORM, "--no-warnings", path.join(readingDir, "entry.ts")],
                {
                  cwd: readingDir,
                  encoding: "utf8",
                }
              )
            : reading
        const readingSource =
          reading.status === 0 ? fs.readFileSync(path.join(readingDir, "reading.ts"), "utf8") : ""
        const pageDts = compiled.status === 0 ? fs.readFileSync(at("main.d.ts"), "utf8") : ""
        check(
          "host-import-text: the --emit-ts reading passes host.ts's say and measure a JS string, the signature the wasm page's import object takes",
          readingRan.status === 0 &&
            readingRan.stdout === 'say "clef \u{1D11E} é"\nmeasure 7 "é\u{1D11E}"\n3\n' &&
            readingSource.includes('import { measure, say } from "../host.ts"') &&
            pageDts.includes('export type Imports = LoadOptions & { host: typeof import("./host") };'),
          shown(readingRan)
        )
        // The parity corpus: one source, a native process and a wasm export.
        const expected = fs.readFileSync(at("parity.out"), "utf8")
        const native = spawnNish([at("parity-main.ts"), "--link", at("parity-native")], {
          cwd: root,
          encoding: "utf8",
        })
        const nativeOut =
          native.status === 0 ? spawnSync(at("parity-native"), [], { encoding: "utf8" }) : native
        check(
          "host-import-text: the parity corpus formats i32, i64, u64 and f64 natively as JS does",
          nativeOut.status === 0 && nativeOut.stdout === expected,
          shown(nativeOut)
        )
        const parityIr = spawnNish(
          [at("parity.ts"), "--target", "wasm32", "--emit-dts", at("parity.d.ts"), "-o", at("parity.ll")],
          { cwd: root, encoding: "utf8" }
        )
        const parityWasm =
          parityIr.status === 0
            ? wasmHostLink(
                [at("parity.ll"), runtimeWasm],
                ["-o", at("parity.wasm"), "--profile", "wasm-host"]
              )
            : parityIr
        const wasmOut =
          parityWasm.status === 0
            ? spawnSync(
                process.execPath,
                [
                  "--input-type=module",
                  "-e",
                  'import { readFileSync } from "node:fs"; import { loadSync } from "./parity.mjs"; process.stdout.write(loadSync(readFileSync("parity.wasm")).corpus() + "\\n")',
                ],
                { cwd: dir, encoding: "utf8" }
              )
            : parityWasm
        check(
          "host-import-text: the parity corpus formats every value in wasm byte for byte as it does natively",
          wasmOut.status === 0 && wasmOut.stdout === expected,
          shown(wasmOut)
        )
      }
    }

    // tests/host-import/numbers (#3178): `parseFloat` lowers to `nish_parse_number`,
    // which only runtime.c's strtod answered, so a wasm32 program that decodes an
    // f64 with typed JSON compiled and then failed at wasm-ld. runtime-text.c now
    // carries a freestanding, correctly rounded reader for wasm32. numbers.ts is
    // the corpus (parseFloat, Number, parseInt and a typed-JSON f64 field), built
    // native and for wasm32 and compared line for line. round-trip.mjs then decodes
    // 2000 numbers past the fast path, plus halfway points, against JSON.parse, and
    // calls the other builtins that only runtime.c gave: console.log, secureZero,
    // process.platform and process.arch. Named so the `host-import` filter runs it.
    if (!only || "host-import-wasm-parse-number".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-parse-number: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-numbers")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of fs.readdirSync(path.join(root, "tests", "host-import", "numbers"))) {
          fs.copyFileSync(path.join(root, "tests", "host-import", "numbers", name), path.join(dir, name))
        }
        const at = (name) => path.join(dir, name)
        const limit = { cwd: root, encoding: "utf8", timeout: 300000 }
        const compiled = spawnNish(
          [at("main.ts"), "--target", "wasm32", "--emit-dts", at("main.d.ts"), "-o", at("out") + "/"],
          limit
        )
        check(
          "wasm-parse-number: a typed-JSON program with an f64 field compiles for wasm32",
          compiled.status === 0,
          shown(compiled)
        )
        const lls =
          compiled.status === 0
            ? fs
                .readdirSync(at("out"))
                .filter((name) => name.endsWith(".ll"))
                .map((name) => at(`out/${name}`))
            : []
        const linked =
          compiled.status === 0
            ? spawnSync(
                "bash",
                [
                  "scripts/build.sh",
                  ...lls,
                  "runtime/runtime-wasm.c",
                  "-o",
                  at("main.wasm"),
                  "--profile",
                  "wasm-host",
                ],
                limit
              )
            : compiled
        check(
          "wasm-parse-number: it links for wasm-host, nish_parse_number, nish_print, nish_wipe, nish_platform and nish_arch all defined",
          linked.status === 0,
          shown(linked)
        )
        const native = spawnNish([at("parity-main.ts"), "--link", at("parity-native")], limit)
        const nativeOut =
          native.status === 0
            ? spawnSync(at("parity-native"), [], { encoding: "utf8", timeout: 60000 })
            : native
        check(
          "wasm-parse-number: the corpus runs natively",
          nativeOut.status === 0 && nativeOut.stdout.split("\n").length > 70,
          shown(nativeOut)
        )
        const run =
          linked.status === 0
            ? spawnSync(process.execPath, ["--import", TS_TRANSFORM, "--no-warnings", at("round-trip.mjs")], {
                cwd: dir,
                encoding: "utf8",
                timeout: 120000,
              })
            : linked
        const lines = run.status === 0 ? run.stdout.split("\n") : []
        const corpusLines =
          nativeOut.status === 0 ? nativeOut.stdout.split("\n").filter((line) => line !== "") : []
        check(
          "wasm-parse-number: parseFloat, Number, parseInt and a typed-JSON f64 answer in wasm bit for bit as natively",
          corpusLines.length > 0 && lines.slice(0, corpusLines.length).join("\n") === corpusLines.join("\n"),
          shown(run)
        )
        const slow = lines.find((line) => line.startsWith("slow ")) ?? ""
        const slowCount = Number(slow.split(" ")[1])
        check(
          "wasm-parse-number: 2000 slow-path numbers and the halfway points read in wasm as JSON.parse reads them",
          slowCount >= 2000 && slow.endsWith(" wrong []"),
          shown(run)
        )
        check(
          "wasm-parse-number: process.platform and process.arch answer `unknown`, secureZero zeroes, console.log returns",
          lines.includes("where unknown unknown wiped 0 logs 7"),
          shown(run)
        )
      }
    }

    // tests/host-import holds a host module with one function per kind of value that
    // crosses, a program that calls each, an entry for `--emit-ts`, and three pages
    // for tsc. Compiled with `--host`, each host function is a `declare` with the wasm
    // import attributes, the link keeps it as an import from module `host`, and the
    // loader passes the host function through as it stands unless a value converts.
    // The round trip runs the page's real TypeScript under Node, and so does the
    // `--emit-ts` reading, which keeps the import. The refusals are tests/wordings cases.
    if (!only || "host-import".includes(only)) {
      // What the compile alone answers, no wasm tools needed: a call into the page
      // reaches `ffi`, so a policy that denies it refuses the program, the report
      // names the call, and the program is not deterministic.
      {
        const hostDir = path.join(root, "tests", "host-import")
        const program = [
          path.join(hostDir, "main.ts"),
          "--target",
          "wasm32",
          "--host",
          path.join(hostDir, "host.ts"),
        ]
        const scratch = path.join(buildDir, "host-import-policy")
        fs.rmSync(scratch, { recursive: true, force: true })
        fs.mkdirSync(scratch, { recursive: true })
        const denied = spawnNish([...program, "--deny", "ffi", "-o", path.join(scratch, "denied.ll")], {
          cwd: root,
          encoding: "utf8",
        })
        check(
          "host-import: --deny ffi refuses a call into the page's host module, naming the call",
          denied.status === 1 &&
            denied.stderr.includes(
              "`rI32` reaches `ffi`, which the capability policy does not grant (`--deny ffi`)"
            ) &&
            denied.stderr.includes("calls hI32"),
          shown(denied)
        )
        const report = path.join(scratch, "caps.json")
        const capsRun = spawnNish(
          [...program, "--emit-capabilities", report, "-o", path.join(scratch, "caps.ll")],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const caps = capsRun.status === 0 ? JSON.parse(fs.readFileSync(report, "utf8")) : null
        const callers =
          caps === null
            ? []
            : caps.packages.flatMap((p) =>
                p.modules.filter((m) => m.path === "main.ts").flatMap((m) => m.functions)
              )
        const rI32 = callers.find((f) => f.name === "rI32")
        check(
          "host-import: --emit-capabilities names ffi for a host call, with the call as its witness, and the program is not deterministic",
          caps !== null &&
            caps.deterministic === false &&
            caps.capabilities.includes("ffi") &&
            rI32 !== undefined &&
            rI32.capabilities.includes("ffi") &&
            rI32.witnesses.ffi.some((w) => w.calls === "hI32"),
          capsRun.status === 0 ? JSON.stringify(rI32) : shown(capsRun)
        )

        // The reader: a byte order mark an editor saved keeps the first export,
        // and a brace in a type parameter's constraint is a type, not a body, so
        // the parser refuses it and quotes the page's own text: the body on the
        // same line, which the parse saw blanked, included.
        const read = (name, hostSource) => {
          fs.writeFileSync(path.join(scratch, `${name}.host.ts`), hostSource)
          fs.writeFileSync(
            path.join(scratch, `${name}.ts`),
            `import { first } from "./${name}.host"\nexport const f = (): i32 => {\n  return first(1)\n};\n`
          )
          return spawnNish(
            [
              path.join(scratch, `${name}.ts`),
              "--target",
              "wasm32",
              "--host",
              path.join(scratch, `${name}.host.ts`),
              "-o",
              path.join(scratch, `${name}.ll`),
            ],
            { cwd: root, encoding: "utf8" }
          )
        }
        const marked = read("bom", "\uFEFFexport const first = (x: i32): i32 => x\n")
        check(
          "host-import: a host module that starts with a byte order mark keeps its first export",
          marked.status === 0,
          shown(marked)
        )
        const braced = read(
          "constraint",
          "export const first = <T extends { id: i32 }>(x: T): T => { return x }\n"
        )
        check(
          "host-import: a brace in a host function's type parameter is read as a type, and the parser's refusal quotes the page's text",
          braced.status === 1 &&
            braced.stderr.includes(
              "constraint.host.ts:1:33: syntax error: expected a type name, found `{`"
            ) &&
            braced.stderr.includes("export const first = <T extends { id: i32 }>(x: T): T => { return x }"),
          shown(braced)
        )

        // The build reads only the host exports a Nish module imports: a page's file
        // may export what the page alone calls, in types no wasm import carries.
        const object = read(
          "object",
          "export const area = (r: { w: i32 }): i32 => r.w\nexport const first = (x: i32): i32 => x\n"
        )
        check(
          "host-import: an object type in a host export the program does not import refuses nothing",
          object.status === 0 &&
            fs.readFileSync(path.join(scratch, "object.ll"), "utf8").includes("declare i32 @first(i32)"),
          shown(object)
        )
        // An exported arrow is read from its tokens alone, so each spelling whose
        // signature or end the scan could misplace is compiled: the program
        // imports `first`, and the line after it is the page's own.
        for (const [name, what, source] of [
          [
            "arrow-block",
            "a block body, whose own `export` is a property's name",
            "export const first = (x: i32): i32 => {\n  const o = { export: 1 }\n  return x + o.export\n}\n",
          ],
          [
            "arrow-generic",
            "a type parameter list beside it",
            "export const same = <T>(x: T): T => x\nexport const first = (x: i32): i32 => x\n",
          ],
          [
            "arrow-line",
            "two on one line",
            "export const other = (x: i32): i32 => x; export const first = (x: i32): i32 => x\n",
          ],
          [
            "arrow-no-semicolon",
            "a concise body over three lines, with no semicolon",
            "export const other = (x: i32): i32 =>\n  x +\n  1\nexport const first = (x: i32): i32 => x\n",
          ],
          [
            "arrow-value",
            "an exported value beside it, which is not read",
            "export const size = { w: 1 }\nexport const first = (x: i32): i32 => x\n",
          ],
          [
            "arrow-object",
            "an object type in an arrow the program does not import",
            "export const area = (r: { w: i32 }): i32 => r.w\nexport const first = (x: i32): i32 => x\n",
          ],
        ]) {
          const arrow = read(name, source)
          check(
            `host-import: an exported arrow is read: ${what}`,
            arrow.status === 0 &&
              fs.readFileSync(path.join(scratch, `${name}.ll`), "utf8").includes("declare i32 @first(i32)"),
            shown(arrow)
          )
        }
        for (const [name, what, source, expected] of [
          [
            "arrow-param",
            "an object type in a parameter",
            "export const first = (x: { w: i32 }): i32 => 1\n",
            "arrow-param.host.ts:1:26: error: A parameter of host function `first` is an object type",
          ],
          [
            "arrow-result",
            "an object type in the result",
            "export const first = (x: i32): { w: i32 } => ({ w: x })\n",
            "arrow-result.host.ts:1:32: error: The result of host function `first` is an object type",
          ],
          [
            "arrow-callback",
            "a function type in the result, whose `=>` is not the arrow's",
            "export const first = (x: i32): (y: i32) => i32 => (y) => x + y\n",
            "arrow-callback.host.ts:1:32: error: The result of host function `first` is a function type",
          ],
          [
            "arrow-async",
            "`async`",
            "export const first = async (x: i32): Promise<i32> => x\n",
            "arrow-async.host.ts:1:38: error: Host function `first` returns a `Promise`",
          ],
          [
            "arrow-shift",
            "a type parameter list that ends in `>>`",
            "export const first = <T extends Array<i32>>(x: T): T => x\n",
            "Host function `first` is generic",
          ],
          [
            "arrow-shift-unsigned",
            "a type parameter list that ends in `>>>`",
            "export const first = <T extends Array<Array<i32>>>(x: T): T => x\n",
            "Host function `first` is generic",
          ],
          [
            "arrow-none",
            "a parameter list with no parentheses",
            "export const first = x => (y: i32): i32 => y\n",
            "has no exported function `first`",
          ],
          [
            "arrow-async-call",
            "a call of a function named `async`",
            "export const first = async(1)\nexport const second = (x: i32): i32 => x\n",
            "has no exported function `first`",
          ],
        ]) {
          const arrow = read(name, source)
          check(
            `host-import: an exported arrow is refused as a function is: ${what}`,
            arrow.status === 1 && arrow.stderr.includes(expected),
            shown(arrow)
          )
        }
        // A `function` export is read by a scan of its own (`keepFunction`), which
        // no arrow above reaches.
        // nish-function: the host reader's `function` scan is the subject
        for (const [name, what, source] of [
          [
            "function-object",
            "an object type in one the program does not import",
            "export function area(r: { w: i32 }): i32 { return r.w }\nexport function first(x: i32): i32 { return x }\n",
          ],
          [
            "function-overload",
            "an overload signature, which is not read",
            "export function first(x: string): i32;\nexport function first(x: i32): i32 { return x }\n",
          ],
        ]) {
          const declared = read(name, source)
          check(
            `host-import: an exported function is read: ${what}`,
            declared.status === 0 &&
              fs.readFileSync(path.join(scratch, `${name}.ll`), "utf8").includes("declare i32 @first(i32)"),
            shown(declared)
          )
        }
        // nish-function: the host reader's `function` scan is the subject
        for (const [name, what, source, expected] of [
          [
            "function-param",
            "an object type in a parameter",
            "export function first(x: { w: i32 }): i32 { return 1 }\n",
            "function-param.host.ts:1:26: error: A parameter of host function `first` is an object type",
          ],
          [
            "function-result",
            "an object type in the result",
            "export function first(x: i32): { w: i32 } { return { w: x } }\n",
            "function-result.host.ts:1:32: error: The result of host function `first` is an object type",
          ],
          [
            "function-both",
            "an object type in a parameter and in the result, the first one named",
            "export function first(x: { w: i32 }): { w: i32 } { return x }\n",
            "function-both.host.ts:1:26: error: A parameter of host function `first` is an object type",
          ],
          [
            "function-pattern",
            "a destructured rest parameter, whose `{` follows no type token",
            "export function first(...{ w }: i32[]): i32 { return 1 }\n",
            "function-pattern.host.ts:1:26: error: A parameter of host function `first` is an object type",
          ],
          [
            "function-async",
            "`async`",
            "export async function first(x: i32): Promise<i32> { return x }\n",
            "function-async.host.ts:1:38: error: Host function `first` returns a `Promise`",
          ],
          [
            "function-async-param",
            "`async`, with an object type in a parameter",
            "export async function first(x: { w: i32 }): Promise<i32> { return 1 }\n",
            "function-async-param.host.ts:1:32: error: A parameter of host function `first` is an object type",
          ],
          [
            "function-constraint",
            "a brace in a type parameter, which is the parser's to refuse",
            "export function first<T extends { id: i32 }>(x: T): T { return x }\n",
            "function-constraint.host.ts:1:33: syntax error: expected a type name, found `{`",
          ],
        ]) {
          const declared = read(name, source)
          check(
            `host-import: an exported function is refused: ${what}`,
            declared.status === 1 &&
              declared.stderr.includes(expected) &&
              declared.stderr.split("host function `first`").length <= 2,
            shown(declared)
          )
        }
        const counterDir = path.join(hostDir, "unimported")
        const counter = (entry) =>
          spawnNish(
            [
              path.join(counterDir, entry),
              "--target",
              "wasm32",
              "--host",
              path.join(counterDir, "counter.ts"),
              "-o",
              path.join(scratch, `counter-${entry.replace(".ts", ".ll")}`),
            ],
            { cwd: root, encoding: "utf8" }
          )
        const counted = counter("main.ts")
        const countedIr =
          counted.status === 0 ? fs.readFileSync(path.join(scratch, "counter-main.ll"), "utf8") : ""
        check(
          "host-import: create-vite's counter.ts beside an imported function compiles, and only the import is declared",
          counted.status === 0 &&
            countedIr.includes("declare i32 @first(i32)") &&
            !countedIr.includes("setupCounter"),
          shown(counted)
        )
        const takes = counter("takes.ts")
        check(
          "host-import: importing counter.ts's setupCounter refuses its element where counter.ts writes it (NL2661)",
          takes.status === 1 &&
            takes.stderr.includes(
              "counter.ts:4:39: error: Parameter `element` of host function `setupCounter` is `HTMLElement`, and only a scalar"
            ),
          shown(takes)
        )

        // The page's bodies are its own TypeScript, which the build never reads.
        const bodiesDir = path.join(hostDir, "bodies")
        const bodies = spawnNish(
          [
            path.join(bodiesDir, "main.ts"),
            "--target",
            "wasm32",
            "--host",
            path.join(bodiesDir, "host.ts"),
            "-o",
            path.join(scratch, "bodies.ll"),
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-import: a host module whose bodies use the DOM, closures, a class and async compiles",
          bodies.status === 0 &&
            fs.readFileSync(path.join(scratch, "bodies.ll"), "utf8").includes("declare i32 @bump(i32)"),
          shown(bodies)
        )

        // tsc reads the entry's import of a host module as TypeScript: a host
        // export the entry imports, dropped from the page's file, fails the entry.
        const dropDir = path.join(scratch, "dropped")
        fs.mkdirSync(dropDir, { recursive: true })
        fs.writeFileSync(
          path.join(dropDir, "main.ts"),
          [
            'import type { i32, u16 } from "nish"',
            'import { hI32, hU16 } from "./host"',
            "export const rI32 = (x: i32): i32 => {",
            "  return hI32(x)",
            "};",
            "export const rU16 = (x: u16): u16 => {",
            "  return hU16(x)",
            "};",
            "",
          ].join("\n")
        )
        const hostText = fs.readFileSync(path.join(hostDir, "host.ts"), "utf8")
        const typeCheckEntry = (name, text) => {
          fs.writeFileSync(path.join(dropDir, "host.ts"), text)
          const config = path.join(dropDir, `tsconfig.${name}.json`)
          fs.writeFileSync(
            config,
            JSON.stringify({
              extends: path.join(root, "tsconfig.json"),
              compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
              include: [],
              files: [
                path.join(root, "runtime", "nish.d.ts"),
                path.join(dropDir, "host.ts"),
                path.join(dropDir, "main.ts"),
              ],
            })
          )
          return typeCheckProject(config, root)
        }
        const whole = typeCheckEntry("whole", hostText)
        check(
          "host-import: the entry and its host module type-check under tsc --strict",
          whole.ok,
          whole.output
        )
        const dropped = typeCheckEntry(
          "dropped",
          hostText.replace("export const hU16 = (x: u16): u16 => x + 70000;\n", "")
        )
        check(
          "host-import: tsc fails the entry when the host module drops an export it imports (TS2305)",
          !dropped.ok && /main\.ts.*TS2305.*hU16/.test(dropped.output),
          dropped.output
        )

        // A program with no host module is compiled as it was before host modules:
        // its native and wasm32 IR are these bytes (the .d.ts, the loader and both
        // profiles' .wasm are held below, against WASM_PLAIN_DIGESTS). examples-strict S3
        // (#2385) moved both: add and arrays answer their overflows instead of panicking.
        // #3293 moved both native pins: `add` and `sumI32` return a word-sized
        // Result as its arms in a plain native build; wasm32 keeps the packed word.
        // A page module names its exports on a `; nish.exports` line, which the wasm32 pins hold.
        for (const [src, native, wasm32] of [
          [
            "examples/add.ts",
            "9b50150967cae80705f25f46c41f23ad6429430123fee4812b3bd99fe0a60e16",
            "3bb92022a214c353e8fa5166c0c4d98ef35c7c6dc95781f6a72f34e349b54ded",
          ],
          [
            "examples/arrays.ts",
            "7a55114aa992119f79b08986ee0ea21e95b99fa57550ee8565d7c703b0a4d3e4",
            "520cd4886623b39b947e919a944ebaabbbaefa0c41de77b78b2b17b56e20c723",
          ],
        ]) {
          const stem = path.basename(src, ".ts")
          const got = [[], ["--target", "wasm32", "--memories", "1"]].map((flags, i) => {
            const out = path.join(scratch, `${stem}.${i === 0 ? "native" : "wasm32"}.ll`)
            const r = spawnNish([src, ...flags, "-o", out], {
              cwd: root,
              encoding: "utf8",
            })
            return r.status === 0
              ? crypto.createHash("sha256").update(fs.readFileSync(out)).digest("hex")
              : shown(r)
          })
          check(
            `host-import: ${src}, with no host module, compiles to main's native and wasm32 IR`,
            got[0] === native && got[1] === wasm32,
            `native ${got[0]}\nwasm32 ${got[1]}`
          )
        }
      }
      const why = wasmHostTools()
      if (why !== null) {
        skip(`host-import: ${why}`)
      } else {
        const dir = path.join(buildDir, "host-import")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        // text/ is WP50 stage 4's own fixture set, copied by the host-import-text section.
        for (const entry of fs.readdirSync(path.join(root, "tests", "host-import"), {
          withFileTypes: true,
        })) {
          if (entry.isFile()) {
            fs.copyFileSync(path.join(root, "tests", "host-import", entry.name), path.join(dir, entry.name))
          }
        }
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            at("main.ts"),
            "--target",
            "wasm32",
            "--host",
            at("host.ts"),
            "--emit-dts",
            at("main.d.ts"),
            "-o",
            at("main.ll"),
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "host-import: a program importing a host module compiles for wasm32 with --host",
          compiled.status === 0,
          shown(compiled)
        )
        if (compiled.status === 0) {
          const ir = fs.readFileSync(at("main.ll"), "utf8")
          // Each host function is a declaration whose attributes name module `host`
          // and the function: the import clang's wasm backend writes. An unsigned
          // narrow width is `zeroext`, as a C declaration of it would be.
          const declared = [
            ["hI32", "i32 @hI32(i32)"],
            ["hU8", "zeroext i8 @hU8(i8 zeroext)"],
            ["hU16", "zeroext i16 @hU16(i16 zeroext)"],
            ["hU32", "i32 @hU32(i32)"],
            ["hF32", "float @hF32(float)"],
            ["hF64", "double @hF64(double)"],
            ["hBool", "zeroext i1 @hBool(i1 zeroext)"],
            ["hI64", "i64 @hI64(i64)"],
            ["hU64", "i64 @hU64(i64)"],
            ["hPercent", "i32 @hPercent(i32)"],
            ["hNext", "i32 @hNext(i32)"],
            ["hCanvas", "i32 @hCanvas(i32)"],
            ["hSame", "i32 @hSame(i32)"],
          ]
          const missing = declared.filter(([name, signature]) => {
            const line = new RegExp(`^declare ${signature.replace(/[()]/g, "\\$&")} #(\\d+)$`, "m").exec(ir)
            return (
              line === null ||
              !ir.includes(
                `attributes #${line[1]} = { "wasm-import-module"="host" "wasm-import-name"="${name}" }`
              )
            )
          })
          check(
            'host-import: each host function is a declare carrying wasm-import-module "host" and its own name',
            missing.length === 0,
            `not declared as expected: ${missing.map(([name]) => name).join(", ")}`
          )
          const assembled = spawnSync("llvm-as", [at("main.ll"), "-o", at("main.bc")], { encoding: "utf8" })
          check("host-import: llvm-as accepts the IR", assembled.status === 0, shown(assembled))

          const linked = wasmHostLink([at("main.ll")], ["-o", at("main.wasm"), "--profile", "wasm-host"])
          check("host-import: the module links with --profile wasm-host", linked.status === 0, shown(linked))
          if (linked.status === 0) {
            const imports = WebAssembly.Module.imports(
              new WebAssembly.Module(fs.readFileSync(at("main.wasm")))
            )
            const wanted = declared.map(([name]) => name).sort()
            const got = imports
              .filter((i) => i.module === "host" && i.kind === "function")
              .map((i) => i.name)
              .sort()
            check(
              "host-import: the linked module imports each host function from module `host`, and nothing else from it",
              JSON.stringify(got) === JSON.stringify(wanted) &&
                imports.every((i) => i.module !== "host" || i.kind === "function"),
              JSON.stringify(imports)
            )

            // The page's own host.ts, under Node's type stripping plus the enum
            // transform, through the loader --emit-dts wrote: each value crosses
            // both ways, and each conversion shows where the plain function would
            // be wrong (u8 300 + 10, a u32 of 2^32 - 1, a boolean, a u64 past 2^63).
            fs.writeFileSync(
              at("round-trip.mjs"),
              [
                'import { readFileSync } from "node:fs"',
                'import * as host from "./host.ts"',
                'import { loadSync } from "./main.mjs"',
                'const m = loadSync(readFileSync(new URL("./main.wasm", import.meta.url)), { host })',
                "const out = [m.rI32(21), m.rU8(10), m.rU16(10), m.rU32(0xffffffff), m.rF32(1.5), m.rF64(2),",
                "  m.rBool(true), m.rBool(false), m.rI64(-5n), m.rU64(2n ** 63n), m.rPercent(42),",
                "  m.rNext(true), m.rNext(false), m.rCanvas(4), m.rCanvas(5), m.sameCanvas(2)]",
                'console.log(out.map(String).join(" "))',
                "let refused = ''",
                "try { m.rPercent(101) } catch (e) { refused = e.constructor.name + ': ' + e.message }",
                "console.log(refused)",
              ].join("\n")
            )
            const run = spawnSync(
              process.execPath,
              ["--import", TS_TRANSFORM, "--no-warnings", at("round-trip.mjs")],
              {
                cwd: dir,
                encoding: "utf8",
              }
            )
            const [values, refusal] = run.stdout.split("\n")
            check(
              "host-import: every kind round-trips through the loader to the page's host.ts and back",
              run.status === 0 && values === "42 54 4474 0 3 0.5 0 1 -6 9223372036854775809 42 1 0 1 2 1",
              shown(run)
            )
            check(
              "host-import: a host result outside its declared range is refused on the way into wasm",
              refusal !== undefined && refusal.startsWith("RangeError") && refusal.includes("host.hPercent"),
              shown(run)
            )
          }

          // Converting nothing costs nothing: a function whose values all cross as
          // they stand is the page's own, with no wrapper around it.
          const loader = fs.readFileSync(at("main.mjs"), "utf8")
          const byReference = ["hI32", "hF32", "hF64", "hI64", "hNext", "hCanvas", "hSame"]
          const wrapped = byReference.filter((name) => !loader.includes(`      ${name}: hostFn("${name}"),`))
          check(
            "host-import: the loader passes a host function whose values all cross as they stand by reference",
            wrapped.length === 0 && loader.includes("hU32: (a0) => host_hU32(a0 >>> 0),"),
            `wrapped: ${wrapped.join(", ")}`
          )

          // The page's tsc: the host module is the `Imports` the loader declares as
          // it stands; one short of a function is not, and a handle of one kind
          // where another is declared is refused as nish refuses it.
          // The page sees the module through main.d.ts alone, so it is checked in
          // a directory without main.ts, and with the DOM library a page has.
          const pageDir = at("page")
          fs.mkdirSync(pageDir)
          for (const name of ["host.ts", "main.d.ts", "page.ts", "page-missing.ts", "page-kinds.ts"]) {
            fs.copyFileSync(at(name), path.join(pageDir, name))
          }
          const typeCheckPage = (name, files) => {
            const config = path.join(pageDir, `tsconfig.${name}.json`)
            fs.writeFileSync(
              config,
              JSON.stringify({
                extends: path.join(root, "tsconfig.json"),
                // A page has the DOM, whose `crypto` runtime/nish.d.ts redeclares
                // for Nish programs; create-vite's skipLibCheck is how a page has both.
                compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
                include: [],
                files: [path.join(root, "runtime", "nish.d.ts"), ...files.map((f) => path.join(pageDir, f))],
              })
            )
            return typeCheckProject(config, root)
          }
          const page = typeCheckPage("page", ["host.ts", "main.d.ts", "page.ts"])
          check(
            "host-import: the host module and a page loading the program through main.d.ts type-check under tsc --strict",
            page.ok,
            page.output
          )
          const short = typeCheckPage("missing", ["host.ts", "main.d.ts", "page-missing.ts"])
          check(
            "host-import: tsc refuses an import object missing one of the host module's functions",
            !short.ok && /page-missing\.ts.*TS2739|is missing the following properties/.test(short.output),
            short.output
          )
          const kinds = typeCheckPage("kinds", ["host.ts", "main.d.ts", "page-kinds.ts"])
          check(
            "host-import: tsc refuses a handle of one kind where a host function takes another",
            !kinds.ok && kinds.output.includes("page-kinds.ts") && kinds.output.includes('"socket"'),
            kinds.output
          )
        }

        // The TypeScript reading keeps the import, from where the host module is,
        // so under Node it calls the page's own functions.
        const emitted = at("emit-ts")
        const reading = spawnNish([at("reading.ts"), "--host", at("host.ts"), "--emit-ts", emitted], {
          cwd: root,
          encoding: "utf8",
        })
        const ran =
          reading.status === 0
            ? spawnSync(
                process.execPath,
                ["--import", TS_TRANSFORM, "--no-warnings", path.join(emitted, "entry.ts")],
                {
                  cwd: emitted,
                  encoding: "utf8",
                }
              )
            : reading
        check(
          "host-import: the --emit-ts reading imports the host module and calls its real functions under Node",
          ran.status === 0 && ran.stdout.trim() === "42 0.5",
          shown(ran)
        )

        // The reading declares its own `HostHandle`; tsc takes a handle it starts
        // at `0` and hands to the page's host function only if that is the type
        // runtime/nish.d.ts gives the page's.
        const handleDir = at("emit-ts-handle")
        const handleReading = spawnNish(
          [at("reading-handle.ts"), "--host", at("host.ts"), "--emit-ts", handleDir],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        const readingTsc = (name, files, options = {}) => {
          const config = path.join(handleDir, `tsconfig.${name}.json`)
          fs.writeFileSync(
            config,
            JSON.stringify({
              extends: path.join(root, "tsconfig.json"),
              // The reading imports the host module by its `.ts` path, as Node runs it.
              compilerOptions: {
                lib: ["ES2022", "DOM"],
                skipLibCheck: true,
                allowImportingTsExtensions: true,
                ...options,
              },
              include: [],
              files: [path.join(root, "runtime", "nish.d.ts"), ...files],
            })
          )
          return typeCheckProject(config, root)
        }
        const handleTsc =
          handleReading.status === 0
            ? readingTsc("handle", [at("host.ts"), path.join(handleDir, "reading-handle.ts")])
            : { ok: false, output: shown(handleReading) }
        check(
          "host-import: tsc takes the --emit-ts reading's HostHandle, started at 0, where the page's host function takes one",
          handleTsc.ok,
          handleTsc.output
        )

        // The other direction: what nish refuses, tsc refuses too, through the
        // reading's own `HostHandle`. The probe is plain TypeScript, which nish
        // never compiles, and each of its last three lines is one refusal.
        const probe = path.join(handleDir, "probe.ts")
        fs.writeFileSync(
          probe,
          [
            'import type { Canvas, Socket } from "./reading-handle.ts"',
            `import { hSame } from ${JSON.stringify(at("host.ts"))}`,
            "declare const n: number",
            "declare const s: Socket",
            "export const five: Canvas = 5",
            "export const plain: Canvas = n",
            "export const other: Canvas = hSame(s)",
            "",
          ].join("\n")
        )
        const probeTsc =
          handleReading.status === 0
            ? readingTsc("probe", [at("host.ts"), path.join(handleDir, "reading-handle.ts"), probe])
            : { ok: false, output: shown(handleReading) }
        const refusedAt = [...probeTsc.output.matchAll(/(\S+)\((\d+),\d+\): error (TS\d+)/g)].map(
          (m) => `${path.basename(m[1])}:${m[2]}:${m[3]}`
        )
        check(
          "host-import: tsc refuses, through the --emit-ts reading's HostHandle, a 5, a plain number and a handle of another kind where a handle is wanted",
          !probeTsc.ok && refusedAt.join(" ") === "probe.ts:5:TS2322 probe.ts:6:TS2322 probe.ts:7:TS2345",
          probeTsc.output
        )

        // A reading with no import or export is a script to a tsc without
        // `moduleDetection: "force"`, so its alias would be global and meet
        // runtime/nish.d.ts's own `HostHandle` (TS2300), unless it says `export {}`.
        const scriptDir = at("emit-ts-script")
        const scriptReading = spawnNish([at("reading-script.ts"), "--emit-ts", scriptDir], {
          cwd: root,
          encoding: "utf8",
        })
        const scriptTsc =
          scriptReading.status === 0
            ? readingTsc("script", [path.join(scriptDir, "reading-script.ts")], { moduleDetection: "legacy" })
            : { ok: false, output: shown(scriptReading) }
        check(
          "host-import: tsc without moduleDetection force takes an --emit-ts reading of a script that spells HostHandle beside runtime/nish.d.ts",
          scriptTsc.ok,
          scriptTsc.output
        )
        // A module is already a module to tsc, so its reading gets no `export {}`.
        const handleText =
          handleReading.status === 0 ? fs.readFileSync(path.join(handleDir, "reading-handle.ts"), "utf8") : ""
        check(
          "host-import: an --emit-ts reading of a module that spells HostHandle gets no export {}",
          handleText.includes("type HostHandle<") && !/^export \{\}/m.test(handleText),
          handleText || shown(handleReading)
        )

        // The three spellings of the brand, runtime/nish.d.ts's global and `"nish"`
        // module ones and the alias a reading carries, are one type only while they
        // are spelled alike: tsc compares them structurally.
        const brandOf = (text) =>
          [...text.matchAll(/^\s*(?:export )?type HostHandle<K extends string> = (.*?);?$/gm)].map(
            (m) => m[1]
          )
        const brands = [
          ...brandOf(fs.readFileSync(path.join(root, "runtime", "nish.d.ts"), "utf8")),
          ...brandOf(handleText),
        ]
        check(
          "host-import: runtime/nish.d.ts's two HostHandle declarations and the --emit-ts reading's alias spell one brand",
          brands.length === 3 && new Set(brands).size === 1,
          brands.join("\n")
        )

        // A package's `nish.host` names its host modules with no `--host`: the
        // program compiles, links and loads with the page's file as `host`, and
        // nish/vite, which passes no `host` option here, imports that file too.
        const route = path.join(dir, "route")
        fs.cpSync(path.join(root, "tests", "host-import", "route"), route, { recursive: true })
        const routed = spawnNish(
          [
            path.join(route, "main.ts"),
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(route, "main.d.ts"),
            "-o",
            path.join(route, "main.ll"),
          ],
          { cwd: root, encoding: "utf8" }
        )
        const routedLink =
          routed.status === 0
            ? wasmHostLink(
                [path.join(route, "main.ll")],
                ["-o", path.join(route, "main.wasm"), "--profile", "wasm-host"]
              )
            : routed
        let routedRun = routedLink
        if (routedLink.status === 0) {
          fs.writeFileSync(
            path.join(route, "run.mjs"),
            [
              'import { readFileSync } from "node:fs"',
              'import * as host from "./src/host.ts"',
              'import { loadSync } from "./main.mjs"',
              'console.log(loadSync(readFileSync(new URL("./main.wasm", import.meta.url)), { host }).quad(5))',
            ].join("\n")
          )
          routedRun = spawnSync(process.execPath, ["--no-warnings", path.join(route, "run.mjs")], {
            cwd: route,
            encoding: "utf8",
          })
        }
        check(
          "host-import: a host module package.json's nish.host names compiles, links and loads as `host` with no --host",
          routedRun.status === 0 && routedRun.stdout.trim() === "21",
          shown(routedRun)
        )
        const { default: nishVite } = await import("nish/vite")
        const routePlugin = nishVite({ compiler: NISH, entries: ["main.ts"] })
        routePlugin.configResolved({ root: route, command: "build", cacheDir: path.join(route, ".cache") })
        let routeCode = null
        let routeFailure = ""
        try {
          const id = await routePlugin.resolveId("./main.ts", path.join(route, "index.html"))
          routeCode = typeof id === "string" ? await routePlugin.load(id) : null
        } catch (e) {
          routeFailure = String(e.stderr ?? e)
        }
        let routeQuad = null
        if (typeof routeCode === "string") {
          const generated = path.join(route, "generated.mjs")
          fs.writeFileSync(generated, routeCode)
          try {
            routeQuad = (await import(pathToFileURL(generated).href)).quad(5)
          } catch (e) {
            routeFailure = String(e)
          }
        }
        check(
          "host-import: nish/vite imports the host module package.json's nish.host names and passes it as `host`",
          typeof routeCode === "string" &&
            routeCode.includes(
              `import * as __nishHost0 from ${JSON.stringify(path.join(route, "src", "host.ts"))};`
            ) &&
            routeQuad === 21,
          `${routeFailure}\n${routeCode}`
        )

        // The rest of a program with no host module's bytes: its .d.ts and loader,
        // and on linux-x64 (where wasm-size measures them) its .wasm under each
        // profile, are main's (WASM_PLAIN_DIGESTS).
        const plainDir = path.join(dir, "plain")
        const wasmBytes = `${process.platform}-${process.arch}` === "linux-x64"
        for (const src of ["examples/add.ts", "examples/arrays.ts"]) {
          const stem = path.basename(src, ".ts")
          const digests = WASM_PLAIN_DIGESTS.find((row) => row.src === src)
          const { runtime } = WASM_HOST_SIZE_BUDGETS.find((row) => row.src === src)
          // main's digests are of the one-memory module, which --memories 1 keeps.
          const ll = wasmHostCompile(plainDir, stem, ["--memories", "1"])
          const linkAs = (out, profile) =>
            ll === null
              ? { status: 1, stdout: "", stderr: "compile failed" }
              : wasmHostLink(runtime ? [ll, "runtime/runtime-wasm.c"] : [ll], [
                  "-o",
                  path.join(plainDir, out),
                  "--profile",
                  profile,
                  "--memories",
                  "1",
                ])
          const digest = (file) =>
            fs.existsSync(path.join(plainDir, file))
              ? crypto
                  .createHash("sha256")
                  .update(fs.readFileSync(path.join(plainDir, file)))
                  .digest("hex")
              : "missing"
          const got = { dts: digest(`${stem}.d.ts`), loader: digest(`${stem}.mjs`) }
          if (wasmBytes) {
            const plain = linkAs(`${stem}.plain.wasm`, "wasm")
            const hosted = linkAs(`${stem}.wasm`, "wasm-host")
            got.wasm = plain.status === 0 ? digest(`${stem}.plain.wasm`) : shown(plain)
            got.host = hosted.status === 0 ? digest(`${stem}.wasm`) : shown(hosted)
          } else {
            skip(
              `host-import: ${src}'s --profile wasm and wasm-host .wasm digests are held on linux-x64 only, ` +
                `and this host is ${process.platform}-${process.arch}; its .d.ts and loader are still held`
            )
          }
          const moved = Object.keys(got).filter((part) => got[part] !== digests[part])
          check(
            `host-import: ${src}, with no host module, keeps main's .d.ts and loader${wasmBytes ? " and --profile wasm and wasm-host .wasm" : ""}`,
            moved.length === 0,
            `${moved.map((part) => `${part}: ${got[part]}`).join("\n")}\n(WASM_PLAIN_DIGESTS in tests/runtime-budgets.js)`
          )
        }
        // IR that only declares the root keep, as every --runtime-decls module
        // does, has no root storage: it links main's bytes, with the runtime's own
        // nish_reset_arena and nish_free_arena (scripts/build.sh keys
        // NISH_WASM_ROOTS on the IR defining nish_reset_arena).
        if (wasmBytes) {
          const digests = WASM_PLAIN_DIGESTS.find((row) => row.src === "examples/arrays.ts")
          const ll = wasmHostCompile(path.join(dir, "declares-keep"), "arrays", ["--memories", "1"])
          const got = {}
          if (ll !== null) {
            fs.appendFileSync(ll, "\ndeclare void @nish_runtime_root_keep(i64, i8*, i32)\n")
          }
          for (const [part, profile] of [
            ["wasm", "wasm"],
            ["host", "wasm-host"],
          ]) {
            const out = path.join(dir, "declares-keep", `arrays.${profile}.wasm`)
            const linked =
              ll === null
                ? { status: 1, stdout: "", stderr: "compile failed" }
                : wasmHostLink(
                    [ll, "runtime/runtime-wasm.c"],
                    ["-o", out, "--profile", profile, "--memories", "1"]
                  )
            got[part] =
              linked.status === 0
                ? crypto.createHash("sha256").update(fs.readFileSync(out)).digest("hex")
                : shown(linked)
          }
          const moved = Object.keys(got).filter((part) => got[part] !== digests[part])
          check(
            "host-import: examples/arrays.ts whose IR declares nish_runtime_root_keep links main's --profile wasm and wasm-host .wasm",
            moved.length === 0,
            `${moved.map((part) => `${part}: ${got[part]}`).join("\n")}\n(WASM_PLAIN_DIGESTS in tests/runtime-budgets.js)`
          )
        }
      }
    }

    // ---- WP50 stage 3: module storage a wasm page reads and writes in place --------
    //
    // tests/module-storage holds a program whose exported storage is an array of
    // records, an array of u32 and a Float64Array, and a page that writes the world
    // through the views the loader's `layout` places, steps the module, and reads
    // it back. `--emit-dts` types each length, stride and offset as its literal, so
    // tsc refuses a page written for another stride; the link exports each
    // `<name>.data`, and the loader fills `layout.<name>.at` from it.
    if (!only || "module-storage".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`module-storage: ${why}`)
      } else {
        const dir = path.join(buildDir, "module-storage")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        // Files only: tests/module-storage/persist/ holds the persist section's programs.
        for (const entry of fs.readdirSync(path.join(root, "tests", "module-storage"), {
          withFileTypes: true,
        })) {
          if (entry.isFile()) {
            fs.copyFileSync(
              path.join(root, "tests", "module-storage", entry.name),
              path.join(dir, entry.name)
            )
          }
        }
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [at("main.ts"), "--target", "wasm32", "--emit-dts", at("main.d.ts"), "-o", at("main.ll")],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "module-storage: a program with exported storage compiles for wasm32 with --emit-dts",
          compiled.status === 0,
          shown(compiled)
        )
        if (compiled.status === 0) {
          const dts = fs.readFileSync(at("main.d.ts"), "utf8")
          check(
            "module-storage: --emit-dts types each storage's length, stride and field offsets as literals",
            dts.includes(
              "bodies: { at: number; length: 8; stride: 16; fields: { x: 0; vx: 4; hits: 8; alive: 12 } }"
            ) &&
              dts.includes("input: { at: number; length: 4; stride: 4 }") &&
              dts.includes("scale: { at: number; length: 2; stride: 8 }") &&
              dts.includes("readonly memory: WebAssembly.Memory;") &&
              dts.includes("readonly layout: Layout;") &&
              dts.includes("export type Module = Exports;"),
            dts
          )
          const runtimeWasm = path.join(root, "runtime", "runtime-wasm.c")
          const grown = wasmHostLink(
            [at("main.ll"), runtimeWasm],
            ["-o", at("main.wasm"), "--profile", "wasm-host"]
          )
          const fixed = wasmHostLink(
            [at("main.ll"), runtimeWasm],
            ["-o", at("fixed.wasm"), "--profile", "wasm-host", "--memory", "1"]
          )
          check(
            "module-storage: the program links under --profile wasm-host, growing and with --memory 1",
            grown.status === 0 && fixed.status === 0,
            shown(grown) + shown(fixed)
          )
          if (grown.status === 0 && fixed.status === 0) {
            const exported = WebAssembly.Module.exports(
              new WebAssembly.Module(fs.readFileSync(at("main.wasm")))
            )
              .filter((e) => e.kind === "global")
              .map((e) => e.name)
              .sort()
            check(
              "module-storage: the wasm-host link exports each storage's `.data` global",
              exported.join(",") ===
                "nish_storage_0_bodies.data,nish_storage_0_input.data,nish_storage_0_scale.data",
              exported.join(",")
            )
            fs.writeFileSync(
              at("drive.mjs"),
              [
                'import { readFileSync } from "node:fs"',
                'import { loadSync } from "./main.mjs"',
                'import { run } from "./page.ts"',
                "const [wasm, grow] = process.argv.slice(2)",
                'console.log(run(loadSync(readFileSync(wasm)), grow === "grow"))',
                "",
              ].join("\n")
            )
            const drive = (wasm) =>
              spawnSync(
                process.execPath,
                ["--import", TS_TRANSFORM, "--no-warnings", at("drive.mjs"), at(wasm), "grow"],
                {
                  cwd: dir,
                  encoding: "utf8",
                }
              )
            // Two steps: body 2 (the page woke it) moves 1.5 twice and is hit 3 a
            // step; body 5 (the module woke it) moves -2 twice; scale[1] gains
            // scale[0] twice. Each side reads what the other wrote.
            const growing = drive("main.wasm")
            check(
              "module-storage: the page writes storage through views, the module reads and writes it, and the page reads it back",
              growing.status === 0 && growing.stdout.startsWith("2,2 3 -4 6 -4 0.5 "),
              shown(growing)
            )
            check(
              "module-storage: growing memory detaches the old views, and views() answers new ones over the same storage",
              growing.status === 0 && growing.stdout.trim().endsWith("0.5 true true 0.5"),
              shown(growing)
            )
            const pinned = drive("fixed.wasm")
            check(
              "module-storage: with --memory the buffer never grows, so the views are never detached",
              pinned.status === 0 && pinned.stdout.trim() === "2,2 3 -4 6 -4 0.5 fixed true true",
              shown(pinned)
            )
          }

          // The same page against the TypeScript reading (§5.4): nish-storage.ts's
          // `loadSync` takes the module's exports where the wasm loader takes its
          // bytes, and answers the same `memory`, `layout` and `views()`. Its heap
          // never moves, so `grow` is refused and the page takes the pinned path.
          fs.writeFileSync(
            at("start.ts"),
            'import { step } from "./main"\n\nexport const main = (): void => {\n  step()\n}\n'
          )
          const tsDir = at("ts")
          const emitted = spawnNish([at("start.ts"), "--emit-ts", tsDir], { cwd: root, encoding: "utf8" })
          check(
            "module-storage: --emit-ts writes the program's reading and nish-storage.ts",
            emitted.status === 0 && fs.existsSync(path.join(tsDir, "nish-storage.ts")),
            shown(emitted)
          )
          if (emitted.status === 0) {
            fs.writeFileSync(
              at("drive-ts.mjs"),
              [
                'import * as m from "./ts/main.ts"',
                'import { loadSync } from "./ts/nish-storage.ts"',
                'import { run } from "./page.ts"',
                "console.log(run(loadSync(m), true))",
                "",
              ].join("\n")
            )
            const reading = spawnSync(
              process.execPath,
              ["--import", TS_TRANSFORM, "--no-warnings", at("drive-ts.mjs")],
              {
                cwd: dir,
                encoding: "utf8",
              }
            )
            check(
              "module-storage: the same page prints the same world against the --emit-ts reading, whose memory cannot grow",
              reading.status === 0 && reading.stdout.trim() === "2,2 3 -4 6 -4 0.5 fixed true true",
              shown(reading)
            )
          }

          // The page sees the module through main.d.ts alone, so it is checked in
          // a directory without main.ts.
          const pageDir = at("page")
          fs.mkdirSync(pageDir)
          for (const name of ["main.d.ts", "page.ts", "page-stride.ts"]) {
            fs.copyFileSync(at(name), path.join(pageDir, name))
          }
          const typeCheckPage = (name, files) => {
            const config = path.join(pageDir, `tsconfig.${name}.json`)
            fs.writeFileSync(
              config,
              JSON.stringify({
                extends: path.join(root, "tsconfig.json"),
                compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
                include: [],
                files: files.map((f) => path.join(pageDir, f)),
              })
            )
            return typeCheckProject(config, root)
          }
          const page = typeCheckPage("page", ["main.d.ts", "page.ts"])
          check(
            "module-storage: the page type-checks against main.d.ts under tsc --strict",
            page.ok,
            page.output
          )
          const stride = typeCheckPage("stride", ["main.d.ts", "page-stride.ts"])
          check(
            "module-storage: tsc refuses a page written for another stride",
            !stride.ok &&
              stride.output.includes("page-stride.ts") &&
              stride.output.includes("'16'") &&
              stride.output.includes("'12'"),
            stride.output
          )
        }
        // B4: a storage's symbols are `nish_storage_<module>_<name>`, so a storage
        // named after a libc function does not take its symbol, and two modules
        // may each keep a private storage of one name.
        const names = path.join(dir, "names")
        fs.mkdirSync(names, { recursive: true })
        const named = (name, text) => {
          fs.writeFileSync(path.join(names, name), text)
          return path.join(names, name)
        }
        const writeSrc = named(
          "write.ts",
          "const write = new Int32Array(4)\nwrite[1] = 7\nconsole.log(`write ${write[1]}`)\n"
        )
        const writeExe = path.join(names, "write")
        const writeBuilt = spawnNish(
          [writeSrc, "-o", path.join(names, "write-out") + path.sep, "--link", writeExe],
          { cwd: root, encoding: "utf8" }
        )
        const writeRun = writeBuilt.status === 0 ? spawnSync(writeExe, [], { encoding: "utf8" }) : writeBuilt
        check(
          "module-storage: a storage named `write` keeps libc's `write`, natively",
          writeRun.status === 0 && writeRun.stdout === "write 7\n",
          shown(writeBuilt) + shown(writeRun)
        )
        named(
          "a.ts",
          "const cache = new Int32Array(16)\nexport const bumpA = (i: u32): i32 => { cache[i] += 1; return cache[i] }\n"
        )
        named(
          "b.ts",
          "const cache = new Int32Array(16)\nexport const bumpB = (i: u32): i32 => { cache[i] += 2; return cache[i] }\n"
        )
        const both =
          'import { bumpA } from "./a"\nimport { bumpB } from "./b"\nexport const both = (i: u32): i32 => bumpA(i) * 100 + bumpB(i)\n'
        const nativeMain = named("main.ts", both + "console.log(`${both(3)} ${both(3)}`)\n")
        const twoExe = path.join(names, "two")
        const twoBuilt = spawnNish(
          [nativeMain, "-o", path.join(names, "native") + path.sep, "--link", twoExe],
          { cwd: root, encoding: "utf8" }
        )
        const twoRun = twoBuilt.status === 0 ? spawnSync(twoExe, [], { encoding: "utf8" }) : twoBuilt
        check(
          "module-storage: two modules each keep a private `cache`, natively",
          twoRun.status === 0 && twoRun.stdout === "102 204\n",
          shown(twoBuilt) + shown(twoRun)
        )
        const wasmMain = named("page.ts", both)
        const wasmDir = path.join(names, "wasm")
        const twoWasm = spawnNish(
          [
            wasmMain,
            "--target",
            "wasm32",
            "--emit-dts",
            path.join(names, "page.d.ts"),
            "-o",
            wasmDir + path.sep,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const twoLinked =
          twoWasm.status === 0
            ? wasmHostLink(
                ["page.ll", "a.ll", "b.ll"]
                  .map((f) => path.join(wasmDir, f))
                  .concat([path.join(root, "runtime", "runtime-wasm.c")]),
                ["-o", path.join(names, "page.wasm"), "--profile", "wasm-host"]
              )
            : twoWasm
        const twoDts = twoWasm.status === 0 ? fs.readFileSync(path.join(names, "page.d.ts"), "utf8") : ""
        const twoExports =
          twoLinked.status === 0
            ? WebAssembly.Module.exports(
                new WebAssembly.Module(fs.readFileSync(path.join(names, "page.wasm")))
              )
                .filter((e) => e.kind === "global")
                .map((e) => e.name)
                .sort()
                .join(",")
            : ""
        check(
          "module-storage: two private `cache`s link under --profile wasm-host with distinct Layout keys",
          twoLinked.status === 0 &&
            twoExports === "nish_storage_1_cache.data,nish_storage_2_cache.data" &&
            twoDts.includes("  cache: { at: number; length: 16; stride: 4 };") &&
            twoDts.includes("  nish_storage_2_cache: { at: number; length: 16; stride: 4 };"),
          shown(twoWasm) + shown(twoLinked) + twoExports + "\n" + twoDts
        )
      }
    }

    // ---- WP50 stage 3: a wasm-host panic the page can read ----------------------
    //
    // tests/panic holds a program whose exports each end one way: an index past
    // the end, an overflow, a `panic`, an exit, an allocation `--memory 1` cannot
    // hold, a host import that calls back in, a host import that throws. Under
    // --profile wasm-host the runtime calls the `nish.panic` import before it
    // traps; the loader names the site from the build's `.sites.json`, marks the
    // module dead, calls `onPanic` and throws NishPanic. Every export runs in the
    // arena's mark/release bracket, so a loop of allocating calls keeps memory flat.
    if (!only || "wasm-host-panic".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`panic: ${why}`)
      } else {
        const dir = path.join(buildDir, "panic")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of fs.readdirSync(path.join(root, "tests", "panic"))) {
          fs.copyFileSync(path.join(root, "tests", "panic", name), path.join(dir, name))
        }
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [
            at("main.ts"),
            "--target",
            "wasm32",
            "--host",
            at("host.ts"),
            "--emit-dts",
            at("main.d.ts"),
            "-o",
            at("main.ll"),
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          "panic: a program with panic sites compiles for wasm32 with --emit-dts",
          compiled.status === 0,
          shown(compiled)
        )
        if (compiled.status === 0) {
          const ir = fs.readFileSync(at("main.ll"), "utf8")
          check(
            "panic: a wasm32 build tags each panic call with its site and lists the sites",
            /call void @nish_panic_index\([^\n]*!nish\.site !\{i32 \d+\}/.test(ir) &&
              /^; nish\.site \d+ index tests\/panic\/main\.ts:\d+:\d+|^; nish\.site \d+ index [^\n]*main\.ts:\d+:\d+/m.test(
                ir
              ),
            ir
              .split("\n")
              .filter((l) => l.includes("nish.site"))
              .join("\n")
          )
          const runtimeWasm = path.join(root, "runtime", "runtime-wasm.c")
          const grown = wasmHostLink(
            [at("main.ll"), runtimeWasm],
            ["-o", at("main.wasm"), "--profile", "wasm-host"]
          )
          const fixed = wasmHostLink(
            [at("main.ll"), runtimeWasm],
            ["-o", at("fixed.wasm"), "--profile", "wasm-host", "--memory", "1"]
          )
          check(
            "panic: the program links under --profile wasm-host, growing and with --memory 1",
            grown.status === 0 && fixed.status === 0,
            shown(grown) + shown(fixed)
          )
          if (grown.status === 0 && fixed.status === 0) {
            const imported = WebAssembly.Module.imports(
              new WebAssembly.Module(fs.readFileSync(at("main.wasm")))
            )
              .map((e) => `${e.module}.${e.name}`)
              .sort()
            check(
              "panic: the wasm-host link imports nish.panic beside the host functions",
              imported.join(",") === "host.boom,host.reenter,nish.panic",
              imported.join(",")
            )
            const sites = fs.existsSync(at("main.wasm.sites.json"))
              ? JSON.parse(fs.readFileSync(at("main.wasm.sites.json"), "utf8"))
              : null
            check(
              "panic: the build writes <out>.sites.json, naming each site's kind and path:line:col",
              Array.isArray(sites) && sites.some((s) => s.kind === "index" && /main\.ts:17:\d+$/.test(s.at)),
              JSON.stringify(sites)
            )
            // The link rewrites tagged panic calls line by line. A string whose
            // bytes spell the tag is a constant, not a call: it keeps its bytes,
            // and only the real call is numbered. The module storage is what
            // makes the link guard its panics at all.
            fs.writeFileSync(
              at("spelled.ts"),
              [
                "const kept = new Array<i32>(1)",
                "export const keep = (): i32 => kept.length",
                'export const tag = (): string => ", !nish.site !{i32 7}"',
                "export const tagLength = (): i32 => tag().length",
                "export const pick = (xs: i32[], i: i32): i32 => xs[i]",
                "",
              ].join("\n")
            )
            const spelledIr = spawnNish([at("spelled.ts"), "--target", "wasm32", "-o", at("spelled.ll")], {
              cwd: root,
              encoding: "utf8",
            })
            const spelled =
              spelledIr.status === 0
                ? wasmHostLink(
                    [at("spelled.ll"), runtimeWasm],
                    ["-o", at("spelled.wasm"), "--profile", "wasm-host"]
                  )
                : spelledIr
            const spelledSites = fs.existsSync(at("spelled.wasm.sites.json"))
              ? JSON.parse(fs.readFileSync(at("spelled.wasm.sites.json"), "utf8"))
              : null
            let spelledLength = -1
            if (spelled.status === 0) {
              const module = new WebAssembly.Module(fs.readFileSync(at("spelled.wasm")))
              const imports = {}
              for (const e of WebAssembly.Module.imports(module)) {
                imports[e.module] = imports[e.module] ?? {}
                imports[e.module][e.name] = () => 0
              }
              spelledLength = new WebAssembly.Instance(module, imports).exports.tagLength()
            }
            check(
              "panic: a string constant that spells the site tag is left alone by the link's rewrite; only the call is numbered",
              spelled.status === 0 &&
                spelledLength === 21 &&
                Array.isArray(spelledSites) &&
                spelledSites.length === 1 &&
                spelledSites[0].kind === "index",
              `${shown(spelled)} length ${spelledLength} sites ${JSON.stringify(spelledSites)}`
            )
            fs.writeFileSync(
              at("drive.mjs"),
              [
                'import { readFileSync } from "node:fs"',
                'import * as loader from "./main.mjs"',
                'import { run } from "./page.ts"',
                "const Real = WebAssembly.Instance",
                "let raw = null",
                "WebAssembly.Instance = function (module, imports) { const made = new Real(module, imports); raw = made.exports; return made }",
                "const [wasm, sites, what] = process.argv.slice(2)",
                'console.log(run(loader, readFileSync(wasm), JSON.parse(readFileSync(sites, "utf8")), what, () => raw.nish_arena_mark()).join("\\n"))',
                "",
              ].join("\n")
            )
            const drive = (wasm, what) => {
              const res = spawnSync(
                process.execPath,
                [
                  "--import",
                  TS_TRANSFORM,
                  "--no-warnings",
                  at("drive.mjs"),
                  at(wasm),
                  at(`${wasm}.sites.json`),
                  what,
                ],
                { cwd: dir, encoding: "utf8" }
              )
              return { res, lines: res.status === 0 ? res.stdout.trim().split("\n") : [] }
            }
            const index = drive("main.wasm", "index")
            check(
              "panic: an index past the end throws NishPanic with the native message and its site, and onPanic sees it",
              index.lines[0] === "ok 0" &&
                /^NishPanic\(index\) index out of range: 9 >= 4 at [^\n]*main\.ts:17:\d+$/.test(
                  index.lines[1] ?? ""
                ) &&
                /^seen index \d+ index out of range: 9 >= 4 at /.test(index.lines[3] ?? ""),
              shown(index.res)
            )
            check(
              "panic: a dead module answers every later call with NishPanic, before it runs",
              /^NishPanic\(index\) the module is dead: index out of range/.test(index.lines[2] ?? "") &&
                index.lines.length === 4,
              shown(index.res)
            )
            const mark = drive("main.wasm", "mark")
            check(
              "panic: the arena mark after every call, an array result included, is the mark before it",
              mark.lines.join("\n") ===
                [
                  "bump ok 1 held",
                  "cell ok 0 held",
                  "sum ok 42 held",
                  "fill ok 4095 held",
                  "row ok 0,2,4,6,8 held",
                  "row ok 3000 held",
                ].join("\n"),
              shown(mark.res)
            )
            const overflow = drive("main.wasm", "overflow")
            check(
              "panic: an overflow names its operation",
              /^NishPanic\(overflow\) attempt to add with overflow at [^\n]*main\.ts:20:\d+$/.test(
                overflow.lines[0] ?? ""
              ),
              shown(overflow.res)
            )
            const fail = drive("main.wasm", "fail")
            check(
              "panic: panic(message) carries the program's words, and a reporter that calls back in gets NishPanic",
              /^NishPanic\(panic\) the page asked at [^\n]*main\.ts:24:\d+$/.test(fail.lines[0] ?? "") &&
                fail.lines.includes("seen note -1 onPanic re-entry: true"),
              shown(fail.res)
            )
            const exit = drive("main.wasm", "exit")
            check(
              "panic: process.exit ends the module as an exit with its code",
              exit.lines[0] === "NishPanic(exit) the program exited with code 3" &&
                exit.lines[1] === "seen exit -1 the program exited with code 3",
              shown(exit.res)
            )
            // The page cannot reach `nish.panic`, but a module could hand it any
            // (msg, len): one reaching past memory, or wrapping it, is not read.
            fs.writeFileSync(
              at("forged.mjs"),
              [
                'import { readFileSync } from "node:fs"',
                'import * as loader from "./main.mjs"',
                "const Real = WebAssembly.Instance",
                "let linked = null",
                "WebAssembly.Instance = function (module, imports) { linked = imports; return new Real(module, imports) }",
                "const host = { reenter: () => 0, boom: () => {} }",
                "const m = loader.loadSync(readFileSync(process.argv[2]), { host, onPanic: () => {} })",
                "const size = m.memory.buffer.byteLength",
                "const message = (msg, len) => { try { linked.nish.panic(0, -1, msg, len, 0, 0) } catch (e) { return e.message } }",
                "console.log(message(size - 4, 8))",
                "console.log(message(-16, 32))",
                "console.log(message(16, -1))",
                "console.log(JSON.stringify(message(size, 0)))",
                "",
              ].join("\n")
            )
            const forged = spawnSync(process.execPath, [at("forged.mjs"), at("main.wasm")], {
              cwd: dir,
              encoding: "utf8",
            })
            check(
              "panic: a panic message the module places past the end of memory, or wrapping it, is not read",
              forged.status === 0 &&
                forged.stdout ===
                  'panic (its message is outside memory)\npanic (its message is outside memory)\npanic (its message is outside memory)\n""\n',
              shown(forged)
            )
            const nested = drive("main.wasm", "nested")
            check(
              "panic: an import that calls back into an export throws NishReentry, and the inner call never ran",
              nested.lines[0] === "ok 1" &&
                /^NishReentry /.test(nested.lines[1] ?? "") &&
                nested.lines[2] === "count 101",
              shown(nested.res)
            )
            const thrown = drive("main.wasm", "thrown")
            check(
              "panic: an exception escaping a host import kills the module",
              thrown.lines[0] === "Error the page threw" &&
                /^NishPanic\(exception\) the module is dead: /.test(thrown.lines[1] ?? ""),
              shown(thrown.res)
            )
            const badarg = drive("main.wasm", "badarg")
            check(
              "panic: an argument of the wrong JavaScript type is a TypeError before the module runs, which stays alive",
              badarg.lines.join("\n") ===
                [
                  "TypeError wide: argument 1 (x) must be a bigint",
                  "TypeError narrow: argument 1 (b) must be a number",
                  "TypeError sum: argument 1 (a) must be a number",
                  "ok 7",
                  "ok 44",
                  "ok 1",
                ].join("\n"),
              shown(badarg.res)
            )
            const badshape = drive("main.wasm", "badshape")
            check(
              "panic: a Result payload or an array of the wrong shape is a TypeError before the module runs, which stays alive",
              badshape.lines.join("\n") ===
                [
                  "TypeError a Result payload must be an integer",
                  "TypeError a Result payload must be an integer",
                  "TypeError a Result payload must be an integer",
                  "TypeError a Result payload must be an integer",
                  "TypeError a Result payload must be a number",
                  "TypeError a Result payload must be a boolean",
                  "Error the page's getter threw",
                  "TypeError total: argument 1 (xs) must be an Int32Array",
                  "TypeError total: argument 1 (xs) must be an Int32Array",
                  "ok 0",
                  "ok 7",
                  "ok -3",
                  "ok 3",
                  "ok 6",
                  "ok 1",
                ].join("\n"),
              shown(badshape.res)
            )
            const flat = drive("main.wasm", "flat")
            check(
              "panic: every export runs in the arena's mark/release bracket, so 2000 allocating calls do not grow memory",
              flat.lines[0] === "last 4095 grew false",
              shown(flat.res)
            )
            const oom = drive("fixed.wasm", "oom")
            check(
              "panic: an allocation --memory 1 cannot hold panics out of memory",
              /^NishPanic\(memory\) out of memory/.test(oom.lines[0] ?? ""),
              shown(oom.res)
            )
          }

          const pageDir = at("page")
          fs.mkdirSync(pageDir)
          for (const name of ["main.d.ts", "page.ts"]) {
            fs.copyFileSync(at(name), path.join(pageDir, name))
          }
          const config = path.join(pageDir, "tsconfig.json")
          fs.writeFileSync(
            config,
            JSON.stringify({
              extends: path.join(root, "tsconfig.json"),
              compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
              include: [],
              files: ["main.d.ts", "page.ts"].map((f) => path.join(pageDir, f)),
            })
          )
          const page = typeCheckProject(config, root)
          check(
            "panic: the page type-checks against main.d.ts: Panic, LoadOptions, NishPanic, NishReentry",
            page.ok,
            page.output
          )
        }
      }
    }

    // ---- WH-2, the page half: ringOver over counts the module forged -----------
    //
    // docs/security/wasm-host.md WH-2: a ring's head and tail are words in module
    // storage, which the module (or a bug in it) can set to anything. The Nish
    // half reduces them before every use (tests/link/std_host_ring's `forged:`
    // lines); here runtime/page.mjs's `ringOver` reads counts of -7, 2^31 - 1 and
    // a size past the capacity, and every push and shift stays inside the ring's
    // words: the guard words on both sides keep their bytes, and `size` stays in
    // 0..capacity. Without the reduction, a head of -7 would read `w[2 + -7 % 4]`,
    // a word before the ring.
    if (!only || "module-storage".includes(only) || "wasm-host-page".includes(only)) {
      const script = [
        `import { ringOver } from ${JSON.stringify(pathToFileURL(path.join(root, "runtime", "page.mjs")).href)}`,
        "const GUARD = 0x5a5a5a5a",
        "const lines = []",
        "for (const [head, tail] of [[-7, 0], [0, -7], [2147483647, 0], [0, 2147483647], [-2147483648, 2147483647], [0, 9], [3, 1000003]]) {",
        "  const words = new Int32Array(16).fill(GUARD)",
        "  const memory = { buffer: words.buffer }",
        "  // The ring: 2 counts and 4 slots, at byte 16, guard words before and after.",
        "  words.fill(0, 4, 10)",
        "  words[4] = head",
        "  words[5] = tail",
        "  const ring = ringOver(memory, { at: 16, length: 6 })",
        "  const sizes = [ring.size()]",
        "  for (let i = 0; i < 6; i++) { ring.push(100 + i); sizes.push(ring.size()) }",
        "  for (let i = 0; i < 6; i++) { ring.shift(); sizes.push(ring.size()) }",
        "  ring.clear()",
        "  sizes.push(ring.size())",
        "  const guarded = [0, 1, 2, 3, 10, 11, 12, 13, 14, 15].every((k) => words[k] === GUARD)",
        "  const inRange = sizes.every((n) => Number.isInteger(n) && n >= 0 && n <= ring.capacity)",
        '  lines.push(`${head},${tail} ${guarded && inRange ? "held" : "broke " + JSON.stringify([...words]) + " " + sizes}`)',
        "}",
        'console.log(lines.join("\\n"))',
        "",
      ].join("\n")
      const forged = spawnSync(process.execPath, ["--input-type=module", "-e", script], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "WH-2: ringOver reads forged counts (-7, 2^31 - 1, a size past the capacity) without a word outside the ring",
        forged.status === 0 &&
          forged.stdout ===
            ["-7,0", "0,-7", "2147483647,0", "0,2147483647", "-2147483648,2147483647", "0,9", "3,1000003"]
              .map((p) => `${p} held\n`)
              .join(""),
        shown(forged)
      )
    }

    // ---- WP50 stage 3: nish/page, the page half of a wasm-host module -----------
    //
    // tests/page holds a module with two `nish/host/ring` rings in module storage
    // and a page that drives them through runtime/page.mjs's `ringOver`, the page
    // filling one and draining the other; it also exercises `HostTable` (slot 0 is
    // never handed out, a taken or forged handle throws) and `reportPanic`. tsc
    // checks the page against main.d.ts and runtime/page.d.ts. The rings live in
    // module storage, so the `module-storage` filter runs this section too.
    if (!only || "wasm-host-page".includes(only) || "module-storage".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`page: ${why}`)
      } else {
        const dir = path.join(buildDir, "page")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        for (const name of fs.readdirSync(path.join(root, "tests", "page"))) {
          fs.copyFileSync(path.join(root, "tests", "page", name), path.join(dir, name))
        }
        fs.copyFileSync(path.join(root, "runtime", "page.mjs"), path.join(dir, "nish-page.mjs"))
        fs.copyFileSync(path.join(root, "runtime", "page.d.ts"), path.join(dir, "nish-page.d.mts"))
        const at = (name) => path.join(dir, name)
        const compiled = spawnNish(
          [at("main.ts"), "--target", "wasm32", "--emit-dts", at("main.d.ts"), "-o", `${at("ll")}/`],
          {
            cwd: root,
            encoding: "utf8",
          }
        )
        check(
          "page: a module with two rings in module storage compiles for wasm32 with --emit-dts, one .ll per module",
          compiled.status === 0,
          shown(compiled)
        )
        const linked =
          compiled.status === 0
            ? wasmHostLink(
                [at("ll/main.ll"), at("ll/ring.ll")],
                ["-o", at("main.wasm"), "--profile", "wasm-host"]
              )
            : null
        check(
          "page: it links under --profile wasm-host",
          linked?.status === 0,
          linked === null ? "" : shown(linked)
        )
        if (linked?.status === 0) {
          fs.writeFileSync(
            at("drive.mjs"),
            [
              'import { readFileSync } from "node:fs"',
              'import * as loader from "./main.mjs"',
              'import { run } from "./page.ts"',
              'console.log(run(loader, readFileSync(process.argv[2])).join("\\n"))',
              "",
            ].join("\n")
          )
          const res = spawnSync(
            process.execPath,
            ["--import", TS_TRANSFORM, "--no-warnings", at("drive.mjs"), at("main.wasm")],
            {
              cwd: dir,
              encoding: "utf8",
            }
          )
          const lines = res.status === 0 ? res.stdout.trim().split("\n") : []
          const expected = fs
            .readFileSync(path.join(root, "tests", "page", "expected.out"), "utf8")
            .trim()
            .split("\n")
          const tableLines = lines.filter((l) => /^(handles|get|take|taken|zero|reused) /.test(l))
          check(
            "page: HostTable hands out 1 and up, never 0, reuses a taken slot, and throws on a taken, zero, forged or fractional handle",
            tableLines.join("\n") ===
              expected.filter((l) => /^(handles|get|take|taken|zero|reused) /.test(l)).join("\n"),
            shown(res)
          )
          check(
            "page: ringOver reads and writes the module's rings both ways through memory and layout",
            lines.filter((l) => !/^(handles|get|take|taken|zero|reused|report) /.test(l)).join("\n") ===
              expected.filter((l) => !/^(handles|get|take|taken|zero|reused|report) /.test(l)).join("\n"),
            shown(res)
          )
          check(
            "page: reportPanic writes `nish: <message>` to console.error",
            lines.includes("report nish: index out of range: 9 >= 4"),
            shown(res)
          )
        }
        // HostTable's check reads the slot, never the free list: with 200,000
        // slots taken, 200,000 gets would be 4e10 steps if it searched. Only
        // 2,000 of the gets are refused: a thrown RangeError costs microseconds
        // of its own, and 200,000 of them would time the throw, not the check.
        fs.writeFileSync(
          at("table-cost.mjs"),
          [
            'import { HostTable } from "./nish-page.mjs"',
            "const t = new HostTable()",
            "const hs = []",
            "for (let i = 0; i < 400000; i++) hs.push(t.add(i))",
            "for (let i = 0; i < 400000; i += 2) t.take(hs[i])",
            "const start = performance.now()",
            "let sum = 0",
            "for (let i = 1; i < 400000; i += 2) sum += t.get(hs[i])",
            "let refused = 0",
            "for (let i = 0; i < 400000; i += 200) { try { t.get(hs[i]) } catch { refused++ } }",
            "console.log(sum, refused, t.size, performance.now() - start < 1000)",
            "",
          ].join("\n")
        )
        const cost = spawnSync(process.execPath, [at("table-cost.mjs")], { cwd: dir, encoding: "utf8" })
        check(
          "page: HostTable's check reads the slot, not the free list: 202,000 gets beside 200,000 taken slots take under a second",
          cost.status === 0 && cost.stdout.trim() === "40000000000 2000 200000 true",
          shown(cost)
        )
        // The same page against the TypeScript reading (§5.4): `--emit-ts` writes
        // nish-storage.ts, whose `loadSync` takes the module's exports where the
        // wasm loader takes its bytes and answers the same `memory`, `layout` and
        // `views()`, and the page must print the same lines.
        const tsDir = at("ts")
        const emitted = spawnNish([at("main.ts"), "--emit-ts", tsDir], { cwd: root, encoding: "utf8" })
        check(
          "page: --emit-ts writes the module's reading and nish-storage.ts",
          emitted.status === 0 && fs.existsSync(path.join(tsDir, "nish-storage.ts")),
          shown(emitted)
        )
        if (emitted.status === 0) {
          fs.writeFileSync(
            at("drive-ts.mjs"),
            [
              'import * as m from "./ts/main.ts"',
              'import { loadSync } from "./ts/nish-storage.ts"',
              'import { run } from "./page.ts"',
              'console.log(run({ loadSync: () => loadSync(m) }, new Uint8Array(0)).join("\\n"))',
              "",
            ].join("\n")
          )
          const res = spawnSync(
            process.execPath,
            ["--import", TS_TRANSFORM, "--no-warnings", at("drive-ts.mjs")],
            {
              cwd: dir,
              encoding: "utf8",
            }
          )
          const expected = fs.readFileSync(path.join(root, "tests", "page", "expected.out"), "utf8").trim()
          check(
            "page: the same page prints the same lines against the --emit-ts reading",
            res.status === 0 && res.stdout.trim() === expected,
            shown(res)
          )
        }
        if (compiled.status === 0) {
          const typedDir = at("typed")
          fs.mkdirSync(typedDir)
          for (const name of ["main.d.ts", "nish-page.d.mts", "page.ts"]) {
            fs.copyFileSync(at(name), path.join(typedDir, name))
          }
          const config = path.join(typedDir, "tsconfig.json")
          fs.writeFileSync(
            config,
            JSON.stringify({
              extends: path.join(root, "tsconfig.json"),
              compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true },
              include: [],
              files: ["main.d.ts", "nish-page.d.mts", "page.ts"].map((f) => path.join(typedDir, f)),
            })
          )
          const typed = typeCheckProject(config, root)
          check("page: the page type-checks against main.d.ts and runtime/page.d.ts", typed.ok, typed.output)
        }
      }
    }
  }

  // ---- persist: root storage kept across export calls (docs/wp55-persistent-root.md) --
  // Two modules with root storage, built for a page and driven from Node through
  // the loader `--emit-dts` writes (tests/persist/drive.mjs; the programs live in
  // tests/module-storage/persist/): world.ts, whose
  // every step adds, drops and renames objects the root reaches and leaves
  // garbage, and director.ts, whose root is the real break director. Each runs
  // 100,000 steps; the driver checks the answers and that linear memory and the
  // kept heap stay flat after warm-up; the director also runs its first 40,000
  // steps beside an instance whose keep does nothing and must match it frame for
  // frame. A third, tests/module-storage/persist/chain.ts, grows one list a node
  // a call to 200,000 nodes, which every compaction traces end to end: a trace
  // that recursed would run out of stack. Each call also drops a scratch node,
  // so every compaction has half the region to pack away. A fourth, tests/module-storage/persist/graph.ts, keeps
  // cycles, one object two root storages and two slots share, arrays of arrays
  // and empty arrays and strings through a compaction at least every third call
  // (it fails under 6,667 in 20,000), checking each identity after each. A fifth, tests/module-storage/persist/shapes.ts, keeps the
  // layouts a wrong offset or stride would corrupt silently: an array of records
  // kept in place, a union and a nullable-union field, a `(C | null)[]` and
  // `u8[]`, `f64[]` and `i64[]`. The chain counts its compactions and needs each
  // to pack the list to 8 bytes a node, so a run whose keep never compacts fails.
  // A sixth, tests/module-storage/persist/forge.ts, plays a hostile page (WH-10,
  // docs/security/wasm-host.md). Over two memories, the default, the module
  // must export one memory of the two it declares, no word of it may hold the
  // cell's magic, and filling all of it with random bits between every pair of
  // calls must change no answer. Built with `--memories 1` it points a root slot
  // or a pointer field at a fake cell past the arena, or sets an array's len
  // (and cap) to 2^40, then forces a compaction, which must throw a NishPanic
  // and leave the fake's bytes as written. Before the fix the compactor
  // rewrote the fake's field for the first two and walked the len into a bare
  // out-of-bounds trap. A seventh,
  // tests/module-storage/persist/compact-chain.ts, is the chain with a class
  // that implements `Compact` (WP48): wasm32 keeps its links as pointers, and the chain
  // driver's 8 bytes a node fails if the trace or the layout read one as an
  // offset.
  // Each also links under plain `--profile wasm`, compiled with `--memories 1`,
  // where runtime-wasm.c is built without NISH_WASM_HOST. Ahead of the wasm tools: a class field typed as a
  // union is fine in a page build's `.d.ts` but refused once a C header is asked
  // for, which has no spelling for it; and root storage whose class is declared
  // after the `const` still gets that class's descriptor.
  if (dealtHere("persist")) {
    if (!only || "persist".includes(only)) {
      const unionDir = path.join(buildDir, "persist-union")
      fs.rmSync(unionDir, { recursive: true, force: true })
      fs.mkdirSync(unionDir, { recursive: true })
      const unionArgs = [
        "tests/module-storage/persist/union-field.ts",
        "--target",
        "wasm32",
        "--emit-dts",
        path.join(unionDir, "u.d.ts"),
        "-o",
        `${unionDir}/`,
      ]
      const dtsOnly = spawnNish(unionArgs, { cwd: root, encoding: "utf8" })
      check(
        "persist: a union field in a class compiles with --emit-dts alone",
        dtsOnly.status === 0,
        shown(dtsOnly)
      )
      const withHeader = spawnNish([...unionArgs, "--emit-header", path.join(unionDir, "u.h")], {
        cwd: root,
        encoding: "utf8",
      })
      check(
        "persist: the same union field is refused once --emit-header asks for a C layout",
        withHeader.status !== 0 && withHeader.stderr.includes("which holds a union no sidecar can describe"),
        shown(withHeader)
      )
      const late = spawnNish(
        [
          "tests/module-storage/persist/late-class.ts",
          "--target",
          "wasm32",
          "--emit-dts",
          path.join(unionDir, "late.d.ts"),
          "-o",
          `${unionDir}/`,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const lateIr = late.status === 0 ? fs.readFileSync(path.join(unionDir, "late-class.ll"), "utf8") : ""
      check(
        "persist: root storage whose class is declared after the const gets the class's trace descriptor and the keep",
        lateIr.includes("@nish.trace.0 = internal constant %nish.trace { i32 0,") &&
          lateIr.includes("define void @nish_root_keep(i64 %mark)"),
        shown(late)
      )
      // Root storage with no string, no round_init and no tagged panic still links
      // runtime-wasm.c (its keep, resets and arena): the IR's own nish_reset_arena
      // is what asks for it. The panic tags are stripped to leave nothing else.
      const bumpWhy = wasmHostTools()
      if (bumpWhy !== null) {
        skip(`persist: ${bumpWhy}`)
      } else {
        // Plain `--profile wasm` links one memory, so its IR is compiled with
        // `--memories 1`; the wasm-host link takes the two-memory default.
        for (const profile of ["wasm", "wasm-host"]) {
          const bumpDir = path.join(unionDir, `bump-${profile}`)
          fs.mkdirSync(bumpDir, { recursive: true })
          const bump = spawnNish(
            [
              "tests/module-storage/persist/bump.ts",
              "--target",
              "wasm32",
              ...(profile === "wasm" ? ["--memories", "1"] : []),
              "--emit-dts",
              path.join(bumpDir, "bump.d.ts"),
              "-o",
              `${bumpDir}/`,
            ],
            { cwd: root, encoding: "utf8" }
          )
          const bareLl = path.join(bumpDir, "bump-bare.ll")
          if (bump.status === 0) {
            const ir = fs.readFileSync(path.join(bumpDir, "bump.ll"), "utf8")
            fs.writeFileSync(
              bareLl,
              ir
                .replace(/, !nish\.site !\{i32 \d+\}/g, "")
                .split("\n")
                .filter((line) => !/^; nish\.sites? /.test(line))
                .join("\n")
            )
          }
          const out = path.join(unionDir, `bump.${profile}.wasm`)
          const linked = bump.status === 0 ? wasmHostLink([bareLl], ["-o", out, "--profile", profile]) : bump
          let got = shown(linked)
          if (linked.status === 0) {
            try {
              const { exports: e } = new WebAssembly.Instance(
                new WebAssembly.Module(fs.readFileSync(out)),
                {}
              )
              e.init()
              const mark = e.nish_arena_mark()
              e.step()
              e.nish_root_keep(mark)
              e.step()
              e.nish_root_keep(mark)
              got = e.step()
            } catch (err) {
              got = String(err)
            }
          }
          check(
            `persist: root storage with no string, round_init or panic site links runtime-wasm.c under --profile ${profile} and keeps its root`,
            got === 3,
            String(got)
          )
        }
      }
      const why = wasmHostTools()
      if (why !== null) {
        skip(`persist: ${why}`)
      } else {
        const dir = path.join(buildDir, "persist")
        fs.rmSync(dir, { recursive: true, force: true })
        for (const [stem, source, steps, says, drive] of [
          [
            "world",
            "tests/module-storage/persist/world.ts",
            "100000",
            "answers right for 100,000 steps with memory and the kept heap flat",
          ],
          [
            "director",
            "tests/module-storage/persist/director.ts",
            "100000",
            "answers right for 100,000 steps with memory and the kept heap flat, the first 40,000 frame for frame as a run that never compacts",
          ],
          [
            "chain",
            "tests/module-storage/persist/chain.ts",
            "200000",
            "keeps a 200,000-node list through every compaction, packed to 8 bytes a node, memory under 10x live",
          ],
          [
            "graph",
            "tests/module-storage/persist/graph.ts",
            "20000",
            "keeps cycles, shared objects and nested and empty arrays exact through a compaction at least every third step",
          ],
          [
            "shapes",
            "tests/module-storage/persist/shapes.ts",
            "20000",
            "keeps in-place record arrays, union and nullable-union fields, (C | null)[] and u8/f64/i64 arrays exact through compactions",
          ],
          [
            "forge",
            "tests/module-storage/persist/forge.ts",
            "1",
            "exports one memory of the two it declares, and a page that writes random bits over all of it between every pair of calls changes no answer and finds no cell to forge (WH-10)",
          ],
          [
            "compact",
            "tests/module-storage/persist/compact-chain.ts",
            "200000",
            "traces a compact class's links as pointers through every compaction, packed to 8 bytes a node (WP48)",
            "chain",
          ],
        ]) {
          const mode = drive ?? stem
          const out = path.join(dir, stem)
          fs.mkdirSync(out, { recursive: true })
          const compiled = spawnNish(
            [source, "--target", "wasm32", "--emit-dts", path.join(out, `${stem}.d.ts`), "-o", `${out}/`],
            { cwd: root, encoding: "utf8" }
          )
          check(
            `persist: ${source} compiles for wasm32 with --emit-dts`,
            compiled.status === 0,
            shown(compiled)
          )
          if (compiled.status !== 0) {
            continue
          }
          const loader = fs.readFileSync(path.join(out, `${stem}.mjs`), "utf8")
          check(
            `persist: ${stem}'s loader hands each call's arena to nish_root_keep, not nish_arena_release`,
            loader.includes("raw.nish_root_keep(mark)") && !loader.includes("raw.nish_arena_release("),
            loader
          )
          check(
            `persist: ${stem}'s loader keeps the panic kind a failed keep recorded and only marks a bare trap`,
            /raw\.nish_root_keep\(mark\);\s*\} catch \(e\) \{\s*if \(state\.dead === null\) \{\s*state\.dead = new NishPanic\([^;]*"trap", -1\);\s*\}\s*throw e;/.test(
              loader
            ),
            loader
          )
          const lls = fs
            .readdirSync(out)
            .filter((f) => f.endsWith(".ll"))
            .map((f) => path.join(out, f))
          const wasm = path.join(out, `${stem}.wasm`)
          // Plain `--profile wasm` and the Safari fallback link one memory: the
          // same program compiled with `--memories 1`, driven like the default.
          const oneDir = path.join(out, "one")
          fs.mkdirSync(oneDir, { recursive: true })
          const one = spawnNish(
            [
              source,
              "--target",
              "wasm32",
              "--memories",
              "1",
              "--emit-dts",
              path.join(oneDir, `${stem}.d.ts`),
              "-o",
              `${oneDir}/`,
            ],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 120000,
            }
          )
          check(`persist: ${source} compiles for wasm32 with --memories 1`, one.status === 0, shown(one))
          const oneLls =
            one.status === 0
              ? fs
                  .readdirSync(oneDir)
                  .filter((f) => f.endsWith(".ll"))
                  .map((f) => path.join(oneDir, f))
              : []
          if (one.status === 0) {
            const plain = wasmHostLink(
              [...oneLls, path.join(root, "runtime", "runtime-wasm.c")],
              ["-o", path.join(out, `${stem}-plain.wasm`), "--profile", "wasm"]
            )
            check(
              `persist: ${stem} links under --profile wasm, which defines nish_runtime_root_keep too`,
              plain.status === 0,
              shown(plain)
            )
          }
          const linked = wasmHostLink(
            [...lls, path.join(root, "runtime", "runtime-wasm.c")],
            ["-o", wasm, "--profile", "wasm-host"]
          )
          check(`persist: ${stem} links under --profile wasm-host`, linked.status === 0, shown(linked))
          if (linked.status !== 0) {
            continue
          }
          const ran = spawnSync(
            process.execPath,
            ["tests/persist/drive.mjs", mode, path.join(out, `${stem}.mjs`), wasm, steps],
            {
              cwd: root,
              encoding: "utf8",
              timeout: 600000,
            }
          )
          // forge's default run proves the page holds one memory of the two, so
          // its line names both counts.
          const opens =
            stem === "forge"
              ? `persist forge: ${steps} steps, the module declares 2 memories and exports 1;`
              : `persist ${mode}: ${steps} steps`
          check(`persist: ${stem} ${says}`, ran.status === 0 && ran.stdout.startsWith(opens), shown(ran))
          if (one.status !== 0) {
            continue
          }
          // The one-memory module runs the same drive. For forge the fallback
          // keeps the arena in the memory the page holds: there the trace's bounds
          // are what refuse a forged graph, and the drive forges instead.
          const oneWasm = path.join(oneDir, `${stem}.wasm`)
          const oneLinked = wasmHostLink(
            [...oneLls, path.join(root, "runtime", "runtime-wasm.c")],
            ["-o", oneWasm, "--profile", "wasm-host", "--memories", "1"]
          )
          const oneRan =
            oneLinked.status === 0
              ? spawnSync(
                  process.execPath,
                  ["tests/persist/drive.mjs", mode, path.join(oneDir, `${stem}.mjs`), oneWasm, steps],
                  {
                    cwd: root,
                    encoding: "utf8",
                    timeout: 600000,
                  }
                )
              : oneLinked
          if (stem === "forge") {
            check(
              "persist: forge refuses a forged root slot, pointer field, array len and len with cap with a NishPanic, reading and writing nothing outside the arena (WH-10)",
              oneRan.status === 0 && oneRan.stdout.startsWith("persist forge: 1 steps, 4 forgeries"),
              shown(oneRan)
            )
          } else {
            check(
              `persist: ${stem} under --memories 1 ${says}`,
              oneRan.status === 0 && oneRan.stdout.startsWith(`persist ${mode}: ${steps} steps`),
              shown(oneRan)
            )
          }
        }
      }
    }
  }

  // ---- nish/page/frame: the framebuffer presenter and the fixed-step loop ------------
  // tests/page-frame/check.mjs runs runtime/page-frame.mjs under Node against fake
  // WebGPU objects and prints a line per check. A real
  // browser is not run here: tests/page-frame/smoke-manual.cjs is the manual
  // Chromium smoke a change to the presenter is tried with.
  if (dealtHere("wasmPages")) {
    if (!only || "page-frame".includes(only)) {
      const res = spawnSync(process.execPath, [path.join(root, "tests", "page-frame", "check.mjs")], {
        cwd: root,
        encoding: "utf8",
      })
      // Each line is `ok <name>` or `not ok <name>\t<detail>`, and the last
      // `checks: <n>`: a run that stopped early prints fewer lines than it counts,
      // or no count at all. The count is pinned, so a check that goes missing
      // (a block skipped, a loop that ran short) is caught too; a check added or
      // removed moves it.
      const PAGE_FRAME_CHECKS = 70
      const out = res.stdout.split("\n")
      const lines = out.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
      const counted = out.find((line) => line.startsWith("checks: "))
      check(
        "page-frame: the checks ran to the end",
        res.status === 0 && counted === `checks: ${lines.length}` && lines.length === PAGE_FRAME_CHECKS,
        shown(res)
      )
      for (const line of lines) {
        const ok = line.startsWith("ok ")
        const rest = ok ? line.slice(3) : line.slice(7)
        const tab = rest.indexOf("\t")
        check(`page-frame: ${tab < 0 ? rest : rest.slice(0, tab)}`, ok, tab < 0 ? "" : rest.slice(tab + 1))
      }

      // The declarations type-check, with the DOM types, against a page using every export.
      const dir = path.join(buildDir, "page-frame")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      fs.copyFileSync(path.join(root, "runtime", "page-frame.d.ts"), path.join(dir, "nish-page-frame.d.mts"))
      fs.writeFileSync(
        path.join(dir, "page.ts"),
        [
          'import { createPresenter, runFixedStep } from "./nish-page-frame.mjs"',
          "",
          "export const start = async (canvas: HTMLCanvasElement, pixels: Int32Array): Promise<number> => {",
          "  const presenter = await createPresenter(canvas, {",
          "    onLost: (error: Error) => console.error(error.message),",
          "  })",
          "  presenter.resize(canvas.clientWidth, canvas.clientHeight, devicePixelRatio)",
          "  const loop = runFixedStep({",
          "    stepsPerSecond: 60,",
          "    maxStepsPerFrame: 4,",
          "    step: () => undefined,",
          "    render: (alpha: number, frameMs: number) => presenter.present(pixels, 4, 2),",
          "  })",
          "  const now: HTMLCanvasElement = presenter.canvas",
          "  loop.stop()",
          "  presenter.destroy()",
          "  return loop.refreshHz + loop.fps + now.width",
          "}",
          "",
        ].join("\n")
      )
      const config = path.join(dir, "tsconfig.json")
      fs.writeFileSync(
        config,
        JSON.stringify({
          extends: path.join(root, "tsconfig.json"),
          compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: true, noUnusedParameters: false },
          include: [],
          files: ["nish-page-frame.d.mts", "page.ts"].map((f) => path.join(dir, f)),
        })
      )
      const typed = typeCheckProject(config, root)
      check("page-frame: a page type-checks against runtime/page-frame.d.ts", typed.ok, typed.output)

      // The export a page imports. tests/suite/release.js holds the package to shipping both files.
      const exported = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).exports[
        "./page/frame"
      ]
      check(
        "page-frame: package.json exports ./page/frame",
        exported !== undefined &&
          exported.types === "./runtime/page-frame.d.ts" &&
          exported.default === "./runtime/page-frame.mjs",
        JSON.stringify(exported)
      )
    }

    // ---- nish/page/game: a nish/host/game module run on a page ------------------------
    // examples/game-starter/build.mjs links the starter game; tests/game-page/check.mjs
    // runs it under runtime/page-game.mjs in Node, with the fake canvases, clock, audio
    // and listeners of tests/page-frame/fakes.mjs, and prints a line per check.
    // tests/game-page/smoke-manual.cjs is the manual Chromium smoke.
    if (!only || "game-page".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`game-page: ${why}`)
      } else {
        const out = path.join(buildDir, "game-starter")
        // A build of this test's own, so an older one without the build's marker is no obstacle.
        fs.rmSync(out, { recursive: true, force: true })
        const built = spawnSync("node", ["examples/game-starter/build.mjs", "--nish", NISH, "--out", out], {
          cwd: root,
          encoding: "utf8",
        })
        // The count is pinned, as page-frame's is: a check that goes missing is caught.
        const GAME_PAGE_CHECKS = 84
        /** Runs tests/game-page/check.mjs over the build in `dir`: its result lines, and whether all of them ran. */
        const runChecks = (checksDir) => {
          const res = spawnSync(
            process.execPath,
            [path.join(root, "tests", "game-page", "check.mjs"), checksDir],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          const lines = res.stdout.split("\n")
          const results = lines.filter((line) => line.startsWith("ok ") || line.startsWith("not ok "))
          const counted = lines.find((line) => line.startsWith("checks: "))
          const complete =
            res.status === 0 && counted === `checks: ${results.length}` && results.length === GAME_PAGE_CHECKS
          return { res, results, complete }
        }
        if (
          check(
            "game-page: examples/game-starter/build.mjs links the starter game",
            built.status === 0,
            shown(built)
          )
        ) {
          const { res, results, complete } = runChecks(out)
          check("game-page: the checks ran to the end", complete, shown(res))
          for (const line of results) {
            const ok = line.startsWith("ok ")
            const rest = ok ? line.slice(3) : line.slice(7)
            const tab = rest.indexOf("\t")
            check(`game-page: ${tab < 0 ? rest : rest.slice(0, tab)}`, ok, tab < 0 ? "" : rest.slice(tab + 1))
          }
        }

        // The starter as a user has it: copied out of the repository beside an
        // installed nish package (node_modules/nish, here a link to this checkout)
        // and its node_modules/.bin/nish, built with a bare `node build.mjs`.
        const away = fs.mkdtempSync(path.join(os.tmpdir(), "nish-game-starter-"))
        // A copy with no package anywhere above it.
        const alone = fs.mkdtempSync(path.join(os.tmpdir(), "nish-game-alone-"))
        try {
          const copy = path.join(away, "my-game")
          fs.cpSync(path.join(root, "examples", "game-starter"), copy, {
            recursive: true,
            filter: (from) => path.basename(from) !== "dist",
          })
          fs.mkdirSync(path.join(away, "node_modules", ".bin"), { recursive: true })
          fs.symlinkSync(root, path.join(away, "node_modules", "nish"), "dir")
          // A shim, not a link: the compiler finds std/ and runtime/ from the path it was run by.
          const bin = path.join(away, "node_modules", ".bin", "nish")
          fs.writeFileSync(bin, `#!/bin/sh\nexec '${path.resolve(NISH)}' "$@"\n`, { mode: 0o755 })
          const copied = spawnSync(process.execPath, ["build.mjs"], { cwd: copy, encoding: "utf8" })
          if (
            check(
              "game-page: the starter copied out of the repository builds against the installed package",
              copied.status === 0,
              shown(copied)
            )
          ) {
            // What it built runs: every check the in-repo build passes, over dist/.
            const { res, results, complete } = runChecks(path.join(copy, "dist"))
            check(
              "game-page: the copied starter's dist/ passes every check",
              complete && results.every((line) => line.startsWith("ok ")),
              [...results.filter((line) => !line.startsWith("ok ")), shown(res)].join("\n")
            )
            const again = spawnSync(process.execPath, ["build.mjs"], { cwd: copy, encoding: "utf8" })
            check("game-page: build.mjs rebuilds into the dist/ it wrote", again.status === 0, shown(again))
          }

          // --out is emptied, so build.mjs refuses one it does not own, saying why,
          // and leaves it as it was; and a flag it does not know, or with no value.
          const foreign = path.join(away, "foreign")
          fs.mkdirSync(path.join(foreign, "nish"), { recursive: true })
          fs.writeFileSync(path.join(foreign, "notes.txt"), "mine\n")
          fs.writeFileSync(path.join(away, "a-file"), "mine\n")
          const bare = path.join(alone, "my-game")
          fs.cpSync(copy, bare, { recursive: true, filter: (from) => path.basename(from) !== "dist" })
          for (const [what, args, cwd, says] of [
            [
              "an --out holding the game",
              ["--out", away],
              copy,
              "holds the game, the package or the working directory",
            ],
            [
              "an --out at the root",
              ["--out", path.parse(away).root],
              copy,
              "holds the game, the package or the working directory",
            ],
            [
              "an --out at the working directory",
              ["--out", "."],
              copy,
              "holds the game, the package or the working directory",
            ],
            [
              "an --out holding files it did not write",
              ["--out", foreign],
              copy,
              "holds files this build did not write",
            ],
            [
              "an --out that is a file",
              ["--out", path.join(away, "a-file")],
              copy,
              "is a file; name a directory",
            ],
            ["a flag with no value", ["--out"], copy, "--out needs a value"],
            ["a flag it does not know", ["--ouput", "elsewhere"], copy, "unknown argument --ouput"],
            ["a directory without the nish package", [], bare, "the nish package is not installed here"],
          ]) {
            const refused = spawnSync(process.execPath, ["build.mjs", ...args], { cwd, encoding: "utf8" })
            check(
              `game-page: build.mjs refuses ${what}, saying so`,
              refused.status === 1 && refused.stderr.includes(says),
              shown(refused)
            )
          }
          check(
            "game-page: and the refusals left every directory as it was",
            fs.existsSync(path.join(copy, "game.ts")) &&
              fs.existsSync(path.join(foreign, "notes.txt")) &&
              fs.existsSync(path.join(foreign, "nish")) &&
              fs.readFileSync(path.join(away, "a-file"), "utf8") === "mine\n" &&
              !fs.existsSync(path.join(copy, "elsewhere")) &&
              !fs.existsSync(path.join(bare, "dist"))
          )
        } finally {
          fs.rmSync(away, { recursive: true, force: true })
          fs.rmSync(alone, { recursive: true, force: true })
        }
      }

      // The declarations type-check, with the DOM types, against a page using every export.
      const dir = path.join(buildDir, "game-page")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      fs.copyFileSync(path.join(root, "runtime", "page-game.d.ts"), path.join(dir, "page-game.d.ts"))
      fs.copyFileSync(path.join(root, "runtime", "page-frame.d.ts"), path.join(dir, "page-frame.d.ts"))
      fs.copyFileSync(path.join(root, "runtime", "page-socket.d.ts"), path.join(dir, "page-socket.d.ts"))
      fs.copyFileSync(path.join(root, "runtime", "page-datagram.d.ts"), path.join(dir, "page-datagram.d.ts"))
      fs.copyFileSync(path.join(root, "runtime", "page-fetch.d.ts"), path.join(dir, "page-fetch.d.ts"))
      fs.writeFileSync(
        path.join(dir, "page.ts"),
        [
          'import { DEFAULT_KEYS, DEFAULT_TOUCH, type Game, startGame } from "./page-game.js"',
          "",
          "export const start = async (canvas: HTMLCanvasElement): Promise<number> => {",
          '  const game: Game = await startGame(canvas, new URL("./game.wasm", document.baseURI), {',
          "    seed: 7,",
          '    save: "my-game",',
          '    keys: [...DEFAULT_KEYS, "w"],',
          '    touch: { zones: DEFAULT_TOUCH.zones, tap: " " },',
          "    stepsPerSecond: 120,",
          "    maxStepsPerFrame: 4,",
          "    sound: { muted: true },",
          "    loader: { load: async (source: WebAssembly.Module) => source },",
          "    imports: {},",
          "    onError: (error: unknown) => console.error(error),",
          "    signal: new AbortController().signal,",
          '    loaderUrl: new URL("./game.mjs", document.baseURI),',
          '    socket: { url: "/ws", WebSocket, maxQueuedBytes: 65536 },',
          "  })",
          "  game.muted = false",
          "  const running: boolean = game.running",
          "  const now: HTMLCanvasElement = game.presenter.canvas",
          "  game.stop()",
          '  await startGame(canvas, "game.wasm", { touch: false, sound: false })',
          "  return game.fps + game.refreshHz + now.width + (game.module === null || !running ? 0 : 1)",
          "}",
          "",
        ].join("\n")
      )
      const config = path.join(dir, "tsconfig.json")
      fs.writeFileSync(
        config,
        JSON.stringify({
          extends: path.join(root, "tsconfig.json"),
          compilerOptions: { lib: ["ES2022", "DOM"], skipLibCheck: false, noUnusedParameters: false },
          include: [],
          files: ["page-game.d.ts", "page.ts"].map((f) => path.join(dir, f)),
        })
      )
      const typed = typeCheckProject(config, root)
      check("game-page: a page type-checks against runtime/page-game.d.ts", typed.ok, typed.output)

      // The export a page imports. tests/suite/release.js holds the package to shipping its files.
      const exported = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8")).exports[
        "./page/game"
      ]
      check(
        "game-page: package.json exports ./page/game",
        exported !== undefined &&
          exported.types === "./runtime/page-game.d.ts" &&
          exported.default === "./runtime/page-game.mjs",
        JSON.stringify(exported)
      )
    }

    // ---- WP48 stage 6: a class's layout on wasm32 is LLVM's -----------------------------
    // computeLayout lays a pointer field (a class, nullable or not, a string, an
    // array) in the target's pointer width: four bytes under wasm32's `p:32:32`,
    // eight natively. The program below compiles with `--target wasm32`, and
    // `--emit-checked` prints the size, alignment and every field offset the
    // compiler recorded. For each class the test then asks LLVM: it appends to the
    // emitted module's types a function per number, `ptrtoint` of a `getelementptr` from
    // null (one past the struct for its size, into `{ i1, %T }` for its alignment,
    // to each field's index for its offset), and `opt -passes=instcombine` folds
    // each under the module's own data layout. The two must agree, the size must
    // be what `nish_alloc_struct` is asked for, and the linked node is pinned at 8
    // bytes on wasm32 and 16 natively, so a pointer slot back at 8 bytes fails.
    if (!only || "wasm32-layout".includes(only)) {
      if (!has("opt")) {
        skip("wasm32-layout: opt not installed: the data layout cannot fold the probes")
      } else {
        const dir = path.join(buildDir, "wasm32-layout")
        fs.rmSync(dir, { recursive: true, force: true })
        fs.mkdirSync(dir, { recursive: true })
        const entry = path.join(dir, "classes.ts")
        fs.writeFileSync(
          entry,
          `class Node {
  next: Node | null
  value: i32
  constructor(next: Node | null, value: i32) {
    this.next = next
    this.value = value
  }
}

class Mixed {
  a: f64
  link: Node | null
  n: i32
  b: i64
  name: string
  constructor(a: f64, link: Node | null, n: i32, b: i64, name: string) {
    this.a = a
    this.link = link
    this.n = n
    this.b = b
    this.name = name
  }
}

class Links {
  head: Node
  tail: Node | null
  mixed: Mixed | null
  count: i32
  items: i32[]
  done: boolean
  constructor(head: Node, tail: Node | null, mixed: Mixed | null, count: i32, items: i32[], done: boolean) {
    this.head = head
    this.tail = tail
    this.mixed = mixed
    this.count = count
    this.items = items
    this.done = done
  }
}

enum Kind {
  Round,
  Flat,
}

class Round {
  readonly kind: Kind.Round = Kind.Round
  r: f64
  constructor(r: f64) {
    this.r = r
  }
}

class Flat {
  readonly kind: Kind.Flat = Kind.Flat
  w: i32
  constructor(w: i32) {
    this.w = w
  }
}

const parse = (n: i32): Result<i32, string> => (n > 0 ? Ok(n) : Err("neg"))

const find = (n: i32, at: Node, code: i64): Result<Node, i64> => (n > 0 ? Ok(at) : Err(code))

class Wide {
  flag: boolean
  shape: Round | Flat
  tags: string[]
  nodes: Node[]
  outcome: Result<i32, string>
  last: u16
  constructor(flag: boolean, shape: Round | Flat, tags: string[], nodes: Node[], outcome: Result<i32, string>, last: u16) {
    this.flag = flag
    this.shape = shape
    this.tags = tags
    this.nodes = nodes
    this.outcome = outcome
    this.last = last
  }
}

export const main = (): i32 => {
  const a = new Node(null, 1)
  const b = new Node(a, 2)
  const m = new Mixed(1.5, b, 3, 4, "m")
  const l = new Links(a, b, m, 2, [1, 2, 3], true)
  const w = new Wide(true, new Flat(2), ["x", "y"], [a, b], parse(3), 4)
  const f = find(l.count, a, m.b)
  return (f.ok ? f.value.value : 0) + l.count + l.head.value + m.n + l.items.length + w.tags.length + w.nodes.length
}
`
        )
        const names = ["Node", "Mixed", "Links", "Wide"]
        // `struct T (class) size=S align=A`, then `  field f: T index=I offset=O`.
        const layouts = (args) => {
          const r = spawnNish([entry, "--emit-checked", ...args], { cwd: root, encoding: "utf8" })
          const found = new Map()
          let current = null
          for (const line of r.status === 0 ? r.stdout.split("\n") : []) {
            const struct = /^struct (\w+) \(class\) size=(\d+) align=(\d+)/.exec(line)
            if (struct !== null) {
              current = { size: Number(struct[2]), align: Number(struct[3]), fields: [] }
              found.set(struct[1], current)
              continue
            }
            const field = /^ {2}field (\w+): .* index=(\d+) offset=(\d+)/.exec(line)
            if (field !== null && current !== null) {
              current.fields.push({ name: field[1], index: Number(field[2]), offset: Number(field[3]) })
            }
          }
          return { r, found }
        }
        const wasm = layouts(["--target", "wasm32"])
        const native = layouts([])
        const ll = path.join(dir, "classes.ll")
        const emitted = spawnNish([entry, "--target", "wasm32", "-o", ll], { cwd: root, encoding: "utf8" })
        // A `Result` has no `--emit-checked` line: `-g` describes it from
        // `resultLayout`, so its composite's size and member offsets are the
        // compiler's numbers (#1749).
        const gll = path.join(dir, "classes.g.ll")
        const debugged = spawnNish([entry, "--target", "wasm32", "-g", "-o", gll], {
          cwd: root,
          encoding: "utf8",
        })
        // A class arm's struct name is spelled with a `$`, which a probe's own name
        // leaves out.
        const results = [
          { name: "nish_result.i32.str", label: "result.i32.str" },
          { name: "nish_result.$Node.i64", label: "result.Node.i64" },
        ]
        if (
          check(
            "wasm32-layout: the program compiles for wasm32 and both targets print every class's layout",
            wasm.r.status === 0 &&
              native.r.status === 0 &&
              emitted.status === 0 &&
              debugged.status === 0 &&
              names.every((n) => wasm.found.has(n)),
            `${shown(wasm.r)}\n${shown(emitted)}\n${shown(debugged)}`
          )
        ) {
          // One probe per number, each `add`ed to 0 so instcombine folds it.
          const probe = (label, type, gep) =>
            `define i64 @probe.${label}() {\n  %v = add i64 ptrtoint (${type}* getelementptr ${gep} to i64), 0\n  ret i64 %v\n}\n`
          const probes = []
          for (const name of names) {
            const t = `%struct.${name}`
            const info = wasm.found.get(name)
            probes.push(probe(`${name}.size`, t, `(${t}, ${t}* null, i32 1)`))
            probes.push(probe(`${name}.align`, t, `({ i1, ${t} }, { i1, ${t} }* null, i32 0, i32 1)`))
            for (const f of info.fields) {
              probes.push(probe(`${name}.${f.name}`, "i8", `(${t}, ${t}* null, i32 0, i32 ${f.index})`))
            }
          }
          for (const { name, label } of results) {
            const t = `%struct.${name}`
            probes.push(probe(`${label}.size`, t, `(${t}, ${t}* null, i32 1)`))
            probes.push(probe(`${label}.align`, t, `({ i1, ${t} }, { i1, ${t} }* null, i32 0, i32 1)`))
            for (const index of [0, 1, 2]) {
              probes.push(probe(`${label}.${index}`, "i8", `(${t}, ${t}* null, i32 0, i32 ${index})`))
            }
          }
          // The probes run in a module of their own: the emitted one's data layout
          // and type definitions, and nothing for instcombine to rewrite but them.
          const kept = fs
            .readFileSync(ll, "utf8")
            .split("\n")
            .filter((line) => line.startsWith("target datalayout") || /^%[\w.$]+ = type /.test(line))
          const probed = path.join(dir, "probed.ll")
          fs.writeFileSync(probed, `${kept.join("\n")}\n\n${probes.join("\n")}`)
          const folded = spawnSync("opt", ["-S", "-passes=instcombine", probed], {
            encoding: "utf8",
            maxBuffer: 1 << 28,
          })
          const llvm = new Map()
          for (const m of folded.stdout.matchAll(
            /define i64 @"?probe\.([\w.]+)"?\(\)[^{]*\{\n\s*ret i64 (\d+)/g
          )) {
            llvm.set(m[1], Number(m[2]))
          }
          const text = fs.readFileSync(ll, "utf8")
          for (const name of names) {
            const info = wasm.found.get(name)
            const mine = [
              `size=${info.size}`,
              `align=${info.align}`,
              ...info.fields.map((f) => `${f.name}=${f.offset}`),
            ]
            const theirs = [
              `size=${llvm.get(`${name}.size`)}`,
              `align=${llvm.get(`${name}.align`)}`,
              ...info.fields.map((f) => `${f.name}=${llvm.get(`${name}.${f.name}`)}`),
            ]
            check(
              `wasm32-layout: ${name}'s size, alignment and field offsets are what LLVM's wasm32 DataLayout gives %struct.${name}`,
              folded.status === 0 && mine.join(" ") === theirs.join(" "),
              `compiler: ${mine.join(" ")}\nLLVM:     ${theirs.join(" ")}\n${folded.stderr}`
            )
            // A class's own heap allocation is the call whose result is cast to
            // its struct on the next line, so two classes of one size cannot stand
            // in for each other. One that does not escape is an `alloca` of its
            // struct instead, sized by the type the probe above already pinned.
            const sites = [
              ...text.matchAll(
                new RegExp(
                  `call i8\\* @nish_alloc_struct\\(i64 (\\d+)\\)\\n\\s*%\\d+ = bitcast i8\\* %\\d+ to %struct\\.${name}\\*\\n`,
                  "g"
                )
              ),
            ].map((m) => Number(m[1]))
            const onStack = text.includes(`= alloca %struct.${name}, `)
            check(
              `wasm32-layout: every heap ${name} asks nish_alloc_struct for its ${info.size} bytes, and every ${name} is allocated`,
              (sites.length > 0 || onStack) && sites.every((size) => size === info.size),
              `allocation sizes cast to %struct.${name}*: ${sites.join(", ") || "none"}; alloca: ${onStack}`
            )
          }
          // The composite's size and alignment, then its `ok`, `value` and
          // `error` members' offsets, in bits as DWARF spells them.
          const dbg = fs.readFileSync(gll, "utf8")
          for (const { name, label } of results) {
            const composite = new RegExp(
              `!(\\d+) = distinct !DICompositeType\\(tag: DW_TAG_structure_type, name: "${name.replace(/[.$]/g, "\\$&")}", file: !\\d+, size: (\\d+), align: (\\d+)`
            ).exec(dbg)
            const offsets =
              composite === null
                ? []
                : [
                    ...dbg.matchAll(
                      new RegExp(
                        `DW_TAG_member, name: "(?:ok|value|error)", scope: !${composite[1]}, [^)]*offset: (\\d+)`,
                        "g"
                      )
                    ),
                  ].map((m) => Number(m[1]) / 8)
            const mine =
              composite === null
                ? "no composite"
                : `size=${composite[2] / 8} align=${composite[3] / 8} offsets=${offsets.join(",")}`
            const theirs = `size=${llvm.get(`${label}.size`)} align=${llvm.get(`${label}.align`)} offsets=${[
              0, 1, 2,
            ]
              .map((i) => llvm.get(`${label}.${i}`))
              .join(",")}`
            check(
              `wasm32-layout: -g describes %struct.${name} with the size, alignment and member offsets LLVM's wasm32 DataLayout gives it`,
              folded.status === 0 && mine === theirs,
              `compiler: ${mine}\nLLVM:     ${theirs}`
            )
          }
          // `Result<i32, string>` is `{ i1, i32, i8* }`: 12 bytes, so a pointer
          // payload back at offset 8 fails here as well as above.
          const resultSites = [
            ...text.matchAll(
              /call i8\* @nish_alloc_struct\(i64 (\d+)\)\n\s*%\d+ = bitcast i8\* %\d+ to %struct\.nish_result\.i32\.str\*\n/g
            ),
          ].map((m) => Number(m[1]))
          check(
            "wasm32-layout: `Result<i32, string>` is allocated in 12 bytes on wasm32 and `parse` claims dereferenceable(12)",
            resultSites.length > 0 &&
              resultSites.every((size) => size === 12) &&
              /dereferenceable\(12\) %struct\.nish_result\.i32\.str\* @parse\(/.test(text),
            `allocation sizes: ${resultSites.join(", ") || "none"}`
          )
          const node = wasm.found.get("Node")
          const nativeNode = native.found.get("Node")
          check(
            "wasm32-layout: `next: Node | null; value: i32` is 8 bytes, 4-aligned, on wasm32 and 16, 8-aligned, natively",
            node.size === 8 &&
              node.align === 4 &&
              nativeNode !== undefined &&
              nativeNode.size === 16 &&
              nativeNode.align === 8,
            `wasm32 ${JSON.stringify(node)}\nnative ${JSON.stringify(nativeNode)}`
          )
          // A wasm build inlines no array field (`BuildMode.layoutsShared`), so an
          // array of pointers stays one pointer to its header: the inline slots'
          // stride is only ever a native one.
          const wide = text.split("\n").find((line) => line.startsWith("%struct.Wide = type ")) ?? ""
          check(
            "wasm32-layout: `tags: string[]` and `nodes: Node[]` stay pointers to an array on wasm32, with no inline slots",
            wide ===
              "%struct.Wide = type { i1, %union.tagged*, %struct.nish_array*, %struct.nish_array*, %struct.nish_result.i32.str*, i16 }",
            wide
          )
        }
      }
    }

    // ---- WP50 stage 6: examples/wasm-arena, the acceptance example -------------------
    //
    // docs/wp50-wasm-host.md §10. examples/wasm-arena/build.mjs links client.ts for
    // the page (`--profile wasm-host`) and replay.ts natively under
    // `--deterministic`; node-run.mjs drives the page's own startArena under Node
    // with scripted input for a few thousand frames and prints the hash and the
    // recorded input. The same input replayed natively, and under the `--emit-ts`
    // reading of replay.ts, gives the same 64-bit hash. The ten-minute Chromium
    // soak is interop.yml's `arena` job.
    if (!only || "wasm-arena".includes(only)) {
      const why = wasmHostTools()
      if (why !== null) {
        skip(`wasm-arena: ${why}`)
      } else {
        const out = path.join(buildDir, "wasm-arena")
        fs.rmSync(out, { recursive: true, force: true })
        const built = spawnSync("node", ["examples/wasm-arena/build.mjs", "--nish", NISH, "--out", out], {
          cwd: root,
          encoding: "utf8",
        })
        if (
          check(
            "wasm-arena: build.mjs links the page module and the native replay",
            built.status === 0,
            shown(built)
          )
        ) {
          const frames = 3000
          const ran = spawnSync(
            "node",
            ["examples/wasm-arena/node-run.mjs", path.join(out, "web"), String(frames)],
            {
              cwd: root,
              encoding: "utf8",
            }
          )
          let page = null
          try {
            page = ran.status === 0 ? JSON.parse(ran.stdout) : null
          } catch {
            page = null
          }
          check(
            `wasm-arena: the page runs ${frames} frames under Node with memory and the arena's mark held still and no input dropped`,
            page !== null &&
              page.steady === true &&
              page.arenaBytes === 4 * 1024 * 1024 &&
              page.overflow === 0 &&
              page.ticks > frames,
            page === null ? shown(ran) : JSON.stringify({ ...page, runs: page.runs.length })
          )
          // The Safari fallback: the same page built whole over one memory, where the
          // memory it exports is the program's own.
          const oneOut = path.join(out, "one")
          const oneBuilt = spawnSync(
            "node",
            ["examples/wasm-arena/build.mjs", "--nish", NISH, "--out", oneOut],
            {
              cwd: root,
              encoding: "utf8",
              env: { ...process.env, NISH_WASM_MEMORIES: "1" },
              timeout: 600000,
            }
          )
          const oneRan =
            oneBuilt.status === 0
              ? spawnSync(
                  "node",
                  ["examples/wasm-arena/node-run.mjs", path.join(oneOut, "web"), String(frames)],
                  {
                    cwd: root,
                    encoding: "utf8",
                    timeout: 600000,
                  }
                )
              : oneBuilt
          let onePage = null
          try {
            onePage = oneRan.status === 0 ? JSON.parse(oneRan.stdout) : null
          } catch {
            onePage = null
          }
          check(
            `wasm-arena: built over one memory, the page runs the same ${frames} frames to the default build's hash, steady, in the memory it exports`,
            page !== null &&
              page.byteLength !== page.arenaBytes &&
              onePage !== null &&
              onePage.steady === true &&
              onePage.overflow === 0 &&
              onePage.arenaBytes === onePage.byteLength &&
              onePage.arenaBytes === page.arenaBytes &&
              onePage.ticks === page.ticks &&
              onePage.hash === page.hash,
            onePage === null ? shown(oneRan) : JSON.stringify({ ...onePage, runs: onePage.runs.length })
          )
          if (page !== null) {
            const args = ["1", String(page.ticks), ...page.runs]
            const want = `ticks ${page.ticks} hash ${page.hash}\n`
            const native = spawnSync(path.join(out, "replay"), args, { encoding: "utf8" })
            check(
              `wasm-arena: the recorded input replays natively to the page's hash (${page.hash}, ${page.ticks} ticks)`,
              native.status === 0 && native.stdout === want,
              `want ${want}${shown(native)}`
            )
            const emitted = path.join(out, "ts")
            const ts = spawnNish(["examples/wasm-arena/replay.ts", "--deterministic", "--emit-ts", emitted], {
              cwd: root,
              encoding: "utf8",
            })
            const node =
              ts.status === 0
                ? spawnSync("node", [...emitTsNodeFlags, path.join(emitted, "entry.ts"), ...args], {
                    cwd: root,
                    encoding: "utf8",
                  })
                : ts
            check(
              "wasm-arena: the --emit-ts reading of replay.ts gives the same hash under Node",
              node.status === 0 && node.stdout === want,
              `want ${want}${shown(node)}`
            )
          }
          // The replay the user guide shows (docs/guide/using-nish/interop.md), pinned to the hash it prints there.
          const sample = spawnSync(path.join(out, "replay"), ["1", "120", "44x1", "36x5", "39x1"], {
            encoding: "utf8",
          })
          const sampleWant = "ticks 120 hash d26f9b16ccb7478a\n"
          check(
            "wasm-arena: the user guide's sample replay prints the hash the guide shows",
            sample.status === 0 && sample.stdout === sampleWant,
            `want ${sampleWant}${shown(sample)}`
          )
        }
      }
    }
  }
}

export const wasmHostExportsSections = () => {
  if (!picks("wasmHostExports")) {
    return
  }
  // ---- wasm-host: a dependency's function is no export, so the link drops the unused ones
  // scripts/build.sh's wasm-host list holds the root package's functions alone: no loader
  // names another, and an export is a root `--gc-sections` keeps. The program below calls two
  // of nish/host/ring's functions; the rest of that module must not ship.
  if (!only || "wasm-host-exports".includes(only)) {
    const why = wasmHostTools()
    if (why !== null) {
      skip(`wasm-host-exports: ${why}`)
    } else {
      const dir = path.join(buildDir, "wasm-host-exports")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const at = (name) => path.join(dir, name)
      fs.writeFileSync(
        at("main.ts"),
        `import { ringPush, ringSize } from "nish/host/ring"

const WORDS = new Int32Array(2 + 8)

/** Queues one word; false when the ring is full. */
export const put = (word: i32): boolean => {
  return ringPush(WORDS, word)
}

/** How many words wait. */
export const waiting = (): i32 => {
  return ringSize(WORDS)
}
`
      )
      // One memory (`--memories 1`): its exports are the program's functions and `memory`
      // alone, where a two-memory link adds the mirror's entry points.
      const compiled = spawnNish(
        [
          at("main.ts"),
          "--target",
          "wasm32",
          "--memories",
          "1",
          "--emit-dts",
          at("main.d.ts"),
          "-o",
          `${at("ll")}/`,
        ],
        {
          cwd: root,
          encoding: "utf8",
        }
      )
      check(
        "wasm-host-exports: a module that calls two of nish/host/ring's functions compiles for wasm32",
        compiled.status === 0,
        shown(compiled)
      )
      const linked =
        compiled.status === 0
          ? wasmHostLink(
              [at("ll/main.ll"), at("ll/ring.ll")],
              ["-o", at("main.wasm"), "--profile", "wasm-host", "--memories", "1"]
            )
          : null
      check(
        "wasm-host-exports: it links under --profile wasm-host",
        linked?.status === 0,
        linked === null ? "" : shown(linked)
      )
      if (linked?.status === 0) {
        const ringDefines = [
          ...fs
            .readFileSync(at("ll/ring.ll"), "utf8")
            .matchAll(/^define (?!internal|private)[^@\n]*@"?([^"(\s]+)"?\(/gm),
        ].map((m) => m[1])
        check(
          "wasm-host-exports: nish/host/ring's IR defines its public functions under the nish. prefix, the two called and more than four others",
          ringDefines.includes("nish.ringPush") &&
            ringDefines.includes("nish.ringSize") &&
            ringDefines.includes("nish.byteRingShift") &&
            ringDefines.every((name) => name.startsWith("nish.")) &&
            ringDefines.length > 6,
          ringDefines.join(" ")
        )
        const bytes = fs.readFileSync(at("main.wasm"))
        const module = new WebAssembly.Module(bytes)
        const exported = WebAssembly.Module.exports(module)
        const functions = exported.filter((e) => e.kind === "function").map((e) => e.name)
        check(
          "wasm-host-exports: the linked module exports the program's functions and no standard library function",
          functions.sort().join(" ") === "put waiting" && !exported.some((e) => e.name.startsWith("nish.")),
          exported.map((e) => `${e.kind} ${e.name}`).join(", ")
        )
        // IR without the compiler's `; nish.exports` line (a host compile with no loader, or not
        // the compiler's) exports its external defines, less the standard library's.
        const plain = ["main", "ring"].map((name) => {
          const text = fs.readFileSync(at(`ll/${name}.ll`), "utf8")
          fs.writeFileSync(at(`${name}.plain.ll`), text.replace(/^; nish\.exports.*\n/m, ""))
          return [text, at(`${name}.plain.ll`)]
        })
        const plainLink = wasmHostLink(
          plain.map(([, file]) => file),
          ["-o", at("plain.wasm"), "--profile", "wasm-host", "--memories", "1"]
        )
        check(
          "wasm-host-exports: the compiler names each module's exports in its IR, and the same IR without that line links to the same module",
          plain[0][0].includes("\n; nish.exports put waiting\n") &&
            plain[1][0].includes("\n; nish.exports\n") &&
            plainLink.status === 0 &&
            fs.readFileSync(at("plain.wasm")).equals(bytes),
          shown(plainLink)
        )
        // The function section (id 3) holds one entry per function the module defines.
        const defined = (() => {
          const leb = (start) => {
            let value = 0
            let shift = 0
            let i = start
            for (;;) {
              const b = bytes[i++]
              value |= (b & 0x7f) << shift
              if ((b & 0x80) === 0) {
                return [value, i]
              }
              shift += 7
            }
          }
          let i = 8
          while (i < bytes.length) {
            const id = bytes[i]
            const [size, body] = leb(i + 1)
            if (id === 3) {
              return leb(body)[0]
            }
            i = body + size
          }
          return -1
        })()
        check(
          "wasm-host-exports: its code holds fewer functions than nish/host/ring defines, the unused ones dropped at the link",
          defined >= 4 && defined < ringDefines.length,
          `${defined} functions in the module, ${ringDefines.length} public defines in ring.ll`
        )
        const instance = new WebAssembly.Instance(module, {})
        const { put, waiting } = instance.exports
        const seen = [waiting(), put(7), put(9), waiting()]
        for (let i = 0; i < 6; i++) {
          put(i)
        }
        seen.push(waiting(), put(1))
        check(
          "wasm-host-exports: the two it calls still work: words queue, the count follows, and a full ring refuses",
          seen.join(",") === "0,1,1,2,8,0",
          seen.join(",")
        )
      }

      // The same rule for a package of node_modules, whose symbols carry its own name and so
      // read like a class's methods: `fmtlib.widen` beside the program's `Point.shifted`. The
      // compiler names the program's functions on each module's `; nish.exports` line, and the
      // link exports those alone.
      const app = path.join(dir, "packages")
      const write = (name, text) => {
        fs.mkdirSync(path.dirname(path.join(app, name)), { recursive: true })
        fs.writeFileSync(path.join(app, name), text)
      }
      const manifest = (name) =>
        JSON.stringify({ name, version: "1.0.0", exports: { ".": { nish: "./index.ts" } } })
      write("package.json", JSON.stringify({ name: "app", private: true }))
      write("node_modules/fmtlib/package.json", manifest("fmtlib"))
      write(
        "node_modules/fmtlib/index.ts",
        `import { deep } from "./inner"

const SCRATCH = new Int32Array(8)

export class Shape {
  side: i32
  constructor(side: i32) {
    this.side = side
  }
  area(): i32 {
    return this.side * this.side
  }
  unusedMethod(): i32 {
    return this.side
  }
}

export const widen = (n: i32): i32 => {
  SCRATCH[0] = n
  return deep(SCRATCH[0]) * 2
}

export const unusedExport = (n: i32): string => \`unused \${n}\`
`
      )
      write("node_modules/fmtlib/inner.ts", "export const deep = (n: i32): i32 => n + 7\n")
      write("node_modules/@scope/tools/package.json", manifest("@scope/tools"))
      write(
        "node_modules/@scope/tools/index.ts",
        `export const measure = (values: i32[]): i32 => toI32(values.length)

export const pick = <T>(value: T, other: T): T => value

export const neverCalled = (values: i32[]): i32 => toI32(values.length) * 2
`
      )
      write(
        "main.ts",
        `import { measure, pick } from "@scope/tools"
import { Shape, widen } from "fmtlib"

const CACHE = new Int32Array(4)

export class Point {
  x: i32
  constructor(x: i32) {
    this.x = x
  }
  shifted(by: i32): i32 {
    return this.x + by
  }
}

const helper = (n: i32): i32 => n * 3

export const format = (n: i32): i32 => {
  CACHE[0] = n
  return widen(helper(new Point(n).shifted(1))) + new Shape(n).area() + pick(n, 2)
}

export const lengths = (values: i32[]): i32 => measure(values)

export const each = (n: i32, f: (at: i32) => i32): i32 => f(n)

export const weighed = (values: i32[], n: i32): i32 => each(n, (at) => at + toI32(values.length))

export const main = (): i32 => format(1)
`
      )
      const arena = [
        "nish_alloc_array",
        "nish_arena_mark",
        "nish_arena_release",
        "nish_free_arena",
        "nish_reset_arena",
      ]
      const crossing = [
        "nish_alloc_array_from",
        "nish_exchange",
        "nish_exchange_high",
        "nish_exchange_reset",
        "nish_export_out",
        "nish_memory_bytes",
        "nish_mirror_in",
        "nish_page_copy_in",
        "nish_page_copy_out",
        "nish_page_fill",
        "nish_page_grow",
      ]
      // Neither the entry `main` nor `each` specialised to `weighed`'s arrow: no loader names one.
      const program = ["Point.constructor", "Point.shifted", "format", "lengths", "weighed"]
      // The loader's `layout` reads a dependency's storage as well as the program's.
      const storage = ["nish_storage_0_CACHE.data", "nish_storage_2_SCRATCH.data"]
      for (const memories of ["1", "2"]) {
        const out = path.join(app, memories)
        const named = memories === "1" ? "one memory" : "two memories"
        const built = spawnNish(
          [
            path.join(app, "main.ts"),
            "--target",
            "wasm32",
            "--memories",
            memories,
            "--emit-dts",
            path.join(out, "main.d.ts"),
            "-o",
            `${path.join(out, "ll")}/`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        const lls =
          built.status === 0
            ? fs
                .readdirSync(path.join(out, "ll"))
                .filter((name) => name.endsWith(".ll"))
                .map((name) => path.join(out, "ll", name))
            : []
        const wasm = path.join(out, "main.wasm")
        const link =
          built.status === 0
            ? wasmHostLink(
                [...lls, path.join(root, "runtime", "runtime-wasm.c")],
                ["-o", wasm, "--profile", "wasm-host", "--memories", memories]
              )
            : built
        if (
          !check(
            `wasm-host-exports: a program over a package and a scoped package builds for ${named}`,
            lls.length === 4 && link.status === 0,
            `${lls.join(" ")}\n${shown(link)}`
          )
        ) {
          continue
        }
        const names = WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(wasm)))
          .map((e) => e.name)
          .sort()
        const want = [
          "memory",
          ...program,
          ...storage,
          ...arena,
          ...(memories === "2" ? crossing : []),
        ].sort()
        check(
          `wasm-host-exports: over ${named} it exports the program's functions and methods, the runtime's entry points and module storage, and no function of either package`,
          names.join(" ") === want.join(" "),
          `want ${want.join(" ")}\ngot  ${names.join(" ")}`
        )
        const ran = spawnSync(
          process.execPath,
          [
            "--input-type=module",
            "-e",
            `import fs from "node:fs"
const { loadSync } = await import(${JSON.stringify(pathToFileURL(path.join(out, "main.mjs")).href)})
const app = loadSync(fs.readFileSync(${JSON.stringify(wasm)}))
const { CACHE, SCRATCH } = app.views().storage
console.log(app.format(5), app.lengths(new Int32Array(3)), app.weighed(new Int32Array(3), 4), app.views().storage.CACHE[0], app.views().storage.SCRATCH[0], CACHE.length, SCRATCH.length)`,
          ],
          { cwd: root, encoding: "utf8" }
        )
        check(
          `wasm-host-exports: over ${named} its generated loader calls every export it lists and reads both packages' storage`,
          ran.status === 0 && ran.stdout === "80 3 7 5 18 4 8\n",
          shown(ran)
        )
      }
    }
  }
}

export const hostDatagramE2eSections = () => {
  if (!picks("hostDatagramE2e")) {
    return
  }
  // --- nish/host/datagram in a real browser, against a real server (WP111 S11) ---
  // tests/host-datagram/e2e/server.ts.txt is a native echo server on nish/net/webtransport and
  // game.ts.txt a page game over nish/host/datagram, kept as .txt as host-socket-e2e's are.
  // check.mjs serves page.html to headless Chromium, which dials the server by its
  // certificate's hash. This section is after the stop because only CI's shard 1 installs
  // Chromium, through the playground's Playwright: where that is installed a missing browser
  // fails here by name, and where it is not the section is a counted skip.
  if (!only || "host-datagram-e2e".includes(only)) {
    const why = wasmHostTools()
    const playgroundPackage = path.join(root, "playground", "package.json")
    const hasPlaywright = (() => {
      try {
        createRequire(playgroundPackage).resolve("playwright")
        return true
      } catch {
        return false
      }
    })()
    if (why !== null) {
      skip(`host-datagram-e2e: ${why}`)
    } else if (!hasPlaywright) {
      skip("host-datagram-e2e: no Playwright to drive Chromium (npm ci --prefix playground)")
    } else {
      const dir = path.join(buildDir, "host-datagram-e2e")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(path.join(dir, "src"), { recursive: true })
      const at = (name) => path.join(dir, name)
      /** Every `.ll` the compiler wrote into `dir/<name>`. */
      const units = (name) =>
        fs
          .readdirSync(at(name))
          .filter((file) => file.endsWith(".ll"))
          .sort()
          .map((file) => path.join(at(name), file))
      for (const name of ["server.ts", "game.ts"]) {
        fs.copyFileSync(path.join(root, "tests", "host-datagram", "e2e", `${name}.txt`), at(`src/${name}`))
      }
      const server = spawnNish([at("src/server.ts"), "--allow-panics", "-o", `${at("server-ll")}/`], {
        cwd: root,
        encoding: "utf8",
      })
      const game = spawnNish(
        [
          at("src/game.ts"),
          "--target",
          "wasm32",
          "--emit-dts",
          at("game/game.d.ts"),
          "-o",
          `${at("game-ll")}/`,
        ],
        { cwd: root, encoding: "utf8" }
      )
      const compiled = check(
        "host-datagram-e2e: the echo server compiles natively, and the game for wasm32",
        server.status === 0 && game.status === 0,
        shown(server) + shown(game)
      )
      const links = compiled
        ? [
            wasmHostLink(
              [...units("server-ll"), "runtime/runtime.c"],
              ["-o", at("server"), "--profile", "speed"]
            ),
            wasmHostLink(
              [...units("game-ll"), "runtime/runtime-wasm.c"],
              ["-o", at("game/game.wasm"), "--profile", "wasm-host"]
            ),
          ]
        : []
      if (
        compiled &&
        check(
          "host-datagram-e2e: the server links natively and the game as wasm-host",
          links.every((res) => res.status === 0),
          links.map(shown).join("")
        )
      ) {
        relayDatagram(
          "host-datagram-e2e",
          ["e2e", "check.mjs"],
          [dir, playgroundPackage],
          "the checks ran to the end",
          15
        )
        // The same check under each mutant of runtime/page-datagram.mjs: the guard a check is
        // cited for is removed in memory, and that check is the first to fail.
        relayDatagram(
          "host-datagram-e2e",
          ["e2e", "mutants.mjs"],
          [dir, playgroundPackage],
          "every page-datagram mutant was run",
          7
        )
      }
    }
  }
}

export const gameInstallSections = async () => {
  if (!picks("gameInstall")) {
    return
  }
  // --- The starter game with C in it, and installed to a home screen (WP115 S6) ---
  // examples/game-starter/build.mjs hands the game's `nish.link` to the link, which a copy of the
  // starter with one C file shows. tests/game-install/check.mjs then opens three builds of the
  // starter in headless Chromium: installable, one build replacing another, and no server. The
  // section is after the stop for the reason host-datagram-e2e is: only shard 1 has Chromium.
  if (!only || "game-install".includes(only)) {
    const why = wasmHostTools()
    if (why !== null) {
      skip(`game-install: ${why}`)
      return
    }
    const dir = path.join(buildDir, "game-install")
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    const starter = path.join(root, "examples", "game-starter")
    /** A copy of the starter in `dir/<name>-src`. */
    const copy = (name) => {
      const to = path.join(dir, `${name}-src`)
      fs.cpSync(starter, to, { recursive: true, filter: (from) => path.basename(from) !== "dist" })
      return to
    }
    /** The starter at `from` built into `dir/<name>`. */
    const build = (from, name, ...flags) =>
      spawnAsync(
        process.execPath,
        [path.join(from, "build.mjs"), "--nish", NISH, "--out", path.join(dir, name), ...flags],
        {
          cwd: root,
          encoding: "utf8",
          timeout: 300000,
          env: { ...process.env, WASI_SYSROOT: WASI_SYSROOT ?? "" },
        }
      )

    if (!WASI_SYSROOT || !has("clang")) {
      skip("game-install: needs clang and a WASI sysroot (set WASI_SYSROOT) to link C into the starter")
    } else {
      const from = copy("with-c")
      fs.writeFileSync(
        path.join(from, "package.json"),
        JSON.stringify({ name: "my-game", private: true, nish: { link: { sources: ["one.c"] } } })
      )
      fs.writeFileSync(path.join(from, "one.c"), "int one_more(int n) { return n + 1; }\n")
      fs.appendFileSync(
        path.join(from, "game.ts"),
        [
          "",
          "declare function one_more(n: i32): i32",
          "/** What the C file answers. */",
          "export const oneMore = (n: i32): i32 => one_more(n)",
          "",
        ].join("\n")
      )
      const built = await build(from, "with-c", "--memory", "32")
      if (
        check(
          "game-install: a copy of the starter with one C file in nish.link builds",
          built.status === 0,
          shown(built)
        )
      ) {
        const ran = spawnSync(
          process.execPath,
          [
            "--input-type=module",
            "-e",
            `import fs from "node:fs"
             const { load } = await import(${JSON.stringify(pathToFileURL(path.join(dir, "with-c", "game.mjs")).href)})
             const game = await load(fs.readFileSync(${JSON.stringify(path.join(dir, "with-c", "game.wasm"))}))
             console.log(game.oneMore(41))`,
          ],
          { cwd: root, encoding: "utf8", timeout: 60000 }
        )
        check("game-install: and its C runs in the built module", ran.stdout === "42\n", shown(ran))
        const played = spawnSync(
          process.execPath,
          [path.join(root, "tests", "game-page", "check.mjs"), path.join(dir, "with-c")],
          { cwd: root, encoding: "utf8", timeout: 120000 }
        )
        check(
          "game-install: and the game with C in it passes every check game-page makes",
          played.status === 0 && /^checks: \d+$/m.test(played.stdout) && !/^not ok /m.test(played.stdout),
          shown(played)
        )
      }
    }

    const playgroundPackage = path.join(root, "playground", "package.json")
    try {
      createRequire(playgroundPackage).resolve("playwright")
    } catch {
      skip("game-install: no Playwright to drive Chromium (npm ci --prefix playground)")
      return
    }
    // One file more than the starter, in a directory and with a name an address has to escape.
    // Beside it a link to a file, and a file in a dot directory. Both builds have them, and the
    // two titles are as long as each other, so that the builds differ only in what their files hold.
    const first = copy("first")
    fs.mkdirSync(path.join(first, "install", "levels"))
    fs.writeFileSync(path.join(first, "install", "levels", "one@2x #1.txt"), "kept\n")
    fs.symlinkSync(path.join("..", "..", "game.ts"), path.join(first, "install", "levels", "link.txt"))
    fs.mkdirSync(path.join(first, "install", ".well-known"))
    fs.writeFileSync(path.join(first, "install", ".well-known", "app.json"), "{}\n")
    const second = path.join(dir, "second-src")
    fs.cpSync(first, second, { recursive: true })
    const page = path.join(second, "index.html")
    fs.writeFileSync(
      page,
      fs.readFileSync(page, "utf8").replace(/<title>.*<\/title>/, "<title>second build</title>")
    )
    // The tag written another way, which the build does not find to take out.
    const spaced = copy("spaced")
    const tagged = path.join(spaced, "index.html")
    fs.writeFileSync(
      tagged,
      fs.readFileSync(tagged, "utf8").replace('src="./register.mjs"', "src='./register.mjs'")
    )
    const [refused, ...builds] = await Promise.all([
      build(spaced, "spaced", "--no-install"),
      build(first, "first"),
      build(second, "second", "--memory", "17"),
      build(starter, "bare", "--no-install"),
    ])
    check(
      "game-install: --no-install refuses a page it cannot take register.mjs out of",
      refused.status !== 0 && refused.stderr.includes("--no-install cannot take register.mjs out"),
      shown(refused)
    )
    if (
      check(
        "game-install: the starter builds, again with a change, and with --no-install",
        builds.every((res) => res.status === 0),
        builds.map(shown).join("")
      )
    ) {
      const fileOf = (name, file) => path.join(dir, name, file)
      const worker = fs.readFileSync(fileOf("first", "sw.js"), "utf8")
      check(
        "game-install: a link in install/ is built as the file it names, and the worker keeps it",
        fs.lstatSync(fileOf("first", "levels/link.txt")).isFile() && worker.includes('"levels/link.txt"'),
        worker.slice(0, 1200)
      )
      check(
        "game-install: a file in a dot directory is built, and left out of the worker's list",
        fs.existsSync(fileOf("first", ".well-known/app.json")) && !worker.includes("app.json"),
        worker.slice(0, 1200)
      )
      const sizes = ["first", "second"].map((name) => fs.statSync(fileOf(name, "index.html")).size)
      check(
        "game-install: the two builds' pages are of one size, so only a hash of what they hold differs",
        sizes[0] === sizes[1],
        sizes.join(" and ")
      )
      relayDatagram(
        "game-install",
        ["..", "game-install", "check.mjs"],
        [dir, playgroundPackage],
        "the checks ran to the end",
        22
      )
    }
  }
}

export const closureSignalsWasiSections = async () => {
  if (!picks("closureSignalsWasi")) {
    return
  }
  // --- WP93 S5: the signals graph on native and wasm32, in both forms ---
  // `closure_signals` (context form) and `closure_signals_inline` (closure form)
  // are one counter, doubled, filtered-list and effect graph. The case loop runs
  // each natively against its `.out`; here both are linked with
  // `--profile wasi`, run under Node's WASI, and must print that same `.out`,
  // and the two `.out` files must be equal, so the forms agree on both targets.
  if (!only || "closure_signals wasi".includes(only)) {
    const forms = ["closure_signals", "closure_signals_inline"]
    const outs = forms.map((form) => fs.readFileSync(path.join(casesDir, `${form}.out`), "utf8"))
    check(
      "closure_signals: the context and closure forms expect the same stdout",
      outs[0] === outs[1] && outs[0].includes("doubled ran"),
      outs.join("\n---\n")
    )
    if (WASI_SYSROOT && has("wasm-ld")) {
      for (const [i, form] of forms.entries()) {
        const dir = path.join(buildDir, `${form}.wasi`)
        fs.mkdirSync(dir, { recursive: true })
        const module = path.join(dir, `${form}.wasm`)
        const built = spawnNish(
          [path.join(casesDir, `${form}.ts`), "-o", dir + path.sep, "--link", module, "--profile", "wasi"],
          { cwd: root, encoding: "utf8", timeout: 300000 }
        )
        const ran =
          built.status === 0
            ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
                cwd: root,
                encoding: "utf8",
                timeout: 60000,
              })
            : built
        check(
          `${form}: the \`--profile wasi\` build (sysroot ${WASI_SYSROOT}) prints its native .out under Node's WASI`,
          ran.status === 0 && ran.stdout === outs[i],
          shown(ran)
        )
      }
    } else {
      skip(
        `skipped: closure_signals: no WASI sysroot${has("wasm-ld") ? "" : " and no wasm-ld"} (set WASI_SYSROOT): the wasm32 runs of the signals graph are not run`
      )
    }
  }

  // --- WP93 S5: the closure form's derivations allocate nothing to be made ---
  // In `closure_signals_inline`'s main, the three closures handed to
  // `computed` and `effect` are built as `{ i32, [N x i64] }` values with one,
  // two and three captures, and no allocator is called from the first closure
  // built to the `effect` call. A copy whose effect reads its counter through a
  // boxed environment (`const env = [count]`) calls one there, so the window
  // is shown to find an allocation where there is one. What the graph's
  // objects (`Computed`, the effects list, each recomputed list) allocate is
  // outside the window and is not what this pins.
  if (!only || "closure_signals_inline".includes(only)) {
    const dir = path.join(buildDir, "closure_signals_inline.allocations")
    fs.mkdirSync(dir, { recursive: true })
    const source = fs.readFileSync(path.join(casesDir, "closure_signals_inline.ts"), "utf8")
    const emit = (label, text) => {
      const ts = path.join(dir, `${label}.ts`)
      const ll = path.join(dir, `${label}.ll`)
      fs.writeFileSync(ts, text)
      const built = spawnNish([ts, "-o", ll], { cwd: root, encoding: "utf8", timeout: 120000 })
      return built.status === 0 ? fs.readFileSync(ll, "utf8") : `failed: ${shown(built)}`
    }
    // From the first closure value main builds to the call that hands the last
    // one to `effect`.
    const window = (ir) => {
      const body = /^define [^\n]*@nish_main\(\)[^\n]*\{\n([\s\S]*?)\n\}/m.exec(ir)?.[1] ?? ""
      const start = body.search(/insertvalue \{ i32, \[\d+ x i64\] \} zeroinitializer/)
      const end = body.indexOf("call void @effect(")
      return start < 0 || end < start ? null : body.slice(start, end)
    }
    const allocations = (text) => [...text.matchAll(/call [^@\n]*@nish_alloc\w*/g)].map((m) => m[0])
    const plain = emit("plain", source)
    const effectAt = "  effect(rt, (): void => {\n    console.log(`count ${count.get()}"
    const boxed = emit(
      "boxed",
      source.replace(
        effectAt,
        "  const env = [count]\n  effect(rt, (): void => {\n    console.log(`count ${env[0].get()}"
      )
    )
    const shape = window(plain)
    check(
      "closure_signals_inline: main builds its 1-, 2- and 3-capture closures and calls no allocator to make them",
      shape !== null &&
        [1, 2, 3].every((n) => shape.includes(`insertvalue { i32, [${n} x i64] } zeroinitializer`)) &&
        allocations(shape).length === 0,
      plain.startsWith("failed") ? plain.slice(0, 600) : (shape ?? "no window").slice(0, 2000)
    )
    const boxedShape = window(boxed)
    check(
      "closure_signals_inline: a copy whose effect captures a boxed environment calls an allocator in that window",
      source.includes(effectAt) && boxedShape !== null && allocations(boxedShape).length > 0,
      boxed.startsWith("failed") ? boxed.slice(0, 600) : (boxedShape ?? "no window").slice(0, 2000)
    )
  }

  // --- WP92 S1: the signals design note's sketches hold under the compiler under test ---
  // `docs/wp92-signals.md` rests on seven programs, on four ways to keep a string
  // computed's text, on what a read costs and on the spellings the compiler
  // refuses. Each program checks itself and exits 1 on a wrong answer, so it must
  // link, exit 0 and print no `FAIL`; each refused spelling must still give the
  // code the note quotes. The programs are named one by one so that knip sees them
  // used, and the directory is read so that one added without a line here fails.
  if (!only || "wp92-signals".includes(only)) {
    const { fileURLToPath } = await import("node:url")
    const { refusals } = await import("../../docs/wp92-signals/refused.mjs")
    const { OPTIONS } = await import("../../docs/wp92-signals/text-memory/run.mjs")
    const { MODES } = await import("../../docs/wp92-signals/read-cost/run.mjs")
    // Each with how many lines it prints, so a sketch that returns early fails.
    const sketches = [
      [import.meta.resolve("../../docs/wp92-signals/bindings.ts"), 12],
      [import.meta.resolve("../../docs/wp92-signals/graph.ts"), 75],
      [import.meta.resolve("../../docs/wp92-signals/hud.ts"), 4],
      [import.meta.resolve("../../docs/wp92-signals/input.ts"), 10],
      [import.meta.resolve("../../docs/wp92-signals/list.ts"), 11],
      [import.meta.resolve("../../docs/wp92-signals/theme.ts"), 5],
      [import.meta.resolve("../../docs/wp92-signals/todo.ts"), 5],
    ].map(([url, lines]) => ({ file: fileURLToPath(url), flags: [], prints: "ok  ", lines }))
    const memory = [
      import.meta.resolve("../../docs/wp92-signals/text-memory/kept.ts"),
      import.meta.resolve("../../docs/wp92-signals/text-memory/arena.ts"),
      import.meta.resolve("../../docs/wp92-signals/text-memory/writer.ts"),
      import.meta.resolve("../../docs/wp92-signals/text-memory/region.ts"),
    ].map((url) => {
      const file = fileURLToPath(url)
      const option = OPTIONS.find(({ name }) => name === path.basename(file, ".ts"))
      return { file, flags: option?.flags ?? [], prints: "changed 1000\n" }
    })
    const readCost = {
      file: fileURLToPath(import.meta.resolve("../../docs/wp92-signals/read-cost/read.ts")),
      flags: [],
      prints: "read ",
    }
    const programs = [...sketches, ...memory, readCost]
    const at = path.join(root, "docs", "wp92-signals")
    const onDisk = [at, path.join(at, "text-memory"), path.join(at, "read-cost")].flatMap((folder) =>
      fs
        .readdirSync(folder)
        .filter((name) => name.endsWith(".ts"))
        .map((name) => path.join(folder, name))
    )
    check(
      "wp92-signals: every program in docs/wp92-signals/, its text-memory/ and its read-cost/ is run here",
      onDisk.length === programs.length && onDisk.every((file) => programs.some((p) => p.file === file)),
      onDisk.join("\n")
    )
    const dir = path.join(buildDir, "wp92-signals")
    fs.mkdirSync(dir, { recursive: true })
    for (const { file, flags, prints, lines } of programs) {
      const name = path.relative(at, file)
      const exe = path.join(dir, path.basename(file, ".ts"))
      const built = spawnNish([file, "-o", `${exe}-ll/`, "--link", exe, ...flags], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      const ran = built.status === 0 ? spawnSync(exe, [], { encoding: "utf8", timeout: 60000 }) : built
      check(
        `wp92-signals: ${name} links${flags.length > 0 ? ` with ${flags.join(" ")}` : ""}, exits 0 and finds nothing wrong`,
        ran.status === 0 &&
          ran.stdout.includes(prints) &&
          !ran.stdout.includes("FAIL") &&
          (lines === undefined || ran.stdout.split(prints).length - 1 === lines),
        shown(ran)
      )
    }
    // The read-cost table compares three ways to do the same reads, so they must
    // answer the same sum.
    const sums = MODES.map(({ mode }) =>
      spawnSync(path.join(dir, "read"), [mode, "10"], { encoding: "utf8", timeout: 60000 })
    )
    check(
      "wp92-signals: read-cost's three ways to read answer the same sum",
      sums.length === 3 &&
        sums.every((r) => r.status === 0 && r.stdout === sums[0].stdout && r.stdout.startsWith("read ")),
      sums.map(shown).join("\n")
    )
    for (const { name, want, code, message } of refusals(NISH)) {
      check(`wp92-signals: refused with ${want}: ${name}`, code === want, `${code}: ${message}`)
    }
  }
}

export const signalsSections = () => {
  if (!picks("signals")) {
    return
  }
  // --- WP92 S2: std/signals ---
  // Each `tests/cases/signals_*/` is one program, a directory because it imports
  // `nish/signals` and `nish/testing`, and the cases runner writes one module.
  // `args` in the directory is extra flags, as under tests/link. The entry's IR is
  // pinned as `expected.ll`; every module it brings in is given to llvm-as.
  if (!only || "signals".includes(only) || only.startsWith("signals_")) {
    const programs = fs
      .readdirSync(casesDir)
      .filter((name) => name.startsWith("signals_") && fs.existsSync(path.join(casesDir, name, "main.ts")))
      .filter((name) => !only || name.includes(only))
    const assembles = (label, dir) => {
      if (!HAS_LLVM_AS) {
        skip(`${label}: llvm-as is not installed`)
        return
      }
      const refused = fs
        .readdirSync(dir)
        .filter((file) => file.endsWith(".ll"))
        .map((file) => ({
          file,
          run: spawnSync("llvm-as", [path.join(dir, file), "-o", "/dev/null"], {
            encoding: "utf8",
            timeout: 60000,
          }),
        }))
        .filter(({ run }) => run.status !== 0)
      check(
        `${label}: llvm-as accepts every module`,
        refused.length === 0,
        refused.map(({ file, run }) => `${file}: ${shown(run)}`).join("\n")
      )
    }
    check(
      "signals: there is a program to run",
      programs.length > 0 || (!"signals_".includes(only) && "signals_handle_kind".includes(only)),
      `none under ${casesDir} matches ${only}`
    )
    for (const name of programs) {
      const at = path.join(casesDir, name)
      const argsFile = path.join(at, "args")
      const flags = fs.existsSync(argsFile) ? fs.readFileSync(argsFile, "utf8").trim().split(/\s+/) : []
      const out = path.join(buildDir, "signals", name)
      fs.rmSync(out, { recursive: true, force: true })
      fs.mkdirSync(out, { recursive: true })
      const exe = path.join(out, "run")
      const built = spawnNish([path.join(at, "main.ts"), "-o", `${out}/ll/`, "--link", exe, ...flags], {
        cwd: root,
        encoding: "utf8",
        timeout: 300000,
      })
      check(`${name}: compiles and links`, built.status === 0, shown(built))
      if (built.status !== 0) {
        continue
      }
      assembles(name, path.join(out, "ll"))
      const golden = path.join(at, "expected.ll")
      const ir = normaliseProducer(stripHeader(fs.readFileSync(path.join(out, "ll", "main.ll"), "utf8")))
      if (process.env.UPDATE_GOLDENS) {
        fs.writeFileSync(golden, `${ir}\n`)
      }
      check(
        `${name}: main.ll matches expected.ll (run with UPDATE_GOLDENS=1 to rewrite)`,
        fs.existsSync(golden) && fs.readFileSync(golden, "utf8").trim() === ir,
        `${golden} differs from ${path.join(out, "ll", "main.ll")}`
      )
      const wanted = path.join(at, "expected.out")
      const ran = spawnSync(exe, [], { encoding: "utf8", timeout: 120000 })
      if (process.env.UPDATE_GOLDENS && ran.status === 0) {
        fs.writeFileSync(wanted, ran.stdout)
      }
      check(
        `${name}: exits 0 and prints expected.out`,
        ran.status === 0 && fs.existsSync(wanted) && ran.stdout === fs.readFileSync(wanted, "utf8"),
        shown(ran)
      )
      // `signals_api` is the case that calls the most of the module, so it is built
      // again in f64 mode, where a bare literal and a `.length` are both f64.
      if (name === "signals_api") {
        const wide = path.join(out, "run-f64")
        const builtWide = spawnNish(
          [
            path.join(at, "main.ts"),
            "-o",
            `${out}/ll-f64/`,
            "--link",
            wide,
            "--number-mode",
            "f64",
            ...flags,
          ],
          { cwd: root, encoding: "utf8", timeout: 300000 }
        )
        check(`${name}: compiles and links under --number-mode f64`, builtWide.status === 0, shown(builtWide))
        if (builtWide.status === 0) {
          assembles(`${name} under --number-mode f64`, path.join(out, "ll-f64"))
        }
        const ranWide = spawnSync(wide, [], { encoding: "utf8", timeout: 120000 })
        check(
          `${name}: prints the same under --number-mode f64`,
          ranWide.status === 0 && ranWide.stdout === ran.stdout,
          shown(ranWide)
        )
      }
    }
    // A handle knows the type of its value: where one kind is wanted, another is a
    // compile error, never a wrong read. The text is inline because a top-level
    // tests/cases/*.ts is a program nish accepts unless it is named `reject_*`.
    // The right kind compiles, so the refusal is for the kind and nothing else.
    if (!only || "signals_handle_kind".includes(only)) {
      const dir = path.join(buildDir, "signals", "signals_handle_kind")
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      const compileKind = (file, first) => {
        const source = path.join(dir, file)
        fs.writeFileSync(
          source,
          [
            "import { Ref, Rt, signal } from 'nish/signals'",
            "const twice = (r: Ref<i32>): i32 => (r.get() < 1000 ? 2 : 0)",
            "export const main = (): i32 => {",
            "  const rt = new Rt()",
            `  const open = signal(rt, ${first})`,
            "  return twice(open.ref)",
            "}",
            "",
          ].join("\n")
        )
        return spawnNish([source, "-o", `${dir}/ll/`], { cwd: root, encoding: "utf8", timeout: 300000 })
      }
      const right = compileKind("right.ts", "toI32(1)")
      check("signals_handle_kind: a handle of the kind wanted compiles", right.status === 0, shown(right))
      const wrong = compileKind("wrong.ts", "true")
      check(
        "signals_handle_kind: a handle of another kind is refused",
        wrong.status === 1 &&
          wrong.stderr.includes("6:16: error: Argument 1 of `twice`: expected Ref<i32>, got Ref<boolean>"),
        shown(wrong)
      )
    }
  }
}

export const pageSizesSections = () => {
  if (!picks("pageSizes")) {
    return
  }
  // ---- page-sizes: how much code a page loads ----------------------------------
  //
  // scripts/page-sizes.mjs holds a ceiling per runtime/page*.mjs, stripped
  // of comments and gzipped (WP111 S2). The copies prove the gate can fail: one
  // grows a file, one adds a file with no ceiling, one loses a file, some load what
  // has no ceiling, and one only adds comments, which must not use a ceiling up.
  if (selects("page-sizes")) {
    const sizes = (dir) =>
      spawnSync(process.execPath, [path.join(root, "scripts/page-sizes.mjs"), "--check", "--dir", dir], {
        cwd: root,
        encoding: "utf8",
        timeout: 120000,
      })
    const runtimeDir = path.join(root, "runtime")
    const real = sizes(runtimeDir)
    check("page-sizes: every page file is within its ceiling", real.status === 0, shown(real))

    const pageFiles = fs.readdirSync(runtimeDir).filter((name) => /^page.*\.mjs$/.test(name))
    const copyWith = (label, name, added, without) => {
      const dir = path.join(buildDir, "page-sizes", label)
      fs.rmSync(dir, { recursive: true, force: true })
      fs.mkdirSync(dir, { recursive: true })
      for (const each of pageFiles) {
        fs.copyFileSync(path.join(runtimeDir, each), path.join(dir, each))
      }
      fs.appendFileSync(path.join(dir, name), added)
      if (without !== undefined) {
        fs.rmSync(path.join(dir, without))
      }
      return sizes(dir)
    }
    const column = (run, name, at) =>
      Number(
        run.stdout
          .split("\n")
          .find((line) => line.startsWith(`${name} `))
          ?.trim()
          .split(/\s+/)[at]
      )
    check(
      "page-sizes: a file's size with imports counts each file it always loads, once",
      column(real, "page-gfx.mjs", 2) ===
        column(real, "page-gfx.mjs", 1) + column(real, "page.mjs", 1) + column(real, "page-parts.mjs", 1),
      shown(real)
    )
    // Hex digests, because gzip would fold a repeated line away.
    const noise = Array.from({ length: 40 }, (_, i) =>
      crypto.createHash("sha256").update(`${i}`).digest("hex")
    )
    const grown = copyWith("grown", "page.mjs", `export const grown = "${noise.join("")}"\n`)
    check(
      "page-sizes: a file that grows past its ceiling fails, by name",
      grown.status === 1 && /page\.mjs is \d+ bytes, over its ceiling of \d+/.test(grown.stdout),
      shown(grown)
    )
    const unlisted = copyWith("unlisted", "page-new.mjs", "export const fresh = 1\n")
    check(
      "page-sizes: a new page file with no ceiling fails, by name",
      unlisted.status === 1 && unlisted.stdout.includes("page-new.mjs has no ceiling"),
      shown(unlisted)
    )
    // Each spelling loads a script. A plain variable's file is its caller's choice.
    const loads = [
      'import("./helper.mjs")',
      'export * from "../lib.mjs"',
      'import "three"',
      'import "/abs.mjs"',
      "const which = 1",
      "import(`./part-${which}.mjs`)",
      'import("./half-" + which)',
      'new Worker(new URL("./thread.mjs", import.meta.url))',
      "import(which)",
      'new URL("./picture.png", import.meta.url)',
      "new URL(`./picture-${which}.png`, import.meta.url)",
      "new URL(which, import.meta.url)",
      "new Worker(which)",
      "new URL(`./w-${which}.mjs`, import.meta.url)",
      'new URL("./w-" + which + ".mjs", import.meta.url)',
      'new URL("./w-" + which, import.meta.url)',
      'new URL("./w-" + which.name, import.meta.url)',
      'new Worker("./plain.mjs")',
      "new Worker(`./plain-${which}.mjs`)",
      'new Worker("./plain-" + which)',
      'new SharedWorker("./shared.mjs")',
      'new globalThis.Worker("./global.mjs")',
    ]
    const reaches = copyWith("reaches", "page.mjs", `${loads.join("\n")}\n`)
    const reached = [
      "../lib.mjs",
      "three",
      "/abs.mjs",
      "helper.mjs",
      "`./part-${which}.mjs`",
      '"./half-" + which',
      "thread.mjs",
      "`./w-${which}.mjs`",
      '"./w-" + which + ".mjs"',
      '"./w-" + which',
      '"./w-" + which.name',
      "plain.mjs",
      "`./plain-${which}.mjs`",
      '"./plain-" + which',
      "shared.mjs",
      "global.mjs",
    ]
    check(
      "page-sizes: a page file that loads a script with no ceiling fails, by name",
      reaches.status === 1 &&
        reaches.stdout.split(", which has no size here").length === reached.length + 1 &&
        reached.every((name) => reaches.stdout.includes(`page.mjs loads ${name}, which has no size here`)),
      shown(reaches)
    )
    const gone = copyWith("gone", "page.mjs", "", "page-gpu.mjs")
    check(
      "page-sizes: a ceiling whose file is gone fails, by name",
      gone.status === 1 && gone.stdout.includes("CEILINGS names page-gpu.mjs, which is not there"),
      shown(gone)
    )
    const commented = copyWith("commented", "page.mjs", noise.map((line) => `// ${line}\n`).join(""))
    check(
      "page-sizes: comments leave the ceiling alone, and count in what a page is served",
      commented.status === 0 &&
        column(commented, "page.mjs", 1) === column(real, "page.mjs", 1) &&
        column(commented, "page.mjs", 4) > column(real, "page.mjs", 4) + 1000,
      shown(commented)
    )
  }
}

export const pageJoltSections = async () => {
  if (!picks("pageJolt")) {
    return
  }
  // ---- page-jolt: a page that runs a C++ library -------------------------------
  //
  // examples/jolt-page builds Jolt, a physics engine in C++, into a library its
  // page links (WP115 S8). The checks are tests/page-jolt/check.js.
  if (!selects("page-jolt")) {
    return
  }
  const cxx = WASI_SYSROOT && fs.existsSync(path.join(WASI_SYSROOT, "lib/wasm32-wasi/libc++.a"))
  if (!HAS_CLANG || !cxx || !has("wasm-ld")) {
    skip(
      "skipped: page-jolt needs clang, wasm-ld and a WASI sysroot with libc++ (set WASI_SYSROOT) to build Jolt"
    )
    return
  }
  const out = path.join(buildDir, "page-jolt")
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  await runPageJoltChecks({ root, nish: NISH, out, env: { ...process.env, WASI_SYSROOT }, check, shown })
}

export const pageBox3dSections = () => {
  if (!picks("pageBox3d")) {
    return
  }
  // ---- page-box3d: a page that runs a C library, with no C written for it ------
  //
  // examples/box3d-page runs Box3D through the bindings `nish c-import` writes,
  // as a page and as a native program (WP115 S7). The checks are
  // tests/page-box3d/check.js.
  if (!selects("page-box3d")) {
    return
  }
  if (!HAS_CLANG || !WASI_SYSROOT || !has("wasm-ld")) {
    skip("skipped: page-box3d needs clang, wasm-ld and a WASI sysroot (set WASI_SYSROOT) to build Box3D")
    return
  }
  const out = path.join(buildDir, "page-box3d")
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  runPageBox3dChecks({ root, nish: NISH, out, env: { ...process.env, WASI_SYSROOT }, check, shown })
}

export const wasmSymbolsSections = async () => {
  if (!picks("wasmSymbols")) {
    return
  }
  // ---- wasm-symbols: what a page module links of the runtime -------------------
  //
  // The compiler can lower a program, or a `std/` module, to a runtime function no
  // page profile links, and only the linker would say so. These hold the runtime
  // table and the whole library to that. The checks are tests/wasm-symbols/check.js.
  if (!selects("wasm-symbols")) {
    return
  }
  const why = wasmHostTools()
  if (why !== null) {
    skip(`wasm-symbols: ${why}`)
    return
  }
  const out = path.join(buildDir, "wasm-symbols")
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  await runWasmSymbolChecks({ root, nish: NISH, out, std: stdModuleFiles(), check, shown })
}
