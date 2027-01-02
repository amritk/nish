/**
 * The constant-time check of the runtime's kernels (WP38 S5): does each
 * function of runtime/runtime-aes.c, runtime/runtime-sha256.c and
 * runtime/runtime-chacha20.c stay constant time after `clang -O2`?
 *
 * tests/ct-asm.js reads straight-line Nish functions and refuses every
 * conditional branch. A kernel that encrypts `length` bytes has to loop, so
 * this reads `clang -O2 -S` of the C file for x86-64 and aarch64 and refuses,
 * in every kernel function (`RUNTIME_UNITS`; each unit's resolver, `nish_aes_hw`,
 * `nish_sha256_hw` and `nish_chacha20_hw`, and the DIT toggle's two functions are the
 * exceptions, docs/security/ct-verification.md):
 *
 *   - **a conditional branch on a secret**: one whose flags, or whose register
 *     for `cbz` / `tbz`, a key, data, H or the GHASH state reaches. What is
 *     left is a branch on `length`, `rounds`, an array header or an address:
 *     the loop bounds the module calls public;
 *   - **a load or store whose address a secret reaches**, a call, and a divide
 *     of a secret, exactly as tests/ct-asm.js refuses them.
 *
 * It reuses ct-asm.js's taint model rather than writing a second one: the same
 * `Taint` state and the same per-instruction steps, so a corner that model
 * learns is learnt here too. Every argument of a kernel is an array header,
 * whose fields are public and whose elements are secret (`contents`), except
 * `rounds` and `length`, which are public, and GHASH's `hHi` and `hLo`, which
 * are secret. Two things are added, because code with loops needs them:
 *
 * **Control flow.** The body is read with its labels (`functionBody`'s
 * `labels`) by ct-asm.js's `settle`, which a fixture's `loops` check uses
 * too. Each label keeps the join of every state that reaches it
 * (`Taint.join`: a register is secret there if it is secret on any edge in, a
 * stack offset is kept only if every edge agrees) and the body is walked again
 * until no label's state changes, so a value a loop's back edge carries round
 * is seen at the loop's head. The violations are those of the last walk, on
 * the settled states.
 *
 * **The flags, per instruction.** ct-asm.js lets the flags only ever gain a
 * secret, which is right for code with no branch at all, but would refuse
 * every loop here once the first block had been XORed. So this reads with the
 * model's `preciseFlags`, whose tables live beside the steps: an instruction that
 * writes every flag a branch reads (`cmp`, `test`, `add`, `sub`, `and`, `or`,
 * `xor`, `neg`, `adc`, `sbb`, `ptest`, `(u)comis`) sets them to its own taint,
 * one that writes none (moves, `lea`, `push`, `pop`, `bswap`, `not`, `set`,
 * `cmov`, and the SSE, AES-NI and PCLMULQDQ instructions but `ptest` and the
 * string compares, `pcmp[ei]str[im]`) leaves them alone, and anything else --
 * a shift by a count, a multiply, a string compare -- still only adds its
 * taint. On aarch64 only a compare or an `s`-suffixed instruction writes the
 * flags, and each writes all four, so the step's own taint is the flags'.
 *
 * What this does not model is said in docs/security/ct-verification.md: the
 * resolver, the instructions' own timing (AESENC and PCLMULQDQ are constant
 * time on every processor that has them, by Intel's and Arm's statements), and
 * anything below the instruction set.
 *
 *   node tests/ct-asm-runtime.js   checks runtime/runtime-aes.c, runtime-sha256.c,
 *                                  runtime-chacha20.c and the leaky variants in
 *                                  tests/simd/aes-leaky.c, prints
 *                                  one line per check, and exits 1 on a failure
 *   node tests/ct-asm-runtime.js --fixtures <cpu>...
 *                                  reads every tests/cases/ct_asm_*.ll golden at
 *                                  `-march=<cpu>` with the fixture checks
 *                                  tests/run.js runs at x86-64-v3, one line per
 *                                  check; how `--cpu native` was measured (CT-16)
 *   node tests/ct-asm-runtime.js --modules [file.ts]...
 *                                  reads the std/crypto modules of `MODULE_UNITS`
 *                                  (or those named) as tests/run.js does, compiled
 *                                  by $NISH, build/nish or the seed (CT-23)
 *   node tests/ct-asm-runtime.js --modules-at <cpu>...
 *                                  reads all of them at `-march=<cpu>` (CT-16)
 */

import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import {
  CT_TARGETS,
  ctSpecs,
  ctViolations,
  functionBody,
  misread,
  moduleForReading,
  moduleViolations,
  settle,
  Taint,
} from "./ct-asm.js"
import { pool, run as spawnAsync } from "./pool.js"

/**
 * The runtime's kernel units, each with its resolver and its kernels, and what
 * is secret in each kernel by argument position beside the elements of every
 * array (`contents`): for GHASH, H's two words. SHA-256's chaining state, schedule
 * and message are arrays, and its offset `at` is public. ChaCha20's state, source
 * and destination are arrays; its offsets and length are public.
 *
 * Every kernel has a loop of its own, and a reading that reached none has lost it.
 * `loopsInCallees` names the exception: `nish_chacha20_xor` only checks its arguments,
 * so for it alone a loop read in a function it calls counts.
 *
 * `secretFree` names a unit's exported functions that no secret reaches, so nothing in
 * them is read: the DIT toggle takes nothing or the answer `nish_dit_enter` gave, and
 * branches on the CPU's feature bit and the thread's own DIT bit.
 */
