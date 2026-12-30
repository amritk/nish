/**
 * WP99 S5: a struct passed or returned by value reaches C as clang passes it.
 * WP99 S6: a struct a marker lays out has each field where clang has it.
 * WP99 S7: the arguments after C's `...` are the ones clang passes.
 * The shapes and the two programs are made by `tests/abi-conformance/shapes.js`,
 * and those that hold a union beside its tag by `tests/abi-conformance/tagged.js`,
 * and the variadic functions by `tests/abi-conformance/variadic.js`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { layoutDifferences } from "../abi-conformance/layouts.js"
import { chosen, marked, random } from "../abi-conformance/shapes.js"
import { callsOf, passesAlike, signaturesOf } from "../abi-conformance/signatures.js"
import { tagged } from "../abi-conformance/tagged.js"
import { variadic } from "../abi-conformance/variadic.js"
import {
  HAS_CLANG,
  HOST_TRIPLE,
  WASI_SYSROOT,
  buildDir,
  check,
  dealtHere,
  has,
  linkNative,
  root,
  shown,
  skip,
  spawnNish,
} from "./harness.js"

/** Every triple the compiler takes (`supportedTargets` in src/), each with the C ABI it is held to. */
const TARGETS = [
  ["x86_64-unknown-linux-gnu", "SysV"],
  ["x86_64-apple-darwin", "SysV"],
  ["aarch64-unknown-linux-gnu", "AAPCS64"],
  ["aarch64-apple-darwin", "Apple arm64"],
  ["x86_64-w64-windows-gnu", "Windows x64"],
  ["wasm32-unknown-unknown", "wasm32 Basic"],
  ["wasm32-wasi", "wasm32 Basic"],
]

/** The first line `ran` printed that `expected` has not, for a failure that would print the whole output. */
const firstDifference = (ran, expected) => {
  if (ran.status !== 0) {
    return shown(ran)
  }
  const got = String(ran.stdout).split("\n")
  const want = expected.split("\n")
  const at = want.findIndex((line, i) => line !== got[i])
  return `line ${at + 1}: got ${got[at]}, expected ${want[at]}`
}

/** `table` written under `dir`, and the IR both compilers make of it for each triple. */
const compileFor = (dir, triple) => {
  const ours = path.join(dir, `${triple}.ll`)
  const theirs = path.join(dir, `${triple}.c.ll`)
  const nish = spawnNish([path.join(dir, "main.ts"), "--target", triple, "-o", ours], {
    cwd: root,
    encoding: "utf8",
    timeout: 120000,
  })
  const c = spawnSync(
    "clang",
    ["-w", `--target=${triple}`, "-S", "-emit-llvm", path.join(dir, "lib.c"), "-o", theirs],
    { encoding: "utf8", timeout: 120000 }
  )
  const failed = [nish, c].find((run) => run.status !== 0)
  return failed
    ? { failed: shown(failed), ours, nish: new Map(), calls: new Map(), c: new Map(), cCalls: new Map() }
    : {
        failed: "",
        ours,
        nish: signaturesOf(fs.readFileSync(ours, "utf8"), "declare"),
        calls: callsOf(fs.readFileSync(ours, "utf8")),
        c: signaturesOf(fs.readFileSync(theirs, "utf8"), "define"),
        cCalls: callsOf(fs.readFileSync(theirs, "utf8")),
      }
}

/**
 * libc's `div`, `toupper` and `tolower`, so that `--link` finds what the
 * program calls: a struct of eight bytes is one register natively and memory
 * on wasm32, and C extends a narrow result on wasm32 and x86-64 but not on
 * AArch64 Linux.
 */
const WHICH_C = `declare class Div {
  quot: i32
  rem: i32
}
declare function div(a: i32, b: i32): ByValue<Div>
declare function toupper(c: i8): i32
declare function tolower(c: i32): i8
export const leftOver = (a: i32, b: i32): i32 => {
  const d = div(a, b)
  return d.rem + toupper(4) + toI32(tolower(3))
}
export const main = (): i32 => leftOver(7, 2) - 8
`

/**
 * Each set of outputs a build can ask for beside `--emit-dts`, and whether the
 * C it calls is then the page's, compiled for wasm32, or this machine's.
 */
