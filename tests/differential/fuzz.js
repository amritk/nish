#!/usr/bin/env node
/**
 * Random-program fuzzer for the differential harness (WP13).
 *
 * Generates straight-line Nish programs over 32-bit integers and
 * booleans: locals, `+ - * / %` (divisors go through `nz(x)`, which maps any
 * value into [2, 1001], so no division by zero and no INT_MIN / -1), unary
 * minus, `Math.abs/min/max`, comparisons, `&&`/`||`/`!`, ternaries, `++`/`--`
 * (prefix and postfix, also inside expressions for their side effects),
 * compound assignment, `if`/`else`, a few `for`/`while` loops with fixed trip
 * counts, helper functions, and `console.log` of numbers, booleans, and
 * template literals. Every program is deterministic and prints its locals at
 * the end.
 *
 * Most programs also declare generics (WP18): a generic function `pick<T>`, a
 * generic class `Cell<T>`, sometimes a generic function over it, `trade<T>`,
 * and a plain class `Pt` to instantiate them at. Each is instantiated at two
 * or three of `i32`, `boolean`, `string` and `Pt`, and the calls are
 * interleaved with the rest of `main`. They are drawn from a second random
 * stream of their own, so the straight-line program a seed printed before the
 * generics existed is still there, statement for statement, with the generic
 * lines woven into it.
 *
 * Each program is compiled with two compilers and the emitted IR compared
 * byte for byte, module set included (WP14, repointed by WP19 G2.2), reusing
 * the comparison of `tests/nish-cmp.js` so that the generated corpus is held
 * to exactly what the checked-in one is. The pair is the seed release
 * (`NISH_BOOTSTRAP`, or `--reference`) against HEAD, linked once per run.
 *
 * **An intended change is declared, not waved through.** HEAD is meant to
 * differ from the seed when a release changes what the emitter writes, and
 * such a change shows up in random programs exactly as it does in the
 * corpus. `DECLARED` below is this mode's counterpart of `tests/nish-cmp.js`'s
 * list, narrowed to what a generated program can reach: one function's
 * attribute group, keyed by the group's text on each side rather than by its
 * `#N`, because the numbers are assigned in order of first use and say nothing
 * about what changed. A difference an entry covers is reported and passes;
 * anything else still fails; and an entry that covers nothing in a run fails
 * as stale, so that the reseed after the release that ships the change is
 * what retires it. With `--base <tree>`, `--reference` is the compiler of the
 * commit a pull request starts from and `<tree>` is that commit's checkout:
 * the entries its copy of this file has moved nothing here, so only the ones
 * the pull request adds are in force. An added entry no program differs at is
 * looked for in the last release's output (`NISH_BOOTSTRAP`) before it is
 * stale, because it may declare what an earlier pull request moved.
 * `explainDifference` decides, and `selfCheckDeclarations`
 * drives it over fabricated modules on every `npm test`. A change that
 * removes instructions rather than attributes, such as a check a new proof
 * leaves out, is a `DECLARED_CHECKS` entry instead, which states its
 * direction as a predicate over the two modules.
 *
 * There used to be a second, default mode that ran each program natively and
 * under Node through the live rewrite. The rewriter was stage0's checker and
 * went with it (R6), and a generated program has nothing a frozen store could
 * hold, so that comparison is gone rather than frozen; `--stage1` is kept as a
 * spelling of the one mode left, because `tests/run.js` passes it.
 *
 * **`--emit-ts`** holds the same programs to the other round trip (WP33 R4):
 * each is built natively and written out with `--emit-ts` by one compiler,
 * `--candidate` or `build/nish`, and both run, through `compare` of
 * `tests/differential/emit-ts.js`, so a program is held to exactly what the
 * corpus is there. A generated program reaches no host API, no ranged integer
 * and no libm call, so nothing it does is a row the corpus may list: every
 * verdict but an agreement fails, and the saved program is
 * build/test/differential/fuzz-emit-ts-fail-<S + i>.ts.
 *
 * Usage: node tests/differential/fuzz.js [--stage1] [--count N] [--seed S] [--depth D]
 *                                        [--reference <compiler>] [--candidate <compiler>]
 *                                        [--base <tree>]
 *        node tests/differential/fuzz.js --emit-ts [--count N] [--seed S] [--depth D]
 *                                        [--candidate <compiler>] [--jobs N]
 *        node tests/differential/fuzz.js --print --seed S
 *
 * Program i of a run uses seed S + i; a disagreeing program is saved as
 * build/test/differential/fuzz-stage1-fail-<S + i>.ts and reproduces with
 * `node tests/differential/fuzz.js --seed <S + i> --count 1`.
 */
import crypto from "node:crypto"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import * as lib from "./lib.js"
import * as cmp from "../nish-cmp.js"
import { compare as emitTsCompare } from "./emit-ts.js"
import { jobsFrom, pool } from "../pool.js"
import ts from "typescript"
import { fileURLToPath } from "node:url"
import { root } from "../self/corpus.js"

/** mulberry32: small, seedable, good enough for program shapes. */
const rng = (seed) => {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (xs) => xs[Math.floor(next() * xs.length)],
    chance: (p) => next() < p,
  }
}

/** The type arguments a generic is instantiated at: a scalar, a flag, a string and a class. */
const GENERIC_TYPES = ["i32", "boolean", "string", "Pt"]
const STRINGS = ["", "a", "xy", "hello", "Z9"]

const LITERALS = [
  0, 1, -1, 2, 3, 7, 10, 100, 1000, 65536, 46341, 1000000000, 2147483647, -2147483647, 2147483646,
]

/** Build one program from a seed; returns its source text. */
const buildProgram = (seed, label, opts = {}) => {
  const base = rng(seed)
  // The generic lines draw from their own stream: `r` is `base` except while
  // `withStream` has swapped it, so every draw the plain program makes is the
  // one it made before generics existed.
  const gen = rng((seed ^ 0x2545f491) >>> 0)
  let r = base
  const withStream = (stream, build) => {
    const saved = r
    r = stream
    const out = build()
    r = saved
    return out
  }
  const maxDepth = opts.depth ?? 3
  const nLocals = r.int(3, 6)
  const nBools = r.int(1, 3)
  const helpers = r.int(1, 3)
  const locals = Array.from({ length: nLocals }, (_, i) => `v${i}`)
  const bools = Array.from({ length: nBools }, (_, i) => `b${i}`)

  const literal = () => {
    const v = r.chance(0.6) ? r.pick(LITERALS) : r.int(-2147483647, 2147483647)
    return v < 0 ? `(${v})` : String(v)
  }

  /**
   * A second operand for `left` that is not the same expression, so the
   * program never holds `a - a`, `b && b` or `v = v`, which the checker
   * refuses (NL2714, NL2715) and a fuzzed program has no reason to write.
   * Parentheses and spaces are ignored, which refuses a little more than the
   * checker does; after eight draws `fallback`, which reads no variable, is
   * taken.
   */
  const bare = (text) => text.replace(/[()\s]/g, "")
  const distinct = (left, draw, fallback) => {
    for (let tries = 0; tries < 8; tries++) {
      const right = draw()
      if (bare(right) !== bare(left)) {
        return right
      }
    }
    return fallback()
  }

  /**
   * Integer expression. `env` lists readable int names, `boolEnv` the boolean
   * locals already declared, `callable` how many helpers
   * (`h0..h<callable-1>`) may be called.
   */
  let boolEnv = []
  let callable = 0
  const intExpr = (d, env) => {
    if (d <= 0 || r.chance(0.2)) {
      return env.length > 0 && r.chance(0.6) ? r.pick(env) : literal()
    }
    const sub = () => intExpr(d - 1, env)
    switch (r.int(0, 11)) {
      case 0:
        return `(${sub()} + ${sub()})`
      case 1: {
        const left = sub()
        return `(${left} - ${distinct(left, sub, literal)})`
      }
      case 2:
        return `(${sub()} * ${sub()})`
      case 3:
        return `(${sub()} / nz(${sub()}))`
      case 4:
        return `(${sub()} % nz(${sub()}))`
      case 5:
        return `(-(${sub()}))` // the inner parens keep `-` and a negative literal from fusing into `--1`
      case 6:
        return `Math.abs(${sub()})`
      case 7:
        return `Math.min(${sub()}, ${sub()})`
      case 8:
        return `Math.max(${sub()}, ${sub()})`
      case 9: {
        // Two different arms: `c ? a : a` is NL2869.
        const cond = boolExpr(d - 1, env)
        const yes = sub()
        return `(${cond} ? ${yes} : ${distinct(yes, sub, literal)})`
      }
      case 10:
        // Helpers may only call lower-numbered helpers, so there is no recursion.
        if (callable > 0) {
          return `h${r.int(0, callable - 1)}(${sub()}, ${sub()})`
        }
        return sub()
      default:
        return `(${sub()} - ${literal()})`
    }
  }

  const boolExpr = (d, env) => {
    const sub = () => intExpr(d, env)
    const compare = (op) => {
      const left = sub()
      return `(${left} ${op} ${distinct(left, sub, literal)})`
    }
    const logical = (op) => {
      const left = boolExpr(d - 1, env)
      const right = distinct(
        left,
        () => boolExpr(d - 1, env),
        () => r.pick(["true", "false"])
      )
      return `(${left} ${op} ${right})`
    }
    if (d <= 0 || r.chance(0.15)) {
      if (boolEnv.length > 0 && r.chance(0.5)) {
        return r.pick(boolEnv)
      }
      return r.pick(["true", "false"])
    }
    switch (r.int(0, 8)) {
      case 0:
        return compare("<")
      case 1:
        return compare("<=")
      case 2:
        return compare(">")
      case 3:
        return compare(">=")
      case 4:
        return compare("===")
      case 5:
        return compare("!==")
      case 6:
        return logical("&&")
      case 7:
        return logical("||")
      default:
        return `!${boolExpr(d - 1, env)}`
    }
  }

  const lines = []
  lines.push("// Generated by tests/differential/fuzz.js; seed " + label)
  lines.push("const nz = (x: number): number => {")
  lines.push("  let r = x % 1000;")
  lines.push("  if (r < 0) {")
  lines.push("    r = -r;")
  lines.push("  }")
  lines.push("  return r + 2;")
  lines.push("};")
  for (let h = 0; h < helpers; h++) {
    callable = h
    lines.push("")
    lines.push(`const h${h} = (a: number, b: number): number => {`)
    if (r.chance(0.5)) {
      lines.push(`  if (${boolExpr(2, ["a", "b"])}) {`)
      lines.push(`    return ${intExpr(maxDepth - 1, ["a", "b"])};`)
      lines.push("  }")
    }
    lines.push(`  return ${intExpr(maxDepth - 1, ["a", "b"])};`)
    lines.push("};")
  }

  // Which generics this program has, and the types each is instantiated at.
  const generics = withStream(gen, () => {
    if (!r.chance(0.75)) {
      return null
    }
    const typesOf = () => {
      const shuffled = [...GENERIC_TYPES]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = r.int(0, i)
        ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      return shuffled.slice(0, r.int(2, 3))
    }
    return { pick: typesOf(), cell: typesOf(), trade: r.chance(0.6) }
  })
  if (generics !== null) {
    lines.push("")
    lines.push("class Pt {")
    lines.push("  n: number;")
    lines.push("  constructor(n: number) {")
    lines.push("    this.n = n;")
    lines.push("  }")
    lines.push("}")
    lines.push("")
    lines.push("class Cell<T> {")
    lines.push("  v: T;")
    lines.push("  constructor(v: T) {")
    lines.push("    this.v = v;")
    lines.push("  }")
    lines.push("  get(): T {")
    lines.push("    return this.v;")
    lines.push("  }")
    lines.push("  set(w: T): void {")
    lines.push("    this.v = w;")
    lines.push("  }")
    lines.push("  swap(w: T): T {")
    lines.push("    const old = this.v;")
    lines.push("    this.v = w;")
    lines.push("    return old;")
    lines.push("  }")
    lines.push("}")
    lines.push("")
    lines.push("const pick = <T>(c: boolean, a: T, b: T): T => (c ? a : b);")
    if (generics.trade) {
      lines.push("const trade = <T>(cell: Cell<T>, w: T): T => cell.swap(w);")
    }
  }
  lines.push("")
  lines.push("export const main = (): number => {")
  callable = helpers
  for (const v of locals) {
    lines.push(`  let ${v} = ${literal()};`)
  }
  for (const b of bools) {
    lines.push(`  let ${b} = ${boolExpr(2, locals)};`)
    boolEnv = [...boolEnv, b]
  }

  /** A value of generic argument type `t`, reading `env`. */
  const valueAt = (t, env) => {
    switch (t) {
      case "i32":
        return intExpr(maxDepth - 1, env)
      case "boolean":
        return boolExpr(maxDepth - 1, env)
      case "string":
        if (r.chance(0.4)) {
          return "s0"
        }
        if (r.chance(0.5)) {
          return JSON.stringify(r.pick(STRINGS))
        }
        return `\`${r.pick(STRINGS)}\${${intExpr(1, env)}}\``
      default:
        return r.chance(0.4) ? "p0" : `new Pt(${intExpr(maxDepth - 1, env)})`
    }
  }
  /** A local of type `t` that a generic result may be stored in. */
  const targetOf = (t) => {
    switch (t) {
      case "i32":
        return r.pick(locals)
      case "boolean":
        return r.pick(bools)
      case "string":
        return "s0"
      default:
        return "p0"
    }
  }
  /** `expr` of type `t` as something `console.log` prints. */
  const shown = (t, expr) => (t === "Pt" ? `${expr}.n` : expr)
  const cellTypes = generics === null ? [] : generics.cell
  const cellOf = (t) => `g${cellTypes.indexOf(t)}`

  if (generics !== null) {
    withStream(gen, () => {
      const used = [...generics.pick, ...generics.cell]
      if (used.includes("string")) {
        lines.push(`  let s0 = ${JSON.stringify(r.pick(STRINGS))};`)
      }
      if (used.includes("Pt")) {
        lines.push(`  let p0 = new Pt(${literal()});`)
      }
      for (const t of cellTypes) {
        lines.push(`  const ${cellOf(t)} = new Cell<${t}>(${valueAt(t, locals)});`)
      }
    })
  }

  /** One statement that calls a generic, at the top level of `main`. */
  const genericStatement = (env) => {
    if (r.chance(0.4)) {
      const t = r.pick(generics.pick)
      const call = `pick(${boolExpr(maxDepth - 1, env)}, ${valueAt(t, env)}, ${valueAt(t, env)})`
      if (r.chance(0.5)) {
        lines.push(`  ${targetOf(t)} = ${call};`)
      } else {
        lines.push(`  console.log(${shown(t, call)});`)
      }
      return
    }
    const t = r.pick(cellTypes)
    const cell = cellOf(t)
    switch (r.int(0, 3)) {
      case 0:
        lines.push(`  ${cell}.set(${valueAt(t, env)});`)
        break
      case 1:
        lines.push(`  ${targetOf(t)} = ${cell}.get();`)
        break
      case 2:
        lines.push(`  console.log(${shown(t, `${cell}.swap(${valueAt(t, env)})`)});`)
        break
      default:
        if (generics.trade) {
          lines.push(`  ${targetOf(t)} = trade(${cell}, ${valueAt(t, env)});`)
        } else {
          lines.push(`  console.log(${shown(t, `${cell}.get()`)});`)
        }
        break
    }
  }

  let loopId = 0
  const statement = (indent, env, depth) => {
    const pad = " ".repeat(indent)
    const target = r.pick(locals)
    /** `target = <an int expression of depth d that is not target itself>`. */
    const store = (d) => `${pad}${target} = ${distinct(target, () => intExpr(d, env), literal)};`
    switch (r.int(0, 11)) {
      case 0:
      case 1:
        lines.push(store(maxDepth))
        break
      case 2:
        lines.push(`${pad}${target} ${r.pick(["+=", "-=", "*="])} ${intExpr(maxDepth - 1, env)};`)
        break
      case 3:
        lines.push(`${pad}${target} ${r.pick(["/=", "%="])} nz(${intExpr(maxDepth - 1, env)});`)
        break
      case 4: {
        const b = r.pick(bools)
        const value = distinct(
          b,
          () => boolExpr(maxDepth - 1, env),
          () => r.pick(["true", "false"])
        )
        lines.push(`${pad}${b} = ${value};`)
        break
      }
      case 5:
        lines.push(
          r.chance(0.5)
            ? `${pad}${target}${r.pick(["++", "--"])};`
            : `${pad}${r.pick(["++", "--"])}${target};`
        )
        break
      case 6:
        lines.push(`${pad}console.log(${intExpr(maxDepth, env)});`)
        break
      case 7:
        lines.push(`${pad}console.log(${boolExpr(maxDepth - 1, env)});`)
        break
      case 8:
        lines.push(
          `${pad}console.log(\`${target}=\${${target}} ${r.pick(bools)}=\${${r.pick(bools)}} e=\${${intExpr(1, env)}}\`);`
        )
        break
      case 9:
        if (depth > 0) {
          lines.push(`${pad}if (${boolExpr(maxDepth - 1, env)}) {`)
          const thenAt = lines.length
          statement(indent + 2, env, depth - 1)
          const then = lines.slice(thenAt).join("\n")
          lines.push(`${pad}} else {`)
          // Two different branches: identical ones are NL2868. After eight
          // redraws the else branch logs a constant the then branch cannot.
          const elseAt = lines.length
          for (let tries = 0; ; tries++) {
            statement(indent + 2, env, depth - 1)
            if (lines.slice(elseAt).join("\n") !== then) {
              break
            }
            lines.length = elseAt
            if (tries === 7) {
              lines.push(`${pad}  console.log(${loopId++ + 1000000});`)
              break
            }
          }
          lines.push(`${pad}}`)
        } else {
          lines.push(store(2))
        }
        break
      case 10:
        if (depth > 0) {
          const i = `i${loopId++}`
          lines.push(`${pad}for (let ${i} = 0; ${i} < ${r.int(1, 8)}; ${i}++) {`)
          statement(indent + 2, [...env, i], depth - 1)
          if (r.chance(0.5)) {
            statement(indent + 2, [...env, i], depth - 1)
          }
          lines.push(`${pad}}`)
        } else {
          lines.push(store(2))
        }
        break
      default:
        if (depth > 0) {
          const c = `c${loopId++}`
          lines.push(`${pad}let ${c} = ${r.int(1, 6)};`)
          lines.push(`${pad}while (${c} > 0) {`)
          statement(indent + 2, [...env, c], depth - 1)
          if (r.chance(0.3)) {
            lines.push(`${pad}  if (${boolExpr(1, env)}) {`)
            lines.push(`${pad}    ${c}--;`)
            lines.push(`${pad}    continue;`)
            lines.push(`${pad}  }`)
          }
          lines.push(`${pad}  ${c}--;`)
          lines.push(`${pad}}`)
        } else {
          lines.push(store(2))
        }
        break
    }
  }
  const nStatements = r.int(8, 16)
  for (let s = 0; s < nStatements; s++) {
    if (generics !== null && gen.chance(0.35)) {
      withStream(gen, () => genericStatement(locals))
    }
    statement(2, locals, 2)
  }
  if (generics !== null) {
    // Every instantiation is used at least once, whatever the draws above did.
    withStream(gen, () => {
      for (const t of generics.pick) {
        const call = `pick(${boolExpr(1, locals)}, ${valueAt(t, locals)}, ${valueAt(t, locals)})`
        lines.push(`  console.log(${shown(t, call)});`)
      }
      for (const t of cellTypes) {
        if (generics.trade) {
          lines.push(`  console.log(${shown(t, `trade(${cellOf(t)}, ${valueAt(t, locals)})`)});`)
        }
        lines.push(`  console.log(${shown(t, `${cellOf(t)}.get()`)});`)
      }
    })
  }
  for (const v of locals) {
    lines.push(`  console.log(${v});`)
  }
  for (const b of bools) {
    lines.push(`  console.log(${b});`)
  }
  if (generics !== null) {
    // s0 and p0 may only ever be stored into above; reading them here keeps
    // either from being a local nothing reads (NL2712).
    const used = [...generics.pick, ...generics.cell]
    if (used.includes("string")) {
      lines.push("  console.log(s0);")
    }
    if (used.includes("Pt")) {
      lines.push("  console.log(p0.n);")
    }
  }
  lines.push("  return 0;")
  lines.push("};")
  return `${lines.join("\n")}\n`
}