const RUNTIME_UNITS = [
  {
    file: "runtime-aes.c",
    resolver: "nish_aes_hw",
    kernels: [
      { name: "nish_aes_schedule", secretArgs: [] },
      { name: "nish_aes_block", secretArgs: [] },
      { name: "nish_aes_ctr", secretArgs: [] },
      { name: "nish_aes_ghash", secretArgs: [1, 2] },
    ],
  },
  {
    file: "runtime-sha256.c",
    resolver: "nish_sha256_hw",
    kernels: [{ name: "nish_sha256_compress", secretArgs: [] }],
  },
  {
    file: "runtime-chacha20.c",
    resolver: "nish_chacha20_hw",
    kernels: [{ name: "nish_chacha20_xor", secretArgs: [], loopsInCallees: true }],
    secretFree: ["nish_dit_enter", "nish_dit_leave"],
  },
]

/** Every function `unit` may export: its kernels, its resolver and its secret-free ones. */
const unitExports = (unit) => [
  ...unit.kernels.map((spec) => spec.name),
  unit.resolver,
  ...(unit.secretFree ?? []),
]

/**
 * tests/simd/aes-leaky.c: kernels shaped like the real ones, each with one
 * leak the check must find, `[function, kind, what the kind is]`.
 */
const RUNTIME_LEAKS = [
  ["nish_aes_leaky_table", "load", "a load at a secret address"],
  ["nish_aes_leaky_branch", "branch", "a branch on a secret"],
  ["nish_aes_leaky_callee", "branch", "a branch on a secret in a callee's loop"],
]

/** Violations as text, one a line. */
const listed = (found, separator = "\n") => found.map((v) => `${v.kind}: ${v.line}`).join(separator)

/**
 * Every violation in one kernel body, a listing with its labels kept
 * (`functionBody`'s `labels`): `{ kind, line }`, with `kind` as ct-asm.js
 * names them, `branch` meaning a conditional branch on a secret. Also counts
 * the back edges it reached, so a caller can say that the
 * loops were read rather than absent. `secretArgs` are the argument positions
 * that are secret beside every array's elements. `listing` is the whole listing
 * the body came from, so a call or tail call into it is followed rather than
 * refused: runtime-aes.c's kernels end with a jump to `nish_aes_clear`. A
 * callee is read with its labels too (`loops`), so its loop on a public
 * counter passes as the kernel's own does: runtime-sha256.c's AVX2 block is a
 * `noinline` callee of `nish_sha256_compress`, so the SHA-NI body is not
 * compiled with AVX enabled. The back edges of a callee count only with
 * `loopsInCallees`: without it, a kernel whose own loop was not read would pass
 * on the loop of a function it calls.
 */
const runtimeViolations = (body, secretArgs, target, listing = null, loopsInCallees = false) => {
  const entry = new Taint({ contents: true, secretArgs, preciseFlags: true }, target)
  entry.listing = listing
  entry.loops = true
  entry.loopsRead = { backEdges: 0 }
  const { found, backEdges } = settle(entry, body)
  return { found, backEdges: loopsInCallees ? entry.loopsRead.backEdges : backEdges }
}

/**
 * The x86-64 target read at `march`, the one level `nish --cpu` accepts
 * (docs/LANGUAGE.md, "The CPU level"): the same model as the baseline, since
 * `name` picks the steps, with the level in `level` and the flag clang is
 * given in `flags`. A target without `level` is read at the baseline.
 */
export const ctAtLevel = (march) => ({ ...CT_TARGETS[0], level: march, flags: [`-march=${march}`] })

/** How a check names `target`: `x86-64`, or `x86-64 at x86-64-v3` for a level. */
export const ctTargetName = (target) =>
  target.level === undefined ? target.name : `${target.name} at ${target.level}`

/**
 * `clang -O2 -S` of `file` for `target`, with the flags `extra`: the listing's
 * lines, or the failure.
 */
const clangAsm = (file, target, extra, options = {}) => {
  const cc = spawnSync(
    "clang",
    ["-O2", "-S", ...extra, `--target=${target.triple}`, ...(target.flags ?? []), file, "-o", "-"],
    { encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 300000, ...options }
  )
  return cc.status === 0
    ? { ok: true, lines: cc.stdout.split("\n") }
    : { ok: false, why: String(cc.stderr || cc.error) }
}

/** What a profile can say of a two-way choice: its first side all but always, or its second. */
const PROFILE_SIDES = ["i32 2147483647, i32 1", "i32 1, i32 2147483647"]

/**
 * `ir` with the branch weights `weights` on every `select` and every
 * conditional `br`, in place of what the line carried, and how many of each.
 */
const withWeights = (ir, weights) => {
  const counts = { selects: 0, branches: 0 }
  const text = ir.replace(/^\s+(?:%\S+ = select |br i1 ).*$/gm, (line) => {
    counts[/^\s+br /.test(line) ? "branches" : "selects"] += 1
    return `${line.replace(/, !(?:prof|unpredictable) !\d+/g, "")}, !prof !987654`
  })
  return { text: `${text}\n!987654 = !{!"branch_weights", ${weights}}\n`, ...counts }
}

/**
 * The listings of the LLVM IR `ir` for `target` when a profile has said that
 * every two-way choice the optimizer leaves goes one way all but always, and
 * then the other: `clang -O3` to IR, those weights on each `select` (a vector
 * one too) and each conditional `br`, then code generation alone. It is the
 * worst a `--pgo-use` build can be told about the choices that are left: a
 * `select` on a secret that stays a `cmov` without a profile may be a branch
 * here. Both ways, because the two give different code. What a profile does
 * before that point, to inlining and to loops, is not read.
 *
 * @param {string} ir the module's text
 * @param {{ triple: string, flags?: string[] }} target what to compile for
 * @returns {{ ok: boolean, why: string, selects: number, branches: number, sides: string[][] }}
 */