const OUTPUTS = [
  [["--emit-dts", "a.d.ts"], "wasm32"],
  [["--emit-dts", "a.d.ts", "--emit-link", "a.link"], "wasm32"],
  [["--emit-dts", "a.d.ts", "--emit-header", "a.h", "--emit-link", "a.link"], "wasm32"],
  [["--emit-dts", "a.d.ts", "--target", "wasm32-wasi"], "wasm32"],
  [["--emit-header", "a.h"], "native"],
  [["--emit-napi", "a.c"], "native"],
  [["--link", "a"], "native"],
  [["--emit-dts", "a.d.ts", "--emit-header", "a.h"], "native"],
  [["--emit-dts", "a.d.ts", "--emit-napi", "a.c"], "native"],
  [["--emit-dts", "a.d.ts", "--emit-napi-async", "a.c", "--threads"], "native"],
  [["--emit-dts", "a.d.ts", "--link", "a"], "native"],
  [["--emit-dts", "a.d.ts", "--emit-header", "a.h", "--lib", "static", "--link", "a.a"], "native"],
]

/** `%zd` reads the `size_t` of the C that prints it: this `i64` is one natively, and too wide on wasm32. */
const WHICH_SIZE = `declare function printf(format: string, ...args: CVarArg[]): i32
export const shown = (n: i64): i32 => printf("%zd", n)
export const main = (): i32 => shown(7) - 1
`

/** A target whose C leaves a narrow result unextended, which neither x86-64 nor wasm32 does. */
const UNEXTENDED = "aarch64-unknown-linux-gnu"

