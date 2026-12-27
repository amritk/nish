// Self-recursive checked sums, written as one loop (issue #1582). The checker
// chose the functions and their steps (`src/features/accumulate/check.ts`); this module
// writes them.
//
//   const fib = (n: i32): i32 => {
//     if (n < 2) { return n }
//     return fib(n - 1) + fib(n - 2)
//   }
//
// becomes, in outline (`docs/IR_COOKBOOK.md` has the exact IR; an `i64` sum
// is the same code at `i64`, "Widths" below):
//
//   entry:     br label %rec.head
//   rec.head:  %n = phi i32 [ %n.in, %entry ], [ <n - 2>, <step> ]
//              %rec.room = phi i32 [ MAX, %entry ], [ <room - x>, <step> ]
//              %rec.last = phi i32 [ 0, %entry ], [ <x>, <step> ]
//              %rec.cold = phi i1 [ false, %entry ], [ <room - x borrowed>, <step> ]
//              %rec.sum = sub i32 MAX, %rec.room
//              br i1 %rec.cold, label %rec.call, label %rec.body
//   rec.body:  the body: leave for the base when n < 2, else run the step
//   (base)     ret i32 (%rec.sum + n, checked)
//   (step)     x = fib(n - 1); n' = n - 2; usub.with.overflow(%rec.room, x);
//              br label %rec.head
//   rec.call:  %rec.prev = sub i32 MAX, (%rec.last + %rec.room)
//              ret i32 (%rec.prev + (%rec.last + fib(n), checked), checked)
//
// Each parameter is a `phi` of the header, so the body reads it as before:
// a parameter is an SSA value no statement assigns. A step evaluates its `X`,
// then its arguments, the order the source evaluates them in, and loops back
// instead of calling. A base answers the sum of every `X` and its own value.
// Each step's `X` is checked when the header is entered again, and any step
// the check rejects is handed back to the recursion: `rec.call` makes that
// step's call itself.
//
// Why the result and the panic are the recursion's. Say a call takes steps
// 1..k, whose `X` values are x_1..x_k, with arguments p_1..p_k, and ends on
// the base value b. The recursion answers r_k = b and r_(j-1) = x_j + r_j, a
// checked `+` each, evaluated on the way back up, deepest first. Let
// S_j = x_1 + ... + x_j, exactly (S_0 = 0). The header's i-th entry has the
// arguments p_i and `%rec.last` = x_i (x_0 = 0); the step that led to it took
// x_i from the headroom MAX - S_(i-1) that the entry before it held.
//
// While no entry was cold, every x so far is at least 0, every S_j is exact
// and in [0, MAX], and `%rec.room` is MAX - S_i, so `%rec.sum` is S_i. The 0th
// entry is not cold, and holds MAX - S_0 = MAX. If entries 0..i-1 were not,
// the headroom h = MAX - S_(i-1) is in [0, MAX], and the step's unsigned
// `h - x_i` borrows exactly when x_i, read unsigned, is more than h: when x_i
// is negative (unsigned, 2^(w-1) or more, past MAX >= h) or when x_i >= 0 and
// S_(i-1) + x_i passes MAX. Not being cold says neither happened, and then
// `h - x_i` = MAX - S_i exactly. A cold entry's `%rec.room` is that difference
// wrapped, so its `%rec.sum` is S_i wrapped and `%rec.sum - %rec.last`, also
// wrapping, is S_(i-1) exactly: the `%rec.prev` the cold call adds.
//
// A base reached with no cold entry answers S_k + b, checked. In the
// recursion every x is at least 0, so its partial sums b, b + x_k, ...,
// b + S_k never fall below b >= MIN and never fall as they go: it overflows
// exactly when the last, b + S_k, passes MAX, which is when the loop's one
// add does. A cold i-th entry makes the recursion's i-th call, of p_i, which
// answers r_i or panics as that call does, and answers
// S_(i-1) + (x_i + r_i), each checked. The inner add is the recursion's own;
// what the recursion adds after it, x_(i-1) .. x_1, is all at least 0, so
// for the same reason it overflows exactly when that add of S_(i-1) does.
// Every one of these adds panics with `OVERFLOW_ADD`, and nothing the
// recursion does between its base and the failing add can be observed: the
// adds are all it does. Each step's `X` and arguments run where the recursion
// runs them — all but `Y` in a step `self(args) + Y`, which the recursion
// reads after its call returns and the loop reads before it goes round. That
// is one value only because `Y` is a number or a parameter, which the
// recursion cannot assign: the argument is the recorder's, in the file
// header of `src/features/accumulate/check.ts`.
//
// Widths (issue #1612). The sum is the function's return type, every value
// above is of that type, and MAX and MIN are its bounds: 2^31 - 1 and -2^31
// for `i32`, 2^63 - 1 and -2^63 for `i64`, the two types whose `+` is checked
// (`emitIntBinary`). Nothing in the argument depends on the width but these:
// a headroom in [0, MAX] is less than 2^(w-1), so a negative addend read
// unsigned at that width is past it and `llvm.usub.with.overflow` at that
// width borrows on it, as it does on an addend past the headroom, which is
// the cold test; and every add the loop and the cold call make is
// `llvm.sadd.with.overflow` at that width, the instruction the recursion's own
// `+` is, panicking with the same `OVERFLOW_ADD`.
//
// The unsigned widths have no proof here because they have no loop. Their `+`
// wraps by definition (`docs/LANGUAGE.md`, "Unsigned integers"): it is a plain
// `add`, so there is no overflow to defer and no panic to reproduce, and a
// plain `add` is what LLVM's tail-recursion elimination already folds. The
// recorder keeps them out (`hasCheckedSum` in `src/features/accumulate/check.ts`). The
// step's borrow test would not even be theirs: an unsigned addend of 2^(w-1)
// or more is an ordinary value, not a negative one.
//
// Methods (issue #1612). A method is a function whose first parameter is
// `this`, and its step `X + r.m(args)` is the call `m(r, args)`: the
// receiver is evaluated first, then the arguments, as `emitMethodCall` does,
// and loops back as the header's `this`. Nish binds every method call
// statically, so `r.m` is this body whatever `r` holds, and the loop is the
// same function called with another first argument. Fields are not
// parameters: `X` may read or write fields of `this` or of anything else,
// and it runs where the recursion runs it, before the receiver and the
// arguments, with nothing deferred past it but the checked adds, which touch
// no memory. A field is never `Y`, so nothing reads memory after the call it
// skips.
//
// What runs between the header and its test: nothing. The test comes first
// and the body's own code moves to `rec.body`, so a cold entry runs none of
// it before the call does. LLVM threads each step's edge through the header,
// so the borrow of the step's `sub` is the branch that loops: on x86 a
// `sub` and a `jae`, which fuse. A cold call may itself loop, and each cold
// entry makes one more call, never more frames than the recursion had.
//
// Rotation. Where the body's test only computes from the parameters, the
// loop is written with that test at its latch, the do-while form, so that
// nothing is left for LLVM's loop rotation to decline:
//
//   entry:          %rec.guard.0 = icmp slt i32 %n.in, 2
//                   br i1 %rec.guard.0, label %if.then.enter, label %if.end
//   if.then.enter:  the base, cloned: `%n` read as `%n.in`, the sum as 0
//   if.end:         %n.loop = phi i32 [ %n.in, %entry ], [ %n, %rec.body ]
//                   (the step, reading `%n.loop`) br label %rec.head
//   rec.body:       %0 = icmp slt i32 %n, 2   (the latch's test)
//                   br i1 %0, label %if.then, label %if.end
//
// The guard is the test's copy with the header's values read as `entry`
// passes them, so it answers what the header's first test would have. The
// first entry is never cold, and its sum is 0, so the side that leaves is
// cloned for the guard with those values put in: its checked add of 0 folds,
// where one exit shared with the latch would keep it live. The side that
// loops opens with a `phi` of each header value it reads, `entry`'s or the
// header's. Every way out answers what the unrotated loop did: the guard's
// base what the first header's would, the latch's and the cold call's as
// before. `tests/cases/fb_s2_fib_edges` pins the values at n = 0, 1, 2 and at
// the overflow edge, and its `tests/run.js` checks the shape.
//
// Arena scope (issue #1612). A function with an automatic arena scope
// (`arenaScope` in `src/analysis/attributes.ts`) marks the arena in its prologue and
// releases to the mark before every `ret`; each frame of the recursion does
// so, and frees what it allocated as it returns. The loop marks once, in
// `entry`, and releases to that mark at the end of every step, before the
// edge back into the header, before the cold call's `ret` and before a base's
// (`releaseScope`). It does so only where `releasesPerStep` holds:
//
//   - The recorder found that every argument of every step is a scalar, or a
//     parameter or `this` passed on unchanged (`passesOnlyHeld` in
//     `src/features/accumulate/check.ts`). The header's first entry holds the caller's
//     values, all older than the mark. If the i-th entry's parameters name
//     no memory, or only memory older than the mark, so do the arguments its
//     step passes, so the next entry's do. A step's `X` is a number, and so
//     is `Y`, or `Y` is a parameter. Parameters are never assigned.
//   - The facts that set `arenaScope` say no allocation the function makes is
//     stored into memory older than the call, returned, or handed to a task.
//     They are flow-insensitive, so they cover every pass of the loop.
//
// So nothing a step allocated is reachable once it ends: not through a
// parameter, not through the sum, not through older memory. The release
// frees only what the recursion's frame would have freed on its return, and
// earlier. Between a release and the next test the header runs nothing but
// its `phi`s and the sum's `sub`, so a cold entry has allocated nothing.
// Its release before the `ret` is the epilogue's, after the call returns.
// A base reached through the loop releases as it did before
// (`emitScopeExit`). A panic releases nothing, in either form.
//
// What differs is only the bump position. The recursion's i-th frame starts
// above everything frames 0..i-1 still held. The loop's i-th pass starts at
// the mark. `Arena.mark` and `Arena.used` read that position, so a function
// that may reach either (`readsArenaState`) keeps its recursion. Otherwise the
// loop peaks lower than the recursion did, which nothing observes, as it
// peaks lower on the stack.
//
// A function emitted this way may run deeper than its recursion could before
// the stack ran out, as tail-call elimination lets any loop do; nothing that
// completed before completes differently. A cycle in the call graph already
// takes `willreturn` off the function (`src/analysis/attributes.ts`), so the loop
// carries no promise to end.