export const weightedAsm = (ir, target) => {
  const clang = (args, input) =>
    spawnSync(
      "clang",
      [
        "-O3",
        "-S",
        "-Wno-override-module",
        `--target=${target.triple}`,
        ...(target.flags ?? []),
        ...args,
      ].concat("-x", "ir", "-", "-o", "-"),
      { input, encoding: "utf8", maxBuffer: 256 * 1024 * 1024, timeout: 300000 }
    )
  const failed = (cc) => ({
    ok: false,
    why: `clang failed: ${cc.stderr || cc.error}`,
    selects: 0,
    branches: 0,
    sides: [],
  })
  const optimized = clang(["-emit-llvm"], ir)
  if (optimized.status !== 0) {
    return failed(optimized)
  }
  const sides = []
  const counted = { selects: 0, branches: 0 }
  for (const weights of PROFILE_SIDES) {
    const { text, selects, branches } = withWeights(optimized.stdout, weights)
    const asm = clang(["-Xclang", "-disable-llvm-passes"], text)
    if (asm.status !== 0) {
      return failed(asm)
    }
    sides.push(asm.stdout.split("\n"))
    Object.assign(counted, { selects, branches })
  }
  return { ok: true, why: "", ...counted, sides }
}

/**
 * A runtime unit's listing. `-ffreestanding` because a host has its own libc's
 * headers and no other target's, and the kernels already ask for no libc calls
 * (`no_builtin`), so it changes nothing they compile to.
 */
const runtimeAsm = (root, file, target) => clangAsm(file, target, ["-ffreestanding"], { cwd: root })

/**
 * How a listing's exported functions (its `.globl` symbols) differ from the
 * functions `unitExports` names for `unit`: `unread`, exported and
 * not named, and `missing`, named and not exported. Both empty means another
 * kernel cannot be added without this file reading it.
 */
const exportGap = (lines, unit) => {
  const exported = lines
    .map((line) => line.match(/^\s*\.globl\s+(\w+)/)?.[1])
    .filter((name) => name !== undefined)
  const named = unitExports(unit)
  return {
    unread: exported.filter((name) => !named.includes(name)),
    missing: named.filter((name) => !exported.includes(name)),
  }
}

/**
 * Every `ct_asm_*` fixture's promises read at `-march=march`: the checks
 * tests/run.js's ct_asm section makes at x86-64-v3, run on the golden `.ll`
 * (what `nish` compiles the fixture to) at any CPU clang knows. CI reads only
 * the levels in that section; this is for a one-off reading of another level,
 * such as the CPUs `-march=native` names (CT-16).
 *
 * @param {string} root the repository root
 * @param {string} march the CPU clang is given as `-march=`
 * @returns {{ fixture: string, fn: string, ok: boolean, detail: string }[]} one result per promise
 */
export const fixtureChecks = (root, march) => {
  const target = ctAtLevel(march)
  const casesDir = path.join(root, "tests", "cases")
  const results = []
  for (const file of fs
    .readdirSync(casesDir)
    .filter((f) => /^ct_asm_\w+\.ll$/.test(f))
    .sort()) {
    const fixture = file.slice(0, -".ll".length)
    const specs = ctSpecs(fs.readFileSync(path.join(casesDir, `${fixture}.ts`), "utf8"))
    const asm = clangAsm(path.join(casesDir, file), target, ["-Wno-override-module"])
    if (!asm.ok) {
      results.push({ fixture, fn: "(clang)", ok: false, detail: asm.why })
      continue
    }
    for (const spec of specs) {
      const body =
        spec.problems.length === 0 ? functionBody(asm.lines, spec.name, target, { labels: spec.loops }) : null
      const found = body === null ? [] : ctViolations(body, spec, target)
      const kinds = [...new Set(found.map((v) => v.kind))]
      results.push({
        fixture,
        fn: spec.name,
        ok: body !== null && (spec.expect === null ? found.length === 0 : kinds.includes(spec.expect)),
        detail:
          body === null ? `${spec.name} not read: ${spec.problems.join("; ") || "no symbol"}` : listed(found),
      })
    }
  }
  return results
}

/**
 * Every reading this file makes, as `{ file, fn, target, kind, expect, ok, detail }`:
 * `kind` `exports` for each unit's exported functions being exactly the kernels
 * read here and its resolver (`resolver`), so another kernel cannot go unread; `kernel` for
 * each kernel on each target clean, with at least one loop branch read; and
 * `leak` for each leaky variant refused for its kind (`expect` the words for
 * it). tests/run.js names the checks, so that a record citing one finds it
 * there.
 *
 * `march` empty reads both targets at the baseline; a level (`x86-64-v3`)
 * reads x86-64 alone with `-march=` that level, `target` naming it.
 */
