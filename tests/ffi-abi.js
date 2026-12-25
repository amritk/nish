// #1755's native round trip: a `u8`, `u16` or `boolean` crossing a `declare
// function` is widened by the caller, as the x86-64 SysV and Apple arm64 ABIs
// require, so a callee clang compiled apart reads 255 for `toU8(511)`. The
// callees of tests/cases/ffi_narrow_zeroext.c, and those of ffi_small_signed.c
// for `i8` and `i16`, are built into a shared object of their own, so no LTO or
// inlining can widen the value for the caller, and the program is linked
// against it under `--profile speed`. The same two signed types then cross the
// wasm loader and the N-API addon, where JavaScript's one number type stands for
// both. It lives beside `tests/run.js`, which calls `runFfiAbiChecks` with its
// own helpers, so that file stays under Biome's size limit.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { withAllowPanics } from "./allow-panics.js"

/** The programs whose callees clang builds apart, and what each proves there. */
const APART = [
  ["ffi_narrow_zeroext", "a shared object clang built apart reads 255 for toU8(511) under --profile speed"],
  [
    "ffi_small_signed",
    "a shared object clang built apart reads the sign of an i8 and an i16 under --profile speed",
  ],
]

/** Exports taking and giving `i8` and `i16`, alone, in an array and in a `Result`. */
const BRIDGE = `export const same8 = (x: i8): i8 => x
export const same16 = (x: i16): i16 => x
export const flip = (xs: i8[]): i8[] => {
  const out: i8[] = []
  for (const x of xs) {
    out.push(toI8(-toI32(x)))
  }
  return out
}
export const wide = (xs: i16[]): i16[] => xs
export const checked = (x: i16, limit: i8): Result<i16, i8> => (x > toI16(limit) ? Err(limit) : Ok(x))
`

/** The calls both bridges answer: 200 and 40000 do not fit, and wrap as `toI8` and `toI16` do. */
const CALLS = `const calls = (m) => {
  const flipped = m.flip(new Int8Array([1, -2, 127]))
  const wide = m.wide(new Int16Array([-30000, 7]))
  console.log(JSON.stringify([
    m.same8(-5), m.same8(200), m.same16(-300), m.same16(40000),
    flipped.constructor.name, [...flipped], wide.constructor.name, [...wide],
    m.checked(-300, 5), m.checked(6, -5),
  ]))
}
`
const ANSWERS =
  '[-5,-56,-300,-25536,"Int8Array",[-1,2,-127],"Int16Array",[-30000,7],{"ok":true,"value":-300},{"ok":false,"error":-5}]\n'

/** A page function's half: `over` gives back a number no `i8` holds. */
// nish-function: a host module: src/features/module-storage/host.ts reads `export function`
const HOST = `import type { i8, i16, i32 } from "nish"

export function widen(x: i8): i16 { return x * 100 }
export function over(x: i32): i8 { return x }
`
const HOSTED = `import { over, widen } from "./host"
export const call = (x: i8): i16 => widen(x)
export const wrapped = (x: i32): i32 => toI32(over(x)) + 1
`

/**
 * Runs the checks under `tests/run.js`'s filter: `only`, when set, is matched
 * against the group's name as `tests/run.js` matches its own sections.
 */