import { condBranch } from "../../codegen/control"
import { Emitter } from "../../codegen/emit"
import { emitCheckedArith, OVERFLOW_ADD } from "../../codegen/ops"
import { unwrapParens } from "../../codegen/util"
import { FunctionFacts } from "../../analysis/attributes"
import { internalError } from "../../support/ice"
import { IRBlock, IRFunction, paramValue } from "../../codegen/ir"
import { Node } from "../../syntax/nodes"
import { FunctionSig, FuseRole, FunctionRole } from "../../checker/program"

/** One function's loop while its body is emitted: the header and every edge back into it. */
export class RecursionLoop {
  /** The function the loop is. */
  sig: FunctionSig
  /** The block that enters the header first: the function's own first block. */
  entry: string
  head: IRBlock
  /** The parameters' LLVM types, in order. */
  types: string[]
  /** The LLVM type of the sum: the return type, `i32` or `i64`. */
  width: string
  /** For each edge back into the header, the block it leaves, the arguments it passes and the `X` it adds. */
  edges: string[]
  args: string[][]
  addends: string[]
  /** For each edge, the headroom its step leaves and whether taking its `X` from the headroom borrowed. */
  lefts: string[]
  borrows: string[]

  constructor(sig: FunctionSig, entry: string, head: IRBlock, types: string[], width: string) {
    this.sig = sig
    this.entry = entry
    this.head = head
    this.types = types
    this.width = width
    this.edges = []
    this.args = []
    this.addends = []
    this.lefts = []
    this.borrows = []
  }
}

