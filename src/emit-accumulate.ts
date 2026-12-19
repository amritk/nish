// Self-recursive checked sums, written as one loop (issue #1582). The checker
// chose the functions and their steps (`src/accumulate.ts`); this module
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
//   rec.call:  %rec.prev = sub i32 %rec.sum, %rec.last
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
// header of `src/accumulate.ts`.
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
// recorder keeps them out (`hasCheckedSum` in `src/accumulate.ts`). The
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
// Arena scope (issue #1612). A function with an automatic arena scope
// (`arenaScope` in `src/attributes.ts`) marks the arena in its prologue and
// releases to the mark before every `ret`; each frame of the recursion does
// so, and frees what it allocated as it returns. The loop marks once, in
// `entry`, and releases to that mark at the end of every step, before the
// edge back into the header, before the cold call's `ret` and before a base's
// (`releaseScope`). It does so only where `releasesPerStep` holds:
//
//   - The recorder found that every argument of every step is a scalar, or a
//     parameter or `this` passed on unchanged (`passesOnlyHeld` in
//     `src/accumulate.ts`). The header's first entry holds the caller's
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
// takes `willreturn` off the function (`src/attributes.ts`), so the loop
// carries no promise to end.

import { condBranch } from "./emit-control"
import { Emitter } from "./emit"
import { emitCheckedArith, OVERFLOW_ADD } from "./emit-ops"
import { unwrapParens } from "./emit-util"
import { FunctionFacts } from "./attributes"
import { internalError } from "./ice"
import { IRBlock, IRFunction, paramValue } from "./ir"
import { Node } from "./nodes"
import { ACC_FUNCTION, ACC_SPLIT, ACC_STEP, FunctionSig, ROLE_METHOD } from "./program"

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
    emitter.program.accumulate.roleOf(sig.decl.id) !== ACC_FUNCTION ||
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
 * recorder found (`passesOnlyHeld` in `src/accumulate.ts`), and nothing the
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
 * over when that test fails.
 */
export const closeAccumulation = (emitter: Emitter, acc: RecursionLoop): void => {
  const fn = emitter.fn
  const lines: string[] = []
  const operands: string[] = []
  const names = acc.sig.paramNames
  for (let i = 0; i < names.length; i++) {
    const name = names[i]
    const type = i < acc.types.length ? acc.types[i] : "i32"
    const passed: string[] = []
    for (const args of acc.args) {
      if (i < args.length) {
        passed.push(args[i])
      }
    }
    lines.push(paramPhi(acc, name, type, passed))
    operands.push(paramOperand(name, type))
  }
  const width = acc.width
  const max = maxOf(width)
  lines.push(headPhi(acc, "%rec.room", width, max, acc.lefts))
  lines.push(headPhi(acc, "%rec.last", width, "0", acc.addends))
  lines.push(headPhi(acc, "%rec.cold", "i1", "false", acc.borrows))
  lines.push(`%rec.sum = sub ${width} ${max}, %rec.room`)
  // The test comes first and the body's own code moves to `rec.body`, so a
  // cold entry runs none of it before the call does. Tested first, the borrow
  // is the hot loop's one branch per step once LLVM threads the edge through
  // the header: `sub` sets the carry `jae` reads.
  const body = acc.head.instructions
  acc.head.instructions = lines
  const call = fn.newBlock("rec.call")
  const rest = fn.newBlock("rec.body")
  rest.instructions = body
  // The phis above name each step's block; one leaving from the header's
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
  acc.head.instructions.push(`br i1 %rec.cold, label %${call.label}, label %${rest.label}`)
  renameEdges(fn, acc.head.label, rest.label)
  placeAfter(fn, acc.head, rest)
  fn.placeBlock(call)
  // The sum before the cold step's `X`, S_(i-1): what the header's sum, which
  // took `X` in with a wrap, was before it did.
  fn.emit(`%rec.prev = sub ${width} %rec.sum, %rec.last`)
  const answer = fn.emitValue(`call ${width} @${acc.sig.name}(${operands.join(", ")})`)
  const total = checkedAdd(emitter, acc, "%rec.prev", checkedAdd(emitter, acc, "%rec.last", answer))
  releaseScope(emitter)
  fn.emit(`ret ${width} ${total}`)
  emitter.accumulator = null
}

/** The header's `phi` of parameter `name`: the entry passes the incoming value, a step what it passed. */
const paramPhi = (acc: RecursionLoop, name: string, type: string, passed: string[]): string =>
  headPhi(acc, paramValue(name), type, `%${incomingName(name)}`, passed)

/** Parameter `name` as an operand of the cold call. */
const paramOperand = (name: string, type: string): string => `${type} ${paramValue(name)}`

/** The header's `phi` named `value`: `entry` passes `initial`, edge `e` passes `incoming[e]`. */
const headPhi = (
  acc: RecursionLoop,
  value: string,
  type: string,
  initial: string,
  incoming: string[]
): string => {
  const parts: string[] = [`${value} = phi ${type} [ ${initial}, %${acc.entry} ]`]
  for (let e = 0; e < acc.edges.length && e < incoming.length; e++) {
    parts.push(`, [ ${incoming[e]}, %${acc.edges[e]} ]`)
  }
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
  if (role === ACC_SPLIT) {
    const fn = emitter.fn
    const whenTrue = fn.newBlock("rec.true")
    const whenFalse = fn.newBlock("rec.false")
    condBranch(emitter, emitter.emitExpression(inner.children[0]), whenTrue, whenFalse)
    fn.placeBlock(whenTrue)
    emitAccumulateTail(emitter, acc, inner.children[1])
    fn.placeBlock(whenFalse)
    emitAccumulateTail(emitter, acc, inner.children[2])
  } else if (role === ACC_STEP) {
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
  if (acc.sig.role === ROLE_METHOD) {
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