/**
 * A generated comparison can hit TypeScript's `a < b > (c)` ambiguity, where
 * the parser reads `<` as the start of a type-argument list: `tsc` rejects
 * such a program exactly as `nish` does, so it tests nothing. Rather
 * than teach every expression rule about it, re-roll the seed until the text
 * parses. Deterministic per seed, so a saved failure still reproduces with
 * `--seed <S> --count 1`.
 */
const generateProgram = (seed, opts = {}) => {
  let text = ""
  for (let salt = 0; salt < 32; salt++) {
    text = buildProgram((seed + salt * 0x9e3779b1) >>> 0, seed, opts)
    const sourceFile = ts.createSourceFile("fuzz.ts", text, ts.ScriptTarget.ES2020, true)
    const diagnostics = sourceFile.parseDiagnostics
    if (!diagnostics || diagnostics.length === 0) {
      return text
    }
  }
  return text // give up after 32 re-rolls and let the harness report it
}

/**
 * The seed-against-HEAD differences this mode accepts, one per function and
 * attribute group. An entry reads:
 *
 *   {
 *     function: "nish_str_concat",       // the `@name` on a `declare` or `define` line
 *     seed: "{ nounwind willreturn }",   // its attribute group's text in the seed's IR
 *     head: "{ nounwind }",              // and in HEAD's
 *     changelog: "the words the release notes carry for it",
 *     why: "one sentence somebody is willing to sign",
 *   }
 *
 * `changelog` is held to the release notes exactly as `tests/nish-cmp.js`
 * holds its own: `CHANGELOG.md`, or the section `scripts/changelog-gen.mjs`
 * would render for the commits not yet released, where a subject appears with
 * its scope dropped and its first letter raised. An entry whose words are in
 * neither fails the run.
 *
 * An entry names no architecture, as one in `tests/nish-cmp/` may: what a
 * generated program compiles to differs between the two rows of CI's job in its
 * `target` lines alone.
 *
 * The list is for one release: once the seed is a release that carries the
 * change, the entry covers nothing and the run fails until it is deleted.
 * Only reachable functions belong here. It is empty while the seed carries
 * every change HEAD makes to a generated program: 0.17.0 shipped CG-8's
 * `nish_str_concat` entry, the one the example above shows, and retired it.
 */
const DECLARED = []

/**
 * The changes a group comparison cannot state: a program whose IR loses
 * instructions, not only attributes. An entry carries the same `changelog`
 * and `why`, and `explains(reference, candidate)` decides one module from the
 * two texts. A module only an entry here explains still has to show every
 * group change it makes under a function `DECLARED` names, or it counts
 * toward none of them (`groupTransitions`).
 *
 * 0.17.0 shipped the dropped division and `pop` checks an earlier entry
 * declared, with
 * `explains: (reference, candidate) => onlyDropsChecks(reference, candidate)`.
 * `onlyDropsChecks` stays, held to fabricated pairs on every `npm test`, for
 * the next release that drops a check.
 *
 * 0.22.1 shipped the binary hardening, which an entry here stated the way
 * `tests/nish-cmp.js` states it: `explains: (reference, candidate) =>
 * cmp.withoutHardening(candidate) === reference`.
 *
 * 0.44.0 shipped the last of the loop-guarded additions (`emitAddGuards`,
 * src/codegen/arrays.ts), which an entry here stated with
 * `explains: (reference, candidate) => onlyAddsLoopGuards(reference, candidate)`:
 * a counted loop gains a pre-loop overflow flag and an unchecked add beside
 * each checked one. `onlyAddsLoopGuards` stays, held to fabricated pairs, for
 * the next release that adds guards the same way.
 *
 * 0.52.0 shipped the loop-carried bounds (#2542), which an entry here stated
 * with `explains: (reference, candidate) => onlyDropsStepChecks(reference, candidate)`:
 * a counter stepped at most once a pass of a bounded loop loses its step's
 * overflow check. `onlyDropsStepChecks` stays, held to fabricated pairs, for
 * the next release that proves a step the same way.
 *
 * 0.67.0 shipped the hull of a conditional's arms (WP87 S5, "prove temporal's
 * last 18 sites"), which an entry here stated with
 * `explains: (reference, candidate) => onlyDropsHullChecks(reference, candidate)
 * || onlyDropsArgumentHullChecks(reference, candidate)`: an add, sub or mul
 * reading `c ? x : y` loses its overflow check where both arms keep it in
 * range. `onlyDropsHullChecks` and `onlyDropsArgumentHullChecks` stay, held to
 * fabricated pairs, for the next release that proves a join the same way.
 *
 * 0.76.0 shipped the arena scopes of a helper that only hands its argument back
 * (#3876), which an entry here stated with
 * `explains: (reference, candidate) => onlyAddsArenaScopes(reference, candidate)`:
 * the caller marks the arena and gives its memory back. `onlyAddsArenaScopes`
 * stays, held to fabricated pairs, for the next release that adds a scope the
 * same way.
 */
const DECLARED_CHECKS = [
  {
    changelog: "Keep a payload read out of a Result as long as the value that holds it",
    why: "a function that no pointer parameter reaches and that answers a scalar keeps nothing it allocated, whatever it stored it in, so it marks the arena and gives its memory back",
    explains: (reference, candidate) => onlyAddsArenaScopes(reference, candidate),
  },
]

/** How many times each runtime panic is called, and each check block opened, in an IR text. */
const panicCounts = (ir) => {
  const counts = new Map()
  const bump = (key) => counts.set(key, (counts.get(key) ?? 0) + 1)
  for (const m of ir.matchAll(/call void @(nish_panic_\w+|nish_exit)\(/g)) {
    bump(m[1])
  }
  for (const m of ir.matchAll(/^(div\.fail|pop\.empty)\d*:/gm)) {
    bump(m[1])
  }
  return counts
}

/** The functions an IR text defines, in order. */
const definedNames = (ir) => [...ir.matchAll(/^define [^@]*@([\w.$]+)\(/gm)].map((m) => m[1]).join(" ")

/**
 * The candidate defines the same functions, and differs from the reference
 * only by division and `pop` checks it no longer writes: every removed
 * `div.fail` block takes its `nish_panic_div` call with it, every removed
 * `pop.empty` block its `nish_panic_index` call, at least one is removed, and
 * every other panic is called exactly as often. A dropped bounds check
 * anywhere else is not explained by this, and stays a disagreement.
 */
const onlyDropsChecks = (reference, candidate) => {
  if (definedNames(reference) !== definedNames(candidate)) {
    return false
  }
  const ref = panicCounts(reference)
  const cand = panicCounts(candidate)
  const n = (map, key) => map.get(key) ?? 0
  const divs = n(ref, "div.fail") - n(cand, "div.fail")
  const pops = n(ref, "pop.empty") - n(cand, "pop.empty")
  if (divs < 0 || pops < 0 || divs + pops === 0) {
    return false
  }
  if (n(ref, "nish_panic_div") - n(cand, "nish_panic_div") !== divs) {
    return false
  }
  if (n(ref, "nish_panic_index") - n(cand, "nish_panic_index") !== pops) {
    return false
  }
  for (const key of new Set([...ref.keys(), ...cand.keys()])) {
    if (key !== "div.fail" && key !== "pop.empty" && key !== "nish_panic_div" && key !== "nish_panic_index") {
      if (n(ref, key) !== n(cand, key)) {
        return false
      }
    }
  }
  return true
}

const CHECKED_OP =
  /^ {2}(%\d+) = call \{ (i\d+), i1 \} @llvm\.s(add|sub|mul)\.with\.overflow\.i\d+\(i\d+ (\S+), i\d+ (\S+)\)$/

/** The operation number an `ovf.fail` block's `phi` records for each kind of check. */
const OVERFLOW_OP = { add: "0", sub: "1", mul: "2" }

/**
 * `text` as lines with each checked `add`, `sub` or `mul` (the overflow call,
 * its two `extractvalue`s, the branch to its `ovf.fail` block and the `ovf.ok`
 * label) written as its `nsw` form, the value and the label renamed to what
 * stands in for them, and each such line carrying the block it branched to as
 * `fail`, its kind and the block it sits in as `from`. The `ovf.fail` blocks
 * are left out of `lines` and listed in `fails`, each as its label, the
 * `op@block` edges that reach it (its `phi`'s, or for a block that calls with
 * a constant, one per check branching to it) and the rest of its body with
 * the operand written `%op`.
 */
const collapsedChecks = (text) => {
  const lines = text.split("\n")
  const out = []
  const fails = []
  let renames = new Map()
  let start = 0
  let failStart = 0
  const renamed = (line) => line.replace(/%[\w.]+\b/g, (name) => renames.get(name) ?? name)
  // Values and labels are numbered per function, so each function's renames stay in it.
  const rename = () => {
    // A check ends the block it sits in, so that block, named before the collapse, is the check's own:
    // each edge is keyed by its check's index in `out`, which two texts equal up to the collapse share.
    const checks = new Map()
    for (const [k, entry] of out.slice(start).entries()) {
      if (entry.fail !== null) {
        checks.set(entry.own, `#${start + k}`)
      }
    }
    for (const fail of fails.slice(failStart)) {
      if (fail.edges === null) {
        fail.edges = out
          .slice(start)
          .filter((e) => e.fail === fail.label)
          .map((e) => `${fail.constant}@${e.own}`)
      }
      fail.edges = fail.edges
        .map((edge) => {
          const at = edge.indexOf("@")
          const from = edge.slice(at + 1)
          return `${edge.slice(0, at)}@${checks.get(from) ?? renamed(from)}`
        })
        .sort()
      fail.body = fail.body.map(renamed)
    }
    for (const entry of out.slice(start)) {
      entry.line = renamed(entry.line)
    }
    renames = new Map()
    start = out.length
    failStart = fails.length
  }
  let block = "entry"
  // The block a check really sits in, an `ovf.ok` label after the first check of a source block.
  let own = "entry"
  let fn = 0
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("define ")) {
      rename()
      block = "entry"
      own = "entry"
      fn++
    }
    const failLabel = /^(ovf\.fail(?:\.\d+)?):$/.exec(lines[i])
    if (failLabel) {
      const fail = { fn, label: failLabel[1], edges: null, constant: null, body: [] }
      for (i++; i < lines.length && lines[i] !== "  unreachable"; i++) {
        const phi = /^ {2}%ovf\.op(?:\.\d+)? = phi i32 (.*)$/.exec(lines[i])
        const call = /^( {2}call void @\w+\(i32 )(-?\d+)\)$/.exec(lines[i])
        if (phi) {
          fail.edges = [...phi[1].matchAll(/\[ (-?\d+), (%[\w.]+) \]/g)].map((m) => `${m[1]}@${m[2]}`)
        } else if (call && fail.edges === null) {
          fail.constant = call[2]
          fail.body.push(`${call[1]}%op)`)
        } else {
          fail.body.push(lines[i].replace(/%ovf\.op(?:\.\d+)?(?![\w.])/, "%op"))
        }
      }
      fails.push(fail)
      continue
    }
    const label = /^([\w.]+):$/.exec(lines[i])?.[1]
    block = label ?? block
    own = label ?? own
    const op = CHECKED_OP.exec(lines[i])
    const [, value, ty, kind, lhs, rhs] = op ?? []
    const sum =
      op && new RegExp(`^ {2}(%\\d+) = extractvalue \\{ ${ty}, i1 \\} \\${value}, 0$`).exec(lines[i + 1])
    const flag =
      op && new RegExp(`^ {2}(%\\d+) = extractvalue \\{ ${ty}, i1 \\} \\${value}, 1$`).exec(lines[i + 2])
    const branch =
      flag &&
      new RegExp(
        `^ {2}br i1 \\${flag[1]}, label %(ovf\\.fail(?:\\.\\d+)?), label %(ovf\\.ok(?:\\.\\d+)?)$`
      ).exec(lines[i + 3])
    if (sum && branch && lines[i + 4] === "" && lines[i + 5] === `${branch[2]}:`) {
      renames.set(sum[1], value)
      renames.set(`%${branch[2]}`, `%${block}`)
      out.push({
        line: `  ${value} = ${kind} nsw ${ty} ${lhs}, ${rhs}`,
        fail: branch[1],
        kind,
        from: `%${block}`,
        own: `%${own}`,
        fn,
      })
      own = branch[2]
      i += 5
      continue
    }
    out.push({ line: lines[i], fail: null, kind: null, from: `%${block}`, fn })
  }
  rename()
  return { lines: out, fails }
}