/** Whichever outputs a build writes, it calls C by the convention of the C it is linked with. */
const checkOutputs = () => {
  const dir = path.join(buildDir, "abi-conformance", "outputs")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const program = path.join(dir, "main.ts")
  fs.writeFileSync(program, WHICH_C)
  const sized = path.join(dir, "sized.ts")
  fs.writeFileSync(sized, WHICH_SIZE)
  /** The lines of the IR `flags` give that say how the C functions are reached. */
  const reached = (name, flags) => {
    const ll = path.join(dir, name, "main.ll")
    fs.mkdirSync(path.dirname(ll))
    const ran = spawnNish([program, "-o", ll, ...flags], {
      cwd: path.dirname(ll),
      encoding: "utf8",
      timeout: 120000,
    })
    if (ran.status !== 0) {
      return shown(ran)
    }
    return fs
      .readFileSync(ll, "utf8")
      .split("\n")
      .filter((line) => /@(?:div|toupper|tolower)\(/.test(line))
      .join("\n")
  }
  const expected = {
    native: reached("native", []),
    wasm32: reached("wasm32", ["--target", "wasm32-unknown-unknown"]),
  }
  const unextended = { native: reached("unextended", ["--target", UNEXTENDED]), wasm32: expected.wasm32 }
  const { native, wasm32 } = expected
  check(
    "abi-conformance: libc's `div` returns its struct in a register here and through memory on wasm32",
    !native.includes("sret") &&
      wasm32.includes("sret") &&
      [native, wasm32].every((ir) => ir.split("\n").length === 6),
    `native:\n${native}\nwasm32:\n${wasm32}`
  )
  check(
    `abi-conformance: a narrow result of C is extended on wasm32 and not on ${UNEXTENDED}`,
    unextended.native.includes("declare i8 @tolower(") && wasm32.includes("declare signext i8 @tolower("),
    `${UNEXTENDED}:\n${unextended.native}\nwasm32:\n${wasm32}`
  )
  OUTPUTS.forEach(([flags, which], i) => {
    const got = reached(`outputs-${i}`, flags)
    const written = flags.filter((flag) => flag.startsWith("--")).join(" ")
    check(`abi-conformance: \`${written}\` calls ${which} C`, got === expected[which], got)
    const sizes = spawnNish([sized, "-o", path.join(dir, `outputs-${i}`, "sized.ll"), ...flags], {
      cwd: path.join(dir, `outputs-${i}`),
      encoding: "utf8",
      timeout: 120000,
    })
    check(
      `abi-conformance: \`${written}\` holds a \`%zd\` to the size_t of ${which} C`,
      which === "native" ? sizes.status === 0 : sizes.status === 1 && sizes.stderr.includes("reads 32 bits"),
      shown(sizes)
    )
    // A row that links needs this machine's C, and one that names a target has its own.
    if (flags.includes("--link") || flags.includes("--target")) {
      return
    }
    const cross = reached(`unextended-${i}`, [...flags, "--target", UNEXTENDED])
    check(
      `abi-conformance: \`${written}\` for ${UNEXTENDED} calls ${which} C`,
      cross === unextended[which],
      cross
    )
  })
}

/**
 * Each field of the marked shapes of `table`, held to where clang has it on
 * every target: in the classes written by hand, and in those `c-import` writes
 * from the same C for that target.
 */
const checkLayouts = (dir, name, table) => {
  const count = Object.keys(table.reads).length
  if (count === 0) {
    return
  }
  const source = path.join(dir, "reads.c")
  const header = path.join(dir, "shapes.h")
  fs.writeFileSync(source, table.cReads)
  fs.writeFileSync(header, table.header)
  const options = { cwd: root, encoding: "utf8", timeout: 120000, maxBuffer: 1 << 26 }
  for (const [triple] of TARGETS) {
    const theirs = path.join(dir, `reads.${triple}.c.ll`)
    const clang = ["-w", `--target=${triple}`, source]
    const compiled = spawnSync("clang", [...clang, "-S", "-emit-llvm", "-o", theirs], options)
    const dumped = spawnSync(
      "clang",
      [...clang, "-fsyntax-only", "-Xclang", "-fdump-record-layouts-complete"],
      options
    )
    const byHand = path.join(dir, `reads.${triple}.ts`)
    fs.writeFileSync(byHand, table.nishReads)
    const imported = path.join(dir, `imported.${triple}.ts`)
    const wrote = spawnNish(["c-import", header, "--target", triple, "-o", imported], options)
    if (wrote.status === 0) {
      fs.appendFileSync(imported, table.importReads)
    }
    for (const [which, program] of [
      ["the marked structs", byHand],
      ["the structs c-import binds", imported],
    ]) {
      const ours = `${program}.ll`
      const ran = [compiled, dumped, wrote, spawnNish([program, "--target", triple, "-o", ours], options)]
      const failed = ran.find((run) => run.status !== 0)
      const wrong = failed
        ? [shown(failed)]
        : layoutDifferences(table.reads, {
            nish: fs.readFileSync(ours, "utf8"),
            c: fs.readFileSync(theirs, "utf8"),
            dump: dumped.stdout,
            pointer: triple.startsWith("wasm32") ? 4 : 8,
          })
      check(
        `abi-conformance: ${name}, ${triple}: ${which}, all ${count}, are laid out as clang lays them out`,
        wrong.length === 0,
        wrong.slice(0, 10).join("\n")
      )
    }
  }
}

/**
 * The round trip: C reads every leaf, overwrites its own copy and answers
 * fresh values. At -O0 clang spills what it was passed, and at -O2 it
 * relies on it, so a call that is wrong in one way can pass the other.
 */
const checkRoundTrip = (dir, what, expected, built) => {
  if (HOST_TRIPLE === undefined) {
    skip(`abi-conformance: ${what}: no native triple for ${process.platform} ${process.arch}`)
  } else {
    for (const level of ["-O0", "-O2"]) {
      const object = path.join(dir, `lib${level}.o`)
      const exe = path.join(dir, `run${level}`)
      const compiled = spawnSync("clang", ["-w", level, "-c", path.join(dir, "lib.c"), "-o", object], {
        encoding: "utf8",
        timeout: 120000,
      })
      const linked =
        compiled.status === 0 ? linkNative(exe, built.get(HOST_TRIPLE).ours, { driver: object }) : compiled
      const ran = linked.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : linked
      check(
        `abi-conformance: ${what} through C built with clang ${level} on this host`,
        ran.status === 0 && ran.stdout === expected,
        firstDifference(ran, expected)
      )
    }
  }

  if (WASI_SYSROOT && has("wasm-ld")) {
    const module = path.join(dir, "run.wasm")
    const linked = spawnSync(
      "bash",
      [
        "scripts/build.sh",
        built.get("wasm32-wasi").ours,
        "runtime/runtime.c",
        path.join(dir, "lib.c"),
        "-o",
        module,
        "--profile",
        "wasi",
      ],
      { cwd: root, encoding: "utf8", timeout: 120000 }
    )
    const ran =
      linked.status === 0
        ? spawnSync("node", ["--no-warnings", "examples/wasi-host.mjs", module], {
            cwd: root,
            encoding: "utf8",
            timeout: 60000,
          })
        : linked
    check(
      `abi-conformance: ${what} through C on wasm32 (sysroot ${WASI_SYSROOT})`,
      ran.status === 0 && ran.stdout === expected,
      firstDifference(ran, expected)
    )
  } else {
    skip(`abi-conformance: ${what}: the wasm32 round trip needs wasm-ld and a WASI sysroot`)
  }
}

/** The calls of a table of structs, held to clang's functions and run through them. */
const checkShapes = () => {
  // The chosen shapes name what the classification can get wrong. The random
  // ones, the same on every run, mix them where nobody thought to.
  for (const [name, table] of [
    ["chosen", chosen()],
    ["random", random(1, 60)],
    ["marked", marked()],
    ["random marked", random(2, 60, true)],
    ["tagged", tagged()],
  ]) {
    const dir = path.join(buildDir, "abi-conformance", name.replace(" ", "-"))
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, "main.ts"), table.nish)
    fs.writeFileSync(path.join(dir, "lib.c"), table.c)

    // A machine this run is not on cannot be asked by running the program, so
    // the call Nish writes is held to the function clang defines for it. A
    // wrong register is memory corruption and no error, on every one of them.
    const built = new Map(TARGETS.map(([triple]) => [triple, compileFor(dir, triple)]))
    for (const [triple, abi] of TARGETS) {
      const { failed, nish, calls, c } = built.get(triple)
      // The `declare` alone would leave the operands unread: LLVM takes a call
      // whose own function type differs from it, and passes what the call says.
      const written = (fn) => [nish.get(fn), ...(calls.get(fn) ?? [undefined])]
      const wrong = table.signatures.filter(
        ({ name: fn }) => !written(fn).every((sig) => passesAlike(sig, c.get(fn)))
      )
      check(
        `abi-conformance: ${name}, ${triple} (${abi}): all ${table.signatures.length} calls pass their structs as clang does`,
        failed === "" && wrong.length === 0,
        failed ||
          wrong
            .slice(0, 5)
            .map(({ name: fn }) => `${fn}\n  nish  ${written(fn).join("\n  call  ")}\n  clang ${c.get(fn)}`)
            .join("\n")
      )
    }
    checkLayouts(dir, name, table)

    // Without this a reader of the IR that found nothing to compare, or that
    // dropped what differs, would pass every row above.
    const linux = built.get("x86_64-unknown-linux-gnu")
    const others = ["aarch64-unknown-linux-gnu", "x86_64-w64-windows-gnu", "wasm32-wasi"].map((triple) => {
      const { c } = built.get(triple)
      return table.signatures.filter(({ name: fn }) => !passesAlike(linux.nish.get(fn), c.get(fn))).length
    })
    check(
      `abi-conformance: ${name}: the comparison tells x86-64 Linux calls from another target's functions`,
      others.every((count) => count > table.signatures.length / 4),
      `calls that differ: ${others.join(", ")} of ${table.signatures.length}`
    )

    checkRoundTrip(dir, `${name}: structs round-trip`, table.expected, built)
  }
}