/**
 * Whether `sig` is emitted as a loop: the checker recorded it, and nothing
 * this emitter adds to a function is in play — no debug info or wasm panic
 * sites (both name the `+` that overflowed, which the loop no longer has), no
 * stack object or scope a loop would have to repeat. An automatic arena scope
 * is the one bracket the loop repeats, when `releasesPerStep` allows it.
 */
export const emitsAsLoop = (emitter: Emitter, sig: FunctionSig, facts: FunctionFacts): boolean => {
  if (
    emitter.program.accumulate.roleOf(sig.decl.id) !== FuseRole.AccumulateFunction ||
    !sig.definedIn(emitter.program.source) ||
    emitter.isLibraryCopy(sig) ||
    emitter.debug !== null ||
    emitter.panicSites !== null ||
    (facts.arenaScope && !releasesPerStep(emitter, sig, facts)) ||
    facts.stackLocals.length > 0 ||
    facts.scopesAnyPass()
  ) {
    return false
  }
  for (const stack of facts.stackSites) {
    if (stack) {
      return false
    }
  }
  return true
}

/**
 * Whether the loop may release `sig`'s arena scope on every turn ("Arena
 * scope" above): every step passes only values no step allocated, as the
 * recorder found (`passesOnlyHeld` in `src/features/accumulate/check.ts`), and nothing the
 * function runs reads the bump position, which a release per turn lowers
 * where the recursion's still counted the frames above.
 */
const releasesPerStep = (emitter: Emitter, sig: FunctionSig, facts: FunctionFacts): boolean =>
  emitter.program.accumulate.partnerOf(sig.decl.id) === sig.decl.id && !facts.readsArenaState

/** The name an accumulating function's parameter `name` arrives under; the header's `phi` takes the parameter's own. */
export const incomingName = (name: string): string => `${name}.in`

/**
 * Open the loop: branch from the prologue to the header and start emitting
 * there. Called once the prologue is written, before the body.
 */
export const openAccumulation = (emitter: Emitter, sig: FunctionSig): void => {
  const fn = emitter.fn
  const types: string[] = []
  for (const type of sig.paramTypes) {
    types.push(emitter.llvm(type))
  }
  // The prologue must still be one block: the header's `phi`s name it as
  // the only way in that is not a step.
  const entry = fn.currentBlock()
  if (fn.blocks.length === 0 || fn.blocks[0] !== entry) {
    process.exit(internalError(`emit: \`${sig.name}\`'s loop opens after its first block (openAccumulation)`))
  }
  const head = fn.newBlock("rec.head")
  fn.emit(`br label %${head.label}`)
  fn.placeBlock(head)
  emitter.accumulator = new RecursionLoop(sig, entry.label, head, types, emitter.llvm(sig.returnType))
}