export const runtimeChecks = (root, march = "") => {
  const results = []
  /** `fn` read from `asm` with `secretArgs`: its violations and back edges, or why there is nothing to read. */
  const read = (asm, fn, secretArgs, target, loopsInCallees = false) => {
    if (!asm.ok) {
      return { why: asm.why, found: [], backEdges: 0 }
    }
    const body = functionBody(asm.lines, fn, target, { labels: true })
    if (body === null) {
      return {
        why: `no symbol ${fn} in the ${target.name} assembly: a check that read nothing proves nothing`,
        found: [],
        backEdges: 0,
      }
    }
    return { why: null, ...runtimeViolations(body, secretArgs, target, asm.lines, loopsInCallees) }
  }
  for (const target of march === "" ? CT_TARGETS : [ctAtLevel(march)]) {
    for (const unit of RUNTIME_UNITS) {
      const real = runtimeAsm(root, `runtime/${unit.file}`, target)
      const { unread, missing } = exportGap(real.ok ? real.lines : [], unit)
      results.push({
        file: unit.file,
        fn: "exports",
        target: ctTargetName(target),
        kind: "exports",
        expect: null,
        resolver: unit.resolver,
        ok: real.ok && unread.length === 0 && missing.length === 0,
        detail: real.ok
          ? `exported and unread: ${unread.join(" ") || "none"}; read and not exported: ${missing.join(" ") || "none"}`
          : real.why,
      })
      for (const spec of unit.kernels) {
        const { why, found, backEdges } = read(real, spec.name, spec.secretArgs, target, spec.loopsInCallees)
        results.push({
          file: unit.file,
          fn: spec.name,
          target: ctTargetName(target),
          kind: "kernel",
          expect: null,
          ok: why === null && found.length === 0 && backEdges > 0,
          detail: why ?? (listed(found) || `${backEdges} back edges, every branch public`),
        })
      }
    }
    const leaky = runtimeAsm(root, path.join("tests", "simd", "aes-leaky.c"), target)
    for (const [fn, kind, what] of RUNTIME_LEAKS) {
      const { why, found } = read(leaky, fn, [], target)
      results.push({
        file: "tests/simd/aes-leaky.c",
        fn,
        target: ctTargetName(target),
        kind: "leak",
        expect: what,
        ok: why === null && found.some((v) => v.kind === kind),
        detail: why ?? (listed(found) || "no violation found"),
      })
    }
  }
  return results
}

/**
 * The `std/crypto` modules read whole, from the functions they ship rather than
 * from copies in tests/cases (CT-23). `reads` are the functions read by name,
 * with every callee followed. Every element of every array argument is secret,
 * and so are the scalars `secret` names. `verdict` allows exactly one branch,
 * and no finding of another kind, and says which check's public answer it is
 * there for: the count is what is held, not which branch it is. `loops` asks
 * that a back edge is reached. A reading given nothing secret is refused.
 * `apart` are the functions no read reaches, with why not: a function in neither
 * fails the `covers` check, so a new one cannot go unread. `mutants` are the
 * leaks each reading must refuse, `from` replaced by `to` in the module's own
 * source and `entry` read, so the leak is found through the calls that reach it.
 */