/**
 * The blocks of one function's lines (`lines[from..to)`) in text order, and
 * each block's successors and predecessors. Branches to `ovf.fail` blocks,
 * which `collapsedChecks` lifted out, are exits.
 */
const blockGraph = (lines, from, to) => {
  const order = ["entry"]
  const succs = new Map([["entry", []]])
  let block = "entry"
  for (let i = from; i < to; i++) {
    const label = /^([\w.]+):$/.exec(lines[i])
    if (label) {
      block = label[1]
      order.push(block)
      succs.set(block, [])
      continue
    }
    if (/^ {2}(br|switch) /.test(lines[i]) || /^ {4}i\d+ -?\d+, label /.test(lines[i])) {
      for (const m of lines[i].matchAll(/label %([\w.]+)/g)) {
        if (!/^ovf\.fail(\.\d+)?$/.test(m[1])) {
          succs.get(block).push(m[1])
        }
      }
    }
  }
  const preds = new Map(order.map((b) => [b, []]))
  for (const [b, ss] of succs) {
    for (const s of ss) {
      preds.get(s)?.push(b)
    }
  }
  return { order, succs, preds }
}

/**
 * The natural loops of one function's lines (`lines[from..to)`), each as its
 * blocks: a back edge's target that dominates its source, reached from the
 * entry, and every block reaching that source without passing the target.
 */
const loopBlocks = (lines, from, to) => {
  const { order, succs, preds } = blockGraph(lines, from, to)
  // Dominators by the iterative data-flow, each block's set of dominators.
  const all = new Set(order)
  const dom = new Map(order.map((b) => [b, b === "entry" ? new Set(["entry"]) : new Set(all)]))
  for (let changed = true; changed; ) {
    changed = false
    for (const b of order.slice(1)) {
      const ps = preds.get(b)
      const next = new Set(
        ps.length === 0 ? [] : [...dom.get(ps[0])].filter((d) => ps.every((p) => dom.get(p).has(d)))
      )
      next.add(b)
      if (next.size !== dom.get(b).size) {
        dom.set(b, next)
        changed = true
      }
    }
  }
  // A block the entry never reaches keeps every block as a dominator, so its cycles are left out.
  const reached = new Set()
  for (const work = ["entry"]; work.length > 0; ) {
    const b = work.pop()
    if (!reached.has(b)) {
      reached.add(b)
      work.push(...(succs.get(b) ?? []))
    }
  }
  const loops = []
  for (const [tail, ss] of succs) {
    for (const head of ss) {
      if (reached.has(tail) && dom.get(tail)?.has(head)) {
        const body = new Set([head])
        const work = tail === head ? [] : [tail]
        while (work.length > 0) {
          const b = work.pop()
          if (!body.has(b)) {
            body.add(b)
            work.push(...preds.get(b))
          }
        }
        loops.push(body)
      }
    }
  }
  return loops
}

/**
 * The overflow checks the candidate drops from the reference, or null when it
 * differs any other way. Written with every checked `add`, `sub` and `mul` as
 * its `nsw` form, the two texts are the same up to value numbering; each kept
 * check branches to the reference's `ovf.fail` block, and each `ovf.fail`
 * block keeps its label and body and the edges of its kept checks, each with
 * its check's op code, and loses those of the checks dropped (an edge is
 * keyed by its check, not by the source block the collapse merges). At least
 * one is dropped. Answers the reference's collapsed lines and the indexes of
 * the dropped checks among them.
 */
const droppedOverflowChecks = (reference, candidate) => {
  const { lines: ref, fails: refFails } = collapsedChecks(reference)
  const { lines: cand, fails: candFails } = collapsedChecks(candidate)
  const refLines = renumberValues(ref.map((e) => e.line).join("\n")).split("\n")
  const candLines = renumberValues(cand.map((e) => e.line).join("\n")).split("\n")
  if (refLines.length !== candLines.length || refLines.some((line, i) => line !== candLines[i])) {
    return null
  }
  // A kept check branches to the reference's ovf.fail block, and none appears.
  if (cand.some((e, i) => e.fail !== null && e.fail !== ref[i].fail)) {
    return null
  }
  const dropped = new Set(ref.flatMap((e, i) => (e.fail !== null && cand[i].fail === null ? [i] : [])))
  if (dropped.size === 0) {
    return null
  }
  // Every ovf.fail block as the reference's, less the edges of the checks dropped.
  const key = (fail) => `${fail.fn} ${fail.label} ${fail.body.join("\n")} ${fail.edges.join(" ")}`
  const expected = refFails.map((fail) => ({ ...fail, edges: [...fail.edges] }))
  for (const i of dropped) {
    const fail = expected.find((x) => x.fn === ref[i].fn && x.label === ref[i].fail)
    // A negation is a checked `sub` from 0, and its panic reports op 3.
    const codes = / = sub nsw i\d+ 0, /.test(ref[i].line)
      ? [OVERFLOW_OP.sub, "3"]
      : [OVERFLOW_OP[ref[i].kind]]
    const at = codes.map((code) => fail?.edges.indexOf(`${code}@#${i}`) ?? -1).find((x) => x >= 0) ?? -1
    if (at >= 0) {
      fail.edges.splice(at, 1)
    }
  }
  // A block whose last check goes would go with it: that stays a disagreement.
  if (expected.length !== candFails.length || expected.some((fail, i) => key(fail) !== key(candFails[i]))) {
    return null
  }
  return { ref, dropped }
}

/**
 * The candidate is the reference with overflow checks dropped inside loops
 * from loop-carried counters and nothing else (`droppedOverflowChecks`). Each
 * dropped check lies in a natural loop reached from
 * the entry and is either a step, an `add` or `sub` of 1 or -1 to a value
 * loaded from a local and stored straight back to it, or an op whose two
 * operands are loaded from locals stepped that way (a dropped step, or a
 * counter's step already `nsw`) in a loop that also holds the op. That last
 * form needs no bound of its own: seed 20261125's `i3*v0` reads a counter and
 * a local both stepped in its loop, and the candidate proves it from their
 * steps. A dropped check outside a loop, on another
 * constant, on a local no loop around it steps, a dropped division or bounds
 * check, or a changed `ovf.fail` block stays a disagreement.
 */
const onlyDropsStepChecks = (reference, candidate) => {
  const found = droppedOverflowChecks(reference, candidate)
  if (found === null) {
    return false
  }
  const { ref, dropped } = found
  // Per function: the blocks in loops, where each value is loaded from, and the locals stepped in a loop.
  const lines = ref.map((e) => e.line)
  const starts = [...lines.keys()].filter((i) => lines[i].startsWith("define "))
  for (const [n, s] of starts.entries()) {
    const end = n + 1 < starts.length ? starts[n + 1] : lines.length
    const loops = loopBlocks(lines, s + 1, end)
    const loads = new Map()
    // Each stepped local's blocks with a step, and each dropped op's block and the locals it reads.
    const stepped = new Map()
    const reads = []
    for (let i = s; i < end; i++) {
      const load = /^ {2}(%\d+) = load i\d+, i\d+\* (%[\w.]+\.addr), align \d+$/.exec(lines[i])
      if (load) {
        loads.set(load[1], load[2])
      }
      const op = /^ {2}(%\d+) = (add|sub|mul) nsw i\d+ (\S+), (\S+)$/.exec(lines[i])
      if (!op) {
        continue
      }
      const [, value, kind, lhs, rhs] = op
      const block = ref[i].from.slice(1)
      const inLoop = loops.some((loop) => loop.has(block))
      const store = new RegExp(`^ {2}store i\\d+ \\${value}, i\\d+\\* (%[\\w.]+\\.addr), align \\d+$`).exec(
        lines[i + 1] ?? ""
      )
      const step =
        inLoop &&
        kind !== "mul" &&
        (rhs === "1" || rhs === "-1") &&
        store !== null &&
        loads.get(lhs) === store[1]
      if (step && (dropped.has(i) || ref[i].fail === null)) {
        stepped.set(store[1], [...(stepped.get(store[1]) ?? []), block])
      } else if (dropped.has(i)) {
        reads.push([block, loads.get(lhs), loads.get(rhs)])
      }
    }
    // Some loop holds the op and a step of each local it reads.
    const steps = (loop, local) => (stepped.get(local) ?? []).some((b) => loop.has(b))
    if (!reads.every(([b, x, y]) => loops.some((loop) => loop.has(b) && steps(loop, x) && steps(loop, y)))) {
      return false
    }
  }
  return true
}

/**
 * The candidate is the reference with overflow checks dropped on conditional
 * operands and nothing else (`droppedOverflowChecks`): each dropped `add`,
 * `sub` or `mul` reads, as one of its operands, a value fed by the `phi` that
 * opens a `cond.end` block, the join of a `c ? x : y`, whose range
 * `src/analysis/bounds.ts` takes as the hull of its two arms' ranges. A value is fed
 * by a join when it is one; when an instruction other than a `phi` or a call
 * computes it from fed values and literals, reading at least one fed value;
 * when it loads a local slot whose address goes nowhere else, that no store
 * in a loop fills, and whose every store reaching the load stores a fed value
 * or a literal, at least one fed; or when it calls a function whose every
 * `ret` returns a fed value: the hops a local's or a summary's range carries
 * the hull across. A value computed from literals alone (`0 - -1`) counts as
 * a literal, one value whose range the prover holds exactly. A call's
 * arguments feed nothing. A value only loop-carried from a join, through a
 * slot a loop stores again or a loop's `phi`, a slot a later store of any
 * other value overwrites on any path, a call with a `ret` of anything else,
 * and a sum with a value no join feeds are not fed. Whether that hull is narrow
 * enough is the prover's to answer: a stage1 run that reports this states, in
 * its PR, the arm ranges it checked for each seed. A dropped check that no
 * join feeds, a dropped division or bounds check, or a changed `ovf.fail`
 * block stays a disagreement.
 */
const onlyDropsHullChecks = (reference, candidate) => {
  const found = droppedOverflowChecks(reference, candidate)
  if (found === null) {
    return false
  }
  const { ref, dropped } = found
  // Each function's values (`fn %v`), loads (`load i`) and returns (`ret @f`)
  // fed by a join, grown until nothing more is fed.
  const fed = new Set()
  for (const [i, e] of ref.entries()) {
    const phi = /^ {2}(%\d+) = phi i\d+ \[ [^\]]+ \], \[ [^\]]+ \]$/.exec(e.line)
    if (phi && /^%cond\.end(\.\d+)?$/.test(e.from) && ref[i - 1]?.line === `${e.from.slice(1)}:`) {
      fed.add(`${e.fn} ${phi[1]}`)
    }
  }
  const STORE = /^ {2}store i\d+ (\S+), i\d+\* (%[\w.]+),/
  const LOAD = /^load i\d+, i\d+\* (%[\w.]+),/
  // Per load, the stores to its slot that reach it, by index in `ref`, with
  // -1 for a path from the entry that stores nothing. A slot is an `alloca` of
  // its function (a pointer parameter's target is written outside it), and it
  // carries the hull only when its address is only loaded and stored through and no store to
  // it sits in a loop: a slot a loop stores again holds a value carried round
  // the loop, not the join's.
  const reaching = new Map()
  const lines = ref.map((e) => e.line)
  const starts = [...lines.keys()].filter((i) => lines[i].startsWith("define "))
  for (const [n, s] of starts.entries()) {
    const end = n + 1 < starts.length ? starts[n + 1] : lines.length
    const looped = new Set(loopBlocks(lines, s + 1, end).flatMap((loop) => [...loop]))
    const slots = new Map()
    const allocas = new Set(
      lines.slice(s + 1, end).flatMap((line) => /^ {2}(%[\w.]+) = alloca /.exec(line)?.[1] ?? [])
    )
    for (let i = s + 1; i < end; i++) {
      const store = STORE.exec(lines[i])
      const load = /^ {2}%[\w.]+ = (.*)$/.exec(lines[i])
      const slot = store?.[2] ?? LOAD.exec(load?.[1] ?? "")?.[1]
      if (slot !== undefined && allocas.has(slot)) {
        slots.set(slot, (slots.get(slot) ?? true) && !(store && looped.has(ref[i].from.slice(1))))
      }
    }
    for (let i = s + 1; i < end; i++) {
      const alloca = /^ {2}(%[\w.]+) = alloca /.exec(lines[i])?.[1]
      const own =
        STORE.exec(lines[i])?.[2] ?? LOAD.exec(/^ {2}%[\w.]+ = (.*)$/.exec(lines[i])?.[1] ?? "")?.[1]
      for (const v of lines[i].match(/%[\w.$]+/g) ?? []) {
        if (slots.has(v) && v !== own && v !== alloca) {
          slots.set(v, false)
        }
      }
    }
    // The stores reaching each block's end, per slot, by the iterative data-flow.
    const { order, preds } = blockGraph(lines, s + 1, end)
    const at = new Map(order.map((b) => [b, []]))
    for (let i = s + 1; i < end; i++) {
      at.get(ref[i].from.slice(1))?.push(i)
    }
    const flow = (block, entering) => {
      const live = new Map([...entering].map(([slot, set]) => [slot, new Set(set)]))
      for (const i of at.get(block)) {
        const store = STORE.exec(lines[i])
        const load = LOAD.exec(/^ {2}%[\w.]+ = (.*)$/.exec(lines[i])?.[1] ?? "")
        if (store && slots.get(store[2])) {
          live.set(store[2], new Set([i]))
        } else if (load && slots.get(load[1])) {
          reaching.set(i, [...(live.get(load[1]) ?? [])])
        }
      }
      return live
    }
    const out = new Map(order.map((b) => [b, new Map()]))
    for (let changed = true; changed; ) {
      changed = false
      for (const b of order) {
        const entering = new Map()
        for (const p of b === "entry" ? [] : preds.get(b)) {
          for (const [slot, set] of out.get(p)) {
            entering.set(slot, new Set([...(entering.get(slot) ?? []), ...set]))
          }
        }
        if (b === "entry") {
          for (const [slot, ok] of slots) {
            if (ok) {
              entering.set(slot, new Set([-1]))
            }
          }
        }
        const next = flow(b, entering)
        const size = (m) => [...m.values()].reduce((sum, set) => sum + set.size, 0)
        if (size(next) !== size(out.get(b))) {
          out.set(b, next)
          changed = true
        }
      }
    }
  }
  // Each function's int `ret`s, by its name.
  const names = new Map()
  const rets = new Map()
  for (const e of ref) {
    const define = /^define .*? (@[\w.$]+)\(/.exec(e.line)
    if (define) {
      names.set(e.fn, define[1])
      rets.set(define[1], [])
    }
    const ret = /^ {2}ret i\d+ (\S+)$/.exec(e.line)
    if (ret) {
      rets.get(names.get(e.fn))?.push(`${e.fn} ${ret[1]}`)
    }
  }
  // Values no slot, call or join reaches: an integer op, cast, compare or
  // select that reads only these and literals, which the prover holds to one
  // value, the way it holds a literal. Any other opcode (a `tail call`, an
  // `atomicrmw`) is not held to one.
  const konst = new Set()
  for (const e of ref) {
    const def = /^ {2}(%\d+) = (.*)$/.exec(e.line)
    if (
      def &&
      /^(?:add|sub|mul|sdiv|udiv|srem|urem|and|or|xor|shl|lshr|ashr|icmp|select|zext|sext|trunc) /.test(
        def[2]
      )
    ) {
      if ((def[2].match(/%[\w.$]+/g) ?? []).every((v) => konst.has(`${e.fn} ${v}`))) {
        konst.add(`${e.fn} ${def[1]}`)
      }
    }
  }
  // A list of operands or stored values feeds when each is fed, a literal or
  // held to one value, and at least one is fed.
  const feedsFrom = (fn, values) =>
    values.some((v) => fed.has(`${fn} ${v}`)) &&
    values.every((v) => !v.startsWith("%") || fed.has(`${fn} ${v}`) || konst.has(`${fn} ${v}`))
  for (let size = -1; size !== fed.size; ) {
    size = fed.size
    for (const [name, values] of rets) {
      if (values.length > 0 && values.every((v) => fed.has(v))) {
        fed.add(`ret ${name}`)
      }
    }
    for (const [i, e] of ref.entries()) {
      const def = /^ {2}(%\d+) = (.*)$/.exec(e.line)
      if (!def || def[2].startsWith("phi ")) {
        continue
      }
      const call = /^call i\d+ (@[\w.$]+)\(/.exec(def[2])
      const read = def[2].match(/%[\w.$]+/g) ?? []
      let feeds = feedsFrom(e.fn, read)
      if (LOAD.test(def[2])) {
        const from = reaching.get(i) ?? []
        feeds =
          from.every((j) => j >= 0) &&
          feedsFrom(
            e.fn,
            from.map((j) => STORE.exec(lines[j])[1])
          )
      } else if (call) {
        feeds = fed.has(`ret ${call[1]}`)
      } else if (def[2].startsWith("call ")) {
        feeds = false
      }
      if (feeds) {
        fed.add(`${e.fn} ${def[1]}`)
      }
    }
  }
  return [...dropped].every((i) => {
    const op = /^ {2}%\d+ = (?:add|sub|mul) nsw i\d+ (\S+), (\S+)$/.exec(ref[i].line)
    return op !== null && (fed.has(`${ref[i].fn} ${op[1]}`) || fed.has(`${ref[i].fn} ${op[2]}`))
  })
}

/**
 * The sha256 of the reference IR of each stage1 program whose dropped checks
 * the prover justifies by a hull it carries into a callee through an
 * argument, which `onlyDropsHullChecks` does not follow: fuzz-20261170 adds
 * a loop counter to `h1(v3, 2)`, whose `ret`s are its parameter `b` and a
 * `c ? b : k`, so the answer's range comes from the argument 2. The hashes
 * are of the released compiler's output, which no change on this branch
 * moves, and they go with the declaration once a release ships the drops.
 */
const ARGUMENT_HULL_PROGRAMS = new Map([
  ["f379ab8dd407aafd894484d1c8bd8d53fb80285cfc1e99cff55e6763ef0402ad", "fuzz-20261170"],
])

/**
 * The reference is one `ARGUMENT_HULL_PROGRAMS` lists, and the candidate
 * differs from it only by overflow checks dropped on operands
 * (`droppedOverflowChecks`); any other program, or any other difference in a
 * listed one, stays a disagreement.
 */
const onlyDropsArgumentHullChecks = (reference, candidate, programs = ARGUMENT_HULL_PROGRAMS) =>
  programs.has(crypto.createHash("sha256").update(reference).digest("hex")) &&
  droppedOverflowChecks(reference, candidate) !== null

const GUARD_BRANCH = /^\s*br i1 %\d+, label %add\.checked(\.\d+)?, label %add\.nsw(\.\d+)?$/
const GUARD_JOIN = /^add\.join(\.\d+)?:$/
const GUARD_PHI = /^\s*(%\d+) = phi i(?:8|16|32|64) \[ (%\d+), %add\.nsw(?:\.\d+)? \], \[ (%\d+), %[\w.]+ \]$/
/** The instructions a guard's pre-loop flag is built from, which go once nothing uses them. */
const GUARD_PURE =
  /^\s*(%\d+) = (?:load |sub |or i1 |extractvalue |call \{ i(?:8|16|32|64), i1 \} @llvm\.sadd\.with\.overflow)/

/** `text` with each function's numbered values renamed `%v0`, `%v1`, ... in order of first use. */
const renumberValues = (text) => {
  let names = new Map()
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("define ")) {
        names = new Map()
      }
      return line.replace(/%(\d+)\b/g, (_, n) => {
        if (!names.has(n)) {
          names.set(n, `%v${names.size}`)
        }
        return names.get(n)
      })
    })
    .join("\n")
}