/**
 * Close the loop once every edge back into the header is known: write the
 * header's `phi`s and its test of the last step, and the call that takes
 * over when that test fails. Where the body's test can be copied ahead of
 * the loop, the loop is written rotated ("Rotation" above).
 */
export const closeAccumulation = (emitter: Emitter, acc: RecursionLoop): void => {
  const fn = emitter.fn
  const width = acc.width
  const max = maxOf(width)
  const names = acc.sig.paramNames
  // Every value the header defines and the body may read, its type and what
  // it holds on the way in from `entry`.
  const values: string[] = []
  const types: string[] = []
  const initials: string[] = []
  const operands: string[] = []
  // Each name's incoming copy is kept whole and prefixed in a pass of its
  // own, so no pass drops a string a call made.
  const incoming: string[] = []
  for (let i = 0; i < names.length; i++) {
    const name = names[i]
    const type = i < acc.types.length ? acc.types[i] : "i32"
    values.push(paramValue(name))
    types.push(type)
    incoming.push(incomingName(name))
    operands.push(paramOperand(name, type))
  }
  for (const name of incoming) {
    initials.push(`%${name}`)
  }
  const own = ["%rec.room", "%rec.last", "%rec.cold", "%rec.sum"]
  const ownTypes = [width, width, "i1", width]
  const ownInitials = [max, "0", "false", "0"]
  for (let k = 0; k < own.length && k < ownTypes.length && k < ownInitials.length; k++) {
    const value = own[k]
    const type = ownTypes[k]
    const initial = ownInitials[k]
    values.push(value)
    types.push(type)
    initials.push(initial)
  }
  // The test comes first and the body's own code moves to `rec.body`, so a
  // cold entry runs none of it before the call does. Tested first, the borrow
  // is the hot loop's one branch per step once LLVM threads the edge through
  // the header: `sub` sets the carry `jae` reads.
  const body = acc.head.instructions
  const call = fn.newBlock("rec.call")
  const rest = fn.newBlock("rec.body")
  // The phis below name each step's block; one leaving from the header's
  // own code would now leave from `rec.body`. No step can: its tail sits
  // after the base's test or a split's branch, each a block of its own.
  for (const edge of acc.edges) {
    if (edge === acc.head.label) {
      process.exit(
        internalError(
          `emit: a step of \`${acc.sig.name}\` loops back from its own header (closeAccumulation)`
        )
      )
    }
  }
  const rotated = rotate(fn, acc, body, rest.label, values, types, initials)
  const lines: string[] = []
  for (let i = 0; i < names.length && i < values.length && i < types.length && i < initials.length; i++) {
    const value = values[i]
    const type = types[i]
    const initial = initials[i]
    const passed: string[] = []
    for (const args of acc.args) {
      if (i < args.length) {
        passed.push(args[i])
      }
    }
    lines.push(headPhi(acc, value, type, rotated ? "" : initial, passed))
  }
  lines.push(headPhi(acc, "%rec.room", width, rotated ? "" : max, acc.lefts))
  lines.push(headPhi(acc, "%rec.last", width, rotated ? "" : "0", acc.addends))
  lines.push(headPhi(acc, "%rec.cold", "i1", rotated ? "" : "false", acc.borrows))
  lines.push(`%rec.sum = sub ${width} ${max}, %rec.room`)
  acc.head.instructions = lines
  rest.instructions = body
  acc.head.instructions.push(`br i1 %rec.cold, label %${call.label}, label %${rest.label}`)
  renameEdges(fn, acc.head.label, rest.label)
  placeAfter(fn, acc.head, rest)
  fn.placeBlock(call)
  // The sum before the cold step's `X`, S_(i-1): what the header's sum, which
  // took `X` in with a wrap, was before it did. `MAX - (last + room)` is
  // `%rec.sum - %rec.last` with the same wrap; spelled this way, llc keeps the
  // rotated loop's exit add apart from this block's (`docs/perf-gaps.md`, fib).
  fn.emit(`%rec.spent = add ${width} %rec.last, %rec.room`)
  fn.emit(`%rec.prev = sub ${width} ${max}, %rec.spent`)
  const answer = fn.emitValue(`call ${width} @${acc.sig.name}(${operands.join(", ")})`)
  const total = checkedAdd(emitter, acc, "%rec.prev", checkedAdd(emitter, acc, "%rec.last", answer))
  releaseScope(emitter)
  fn.emit(`ret ${width} ${total}`)
  emitter.accumulator = null
}

/** Parameter `name` as an operand of the cold call. */
const paramOperand = (name: string, type: string): string => `${type} ${paramValue(name)}`