const MODULE_UNITS = [
  {
    file: "chacha20poly1305.ts",
    reads: [
      { name: "chacha20Block", loops: true },
      { name: "chacha20", loops: true },
      { name: "chacha20HeaderMask", loops: true },
      { name: "poly1305KeyGen", loops: true },
      { name: "poly1305", loops: true },
      { name: "chacha20Poly1305Seal", loops: true },
      { name: "chacha20Poly1305SealInPlace", loops: true },
      { name: "chacha20Poly1305Open", loops: true, verdict: "the tag check" },
      { name: "chacha20QuarterRound" },
    ],
    apart: new Map(),
    mutants: [
      {
        what: "an early return on a keystream word",
        from: "const word: u32 = keystream[w]\n",
        to: "const word: u32 = keystream[w]\n      if (word === 0) {\n        return\n      }\n",
        entry: { name: "chacha20Poly1305Seal" },
        kind: "branch",
      },
      {
        what: "a final reduction that chooses by `?:` instead of by ctSelect",
        from: "const f0: u64 = ctSelect(keep, g0, h0) + s0\n",
        to: "const f0: u64 = (keep !== 0 ? g0 : h0) + s0\n",
        entry: { name: "poly1305", loops: true },
        kind: "branch",
        // arm64 keeps this one a `csel` under either weight.
        only: "x86-64",
        weighted: true,
      },
    ],
  },
  {
    file: "aes.ts",
    reads: [
      { name: "aesKeyWipe" },
      { name: "aesKey", loops: true },
      { name: "aesKeyInto", loops: true },
      { name: "aesEncryptBlock", loops: true },
      { name: "aesHeaderMask", loops: true },
      { name: "aesBitslicedRound" },
      { name: "ghashMultiply", secret: ["hHi", "hLo"] },
      { name: "aesGcmTagMask", secret: ["tagHi", "tagLo", "gotHi", "gotLo"] },
      { name: "aesGcmSeal", loops: true },
      { name: "aesGcmSealInPlace", loops: true },
      { name: "aesGcmOpen", loops: true, verdict: "the tag check" },
    ],
    apart: new Map(),
    mutants: [
      {
        what: "a store at an index taken from a key word",
        from: "  aesSbox(q)\n  let out: u32 = 0\n",
        to: "  q[toI32(w & toU32(7))] = 0\n  aesSbox(q)\n  let out: u32 = 0\n",
        entry: { name: "aesKey" },
        kind: "load",
      },
    ],
  },
  {
    file: "x25519.ts",
    reads: [{ name: "x25519", loops: true }],
    apart: new Map([["x25519Base", "calls `nish.exposeWith` as `x25519` does, over the public base point"]]),
    mutants: [
      {
        what: "a swap skipped when the scalar's bit is clear",
        from: "  const mask: i64 = toI64(ctSelect(toU64(f25519Sub64(toI64(0), bit)), 0xffffffffffffffff, 0))\n",
        to: "  if (bit === 0) {\n    return\n  }\n  const mask: i64 = toI64(ctSelect(toU64(f25519Sub64(toI64(0), bit)), 0xffffffffffffffff, 0))\n",
        entry: { name: "x25519LadderLoop" },
        kind: "branch",
      },
      {
        what: "a five-limb swap skipped when the scalar's bit is clear",
        from: "  const mask: u64 = ctSelect(zero - bit, 0xffffffffffffffff, 0)\n",
        to: "  if (bit === zero) {\n    return\n  }\n  const mask: u64 = ctSelect(zero - bit, 0xffffffffffffffff, 0)\n",
        entry: { name: "f25519LadderLoop51" },
        kind: "branch",
      },
    ],
  },
  {
    file: "p256.ts",
    reads: [
      { name: "p256PublicKeyExposed$", loops: true, verdict: "the key's range check" },
      { name: "p256ScalarMult", loops: true },
      { name: "p256TableSelect", secret: ["digit"], loops: true },
      { name: "p256ScalarInverse", loops: true },
      { name: "p256AffineX", loops: true },
      { name: "p256DigestScalar", loops: true },
      { name: "p256NonceKey", loops: true },
      { name: "p256NonceValue", loops: true },
      { name: "p256NonceKeyExposed$", loops: true },
      { name: "p256NonceSeparated" },
      { name: "p256SignSExposed$" },
      { name: "P256SignScratch.constructor" },
      { name: "p256SignScratchSized" },
      { name: "p256WipeSignScratch" },
      { name: "p256FillBytes" },
      { name: "p256PointSized" },
    ],
    apart: new Map([
      // Drivers that handle a secret: discipline, as the record says.
      ["p256SignScalar", "its retry loop allocates again at a site still live; each step it calls is read"],
      ["p256SignExposed$", "the range check, p256DigestScalar and p256SignScalar in turn"],
      ["p256SignSha256Into", "a retry loop over the caller's scratch; each step it calls is read"],
      ["p256SignMac", "one call of p256HmacInto, which is read; its two pointers are copied as one vector"],
      ["p256SignNonceKey", "takes one of two arrays by a pointer the model cannot place; its steps are read"],
      [
        "p256EcdhExposed$",
        "the peer's point comes back as a pointer or null; the arithmetic it calls is read",
      ],
      ["p256PublicKey", "calls `expose` over p256PublicKeyExposed$"],
      ["p256Ecdh", "calls `expose` over p256EcdhExposed$"],
      ["p256Sign", "calls `expose` over p256SignExposed$"],
      ["p256SignSha256", "hashes the public message and calls p256Sign"],
      // Given nothing secret, so a reading of one could not fail.
      ["p256Prime", "a constant"],
      ["p256FieldR2", "a constant"],
      ["p256Generator", "a constant"],
      ["p256WindowFits", "compares public lengths"],
      // Verification: a point, a digest and a signature are public.
      ["p256DecodePoint", "public input"],
      ["p256Wnaf", "public input"],
      ["p256WnafAdd", "public input"],
      ["p256ByteBit", "public input"],
      ["p256OddMultiples", "public input"],
      ["p256DoubleMultPublic", "public input"],
      ["p256Verify", "public input"],
      ["p256VerifySha256", "public input"],
    ]),
    mutants: [
      {
        what: "a table entry skipped unless it is the digit's",
        from: "    const hit: u32 = ctEq(toU32(i), digit) & 1\n",
        to: "    const hit: u32 = ctEq(toU32(i), digit) & 1\n    if (hit === 0) {\n      continue\n    }\n",
        entry: { name: "p256TableSelect", secret: ["digit"] },
        kind: "branch",
      },
      {
        what: "a reduction skipped when the value is below the modulus",
        from: "  p256FiatSelectznz(out, p256SubBorrow(d, a, m), d, a)\n",
        to: "  if (p256Below(a, m) !== 0) {\n    p256Copy(out, a)\n    return\n  }\n  p256FiatSelectznz(out, p256SubBorrow(d, a, m), d, a)\n",
        entry: { name: "p256DigestScalar" },
        kind: "branch",
      },
      {
        what: "an HMAC key block cut short at a zero byte",
        from: "    if (i < keyLength) {\n      out[i] = k[i] ^ pad\n",
        to: "    if (i < keyLength) {\n      if (k[i] === 0) {\n        break\n      }\n      out[i] = k[i] ^ pad\n",
        entry: { name: "p256NonceKey" },
        kind: "branch",
      },
    ],
  },
]

/** What every module is read for. */
const MODULE_TARGETS = [...CT_TARGETS, ctAtLevel("x86-64-v3")]
const MODULE_FILES = MODULE_UNITS.map((unit) => unit.file)