/** `lines` without the `GUARD_PURE` instructions whose value no other line names, to a fixed point. */
const withoutDeadFlags = (lines) => {
  let out = lines
  for (;;) {
    const uses = new Map()
    for (const line of out) {
      for (const m of line.matchAll(/%\d+\b/g)) {
        uses.set(m[0], (uses.get(m[0]) ?? 0) + 1)
      }
    }
    const next = out.filter((line) => {
      const def = GUARD_PURE.exec(line)?.[1]
      return def === undefined || uses.get(def) > 1
    })
    if (next.length === out.length) {
      return out
    }
    out = next
  }
}

/** The two lines of a function's own arena scope (`arenaScope`, src/codegen/emit.ts), and their `declare` lines. */
const ARENA_MARK = "  %arena.mark = call i64 @nish_arena_mark()"
const ARENA_RELEASE = "  call void @nish_arena_release(i64 %arena.mark)"
const ARENA_DECLARE =
  /^declare (?:noundef i64 @nish_arena_mark\(\)|void @nish_arena_release\(i64 noundef\)) #\d+$/

/**
 * The candidate is the reference with at least one function given an arena
 * scope of its own, and nothing else. In such a function the mark is the
 * entry block's first line after its `alloca`s, and one release of that mark
 * stands directly ahead of every `ret`, of which there is at least one and
 * none answers a pointer; the reference's function has neither line. The two
 * runtime functions are declared once each, by a line the reference has or
 * the candidate adds.
 *
 * The candidate's lines are read one function at a time and each scoped
 * function is written back without its scope, so what is left has to be the
 * reference's own text: a line out of place is still there to differ.
 *
 * It reads where the scope stands, not whether the scope is right. That is
 * held by the runs that execute a program: `--emit-ts`, and the
 * `arr_sort_loop*_kept` and `error_wrap_loop_kept` cases.
 */
const onlyAddsArenaScopes = (reference, candidate) => {
  const functionsOf = (lines) => {
    const bodies = new Map()
    for (let i = 0; i < lines.length; i++) {
      const name = lines[i].startsWith("define ") ? FUNCTION_LINE.exec(lines[i])?.[1] : undefined
      if (name !== undefined) {
        const end = lines.indexOf("}", i)
        bodies.set(name, { start: i, end, body: lines.slice(i, end) })
        i = end
      }
    }
    return bodies
  }
  const isScope = (line) => line === ARENA_MARK || line === ARENA_RELEASE
  const from = reference.split("\n")
  const to = candidate.split("\n")
  const before = functionsOf(from)
  const dropped = new Set()
  for (const [name, { start, end, body }] of functionsOf(to)) {
    if (!body.some(isScope) || before.get(name)?.body.some(isScope) !== false) {
      continue // no scope, or one the reference has too: its lines are compared as they stand
    }
    let at = start + 2 // past the `define` and the `entry:` label
    while (/^ {2}%\S+ = alloca /.test(to[at])) {
      at++
    }
    if (to[at] !== ARENA_MARK) {
      return false
    }
    dropped.add(at)
    let returns = 0
    for (let i = at + 1; i < end; i++) {
      if (/^ {2}ret /.test(to[i])) {
        if (to[i - 1] !== ARENA_RELEASE || !/^ {2}ret (?:void|(?:i\d+|float|double) \S+)$/.test(to[i])) {
          return false
        }
        dropped.add(i - 1)
        returns++
      }
    }
    if (returns === 0) {
      return false
    }
  }
  if (dropped.size === 0) {
    return false
  }
  for (const runtime of ["@nish_arena_mark(", "@nish_arena_release("]) {
    const declares = (lines) =>
      lines.flatMap((line, i) => (line.startsWith("declare ") && line.includes(runtime) ? [i] : []))
    const added = declares(to)
    if (!ARENA_DECLARE.test(to[added[0]])) {
      return false
    }
    if (declares(from).length === 0) {
      dropped.add(added[0])
    }
  }
  return to.filter((_, i) => !dropped.has(i)).join("\n") === reference
}

/**
 * The candidate is the reference with loop guards added and nothing else: each
 * `br i1 %flag, label %add.checked, label %add.nsw` diamond, taken back out
 * down to its checked add, its `add.join` phi replaced by the checked value,
 * and the flag's pre-loop instructions dropped once nothing uses them, leaves
 * the reference up to value numbering. At least one guard must be there, and
 * a guard spilled across an `await`, or anything else left over, keeps the
 * module a disagreement.
 */
const onlyAddsLoopGuards = (reference, candidate) => {
  const lines = candidate.split("\n")
  const out = []
  const renames = new Map()
  const fastAdds = new Set()
  let guards = 0
  let block = "entry"
  for (let i = 0; i < lines.length; i++) {
    const previous = block
    block = /^([\w.]+):/.exec(lines[i])?.[1] ?? block
    if (GUARD_BRANCH.test(lines[i])) {
      let j = i + 1
      while (j < lines.length && !/^add\.checked(\.\d+)?:$/.test(lines[j])) {
        j++
      }
      if (j === lines.length) {
        return false
      }
      const fast = lines.slice(i + 1, j).filter((line) => line.trim() !== "")
      const add = /^\s*(%\d+) = add nsw (i\d+) (\S+), (\S+)$/.exec(fast[1] ?? "")
      const checked = lines.slice(j + 1).find((line) => line.trim() !== "")
      if (
        fast.length !== 3 ||
        !/^add\.nsw(\.\d+)?:$/.test(fast[0]) ||
        add === null ||
        !/^\s*br label %add\.join(\.\d+)?$/.test(fast[2]) ||
        !checked?.endsWith(
          ` = call { ${add[2]}, i1 } @llvm.sadd.with.overflow.${add[2]}(${add[2]} ${add[3]}, ${add[2]} ${add[4]})`
        )
      ) {
        return false
      }
      fastAdds.add(add[1])
      guards++
      renames.set(`%${lines[j].slice(0, -1)}`, `%${block}`)
      i = j
      continue
    }
    if (GUARD_JOIN.test(lines[i])) {
      const phi = GUARD_PHI.exec(lines[i + 1] ?? "")
      const branch = out.findLastIndex((line) => line.trim() !== "")
      if (
        phi === null ||
        !fastAdds.has(phi[2]) ||
        branch < 0 ||
        !/^\s*br label %add\.join(\.\d+)?$/.test(out[branch])
      ) {
        return false
      }
      out.splice(branch)
      renames.set(phi[1], phi[3])
      renames.set(`%${block}`, `%${previous}`)
      block = previous
      i++
      continue
    }
    out.push(lines[i])
  }
  if (guards === 0) {
    return false
  }
  const renamed = out.map((line) => line.replace(/%[\w.]+/g, (v) => renames.get(v) ?? v))
  const shape = (ls) => renumberValues(withoutDeadFlags(ls.filter((line) => line.trim() !== "")).join("\n"))
  return shape(renamed) === shape(reference.split("\n"))
}

const ATTRIBUTE_GROUP = /^attributes #(\d+) = (.*)$/
const GROUP_REFERENCE = / #(\d+)(?=$| )/g
const FUNCTION_LINE = /^(?:declare|define) [^@]*@("[^"]+"|[^\s(]+)\(/

/** One module's lines apart from its attribute groups, and the groups as `number -> text`. */
const splitGroups = (text) => {
  const groups = new Map()
  const body = []
  for (const line of text.split("\n")) {
    const group = ATTRIBUTE_GROUP.exec(line)
    if (group === null) {
      body.push(line)
    } else {
      groups.set(group[1], group[2])
    }
  }
  return { groups, body }
}

/**
 * The `DECLARED` entries a module shows, read off its `declare` and `define`
 * lines: each whose function carries the entry's `seed` group in the
 * reference and its `head` group in the candidate. A module a
 * `DECLARED_CHECKS` entry explains differs in its instructions, so
 * `explainDifference` cannot read it, and this is what still lets it keep an
 * attribute entry from going stale.
 */
const groupTransitions = (reference, candidate, declarations) => {
  const groupsOf = (text) => {
    const { groups, body } = splitGroups(text)
    const byFunction = new Map()
    for (const line of body) {
      const fn = FUNCTION_LINE.exec(line)?.[1]
      const ref = [...line.matchAll(GROUP_REFERENCE)].pop()?.[1]
      if (fn !== undefined && ref !== undefined) {
        byFunction.set(fn, groups.get(ref))
      }
    }
    return byFunction
  }
  const a = groupsOf(reference)
  const b = groupsOf(candidate)
  return declarations.filter((d) => a.get(d.function) === d.seed && b.get(d.function) === d.head)
}

/**
 * Whether one differing module is the declared change and nothing else.
 * `reference` and `candidate` are the two texts of one `.ll`, and
 * `declarations` is the list to judge them by (`DECLARED`, or the fabricated
 * lists of `selfCheckDeclarations`).
 *
 * Every group must be referred to, on both sides. Every line but the
 * attribute groups must be the same once each `#N` is read
 * as its group's text. A line whose group text still differs must be a
 * function's `declare` or `define`, and a declaration must name that function
 * with exactly those two texts. Renumbered groups alone, with no declared
 * change behind them, are still a difference: they are bytes the seed did not
 * write, and nothing has said why.
 *
 * Returns `{ covered, undeclared }`: the entries the module used, and the
 * reason it is not explained (null when it is).
 */
const explainDifference = (reference, candidate, declarations) => {
  const a = splitGroups(reference)
  const b = splitGroups(candidate)
  const covered = new Set()
  if (a.body.length !== b.body.length) {
    return { covered, undeclared: "the modules differ in more than their attribute groups" }
  }
  // A group no line refers to changes nothing the optimiser sees, but it is
  // still bytes the other compiler did not write, and resolving references
  // alone would never look at it.
  for (const [side, split] of [
    ["the seed", a],
    ["HEAD", b],
  ]) {
    const referenced = new Set(
      split.body.flatMap((line) => [...line.matchAll(GROUP_REFERENCE)].map((m) => m[1]))
    )
    const orphan = [...split.groups.keys()].find((n) => !referenced.has(n))
    if (orphan !== undefined) {
      return { covered, undeclared: `${side} defines attributes #${orphan} and no line refers to it` }
    }
  }
  const resolve = (line, groups) => line.replace(GROUP_REFERENCE, (ref, n) => ` #${groups.get(n) ?? ref}`)
  for (let i = 0; i < a.body.length; i++) {
    const want = a.body[i]
    const got = b.body[i]
    if (want.replace(GROUP_REFERENCE, " #") !== got.replace(GROUP_REFERENCE, " #")) {
      return { covered, undeclared: `line ${i + 1} differs in more than its attribute group` }
    }
    const seed = resolve(want, a.groups)
    const head = resolve(got, b.groups)
    if (seed === head) {
      continue // the same line, or the same group under another number
    }
    const fn = FUNCTION_LINE.exec(want)?.[1]
    const groupOf = (line, groups) => groups.get([...line.matchAll(GROUP_REFERENCE)].pop()?.[1] ?? "")
    const from = groupOf(want, a.groups)
    const to = groupOf(got, b.groups)
    const entry = declarations.find((d) => d.function === fn && d.seed === from && d.head === to)
    if (fn === undefined || entry === undefined) {
      return {
        covered,
        undeclared: `line ${i + 1}: ${fn === undefined ? "a non-function line" : `@${fn}`}'s attributes go from ${from} to ${to}, and no declaration names it`,
      }
    }
    covered.add(entry)
  }
  if (covered.size === 0) {
    return { covered, undeclared: "the attribute groups differ and no declared change explains it" }
  }
  return { covered, undeclared: null }
}