/** The header's `phi` named `value`: `entry` passes `initial` (none when it is empty), edge `e` passes `incoming[e]`. */
const headPhi = (
  acc: RecursionLoop,
  value: string,
  type: string,
  initial: string,
  incoming: string[]
): string => {
  const parts: string[] = []
  if (initial !== "") {
    parts.push(`[ ${initial}, %${acc.entry} ]`)
  }
  for (let e = 0; e < acc.edges.length && e < incoming.length; e++) {
    parts.push(`[ ${incoming[e]}, %${acc.edges[e]} ]`)
  }
  return `${value} = phi ${type} ${parts.join(", ")}`
}

/**
 * Write the loop rotated, when the body's test allows it ("Rotation" above):
 * `entry` runs a copy of the test, `rec.body` keeps the original as the
 * latch's, the leaving side is cloned for `entry` with its first values put
 * in, and the looping side opens with `phi`s of the header's values that it
 * reads, `entry`'s first values or the header's. Answers whether it did;
 * when it did not, nothing has changed.
 *
 * `body` is the header's code before it moves to `rest`; `values`, `types`
 * and `initials` are the header's values, their types and what `entry`
 * passes for each.
 */
const rotate = (
  fn: IRFunction,
  acc: RecursionLoop,
  body: string[],
  rest: string,
  values: string[],
  types: string[],
  initials: string[]
): boolean => {
  if (body.length === 0 || fn.blocks.length === 0) {
    return false
  }
  const entry = fn.blocks[0]
  const enter = entry.instructions.length
  if (enter === 0 || entry.instructions[enter - 1] !== `br label %${acc.head.label}`) {
    return false
  }
  const test = body[body.length - 1]
  if (!test.startsWith("br i1 ")) {
    return false
  }
  const targets = labelsOf(test)
  if (targets.length !== 2 || targets[0] === targets[1]) {
    return false
  }
  // The test may only compute: a copy that called, stored or read the loop's
  // own values would not be the same test on the way in.
  const defs: string[] = []
  for (const line of body) {
    if (
      line.indexOf("call ") >= 0 ||
      line.indexOf("store ") >= 0 ||
      line.indexOf("alloca ") >= 0 ||
      line.indexOf(" = phi ") >= 0 ||
      line.indexOf("%rec.") >= 0
    ) {
      return false
    }
    const def = definedBy(line)
    if (def !== "") {
      defs.push(def)
    }
  }
  const sides: IRBlock[][] = []
  for (const target of targets) {
    const first = blockNamed(fn, target)
    if (first === null || first === entry || first === acc.head) {
      return false
    }
    for (const line of first.instructions) {
      if (line.indexOf(" = phi ") >= 0) {
        return false
      }
    }
    sides.push(reachedFrom(fn, first, acc.head.label))
  }
  if (sides.length !== 2) {
    return false
  }
  // One side loops back and the other leaves, and they share no block: each
  // side's values have one source then, entry's test or the latch's.
  let loops = -1
  for (let s = 0; s < sides.length; s++) {
    let steps = 0
    for (const block of sides[s]) {
      if (acc.edges.indexOf(block.label) >= 0) {
        steps = steps + 1
      }
    }
    if (steps > 0) {
      if (loops >= 0) {
        return false
      }
      loops = s
    }
  }
  if (loops < 0) {
    return false
  }
  for (const block of sides[0]) {
    if (sides[1].indexOf(block) >= 0) {
      return false
    }
  }
  // No block outside the two sides may read the header's values or the
  // test's, which only the header and the latch would still define.
  for (const block of fn.blocks) {
    if (block === acc.head || sides[0].indexOf(block) >= 0 || sides[1].indexOf(block) >= 0) {
      continue
    }
    for (const line of block.instructions) {
      for (const value of values) {
        if (findValue(line, value, 0) >= 0) {
          return false
        }
      }
    }
  }
  for (const block of fn.blocks) {
    if (block === acc.head) {
      continue
    }
    for (const line of block.instructions) {
      for (const def of defs) {
        if (findValue(line, def, 0) >= 0) {
          return false
        }
      }
    }
  }
  // The leaving side, cloned for the way in: entry's values are constants
  // there (the sum is 0), so its checks fold, where a shared exit would merge
  // them with the latch's and keep every check live on the base case.
  const done = sides[1 - loops]
  if (done.length > 4) {
    return false
  }
  let size = 0
  const cloned: string[] = []
  for (const block of done) {
    cloned.push(block.label)
    size = size + block.instructions.length
  }
  if (size > 32) {
    return false
  }
  const copied: string[] = []
  for (const block of done) {
    for (const line of block.instructions) {
      if (line.indexOf(" = phi ") >= 0) {
        return false
      }
      const def = definedBy(line)
      if (def !== "") {
        copied.push(def)
      }
    }
  }
  // A pass of its own, which keeps nothing, so each terminator's labels go
  // back when the pass ends.
  for (const block of done) {
    const count = block.instructions.length
    if (count > 0) {
      for (const label of labelsOf(block.instructions[count - 1])) {
        const next = blockNamed(fn, label)
        if (next === null && !isOverflowBlock(fn, label)) {
          return false
        }
        if (next !== null && cloned.indexOf(label) < 0) {
          for (const line of next.instructions) {
            if (line.indexOf(" = phi ") >= 0) {
              return false
            }
          }
        }
      }
    }
  }
  // The guard: the test's copy, its values renamed and the header's read as
  // entry passes them.
  const guard: string[] = []
  for (const line of body) {
    let text = line
    for (let d = 0; d < defs.length; d++) {
      text = renameValue(text, defs[d], `%rec.guard.${d}`)
    }
    for (let v = 0; v < values.length && v < initials.length; v++) {
      text = renameValue(text, values[v], initials[v])
    }
    guard.push(text)
  }
  const clones: IRBlock[] = []
  for (const label of cloned) {
    clones.push(fn.newBlock(`${label}.enter`))
  }
  for (let b = 0; b < done.length && b < clones.length; b++) {
    const original = done[b]
    const clone = clones[b]
    const lines: string[] = []
    for (const line of original.instructions) {
      let text = line
      for (let d = 0; d < copied.length; d++) {
        text = renameValue(text, copied[d], `%rec.enter.${d}`)
      }
      for (let v = 0; v < values.length && v < initials.length; v++) {
        text = renameValue(text, values[v], initials[v])
      }
      lines.push(text)
    }
    const count = lines.length
    if (count > 0) {
      let last = lines[count - 1]
      for (let c = 0; c < cloned.length && c < clones.length; c++) {
        last = renameLabel(last, cloned[c], clones[c].label)
      }
      lines[count - 1] = last
    }
    clone.instructions = lines
    const edges = fn.overflowEdges.length
    for (let k = 0; k < edges && k < fn.overflowOwners.length && k < fn.overflowCodes.length; k++) {
      const owner = fn.overflowOwners[k]
      const code = fn.overflowCodes[k]
      if (fn.overflowEdges[k] === original.label) {
        fn.overflowEdges.push(clone.label)
        fn.overflowOwners.push(owner)
        fn.overflowCodes.push(code)
      }
    }
  }
  const target = targets[1 - loops]
  let last = guard[guard.length - 1]
  if (clones.length > 0) {
    last = renameLabel(last, target, clones[0].label)
  }
  guard[guard.length - 1] = last
  entry.instructions.pop()
  for (const line of guard) {
    entry.instructions.push(line)
  }
  let anchor = done[done.length - 1]
  for (const clone of clones) {
    placeAfter(fn, anchor, clone)
    anchor = clone
  }
  openSide(acc, sides[loops], ".loop", rest, values, types, initials)
  return true
}