/** The functions of `ir` that `names` reach by direct calls, `names` with them. */
const reachedIn = (ir, names) => {
  const calls = new Map(
    [...ir.matchAll(/^define [^\n]*?@"?([\w$.]+)"?\([\s\S]*?^\}$/gm)].map(([body, name]) => [
      name,
      [...body.matchAll(/ call [^\n]*?@"?([\w$.]+)"?\(/g)].map((m) => m[1]),
    ])
  )
  const reached = new Set()
  const waiting = [...names]
  while (waiting.length > 0) {
    const name = waiting.pop()
    if (calls.has(name) && !reached.has(name)) {
      reached.add(name)
      waiting.push(...calls.get(name))
    }
  }
  return { reached, defined: [...calls.keys()] }
}

/**
 * `clang -O2 -S` of each module's IR in `irs`, written to `ll` in turn, for
 * `target`: their listings as one list of lines, or the failure. A label is
 * looked up inside its own function, so two modules' may share a name.
 */
const irAsm = (irs, ll, target) => {
  const lines = []
  for (const ir of irs) {
    fs.writeFileSync(ll, ir)
    const asm = clangAsm(ll, target, ["-Wno-override-module"])
    if (!asm.ok) {
      return asm
    }
    for (const line of asm.lines) {
      lines.push(line)
    }
  }
  return { ok: true, lines }
}

/** `weightedAsm` of each module's IR in `irs`: two listings, one for each side. */
const weightedIrAsm = (irs, target) => {
  const sides = PROFILE_SIDES.map(() => [])
  for (const ir of irs) {
    const asm = weightedAsm(ir, target)
    if (!asm.ok) {
      return asm
    }
    for (const [i, lines] of asm.sides.entries()) {
      for (const line of lines) {
        sides[i].push(line)
      }
    }
  }
  return { ok: true, sides }
}

/**
 * Every reading of `MODULE_UNITS`, yielded as `{ file, fn, target, kind,
 * ok, detail }`: `covers`, that each function of the module is read, reached by
 * one that is, or named `apart`; `read`, a function's findings are the ones its
 * entry allows; `weighted`, the same with a profile's weights on every choice,
 * each way; and `mutant`, a leak written into the module is refused for its
 * kind (`what`), read under the weights when it is `weighted`. `compile(source, out)` runs the compiler under test on a file
 * and answers its `spawnSync` result; `work` is an empty directory. `files` and
 * `targets` narrow the reading; `covers` comes with the first target.
 */
const moduleChecks = function* (root, work, compile, files, targets) {
  for (const unit of MODULE_UNITS.filter((u) => files.includes(u.file))) {
    const source = path.join(root, "std", "crypto", unit.file)
    const text = fs.readFileSync(source, "utf8")
    const stem = unit.file.slice(0, -".ts".length)
    /** The IR of `file` and then of each module it imports, rewritten for reading, or why there is none. */
    const irOf = (file) => {
      const name = path.basename(file, ".ts")
      const dir = path.join(work, name)
      fs.mkdirSync(dir)
      const built = compile(file, `${dir}${path.sep}`)
      if (built.status !== 0) {
        return { ok: false, why: String(built.stderr || built.stdout || built.error) }
      }
      const imported = fs.readdirSync(dir).filter((f) => f.endsWith(".ll") && f !== `${name}.ll`)
      const irs = [`${name}.ll`, ...imported].map((f) =>
        moduleForReading(fs.readFileSync(path.join(dir, f), "utf8"))
      )
      return { ok: true, irs, ir: irs.join("\n") }
    }
    const real = irOf(source)
    const { reached, defined: all } = reachedIn(
      real.irs?.[0] ?? "",
      unit.reads.map((spec) => spec.name)
    )
    // An instance of a `nish:secret` generic only calls the function it is given,
    // which is defined here too, and its name carries an unstable number.
    const defined = all.filter((name) => !name.startsWith("nish."))
    const unread = defined.filter((name) => !reached.has(name) && !unit.apart.has(name))
    const stale = [...unit.apart.keys()].filter((name) => reached.has(name) || !defined.includes(name))
    if (targets.includes(MODULE_TARGETS[0])) {
      yield {
        file: unit.file,
        fn: "every function",
        target: "every target",
        kind: "covers",
        ok: real.ok && defined.length > 0 && unread.length === 0 && stale.length === 0,
        detail:
          real.why ??
          `${defined.length} functions; unread: ${unread.join(" ") || "none"}; apart, and read or gone: ${stale.join(" ") || "none"}`,
      }
    }
    for (const target of real.ok ? targets : []) {
      const plain = irAsm(real.irs, path.join(work, `${stem}.read.ll`), target)
      const weighted = weightedIrAsm(real.irs, target)
      for (const spec of unit.reads) {
        const allowed = spec.verdict === undefined ? 0 : 1
        for (const [kind, asm, listings] of [
          ["read", plain, [plain.lines]],
          ["weighted", weighted, weighted.sides],
        ]) {
          const found = asm.ok ? listings.map((lines) => moduleViolations(lines, real.ir, spec, target)) : []
          yield {
            file: unit.file,
            fn: spec.name,
            target: ctTargetName(target),
            kind,
            verdict: spec.verdict,
            ok: asm.ok && found.every((f) => f.length === allowed && f.every((v) => v.kind === "branch")),
            detail: asm.ok ? listed(found.flat()) || "no violation found" : asm.why,
          }
        }
      }
    }
    for (const [i, mutant] of unit.mutants.entries()) {
      const file = path.join(work, `${stem}-mutant-${i}.ts`)
      const applies = text.split(mutant.from).length === 2
      fs.writeFileSync(
        file,
        text.replace(mutant.from, () => mutant.to)
      )
      const leaky = applies ? irOf(file) : { ok: false, why: "its text is not in the module once" }
      for (const target of targets.filter((t) => !mutant.only || t.name === mutant.only)) {
        const read = mutant.weighted
          ? weightedIrAsm
          : (irs) => irAsm(irs, path.join(work, `${stem}-mutant-${i}.read.ll`), target)
        const asm = leaky.ok ? read(leaky.irs, target) : leaky
        const found = (asm.ok ? (asm.sides ?? [asm.lines]) : []).flatMap((lines) =>
          moduleViolations(lines, leaky.ir, mutant.entry, target)
        )
        yield {
          file: unit.file,
          fn: mutant.entry.name,
          target: ctTargetName(target),
          kind: "mutant",
          what: `${mutant.what} (${mutant.kind}${mutant.weighted ? ", with a profile's weights" : ""})`,
          ok: found.some((v) => v.kind === mutant.kind),
          detail: asm.why ?? (listed(found) || "no violation found"),
        }
      }
    }
  }
}

/** The memory one reader is allowed: reading p256.ts peaks at 1.7 GB. */
const READER_BYTES = 2 * 1024 ** 3

/**
 * `moduleChecks` of `files` for `targets`, with the compiler at `nish`: one
 * child process for each module and target, because reading p256.ts is a minute
 * of one core. As many run at once as there are cores, and one for each
 * `READER_BYTES` of half the memory it may use at most. A child that dies or is
 * stopped is a failed check that names what it was reading.
 */
export const moduleReadings = async (root, nish, files = MODULE_FILES, targets = MODULE_TARGETS) => {
  // The longest module is last in the table, and starts first.
  const jobs = files.toReversed().flatMap((file) => targets.map((target) => ({ file, target })))
  const read = async ({ file, target }) => {
    const child = await spawnAsync(
      process.execPath,
      [import.meta.filename, "--module", file, target.name, target.level ?? ""],
      { cwd: root, encoding: "utf8", timeout: 900000, env: { ...process.env, NISH: nish } }
    )
    const died = {
      file,
      fn: "the module",
      target: ctTargetName(target),
      kind: "read",
      ok: false,
      detail: `the reader exited ${child.status ?? child.signal}\n${child.stderr}`,
    }
    return child.status === 0 ? JSON.parse(child.stdout) : [died]
  }
  // `totalmem` is the host's, whatever a container may use; 0 is no known limit.
  const memory = Math.min(os.totalmem(), process.constrainedMemory() || os.totalmem())
  const width = Math.min(os.availableParallelism(), Math.floor(memory / 2 / READER_BYTES))
  return (await pool(jobs, Math.max(1, width), read)).flat()
}

/**
 * The corners of what this file adds to ct-asm.js's model: a branch on a loop
 * counter passes, one on data does not, a value the back edge brings round to
 * the loop's head is seen there, and the flags follow the last instruction
 * that wrote them. `[target, secretArgs, kind, body]`, `kind` `null` for a
 * shape that must pass. Checked when this module loads.
 */
const CORNERS = [
  // A counted loop over public `length` (the sixth argument), XORing secrets.
  [
    "x86-64",
    [],
    null,
    [
      "movq 16(%rdi), %rax",
      "xorl %ecx, %ecx",
      ".LBB0_1:",
      "movdqu (%rax,%rcx), %xmm0",
      "pxor %xmm0, %xmm1",
      "addq $16, %rcx",
      "cmpq %r9, %rcx",
      "jb .LBB0_1",
      "retq",
    ],
  ],
  // The same with a byte of data as the bound.
  [
    "x86-64",
    [],
    "branch",
    [
      "movq 16(%rdi), %rax",
      "movzbl (%rax), %r9d",
      "xorl %ecx, %ecx",
      ".LBB0_1:",
      "incq %rcx",
      "cmpq %r9, %rcx",
      "jb .LBB0_1",
      "retq",
    ],
  ],
  // A secret the back edge carries into the register the loop then indexes by:
  // a single walk in order would read the index as the public zero it starts as.
  [
    "x86-64",
    [],
    "load",
    [
      "movq 16(%rdi), %rax",
      "xorl %ecx, %ecx",
      "xorl %edx, %edx",
      ".LBB0_1:",
      "movl (%rsi,%rdx,4), %r8d",
      "movzbl (%rax,%rcx), %edx",
      "incq %rcx",
      "cmpq %r9, %rcx",
      "jb .LBB0_1",
      "retq",
    ],
  ],
  // A forward jump past the code that would have cleared a secret.
  [
    "x86-64",
    [],
    "load",
    [
      "movq 16(%rdi), %rax",
      "movzbl (%rax), %edx",
      "testq %r9, %r9",
      "je .LBB0_2",
      "xorl %edx, %edx",
      ".LBB0_2:",
      "movl (%rsi,%rdx,4), %eax",
      "retq",
    ],
  ],
  // A vector instruction between the compare and the branch leaves the flags public.
  [
    "x86-64",
    [],
    null,
    [
      "movq 16(%rdi), %rax",
      "cmpq $16, %r9",
      "movdqu (%rax), %xmm0",
      "pxor %xmm0, %xmm1",
      "jb .LBB0_2",
      ".LBB0_2:",
      "retq",
    ],
  ],
  // A shift of a secret only adds to the flags, so a branch after it is refused.
  [
    "x86-64",
    [],
    "branch",
    [
      "movq 16(%rdi), %rax",
      "movq (%rax), %rdx",
      "cmpq $16, %r9",
      "shlq $3, %rdx",
      "jb .LBB0_2",
      ".LBB0_2:",
      "retq",
    ],
  ],
  // aarch64: a loop on public `length` (x5), and `cbz` on a secret.
  [
    "aarch64",
    [],
    null,
    [
      "ldr x8, [x0, #16]",
      "mov x9, xzr",
      ".LBB0_1:",
      "ldr q0, [x8, x9]",
      "eor v1.16b, v1.16b, v0.16b",
      "add x9, x9, #16",
      "cmp x9, x5",
      "b.lo .LBB0_1",
      "ret",
    ],
  ],
  [
    "aarch64",
    [],
    "branch",
    ["ldr x8, [x0, #16]", "ldrb w9, [x8]", "cbz w9, .LBB0_2", "nop", ".LBB0_2:", "ret"],
  ],
  // GHASH's H, a secret argument, as a bound.
  ["aarch64", [1], "branch", ["cmp x1, #4", "b.hi .LBB0_2", "nop", ".LBB0_2:", "ret"]],
]

const cornerMisses = () => {
  const missed = []
  for (const [name, secretArgs, kind, lines] of CORNERS) {
    const target = CT_TARGETS.find((t) => t.name === name)
    const { found } = runtimeViolations(lines, secretArgs, target)
    if (misread(kind, found)) {
      missed.push(
        `${name}, expected ${kind ?? "no violation"}: ${lines.join("; ")}\n  found: ${listed(found, "; ") || "nothing"}`
      )
    }
  }
  return missed
}

/**
 * A kernel with no loop of its own that calls a function with one, as `[target, lines]`:
 * what a kernel looks like once the reader has lost its loop.
 */
const LOOP_LOST = [
  [
    "x86-64",
    [
      "lost:",
      "callq\tloops",
      "retq",
      ".Lfunc_end0:",
      "loops:",
      ".LBB1_1:",
      "addq\t$16, %rcx",
      "cmpq\t%rdx, %rcx",
      "jb\t.LBB1_1",
      "retq",
      ".Lfunc_end1:",
    ],
  ],
  [
    "aarch64",
    [
      "lost:",
      "bl\tloops",
      "ret",
      ".Lfunc_end0:",
      "loops:",
      ".LBB1_1:",
      "add\tx9, x9, #16",
      "cmp\tx9, x2",
      "b.lo\t.LBB1_1",
      "ret",
      ".Lfunc_end1:",
    ],
  ],
]

/**
 * The loop count's corners: the callee's loop is none of the kernel's, so the check refuses the
 * kernel, and it counts for a kernel that opts in with `loopsInCallees`.
 */
const loopMisses = () => {
  const missed = []
  for (const [name, lines] of LOOP_LOST) {
    const target = CT_TARGETS.find((t) => t.name === name)
    const body = functionBody(lines, "lost", target, { labels: true })
    const own = body === null ? -1 : runtimeViolations(body, [], target, lines).backEdges
    const all = body === null ? -1 : runtimeViolations(body, [], target, lines, true).backEdges
    if (own !== 0 || all < 1) {
      missed.push(
        `${name}: a loop in a callee alone reads as ${own} of the kernel's own and ${all} with its callees'`
      )
    }
  }
  return missed
}

/**
 * The exports comparison's own corners, for each unit: its exports, which pass;
 * one more global, which must be named as unread; and its first kernel gone,
 * which must be named as missing.
 */
const exportMisses = () => {
  const missed = []
  for (const unit of RUNTIME_UNITS) {
    const all = unitExports(unit).map((name) => `\t.globl\t${name}`)
    const clean = exportGap(all, unit)
    if (clean.unread.length > 0 || clean.missing.length > 0) {
      missed.push(`${unit.file}: its exports read as differing from themselves`)
    }
    if (exportGap([...all, "\t.globl\tnish_extra"], unit).unread.join() !== "nish_extra") {
      missed.push(`${unit.file}: one more exported function, nish_extra, is not named as unread`)
    }
    if (exportGap(all.slice(1), unit).missing.join() !== unit.kernels[0].name) {
      missed.push(`${unit.file}: ${unit.kernels[0].name} left out of the listing is not named as missing`)
    }
  }
  return missed
}

const missedCorners = [...cornerMisses(), ...loopMisses(), ...exportMisses()]
if (missedCorners.length > 0) {
  throw new Error(`tests/ct-asm-runtime.js misreads the corners of its model:\n${missedCorners.join("\n")}`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.join(import.meta.dirname, "..")
  /** Prints each check and leaves: 1 when any failed. */
  const report = (results, label) => {
    for (const r of results) {
      console.log(`${r.ok ? "PASS" : "FAIL"}  ${label(r)}`)
      if (!r.ok) {
        console.log(r.detail)
      }
    }
    process.exit(results.some((r) => !r.ok) ? 1 : 0)
  }
  if (process.argv[2] === "--fixtures") {
    report(
      process.argv.slice(3).flatMap((march) => fixtureChecks(root, march).map((r) => ({ ...r, march }))),
      (r) => `${r.fixture} ${r.fn} at ${r.march}`
    )
  }
  const nish = [process.env.NISH, "build/nish", "build/seed/bin/nish"].find((p) => p && fs.existsSync(p))
  // One child of `moduleReadings`: its checks as JSON.
  if (process.argv[2] === "--module") {
    const [file, name, level] = process.argv.slice(3)
    const work = fs.mkdtempSync(path.join(os.tmpdir(), "ct-modules-"))
    const compile = (source, out) =>
      spawnSync(nish, [source, "-o", out], { cwd: root, encoding: "utf8", timeout: 300000 })
    const targets = level ? [ctAtLevel(level)] : CT_TARGETS.filter((target) => target.name === name)
    const checks = [...moduleChecks(root, work, compile, [file], targets)]
    fs.rmSync(work, { recursive: true, force: true })
    if (checks.length === 0) {
      throw new Error(`tests/ct-asm-runtime.js reads no module ${file} for ${name}`)
    }
    await new Promise((resolve) => process.stdout.write(JSON.stringify(checks), resolve))
    process.exit(0)
  }
  if (process.argv[2] === "--modules" || process.argv[2] === "--modules-at") {
    const named = process.argv.slice(3)
    const readings =
      process.argv[2] === "--modules"
        ? moduleReadings(root, nish, named.length === 0 ? MODULE_FILES : named)
        : moduleReadings(root, nish, MODULE_FILES, named.map(ctAtLevel))
    report(await readings, (r) => `${r.file} ${r.fn} on ${r.target}: ${r.what ?? r.kind}`)
  }
  report(
    [...runtimeChecks(root), ...runtimeChecks(root, "x86-64-v3")],
    (r) => `${r.file} ${r.fn} on ${r.target}: ${r.expect ?? r.kind}`
  )
}