/**
 * `explainDifference` and the stale rule over modules no compiler wrote, for
 * the reason `tests/nish-cmp.js`'s `selfCheckRoots` gives: this decides
 * whether a difference is excused, and the run that uses it only happens with
 * a seed. Returns `[label, reason it failed or null]` per property.
 */
const selfCheckDeclarations = () => {
  const module = (concat, groups) =>
    [
      "define i32 @main() #0 {",
      "  ret i32 0",
      "}",
      `declare i8* @nish_str_concat(i8*, i8*) #${concat}`,
      "declare void @nish_print(i8*) #1",
      ...groups.map((g, n) => `attributes #${n} = ${g}`),
      "",
    ].join("\n")
  const seed = module(1, ["{ nounwind }", "{ nounwind willreturn }"])
  const head = module(0, ["{ nounwind }", "{ nounwind willreturn }"])
  const entry = { function: "nish_str_concat", seed: "{ nounwind willreturn }", head: "{ nounwind }" }
  const other = { function: "nish_print", seed: "{ nounwind willreturn }", head: "{ nounwind }" }
  const undeclared = explainDifference(seed, head, [other])
  const declared = explainDifference(seed, head, [entry])
  const extra = explainDifference(seed, head.replace("ret i32 0", "ret i32 1"), [entry])
  const orphan = explainDifference(seed, `${head}attributes #2 = { cold }\n`, [entry])
  // `@nish_print` keeps `#1` in its line, and that group's text is another's.
  const inPlace = explainDifference(seed, module(0, ["{ nounwind }", "{ cold }"]), [entry])
  const stale = staleDeclarations([entry, other], declared.covered)
  const texts = { seedText: seed, headText: head }
  const check = (answer) => ({ explains: () => answer })
  const shown = [entry, other, check(true), check(false)].map((d) => shows(texts, d)).join()
  const notes = { text: "### Fixed\n\n- codegen: Close CG-8 ([#427])\n" }
  const unnamed = unnamedDeclarations(
    [
      { ...entry, changelog: "Close CG-8" },
      { ...other, changelog: "Close CG-9" },
    ],
    "## [Unreleased]\n",
    notes
  )
  // A copy of this file as a pull request and its base hold it: `kept` is in both.
  const copy = (...entries) => `const DECLARED = [${entries.join(", ")}]\nconst DECLARED_CHECKS = []\n`
  const [kept, reworded, added] = [
    { function: "a", changelog: "one" },
    { function: "b", changelog: "two, corrected" },
    { function: "c", changelog: "three" },
  ]
  const text = (d, why = "w") => `{ function: "${d.function}", changelog: "${d.changelog}", why: "${why}" }`
  const mine = copy(text(kept, "reworded"), text(reworded), text(added))
  const lists = { DECLARED: [kept, reworded, added], DECLARED_CHECKS: [] }
  const since = addedSince(mine, copy(text(kept), text({ ...reworded, changelog: "two" })), lists)
  const unread = addedSince(mine, "const DECLARED = [...others]\nconst DECLARED_CHECKS = []\n", lists)
  let sinceFailure = null
  if (since.error !== undefined || since.inForce.DECLARED.map((d) => d.function).join() !== "b,c") {
    sinceFailure = `in force: ${JSON.stringify(since)}`
  } else if (!since.reworded.has(reworded) || since.reworded.has(added)) {
    sinceFailure = "a corrected changelog was not told from a new entry"
  } else if (unread.error === undefined || unread.own) {
    sinceFailure = "a base list that cannot be read was read as empty, or named as this copy's"
  }
  let declaredFailure = null
  if (declared.undeclared !== null || !declared.covered.has(entry)) {
    declaredFailure = `it was not explained: ${declared.undeclared}`
  } else if (extra.undeclared === null) {
    declaredFailure = "a module that also differs in an instruction was explained"
  } else if (orphan.undeclared === null) {
    declaredFailure = "a module that also defines a group nothing refers to was explained"
  } else if (inPlace.undeclared === null) {
    declaredFailure = "a module that also changes a group under the number it had was explained"
  }
  return [
    [
      "an undeclared attribute-group difference fails",
      undeclared.undeclared === null ? "it was explained by a declaration for another function" : null,
    ],
    ["a declared attribute-group difference passes, and only that", declaredFailure],
    [
      "a declaration that matches nothing fails as stale",
      stale.length === 1 && stale[0] === other ? null : `stale: ${JSON.stringify(stale)}`,
    ],
    [
      "a late declaration is matched by the entry's own rule, of either list",
      shown === "true,false,true,false" ? null : `shown: ${shown}`,
    ],
    ["only the declarations a pull request's base lacks are in force", sinceFailure],
    ["a dropped division or `pop` check is explained, and only that", checksFailure()],
    ["an added loop guard is explained, and only that", guardsFailure()],
    ["an added arena scope is explained, and only that", arenaScopesFailure()],
    ["a dropped loop-carried step check is explained, and only that", stepChecksFailure()],
    ["a dropped overflow check on a conditional is explained, and only that", hullChecksFailure()],
    [
      "a declaration whose words the release notes do not carry fails",
      unnamed.length === 1 && unnamed[0].changelog === "Close CG-9"
        ? null
        : `unnamed: ${JSON.stringify(unnamed)}`,
    ],
  ]
}

/**
 * `onlyDropsChecks` over fabricated pairs: a dropped division or `pop` check
 * is explained, and a dropped bounds check, an added check or a function more
 * is not. Answers the first case that comes out wrong, or null.
 */
const checksFailure = () => {
  const fn = (body) => `define internal i32 @f(i32 %a) {\nentry:\n${body}}\n`
  const div =
    "  br i1 %0, label %div.fail, label %div.ok\ndiv.fail:\n  call void @nish_panic_div(i1 zeroext %0)\n  unreachable\n"
  const pop = "pop.empty:\n  call void @nish_panic_index(i64 0, i64 0)\n  unreachable\n"
  const index = "arr.oob:\n  call void @nish_panic_index(i64 %i, i64 %n)\n  unreachable\n"
  const cases = [
    [fn(div + index), fn(index), true, "a dropped division check"],
    [fn(pop + index), fn(index), true, "a dropped pop check"],
    [fn(div + index), fn(div), false, "a dropped bounds check"],
    [fn(div), fn(div), false, "no check dropped"],
    [fn(div), fn(div + pop), false, "a check added"],
    [fn(div), `${fn("")}define internal i32 @g() {\n}\n`, false, "a function more"],
  ]
  for (const [reference, candidate, want, what] of cases) {
    if (onlyDropsChecks(reference, candidate) !== want) {
      return `onlyDropsChecks is ${!want} for ${what}`
    }
  }
  return null
}

/**
 * `onlyDropsStepChecks` over fabricated functions: each op loads a local and
 * adds, subtracts or multiplies it by a constant or another local, checked or
 * `nsw`, and stores the result to the local `to` names, if any; the ops run
 * in a loop unless `straight`, then `second` in a second loop and `after` past
 * both, and a checked op branches to the `ovf.fail` block its `fail` names.
 * A dropped step, and a dropped op reading two locals stepped in its loop,
 * are explained; a dropped op on a local nothing steps or on another
 * constant, one after the loop or in a loop stepping neither, a step of 2 or
 * stored elsewhere, a dropped step outside a loop, in an irreducible cycle or
 * in a cycle the entry never reaches, no drop, an added check, a vanished,
 * added or changed `ovf.fail` block, a `phi` keeping a dropped check's edge
 * or giving two kept checks of one block each other's op code, and kept
 * checks moved to another `ovf.fail` block are not. Answers the first case
 * that comes out wrong, or null.
 */
const stepChecksFailure = () => {
  // One function: `ops` in a loop (or straight-line), then `second` in a second loop and `after` past both.
  // An op's checked form branches to its `fail` block, `ovf.fail` unless it names `ovf.fail.1`.
  const fn = (
    ops,
    {
      straight = false,
      panic = "nish_panic_overflow",
      second = [],
      after = [],
      irreducible = false,
      dead = false,
    } = {}
  ) => {
    let n = 0
    let ok = 0
    const edges = { "ovf.fail": [], "ovf.fail.1": [] }
    const emit = (list, start) => {
      let block = start
      let body = ""
      for (const { checked, kind, from, by = "1", to, fail = "ovf.fail" } of list) {
        const loaded = n++
        body += `  %${loaded} = load i32, i32* %${from}.addr, align 4\n`
        let operand = by
        if (/^[a-z]/.test(by)) {
          operand = `%${n++}`
          body += `  ${operand} = load i32, i32* %${by}.addr, align 4\n`
        }
        let result = n++
        if (checked) {
          const label = ok === 0 ? "ovf.ok" : `ovf.ok.${ok}`
          ok++
          edges[fail].push(`[ ${OVERFLOW_OP[kind]}, %${block} ]`)
          block = label
          result = n++
          body += `  %${result - 1} = call { i32, i1 } @llvm.s${kind}.with.overflow.i32(i32 %${loaded}, i32 ${operand})\n`
          body += `  %${result} = extractvalue { i32, i1 } %${result - 1}, 0\n  %${n} = extractvalue { i32, i1 } %${result - 1}, 1\n`
          body += `  br i1 %${n++}, label %${fail}, label %${label}\n\n${label}:\n`
        } else {
          body += `  %${result} = ${kind} nsw i32 %${loaded}, ${operand}\n`
        }
        body += to === undefined ? "" : `  store i32 %${result}, i32* %${to}.addr, align 4\n`
      }
      return body
    }
    const first = straight ? "next" : "loop"
    let code = straight ? `  br label %next\n\nnext:\n${emit(ops, first)}  br label %exit\n` : ""
    if (!straight) {
      const enter = irreducible ? "  br i1 true, label %side, label %loop\n\nside:\n  br label %loop\n" : ""
      code = `${dead ? "  ret i32 0\n" : enter || "  br label %loop\n"}\nloop:\n${emit(ops, first)}`
      code += `  br i1 true, label %${irreducible ? "side" : "loop"}, label %${second.length > 0 ? "loop2" : "exit"}\n`
    }
    if (second.length > 0) {
      code += `\nloop2:\n${emit(second, "loop2")}  br i1 true, label %loop2, label %exit\n`
    }
    code += `\nexit:\n${emit(after, "exit")}  ret i32 0\n`
    let fails = ""
    for (const [label, list] of Object.entries(edges)) {
      if (list.length === 0) {
        continue
      }
      const name = label === "ovf.fail" ? "%ovf.op" : "%ovf.op.1"
      const codes = list.map((edge) => /-?\d+/.exec(edge)[0])
      fails += codes.every((c) => c === codes[0])
        ? `\n${label}:\n  call void @${panic}(i32 ${codes[0]})\n  unreachable\n`
        : `\n${label}:\n  ${name} = phi i32 ${list.join(", ")}\n  call void @${panic}(i32 ${name})\n  unreachable\n`
    }
    return `define internal i32 @f() {\nentry:\n${code}${fails}}\n`
  }
  const step = (checked, to = "v", by = "1") => ({ checked, kind: "sub", from: "v", by, to })
  const counter = { checked: false, kind: "add", from: "i", to: "i" }
  const other = (checked, fail) => ({ checked, kind: "add", from: "w", fail })
  const square = (checked, fail) => ({ checked, kind: "mul", from: "w", by: "w", fail })
  const reads = (checked, by = "i") => ({ checked, kind: "mul", from: "v", by })
  // A second, unused `ovf.fail.1` block, and the first check branching to it.
  const spare = (text) =>
    text.replace(/}\n$/, "ovf.fail.1:\n  call void @nish_panic_overflow(i32 1)\n  unreachable\n}\n")
  const moved = (text) => text.replace("label %ovf.fail,", "label %ovf.fail.1,")
  // The candidate with the reference's `phi`, which still lists the dropped checks' edges.
  const keepsEdges = (reference, candidate) =>
    candidate.replace(/ {2}%ovf\.op = phi .*\n/, /^ {2}%ovf\.op = phi .*\n/m.exec(reference)[0])
  const cases = [
    [
      [counter, step(true), other(true), reads(true)],
      [counter, step(false), other(true), reads(false)],
      true,
      "a dropped step and a read of its local and a counter",
    ],
    [
      [counter, step(true), other(true), reads(true)],
      [counter, step(true), other(false), reads(true)],
      false,
      "a dropped op on another local",
    ],
    [
      [counter, step(true), other(true), reads(true, "w")],
      [counter, step(false), other(true), reads(false, "w")],
      false,
      "a dropped op times a local nothing steps",
    ],
    [
      [step(true), other(true), reads(true, "5")],
      [step(false), other(true), reads(false, "5")],
      false,
      "a dropped op on a stepped local and another constant",
    ],
    [
      [counter, step(true), other(true), reads(true)],
      [counter, step(true), other(true), reads(false)],
      false,
      "a dropped op reading a local whose step keeps its check",
    ],
    [
      [{ checked: true, kind: "mul", from: "v", to: "v" }, other(true)],
      [{ checked: false, kind: "mul", from: "v", to: "v" }, other(true)],
      false,
      "a dropped multiply by 1 stored back",
    ],
    [[step(true, "v", "2"), other(true)], [step(false, "v", "2"), other(true)], false, "a dropped step of 2"],
    [
      [step(true, "u"), other(true)],
      [step(false, "u"), other(true)],
      false,
      "a dropped step stored elsewhere",
    ],
    [
      fn([step(true), other(true)], { straight: true }),
      fn([step(false), other(true)], { straight: true }),
      false,
      "a dropped step outside a loop",
    ],
    [[step(true), other(true)], [step(true), other(true)], false, "no check dropped"],
    [[step(false), other(true)], [step(true), other(true)], false, "a check added"],
    [
      [counter, step(true), reads(true)],
      [counter, step(false), reads(false)],
      false,
      "the last check and its ovf.fail block dropped",
    ],
    [
      fn([step(true), other(true)]),
      fn([step(false), other(true)], { panic: "nish_panic_index" }),
      false,
      "an ovf.fail block whose body changes",
    ],
    [
      fn([step(true), other(true), square(true)]),
      keepsEdges(fn([step(true), other(true), square(true)]), fn([step(false), other(true), square(true)])),
      false,
      "an ovf.fail phi keeping a dropped check's edge",
    ],
    [
      fn([step(true), other(true), square(true)]),
      fn([step(false), other(true), square(true)]).replace(
        "phi i32 [ 0, %loop ], [ 2, %ovf.ok ]",
        "phi i32 [ 2, %loop ], [ 0, %ovf.ok ]"
      ),
      false,
      "an ovf.fail phi whose kept checks in one block swap their op codes",
    ],
    [
      fn([step(true), other(true), other(true, "ovf.fail.1"), square(true, "ovf.fail.1")]),
      fn([step(false), other(true, "ovf.fail.1"), other(true), square(true, "ovf.fail.1")]),
      false,
      "two kept checks in one block swapping their ovf.fail blocks",
    ],
    [
      fn([step(true), other(true), other(true, "ovf.fail.1"), square(true, "ovf.fail.1")]),
      fn([step(false), other(true), other(true, "ovf.fail.1"), square(true, "ovf.fail.1")]),
      true,
      "a dropped step beside an ovf.fail.1 phi",
    ],
    [
      fn([other(true), { ...step(true), fail: "ovf.fail.1" }, square(true, "ovf.fail.1")]),
      fn([other(true), { ...step(false), fail: "ovf.fail.1" }, square(true, "ovf.fail.1")]),
      true,
      "a dropped step leaving an ovf.fail.1 phi",
    ],
    [
      fn([step(true), other(true), square(true), other(true, "ovf.fail.1"), square(true, "ovf.fail.1")]),
      moved(
        fn([step(false), other(true), square(true), other(true, "ovf.fail.1"), square(true, "ovf.fail.1")])
      ),
      false,
      "a kept check branching to another ovf.fail block than the phi edge naming it",
    ],
    [
      fn([counter, step(true), other(true)], { after: [reads(true)] }),
      fn([counter, step(false), other(true)], { after: [reads(false)] }),
      false,
      "a dropped read of stepped locals after the loop",
    ],
    [
      fn([counter, step(true), other(true)], { second: [reads(true)] }),
      fn([counter, step(false), other(true)], { second: [reads(false)] }),
      false,
      "a dropped read of stepped locals in a loop stepping neither",
    ],
    [
      fn([counter, step(true), other(true)], { irreducible: true }),
      fn([counter, step(false), other(true)], { irreducible: true }),
      false,
      "a dropped step in an irreducible cycle",
    ],
    [
      fn([counter, step(true), other(true)], { dead: true }),
      fn([counter, step(false), other(true)], { dead: true }),
      false,
      "a dropped step in a cycle the entry never reaches",
    ],
    [
      fn([step(true), other(true)]),
      spare(fn([step(false), other(true)])),
      false,
      "an ovf.fail block only the candidate has",
    ],
    [
      spare(fn([step(true), other(true)])),
      moved(spare(fn([step(false), other(true)]))),
      false,
      "a kept check branching to another ovf.fail block",
    ],
  ]
  const irOf = (ops) => (typeof ops === "string" ? ops : fn(ops))
  for (const [reference, candidate, want, what] of cases) {
    if (onlyDropsStepChecks(irOf(reference), irOf(candidate)) !== want) {
      return `onlyDropsStepChecks is ${!want} for ${what}`
    }
  }
  return null
}