/** Whether `label` names one of `fn`'s overflow blocks, written after the body. */
const isOverflowBlock = (fn: IRFunction, label: string): boolean => {
  for (const block of fn.overflowFails) {
    if (block.label === label) {
      return true
    }
  }
  return false
}

/** `line` with every branch to `%from` written to `%to`. */
const renameLabel = (line: string, from: string, to: string): string =>
  renameValue(line, `label %${from}`, `label %${to}`)

/**
 * Open the looping side of the test: each header value it reads becomes a
 * `phi` at its first block, `entry`'s value or the header's, and its code
 * and the step edges read that `phi` instead.
 */
const openSide = (
  acc: RecursionLoop,
  side: IRBlock[],
  suffix: string,
  rest: string,
  values: string[],
  types: string[],
  initials: string[]
): void => {
  if (side.length === 0) {
    return
  }
  const phis: string[] = []
  for (let v = 0; v < values.length && v < types.length && v < initials.length; v++) {
    const value = values[v]
    const type = types[v]
    const initial = initials[v]
    const renamed = `${value}${suffix}`
    let read = false
    for (const block of side) {
      const lines: string[] = []
      for (const line of block.instructions) {
        const text = renameValue(line, value, renamed)
        if (text !== line) {
          read = true
        }
        lines.push(text)
      }
      block.instructions = lines
    }
    read = renameAll(acc.addends, value, renamed) || read
    read = renameAll(acc.lefts, value, renamed) || read
    read = renameAll(acc.borrows, value, renamed) || read
    for (const args of acc.args) {
      read = renameAll(args, value, renamed) || read
    }
    if (read) {
      phis.push(`${renamed} = phi ${type} [ ${initial}, %${acc.entry} ], [ ${value}, %${rest} ]`)
    }
  }
  const first = side[0]
  for (const line of first.instructions) {
    phis.push(line)
  }
  first.instructions = phis
}

/** Replace every `values` entry that is `from` with `to`; answers whether one was. */
const renameAll = (values: string[], from: string, to: string): boolean => {
  let any = false
  for (let k = 0; k < values.length; k++) {
    if (values[k] === from) {
      values[k] = to
      any = true
    }
  }
  return any
}

