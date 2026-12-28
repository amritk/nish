/**
 * WP99 S5: a struct passed or returned by value reaches C as clang passes it.
 * The shapes and the two programs are made by `tests/abi-conformance/shapes.js`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { chosen, random } from "../abi-conformance/shapes.js"
import { passesAlike, signaturesOf } from "../abi-conformance/signatures.js"
import {
  HAS_CLANG,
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

/** The triple of the machine this runs on, or undefined where none is one of ours. */
const HOST = {
  "linux x64": "x86_64-unknown-linux-gnu",
  "linux arm64": "aarch64-unknown-linux-gnu",
  "darwin x64": "x86_64-apple-darwin",
  "darwin arm64": "aarch64-apple-darwin",
}[`${process.platform} ${process.arch}`]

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
    ? { failed: shown(failed), ours, nish: new Map(), c: new Map() }
    : {
        failed: "",
        ours,
        nish: signaturesOf(fs.readFileSync(ours, "utf8"), "declare"),
        c: signaturesOf(fs.readFileSync(theirs, "utf8"), "define"),
      }
}

export const abiConformanceSections = () => {
  if (!dealtHere("abiConformance")) {
    return
  }
  if (!HAS_CLANG) {
    skip("abi-conformance: clang not found")
    return
  }
  // The chosen shapes name what the classification can get wrong. The random
  // ones, the same on every run, mix them where nobody thought to.
  for (const [name, table] of [
    ["chosen", chosen()],
    ["random", random(1, 60)],
  ]) {
    const dir = path.join(buildDir, "abi-conformance", name)
    fs.rmSync(dir, { recursive: true, force: true })
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, "main.ts"), table.nish)
    fs.writeFileSync(path.join(dir, "lib.c"), table.c)

    // A machine this run is not on cannot be asked by running the program, so
    // the call Nish writes is held to the function clang defines for it. A
    // wrong register is memory corruption and no error, on every one of them.
    const built = new Map(TARGETS.map(([triple]) => [triple, compileFor(dir, triple)]))
    for (const [triple, abi] of TARGETS) {
      const { failed, nish, c } = built.get(triple)
      const wrong = table.signatures.filter(({ name: fn }) => !passesAlike(nish.get(fn), c.get(fn)))
      check(
        `abi-conformance: ${name}, ${triple} (${abi}): all ${table.signatures.length} calls pass their structs as clang does`,
        failed === "" && wrong.length === 0,
        failed ||
          wrong
            .slice(0, 5)
            .map(({ name: fn }) => `${fn}\n  nish  ${nish.get(fn)}\n  clang ${c.get(fn)}`)
            .join("\n")
      )
    }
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

    // The round trip: C reads every leaf, overwrites its own copy and answers
    // fresh values. At -O0 clang spills what it was passed, and at -O2 it
    // relies on it, so a call that is wrong in one way can pass the other.
    if (HOST === undefined) {
      skip(`abi-conformance: ${name}: no native triple for ${process.platform} ${process.arch}`)
    } else {
      for (const level of ["-O0", "-O2"]) {
        const object = path.join(dir, `lib${level}.o`)
        const exe = path.join(dir, `run${level}`)
        const compiled = spawnSync("clang", ["-w", level, "-c", path.join(dir, "lib.c"), "-o", object], {
          encoding: "utf8",
          timeout: 120000,
        })
        const linked =
          compiled.status === 0 ? linkNative(exe, built.get(HOST).ours, { driver: object }) : compiled
        const ran = linked.status === 0 ? spawnSync(exe, { encoding: "utf8", timeout: 60000 }) : linked
        check(
          `abi-conformance: ${name}: structs round-trip through C built with clang ${level} on this host`,
          ran.status === 0 && ran.stdout === table.expected,
          firstDifference(ran, table.expected)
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
        `abi-conformance: ${name}: structs round-trip through C on wasm32 (sysroot ${WASI_SYSROOT})`,
        ran.status === 0 && ran.stdout === table.expected,
        firstDifference(ran, table.expected)
      )
    } else {
      skip(`abi-conformance: ${name}: the wasm32 round trip needs wasm-ld and a WASI sysroot`)
    }
  }
}