/**
 * `onlyDropsHullChecks` over a fabricated function: a `c ? 5 : 7` joined by
 * the `phi` opening `cond.end`, then ops that each add, subtract or multiply
 * by a constant, or negate, the join, an op on it, a local loaded from a slot,
 * or the answer of a call to `@g`, checked or `nsw`, the checked ones
 * branching to one `ovf.fail` block; `@g` returns a join of its own or a
 * constant, both, or its parameter. A dropped op fed by the join, either
 * side, through an op, a checked op, a sum with a literal-only value, a slot
 * it was stored into (over a constant, or beside a constant stored on one
 * path) or a `@g` that returns one, is explained. Not explained: a dropped op
 * on a slot no join fills or only a constant fills, a slot a later store of
 * another value overwrites on every path or on one, a slot a loop stores a
 * constant or the join back into, a pointer parameter rather than an
 * `alloca`, a slot whose address is passed to a call, a sum with a `tail
 * call` or `atomicrmw` that reads no local, a `@g` that returns a constant, a join and a constant, or
 * the join passed to it as an argument, a sum with a local or an op on one, a
 * `phi` in a block not named `cond.end` or not opening its block, no drop, an
 * added check, and the last check going with its `ovf.fail` block. A program
 * `onlyDropsArgumentHullChecks` lists explains its dropped checks and only
 * those; an unlisted one explains nothing. Answers the first case that comes
 * out wrong, or null.
 */
const hullChecksFailure = () => {
  const fn = (
    ops,
    {
      join = "cond.end",
      late = false,
      g = "join",
      loop = false,
      back = null,
      param = false,
      fixed = "sub nsw i32 0, -1",
      before = "",
      after = null,
    } = {}
  ) => {
    let n = 2
    let ok = 0
    let last = "%1"
    let block = loop ? "while.body" : (after?.block ?? join)
    const edges = []
    let body = ""
    for (const { checked, kind = "add", on = "join", swap = false, neg = false } of ops) {
      let operand = "%1"
      if (on === "op") {
        operand = `%${n++}`
        body += `  ${operand} = mul nsw i32 %1, 3\n`
      } else if (on === "call" || on === "arg") {
        operand = `%${n++}`
        body += `  ${operand} = call i32 @g(${on === "arg" ? "i32 %1" : ""})\n`
      } else if (on === "sum" || on === "fixed" || on === "stepped") {
        // The join plus a local, a value held to one (`0 - -1`), or one op on a local.
        operand = `%${n + 1}`
        body += {
          sum: `  %${n} = load i32, i32* %v.addr, align 4\n`,
          fixed: `  %${n} = ${fixed}\n`,
          stepped: `  %${n + 2} = load i32, i32* %v.addr, align 4\n  %${n} = add nsw i32 %${n + 2}, 1\n`,
        }[on]
        body += `  ${operand} = add nsw i32 %1, %${n}\n`
        n += on === "stepped" ? 3 : 2
      } else if (on === "prev") {
        operand = last
      } else if (on !== "join") {
        operand = `%${n++}`
        body += `  ${operand} = load i32, i32* %${on}.addr, align 4\n`
      }
      let args = swap ? `i32 9, i32 ${operand}` : `i32 ${operand}, i32 9`
      if (neg) {
        args = `i32 0, i32 ${operand}`
      }
      if (checked) {
        const label = ok === 0 ? "ovf.ok" : `ovf.ok.${ok}`
        ok++
        edges.push(`[ ${neg ? "3" : OVERFLOW_OP[kind]}, %${block} ]`)
        block = label
        body += `  %${n} = call { i32, i1 } @llvm.s${kind}.with.overflow.i32(${args})\n`
        body += `  %${n + 1} = extractvalue { i32, i1 } %${n}, 0\n  %${n + 2} = extractvalue { i32, i1 } %${n}, 1\n`
        body += `  br i1 %${n + 2}, label %ovf.fail, label %${label}\n\n${label}:\n`
        last = `%${n + 1}`
        n += 3
      } else {
        last = `%${n}`
        body += `  %${n++} = ${kind} nsw i32 ${args.replace(/i32 /g, "")}\n`
      }
    }
    const pre = late ? "  %0 = load i1, i1* %c.addr, align 1\n" : ""
    const allocas = `${param ? "" : "  %s.addr = alloca i32, align 4\n"}  %v.addr = alloca i32, align 4\n`
    let code = `define internal i32 @f(${param ? "i32* %s.addr" : ""}) {\nentry:\n${allocas}${before}`
    code += "  %0 = load i1, i1* %c.addr, align 1\n"
    code += "  br i1 %0, label %cond.true, label %cond.false\n\ncond.true:\n"
    code += `  br label %${join}\n\ncond.false:\n  br label %${join}\n\n${join}:\n${pre}`
    code += "  %1 = phi i32 [ 5, %cond.true ], [ 7, %cond.false ]\n  store i32 %1, i32* %s.addr, align 4\n"
    code += after?.code ?? ""
    // A loop around the ops that stores the last one back into `s`, so `s` is loop-carried from the join.
    const head = loop
      ? "  br label %while.cond\n\nwhile.cond:\n  %cc = load i1, i1* %c.addr, align 1\n" +
        "  br i1 %cc, label %while.body, label %while.end\n\nwhile.body:\n"
      : ""
    const tail = loop
      ? `  store i32 ${back ?? last}, i32* %s.addr, align 4\n  br label %while.cond\n\nwhile.end:\n`
      : ""
    code += `${head}${body}${tail}  ret i32 0\n`
    if (edges.length > 0) {
      const codes = edges.map((edge) => /-?\d+/.exec(edge)[0])
      code += codes.every((c) => c === codes[0])
        ? `\novf.fail:\n  call void @nish_panic_overflow(i32 ${codes[0]})\n  unreachable\n`
        : `\novf.fail:\n  %ovf.op = phi i32 ${edges.join(", ")}\n  call void @nish_panic_overflow(i32 %ovf.op)\n  unreachable\n`
    }
    const join2 =
      "  br i1 true, label %cond.true, label %cond.false\n\ncond.true:\n  br label %cond.end\n\n" +
      "cond.false:\n  br label %cond.end\n\ncond.end:\n  %0 = phi i32 [ 1, %cond.true ], [ 2, %cond.false ]\n"
    code += `}\n\ndefine internal i32 @g(${g === "arg" ? "i32 %a" : ""}) {\nentry:\n`
    code += {
      join: `${join2}  ret i32 %0\n`,
      constant: "  ret i32 4\n",
      // One `ret` of a join and one of a constant: the answer is not the join's hull.
      mixed: `${join2}  br i1 true, label %ret.join, label %ret.four\n\nret.join:\n  ret i32 %0\n\nret.four:\n  ret i32 4\n`,
      arg: "  ret i32 %a\n",
    }[g]
    return `${code}}\n`
  }
  // A function `@h` whose op is guarded by a check that panics through `panic`, or the same op unguarded.
  const guarded = (fail, panic, op) =>
    "\ndefine internal i32 @h(i32 %a) {\nentry:\n  %0 = icmp eq i32 %a, 0\n" +
    `  br i1 %0, label %${fail}, label %ok\n\nok:\n  %1 = ${op} i32 7, %a\n  ret i32 %1\n\n` +
    `${fail}:\n  call void @${panic}(i32 0)\n  unreachable\n}\n`
  const unguarded = (op) =>
    `\ndefine internal i32 @h(i32 %a) {\nentry:\n  %0 = ${op} i32 7, %a\n  ret i32 %0\n}\n`
  const keep = { checked: true, kind: "mul", on: "w" }
  // Code after the join's store into `s`: a store of `n` over it, the same
  // store on one side of an `if`, or a call that takes `s`'s address.
  const overwrite = "  %90 = load i32, i32* %v.addr, align 4\n  store i32 %90, i32* %s.addr, align 4\n"
  const sometimes =
    "  %90 = load i1, i1* %d.addr, align 1\n  br i1 %90, label %if.then, label %if.end\n\nif.then:\n" +
    `${overwrite.replace(/%90/g, "%91")}  br label %if.end\n\nif.end:\n`
  const escapeCall = "  call void @w(i32* %s.addr)\n"
  // `s = 3` on one side of an `if`, and a store of 0 into `v` before the join.
  const sometimesThree = sometimes.replace(
    overwrite.replace(/%90/g, "%91"),
    "  store i32 3, i32* %s.addr, align 4\n"
  )
  const zeroV = "  store i32 0, i32* %v.addr, align 4\n"
  const cases = [
    [fn([keep, { checked: true }]), fn([keep, { checked: false }]), true, "a dropped add on the join"],
    [
      fn([keep, { checked: true, kind: "sub", swap: true }]),
      fn([keep, { checked: false, kind: "sub", swap: true }]),
      true,
      "a dropped sub with the join on its right",
    ],
    [
      fn([keep, { checked: true, on: "v" }]),
      fn([keep, { checked: false, on: "v" }]),
      false,
      "a dropped add on a slot no join fills",
    ],
    [
      fn([keep, { checked: true }], { join: "merge" }),
      fn([keep, { checked: false }], { join: "merge" }),
      false,
      "a dropped add on a phi in a block not named cond.end",
    ],
    [
      fn([keep, { checked: true }], { late: true }),
      fn([keep, { checked: false }], { late: true }),
      false,
      "a dropped add on a phi that does not open its block",
    ],
    [
      fn([keep, { checked: true, on: "op" }]),
      fn([keep, { checked: false, on: "op" }]),
      true,
      "a dropped add on an op on the join",
    ],
    [
      fn([keep, { checked: true, kind: "sub", neg: true }]),
      fn([keep, { checked: false, kind: "sub", neg: true }]),
      true,
      "a dropped negation of the join",
    ],
    [
      fn([keep, { checked: true, on: "s" }]),
      fn([keep, { checked: false, on: "s" }]),
      true,
      "a dropped add on a slot the join was stored into",
    ],
    [
      fn([keep, { checked: true, on: "call" }]),
      fn([keep, { checked: false, on: "call" }]),
      true,
      "a dropped add on a call that returns a join",
    ],
    [
      fn([keep, { checked: true, on: "call" }], { g: "constant" }),
      fn([keep, { checked: false, on: "call" }], { g: "constant" }),
      false,
      "a dropped add on a call that returns a constant",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { loop: true }),
      fn([keep, { checked: false, on: "s" }], { loop: true }),
      false,
      "a dropped add on a slot only loop-carried from the join (`let i = c ? 0 : n; while (...) { i = i + k }`)",
    ],
    ...[
      ["3", "a constant"],
      ["%1", "the join"],
    ].map(([back, what]) => [
      fn([keep, { checked: true, on: "s" }], { loop: true, back }),
      fn([keep, { checked: false, on: "s" }], { loop: true, back }),
      false,
      `a dropped add on a slot a loop stores ${what} back into`,
    ]),
    [
      fn([keep, { checked: true }], { loop: true }),
      fn([keep, { checked: false }], { loop: true }),
      true,
      "a dropped add on the join itself, inside a loop",
    ],
    [
      fn([keep, { checked: true }]),
      fn([keep, { checked: false }]).replace("[ 7, %cond.false ]", "[ 8, %cond.false ]"),
      false,
      "a dropped add on the join beside a changed value",
    ],
    [
      fn([keep, { checked: true }]) + guarded("div.fail", "nish_panic_div", "sdiv"),
      fn([keep, { checked: false }]) + unguarded("sdiv"),
      false,
      "a dropped add on the join beside a dropped division check",
    ],
    [
      fn([keep, { checked: true }]) + guarded("idx.fail", "nish_panic_index", "add"),
      fn([keep, { checked: false }]) + unguarded("add"),
      false,
      "a dropped add on the join beside a dropped bounds check",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { before: "  store i32 0, i32* %s.addr, align 4\n" }),
      fn([keep, { checked: false, on: "s" }], { before: "  store i32 0, i32* %s.addr, align 4\n" }),
      true,
      "a dropped add on a slot the join's store overwrites a constant in",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { after: { code: overwrite } }),
      fn([keep, { checked: false, on: "s" }], { after: { code: overwrite } }),
      false,
      "a dropped add on a slot a later store overwrites (`let s = c ? 5 : 7; s = n; s + 9`)",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { after: { block: "if.end", code: sometimes } }),
      fn([keep, { checked: false, on: "s" }], { after: { block: "if.end", code: sometimes } }),
      false,
      "a dropped add on a slot a store on one path overwrites (`if (d) { s = n }`)",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { after: { code: escapeCall } }),
      fn([keep, { checked: false, on: "s" }], { after: { code: escapeCall } }),
      false,
      "a dropped add on a slot whose address is passed to a call",
    ],
    [
      fn([keep, { checked: true, on: "call" }], { g: "mixed" }),
      fn([keep, { checked: false, on: "call" }], { g: "mixed" }),
      false,
      "a dropped add on a call with one `ret` of a join and one of a constant",
    ],
    [
      fn([keep, { checked: true, on: "arg" }], { g: "arg" }),
      fn([keep, { checked: false, on: "arg" }], { g: "arg" }),
      false,
      "a dropped add on a call passed the join that returns its parameter",
    ],
    [
      fn([keep, { checked: true, on: "sum" }]),
      fn([keep, { checked: false, on: "sum" }]),
      false,
      "a dropped add on a sum of the join and a local no join fills",
    ],
    [
      fn([keep, { checked: true, on: "s" }], { after: { block: "if.end", code: sometimesThree } }),
      fn([keep, { checked: false, on: "s" }], { after: { block: "if.end", code: sometimesThree } }),
      true,
      "a dropped add on a slot a constant store on one path overwrites (`if (d) { s = 3 }`)",
    ],
    [
      fn([keep, { checked: true, on: "v" }], { before: zeroV }),
      fn([keep, { checked: false, on: "v" }], { before: zeroV }),
      false,
      "a dropped add on a slot only a constant fills",
    ],
    [
      fn([keep, { checked: true, on: "fixed" }]),
      fn([keep, { checked: false, on: "fixed" }]),
      true,
      "a dropped add on a sum of the join and a value held to one (`0 - -1`)",
    ],
    ...["tail call i32 @u()", "atomicrmw add i32* @gg, i32 1 seq_cst"].map((op) => [
      fn([keep, { checked: true, on: "fixed" }], { fixed: op }),
      fn([keep, { checked: false, on: "fixed" }], { fixed: op }),
      false,
      `a dropped add on a sum of the join and a \`${op.startsWith("tail") ? "tail call" : "atomicrmw"}\` with no local operand`,
    ]),
    [
      fn([keep, { checked: true, on: "s" }], { param: true }),
      fn([keep, { checked: false, on: "s" }], { param: true }),
      false,
      "a dropped add on a pointer parameter the join was stored through",
    ],
    [
      fn([keep, { checked: true, on: "stepped" }]),
      fn([keep, { checked: false, on: "stepped" }]),
      false,
      "a dropped add on a sum of the join and an op on a local no join fills",
    ],
    [
      fn([keep, { checked: true }, { checked: true, on: "prev" }]),
      fn([keep, { checked: true }, { checked: false, on: "prev" }]),
      true,
      "a dropped add on the answer of a checked add on the join",
    ],
    [
      fn([keep, { checked: true, on: "v" }, { checked: true, on: "prev" }]),
      fn([keep, { checked: true, on: "v" }, { checked: false, on: "prev" }]),
      false,
      "a dropped add on the answer of a checked add on a local no join fills",
    ],
    [fn([keep, { checked: true }]), fn([keep, { checked: true }]), false, "no check dropped"],
    [fn([keep, { checked: false }]), fn([keep, { checked: true }]), false, "a check added"],
    [
      fn([{ checked: true }]),
      fn([{ checked: false }]),
      false,
      "the last check and its ovf.fail block dropped",
    ],
  ]
  for (const [reference, candidate, want, what] of cases) {
    if (onlyDropsHullChecks(reference, candidate) !== want) {
      return `onlyDropsHullChecks is ${!want} for ${what}`
    }
  }
  // The program list: a listed reference explains its dropped checks and
  // nothing else, and an unlisted one explains nothing.
  const argRef = fn([keep, { checked: true, on: "arg" }], { g: "arg" })
  const argCand = fn([keep, { checked: false, on: "arg" }], { g: "arg" })
  const listed = new Map([[crypto.createHash("sha256").update(argRef).digest("hex"), "fabricated"]])
  const listCases = [
    [argCand, true, "a listed program's dropped add on a call passed the join"],
    [
      argCand.replace("[ 5, %cond.true ]", "[ 6, %cond.true ]"),
      false,
      "a listed program beside a changed value",
    ],
    [argRef, false, "a listed program with no check dropped"],
  ]
  for (const [candidate, want, what] of listCases) {
    if (onlyDropsArgumentHullChecks(argRef, candidate, listed) !== want) {
      return `onlyDropsArgumentHullChecks is ${!want} for ${what}`
    }
  }
  if (onlyDropsArgumentHullChecks(argRef, argCand)) {
    return "onlyDropsArgumentHullChecks is true for a program ARGUMENT_HULL_PROGRAMS does not list"
  }
  return null
}