/** The blocks reached from `first` by branches that do not pass the block `stop`, `first` first. */
const reachedFrom = (fn: IRFunction, first: IRBlock, stop: string): IRBlock[] => {
  const reached: IRBlock[] = [first]
  let k = 0
  while (k < reached.length) {
    const block = reached[k]
    const count = block.instructions.length
    if (count > 0) {
      // Read in place, not through `labelsOf`: this pass keeps what it
      // reaches, so a label list it made would stay behind.
      const line = block.instructions[count - 1]
      let at = line.indexOf(LABEL_MARK)
      while (at >= 0) {
        const from = at + LABEL_MARK.length
        const end = nameEnd(line, from)
        const next = blockAt(fn, line, from, end)
        if (next !== null && next.label !== stop && reached.indexOf(next) < 0) {
          reached.push(next)
        }
        at = line.indexOf(LABEL_MARK, end)
      }
    }
    k = k + 1
  }
  return reached
}

/** The placed block labelled `label`, or null: an overflow block is written after the body. */
const blockNamed = (fn: IRFunction, label: string): IRBlock | null => {
  for (const block of fn.blocks) {
    if (block.label === label) {
      return block
    }
  }
  return null
}

/** What comes before each label a terminator names. */
const LABEL_MARK: string = "label %"

/** Where the value name starting at `from` in `line` ends. */
const nameEnd = (line: string, from: number): number => {
  let end = from
  while (end >= 0 && end < line.length && continuesName(line.charCodeAt(end))) {
    end = end + 1
  }
  return end
}

/** The placed block whose label `line` holds from `from` to `end`, or null. */
const blockAt = (fn: IRFunction, line: string, from: number, end: number): IRBlock | null => {
  for (const block of fn.blocks) {
    if (block.label.length === end - from && line.indexOf(block.label, from) === from) {
      return block
    }
  }
  return null
}

/** The labels a terminator names, in order. */
const labelsOf = (line: string): string[] => {
  const labels: string[] = []
  let at = line.indexOf(LABEL_MARK)
  while (at >= 0) {
    const from = at + LABEL_MARK.length
    const end = nameEnd(line, from)
    if (from >= 0 && from <= line.length && end >= 0 && end <= line.length && from <= end) {
      labels.push(line.substring(from, end))
    }
    at = line.indexOf(LABEL_MARK, end)
  }
  return labels
}

/** The value a line defines (`%x` of `%x = ...`), or "" for none. */
const definedBy = (line: string): string => {
  const at = line.indexOf(" = ")
  if (!line.startsWith("%") || at < 0) {
    return ""
  }
  return line.substring(0, at)
}

/** Whether `code` continues an LLVM value name: a letter, a digit, `_` or `.`. */
const continuesName = (code: number): boolean =>
  (code >= 48 && code <= 57) ||
  (code >= 65 && code <= 90) ||
  (code >= 97 && code <= 122) ||
  code === 95 ||
  code === 46

/** Where `value` (`%name`) is next used whole in `line` from `from`, or -1: `%n` is not in `%n.in` or `%n2`. */
const findValue = (line: string, value: string, from: number): number => {
  let at = line.indexOf(value, from)
  while (at >= 0) {
    const end = at + value.length
    if (end >= line.length || !continuesName(line.charCodeAt(end))) {
      return at
    }
    at = line.indexOf(value, end)
  }
  return -1
}

/** `line` with every whole use of `from` written as `to`. */
const renameValue = (line: string, from: string, to: string): string => {
  const parts: string[] = []
  let done = 0
  let at = findValue(line, from, 0)
  while (at >= 0) {
    // `findValue` answers from `done` on, so this always holds.
    if (done >= 0 && done <= line.length && at >= 0 && at <= line.length && done <= at) {
      parts.push(line.substring(done, at))
    }
    parts.push(to)
    done = at + from.length
    at = findValue(line, from, done)
  }
  parts.push(line.substring(done))
  return parts.join("")
}

/**
 * Put `block` right after `anchor` in `fn`: the code moved into it numbered
 * its unnamed values before every block that follows, and LLVM reads them in
 * the order they are written.
 */
const placeAfter = (fn: IRFunction, anchor: IRBlock, block: IRBlock): void => {
  const placed: IRBlock[] = []
  for (const each of fn.blocks) {
    placed.push(each)
    if (each === anchor) {
      placed.push(block)
    }
  }
  fn.blocks = placed
}

/** Point every `phi` edge from `from` at `to` instead, in every block but the header and in the overflow blocks still to be written. */
const renameEdges = (fn: IRFunction, from: string, to: string): void => {
  for (const block of fn.blocks) {
    if (block.label !== from) {
      renamePhiEdges(block, from, to)
    }
  }
  renameOverflowEdges(fn, from, to)
}

/** The header's branch to an overflow block now leaves from `to`: the block's `phi` of codes, written last, must say so. */
const renameOverflowEdges = (fn: IRFunction, from: string, to: string): void => {
  let k = 0
  while (k < fn.overflowEdges.length) {
    if (fn.overflowEdges[k] === from) {
      fn.overflowEdges[k] = to
    }
    k = k + 1
  }
}