export const runFfiAbiChecks = ({ only, has, check, skip, shown, nish, root, buildDir }) => {
  // A fixture may panic on purpose, so a build takes `--allow-panics` from a
  // compiler that lists it (tests/allow-panics.js).
  const nishSync = (args, options) => spawnSync(nish, withAllowPanics(nish, args), options)
  const dir = path.join(buildDir, "ffi-abi")
  const caseDir = path.join(root, "tests", "cases")
  /** Runs <steps> in order and gives the first that fails, or the last. */
  const inOrder = (steps) => {
    let last = { status: 0, stdout: "", stderr: "" }
    for (const step of steps) {
      last = step()
      if (last.status !== 0) {
        return last
      }
    }
    return last
  }
  const compile = (...args) => nishSync(args, { cwd: root, encoding: "utf8" })
  const link = (...args) =>
    spawnSync("bash", ["scripts/build.sh", ...args], { cwd: root, encoding: "utf8", timeout: 300000 })

  for (const [stem, claim] of APART) {
    if (only && !`${stem} ffi_abi shared object`.includes(only)) {
      continue
    }
    const name = `${stem}: ${claim}`
    if (!has("clang")) {
      skip(`skipped: ${name}: no clang to build the shared object`)
      continue
    }
    fs.mkdirSync(dir, { recursive: true })
    const driver = path.join(caseDir, `${stem}.c`)
    const ll = path.join(dir, `${stem}.ll`)
    const lib = path.join(dir, `lib${stem}.so`)
    const mainOnly = path.join(dir, `${stem}_main_only.c`)
    fs.writeFileSync(mainOnly, `#define NARROW_MAIN_ONLY 1\n#include ${JSON.stringify(driver)}\n`)
    const exe = path.join(dir, stem)
    const ran = inOrder([
      () => compile(path.join(caseDir, `${stem}.ts`), "-o", ll),
      () =>
        spawnSync("clang", ["-O2", "-shared", "-fPIC", "-DNARROW_CALLEES_ONLY", driver, "-o", lib], {
          encoding: "utf8",
        }),
      () =>
        link(
          ll,
          "runtime/runtime.c",
          mainOnly,
          `-L${dir}`,
          `-l${stem}`,
          `-Wl,-rpath,${dir}`,
          "-o",
          exe,
          "--profile",
          "speed"
        ),
      () => spawnSync(exe, [], { encoding: "utf8" }),
    ])
    const want = fs.readFileSync(path.join(caseDir, `${stem}.out`), "utf8")
    check(
      name,
      ran.status === 0 && ran.stdout === want,
      `${shown(ran)}\n--- want\n${want}--- got\n${ran.stdout ?? ""}`
    )
  }

  if (only && !"ffi_small_signed ffi_abi bridges".includes(only)) {
    return
  }
  fs.mkdirSync(dir, { recursive: true })
  const at = (file) => path.join(dir, file)
  /** Runs <text> as a module beside the built files, its stdout checked against <want>. */
  const answers = (name, steps, file, text, want) => {
    fs.writeFileSync(at(file), text)
    const ran = inOrder([
      ...steps,
      () => spawnSync(process.execPath, [at(file)], { cwd: dir, encoding: "utf8" }),
    ])
    check(
      name,
      ran.status === 0 && ran.stdout === want,
      `${shown(ran)}\n--- want\n${want}--- got\n${ran.stdout ?? ""}`
    )
  }
  fs.writeFileSync(at("small.ts"), BRIDGE)

  const loaded = (memories) =>
    `ffi_small_signed: an i8 and an i16 cross the wasm loader over ${memories}, alone, in an array and in a Result`
  const hosted =
    "ffi_small_signed: a page function takes and gives an i8 and an i16, and a number neither holds wraps"
  if (!has("wasm-ld")) {
    skip(`skipped: ${loaded("one memory")}: no wasm-ld`)
    skip(`skipped: ${loaded("two memories")}: no wasm-ld`)
    skip(`skipped: ${hosted}: no wasm-ld`)
  } else {
    // `--profile wasm` links one memory; `wasm-host` links the default two, where
    // an array goes in and out through the exchange area.
    for (const [memories, stem, count, ...linked] of [
      ["one memory", "one", "1", "runtime/runtime-wasm.c", "--profile", "wasm"],
      ["two memories", "two", "2", "--profile", "wasm-host"],
    ]) {
      answers(
        loaded(memories),
        [
          () =>
            compile(
              at("small.ts"),
              "--target",
              "wasm32",
              "--memories",
              count,
              "--emit-dts",
              at(`${stem}.d.ts`),
              "-o",
              at(`${stem}.ll`)
            ),
          () => link(at(`${stem}.ll`), "-o", at(`${stem}.wasm`), ...linked),
        ],
        `${stem}-wasm.mjs`,
        `import { readFileSync } from "node:fs"
import { load } from "./${stem}.mjs"
${CALLS}calls(await load(readFileSync("${stem}.wasm")))
`,
        ANSWERS
      )
    }
    fs.writeFileSync(at("host.ts"), HOST)
    fs.writeFileSync(at("page.ts"), HOSTED)
    answers(
      hosted,
      [
        () =>
          compile(
            at("page.ts"),
            "--target",
            "wasm32",
            "--host",
            at("host.ts"),
            "--emit-dts",
            at("page.d.ts"),
            "-o",
            at("page.ll")
          ),
        () => link(at("page.ll"), "-o", at("page.wasm"), "--profile", "wasm-host"),
      ],
      "page-wasm.mjs",
      `import { readFileSync } from "node:fs"
import { load } from "./page.mjs"
const host = { widen: (x) => x * 1000, over: (x) => x }
const m = await load(readFileSync("page.wasm"), { host })
console.log(m.call(-3), m.call(127), m.call(200), m.wrapped(200), m.wrapped(-129))
`,
      // 127000 as an i16 is -4072; 200 as an i8 is -56, so its page answer is -56000, 9536 as an i16.
      "-3000 -4072 9536 -55 128\n"
    )
  }

  const addon = "ffi_small_signed: an i8 and an i16 cross the N-API addon, alone, in an array and in a Result"
  const nodeInclude =
    process.env.NODE_INCLUDE || path.join(path.dirname(process.execPath), "..", "include", "node")
  if (!has("clang") || !fs.existsSync(path.join(nodeInclude, "node_api.h"))) {
    skip(`skipped: ${addon}: no clang, or no ${path.join(nodeInclude, "node_api.h")}`)
    return
  }
  answers(
    addon,
    [
      () => compile(at("small.ts"), "--emit-napi", at("small.napi.c"), "-o", at("small.ll")),
      () =>
        link(
          at("small.ll"),
          "runtime/runtime.c",
          at("small.napi.c"),
          "-o",
          at("small.node"),
          "--profile",
          "napi"
        ),
    ],
    "small-napi.mjs",
    `import { createRequire } from "node:module"
${CALLS}calls(createRequire(import.meta.url)("./small.node"))
`,
    ANSWERS
  )
}