/**
 * The loop-guard predicate on a hand-built loop body: the guarded add with its
 * flag is the checked add, and a guard that changes anything else is not.
 */
const guardsFailure = () => {
  const fn = (pre, body, tail) =>
    `define internal i32 @f(i32* %p) {\nentry:\n  %0 = load i32, i32* %p\n${pre}  br label %body\n\nbody:\n${body}${tail}}\n`
  const flag =
    "  %1 = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 5)\n  %2 = extractvalue { i32, i1 } %1, 1\n"
  const checked = (n) =>
    `  %${n} = call { i32, i1 } @llvm.sadd.with.overflow.i32(i32 %0, i32 1)\n  %${n + 1} = extractvalue { i32, i1 } %${n}, 0\n  %${n + 2} = extractvalue { i32, i1 } %${n}, 1\n  br i1 %${n + 2}, label %ovf.fail, label %ovf.ok\n\novf.ok:\n`
  const guarded = (add) =>
    `  br i1 %2, label %add.checked, label %add.nsw\n\nadd.nsw:\n  %3 = ${add} i32 %0, 1\n  br label %add.join\n\nadd.checked:\n${checked(4)}  br label %add.join\n\nadd.join:\n  %7 = phi i32 [ %3, %add.nsw ], [ %5, %ovf.ok ]\n`
  const fail = (from) => `\novf.fail:\n  %f = phi i32 [ 0, %${from} ]\n  unreachable\n`
  const reference = fn("", checked(1), `  ret i32 %2\n${fail("body")}`)
  const cases = [
    [fn(flag, guarded("add nsw"), `  ret i32 %7\n${fail("add.checked")}`), true, "a guarded add"],
    [
      fn(flag, guarded("sub nsw"), `  ret i32 %7\n${fail("add.checked")}`),
      false,
      "a guard whose fast add differs",
    ],
    [
      fn(flag, guarded("add nsw"), `  ret i32 %3\n${fail("add.checked")}`),
      false,
      "a guard whose result is the fast add",
    ],
    [
      fn(flag, guarded("add nsw"), `  ret i32 %7\n${fail("add.checked")}  ret i32 0\n`),
      false,
      "a guard and a line more",
    ],
    [reference, false, "no guard"],
  ]
  for (const [candidate, want, what] of cases) {
    if (onlyAddsLoopGuards(reference, candidate) !== want) {
      return `onlyAddsLoopGuards is ${!want} for ${what}`
    }
  }
  return null
}

/**
 * `onlyAddsArenaScopes` over fabricated modules: `@f` leaves by two returns
 * and `@g` by one, and `scoped` gives `@f` its scope. Each near miss breaks
 * one thing the predicate follows. Answers the first case that comes out
 * wrong, or null.
 */
const arenaScopesFailure = () => {
  const mark = "  %arena.mark = call i64 @nish_arena_mark()\n"
  const release = "  call void @nish_arena_release(i64 %arena.mark)\n"
  const declareMark = "declare noundef i64 @nish_arena_mark() #1\n"
  const declareRelease = "declare void @nish_arena_release(i64 noundef) #1\n"
  const f = (open, first, second, type = "i32") =>
    `define ${type} @f(i1 %c) #0 {\nentry:\n  %v.addr = alloca i32, align 4\n${open}  br i1 %c, label %a, label %b\n\na:\n  call void @use()\n${first}  ret ${type} 0\n\nb:\n${second}  ret ${type} 1\n}\n`
  const g = (open = "", close = "") =>
    `define void @g() #0 {\nentry:\n${open}  call void @use()\n${close}  ret void\n}\n`
  const declares = `declare void @use() #1\n${declareMark}${declareRelease}`
  const reference = `${f("", "", "")}${g()}declare void @use() #1\n`
  const scoped = `${f(mark, release, release)}${g()}${declares}`
  // A module that has the two `declare` lines already, for `@g`'s own scope.
  const declared = `${f("", "", "")}${g(mark, release)}${declares}`
  const cases = [
    [reference, scoped, true, "a scope released at every return"],
    [declared, `${f(mark, release, release)}${g(mark, release)}${declares}`, true, "a second scope"],
    [declared, declared, false, "no scope added"],
    [reference, `${f("", "", "")}${g()}${declares}`, false, "the `declare` lines alone"],
    [scoped, reference, false, "a scope dropped"],
    [reference, `${f(mark, "", "")}${g()}${declares}`, false, "a mark without its release"],
    [reference, `${f("", release, release)}${g()}${declares}`, false, "a release without its mark"],
    [reference, `${f(mark, release, "")}${g()}${declares}`, false, "a return that does not release"],
    [
      reference,
      `${f(mark, release + release, release)}${g()}${declares}`,
      false,
      "a return that releases twice",
    ],
    [
      reference,
      scoped.replace("(i64 %arena.mark)", "(i64 %arena.mark.1)"),
      false,
      "a release naming another mark",
    ],
    [reference, scoped.replace(mark, "  call void @use()\n"), false, "another line in the mark's place"],
    [reference, scoped.replace("(i64 %arena.mark)", "(i64 0)"), false, "a release naming no mark"],
    [
      reference,
      `${f(mark, "", "")}${g("", release)}${declares}`,
      false,
      "a release in another function than its mark",
    ],
    [declared, `${f(mark, release, release)}${g()}${declares}`, false, "a scope moved to another function"],
    [
      reference,
      scoped.replace(`  call void @use()\n${release}`, `${release}  call void @use()\n`),
      false,
      "a release ahead of the function's last call",
    ],
    [reference, `${f("", mark + release, release)}${g()}${declares}`, false, "a mark in a later block"],
    [
      reference,
      scoped.replace(`${mark}  br i1 %c, label %a, label %b\n`, `  br i1 %c, label %a, label %b\n${mark}`),
      false,
      "a mark below the entry block's first line",
    ],
    [
      `${f("", "", "", "i8*")}${g()}declare void @use() #1\n`,
      `${f(mark, release, release, "i8*")}${g()}${declares}`,
      false,
      "a scope around a returned pointer",
    ],
    [
      reference.replaceAll(/ret i32 \d/g, "unreachable"),
      `${f(mark, "", "")}${g()}${declares}`.replaceAll(/ret i32 \d/g, "unreachable"),
      false,
      "a mark in a function that never returns",
    ],
    [reference, scoped.replace("ret i32 1", "ret i32 2"), false, "a scope beside a changed line"],
    [reference, `${scoped}declare void @more() #1\n`, false, "a scope beside an added line"],
    [reference, scoped.replace("  call void @use()\n", ""), false, "a scope beside a dropped line"],
    [reference, scoped.replace(declareMark, ""), false, "a scope whose mark is not declared"],
    [reference, scoped.replace(declareRelease, ""), false, "a scope whose release is not declared"],
    [reference, scoped.replace(declareMark, declareMark + declareMark), false, "a `declare` written twice"],
    [
      reference,
      scoped.replace(declareMark, declareMark.replace("i64", "i32")),
      false,
      "a `declare` of another type",
    ],
    [
      reference,
      scoped.replace(declareRelease, declareRelease.replace("i64 noundef", "i64 noundef, i64")),
      false,
      "a `declare` taking more",
    ],
  ]
  for (const [from, to, want, what] of cases) {
    if (onlyAddsArenaScopes(from, to) !== want) {
      return `onlyAddsArenaScopes is ${!want} for ${what}`
    }
  }
  return null
}

/** The declarations no difference in a run used, each of which fails it. */
const staleDeclarations = (declarations, used) => declarations.filter((d) => !used.has(d))

/**
 * The declarations whose `changelog` words neither `CHANGELOG.md`'s text nor
 * the pending notes carry, judged by `tests/nish-cmp.js`'s own `isNamed`, so
 * the two lists are held to one rule.
 */
const unnamedDeclarations = (declarations, changelogText, pending) =>
  declarations.filter((d) => !cmp.isNamed(d.changelog, changelogText, pending))

/**
 * What the text of a copy of this file declares: `{ lists }`, the entries of
 * `DECLARED` and `DECLARED_CHECKS` as `{ place, changelog }` source texts, or
 * `{ error }`. A pull request's base is read rather than imported, because its
 * checkout has no `node_modules`; anything but a plain list of object literals
 * is an error, since an entry that cannot be read would look added.
 */
const declaredIn = (text) => {
  const source = ts.createSourceFile("fuzz.js", text, ts.ScriptTarget.ES2022, true, ts.ScriptKind.JS)
  const lists = {}
  for (const name of ["DECLARED", "DECLARED_CHECKS"]) {
    const list = source.statements
      .filter(ts.isVariableStatement)
      .flatMap((statement) => [...statement.declarationList.declarations])
      .find((declaration) => declaration.name.getText(source) === name)?.initializer
    if (list === undefined || !ts.isArrayLiteralExpression(list)) {
      return { error: `it has no \`const ${name} = [...]\`` }
    }
    lists[name] = []
    for (const element of list.elements) {
      if (!ts.isObjectLiteralExpression(element) || !element.properties.every(ts.isPropertyAssignment)) {
        return { error: `${name} holds an entry that is not an object of plain properties` }
      }
      const texts = new Map(
        element.properties.map((property) => [
          property.name.getText(source),
          property.initializer.getText(source).replace(/\s+/g, " "),
        ])
      )
      const changelog = texts.get("changelog")
      texts.delete("why")
      texts.delete("changelog")
      const place = [...texts].map(([key, value]) => `${key}: ${value}`).sort()
      lists[name].push({ place: place.join(", "), changelog })
    }
  }
  return { lists }
}

/**
 * The entries of `declared` (both lists, as this file holds them) that the
 * base does not have, by the two copies' texts: `{ inForce, reworded }`, or
 * `{ error, own }`, `own` when it is this copy that cannot be read. `reworded`
 * holds the added entries that only correct the `changelog` of one the base
 * has. They are in force like any added entry, so they also explain a change of
 * the same shape made here, and matching nothing does not make them stale.
 * An entry added beside the base's own corrects nothing.
 */
const addedSince = (mineText, baseText, declared) => {
  const mine = declaredIn(mineText)
  const theirs = declaredIn(baseText)
  const error = mine.error ?? theirs.error
  if (error !== undefined) {
    return { error, own: mine.error !== undefined }
  }
  const inForce = {}
  const reworded = new Set()
  for (const [name, entries] of Object.entries(declared)) {
    inForce[name] = entries.filter((entry, at) => {
      const { place, changelog } = mine.lists[name][at]
      const same = theirs.lists[name].filter((other) => other.place === place)
      if (same.some((other) => other.changelog === changelog)) {
        return false
      }
      const kept = (other) =>
        mine.lists[name].some((own) => own.place === place && own.changelog === other.changelog)
      if (same.some((other) => !kept(other))) {
        reworded.add(entry)
      }
      return true
    })
  }
  return { inForce, reworded }
}

/**
 * The entries of `entries` some module of `programs` shows between the last
 * release and the candidate: declared late, after the pull request that moved
 * the output. An entry here names no program, so each one is compared, until
 * every entry is found.
 */
const matchedByRelease = (entries, programs, release, work) => {
  const missing = new Set(entries)
  for (const file of programs) {
    if (missing.size === 0) {
      break
    }
    const result = cmp.compare(release, work, file, { sidecars: false, lines: 0 })
    for (const difference of result.differences ?? []) {
      const texts = textsOf(release, work, difference.surface)
      for (const entry of texts === null ? [] : missing) {
        if (shows(texts, entry)) {
          missing.delete(entry)
        }
      }
    }
  }
  return entries.filter((entry) => !missing.has(entry))
}

/** Whether one module's two texts show the change `entry`, of either list, declares. */
const shows = ({ seedText, headText }, entry) =>
  entry.explains === undefined
    ? groupTransitions(seedText, headText, [entry]).length > 0
    : entry.explains(seedText, headText)

/**
 * The reference and the candidate this mode compares, resolved the way
 * `tests/nish-cmp.js` resolves them — a native binary or a `.js` entry point,
 * `NISH_BOOTSTRAP` naming the seed. With no seed there is nothing to compare
 * against, and the run refuses, naming what to set: the stage0 fallback that
 * used to stand in here went with stage0 (R6).
 *
 * Returns `{ reference, candidate }` or `{ error }`.
 */
const stage1Pair = ({ reference = null, candidate = null } = {}) => {
  const referenceSpec = reference ?? cmp.seedFromEnvironment()
  if (referenceSpec === null) {
    return { error: "no reference: pass --reference <nish> or set NISH_BOOTSTRAP to a released nish" }
  }
  let candidateSpec = candidate
  if (candidateSpec === null) {
    // The seed builds HEAD, whatever the reference is, as in `tests/nish-cmp.js`.
    const built = cmp.buildCandidate(cmp.seedFromEnvironment() ?? referenceSpec)
    if (built.error !== undefined) {
      return { error: built.error }
    }
    candidateSpec = built.path
  }
  return cmp.resolvePair(referenceSpec, candidateSpec)
}

/**
 * The two texts of one module `compare` reported, or null when it is not IR
 * both compilers wrote. `compare` leaves their output in `<work>/reference`
 * and `<work>/candidate` until its next call, so the texts are read from
 * there, with each side's own root and version removed as `compare` removes
 * them.
 */