/** Point `block`'s `phi` edges from `from` at `to`. */
const renamePhiEdges = (block: IRBlock, from: string, to: string): void => {
  const old = `, %${from} ]`
  const updated: string[] = []
  for (const line of block.instructions) {
    let text = line
    if (text.indexOf(" = phi ") >= 0) {
      const parts: string[] = []
      let at = text.indexOf(old)
      while (at >= 0 && at <= text.length) {
        parts.push(text.substring(0, at))
        parts.push(`, %${to} ]`)
        text = text.substring(at + old.length)
        at = text.indexOf(old)
      }
      parts.push(text)
      text = parts.join("")
    }
    updated.push(text)
  }
  block.instructions = updated
}

/** The value of a `return` in an accumulating function: a step, a split between tails, or a base. */
export const emitAccumulateTail = (emitter: Emitter, acc: RecursionLoop, value: Node): void => {
  const inner = unwrapParens(value)
  const role = emitter.program.accumulate.roleOf(inner.id)
  if (role === FuseRole.AccumulateSplit) {
    const fn = emitter.fn
    const whenTrue = fn.newBlock("rec.true")
    const whenFalse = fn.newBlock("rec.false")
    condBranch(emitter, emitter.emitExpression(inner.children[0]), whenTrue, whenFalse)
    fn.placeBlock(whenTrue)
    emitAccumulateTail(emitter, acc, inner.children[1])
    fn.placeBlock(whenFalse)
    emitAccumulateTail(emitter, acc, inner.children[2])
  } else if (role === FuseRole.AccumulateStep) {
    emitStep(emitter, acc, inner)
  } else {
    const total = checkedAdd(emitter, acc, "%rec.sum", emitter.emitExpression(value))
    emitter.emitScopeExit()
    emitter.fn.emit(`ret ${acc.width} ${total}`)
  }
}

/**
 * `X + self(args)` or `self(args) + Y`: `X`, the arguments, then `Y`, as the
 * call would, and back to the header, which tests what this step added.
 */
const emitStep = (emitter: Emitter, acc: RecursionLoop, step: Node): void => {
  const fn = emitter.fn
  const partner = emitter.program.accumulate.partnerOf(step.id)
  const callFirst = step.children[0].id === partner
  const call = callFirst ? step.children[0] : step.children[1]
  const other = callFirst ? step.children[1] : step.children[0]
  let x = ""
  if (!callFirst) {
    x = emitter.emitExpression(other)
  }
  // A method's self call passes its receiver first, as `emitMethodCall` does:
  // the receiver is the loop's `this`.
  const args: string[] = []
  let first = 0
  if (acc.sig.role === FunctionRole.Method) {
    args.push(emitter.emitExpression(call.children[0].children[0]))
    first = 1
  }
  const written = call.children[1].children
  for (let i = 0; i < written.length; i++) {
    args.push(emitter.emitArgument(written[i], acc.sig, i + first))
  }
  if (callFirst) {
    x = emitter.emitExpression(other)
  }
  // Take `X` from the headroom: the borrow is the cold test ("Why the result
  // and the panic are the recursion's" above).
  const w = acc.width
  const usub = `llvm.usub.with.overflow.${w}`
  emitter.declare(`declare { ${w}, i1 } @${usub}(${w}, ${w})`)
  const pair = fn.emitValue(`call { ${w}, i1 } @${usub}(${w} %rec.room, ${w} ${x})`)
  const left = fn.emitValue(`extractvalue { ${w}, i1 } ${pair}, 0`)
  const borrow = fn.emitValue(`extractvalue { ${w}, i1 } ${pair}, 1`)
  releaseScope(emitter)
  acc.edges.push(fn.currentBlock().label)
  acc.args.push(args)
  acc.addends.push(x)
  acc.lefts.push(left)
  acc.borrows.push(borrow)
  fn.emit(`br label %${acc.head.label}`)
}

/** The largest value of the loop's width, `i32` or `i64`: the headroom of an empty sum. */
const maxOf = (width: string): string => (width === "i64" ? "9223372036854775807" : "2147483647")

/** `a + b` at the loop's width, panicking with `OVERFLOW_ADD` as the checked `+` does: never `nsw`, whatever the step's proofs say. */
const checkedAdd = (emitter: Emitter, acc: RecursionLoop, a: string, b: string): string =>
  emitCheckedArith(emitter, "add", acc.width, a, b, OVERFLOW_ADD)

/**
 * Release the function's automatic arena scope back to the mark its prologue
 * took, when it has one: at the end of every step, before the edge back into
 * the header, and before the cold call's `ret`, as the epilogue of every frame
 * of the recursion does ("Arena scope" above).
 */
const releaseScope = (emitter: Emitter): void => {
  if (emitter.current.arenaScope) {
    emitter.fn.emit(`call void ${emitter.useRuntime("nish_arena_release")}(i64 %arena.mark)`)
  }
}