/**
 * The call each target's C gets for a list of variable arguments. clang's own
 * calls in the same file are the reference beside its definitions: a variable
 * argument is in no signature, so only a call says how one is passed.
 */
const checkVariadics = () => {
  const table = variadic()
  const dir = path.join(buildDir, "abi-conformance", "variadic")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, "main.ts"), table.nish)
  fs.writeFileSync(path.join(dir, "lib.c"), table.c)
  const built = new Map(TARGETS.map(([triple]) => [triple, compileFor(dir, triple)]))
  for (const [triple, abi] of TARGETS) {
    const { failed, nish, calls, c, cCalls } = built.get(triple)
    const called = (from, fn) => (from.get(fn) ?? []).join(" | ")
    const wrong = table.names.filter(
      (fn) =>
        !nish.get(fn)?.includes("...") ||
        !passesAlike(nish.get(fn), c.get(fn)) ||
        !called(calls, fn).includes("...") ||
        !passesAlike(called(calls, fn), called(cCalls, fn))
    )
    check(
      `abi-conformance: variadic, ${triple} (${abi}): all ${table.names.length} calls pass their arguments as clang does`,
      failed === "" && wrong.length === 0,
      failed ||
        wrong
          .slice(0, 5)
          .map(
            (fn) =>
              `${fn}\n  nish  ${nish.get(fn)}\n  call  ${called(calls, fn)}\n  clang ${c.get(fn)}\n  call  ${called(cCalls, fn)}`
          )
          .join("\n")
    )
  }
  checkRoundTrip(dir, "variadic: arguments arrive", table.expected, built)
}

export const abiConformanceSections = () => {
  if (dealtHere("abiConformance")) {
    if (HAS_CLANG) {
      checkOutputs()
      checkShapes()
      checkVariadics()
    } else {
      skip("abi-conformance: clang not found")
    }
  }
}