const textsOf = (pair, work, surface) => {
  if (!surface.endsWith(".ll")) {
    return null
  }
  const read = (side, compiler) => {
    const file = path.join(work, side, surface)
    return fs.existsSync(file)
      ? cmp.withoutOwnVersion(
          cmp.withoutOwnRoot(fs.readFileSync(file, "utf8"), compiler.packageRoot),
          compiler.version
        )
      : null
  }
  const seedText = read("reference", pair.reference)
  const headText = read("candidate", pair.candidate)
  return seedText !== null && headText !== null ? { seedText, headText } : null
}

/**
 * Whether every difference `compare` reported for one program is a declared
 * one, by the entries `inForce` holds. A refusal, a missing module or a file
 * that is not IR is never declared.
 *
 * Returns `{ covered, undeclared }`, as `explainDifference` does, over all of
 * the program's modules. `undeclared` is the first module's reason, and
 * `covered` still holds each entry an unexplained module shows: what else moved
 * there does not make that entry stale.
 */
const explainAll = (pair, work, differences, inForce) => {
  const covered = new Set()
  let undeclared = null
  for (const difference of differences) {
    const texts = textsOf(pair, work, difference.surface)
    if (texts === null) {
      undeclared ??= `${difference.surface}: only IR both compilers wrote can be declared`
      continue
    }
    const { seedText, headText } = texts
    const one = explainDifference(seedText, headText, inForce.DECLARED)
    const change =
      one.undeclared === null
        ? undefined
        : inForce.DECLARED_CHECKS.find((c) => c.explains(seedText, headText))
    if (change !== undefined) {
      covered.add(change)
    } else if (one.undeclared !== null) {
      undeclared ??= `${difference.surface}: ${one.undeclared}`
    }
    const shown =
      one.undeclared === null ? one.covered : groupTransitions(seedText, headText, inForce.DECLARED)
    for (const d of shown) {
      covered.add(d)
    }
  }
  return { covered, undeclared }
}

/**
 * The stage1 mode: generate `count` programs and require `IR(reference, p) ==
 * IR(candidate, p)` for each, byte for byte and module set included — the same
 * equality `tests/nish-cmp.js` asserts over the checked-in corpus, on programs
 * neither compiler has ever seen. There is no golden anywhere in this path:
 * the reference is the oracle.
 *
 * The candidate is linked once (about 15 s) and every program reuses it; the
 * programs themselves are compared one at a time, because `compare` is
 * synchronous and empties the directory it works in, so `--jobs` does not
 * apply to this mode. The sidecars are left out of the comparison: what this
 * mode is for is the emitter on shapes nobody wrote, and the WP8 generators
 * read the same checked program the corpus run already puts them through.
 *
 * Returns `{ seed, count, pair, agreed, declared, stale, files, lines,
 * disagreements }`, where `declared` counts the programs whose only
 * differences the entries in force name (all of them, or with `base` the ones
 * that tree lacks), `matched` is the entries that did (one shown beside an
 * undeclared change included), `late` the ones only the
 * comparison with `release` matched, `stale` the others,
 * `unnamed` the entries whose words the release notes do not carry (with
 * `pending`, the notes they were looked for in),
 * and a disagreement is `{ seed, verdict, detail, file }` with `file` the
 * saved reproducer. `pair === null` means a compiler was missing or would not link
 * and nothing was compared.
 */
const stage1Run = ({
  count = 20,
  seed = 1,
  depth = 3,
  reference = null,
  candidate = null,
  base = null,
  log = () => undefined,
} = {}) => {
  const nothing = (error) => ({
    seed,
    count,
    pair: null,
    error,
    agreed: 0,
    declared: 0,
    matched: [],
    late: [],
    release: null,
    stale: [],
    unnamed: [],
    pending: null,
    files: 0,
    lines: 0,
    disagreements: [],
  })
  let inForce = { DECLARED, DECLARED_CHECKS }
  let reworded = new Set()
  if (base !== null) {
    const theirs = path.join(path.resolve(base), "tests", "differential", "fuzz.js")
    if (!fs.existsSync(theirs)) {
      return nothing(`--base ${base}: it has no tests/differential/fuzz.js`)
    }
    const mine = fs.readFileSync(fileURLToPath(import.meta.url), "utf8")
    const added = addedSince(mine, fs.readFileSync(theirs, "utf8"), inForce)
    if (added.error !== undefined) {
      return nothing(`${added.own ? "tests/differential/fuzz.js" : `--base ${base}`}: ${added.error}`)
    }
    ;({ inForce, reworded } = added)
  }
  const pair = stage1Pair({ reference, candidate })
  if (pair.error !== undefined) {
    return nothing(pair.error)
  }
  // Resolved before the programs run, so a release that is not there costs no answer of theirs.
  const released = base === null ? null : cmp.seedFromEnvironment()
  const release = released === null ? null : cmp.resolvePair(released, pair.candidate.label)
  if (release?.error !== undefined) {
    return nothing(`the last release: ${release.error}`)
  }
  const dir = path.join(lib.buildDir, "fuzz")
  fs.mkdirSync(dir, { recursive: true })
  const programs = []
  const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-fuzz-ir-"))
  const disagreements = []
  const used = new Set()
  let agreed = 0
  let declared = 0
  let files = 0
  let lines = 0
  for (let i = 0; i < count; i++) {
    const s = (seed + i) >>> 0
    const file = path.join(dir, `fuzz-${s}.ts`)
    fs.writeFileSync(file, generateProgram(s, { depth }))
    programs.push(file)
    const t0 = Date.now()
    const result = cmp.compare(pair, work, file, { sidecars: false, lines: 3 })
    // A generated program carries no `.args` and stays inside the language, so
    // none of the outcomes below can happen for a benign reason: every verdict
    // other than an agreement is a failure worth saving.
    const entry = { seed: s, name: `fuzz/${s}`, verdict: "agree", detail: "", ms: Date.now() - t0, file }
    const explained =
      result.differences === undefined ? null : explainAll(pair, work, result.differences, inForce)
    for (const d of explained?.covered ?? []) {
      used.add(d)
    }
    if (explained?.undeclared === null) {
      entry.verdict = "declared"
      entry.detail = [...explained.covered]
        .map((d) => (d.function === undefined ? d.why : `@${d.function} ${d.seed} -> ${d.head}`))
        .join(", ")
      declared++
    } else if (result.differences !== undefined) {
      const first = result.differences[0]
      entry.verdict = first.surface === "exit" ? "refusal-differs" : "ir-mismatch"
      entry.detail = `${first.surface}: ${first.detail}\n${explained.undeclared}`
    } else if (result.refused !== undefined) {
      entry.verdict = "refused-by-both"
      entry.detail = result.refused
    } else {
      agreed++
      files += result.files
      lines += result.lines
    }
    if (entry.verdict !== "agree" && entry.verdict !== "declared") {
      const failFile = path.join(lib.buildDir, `fuzz-stage1-fail-${s}.ts`)
      fs.copyFileSync(file, failFile)
      entry.file = failFile
      disagreements.push(entry)
    }
    log(entry)
  }
  const every = [...inForce.DECLARED, ...inForce.DECLARED_CHECKS]
  const unmatched = staleDeclarations(every, used).filter((entry) => !reworded.has(entry))
  const late = release === null ? [] : matchedByRelease(unmatched, programs, release, work)
  fs.rmSync(work, { recursive: true, force: true })
  const changelogFile = path.join(root, "CHANGELOG.md")
  const changelogText = fs.existsSync(changelogFile) ? fs.readFileSync(changelogFile, "utf8") : ""
  const pending = every.some((d) => !changelogText.includes(d.changelog)) ? cmp.pendingNotes() : null
  const unnamed = unnamedDeclarations(every, changelogText, pending)
  return {
    seed,
    count,
    pair,
    agreed,
    declared,
    matched: every.filter((entry) => used.has(entry)),
    late,
    release: release?.reference ?? null,
    stale: unmatched.filter((entry) => !late.includes(entry)),
    unnamed,
    pending,
    files,
    lines,
    disagreements,
  }
}

/**
 * The `--emit-ts` mode: generate `count` programs and require each to print
 * and exit alike natively and under Node from what `--emit-ts` writes. Answers
 * `{ seed, count, agreed, disagreements }`, a disagreement `{ seed, verdict,
 * detail, file }` with `file` the saved reproducer.
 */
const emitTsRun = async ({ count = 20, seed = 1, depth = 3, compiler, jobs = 1, log = () => undefined }) => {
  const dir = path.join(lib.buildDir, "fuzz")
  fs.mkdirSync(dir, { recursive: true })
  const seeds = Array.from({ length: count }, (_, i) => (seed + i) >>> 0)
  const entries = await pool(seeds, jobs, async (s) => {
    const file = path.join(dir, `fuzz-${s}.ts`)
    fs.writeFileSync(file, generateProgram(s, { depth }))
    const t0 = Date.now()
    const prog = { name: `fuzz/${s}`, entry: file, args: [], argv: [], env: process.env }
    const result = await emitTsCompare(prog, compiler, path.join(path.dirname(lib.buildDir), "emit-ts-fuzz"))
    const entry = {
      seed: s,
      name: prog.name,
      verdict: result.verdict,
      detail: result.reason,
      ms: Date.now() - t0,
      file,
    }
    if (entry.verdict !== "agree") {
      const failFile = path.join(lib.buildDir, `fuzz-emit-ts-fail-${s}.ts`)
      fs.copyFileSync(file, failFile)
      entry.file = failFile
    }
    log(entry)
    return entry
  })
  const disagreements = entries.filter((e) => e.verdict !== "agree")
  return { seed, count, agreed: entries.length - disagreements.length, disagreements }
}

export { emitTsRun, generateProgram, selfCheckDeclarations, stage1Run }

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2)
  let count = 50
  let seed = (Date.now() ^ (process.pid << 8)) >>> 0
  let depth = 3
  let printOnly = false
  let reference = null
  let candidate = null
  let base = null
  let emitTs = false
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--count") {
      count = Number(argv[++i])
    } else if (argv[i] === "--seed") {
      seed = Number(argv[++i]) >>> 0
    } else if (argv[i] === "--depth") {
      depth = Number(argv[++i])
    } else if (argv[i] === "--print") {
      printOnly = true
    } else if (argv[i] === "--stage1") {
      // Accepted for the callers that still pass it: stage1 is the only mode.
    } else if (argv[i] === "--reference") {
      reference = argv[++i]
    } else if (argv[i] === "--candidate") {
      candidate = argv[++i]
    } else if (argv[i] === "--base") {
      base = argv[++i]
      if (base === undefined) {
        console.error("--base is missing its value")
        process.exit(2)
      }
    } else if (argv[i] === "--emit-ts") {
      emitTs = true
    } else if (argv[i] === "--jobs") {
      i++
    } else {
      console.error(`unknown option: ${argv[i]}`)
      process.exit(2)
    }
  }
  if (printOnly) {
    process.stdout.write(generateProgram(seed, { depth }))
    process.exit(0)
  }
  if (!lib.hasClang()) {
    console.error("clang not installed")
    process.exit(2)
  }
  if (emitTs) {
    const compiler = path.resolve(candidate ?? path.join(root, "build", "nish"))
    console.log(`fuzz: emit-ts seed=${seed} count=${count} depth=${depth} compiler=${compiler}`)
    const t0 = Date.now()
    const res = await emitTsRun({
      count,
      seed,
      depth,
      compiler,
      jobs: jobsFrom(argv),
      log: (e) =>
        console.log(
          `${e.verdict === "agree" ? "ok  " : e.verdict.toUpperCase()}  ${e.name}  ${e.ms} ms${e.detail ? `  ${e.detail}` : ""}`
        ),
    })
    console.log(
      `\nfuzz: emit-ts seed=${res.seed} count=${res.count} agree=${res.agreed} disagreements=${res.disagreements.length} (${((Date.now() - t0) / 1000).toFixed(1)} s)`
    )
    const compilerArgs = candidate === null ? "" : ` --candidate ${candidate}`
    for (const d of res.disagreements) {
      console.log(`  ${d.verdict}: seed ${d.seed} saved to ${d.file}`)
      console.log(`      ${d.detail}`)
      console.log(
        `      reproduce: node tests/differential/fuzz.js --emit-ts --seed ${d.seed} --count 1${compilerArgs}`
      )
    }
    process.exit(res.disagreements.length === 0 ? 0 : 1)
  }
  const seedName = reference ?? cmp.seedFromEnvironment() ?? "(none)"
  console.log(
    `fuzz: stage1 seed=${seed} count=${count} depth=${depth} reference=${seedName} (linking the candidate)`
  )
  const tStage1 = Date.now()
  const res = stage1Run({
    count,
    seed,
    depth,
    reference,
    candidate,
    base,
    log: (e) => {
      const tag = { agree: "ok  ", declared: "decl" }[e.verdict] ?? e.verdict.toUpperCase()
      // The detail is a bounded diff excerpt and therefore several lines;
      // indenting its continuations keeps one program to one visual block.
      const detail = e.detail ? `  ${e.detail.replace(/\n/g, "\n      ")}` : ""
      console.log(`${tag}  ${e.name}  ${e.ms} ms${detail}`)
    },
  })
  if (res.pair === null) {
    console.error(`fuzz: ${res.error}\nfuzz: nothing compared`)
    process.exit(2)
  }
  console.log(
    `\nfuzz: stage1 seed=${res.seed} count=${res.count} agree=${res.agreed} declared=${res.declared} disagreements=${res.disagreements.length} stale=${res.stale.length} (${res.files} files, ${res.lines} IR lines, ${((Date.now() - tStage1) / 1000).toFixed(1)} s, reference ${res.pair.reference.label}, candidate ${res.pair.candidate.label})`
  )
  // The pair is part of the reproduction now that it is a parameter: a
  // failure against one seed release says nothing about another, and the
  // seed a run used is the first thing somebody reading the saved program
  // will want back.
  const pairArgs = `${reference === null ? "" : ` --reference ${reference}`}${candidate === null ? "" : ` --candidate ${candidate}`}${base === null ? "" : ` --base ${base}`}`
  for (const d of res.disagreements) {
    console.log(`  ${d.verdict}: seed ${d.seed} saved to ${d.file}`)
    console.log(`      ${d.detail.replace(/\n/g, "\n      ")}`)
    console.log(`      reproduce: node tests/differential/fuzz.js --seed ${d.seed} --count 1${pairArgs}`)
  }
  for (const d of res.matched) {
    if (d.function !== undefined) {
      console.log(`  declared: @${d.function} ${d.seed} -> ${d.head} (${d.changelog}): ${d.why}`)
    }
  }
  // A `DECLARED_CHECKS` entry has no function or groups, only its changelog words.
  const whereOf = (d) =>
    d.function === undefined ? `"${d.changelog}"` : `@${d.function} ${d.seed} -> ${d.head}`
  for (const d of res.late) {
    console.log(
      `  declared late: ${whereOf(d)}: ${d.why} (differs from the last release, ${res.release.version}, and not from the base)`
    )
  }
  // A stale entry fails even a one-program reproduction that does not reach
  // it; the line says which, so it does not read as the program's own fault.
  let staleWhy = "the seed carries the change or the generator no longer reaches it"
  if (base !== null) {
    staleWhy =
      res.release === null
        ? "nothing differs from the base there, and NISH_BOOTSTRAP names no last release to look in"
        : `nothing differs there from the base or from the last release (${res.release.version})`
  }
  for (const d of res.stale) {
    console.log(`  STALE: no program differs at ${whereOf(d)}; ${staleWhy}, so the declaration goes`)
  }
  for (const d of res.unnamed) {
    console.log(
      `  FAIL neither CHANGELOG.md nor the pending release notes name this difference: the declaration asks for "${d.changelog}"`
    )
  }
  if (res.unnamed.length > 0 && res.pending?.error !== undefined) {
    console.log(`  FAIL the pending release notes could not be read: ${res.pending.error}`)
  }
  const failed = res.disagreements.length + res.stale.length + res.unnamed.length
  process.exit(failed === 0 ? 0 : 1)
}
