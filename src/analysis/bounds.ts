// The bounds-check proof (WP15 §2.1 and §2.2). It began as the port of
// stage0's `src/checker/bounds.ts`, deleted in WP19 R6, and is now the only
// copy of every rule, guard and invalidation below; the shape is the subset's —
// parallel arrays for records, a `Fact` class for a union, and `-1` for
// `undefined`.
//
// A flow-sensitive walk decides, for every `a[i]` and every `s.charCodeAt(i)`,
// whether the index is already known to be in range. Where it is,
// `program.nodeProvenIndex` records it and the emitter writes the address and
// no check; where it is not, the runtime check stays and the WP15 §8 warning
// in `src/checker/checker.ts` names the guard that would have proved it.
//
// The same facts answer a second question, and it is not about a check.
// `s.substring(a, b)` clamps each end into `[0, len]` the way JavaScript
// specifies — an `llvm.smin` / `llvm.smax` pair per bound, six intrinsic calls
// once the two are swapped into order — and that clamp is the semantics rather
// than a safety net. A bound this
// analysis can place in `[0, s.length]` cannot be moved by the clamp, so the
// clamp is dead code: `program.nodeProvenClamp` says which bounds those are
// and `src/codegen/strings.ts` writes them through. The bounds of a `s.slice`
// get the same verdict in the same table, but only from `proveSliceBounds`,
// which the WP33 portability pass calls under `--warn-portability`: `slice`
// checks rather than clamps, so nothing emitted reads them, and a compile
// without the flag never judges one. A `slice` bound has one proof more than a
// `substring` bound, the length of a receiver whose ASCII text the program
// spells out (`provesLiteralSlice`), and it stays on that side so that the
// clamps the emitter folds are exactly what they were.
//
// A third question is a range entry (WP31 §8, docs/wp31-ranged-integers.md).
// A value entering an `integer<Lo, Hi>` is compared once where it enters, and
// the same facts decide whether that compare can go: `judgeRange` writes the
// verdict to `program.nodeProvenRange`, which the emitter and the attribute
// pass read. A declared range is also a *source* of facts, read off the type
// rather than stored: `knownNonNegative` and `maxIndexOf` ask
// `TypeTable.declaredRange`, so a ranged, `u8` or `u16` local is bounded at
// every program point with nothing to forget, because every write into a
// ranged place is an entry and an unsigned one cannot hold anything else.
//
// Where LLVM finds this by itself, and where it does not. It needs the
// receiver's length to be one value it can reason about: give it a string
// literal bound to a local and a hoisted `const n = s.length`, and `opt -O3`
// folds all six calls out of the unfolded IR unaided. Where the receiver is a
// *parameter* it does not: the guard a program writes compares `i32`s and the
// clamp runs on their `sext`, the length is re-read on every pass, and
// `nish_str_new` — which every `substring` calls — is not `readnone`, so
// nothing proves the second read equals the first. All six survive there
// whether or not a dominating guard proves both ends, which is the shape §8's
// warning is written against.
//
// A bound is judged where the emitter evaluates it, not where the call ends.
// `emitSubstring` clamps argument 0 before argument 1 runs, so `walkExpression`
// interleaves the verdicts with the argument walk and drops the receiver's
// holder as soon as an argument rebinds it. Judging both ends against the
// state the whole argument list left behind folded the clamp on a negative `k`
// in `s.substring(k, (k = s.length))` and read three bytes before the string
// body.
//
// The six families of fact, keyed by *variable* — a local cannot be written
// through an alias, so no store and no call can invalidate a fact behind the
// checker's back:
//
//   nonNegative(i)   `i >= 0`
//   below(i, w)      `i < w.length`
//   atMost(i, w)     `i <= w.length`
//   maxIndex(i, n)   `i < n`, `n` a literal
//   minLength(w, n)  `w.length >= n`, `n` a literal
//   minValue(i, n)   `i >= n`, `n` a literal of 1 or more, recorded beside
//                    `nonNegative(i)`: what makes `i - 1` a valid index after
//                    `if (i !== 0)`, and what `i - c` keeps
//
// Guards and initialisers are not the only source. A checked access that
// *ran* is one too: `a[i]` and `s.charCodeAt(i)` either branch to
// `nish_panic_index`, which does not return, or continue with
// `0 <= i < a.length`, so the walk records `nonNegative(i)` and `below(i, a)`
// (or `minLength(a, n + 1)` for a literal `a[n]`) at the point the emitter
// runs the check, and a repeat of the same index on the same holder is
// proven. They are ordinary facts in the families above, so every rule below
// takes them away exactly as it takes away a guard's; `recordPassedCheck`
// holds the one argument that is theirs alone, about `a[i] = v`.
//
// `atMost` is what makes the *hoisted* length work, and it is there because
// the advice everybody gives about bounds checks is to hoist one:
// `const n = xs.length` records `n <= xs.length`, and a later `i < n` then
// proves `i < xs.length` without the loop ever mentioning `xs.length` again.
//
// What invalidates one is the whole soundness argument. For a variable holder
// the two halves that matter are these: **any call drops every array length
// fact**, because a callee holding the same array may `push` and move `len`,
// while a string's length cannot change at all once the variable holding it is
// bound; and an increment keeps its variable's lower
// bound, because a signed step past `INT_MAX` panics rather than landing on
// `INT_MIN`. A decrement is the mirror: it keeps the upper bounds, and never
// for an unsigned variable, which wraps at zero.
//
// "Any call" is pass 2's answer, which runs before every body is checked and
// so knows no callee. `src/analysis/ranges.ts` walks each body again once the whole
// program is checked (WP15 §2.4), with a `CallSummary` per callee — the field
// names and record types it may store, and no summary at all for one that may
// resize an array — and with the facts every call site proves about the
// function's parameters as its entry state. A call with a summary drops only
// the paths its stores reach and keeps every array length; a call without one
// is "any call" still. Every rule below applies to the entry facts exactly as
// to a guard's.
//
// The length holder `w` may also be a **property path** (#106): a root local,
// parameter or `this`, then a chain of field names — `h.xs`,
// `this.state.atMostIndex`. A path is interned per body as a stand-in `Local`
// (`PathHolder`), so every family above holds it without a second copy of the
// machinery, and `h.xs.length` proves `h.xs[i]` the way `xs.length` proves
// `xs[i]`. What a local gets for free a path has to earn, because a field *can*
// be written through an alias, so a path fact is dropped by:
//
//   - a store to a field whose name is anywhere on the path, through any holder
//     at all — the name is compared, never the struct type, so an alias is
//     caught without knowing it is one;
//   - a store of a whole element into an array of inline records, which
//     rewrites a record in place and every field of it with no field name
//     written — on a path with a link read off a holder declared as that
//     record type, because that is the only memory the store can reach
//     (`recordReaches`);
//   - an assignment to the root, or its declaration running again;
//   - **any** call and any `new`, strings included, in pass 2 — and, once
//     `src/analysis/ranges.ts` knows the callee, a call whose summary has no stores
//     that reach the path and resizes nothing. Resizing alone would not be
//     enough to know: a callee that stores `h.xs = shorter` resizes nothing
//     and still rebinds the path, which is why a summary lists field names.
//     `push` and `pop` are calls with no summary, so they are in this rule
//     too;
//   - a link whose **declared** type is not a plain struct: a path is never
//     built through `T | null`, whatever a guard narrowed it to, and neither is
//     one whose last link is a nullable array. #104's first hoist miscompiled
//     on the narrowed type; the declared one is what this reads.
//
// A path is only ever a proof: an access on one that stays unproven is not
// put on the §8 warning list, because the rewrite such a warning names is the
// `const xs = h.xs` hoist, and that is advice about a local.

import { typedArrayElement } from "../checker/annotations"
import { terminatesControlFlow } from "../checker/builtins"
import { builtinAnswerTop } from "../checker/members"
import { isI64MinLiteral, parseIntegerLiteral } from "../checker/constants"
import {
  ATOM_ABOVE_CONST,
  ATOM_AT_END,
  ATOM_AT_LEAST_CONST,
  ATOM_AT_MOST_CONST,
  ATOM_BELOW_CONST,
  ATOM_DIFFERS_CONST,
  ATOM_NEGATIVE,
  ATOM_PAST_END,
  ATOM_PAST_REST,
  ATOM_PRODUCT_OVER,
  ATOM_WIDTH,
  holdsConstant,
  isCallerContract,
} from "../contracts/caller"
import { CheckContext } from "../checker/context"
import { builtinNameOf, cArrayField, isOptionalChain, unwrapParens } from "../codegen/util"
import { DiagnosticSink } from "../diagnostics/diagnostics"
import { FLAG_CONST, FLAG_USING, Node, NodeKind } from "../syntax/nodes"
import { StringMap } from "../support/map"
import {
  CheckedProgram,
  FunctionSig,
  inlineElementStruct,
  isArraySliceInstance,
  FunctionRole,
  ParallelKind,
} from "../checker/program"
import { Options } from "../driver/options"
import { isAsciiText } from "../support/strings"
import {
  isNetExport,
  isNetRangeBuffer,
  isSimdExport,
  netRangeBuffer,
  simdSuffix,
  simdTypeLane,
} from "../checker/nish-modules"
import {
  isAtomicArrayMethod,
  isAtomicArrayType,
  isSpawnEntry,
  isVoidSpawn,
  parallelRoleOf,
} from "../features/parallel/parallel"
import { Local, Storage } from "../checker/symbols"
import {
  DeclaredRange,
  T_BOOL,
  T_I32,
  T_I64,
  T_STRING,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  TypeTable,
  intBits,
  isInteger,
  isNarrowSigned,
  isNumeric,
  isUnsigned,
} from "../checker/types"

/** The largest bound the fold carries; a literal past it is answered "not a bound". */
const I32_MAX: i64 = 2147483647

/** What a fact says of a variable: that it is never negative, or how it stands to a bound. */
enum FactKind {
  NonNegative = 0,
  Below = 1,
  AtMost = 2,
  MaxIndex = 3,
  MinLength = 4,
  MinValue = 5,
  Excludes = 6,
  Ordered = 7,
  Product = 8,
  Window = 9,
}

/**
 * One fact. `v` is the index variable for every kind but `minLength`, whose `v`
 * is the length holder; `w` is the length holder of `below` and `atMost`. An
 * `atMost` whose `v` is an array stands for that array's length,
 * `v.length <= w.length` with both arrays (`knownLengthAtMost`): no index is
 * ever an array, so no reader of the family mistakes one for the other, and
 * every rule that forgets an array's length facts forgets it too; `n`
 * is the literal of the three constant families, and the reach of a `below`:
 * `v + n < w.length`, 0 for the plain `v < w.length`. An `ordered` fact is
 * `v <= w` between two index locals, and its `n` is 0. A `product` fact is
 * `toI64(v) * toI64(w) <= n` between two index locals (`productFacts`). A
 * `window` fact is `u + v <= w.length`, the offset `u` and the length `v`
 * index locals (`windowFact`); `u` is null for every other kind.
 */
class Fact {
  kind: FactKind
  v: Local
  w: Local | null
  n: i32
  u: Local | null

  constructor(kind: FactKind, v: Local, w: Local | null, n: i32) {
    this.kind = kind
    this.v = v
    this.w = w
    this.n = n
    this.u = null
  }
}

/** `off + len <= w.length`, a `window` fact. */
const windowFact = (off: Local, len: Local, w: Local): Fact => {
  const fact = new Fact(FactKind.Window, len, w, 0)
  fact.u = off
  return fact
}

/** What a condition proves where it holds, and where it does not. */
class ConditionFacts {
  whenTrue: Fact[]
  whenFalse: Fact[]

  constructor() {
    this.whenTrue = []
    this.whenFalse = []
  }
}

/**
 * The facts that hold at one program point, as parallel arrays per family,
 * because entry order is the order everything is compared in.
 */
export class State {
  /**
   * Where a declared range is read from (WP31 §8). It is not a fact: the
   * type of a ranged or unsigned local answers `v >= Lo` and `v <= Hi` at
   * every program point, so nothing about it is stored and nothing forgets it.
   */
  table: TypeTable
  nonNegative: Local[]
  belowIndex: Local[]
  belowHolder: Local[]
  /**
   * How far past the index the length is known to reach: `i + reach <
   * w.length`. A guard written as `i + 3 < n` is what records more than 0,
   * and it is what proves `w[i + 1]` through `w[i + 3]` in a loop that reads
   * four elements a pass. Every reader of the plain fact reads any reach,
   * because `i + c < w.length` with `c >= 0` is `i < w.length` or stronger.
   */
  belowOffset: i32[]
  atMostIndex: Local[]
  atMostHolder: Local[]
  maxIndexVar: Local[]
  maxIndexValue: i32[]
  minLengthVar: Local[]
  minLengthValue: i32[]
  minValueVar: Local[]
  minValueValue: i32[]
  /**
   * `v !== n`, for the two values a divisor must not take, `0` and `-1`: the
   * only family whose `n` may be negative, and read only by `provesDivisor`.
   */
  excludedVar: Local[]
  excludedValue: i32[]
  /**
   * `low <= high`, two index locals: what a range check whose ends are both
   * locals needs between them (`provesRange`), recorded by a guard, by a
   * copy (`const start = i`) and by an offset (`const j = i + 1`). An
   * increment of `high` keeps it and one of `low` drops it, a decrement the
   * other way round, and no call can reach either local.
   */
  orderedLow: Local[]
  orderedHigh: Local[]
  /**
   * `toI64(v) * toI64(w) <= n`, recorded by a guard (`productFacts`): what a
   * caller contract's product test needs of its two factors
   * (`ATOM_PRODUCT_OVER`). Any write to either factor drops it.
   */
  productLeft: Local[]
  productRight: Local[]
  productCap: i32[]
  /**
   * `off + len <= w.length`, two index locals and a holder, recorded by a
   * guard `len > w.length - off` that exits (`orderFacts`): the window
   * `[off, off + len)` a buffer call checks (`provesWindow`). Any write to
   * any of the three drops it, and a call drops it with an array's length.
   */
  windowOff: Local[]
  windowLen: Local[]
  windowHolder: Local[]
  /**
   * `lo <= v <= hi`, for a local nothing assigns after its declaration (a
   * `const`), recorded from `valueRange` of its initialiser
   * (`walkDeclaration`): what `const q = a / b` keeps of its operands' ranges
   * for the `q - 1` that reads it. The value never changes, so only the
   * declaration that starts a fresh value drops it.
   */
  rangeVar: Local[]
  rangeLo: i64[]
  rangeHi: i64[]

  constructor(table: TypeTable) {
    this.table = table
    this.nonNegative = []
    this.belowIndex = []
    this.belowHolder = []
    this.belowOffset = []
    this.atMostIndex = []
    this.atMostHolder = []
    this.maxIndexVar = []
    this.maxIndexValue = []
    this.minLengthVar = []
    this.minLengthValue = []
    this.minValueVar = []
    this.minValueValue = []
    this.excludedVar = []
    this.excludedValue = []
    this.orderedLow = []
    this.orderedHigh = []
    this.productLeft = []
    this.productRight = []
    this.productCap = []
    this.rangeVar = []
    this.rangeLo = []
    this.rangeHi = []
    this.windowOff = []
    this.windowLen = []
    this.windowHolder = []
  }
}

const cloneState = (s: State): State => {
  const out = new State(s.table)
  for (const v of s.nonNegative) {
    out.nonNegative.push(v)
  }
  let k = 0
  while (k < s.belowIndex.length) {
    out.belowIndex.push(s.belowIndex[k])
    out.belowHolder.push(s.belowHolder[k])
    out.belowOffset.push(s.belowOffset[k])
    k = k + 1
  }
  k = 0
  while (k < s.atMostIndex.length) {
    out.atMostIndex.push(s.atMostIndex[k])
    out.atMostHolder.push(s.atMostHolder[k])
    k = k + 1
  }
  k = 0
  while (k < s.maxIndexVar.length) {
    out.maxIndexVar.push(s.maxIndexVar[k])
    out.maxIndexValue.push(s.maxIndexValue[k])
    k = k + 1
  }
  k = 0
  while (k < s.minLengthVar.length) {
    out.minLengthVar.push(s.minLengthVar[k])
    out.minLengthValue.push(s.minLengthValue[k])
    k = k + 1
  }
  k = 0
  while (k < s.minValueVar.length) {
    out.minValueVar.push(s.minValueVar[k])
    out.minValueValue.push(s.minValueValue[k])
    k = k + 1
  }
  k = 0
  while (k < s.excludedVar.length) {
    out.excludedVar.push(s.excludedVar[k])
    out.excludedValue.push(s.excludedValue[k])
    k = k + 1
  }
  k = 0
  while (k < s.orderedLow.length) {
    out.orderedLow.push(s.orderedLow[k])
    out.orderedHigh.push(s.orderedHigh[k])
    k = k + 1
  }
  k = 0
  while (k < s.productLeft.length) {
    out.productLeft.push(s.productLeft[k])
    out.productRight.push(s.productRight[k])
    out.productCap.push(s.productCap[k])
    k = k + 1
  }
  k = 0
  while (k < s.windowOff.length) {
    out.windowOff.push(s.windowOff[k])
    out.windowLen.push(s.windowLen[k])
    out.windowHolder.push(s.windowHolder[k])
    k = k + 1
  }
  k = 0
  while (k < s.rangeVar.length) {
    out.rangeVar.push(s.rangeVar[k])
    out.rangeLo.push(s.rangeLo[k])
    out.rangeHi.push(s.rangeHi[k])
    k = k + 1
  }
  return out
}

/**
 * Overwrite `into` with `from`'s facts. The walk threads one mutable state
 * through a body. The arrays are taken rather than copied: every caller hands
 * over a state nothing reads again — a fresh `intersect`, or a branch's clone
 * whose branch is over — so copying them once more only made garbage.
 */
const copyInto = (into: State, from: State): void => {
  into.nonNegative = from.nonNegative
  into.belowIndex = from.belowIndex
  into.belowHolder = from.belowHolder
  into.belowOffset = from.belowOffset
  into.atMostIndex = from.atMostIndex
  into.atMostHolder = from.atMostHolder
  into.maxIndexVar = from.maxIndexVar
  into.maxIndexValue = from.maxIndexValue
  into.minLengthVar = from.minLengthVar
  into.minLengthValue = from.minLengthValue
  into.minValueVar = from.minValueVar
  into.minValueValue = from.minValueValue
  into.excludedVar = from.excludedVar
  into.excludedValue = from.excludedValue
  into.orderedLow = from.orderedLow
  into.orderedHigh = from.orderedHigh
  into.productLeft = from.productLeft
  into.productRight = from.productRight
  into.productCap = from.productCap
  into.windowOff = from.windowOff
  into.windowLen = from.windowLen
  into.windowHolder = from.windowHolder
  into.rangeVar = from.rangeVar
  into.rangeLo = from.rangeLo
  into.rangeHi = from.rangeHi
}

// ---- Reading the state ------------------------------------------------------------

/**
 * `v >= 0`. A declared range answers this without any flow at all (WP31 §8):
 * `integer<Lo, Hi>` with `Lo >= 0`, and `u8`/`u16`/`u32`/`u64`, the ranged
 * types the language had first, cannot hold a negative value, so their lower
 * bound is read off the declaration.
 */
const knownNonNegative = (state: State, v: Local): boolean => {
  const declared = state.table.declaredRange(v.type)
  if (declared !== null && declared.lo >= 0) {
    return true
  }
  for (const x of state.nonNegative) {
    if (x === v) {
      return true
    }
  }
  return false
}

/**
 * The largest recorded `c` with `i + c < w.length`, or -1 when `i` is not
 * known below `w.length` at all. 0 is the plain fact.
 */
const belowReach = (state: State, i: Local, w: Local): i32 => {
  let best = -1
  let k = 0
  while (k < state.belowIndex.length) {
    if (state.belowIndex[k] === i && state.belowHolder[k] === w && state.belowOffset[k] > best) {
      best = state.belowOffset[k]
    }
    k = k + 1
  }
  return best
}

/** `i < w.length` is recorded here. */
const knownBelow = (state: State, i: Local, w: Local): boolean => belowReach(state, i, w) >= 0

/**
 * `i <= w.length`, which a strict `i < w.length` gives as well. The holders it
 * answers for are what turns `i < n` into `i < w.length` when `n` was bound to
 * a hoisted length.
 */
const knownAtMost = (state: State, i: Local, w: Local): boolean => {
  let k = 0
  while (k < state.atMostIndex.length) {
    if (state.atMostIndex[k] === i && state.atMostHolder[k] === w) {
      return true
    }
    k = k + 1
  }
  return knownBelow(state, i, w)
}

/**
 * `src.length <= dst.length`, strings or arrays: what proves the length check
 * of a `parallelMapInto` call (`judgeParallelLength`), and a range bound read
 * off the shorter one.
 */
const knownLengthAtMost = (state: State, src: Local, dst: Local): boolean =>
  src === dst || knownAtMost(state, src, dst)

/** Every holder whose length bounds `i` from above, in the order they were recorded. */
const holdersAbove = (state: State, i: Local): Local[] => {
  const out: Local[] = []
  let k = 0
  while (k < state.atMostIndex.length) {
    if (state.atMostIndex[k] === i && !contains(out, state.atMostHolder[k])) {
      out.push(state.atMostHolder[k])
    }
    k = k + 1
  }
  k = 0
  while (k < state.belowIndex.length) {
    if (state.belowIndex[k] === i && !contains(out, state.belowHolder[k])) {
      out.push(state.belowHolder[k])
    }
    k = k + 1
  }
  return out
}

/**
 * The smallest `n` known to satisfy `i < n`, or -1 when there is none. A
 * declared `Hi` is one of the candidates (WP31 §8): `Hi + 1`, whenever it is
 * an `i32` bound at all, so `u8` and `u16` bound an index by 256 and 65536
 * and a ranged local by its own top, with nothing recorded and nothing to
 * forget. A recorded fact that is tighter still wins.
 */
const maxIndexOf = (state: State, i: Local): i32 => {
  let best = -1
  const declared = state.table.declaredRange(i.type)
  if (declared !== null && declared.hi >= toI64(-1) && declared.hi < I32_MAX) {
    best = toI32(declared.hi) + 1
  }
  let k = 0
  while (k < state.maxIndexVar.length) {
    if (state.maxIndexVar[k] === i && (best < 0 || state.maxIndexValue[k] < best)) {
      best = state.maxIndexValue[k]
    }
    k = k + 1
  }
  return best
}

/** The largest recorded `n` with `w.length >= n`, or -1. */
const minLengthOf = (state: State, w: Local): i32 => {
  let best = -1
  let k = 0
  while (k < state.minLengthVar.length) {
    if (state.minLengthVar[k] === w && state.minLengthValue[k] > best) {
      best = state.minLengthValue[k]
    }
    k = k + 1
  }
  return best
}

/** Whether `w.length >= n` is recorded. */
const knownMinLength = (state: State, w: Local, n: i32): boolean => {
  const best = minLengthOf(state, w)
  return best >= 0 && best >= n
}

/**
 * The largest `n` known to satisfy `v >= n`: a recorded floor, 0 for a
 * variable that is only known non-negative, or -1 when nothing bounds it from
 * below. The floor is what `n - 1` needs to stay non-negative, and it is how
 * `if (n !== 0)` on a non-negative `n` says `n >= 1`.
 */
const minValueOf = (state: State, v: Local): i32 => {
  let best = -1
  let k = 0
  while (k < state.minValueVar.length) {
    if (state.minValueVar[k] === v && state.minValueValue[k] > best) {
      best = state.minValueValue[k]
    }
    k = k + 1
  }
  if (best < 0 && knownNonNegative(state, v)) {
    return 0
  }
  return best
}

// ---- Writing the state ------------------------------------------------------------

/** `v !== n`, recorded by a guard (`addDisequalityFacts`). */
const knownExcludes = (state: State, v: Local, n: i32): boolean => {
  let k = 0
  while (k < state.excludedVar.length) {
    if (state.excludedVar[k] === v && state.excludedValue[k] === n) {
      return true
    }
    k = k + 1
  }
  return false
}

/** `low <= high`: the one local, or a fact the state holds (`FactKind.Ordered`). */
const knownOrdered = (state: State, low: Local, high: Local): boolean => {
  if (low === high) {
    return true
  }
  let k = 0
  while (k < state.orderedLow.length) {
    if (state.orderedLow[k] === low && state.orderedHigh[k] === high) {
      return true
    }
    k = k + 1
  }
  return false
}

/** The least `n` with `toI64(v) * toI64(w) <= n` a `product` fact holds, in either order; -1 for none. */
const knownProductCap = (state: State, v: Local, w: Local): i32 => {
  let best = -1
  let k = 0
  while (k < state.productLeft.length) {
    const left = state.productLeft[k]
    const right = state.productRight[k]
    if (
      ((left === v && right === w) || (left === w && right === v)) &&
      (best < 0 || state.productCap[k] < best)
    ) {
      best = state.productCap[k]
    }
    k = k + 1
  }
  return best
}

/** `off + len <= w.length`: a `window` fact the state holds. */
const knownWindow = (state: State, off: Local, len: Local, w: Local): boolean => {
  let k = 0
  while (k < state.windowOff.length) {
    if (state.windowOff[k] === off && state.windowLen[k] === len && state.windowHolder[k] === w) {
      return true
    }
    k = k + 1
  }
  return false
}

/** Where `State.rangeVar` records the `const` `v`'s range, or -1. */
const recordedRangeAt = (state: State, v: Local): i32 => {
  let k = 0
  while (k < state.rangeVar.length) {
    if (state.rangeVar[k] === v) {
      return k
    }
    k = k + 1
  }
  return -1
}

/** The range recorded for the `const` `v` (`State.rangeVar`), or `null`. */
const recordedRange = (state: State, v: Local): Interval | null => {
  const k = recordedRangeAt(state, v)
  return k >= 0 && k < state.rangeLo.length && k < state.rangeHi.length
    ? new Interval(state.rangeLo[k], state.rangeHi[k])
    : null
}

/** Drop the range recorded for `v`: a fresh declaration of it holds a fresh value. */
const forgetRange = (state: State, v: Local): void => {
  const kept: Local[] = []
  const lows: i64[] = []
  const highs: i64[] = []
  let k = 0
  while (k < state.rangeVar.length) {
    if (state.rangeVar[k] !== v) {
      kept.push(state.rangeVar[k])
      lows.push(state.rangeLo[k])
      highs.push(state.rangeHi[k])
    }
    k = k + 1
  }
  state.rangeVar = kept
  state.rangeLo = lows
  state.rangeHi = highs
}

const addFact = (state: State, fact: Fact): void => {
  if (fact.kind === FactKind.Window) {
    const off = fact.u
    const w = fact.w
    if (off !== null && w !== null && !knownWindow(state, off, fact.v, w)) {
      state.windowOff.push(off)
      state.windowLen.push(fact.v)
      state.windowHolder.push(w)
    }
    return
  }
  if (fact.kind === FactKind.Product) {
    const right = fact.w
    if (right !== null) {
      const known = knownProductCap(state, fact.v, right)
      if (known < 0 || fact.n < known) {
        state.productLeft.push(fact.v)
        state.productRight.push(right)
        state.productCap.push(fact.n)
      }
    }
    return
  }
  if (fact.kind === FactKind.Ordered) {
    const high = fact.w
    if (high !== null && !knownOrdered(state, fact.v, high)) {
      state.orderedLow.push(fact.v)
      state.orderedHigh.push(high)
    }
    return
  }
  if (fact.kind === FactKind.Excludes) {
    if (!knownExcludes(state, fact.v, fact.n)) {
      state.excludedVar.push(fact.v)
      state.excludedValue.push(fact.n)
    }
    return
  }
  if (fact.kind === FactKind.NonNegative) {
    for (const x of state.nonNegative) {
      if (x === fact.v) {
        return
      }
    }
    state.nonNegative.push(fact.v)
    return
  }
  if (fact.kind === FactKind.Below) {
    // A shorter reach than one already recorded changes no answer.
    const w = fact.w
    if (w !== null && belowReach(state, fact.v, w) < fact.n) {
      state.belowIndex.push(fact.v)
      state.belowHolder.push(w)
      state.belowOffset.push(fact.n)
    }
    return
  }
  if (fact.kind === FactKind.AtMost) {
    const above = fact.w
    if (above !== null && !knownAtMost(state, fact.v, above)) {
      state.atMostIndex.push(fact.v)
      state.atMostHolder.push(above)
    }
    return
  }
  if (fact.kind === FactKind.MaxIndex) {
    state.maxIndexVar.push(fact.v)
    state.maxIndexValue.push(fact.n)
    return
  }
  if (fact.kind === FactKind.MinValue) {
    // A floor of 1 or more is a lower bound of 0 as well, and recording both
    // keeps every reader of `nonNegative` unaware of this family.
    addFact(state, new Fact(FactKind.NonNegative, fact.v, null, 0))
    if (fact.n > 0 && minValueOf(state, fact.v) < fact.n) {
      state.minValueVar.push(fact.v)
      state.minValueValue.push(fact.n)
    }
    return
  }
  // A weaker floor than one already recorded changes no answer, and a checked
  // literal index offers the same one at every access it passes.
  if (knownMinLength(state, fact.v, fact.n)) {
    return
  }
  state.minLengthVar.push(fact.v)
  state.minLengthValue.push(fact.n)
}

const addFacts = (state: State, facts: Fact[]): void => {
  for (const fact of facts) {
    addFact(state, fact)
  }
}

/**
 * Whether any fact in `state` names `v`, as an index or as a holder. The
 * `forget` family rebuilds every array it filters, and most of what it is
 * asked to forget is not there: a call forgets every path, an assignment
 * forgets its variable, whether or not either holds a fact.
 */
const mentions = (state: State, v: Local): boolean => {
  for (const x of state.nonNegative) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.belowIndex) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.belowHolder) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.atMostIndex) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.atMostHolder) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.maxIndexVar) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.minLengthVar) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.minValueVar) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.excludedVar) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.rangeVar) {
    if (x === v) {
      return true
    }
  }
  return mentionsOrdered(state, v) || mentionsProduct(state, v) || mentionsWindow(state, v)
}

/** Whether a `window` fact names `v` as its offset, its length or its holder. */
const mentionsWindow = (state: State, v: Local): boolean => {
  let k = 0
  while (k < state.windowOff.length) {
    if (state.windowOff[k] === v || state.windowLen[k] === v || state.windowHolder[k] === v) {
      return true
    }
    k = k + 1
  }
  return false
}

/** Drop every `window` fact that names `v`: any write to any of the three may move the window past the length. */
const forgetWindows = (state: State, v: Local): void => {
  const offs: Local[] = []
  const lens: Local[] = []
  const holders: Local[] = []
  let k = 0
  while (k < state.windowOff.length) {
    if (state.windowOff[k] !== v && state.windowLen[k] !== v && state.windowHolder[k] !== v) {
      offs.push(state.windowOff[k])
      lens.push(state.windowLen[k])
      holders.push(state.windowHolder[k])
    }
    k = k + 1
  }
  state.windowOff = offs
  state.windowLen = lens
  state.windowHolder = holders
}

/** Whether a `product` fact names `v` as either factor. */
const mentionsProduct = (state: State, v: Local): boolean => {
  for (const x of state.productLeft) {
    if (x === v) {
      return true
    }
  }
  for (const x of state.productRight) {
    if (x === v) {
      return true
    }
  }
  return false
}

/** Drop every `product` fact with `v` as a factor: a step either way may grow the product. */
const forgetProduct = (state: State, v: Local): void => {
  const lefts: Local[] = []
  const rights: Local[] = []
  const caps: i32[] = []
  let k = 0
  while (k < state.productLeft.length) {
    if (state.productLeft[k] !== v && state.productRight[k] !== v) {
      lefts.push(state.productLeft[k])
      rights.push(state.productRight[k])
      caps.push(state.productCap[k])
    }
    k = k + 1
  }
  state.productLeft = lefts
  state.productRight = rights
  state.productCap = caps
}

/** Whether an `ordered` fact names `v` at either end. */
const mentionsOrdered = (state: State, v: Local): boolean => {
  let k = 0
  while (k < state.orderedLow.length) {
    if (state.orderedLow[k] === v || state.orderedHigh[k] === v) {
      return true
    }
    k = k + 1
  }
  return false
}

/**
 * Drop every `ordered` fact with `v` at the end `low` names: an increment of
 * `v` breaks `v <= w` and keeps `u <= v`, and a decrement the other way round.
 */
const forgetOrdered = (state: State, v: Local, low: boolean): void => {
  const lows: Local[] = []
  const highs: Local[] = []
  let k = 0
  while (k < state.orderedLow.length) {
    if ((low ? state.orderedLow[k] : state.orderedHigh[k]) !== v) {
      lows.push(state.orderedLow[k])
      highs.push(state.orderedHigh[k])
    }
    k = k + 1
  }
  state.orderedLow = lows
  state.orderedHigh = highs
}

/** Drop every `v !== n`: any write to `v` may land on the value it excluded. */
const forgetExcluded = (state: State, v: Local): void => {
  const kept: Local[] = []
  const values: i32[] = []
  let k = 0
  while (k < state.excludedVar.length) {
    if (state.excludedVar[k] !== v) {
      kept.push(state.excludedVar[k])
      values.push(state.excludedValue[k])
    }
    k = k + 1
  }
  state.excludedVar = kept
  state.excludedValue = values
}

/** Drop the upper bounds of `v` and keep its lower one: what an increment leaves behind. */
const forgetUpperBounds = (state: State, v: Local): void => {
  if (!mentions(state, v)) {
    return
  }
  const index: Local[] = []
  const holder: Local[] = []
  const reach: i32[] = []
  let k = 0
  while (k < state.belowIndex.length) {
    if (state.belowIndex[k] !== v) {
      index.push(state.belowIndex[k])
      holder.push(state.belowHolder[k])
      reach.push(state.belowOffset[k])
    }
    k = k + 1
  }
  state.belowIndex = index
  state.belowHolder = holder
  state.belowOffset = reach
  const atIndex: Local[] = []
  const atHolder: Local[] = []
  k = 0
  while (k < state.atMostIndex.length) {
    if (state.atMostIndex[k] !== v) {
      atIndex.push(state.atMostIndex[k])
      atHolder.push(state.atMostHolder[k])
    }
    k = k + 1
  }
  state.atMostIndex = atIndex
  state.atMostHolder = atHolder
  const maxVar: Local[] = []
  const maxValue: i32[] = []
  k = 0
  while (k < state.maxIndexVar.length) {
    if (state.maxIndexVar[k] !== v) {
      maxVar.push(state.maxIndexVar[k])
      maxValue.push(state.maxIndexValue[k])
    }
    k = k + 1
  }
  state.maxIndexVar = maxVar
  state.maxIndexValue = maxValue
  forgetExcluded(state, v)
  forgetRange(state, v)
  forgetOrdered(state, v, true)
  forgetProduct(state, v)
  forgetWindows(state, v)
}

/**
 * Forget everything that mentions `v`: its own bounds, the accesses it indexes
 * and the accesses indexed *into* it.
 */
const forget = (state: State, v: Local): void => {
  if (!mentions(state, v)) {
    return
  }
  const kept: Local[] = []
  for (const x of state.nonNegative) {
    if (x !== v) {
      kept.push(x)
    }
  }
  state.nonNegative = kept
  const index: Local[] = []
  const holder: Local[] = []
  const reach: i32[] = []
  let k = 0
  while (k < state.belowIndex.length) {
    if (state.belowIndex[k] !== v && state.belowHolder[k] !== v) {
      index.push(state.belowIndex[k])
      holder.push(state.belowHolder[k])
      reach.push(state.belowOffset[k])
    }
    k = k + 1
  }
  state.belowIndex = index
  state.belowHolder = holder
  state.belowOffset = reach
  const atIndex: Local[] = []
  const atHolder: Local[] = []
  k = 0
  while (k < state.atMostIndex.length) {
    if (state.atMostIndex[k] !== v && state.atMostHolder[k] !== v) {
      atIndex.push(state.atMostIndex[k])
      atHolder.push(state.atMostHolder[k])
    }
    k = k + 1
  }
  state.atMostIndex = atIndex
  state.atMostHolder = atHolder
  forgetUpperBounds(state, v)
  const lengthVar: Local[] = []
  const lengthValue: i32[] = []
  k = 0
  while (k < state.minLengthVar.length) {
    if (state.minLengthVar[k] !== v) {
      lengthVar.push(state.minLengthVar[k])
      lengthValue.push(state.minLengthValue[k])
    }
    k = k + 1
  }
  state.minLengthVar = lengthVar
  state.minLengthValue = lengthValue
  forgetLowerBounds(state, v)
}

/**
 * An unsigned increment wraps at the top of its range to zero, which keeps
 * `v >= 0` — its type says so anyway — and breaks any higher floor, so after
 * one only zero is left. A signed one keeps its floor, because a step past
 * its top panics, and this leaves it alone.
 */
const forgetWrappedFloor = (state: State, v: Local): void => {
  if (isUnsigned(v.type)) {
    forgetLowerBounds(state, v)
  }
}

/**
 * Drop the lower bounds of `v` and keep its upper ones: what a decrement
 * leaves behind, where `forgetUpperBounds` is what an increment does.
 */
const forgetLowerBounds = (state: State, v: Local): void => {
  if (!mentions(state, v)) {
    return
  }
  const kept: Local[] = []
  for (const x of state.nonNegative) {
    if (x !== v) {
      kept.push(x)
    }
  }
  state.nonNegative = kept
  const floorVar: Local[] = []
  const floorValue: i32[] = []
  let k = 0
  while (k < state.minValueVar.length) {
    if (state.minValueVar[k] !== v) {
      floorVar.push(state.minValueVar[k])
      floorValue.push(state.minValueValue[k])
    }
    k = k + 1
  }
  state.minValueVar = floorVar
  state.minValueValue = floorValue
  forgetExcluded(state, v)
  forgetRange(state, v)
  forgetOrdered(state, v, false)
  forgetProduct(state, v)
  forgetWindows(state, v)
}

/**
 * Every length fact about an *array* goes; the string ones stay. A callee that
 * holds the same array may `push` and move `len`. A string has no such
 * operation at all, so only rebinding the variable can change `s.length`.
 */
const forgetArrayLengths = (ctx: CheckContext, state: State): void => {
  if (
    state.belowHolder.length === 0 &&
    state.atMostHolder.length === 0 &&
    state.minLengthVar.length === 0 &&
    state.windowHolder.length === 0
  ) {
    return
  }
  const index: Local[] = []
  const holder: Local[] = []
  const reach: i32[] = []
  let k = 0
  while (k < state.belowIndex.length) {
    if (!ctx.table.isArray(state.belowHolder[k].type)) {
      index.push(state.belowIndex[k])
      holder.push(state.belowHolder[k])
      reach.push(state.belowOffset[k])
    }
    k = k + 1
  }
  state.belowIndex = index
  state.belowHolder = holder
  state.belowOffset = reach
  const atIndex: Local[] = []
  const atHolder: Local[] = []
  k = 0
  while (k < state.atMostIndex.length) {
    // An array on either side: `xs.length <= s.length` goes with `xs`'s length.
    if (!ctx.table.isArray(state.atMostHolder[k].type) && !ctx.table.isArray(state.atMostIndex[k].type)) {
      atIndex.push(state.atMostIndex[k])
      atHolder.push(state.atMostHolder[k])
    }
    k = k + 1
  }
  state.atMostIndex = atIndex
  state.atMostHolder = atHolder
  const lengthVar: Local[] = []
  const lengthValue: i32[] = []
  k = 0
  while (k < state.minLengthVar.length) {
    if (!ctx.table.isArray(state.minLengthVar[k].type)) {
      lengthVar.push(state.minLengthVar[k])
      lengthValue.push(state.minLengthValue[k])
    }
    k = k + 1
  }
  state.minLengthVar = lengthVar
  state.minLengthValue = lengthValue
  const offs: Local[] = []
  const lens: Local[] = []
  const holders: Local[] = []
  k = 0
  while (k < state.windowOff.length) {
    if (!ctx.table.isArray(state.windowHolder[k].type)) {
      offs.push(state.windowOff[k])
      lens.push(state.windowLen[k])
      holders.push(state.windowHolder[k])
    }
    k = k + 1
  }
  state.windowOff = offs
  state.windowLen = lens
  state.windowHolder = holders
}

/**
 * The facts that hold on both paths of a branch. Entries keep `a`'s order so
 * that the two compilers meet the same state in the same order.
 */
const intersect = (a: State, b: State): State => {
  const out = new State(a.table)
  for (const v of a.nonNegative) {
    if (knownNonNegative(b, v)) {
      out.nonNegative.push(v)
    }
  }
  // The shorter of two reaches survives, as the weaker of two bounds does.
  let k = 0
  while (k < a.belowIndex.length) {
    const other = belowReach(b, a.belowIndex[k], a.belowHolder[k])
    if (other >= 0) {
      out.belowIndex.push(a.belowIndex[k])
      out.belowHolder.push(a.belowHolder[k])
      out.belowOffset.push(a.belowOffset[k] < other ? a.belowOffset[k] : other)
    }
    k = k + 1
  }
  k = 0
  while (k < a.atMostIndex.length) {
    if (knownAtMost(b, a.atMostIndex[k], a.atMostHolder[k])) {
      out.atMostIndex.push(a.atMostIndex[k])
      out.atMostHolder.push(a.atMostHolder[k])
    }
    k = k + 1
  }
  // The weaker of two bounds is the one that survives: `i < 3` on one path and
  // `i < 5` on the other means `i < 5` after the join.
  k = 0
  while (k < a.maxIndexVar.length) {
    const other = maxIndexOf(b, a.maxIndexVar[k])
    if (other >= 0) {
      out.maxIndexVar.push(a.maxIndexVar[k])
      out.maxIndexValue.push(a.maxIndexValue[k] > other ? a.maxIndexValue[k] : other)
    }
    k = k + 1
  }
  k = 0
  while (k < a.minLengthVar.length) {
    const other = minLengthOf(b, a.minLengthVar[k])
    if (other >= 0) {
      out.minLengthVar.push(a.minLengthVar[k])
      out.minLengthValue.push(a.minLengthValue[k] < other ? a.minLengthValue[k] : other)
    }
    k = k + 1
  }
  // The lower of two floors, as with a length's.
  k = 0
  while (k < a.minValueVar.length) {
    const other = minValueOf(b, a.minValueVar[k])
    if (other > 0) {
      out.minValueVar.push(a.minValueVar[k])
      out.minValueValue.push(a.minValueValue[k] < other ? a.minValueValue[k] : other)
    }
    k = k + 1
  }
  k = 0
  while (k < a.excludedVar.length) {
    if (knownExcludes(b, a.excludedVar[k], a.excludedValue[k])) {
      out.excludedVar.push(a.excludedVar[k])
      out.excludedValue.push(a.excludedValue[k])
    }
    k = k + 1
  }
  k = 0
  while (k < a.orderedLow.length) {
    if (knownOrdered(b, a.orderedLow[k], a.orderedHigh[k])) {
      out.orderedLow.push(a.orderedLow[k])
      out.orderedHigh.push(a.orderedHigh[k])
    }
    k = k + 1
  }
  // A product bound holds after the join where both sides hold one, at the larger cap.
  k = 0
  while (k < a.productLeft.length) {
    const other = knownProductCap(b, a.productLeft[k], a.productRight[k])
    if (other >= 0) {
      out.productLeft.push(a.productLeft[k])
      out.productRight.push(a.productRight[k])
      out.productCap.push(other > a.productCap[k] ? other : a.productCap[k])
    }
    k = k + 1
  }
  k = 0
  while (k < a.windowOff.length) {
    if (knownWindow(b, a.windowOff[k], a.windowLen[k], a.windowHolder[k])) {
      out.windowOff.push(a.windowOff[k])
      out.windowLen.push(a.windowLen[k])
      out.windowHolder.push(a.windowHolder[k])
    }
    k = k + 1
  }
  // A range holds after the join where both sides hold one, as the hull of the two.
  k = 0
  while (k < a.rangeVar.length) {
    const j = recordedRangeAt(b, a.rangeVar[k])
    if (j >= 0 && j < b.rangeLo.length && j < b.rangeHi.length) {
      out.rangeVar.push(a.rangeVar[k])
      out.rangeLo.push(a.rangeLo[k] < b.rangeLo[j] ? a.rangeLo[k] : b.rangeLo[j])
      out.rangeHi.push(a.rangeHi[k] > b.rangeHi[j] ? a.rangeHi[k] : b.rangeHi[j])
    }
    k = k + 1
  }
  return out
}

// ---- Reading the syntax -----------------------------------------------------------

export const unwrapBoundsParens = (expr: Node): Node => {
  let inner = expr
  while (inner.kind === NodeKind.Paren) {
    inner = inner.children[0]
  }
  return inner
}

/** The local a bare identifier names, or `null` for every other expression. */
const localOf = (program: CheckedProgram, expr: Node): Local | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return null
  }
  return program.nodeLocals[e.id]
}

/**
 * Whether a value of `type` has a `.length` an index is checked against: an
 * array, a string, or an atomic array (`AtomicI32Array`, `AtomicI64Array`),
 * whose `length` is readonly and is its buffer's, so a fact about it holds
 * until the holder itself is assigned.
 */
const hasIndexLength = (ctx: CheckContext, type: i32): boolean =>
  ctx.table.isArray(type) || type === T_STRING || isAtomicArrayType(ctx.program, ctx.table, type)

/** A local whose value is a thing with a `.length`: an array, a string or an atomic array. */
const lengthHolder = (ctx: CheckContext, expr: Node): Local | null => {
  const v = localOf(ctx.program, expr)
  if (v === null) {
    return null
  }
  return hasIndexLength(ctx, v.type) ? v : null
}

/**
 * A property path the walk holds length facts about: `root`, then `fields`
 * from the root outward. `holder` is the stand-in `Local` every fact family
 * keys on, named `root.a.b` and interned once per path per body, so two spellings of `h.xs` meet on
 * one object and `forget` drops a path's facts the way it drops a variable's.
 * It is never bound to a node: `nodeLocals` cannot hand it out, so no
 * assignment can name it and the only way its facts go is the rules in the
 * header.
 */
export class PathHolder {
  root: Local
  fields: string[]
  /** The declared type each of `fields` is read off: the root's, then each link's. */
  links: i32[]
  holder: Local

  constructor(root: Local, fields: string[], links: i32[], holder: Local) {
    this.root = root
    this.fields = fields
    this.links = links
    this.holder = holder
  }
}

/**
 * The stand-in for the path `expr` spells, or `null` when it is not one a fact
 * may be keyed by: a root local, parameter or `this`, then one or more field
 * reads, ending in an array, a string or an atomic array.
 *
 * Every link is resolved on the **declared** type, the root's included — the
 * type a `Local` carries rather than the one `nodeTypes` recorded at this use.
 * A `T | null` is not a struct, so a path through one is refused however a
 * guard narrowed it here, and a last link declared `T[] | null` is not an
 * array. Nothing in this walk dereferences the path, so the narrowed type would
 * not be a miscompile *here*; it is refused anyway, because a fact about a
 * path that can be `null` is one `x.next = null` away from being about no
 * array at all, and the declared type is the rule #104's hoist is held to.
 */
const pathHolder = (walk: BoundsWalk, expr: Node): Local | null => {
  let e = unwrapBoundsParens(expr)
  while (e.kind === NodeKind.Member) {
    e = unwrapBoundsParens(e.children[0])
  }
  const fields: string[] = []
  const links: i32[] = []
  const type = declaredPathType(walk.ctx, expr, fields, links)
  if (fields.length === 0 || type < 0 || !hasIndexLength(walk.ctx, type)) {
    return null
  }
  // `declaredPathType` answered, so `e` is an identifier or `this` with a local.
  const root = walk.ctx.program.nodeLocals[e.id]
  if (root === null) {
    return null
  }
  return internHolder(walk, root, fields, links, type)
}

/** The one stand-in for the path `root.fields`, made the first time it is asked for. */
const internHolder = (walk: BoundsWalk, root: Local, fields: string[], links: i32[], type: i32): Local => {
  // No field name holds a dot, so the same root and the same fields is the
  // same name, and the name is only spelled for a path seen the first time.
  for (const path of walk.paths) {
    if (path.root === root && sameFields(path.fields, fields)) {
      return path.holder
    }
  }
  const name = `${root.name}.${fields.join(".")}`
  const holder = new Local(name, type, false, Storage.Local)
  walk.paths.push(new PathHolder(root, fields, links, holder))
  return holder
}

const sameFields = (a: string[], b: string[]): boolean => {
  if (a.length !== b.length) {
    return false
  }
  let k = 0
  while (k < a.length && k < b.length) {
    if (a[k] !== b[k]) {
      return false
    }
    k = k + 1
  }
  return true
}

/**
 * `pathHolder` for a path given as a root and its field names rather than as
 * an expression: the entry facts of `src/analysis/ranges.ts` name one that way. Every
 * link is resolved on its declared type, by the rule `declaredPathType` holds
 * an expression to, and `null` is the answer wherever that one would refuse.
 */
const internPath = (walk: BoundsWalk, root: Local, fields: string[]): Local | null => {
  const program = walk.ctx.program
  const table = walk.ctx.table
  const links: i32[] = []
  let type = root.type
  for (const name of fields) {
    if (!table.isStruct(type)) {
      return null
    }
    const info = program.structByType(type)
    if (info === null) {
      return null
    }
    const field = info.field(name)
    if (field === null) {
      return null
    }
    links.push(type)
    type = field.type
  }
  if (fields.length === 0 || (!table.isArray(type) && type !== T_STRING)) {
    return null
  }
  return internHolder(walk, root, fields, links, type)
}

/**
 * The declared type of the location `expr` names, pushing its field names on
 * to `fields` from the root outward and the declared type each is read off on
 * to `links`, or -1 where a link is not a plain struct
 * with that field. Recursive rather than a loop over the links, so that it
 * indexes nothing and has no bounds check of its own to prove.
 */
const declaredPathType = (ctx: CheckContext, expr: Node, fields: string[], links: i32[]): i32 => {
  const program = ctx.program
  const table = ctx.table
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Ident || e.kind === NodeKind.This) {
    const root = program.nodeLocals[e.id]
    return root === null ? -1 : root.type
  }
  if (e.kind !== NodeKind.Member) {
    return -1
  }
  const below = declaredPathType(ctx, e.children[0], fields, links)
  if (below < 0 || !table.isStruct(below)) {
    return -1
  }
  const info = program.structByType(below)
  if (info === null) {
    return -1
  }
  const field = info.field(e.text)
  if (field === null) {
    return -1
  }
  fields.push(e.text)
  links.push(below)
  return field.type
}

/** A local holder or a path holder: what a `.length` or an element access is stated against. */
const holderOf = (walk: BoundsWalk, expr: Node): Local | null => {
  const local = lengthHolder(walk.ctx, expr)
  if (local !== null) {
    return local
  }
  return pathHolder(walk, expr)
}

/** Every path fact goes: what a call or a `new` leaves. */
const forgetPaths = (walk: BoundsWalk, state: State): void => {
  for (const path of walk.paths) {
    forget(state, path.holder)
  }
}

/** Whether a whole-record store of `stored` (`recordStoreType`) can rewrite a field `path` reads. */
const recordRewritesPath = (stored: i32, path: PathHolder): boolean => {
  for (const link of path.links) {
    if (recordReaches(stored, link)) {
      return true
    }
  }
  return false
}

/** The facts of every path a whole-record store of `stored` can rewrite a link of. */
const forgetPathsRecord = (walk: BoundsWalk, state: State, stored: i32): void => {
  for (const path of walk.paths) {
    if (recordRewritesPath(stored, path)) {
      forget(state, path.holder)
    }
  }
}

/**
 * Whether `node` is an `await`, where the function suspends and any other task
 * may run before it resumes. What another task does is no call this walk can
 * see or summarise, so a suspension leaves what an unknown call leaves
 * (`forgetCallEffects`): a length checked before it says nothing after it.
 */
export const isAwait = (node: Node): boolean => node.kind === NodeKind.Unary && node.text === "await"

/**
 * What a call leaves: every array length, a callee holding the same array may
 * move `len`; and every path, string or array, because a callee can store to
 * any field it can reach. Array-typed paths go in the first half as well,
 * which is harmless; the second is what takes the string ones.
 */
const forgetCallEffects = (walk: BoundsWalk, state: State): void => {
  forgetArrayLengths(walk.ctx, state)
  forgetPaths(walk, state)
}

/**
 * The facts of every path that names `field` on any link. By name and not by
 * struct type, so a store through a second holder of the same object is
 * caught without the walk knowing the two alias.
 */
const forgetPathsThrough = (walk: BoundsWalk, state: State, field: string): void => {
  for (const path of walk.paths) {
    if (path.fields.indexOf(field) >= 0) {
      forget(state, path.holder)
    }
  }
}

/** `v` is rebound: its own facts go, and so does every path rooted at it. */
const forgetLocal = (walk: BoundsWalk, state: State, v: Local): void => {
  forget(state, v)
  for (const path of walk.paths) {
    if (path.root === v) {
      forget(state, path.holder)
    }
  }
}

/**
 * Integer types only. An `f64` index is truncated toward zero by `fptosi`, and
 * a proof about the double is not a proof about the truncation once `NaN` and
 * the values past `2^63` are in the picture, so `--number-mode f64` gets the
 * constant-index proofs and nothing else. A ranged integer is an `i32` in
 * both modes (WP31 §5), so it keeps the proofs an `i32` gets.
 */
const isIndexType = (table: TypeTable, type: i32): boolean =>
  type === T_I32 || type === T_I64 || isUnsigned(type) || table.isRanged(type)

/** A local that can be an index: an integer, signed, unsigned or ranged. */
const indexLocal = (ctx: CheckContext, expr: Node): Local | null => {
  const v = localOf(ctx.program, expr)
  if (v === null || !isIndexType(ctx.table, v.type)) {
    return null
  }
  return v
}

/** Two index locals of one base type, which a ranged local and an `i32` are: an `ordered` fact relates only these. */
const sameBase = (ctx: CheckContext, a: Local, b: Local): boolean =>
  ctx.table.baseOf(a.type) === ctx.table.baseOf(b.type)

/** An index local and the literal added to it: `i + c`, as `offsetIndex` reads it. */
export class Offset {
  v: Local
  c: i32

  constructor(v: Local, c: i32) {
    this.v = v
    this.c = c
  }
}

/**
 * `i + c` or `c + i`, with `c` a literal of 1 or more and `i` an index local:
 * the second, third and fourth element of a loop that reads several a pass.
 * Only where the sum is exact. A signed add is checked or proven, so
 * `i + c` either panics or is the true sum, never a wrap to a small value,
 * and a fact or an access stated about the sum is one about `i`. For an
 * unsigned `i`, whose add wraps by definition, there is no such sum, and
 * nothing is read.
 */
export const offsetIndex = (ctx: CheckContext, expr: Node): Offset | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Binary || e.text !== "+" || !checksOverflow(ctx.program, ctx.table, e)) {
    return null
  }
  const left = indexLocal(ctx, e.children[0])
  const right = indexLocal(ctx, e.children[1])
  if (left !== null && literalValue(e.children[1]) >= 1) {
    return new Offset(left, literalValue(e.children[1]))
  }
  if (right !== null && literalValue(e.children[0]) >= 1) {
    return new Offset(right, literalValue(e.children[0]))
  }
  return null
}

/** The two sides of `e - c`, with `c` a literal of 1 or more. */
class MinusLiteral {
  base: Node
  c: i32

  constructor(base: Node, c: i32) {
    this.base = base
    this.c = c
  }
}

/**
 * `e - c` with `c` a literal of 1 or more, where the difference is exact: a
 * signed subtraction is checked or proven, as `offsetIndex`'s sum is, so a
 * bound below it is one `c` below `e`.
 */
const minusLiteral = (ctx: CheckContext, expr: Node): MinusLiteral | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Binary || e.text !== "-" || !checksOverflow(ctx.program, ctx.table, e)) {
    return null
  }
  const c = literalValue(e.children[1])
  return c >= 1 ? new MinusLiteral(e.children[0], c) : null
}

/**
 * Whether `call` is the builtin `toI32` itself, resolved the way the checker
 * resolved it: a plain identifier with no user function behind it
 * (`nodeCallees` is `null`), no local holding a function reference
 * (`nodeLocals`: a call through one has no callee recorded either) and no
 * `nish:` import renaming another builtin to that spelling (`nodeBuiltins` is
 * `""`). A user function or a local called `toI32` wins over the builtin, and
 * it may answer anything, so the spelling alone is never trusted.
 */
const isBuiltinToI32 = (program: CheckedProgram, call: Node): boolean =>
  isBuiltinConversion(program, call, "toI32")

/** `isBuiltinToI32`'s question about any one-argument builtin conversion. */
export const isBuiltinConversion = (program: CheckedProgram, call: Node, name: string): boolean => {
  const callee = call.children[0]
  return (
    callee.kind === NodeKind.Ident &&
    callee.text === name &&
    program.nodeCallees[call.id] === null &&
    program.nodeLocals[callee.id] === null &&
    program.nodeBuiltins[call.id] === "" &&
    call.children[1].children.length === 1
  )
}

/**
 * The range `toI32(x)` lands in when `x`'s type declares one that fits in
 * `i32` (WP31 §8), or `null`. `u8` and `u16` widen with `zext`, and a ranged
 * value is already the `i32` it converts to, so the declaration bounds the
 * result. `u32` and `u64` declare a range past `INT_MAX`, where the
 * conversion keeps the low 32 bits and reads them signed, so their declared
 * range states nothing here. An unsigned value whose shape bounds it below
 * 2^31 (`unsignedRange`) converts to itself, though: `toI32(w & 16777215)`
 * is in `[0, 16777215]` whatever `w` is. A builtin whose answer is documented
 * to land in `[0, top]` (`builtinAnswerTop`) converts to itself in either
 * number mode: `toI32(s.charCodeAt(i))` is a byte.
 */
const convertedRange = (walk: BoundsWalk, expr: Node): DeclaredRange | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Call || !isBuiltinToI32(walk.ctx.program, e)) {
    return null
  }
  const arg = e.children[1].children[0]
  const top = builtinAnswerTop(walk.ctx.program, walk.ctx.table, unwrapBoundsParens(arg))
  if (top >= 0) {
    return new DeclaredRange(toI64(0), toI64(top))
  }
  const declared = unsignedRange(walk, arg)
  return declared !== null && declared.hi <= I32_MAX ? declared : null
}

/**
 * The range an unsigned expression's shape bounds it to whatever its operands
 * hold, or its type's declared range, or `null` for a value of any other type.
 * A constant (`constantValue`) is the one value it is, `x & y` is at most the
 * smaller of the two sides' tops — so `x & C` is in `[0, C]` —, `x >>> k` is
 * below `2^(bits - k)` and `x % C` below `C`. A `u64`'s declared range stops
 * at 2^63 - 1 (`TypeTable.declaredRange`) where the type does not, so it
 * bounds nothing here. `maskedRange` reads the same three operators on a
 * signed operand, from the walk's state: this one has no state to read, only
 * the shape and the declared type, and answers in the declared domain that
 * `convertedRange` compares with `INT_MAX`.
 */
const unsignedRange = (walk: BoundsWalk, expr: Node): DeclaredRange | null => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(expr)
  const c = constantValue(walk, e)
  if (c >= 0) {
    return new DeclaredRange(toI64(c), toI64(c))
  }
  const type = ctx.program.nodeTypes[e.id]
  if (type < 0 || !isUnsigned(type)) {
    return type < 0 ? null : ctx.table.declaredRange(type)
  }
  if (e.kind === NodeKind.Binary && e.text === "&") {
    const a = unsignedRange(walk, e.children[0])
    const b = unsignedRange(walk, e.children[1])
    if (a !== null && (b === null || a.hi <= b.hi)) {
      return new DeclaredRange(toI64(0), a.hi)
    }
    if (b !== null) {
      return new DeclaredRange(toI64(0), b.hi)
    }
  }
  const k = e.kind === NodeKind.Binary ? constantValue(walk, e.children[1]) : -1
  // A count past 62 bits wide would leave `2^(bits - k)` outside an `i64`.
  if (e.text === ">>>" && k >= 1 && k < intBits(type) && intBits(type) - k <= 62) {
    return new DeclaredRange(toI64(0), (toI64(1) << toI64(intBits(type) - k)) - toI64(1))
  }
  if (e.text === "%" && k >= 1) {
    return new DeclaredRange(toI64(0), toI64(k - 1))
  }
  return type === T_U64 ? null : ctx.table.declaredRange(type)
}

/**
 * The quotient in `toI32(a / b)`, `toU8`, `toU16` or `toU32` when it is
 * already of `type`, the conversion's own, or `null`. The conversion emits
 * nothing then, so the value has the quotient's range: wrapping a division as
 * NL8006's review edit does, `toI32(a / 4) + 1`, keeps the proof that lets
 * `a / 4 + 1` skip its overflow check. That holds for a conversion written by
 * hand as well: `toI32(a / 4) + 1` or `ys[toI32(a / 4)]` in a program that
 * never ran the edit now drops the check the quotient's range proves, where
 * 0.38.0 kept it. Only a quotient, the shape the edit writes: any other
 * argument keeps the conversion's own range, as before.
 */
const identityConversionOf = (program: CheckedProgram, table: TypeTable, e: Node, type: i32): Node | null => {
  if (e.kind !== NodeKind.Call) {
    return null
  }
  const own =
    (type === T_I32 && isBuiltinConversion(program, e, "toI32")) ||
    (type === T_U8 && isBuiltinConversion(program, e, "toU8")) ||
    (type === T_U16 && isBuiltinConversion(program, e, "toU16")) ||
    (type === T_U32 && isBuiltinConversion(program, e, "toU32"))
  if (!own) {
    return null
  }
  const arg = e.children[1].children[0]
  if (arg.kind !== NodeKind.Binary || arg.text !== "/") {
    return null
  }
  const argType = program.nodeTypes[arg.id]
  return argType >= 0 && table.baseOf(argType) === type ? arg : null
}

/**
 * `w.length` on a local or a path: the expression a bound is stated against.
 *
 * `toI32(w.length)` is accepted as the same expression, because every fact
 * this file draws from a length needs only `0 <= value <= w.length`, and the
 * conversion keeps both. In i32 mode `.length` is already an `i32` and the
 * conversion is the identity. Under `--number-mode f64` `.length` is the
 * `sitofp` of the header's `i64`, exact below `2^53`, and `toI32` lowers it
 * with the saturating `llvm.fptosi.sat.i32.f64`: the answer is the length
 * itself, or `2^31 - 1` for a longer one — never negative and never past the
 * length. That is what lets a program, `std/text` among them, hoist
 * `const n: i32 = toI32(s.length)`, the one spelling that compiles in both
 * modes, and keep the proof `const n = s.length` gets. Only `toI32`: another
 * target changes the type the facts are stated in, and nothing asks for it.
 */
const lengthOf = (walk: BoundsWalk, expr: Node): Local | null => {
  let e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Call && isBuiltinToI32(walk.ctx.program, e)) {
    e = unwrapBoundsParens(e.children[1].children[0])
  }
  if (e.kind !== NodeKind.Member || e.text !== "length") {
    return null
  }
  return holderOf(walk, e.children[0])
}

/**
 * The array whose `.length` `expr` reads exactly: the bare member, or `toI32`
 * of it where the length is already an `i32` and the conversion is the
 * identity. Under `--number-mode f64` the saturating `toI32` may stop short of
 * the length, which is all `lengthOf` asks and too little for the smaller side
 * of a comparison between two lengths, or for the size an array is built with.
 */
const exactArrayLengthOf = (walk: BoundsWalk, expr: Node): Local | null => {
  let e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Call && isBuiltinToI32(walk.ctx.program, e)) {
    e = unwrapBoundsParens(e.children[1].children[0])
    if (walk.ctx.program.nodeTypes[e.id] !== T_I32) {
      return null
    }
  }
  if (e.kind !== NodeKind.Member || e.text !== "length") {
    return null
  }
  const holder = holderOf(walk, e.children[0])
  return holder !== null && walk.ctx.table.isArray(holder.type) ? holder : null
}

/**
 * The `u8`, `u16` or `u32` local `expr` reads, alone or through `toU32`: the
 * index side of the unsigned guard `toU32(i) < toU32(w.length)`, whose
 * compare is a `u32` one. `toU32` widens a `u8` or `u16` with `zext` and is
 * the identity on a `u32`, so the compared value is the index's own. A `u64`
 * is not one: `toU32` keeps its low 32 bits, which may be below the length
 * while the index is not.
 */
const unsignedIndexOf = (ctx: CheckContext, expr: Node): Local | null => {
  let e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Call && isBuiltinConversion(ctx.program, e, "toU32")) {
    e = e.children[1].children[0]
  }
  const v = localOf(ctx.program, e)
  if (v === null || (v.type !== T_U8 && v.type !== T_U16 && v.type !== T_U32)) {
    return null
  }
  return v
}

/**
 * `toU32(w.length)`: the length side of the unsigned guard, and the one
 * spelling of a length an unsigned index compares with in both number modes.
 * A length is a non-negative `i32` in i32 mode, which `toU32` keeps as it is,
 * and an `f64` under `--number-mode f64`, which it lowers with the saturating
 * `llvm.fptoui.sat`: never past the length, so `i < toU32(w.length)` is
 * `i < w.length` or stronger. It is accepted in the guard alone, not where
 * `lengthOf` is, because a fact stated about a `u32` copy of a length would
 * meet unsigned arithmetic that wraps at zero (`toU32(w.length) - 1`).
 */
const unsignedLengthOf = (walk: BoundsWalk, expr: Node): Local | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Call || !isBuiltinConversion(walk.ctx.program, e, "toU32")) {
    return null
  }
  return lengthOf(walk, e.children[1].children[0])
}

/**
 * The non-negative integer a literal denotes, or -1. Written as decimal digits
 * only: `0x10` and `1_0` are normalised differently by the two front ends, and
 * a bound that only one compiler folds is a bound that makes the two disagree
 * about a bounds check.
 */
export const literalValue = (expr: Node): i32 => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Number) {
    return -1
  }
  const written = e.text
  if (written.length === 0) {
    return -1
  }
  let value: i64 = 0
  let k = 0
  while (k < written.length) {
    const c = written.charCodeAt(k)
    if (c < 48 || c > 57) {
      return -1
    }
    value = value * toI64(10) + toI64(c - 48)
    // Bounds live in `i32` at the source level; a literal past that is not a
    // bound anybody wrote on purpose. `INT_MAX` itself is left out too, so that
    // `n + 1`, which every caller computes from a literal, is still an `i32`:
    // the compiler's own arithmetic is checked like any program's. Bailing out here rather than after the
    // last digit is also what keeps the `i64` fold from overflowing on a long
    // run of digits, which would be undefined behaviour inside the very check
    // that is deciding whether a program is safe.
    if (value >= I32_MAX) {
      return -1
    }
    k = k + 1
  }
  return toI32(value)
}

/** `-1` as written: a minus sign before the literal `1`. */
const isMinusOne = (expr: Node): boolean => {
  const e = unwrapBoundsParens(expr)
  return e.kind === NodeKind.Unary && e.text === "-" && literalValue(e.children[0]) === 1
}

/**
 * The value of `expr` when it is a non-negative integer constant below
 * `INT_MAX`, read as a literal is (`literalValue`), or -1. A constant is
 *
 *   - a literal;
 *   - a builtin integer conversion of one that fits its target type:
 *     `toU64(0)`, `toU8(255)`, but never `toU8(300)`, which keeps the low
 *     byte;
 *   - `enumCount(k)`, whose count the checker recorded on the call;
 *   - a folded module constant of an integer type (`program.nodeConstants`);
 *   - the `.length` of a constant table or a module storage (`fixedLength`);
 *   - a function-level `const` of an integer type whose initialiser is one of
 *     these (`BoundsWalk.constLocals`). A `const` is never rebound, so its
 *     value holds wherever it is read. A `let` never counts, even one nothing
 *     writes again, and neither does a field.
 */
const constantValue = (walk: BoundsWalk, expr: Node): i32 => {
  const e = unwrapBoundsParens(expr)
  const n = literalValue(e)
  if (n >= 0) {
    return n
  }
  const program = walk.ctx.program
  if (e.kind === NodeKind.Call) {
    const count = enumCountOf(program, e, "enumCount")
    return count >= 0 ? count : convertedConstant(program, e)
  }
  if (e.kind === NodeKind.Member && e.text === "length") {
    const length = fixedLength(program, e.children[0])
    return length >= toI64(0) && length < I32_MAX ? toI32(length) : -1
  }
  if (e.kind !== NodeKind.Ident) {
    return -1
  }
  const constant = program.nodeConstants[e.id]
  if (constant !== null) {
    const fits = constant.intValue >= toI64(0) && constant.intValue < I32_MAX
    return constant.folded && isInteger(constant.type) && fits ? toI32(constant.intValue) : -1
  }
  const v = program.nodeLocals[e.id]
  let k = 0
  while (v !== null && k < walk.constLocals.length) {
    if (walk.constLocals[k] === v) {
      return walk.constValues[k]
    }
    k = k + 1
  }
  return -1
}

/**
 * How many distinct values the enum of `e`'s argument has, when `e` calls the
 * builtin `name`, `enumCount` or `enumOrdinal`, or -1. The checker records it
 * on both calls (`checkEnumBuiltin`).
 */
const enumCountOf = (program: CheckedProgram, e: Node, name: string): i32 =>
  e.kind === NodeKind.Call && isBuiltinConversion(program, e, name) ? toI32(program.nodeCaseValues[e.id]) : -1

/** The literal a builtin integer conversion `call` converts, when it fits the target type, or -1. */
const convertedConstant = (program: CheckedProgram, call: Node): i32 => {
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Ident) {
    return -1
  }
  const name = callee.text
  let most = -1
  if (name === "toU8") {
    most = 255
  } else if (name === "toU16") {
    most = 65535
  } else if (name === "toI32" || name === "toU32" || name === "toI64" || name === "toU64") {
    // `literalValue` answers below `INT_MAX`, which fits each of them.
    most = 2147483647
  }
  if (most < 0 || !isBuiltinConversion(program, call, name)) {
    return -1
  }
  const n = literalValue(call.children[1].children[0])
  return n >= 0 && n <= most ? n : -1
}

/**
 * `declaredValueRange`, with a constant (`constantValue`) read as the one
 * value it is.
 */
const constantOrDeclaredRange = (walk: BoundsWalk, expr: Node): DeclaredRange | null => {
  const n = constantValue(walk, expr)
  if (n >= 0) {
    return new DeclaredRange(toI64(n), toI64(n))
  }
  return declaredValueRange(walk.ctx, expr)
}

/**
 * The values `expr` can have whatever the state says, or `null` when only a
 * fact could tell: one value for a literal, a negated literal or a folded
 * integer constant, `[0, N - 1]` for the ordinal of an enum of `N` values, and
 * the declared range of a ranged or unsigned type.
 */
const declaredValueRange = (ctx: CheckContext, expr: Node): DeclaredRange | null => {
  const e = unwrapBoundsParens(expr)
  const n = literalValue(e)
  if (n >= 0) {
    return new DeclaredRange(toI64(n), toI64(n))
  }
  if (e.kind === NodeKind.Unary && e.text === "-") {
    const negated = literalValue(e.children[0])
    if (negated >= 0) {
      return new DeclaredRange(toI64(-negated), toI64(-negated))
    }
  }
  if (e.kind === NodeKind.Ident) {
    const constant = ctx.program.nodeConstants[e.id]
    if (constant !== null && constant.folded && isInteger(constant.type) && constant.intIsExact()) {
      return new DeclaredRange(constant.intValue, constant.intValue)
    }
  }
  const count = enumCountOf(ctx.program, e, "enumOrdinal")
  if (count > 0) {
    return new DeclaredRange(toI64(0), toI64(count) - toI64(1))
  }
  return ctx.table.declaredRange(ctx.program.nodeTypes[e.id])
}

/** Whether no value `range` allows is `n`. */
const rangeExcludes = (range: DeclaredRange | null, n: i64): boolean =>
  range !== null && (range.lo > n || range.hi < n)

/**
 * Whether `dividend / divisor` cannot fail: the divisor is not zero, and the
 * signed overflow `MIN / -1` cannot happen because the divisor is not `-1` or
 * the dividend is not negative. Each half comes from what the expression is —
 * a literal, a constant, a declared range, which is how an unsigned divisor
 * is never `-1` — or from a guard on a local: `d > 0`, or `d !== 0` and
 * `d !== -1` (`FactKind.Excludes`).
 */
const provesDivisor = (walk: BoundsWalk, state: State, dividend: Node, divisor: Node): boolean => {
  const ctx = walk.ctx
  // A positive literal of any width, `60000000000` too, is neither zero nor `-1`.
  if (anyLiteral(divisor) >= toI64(1)) {
    return true
  }
  const range = constantOrDeclaredRange(walk, divisor)
  const d = indexLocal(ctx, divisor)
  const zero: i64 = 0
  const minusOne: i64 = -1
  const nonZero =
    rangeExcludes(range, zero) || (d !== null && (minValueOf(state, d) >= 1 || knownExcludes(state, d, 0)))
  if (!nonZero) {
    return false
  }
  if (
    rangeExcludes(range, minusOne) ||
    (d !== null && (knownNonNegative(state, d) || knownExcludes(state, d, -1)))
  ) {
    return true
  }
  const top = constantOrDeclaredRange(walk, dividend)
  const x = indexLocal(ctx, dividend)
  return (top !== null && top.lo >= zero) || (x !== null && knownNonNegative(state, x))
}

/**
 * Record the verdict for an integer `/`, `%`, `/=` or `%=` at `node`, judged
 * in the state its divisor has been evaluated in, which is where the emitter
 * writes the check. A proof goes into `nodeProvenIndex`, beside the accesses',
 * and `emitIntBinary` leaves the check out.
 */
const judgeDivision = (walk: BoundsWalk, state: State, node: Node): void => {
  // Only pass 2 judges a divisor, as only it judges a range entry: the
  // whole-program walks of `src/analysis/ranges.ts` revisit only the bodies an access
  // keeps open, so a proof drawn there would depend on which those were.
  if (walk.tables !== null) {
    return
  }
  const op = node.text
  if (op !== "/" && op !== "%" && op !== "/=" && op !== "%=") {
    return
  }
  const ctx = walk.ctx
  const left = ctx.program.nodeTypes[node.children[0].id]
  if (left < 0 || !isInteger(ctx.table.baseOf(left))) {
    return
  }
  if (!provesDivisor(walk, state, node.children[0], node.children[1])) {
    return
  }
  noteProof(walk, node)
}

/** A check proved away at `node`: into the side table, or aside until the caller commits it. */
const noteProof = (walk: BoundsWalk, node: Node): void => {
  if (!walk.ctx.program.nodeProvenIndex[node.id]) {
    walk.proved.push(node)
    if (walk.record) {
      walk.ctx.program.nodeProvenIndex[node.id] = true
    }
  }
}

/** `xs.pop()` on an array receiver, which panics on an empty array (`emitPop`). */
const isArrayPop = (ctx: CheckContext, call: Node): boolean => {
  const callee = unwrapBoundsParens(call.children[0])
  if (callee.kind !== NodeKind.Member || callee.text !== "pop" || call.children[1].children.length > 0) {
    return false
  }
  return ctx.table.isArray(ctx.program.nodeTypes[callee.children[0].id])
}

/**
 * Record the verdict for a `pop`: proven where its receiver is known to hold
 * an element, which `if (xs.length > 0)` says. Pass 2 alone judges it.
 */
const judgePop = (walk: BoundsWalk, state: State, call: Node): void => {
  if (walk.tables !== null) {
    return // pass 2 only, as `judgeDivision` says
  }
  const holder = holderOf(walk, unwrapBoundsParens(call.children[0]).children[0])
  if (holder !== null && knownMinLength(state, holder, 1)) {
    noteProof(walk, call)
  }
}

// ---- Conditions -------------------------------------------------------------------

/**
 * The value of an integer literal in any radix, or -1 for anything else. The
 * overflow ranges read it; `literalValue`, which the bounds proofs read, stays
 * decimal-only so that the accesses it proves are the ones it proved before.
 * A literal the checker accepted fits its type, so a value read here past
 * `i64` (which `parseIntegerLiteral` wraps) is never one an `i32` operand holds:
 * a `u64` at or above 2^63, and the 2^63 under `i64`'s minimum, read below
 * zero, and every caller takes a value below zero as no literal: a defence no
 * test pins, since removing it leaves every `wide_literal_bounds` verdict as it is.
 */
const anyLiteral = (expr: Node): i64 => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Number) {
    return toI64(-1)
  }
  return parseIntegerLiteral(e.text)
}

/** The local `v` when `expr` is `v * v` at `i32`, the shape a loop bounded by a square root is written in. */
const squaredLocal = (ctx: CheckContext, expr: Node): Local | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Binary || e.text !== "*") {
    return null
  }
  const a = indexLocal(ctx, e.children[0])
  const b = indexLocal(ctx, e.children[1])
  if (a === null || b === null) {
    return null
  }
  return a === b && ctx.table.baseOf(a.type) === T_I32 ? a : null
}

/** `floor(sqrt(n))` for `0 <= n < 2^31`, by bisection, so no float rounding decides a bound. */
const squareRootFloor = (n: i32): i32 => {
  let lo: i64 = 0
  let hi: i64 = 46341
  while (lo < hi) {
    const mid: i64 = (lo + hi + toI64(1)) >> toI64(1)
    if (mid * mid <= toI64(n)) {
      lo = mid
    } else {
      hi = mid - toI64(1)
    }
  }
  return toI32(lo)
}

/**
 * What `lo < hi` (or `lo <= hi`) proves. Four shapes carry a bound worth
 * recording; everything else says nothing this domain can hold.
 */
/** The two index locals of `toI64(a) * toI64(b)`, the product a caller contract tests (`ATOM_PRODUCT_OVER`); null for any other shape. */
const productFactors = (walk: BoundsWalk, expr: Node): Local[] | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Binary || e.text !== "*") {
    return null
  }
  const a = widenedLocal(walk, e.children[0])
  const b = widenedLocal(walk, e.children[1])
  return a === null || b === null ? null : [a, b]
}

/** The index local `v` of `toI64(v)`, or null. */
const widenedLocal = (walk: BoundsWalk, expr: Node): Local | null => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Call || !isBuiltinConversion(walk.ctx.program, e, "toI64")) {
    return null
  }
  return indexLocal(walk.ctx, e.children[1].children[0])
}

/**
 * The value of a decimal literal in `[0, 2^31 - 1]`, written `C` or
 * `toI64(C)`; -1 for anything else. Not `literalValue`, which leaves out
 * `2^31 - 1` itself: that is the cap a pixel count is written against.
 */
const productCapOf = (walk: BoundsWalk, expr: Node): i32 => {
  const e = unwrapBoundsParens(expr)
  const literal =
    e.kind === NodeKind.Call && isBuiltinConversion(walk.ctx.program, e, "toI64")
      ? e.children[1].children[0]
      : e
  if (literal.kind !== NodeKind.Number || literal.text.length === 0 || literal.text.length > 10) {
    return -1
  }
  let value: i64 = toI64(0)
  let k = 0
  while (k < literal.text.length) {
    const digit = literal.text.charCodeAt(k) - 48
    if (digit < 0 || digit > 9) {
      return -1
    }
    value = value * toI64(10) + toI64(digit)
    k = k + 1
  }
  return value > I32_MAX ? -1 : toI32(value)
}

const orderFacts = (walk: BoundsWalk, state: State, lo: Node, hi: Node, strict: boolean): Fact[] => {
  const ctx = walk.ctx
  const out: Fact[] = []
  const loVar = indexLocal(ctx, lo)
  const hiVar = indexLocal(ctx, hi)
  const loConst = constantValue(walk, lo)
  const hiConst = constantValue(walk, hi)
  const hiLength = lengthOf(walk, hi)

  // `i < w.length`: the fact the whole analysis is built around.
  if (loVar !== null && hiLength !== null && strict) {
    out.push(new Fact(FactKind.Below, loVar, hiLength, 0))
  }
  // `i + c < w.length`, `i + c < n` with `n` a hoisted length, and `i + c < N`
  // for a literal `N`: the guard of a loop that reads `c + 1` elements a pass.
  // The sum is exact (`offsetIndex`), so the bound is one on `i`, `c` short of
  // the plain one. A non-strict compare reaches one less, and nothing at all
  // past a length when `c` is 0, which `offsetIndex` does not answer.
  const loOffset = offsetIndex(ctx, lo)
  if (loOffset !== null) {
    const reach = strict ? loOffset.c : loOffset.c - 1
    if (hiLength !== null) {
      out.push(new Fact(FactKind.Below, loOffset.v, hiLength, reach))
    }
    if (hiVar !== null) {
      // `n <= w.length` passes the reach on as it is, and `n < w.length` one further.
      for (const above of holdersAbove(state, hiVar)) {
        out.push(
          new Fact(FactKind.Below, loOffset.v, above, knownBelow(state, hiVar, above) ? reach + 1 : reach)
        )
      }
    }
    if (hiConst >= 0) {
      const bound = (strict ? hiConst : hiConst + 1) - loOffset.c
      if (bound >= 1) {
        out.push(new Fact(FactKind.MaxIndex, loOffset.v, null, bound))
      }
    }
  }
  // `i < w.length - c` and `i <= n - c`, with `n` a hoisted length: the guard
  // of a loop that reads `c` elements at once from `i`, as a vector access
  // does. The difference is exact (`checksOverflow`), so `i + c` is at most
  // the length, and `i` reaches `c - 1` past itself (`c` for a strict compare).
  const hiMinus = minusLiteral(ctx, hi)
  if (loVar !== null && hiMinus !== null) {
    const reach = strict ? hiMinus.c : hiMinus.c - 1
    const length = lengthOf(walk, hiMinus.base)
    if (length !== null) {
      out.push(new Fact(FactKind.Below, loVar, length, reach))
    }
    const n = indexLocal(ctx, hiMinus.base)
    if (n !== null) {
      for (const above of holdersAbove(state, n)) {
        out.push(new Fact(FactKind.Below, loVar, above, knownBelow(state, n, above) ? reach + 1 : reach))
      }
    }
  }
  // `len <= w.length - off` (or `<`), with `n` a hoisted length serving for
  // `w.length`: `off + len <= w.length`, the window `[off, off + len)` a
  // buffer call checks (`provesWindow`). The difference is exact
  // (`checksOverflow`), so the sum is too once both are non-negative.
  const hiRest = unwrapBoundsParens(hi)
  if (
    loVar !== null &&
    hiRest.kind === NodeKind.Binary &&
    hiRest.text === "-" &&
    checksOverflow(ctx.program, ctx.table, hiRest)
  ) {
    const off = indexLocal(ctx, hiRest.children[1])
    if (off !== null) {
      const length = lengthOf(walk, hiRest.children[0])
      if (length !== null) {
        out.push(windowFact(off, loVar, length))
      }
      const n = indexLocal(ctx, hiRest.children[0])
      if (n !== null) {
        for (const above of holdersAbove(state, n)) {
          out.push(windowFact(off, loVar, above))
        }
      }
    }
  }
  // `toU32(i) < toU32(w.length)`: the same fact, for the unsigned index that
  // cannot be compared with the `i32` length as it is.
  const unsignedVar = unsignedIndexOf(ctx, lo)
  const unsignedLength = unsignedLengthOf(walk, hi)
  if (unsignedVar !== null && unsignedLength !== null && strict) {
    out.push(new Fact(FactKind.Below, unsignedVar, unsignedLength, 0))
  }
  // `a < b` / `a <= b` between two index locals of one base: `a <= b`, what a
  // range check with both ends locals needs between them (`provesRange`).
  if (loVar !== null && hiVar !== null && loVar !== hiVar && sameBase(ctx, loVar, hiVar)) {
    out.push(new Fact(FactKind.Ordered, loVar, hiVar, 0))
  }
  // `toI64(a) * toI64(b) <= C` for two index locals and a literal cap.
  const factors = productFactors(walk, lo)
  const cap = productCapOf(walk, hi)
  if (factors !== null && cap >= 0 && (!strict || cap >= 1)) {
    out.push(new Fact(FactKind.Product, factors[0], factors[1], strict ? cap - 1 : cap))
  }
  // `i < n` / `i <= n`.
  if (loVar !== null && hiConst >= 0) {
    out.push(new Fact(FactKind.MaxIndex, loVar, null, strict ? hiConst : hiConst + 1))
  }
  // `i < e` for any `e` at all: an `i32` that is less than another `i32` is at
  // most `INT_MAX - 1`, which is `maxIndex(i, INT_MAX)`. No access is proved
  // by a bound that large, but it is what proves `i + 1` cannot overflow in
  // `for (let i = 0; i < n; i++)` whatever `n` is (`judgeOverflow`). Only at
  // `i32`, the one width whose top fits the family; an `i64` `i < n` says
  // nothing it can hold.
  if (loVar !== null && strict && hiConst < 0 && ctx.table.baseOf(loVar.type) === T_I32) {
    out.push(new Fact(FactKind.MaxIndex, loVar, null, toI32(I32_MAX)))
  }
  // `n < i` / `n <= i`: a lower bound. Zero is the one an access needs, and a
  // floor above it is what lets `i - 1` keep one.
  if (hiVar !== null && loConst >= 0) {
    out.push(new Fact(FactKind.NonNegative, hiVar, null, 0))
    out.push(new Fact(FactKind.MinValue, hiVar, null, strict ? loConst + 1 : loConst))
  }
  // `n < w.length` / `n <= w.length`: §2.2's length guard.
  if (loConst >= 0 && hiLength !== null) {
    out.push(new Fact(FactKind.MinLength, hiLength, null, strict ? loConst + 1 : loConst))
  }
  // `i <= w.length`, which is not a proof on its own but is what a later
  // `k < i` needs to become `k < w.length`.
  if (loVar !== null && hiLength !== null && !strict) {
    out.push(new Fact(FactKind.AtMost, loVar, hiLength, 0))
  }
  // `src.length <= dst.length` (or `<`) between two holders, strings or
  // arrays: what a `parallelMapInto(src, dst, f)` call needs
  // (`judgeParallelLength`), and what proves `s.slice(p.length)` under
  // `if (p.length <= s.length)`. A string's length moves only when its
  // variable is rebound, which forgets the fact; an array's can move at any
  // call, and `forgetArrayLengths` drops the fact with an array on either side.
  const loHolder = exactLengthOf(walk, lo)
  if (
    loHolder !== null &&
    hiLength !== null &&
    loHolder !== hiLength &&
    (loHolder.type === T_STRING || ctx.table.isArray(loHolder.type))
  ) {
    out.push(new Fact(FactKind.AtMost, loHolder, hiLength, 0))
  }
  // `i * i <= n` with `n` below a literal: `|i|` is at most the square root.
  // The product was checked or proven where the condition ran, so it is the
  // true square — which is what lets a sieve's `j += i` be proven under
  // `for (let i = 2; i * i <= n; i++)`.
  const root = squaredLocal(ctx, lo)
  if (root !== null) {
    let ceiling = hiConst >= 0 ? hiConst + 1 : -1
    if (hiVar !== null) {
      ceiling = maxIndexOf(state, hiVar)
    }
    if (ceiling >= 1) {
      // `i * i < ceiling` (or `<= ceiling - 1`), so `i <= isqrt(ceiling - 1)`.
      out.push(new Fact(FactKind.MaxIndex, root, null, squareRootFloor(ceiling - 1) + 1))
    }
  }
  // `i < n` / `i <= n` where `n` is below a literal: `i` is below it too, one
  // further for a strict compare. It is what bounds a loop over a parameter
  // every caller passes a literal for (`src/analysis/ranges.ts`).
  if (loVar !== null && hiVar !== null) {
    const bound = maxIndexOf(state, hiVar)
    const below = strict ? bound - 1 : bound
    if (bound >= 0 && below >= 1) {
      out.push(new Fact(FactKind.MaxIndex, loVar, null, below))
    }
  }
  // `i < n` where `n` is itself bounded by a length: the hoisted-length loop.
  // Transitivity is applied here, at the point the condition is evaluated,
  // rather than stored as a rule, so the resulting `below` is invalidated by
  // everything that invalidates a `below`.
  if (loVar !== null && hiVar !== null && strict) {
    for (const above of holdersAbove(state, hiVar)) {
      out.push(new Fact(FactKind.Below, loVar, above, 0))
    }
  }
  // A `w.length` on the low side bounds the length from *above*, which proves
  // no access, so there is deliberately no further shape here.
  return out
}

/** What `a === b` proves: a literal pins an index's range and a length's floor. */
const equalityFacts = (walk: BoundsWalk, left: Node, right: Node): Fact[] => {
  const out: Fact[] = []
  addEqualityFacts(walk, out, left, right)
  addEqualityFacts(walk, out, right, left)
  return out
}

const addEqualityFacts = (walk: BoundsWalk, out: Fact[], value: Node, other: Node): void => {
  const n = constantValue(walk, other)
  if (n < 0) {
    return
  }
  const v = indexLocal(walk.ctx, value)
  if (v !== null) {
    out.push(new Fact(FactKind.MinValue, v, null, n))
    out.push(new Fact(FactKind.MaxIndex, v, null, n + 1))
  }
  const holder = lengthOf(walk, value)
  if (holder !== null) {
    out.push(new Fact(FactKind.MinLength, holder, null, n))
  }
}

/**
 * What `a !== b` proves where it holds: nothing on its own, but a literal at
 * one end of a range already known moves that end in by one. `n !== 0` on a
 * non-negative `n` is `n >= 1`, which is what makes `n - 1` a valid index in
 * the recursion that counts `n` down, and `i !== n` on an `i <= n` is `i < n`.
 */
const disequalityFacts = (walk: BoundsWalk, state: State, left: Node, right: Node): Fact[] => {
  const out: Fact[] = []
  addDisequalityFacts(walk, state, out, left, right)
  addDisequalityFacts(walk, state, out, right, left)
  return out
}

const addDisequalityFacts = (walk: BoundsWalk, state: State, out: Fact[], value: Node, other: Node): void => {
  const n = constantValue(walk, other)
  // A length is never negative, so `xs.length !== 0` is `xs.length >= 1`:
  // `xs.length === 0 ? none : xs[0]` reads in bounds on its false side.
  const holder: Local | null = n === 0 ? lengthOf(walk, value) : null
  if (holder !== null) {
    out.push(new Fact(FactKind.MinLength, holder, null, 1))
  }
  const v = indexLocal(walk.ctx, value)
  if (v === null) {
    return
  }
  // `d !== 0` and `d !== -1` are what a divisor needs (`provesDivisor`), and
  // neither is a bound, so they are kept apart from the families above.
  if (n === 0 || isMinusOne(other)) {
    out.push(new Fact(FactKind.Excludes, v, null, n === 0 ? 0 : -1))
  }
  if (n < 0) {
    return
  }
  if (minValueOf(state, v) === n) {
    out.push(new Fact(FactKind.MinValue, v, null, n + 1))
  }
  if (n > 0 && maxIndexOf(state, v) === n + 1) {
    out.push(new Fact(FactKind.MaxIndex, v, null, n))
  }
}

const factsFrom = (whenTrue: Fact[], whenFalse: Fact[]): ConditionFacts => {
  const out = new ConditionFacts()
  out.whenTrue = whenTrue
  out.whenFalse = whenFalse
  return out
}

/**
 * What a condition proves where it holds and where it does not. The boolean
 * algebra is the narrowing engine's: `a && b` proves both only when it is
 * true, `a || b` proves both negations only when it is false, and `!` swaps
 * the two halves.
 */
const conditionFacts = (walk: BoundsWalk, state: State, cond: Node): ConditionFacts => {
  const expr = unwrapBoundsParens(cond)
  if (expr.kind === NodeKind.Unary && expr.text === "!") {
    const inner = conditionFacts(walk, state, expr.children[0])
    return factsFrom(inner.whenFalse, inner.whenTrue)
  }
  if (expr.kind === NodeKind.Call) {
    // A callee's exit facts by the value it returned (#2223): the `true`
    // returns' meet where the call is true, the `false` ones' where not.
    const exit = exitOfCall(walk, expr)
    if (exit === null) {
      return new ConditionFacts()
    }
    return factsFrom(exitFactsAt(walk, expr, exit.whenTrue), exitFactsAt(walk, expr, exit.whenFalse))
  }
  if (expr.kind !== NodeKind.Binary) {
    return new ConditionFacts()
  }
  const op = expr.text
  const left = expr.children[0]
  const right = expr.children[1]
  if (op === "&&") {
    const l = conditionFacts(walk, state, left)
    const r = conditionFacts(walk, state, right)
    return factsFrom(concatFacts(survivingFacts(walk, l.whenTrue, right), r.whenTrue), [])
  }
  if (op === "||") {
    const l = conditionFacts(walk, state, left)
    const r = conditionFacts(walk, state, right)
    return factsFrom([], concatFacts(survivingFacts(walk, l.whenFalse, right), r.whenFalse))
  }
  if (op === "===") {
    return factsFrom(equalityFacts(walk, left, right), disequalityFacts(walk, state, left, right))
  }
  if (op === "!==") {
    return factsFrom(disequalityFacts(walk, state, left, right), equalityFacts(walk, left, right))
  }
  // `a < b` is false exactly when `b <= a`, and so on around the four
  // relations: each one proves something on both sides of the branch.
  if (op === "<") {
    return factsFrom(
      concatFacts(orderFacts(walk, state, left, right, true), nulFreeFacts(walk, left, right)),
      orderFacts(walk, state, right, left, false)
    )
  }
  if (op === "<=") {
    return factsFrom(orderFacts(walk, state, left, right, false), orderFacts(walk, state, right, left, true))
  }
  if (op === ">") {
    return factsFrom(orderFacts(walk, state, right, left, true), orderFacts(walk, state, left, right, false))
  }
  if (op === ">=") {
    return factsFrom(
      orderFacts(walk, state, right, left, false),
      concatFacts(orderFacts(walk, state, left, right, true), nulFreeFacts(walk, left, right))
    )
  }
  return new ConditionFacts()
}

/**
 * `s.indexOf("\u0000") < 0` with `s` a string local: `s` holds no NUL code
 * unit, recorded as `FactKind.Excludes` of 0 on the string (#2298), which no
 * integer reader of that family can meet. An assignment to `s` forgets it like
 * any fact; a string's bytes never change under it. `search` is the left
 * operand and `bound` the right one; anything else proves nothing.
 */
const nulFreeFacts = (walk: BoundsWalk, search: Node, bound: Node): Fact[] => {
  const s = nulSearchOf(walk.ctx, search)
  if (s === null || literalValue(bound) !== 0) {
    return []
  }
  return [new Fact(FactKind.Excludes, s, null, 0)]
}

/**
 * What of `facts` still holds once `later` has run: the left operand's half of
 * `a && b` and `a || b`, which is evaluated *before* the right operand and
 * has to survive whatever the right operand does.
 *
 * The walk applies the right operand's effects as it goes, but every caller
 * then adds the whole condition's facts back from the syntax, after the walk,
 * so a fact the right operand killed came back to life:
 * `i < this.items.length && this.trim()` proved `this.items[i]` after `trim`
 * had popped, and `i < xs.length && xs.pop() > 0` did the same to a local.
 * This drops those facts by the same rules that prune a loop's entry state,
 * because "everything `later` can do" is exactly what `forgetAcross` models.
 */
const survivingFacts = (walk: BoundsWalk, facts: Fact[], later: Node): Fact[] => {
  if (facts.length === 0) {
    return facts
  }
  const scratch = new State(walk.ctx.table)
  addFacts(scratch, facts)
  forgetAcross(walk, scratch, later)
  return factsOf(scratch)
}

/** The facts `state` holds, as the facts that would rebuild it. */
const factsOf = (state: State): Fact[] => {
  const out: Fact[] = []
  for (const v of state.nonNegative) {
    out.push(new Fact(FactKind.NonNegative, v, null, 0))
  }
  let k = 0
  while (k < state.belowIndex.length) {
    out.push(new Fact(FactKind.Below, state.belowIndex[k], state.belowHolder[k], state.belowOffset[k]))
    k = k + 1
  }
  k = 0
  while (k < state.atMostIndex.length) {
    out.push(new Fact(FactKind.AtMost, state.atMostIndex[k], state.atMostHolder[k], 0))
    k = k + 1
  }
  k = 0
  while (k < state.maxIndexVar.length) {
    out.push(new Fact(FactKind.MaxIndex, state.maxIndexVar[k], null, state.maxIndexValue[k]))
    k = k + 1
  }
  k = 0
  while (k < state.minLengthVar.length) {
    out.push(new Fact(FactKind.MinLength, state.minLengthVar[k], null, state.minLengthValue[k]))
    k = k + 1
  }
  k = 0
  while (k < state.minValueVar.length) {
    out.push(new Fact(FactKind.MinValue, state.minValueVar[k], null, state.minValueValue[k]))
    k = k + 1
  }
  k = 0
  while (k < state.excludedVar.length) {
    out.push(new Fact(FactKind.Excludes, state.excludedVar[k], null, state.excludedValue[k]))
    k = k + 1
  }
  k = 0
  while (k < state.orderedLow.length) {
    out.push(new Fact(FactKind.Ordered, state.orderedLow[k], state.orderedHigh[k], 0))
    k = k + 1
  }
  k = 0
  while (k < state.productLeft.length) {
    out.push(new Fact(FactKind.Product, state.productLeft[k], state.productRight[k], state.productCap[k]))
    k = k + 1
  }
  k = 0
  while (k < state.windowOff.length) {
    out.push(windowFact(state.windowOff[k], state.windowLen[k], state.windowHolder[k]))
    k = k + 1
  }
  return out
}

const concatFacts = (a: Fact[], b: Fact[]): Fact[] => {
  const out: Fact[] = []
  for (const f of a) {
    out.push(f)
  }
  for (const f of b) {
    out.push(f)
  }
  return out
}

// ---- Assignments ------------------------------------------------------------------

/**
 * `v = v + <non-negative literal>` and its spellings. An increment can only
 * move `v` away from zero, so the lower bound survives it: a signed step past
 * `INT_MAX` panics, and is never a wrap to `INT_MIN`.
 */
const isIncrement = (program: CheckedProgram, v: Local, rhs: Node): boolean => {
  const e = unwrapBoundsParens(rhs)
  if (e.kind !== NodeKind.Binary || e.text !== "+") {
    return false
  }
  const left = localOf(program, e.children[0])
  const right = localOf(program, e.children[1])
  if (left !== null && left === v) {
    return literalValue(e.children[1]) >= 0
  }
  if (right !== null && right === v) {
    return literalValue(e.children[0]) >= 0
  }
  return false
}

/**
 * `v = v - <non-negative literal>`, the mirror of `isIncrement`. Only the left
 * operand may be `v`: `c - v` moves the other way.
 */
const isDecrement = (program: CheckedProgram, v: Local, rhs: Node): boolean => {
  const e = unwrapBoundsParens(rhs)
  if (e.kind !== NodeKind.Binary || e.text !== "-") {
    return false
  }
  const left = localOf(program, e.children[0])
  return left !== null && left === v && literalValue(e.children[1]) >= 0
}

/**
 * Whether a decrement of `v` keeps its upper bounds. `v - c <= v` unless the
 * subtraction wraps past `INT_MIN` to the top of the range, which a signed
 * one never does: it panics. An unsigned `v` wraps at zero by definition, so
 * it never keeps one.
 */
const keepsUpperBound = (ctx: CheckContext, v: Local): boolean =>
  !isUnsigned(v.type) && isIndexType(ctx.table, v.type)

/**
 * The facts `v = <local> - c` and `v = <local>` give `v`, read off what the
 * state knows about the local. Removing `c` lowers every floor by `c` — so a
 * floor of at least `c` leaves `v` non-negative — and every upper bound too,
 * which with `c >= 1` turns `w <= xs.length` into `v < xs.length`. The upper
 * half needs the subtraction not to wrap (`keepsUpperBound`).
 */
const differenceFacts = (walk: BoundsWalk, state: State, v: Local, w: Local, c: i32, out: Fact[]): void => {
  const floor = minValueOf(state, w)
  if (floor >= c) {
    out.push(new Fact(FactKind.MinValue, v, null, floor - c))
  }
  if (c > 0 && !keepsUpperBound(walk.ctx, w)) {
    return
  }
  const max = maxIndexOf(state, w)
  if (max >= 0 && max - c >= 1) {
    out.push(new Fact(FactKind.MaxIndex, v, null, max - c))
  }
  for (const above of holdersAbove(state, w)) {
    if (c >= 1 || knownBelow(state, w, above)) {
      out.push(new Fact(FactKind.Below, v, above, 0))
    } else {
      out.push(new Fact(FactKind.AtMost, v, above, 0))
    }
  }
  // `v = w - c` is at most `w`, and a copy is also at least it.
  if (v !== w) {
    out.push(new Fact(FactKind.Ordered, v, w, 0))
    if (c === 0) {
      out.push(new Fact(FactKind.Ordered, w, v, 0))
    }
  }
}

/**
 * Whether the value of `expr` cannot be negative. A constant
 * (`constantValue`: a literal, a folded module constant, a `const` of one)
 * and a `.length` say so outright, a variable says so when the state does, and a sum says so
 * when both ends do — under `nsw`, where a sum that would pass `INT_MAX` is
 * undefined behaviour rather than a wrap into the negatives. That last rule is
 * what gives `let j = i + 1` its lower bound, which is half of every proof
 * about a second cursor.
 */
const impliesNonNegative = (walk: BoundsWalk, state: State, expr: Node): boolean => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(expr)
  if (constantValue(walk, e) >= 0) {
    return true
  }
  if (lengthOf(walk, e) !== null) {
    return true
  }
  const converted = convertedRange(walk, e)
  if (converted !== null) {
    return converted.lo >= 0
  }
  const v = localOf(ctx.program, e)
  if (v !== null) {
    return isIndexType(ctx.table, v.type) && knownNonNegative(state, v)
  }
  if (e.kind !== NodeKind.Binary || e.text !== "+") {
    return false
  }
  return impliesNonNegative(walk, state, e.children[0]) && impliesNonNegative(walk, state, e.children[1])
}

/**
 * What a value gives the variable it is written into: a non-negative value
 * pins the lower end, a literal pins the upper one too, a `.length` bounds the
 * variable by that length, a copy or a difference carries the bounds of the
 * local it is taken from (`differenceFacts`), and an array of known size
 * starts with that many elements.
 */
const initialiserFacts = (walk: BoundsWalk, state: State, v: Local, init: Node): Fact[] => {
  const ctx = walk.ctx
  const out: Fact[] = []
  const e = unwrapBoundsParens(init)
  // `const name = "conn-" + id`: the local is as NUL-free as its value, the
  // fact `nulFreeFacts` records for a guard (#2298).
  if (v.type === T_STRING && !writesSomething(e) && nulFreeText(walk, state, e)) {
    out.push(new Fact(FactKind.Excludes, v, null, 0))
  }
  if (isIndexType(ctx.table, v.type) && impliesNonNegative(walk, state, e)) {
    out.push(new Fact(FactKind.NonNegative, v, null, 0))
  }
  const n = literalValue(e)
  if (n >= 0 && isIndexType(ctx.table, v.type)) {
    out.push(new Fact(FactKind.MinValue, v, null, n))
    out.push(new Fact(FactKind.MaxIndex, v, null, n + 1))
    return out
  }
  const holder = lengthOf(walk, e)
  if (holder !== null && isIndexType(ctx.table, v.type)) {
    // `const n = xs.length` is the hoist everybody is told to write, and this
    // is the fact that keeps it as fast as the loop that re-reads the length.
    out.push(new Fact(FactKind.AtMost, v, holder, 0))
    return out
  }
  // `const k = toI32(b)` on a `u8` is below 256 for the reason `b` is: the
  // type cannot hold anything else (WP31 §8).
  const converted = convertedRange(walk, e)
  if (converted !== null && isIndexType(ctx.table, v.type)) {
    if (converted.hi >= toI64(-1) && converted.hi < I32_MAX) {
      out.push(new Fact(FactKind.MaxIndex, v, null, toI32(converted.hi) + 1))
    }
    return out
  }
  if (!isIndexType(ctx.table, v.type)) {
    // `const dst = new Array<U>(src.length)` is as long as `src`.
    if (ctx.table.isArray(v.type) && e.kind === NodeKind.New && e.children[2].children.length === 1) {
      const sized = exactArrayLengthOf(walk, e.children[2].children[0])
      if (sized !== null && sized !== v) {
        out.push(new Fact(FactKind.AtMost, sized, v, 0))
      }
    }
    return initialiserArrayFacts(ctx, v, e, out)
  }
  // `let j = i`: the copy has every bound the original has.
  // A ranged local and an `i32` are one value with one base, so a copy between
  // them carries the bounds too.
  const copied = indexLocal(ctx, e)
  if (copied !== null && ctx.table.baseOf(copied.type) === ctx.table.baseOf(v.type)) {
    differenceFacts(walk, state, v, copied, 0, out)
    return out
  }
  rangeFacts(walk, state, v, e, out)
  // `const j = i + c` is at least `i`: the sum is exact (`offsetIndex`).
  const sum = offsetIndex(ctx, e)
  if (sum !== null && sum.v !== v && sameBase(ctx, sum.v, v)) {
    out.push(new Fact(FactKind.Ordered, sum.v, v, 0))
  }
  if (e.kind === NodeKind.Binary && e.text === "-") {
    const c = literalValue(e.children[1])
    const w = indexLocal(ctx, e.children[0])
    if (c >= 0 && w !== null && ctx.table.baseOf(w.type) === ctx.table.baseOf(v.type)) {
      differenceFacts(walk, state, v, w, c, out)
    }
    // `xs.length - 1` is the last index, when there is one: no floor, since
    // the array may be empty, but below the length whatever it holds. A
    // length is never negative, so the subtraction cannot wrap.
    const above = lengthOf(walk, e.children[0])
    if (c >= 1 && above !== null) {
      out.push(new Fact(FactKind.Below, v, above, 0))
    }
  }
  return out
}

/**
 * What the range of a computed value gives the `i32` or `i64` variable it is
 * written into: `const ij = i + j` with both below 3000 is below 5999,
 * `acc = x & 0xffff` is in `[0, 65535]`, `toI64(i & 1)` is 0 or 1, and
 * `toI32(i / 4)` is `i / 4`'s range. Only where the arithmetic is checked,
 * because a range drawn through a wrap is not one, and only where `e` writes
 * no local, so that the state describes the values it read.
 */
const rangeFacts = (walk: BoundsWalk, state: State, v: Local, e: Node, out: Fact[]): void => {
  const ctx = walk.ctx
  const base = ctx.table.baseOf(v.type)
  const computed =
    e.kind === NodeKind.Binary ||
    (e.kind === NodeKind.Call && isBuiltinConversion(ctx.program, e, "toI64")) ||
    identityConversionOf(ctx.program, ctx.table, e, base) !== null
  if ((base !== T_I32 && base !== T_I64) || !computed) {
    return
  }
  if (writesAnyLocal(ctx.program, e)) {
    return
  }
  const range = valueRange(walk, state, e, base)
  if (range.lo >= toI64(0) && range.lo < I32_MAX) {
    out.push(new Fact(FactKind.MinValue, v, null, toI32(range.lo)))
  }
  if (range.hi >= toI64(0) && range.hi < I32_MAX - toI64(1)) {
    out.push(new Fact(FactKind.MaxIndex, v, null, toI32(range.hi) + 1))
  }
}

/** The size `n` states on its own: a literal, or the count an `enumCount(k)` is. -1 for anything else. */
const writtenSize = (program: CheckedProgram, n: Node): i32 => {
  const literal = literalValue(n)
  return literal >= 0 ? literal : enumCountOf(program, unwrapBoundsParens(n), "enumCount")
}

/**
 * An array of known size starts with that many elements: a literal, a
 * `new Array<T>(n)` with a literal or an `enumCount(k)` for `n`, or a helper's
 * fresh array (`returnedLength`).
 */
const initialiserArrayFacts = (ctx: CheckContext, v: Local, e: Node, out: Fact[]): Fact[] => {
  if (ctx.table.isArray(v.type) && e.kind === NodeKind.Array) {
    out.push(new Fact(FactKind.MinLength, v, null, e.children.length))
    return out
  }
  if (ctx.table.isArray(v.type) && e.kind === NodeKind.New && e.children[2].children.length === 1) {
    const size = writtenSize(ctx.program, e.children[2].children[0])
    if (size >= 0) {
      out.push(new Fact(FactKind.MinLength, v, null, size))
    }
  }
  if (ctx.table.isArray(v.type) && e.kind === NodeKind.Call) {
    const returned = returnedLength(ctx, e)
    if (returned >= 0) {
      out.push(new Fact(FactKind.MinLength, v, null, returned))
    }
  }
  return out
}

// ---- The length a helper returns ----------------------------------------------

// `const xs = filled(16)`, where `filled` builds `new Array<T>(n)`, fills it
// and returns it, starts `xs` with sixteen elements, as `new Array<T>(16)`
// written in place would. The callee's body is read as a tree, not walked:
// it may be a body this module has not checked yet, or one in another module,
// so nothing here reads a side table of the callee's. `freshReturnOf` in
// `src/analysis/inline-arrays.ts` asks the inline layout's version of the question
// with the tables, which it can because it runs once every body is checked;
// this walk runs as each body is, before a helper further down the file has
// any. That is why the rule is narrow enough to read off the tree alone:
//
// - the callee is a plain function, not generic and not lifted from an arrow,
//   called directly; a method is left out, as `summaryOfCall` leaves it out;
// - its body holds no arrow, nested function or class, which could capture
//   the array or a size and change it later, and no `try`;
// - every `return` hands back either a fresh array (`new Array<T>(n)`, a
//   typed-array `new`, or a literal without a spread) or one `const` local
//   initialised with one, declared once, returned only after its declaration
//   in its own block;
// - that local is only ever indexed, read for its `.length`, `push`ed to,
//   or handed to a parameter of this module's functions that does the same
//   and never returns it (`keepsParameter`), so nothing stores it, aliases it
//   or shrinks it: its length when returned is at least the one it was built
//   with;
// - each size is a literal, a constant of the callee's own module read where
//   the call is in that module, or a parameter the body never declares again
//   or writes, whose argument has a declared floor (`declaredValueRange`).
//
// The length the call gives is the least over the returns.

/** Whether `n` is the identifier `name`, as written. */
const isNamed = (n: Node, name: string): boolean => n.kind === NodeKind.Ident && n.text === name

/**
 * The `return` statements of `body`, into `out`; false when the body holds
 * something that could outlive a call of it — an arrow, a nested function or
 * class — a `try`, whose `finally` runs after a `return`, or an
 * `orReturn()`, a return no `return` statement shows.
 */
const gatherReturns = (n: Node, out: Node[]): boolean => {
  if (
    n.kind === NodeKind.Arrow ||
    n.kind === NodeKind.FunctionDecl ||
    n.kind === NodeKind.Class ||
    n.kind === NodeKind.Try ||
    isOrReturnExit(n)
  ) {
    return false
  }
  if (n.kind === NodeKind.Return) {
    out.push(n)
  }
  for (const child of n.children) {
    if (!gatherReturns(child, out)) {
      return false
    }
  }
  return true
}

/**
 * What `for (let v = v0; v <= L; step) body` promises about `v` inside
 * `body`: the condition held on entry, and nothing in the condition or the
 * body writes `v`, so `v <= L` (or `v < L`) at every point of `body`. The
 * step is `v++` or `v += s`, a checked addition that panics rather than wraps
 * (an `i32` or `i64` never wraps through `+`), so every value `v` takes is at
 * least `v0` once `s >= 0`. `L` and `s` are literals, or a function's own
 * locals or parameters the loop neither writes nor declares again: a global
 * could move under a call in the body, and a closure cannot assign what it
 * captures (NL2586).
 *
 * Together: when `v0 >= 0`, `s >= 0` and `L < len` (`L <= len` for `<`),
 * every `a[v]` in `body` is in range. The emitter tests those three once,
 * before the loop (`emitIndexGuards` in `src/codegen/arrays.ts`); the access
 * keeps its check and its panic for a loop where they fail.
 */
export class CountedLoop {
  /** The loop's own `let`, an `i32` or `i64`. */
  counter: Local
  /** The condition's left operand, the counter read before the first iteration. */
  counterRead: Node
  limit: Node
  /** `v <= L` rather than `v < L`. */
  inclusive: boolean
  /** `s` of `v += s`, or `null` for a step of one. */
  step: Node | null

  constructor(counter: Local, counterRead: Node, limit: Node, inclusive: boolean, step: Node | null) {
    this.counter = counter
    this.counterRead = counterRead
    this.limit = limit
    this.inclusive = inclusive
    this.step = step
  }
}

/**
 * Whether `e` has one value for the whole of `loop`, typed `type`: a decimal
 * literal, or a function-local or parameter the loop neither writes nor
 * declares.
 */
const holdsAcrossCountedLoop = (program: CheckedProgram, e: Node, loop: Node, type: i32): boolean => {
  if (program.nodeTypes[e.id] !== type) {
    return false
  }
  if (literalValue(e) >= 0) {
    return true
  }
  const local = localOf(program, e)
  if (local === null || (local.storage !== Storage.Local && local.storage !== Storage.Param)) {
    return false
  }
  return !writesName(loop, e.text) && declarationsOf(loop, e.text) === 0
}

/** The counted loop `stmt` is, as `CountedLoop` describes it, or `null`. */
export const countedLoop = (program: CheckedProgram, stmt: Node): CountedLoop | null => {
  if (stmt.kind !== NodeKind.For) {
    return null
  }
  const init = stmt.children[0]
  const cond = unwrapBoundsParens(stmt.children[1])
  const step = stmt.children[2]
  const body = stmt.children[3]
  if (init.kind !== NodeKind.Var || init.children[0].children.length !== 1 || cond.kind !== NodeKind.Binary) {
    return null
  }
  if (cond.text !== "<=" && cond.text !== "<") {
    return null
  }
  const counterRead = unwrapBoundsParens(cond.children[0])
  const counter = localOf(program, counterRead)
  if (counter === null || !isLocal(program.nodeLocals[init.children[0].children[0].id], counter)) {
    return null
  }
  const name = counter.name
  if (
    (counter.type !== T_I32 && counter.type !== T_I64) ||
    writesName(cond, name) ||
    writesName(body, name) ||
    declarationsOf(body, name) !== 0 ||
    !holdsAcrossCountedLoop(program, cond.children[1], stmt, counter.type)
  ) {
    return null
  }
  const limit = unwrapBoundsParens(cond.children[1])
  const inclusive = cond.text === "<="
  if (step.children.length === 0 || !isLocal(localOf(program, step.children[0]), counter)) {
    return null
  }
  if (step.kind === NodeKind.Unary && step.text === "++") {
    return new CountedLoop(counter, counterRead, limit, inclusive, null)
  }
  if (
    step.kind === NodeKind.Binary &&
    step.text === "+=" &&
    !writesName(step.children[1], name) &&
    holdsAcrossCountedLoop(program, step.children[1], stmt, counter.type)
  ) {
    return new CountedLoop(counter, counterRead, limit, inclusive, unwrapBoundsParens(step.children[1]))
  }
  return null
}

/**
 * Whether `n` is a call of a method named `orReturn`: the early return of a
 * `Result`'s error, read by name, so a class's own `orReturn` counts too.
 */
const isOrReturnExit = (n: Node): boolean =>
  n.kind === NodeKind.Call && n.children[0].kind === NodeKind.Member && n.children[0].text === "orReturn"

/** Whether `body` holds nothing `gatherReturns` refuses: no arrow, nested declaration, `try` or `orReturn()`. */
export const plainBody = (body: Node): boolean => gatherReturns(body, [])

/** How many times `body` declares `name`: a `let`, `const`, `for` head or parameter. */
const declarationsOf = (n: Node, name: string): i32 => {
  let count = 0
  if ((n.kind === NodeKind.VarDecl || n.kind === NodeKind.Param) && isNamed(n.children[0], name)) {
    count = count + 1
  }
  for (const child of n.children) {
    count = count + declarationsOf(child, name)
  }
  return count
}

/** Whether anything in `n` assigns `name` or steps it. */
const writesName = (n: Node, name: string): boolean => {
  if (
    n.kind === NodeKind.Binary &&
    isBoundsAssignment(n.text) &&
    isNamed(unwrapBoundsParens(n.children[0]), name)
  ) {
    return true
  }
  if (
    n.kind === NodeKind.Unary &&
    (n.text === "++" || n.text === "--") &&
    isNamed(unwrapBoundsParens(n.children[0]), name)
  ) {
    return true
  }
  for (const child of n.children) {
    if (writesName(child, name)) {
      return true
    }
  }
  return false
}

/** How many functions deep `keepsParameter` follows an array before it gives up. */
const KEEP_DEPTH: i32 = 8

/**
 * The parameters `keepsParameter` is following, each as `symbol#index`, so
 * that a recursion is read once, and how many answers below rested on an
 * assumption: a parameter taken to keep the length because it was already
 * being followed, or one refused at `KEEP_DEPTH`. An answer reached with that
 * count unchanged is exact, and only such an answer is remembered.
 */
class KeepTrail {
  visiting: string[]
  assumed: i32

  constructor() {
    this.visiting = []
    this.assumed = 0
  }
}

/**
 * The body `usesKeepLength` reads: whose it is, so that a call in it names a
 * function of that body's module, and the trail of parameters being followed.
 */
class KeepScan {
  ctx: CheckContext
  sig: FunctionSig
  body: Node
  trail: KeepTrail

  constructor(ctx: CheckContext, sig: FunctionSig, body: Node, trail: KeepTrail) {
    this.ctx = ctx
    this.sig = sig
    this.body = body
    this.trail = trail
  }
}

/**
 * Whether every use of the array `name` in `n` keeps its length at least what
 * it was and the array inside the body: `name[i]`, read or written,
 * `name.length` read, `name.push(...)`, the declaration itself, `return name`
 * where `returnable`, and `name` as an argument to a parameter that keeps its
 * length too (`keepsParameter`). Any other use — a store, a copy, `pop`, a
 * method's or a builtin's argument — is one this rule does not follow.
 */
const usesKeepLength = (scan: KeepScan, n: Node, name: string, returnable: boolean): boolean => {
  if (n.kind === NodeKind.Index && isNamed(n.children[0], name)) {
    return usesKeepLength(scan, n.children[1], name, returnable)
  }
  if (n.kind === NodeKind.Member && n.text === "length" && isNamed(n.children[0], name)) {
    return true
  }
  if (n.kind === NodeKind.Binary && isBoundsAssignment(n.text)) {
    const target = unwrapBoundsParens(n.children[0])
    if (target.kind === NodeKind.Member && isNamed(target.children[0], name)) {
      return false
    }
  }
  if (n.kind === NodeKind.Unary && (n.text === "++" || n.text === "--")) {
    const target = unwrapBoundsParens(n.children[0])
    if (target.kind === NodeKind.Member && isNamed(target.children[0], name)) {
      return false
    }
  }
  if (n.kind === NodeKind.Call) {
    const target = n.children[0]
    if (target.kind === NodeKind.Member && target.text === "push" && isNamed(target.children[0], name)) {
      return usesKeepLength(scan, n.children[1], name, returnable)
    }
    if (target.kind === NodeKind.Ident) {
      const args = n.children[1].children
      let k = 0
      while (k < args.length) {
        const arg = args[k]
        const kept = isNamed(arg, name)
          ? passesKeepingLength(scan, target.text, k)
          : usesKeepLength(scan, arg, name, returnable)
        if (!kept) {
          return false
        }
        k = k + 1
      }
      return true
    }
  }
  if (n.kind === NodeKind.Return && n.children.length > 0 && isNamed(n.children[0], name)) {
    return returnable
  }
  if (n.kind === NodeKind.VarDecl && isNamed(n.children[0], name)) {
    return usesKeepLength(scan, n.children[2], name, returnable)
  }
  if (isNamed(n, name)) {
    return false
  }
  for (const child of n.children) {
    if (!usesKeepLength(scan, child, name, returnable)) {
      return false
    }
  }
  return true
}

/**
 * Whether `callee(...)`, called in `scan`'s body with the array as argument
 * `k`, keeps its length: `callee` names a function of this module, which is
 * the body's own module, and no parameter or local of the body is called
 * that.
 */
const passesKeepingLength = (scan: KeepScan, callee: string, k: i32): boolean => {
  const home = scan.sig.origin
  if (home === null || home !== scan.ctx.source) {
    return false
  }
  if (scan.sig.paramNames.indexOf(callee) >= 0 || declarationsOf(scan.body, callee) > 0) {
    return false
  }
  // A call that leaves out a default the `optional-params` feature lifts
  // goes to a wrapper whose default may change the array (`src/features/compat/defaults.ts`),
  // so the name answers for none of them.
  const sig = scan.ctx.signature(callee)
  return (
    sig !== null &&
    scan.ctx.defaultImpls.indexOf(sig.decl) < 0 &&
    keepsParameter(scan.ctx, sig, k, scan.trail)
  )
}

/**
 * Whether `sig` keeps the length of the array its parameter `k` is handed:
 * a plain function of this module, whose body holds nothing that outlives a
 * call (`gatherReturns`) and never declares the parameter's name again, and
 * which uses the parameter only in the ways `usesKeepLength` follows, without
 * returning it. A parameter already being read is taken to keep it: a
 * shrink needs a `pop` or a store somewhere the walk reaches, and the walk
 * reaches every body of the cycle from where it entered it. The answer is
 * remembered on `sig` when it rested on no such assumption.
 */
const keepsParameter = (ctx: CheckContext, sig: FunctionSig, k: i32, trail: KeepTrail): boolean => {
  const home = sig.origin
  if (home === null || home !== ctx.source || sig.role !== FunctionRole.Free || sig.instance !== null) {
    return false
  }
  if (sig.compileTimeOnly() || k >= sig.paramNames.length || !ctx.table.isArray(sig.paramTypes[k])) {
    return false
  }
  if (k < sig.keepsLength.length && sig.keepsLength[k] !== 0) {
    return sig.keepsLength[k] === 1
  }
  const body = sig.body()
  if (body === null || body.kind !== NodeKind.Block) {
    return false
  }
  const key = `${sig.name}#${k}`
  if (trail.visiting.indexOf(key) >= 0) {
    trail.assumed = trail.assumed + 1
    return true
  }
  if (trail.visiting.length >= KEEP_DEPTH) {
    trail.assumed = trail.assumed + 1
    return false
  }
  const returns: Node[] = []
  const name = sig.paramNames[k]
  const before = trail.assumed
  let kept = false
  if (gatherReturns(body, returns) && declarationsOf(body, name) === 0) {
    trail.visiting.push(key)
    kept = usesKeepLength(new KeepScan(ctx, sig, body, trail), body, name, false)
    trail.visiting.pop()
  }
  if (trail.assumed === before) {
    while (sig.keepsLength.length < sig.paramNames.length) {
      sig.keepsLength.push(0)
    }
    sig.keepsLength[k] = kept ? 1 : 2
  }
  return kept
}

/** How many statements under `n` are `return name`. */
const returnsOfName = (n: Node, name: string): i32 => {
  let count = 0
  if (
    n.kind === NodeKind.Return &&
    n.children.length > 0 &&
    isNamed(unwrapBoundsParens(n.children[0]), name)
  ) {
    count = 1
  }
  for (const child of n.children) {
    count = count + returnsOfName(child, name)
  }
  return count
}

/**
 * The initialiser of the one `const` declaring `name` in `body`, when every
 * `return name` follows that declaration in the block that holds it, so each
 * one hands back the array the declaration built. `null` otherwise.
 */
const soleConstInitialiser = (body: Node, name: string, returns: i32): Node | null => {
  if (body.kind === NodeKind.Block) {
    const statements = body.children
    let k = 0
    while (k < statements.length) {
      const s = statements[k]
      if (s.kind === NodeKind.Var && (s.flags & FLAG_CONST) !== 0 && (s.flags & FLAG_USING) === 0) {
        for (const d of s.children[0].children) {
          if (isNamed(d.children[0], name)) {
            let after = 0
            let j = k + 1
            while (j < statements.length) {
              after = after + returnsOfName(statements[j], name)
              j = j + 1
            }
            return after === returns ? d.children[2] : null
          }
        }
      }
      k = k + 1
    }
  }
  for (const child of body.children) {
    const found = soleConstInitialiser(child, name, returns)
    if (found !== null) {
      return found
    }
  }
  return null
}

/**
 * The length a size expression of `sig`'s body gives the array it builds,
 * read at `call`; -1 when it is not one this rule reads.
 */
const sizeAtCall = (ctx: CheckContext, sig: FunctionSig, body: Node, size: Node, call: Node): i32 => {
  const e = unwrapBoundsParens(size)
  const n = literalValue(e)
  if (n >= 0) {
    return n
  }
  if (e.kind !== NodeKind.Ident || declarationsOf(body, e.text) > 0) {
    return -1
  }
  let k = 0
  while (k < sig.paramNames.length) {
    if (sig.paramNames[k] === e.text) {
      const args = call.children[1].children
      const integer = isInteger(ctx.table.baseOf(sig.paramTypes[k]))
      if (
        !integer ||
        args.length !== sig.paramNames.length ||
        sig.isCompileTime(k) ||
        writesName(body, e.text)
      ) {
        return -1
      }
      if (k >= args.length) {
        return -1
      }
      const range = declaredValueRange(ctx, args[k])
      return range !== null && range.lo >= toI64(0) && range.lo < I32_MAX ? toI32(range.lo) : -1
    }
    k = k + 1
  }
  // Not declared in the body and not a parameter, so a name of the callee's
  // module: read it in that module only, where `constant` sees the same scope.
  const home = sig.origin
  if (home === null || home !== ctx.source) {
    return -1
  }
  const constant = ctx.program.constant(e.text)
  if (constant === null || !constant.folded || !isInteger(constant.type)) {
    return -1
  }
  return constant.intValue >= toI64(0) && constant.intValue < I32_MAX ? toI32(constant.intValue) : -1
}

/** The length of the fresh array `value`, written in `sig`'s body, has at `call`; -1 when it is not one. */
const builtLength = (ctx: CheckContext, sig: FunctionSig, body: Node, value: Node, call: Node): i32 => {
  const e = unwrapBoundsParens(value)
  if (e.kind === NodeKind.Array) {
    for (const element of e.children) {
      if (element.kind === NodeKind.Spread) {
        return -1
      }
    }
    return e.children.length
  }
  if (
    e.kind !== NodeKind.New ||
    e.children[0].kind !== NodeKind.Ident ||
    e.children[2].children.length !== 1
  ) {
    return -1
  }
  const name = e.children[0].text
  if (name !== "Array" && typedArrayElement(name) < 0) {
    return -1
  }
  return sizeAtCall(ctx, sig, body, e.children[2].children[0], call)
}

/**
 * The length the array `value` returns has at least, when it is a call of a
 * helper that builds a fresh array and returns it untouched but for its
 * elements and `push` (the rule above); -1 for every other value.
 */
const returnedLength = (ctx: CheckContext, value: Node): i32 => {
  const call = unwrapBoundsParens(value)
  if (call.kind !== NodeKind.Call || !ctx.table.isArray(ctx.program.nodeTypes[call.id])) {
    return -1
  }
  const sig = ctx.program.nodeCallees[call.id]
  if (sig === null || sig.role !== FunctionRole.Free || sig.instance !== null || sig.lifted) {
    return -1
  }
  const body = sig.body()
  if (body === null || body.kind !== NodeKind.Block) {
    return -1
  }
  const returns: Node[] = []
  if (!gatherReturns(body, returns) || returns.length === 0) {
    return -1
  }
  let least = -1
  let name = ""
  for (const r of returns) {
    if (r.children.length === 0) {
      return -1
    }
    const returned = unwrapBoundsParens(r.children[0])
    if (returned.kind === NodeKind.Ident) {
      if (name !== "" && returned.text !== name) {
        return -1
      }
      name = returned.text
      continue
    }
    const n = builtLength(ctx, sig, body, returned, call)
    if (n < 0) {
      return -1
    }
    least = least < 0 || n < least ? n : least
  }
  if (name === "") {
    return least
  }
  if (
    declarationsOf(body, name) !== 1 ||
    !usesKeepLength(new KeepScan(ctx, sig, body, new KeepTrail()), body, name, true)
  ) {
    return -1
  }
  const init = soleConstInitialiser(body, name, returnsOfName(body, name))
  if (init === null) {
    return -1
  }
  const n = builtLength(ctx, sig, body, init, call)
  if (n < 0) {
    return -1
  }
  return least < 0 || n < least ? n : least
}

// ---- The walk ---------------------------------------------------------------------

/**
 * The analysis in progress. `loops` is only a depth: the warning fires inside
 * a loop and nowhere else, because a check that runs once is not a check
 * anybody is paying for.
 */
export class BoundsWalk {
  ctx: CheckContext
  /** Access nodes whose surviving check is worth a warning, in source order. */
  unproven: Node[]
  /** Range entries whose surviving check is worth a warning (`judgeRange`), in evaluation order. */
  unprovenRanges: Node[]
  loops: i32
  /**
   * Whether a proof is written to the side tables. `src/analysis/ranges.ts` walks a
   * body while its entry facts are still being settled, and a proof drawn from
   * an entry fact that has not settled may not be kept.
   */
  record: boolean
  /** The property paths this body's facts have been keyed by, in first-use order. */
  paths: PathHolder[]
  /**
   * The state at each `continue` of the innermost loop being walked. A
   * `continue` jumps to the `for` update or the `do/while` condition with its
   * branch's effects applied, so those are walked from the join of these and
   * the end of the body rather than from the end of the body alone (#181).
   */
  continues: State[]
  /**
   * The state at each `break` of the innermost loop or `switch` being walked.
   * A `break` leaves a `for` or `while` with the body's writes applied, past
   * the condition that re-established a fact about them, so the state after
   * the loop is the join of these and the condition's exit (#181's `break`
   * counterpart).
   */
  breaks: State[]
  /**
   * The label of each labelled statement being walked, innermost last, with
   * the `breaks` and `continues` a jump that names it joins: a labelled loop's
   * or `switch`'s own, a labelled block's fresh `breaks`. A label goes to the
   * statement it labels through `label`, which that statement takes first.
   */
  labels: string[]
  labelBreaks: State[][]
  labelContinues: State[][]
  label: string
  /**
   * What the whole program knows about callees (`src/analysis/ranges.ts`), or `null`
   * in pass 2, which runs before every body is checked and so knows nothing:
   * there, any call drops every array length and every path.
   */
  tables: RangeTables | null
  /**
   * The accesses this walk proved that nothing had proved before it, in source
   * order: written to the side table already when `record` is set, and
   * waiting on the caller's word that they may be (`commitProofs`) when not.
   */
  proved: Node[]
  /** The `substring` bounds an unrecorded walk proved, waiting as `proved` does. */
  clamps: Node[]
  /** The arithmetic an unrecorded walk proved cannot overflow, waiting as `proved` does. */
  noOverflow: Node[]
  /**
   * The `slice` bounds this walk proved inside `[0, length]`, for
   * `proveSliceBounds` to record; `null` in every other walk, which judges no
   * `slice` at all.
   */
  sliceClamps: Node[] | null
  /**
   * The `const` string locals this body binds to an ASCII literal, beside the
   * literal's length (`literalStrings` / `literalLengths`, one entry each).
   * Filled only while `sliceClamps` is set, and read by nothing but
   * `judgeSliceBound`: a `const` is never rebound, so the length holds at
   * every use and nothing has to forget it, and keeping it out of `State`
   * keeps it away from the `substring` clamps the emitter folds.
   */
  literalStrings: Local[]
  literalLengths: i32[]
  /**
   * The function-level `const` locals of an integer type this body binds to a
   * constant, beside its value (`constantValue`). A `const` is never rebound,
   * so nothing has to forget one.
   */
  constLocals: Local[]
  constValues: i32[]
  /** Every call to a function taking entry facts, with what this site proves for it. */
  sites: RangeSite[]
  /** This body's program's callee table (`RangeTables.calleesOf`), or empty in pass 2. */
  callees: i32[]
  /**
   * How many sites the walk may stop after, or -1 to walk to the end. A walk
   * that only collects sites — its body has nothing left to prove — is over
   * once it has noted every call to a candidate there is (`done`).
   */
  /**
   * The summary of this body's returns being gathered (`noteReturn`), stated
   * at its declared return type, or `null` for a walk that gathers none — or
   * that met a return nothing can be said about, after which it gathers no
   * more. `returnParams` is the body's parameters' locals, by position.
   */
  returns: ReturnSummary | null
  returnParams: (Local | null)[]
  /**
   * The facts this body's normal returns leave, being gathered (`noteExit`),
   * or `null` for a walk that gathers none. `exitParams` is the body's
   * parameters' locals, by position, `this` first for a method.
   */
  exits: ExitFacts | null
  exitParams: (Local | null)[]
  stopAfter: i32
  done: boolean
  /**
   * Whether `valueRange` may read a callee's return summary (`callRange`):
   * only while judging an operation (`judgeOverflow`) or gathering a summary
   * (`noteReturn`). No fact, and so no entry or index proof, ever rests on a
   * summary, which keeps the entries of `src/analysis/ranges.ts` weakening only.
   */
  callRanges: boolean

  constructor(ctx: CheckContext) {
    this.ctx = ctx
    this.unproven = []
    this.unprovenRanges = []
    this.paths = []
    this.continues = []
    this.breaks = []
    this.labels = []
    this.labelBreaks = []
    this.labelContinues = []
    this.label = ""
    this.loops = 0
    this.tables = null
    this.record = true
    this.proved = []
    this.clamps = []
    this.noOverflow = []
    this.sliceClamps = null
    this.literalStrings = []
    this.literalLengths = []
    this.constLocals = []
    this.constValues = []
    this.sites = []
    this.callees = []
    this.stopAfter = -1
    this.done = false
    this.callRanges = false
    this.returns = null
    this.returnParams = []
    this.exits = null
    this.exitParams = []
  }
}

/** `s.charCodeAt(i)` on a string receiver, which lowers to the same check `a[i]` does. */
const isCharCodeAt = (ctx: CheckContext, call: Node): boolean => {
  const callee = unwrapBoundsParens(call.children[0])
  if (callee.kind !== NodeKind.Member || callee.text !== "charCodeAt") {
    return false
  }
  if (call.children[1].children.length !== 1) {
    return false
  }
  return ctx.program.nodeTypes[callee.children[0].id] === T_STRING
}

/**
 * The local `s` of `s.indexOf("\u0000")`, the search for a NUL code unit, or
 * null: its answer is below 0 exactly when a string `s` holds no NUL, so C
 * reads all of it (`nulFreeFacts`). The receiver must type as `string` at
 * the search itself, so a class's own `indexOf` on a `string | C` local that
 * is later narrowed to `string` proves nothing.
 */
const nulSearchOf = (ctx: CheckContext, expr: Node): Local | null => {
  const call = unwrapBoundsParens(expr)
  if (call.kind !== NodeKind.Call || call.children[1].children.length !== 1) {
    return null
  }
  const callee = unwrapBoundsParens(call.children[0])
  const needle = unwrapBoundsParens(call.children[1].children[0])
  if (
    callee.kind !== NodeKind.Member ||
    callee.text !== "indexOf" ||
    needle.kind !== NodeKind.String ||
    needle.text !== String.fromCharCode(0)
  ) {
    return null
  }
  const receiver = unwrapBoundsParens(callee.children[0])
  return ctx.program.nodeTypes[receiver.id] === T_STRING ? localOf(ctx.program, receiver) : null
}

/**
 * The string methods whose answer holds only code units of the receiver:
 * a NUL-free receiver gives a NUL-free answer (`nulFreeText`).
 */
const keepsNul = (method: string): boolean => method === "slice" || method === "substring"

/**
 * Whether the value `expr` gives, as text, holds no NUL code unit in `state`:
 * a literal with none in it, a `const` the checker folded to one, a string
 * local a fact says is NUL-free (`nulFreeFacts`, or an initialiser this
 * judge passed), a `+` of two such strings, a template whose text and holes
 * are such, a number's or a boolean's text (a template hole), or a
 * `slice` or `substring` of a NUL-free string (`keepsNul`; the checker
 * refuses the trims and case maps as unknown string methods, so they have no
 * entry). The caller refuses an expression that writes
 * anything (`writesSomething`): the state is the one the whole expression
 * leaves, so a local read before a write in it would be judged by the value
 * after.
 */
const nulFreeText = (walk: BoundsWalk, state: State, expr: Node): boolean => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(expr)
  const type = ctx.program.nodeTypes[e.id]
  if (type !== T_STRING) {
    const base = type < 0 ? type : ctx.table.baseOf(type)
    return base === T_BOOL || (base >= 0 && isNumeric(base))
  }
  if (e.kind === NodeKind.String) {
    return e.text.indexOf(String.fromCharCode(0)) < 0
  }
  if (e.kind === NodeKind.Ident) {
    const constant = ctx.program.nodeConstants[e.id]
    if (constant !== null) {
      return (
        constant.type === T_STRING &&
        constant.folded &&
        constant.textValue.indexOf(String.fromCharCode(0)) < 0
      )
    }
    const v = localOf(ctx.program, e)
    return v !== null && knownExcludes(state, v, 0)
  }
  if (e.kind === NodeKind.Binary && e.text === "+") {
    return nulFreeText(walk, state, e.children[0]) && nulFreeText(walk, state, e.children[1])
  }
  if (e.kind === NodeKind.Template) {
    for (const part of e.children) {
      const free =
        part.kind === NodeKind.TemplateText
          ? part.text.indexOf(String.fromCharCode(0)) < 0
          : nulFreeText(walk, state, part)
      if (!free) {
        return false
      }
    }
    return true
  }
  if (e.kind !== NodeKind.Call) {
    return false
  }
  const callee = unwrapBoundsParens(e.children[0])
  if (callee.kind !== NodeKind.Member || !keepsNul(callee.text)) {
    return false
  }
  // The receiver types as `string` at the call, so the method is the builtin
  // one and not a class's own `slice` on a narrowed union (as `nulSearchOf`).
  const receiver = unwrapBoundsParens(callee.children[0])
  return ctx.program.nodeTypes[receiver.id] === T_STRING && nulFreeText(walk, state, receiver)
}

/**
 * Whether `node` is one of the argument shapes `judgeForeignStrings` marks: a
 * local, a `+` or a template. `nodeProvenIndex` is shared, and no other judge
 * marks these (the prover marks a `Binary` only for `/` and `%`), so the
 * emitter reads a foreign string's proof on them alone
 * (`foreignStringIsNulFree`). A call is never marked: the mark on
 * `s.slice(1)` already says its range is in bounds, and a NUL proof there
 * would drop that check. Such a call is proved through a local it
 * initialises, or as a part of a `+` or a template.
 */
export const isForeignTextShape = (node: Node): boolean =>
  node.kind === NodeKind.Ident ||
  node.kind === NodeKind.Template ||
  (node.kind === NodeKind.Binary && node.text === "+")

/**
 * A `string` argument of a call to a `declare function` whose text is
 * NUL-free in the state the callee starts in (`nulFreeText`): `emitForeignString`
 * hands it to C without the search, and the attribute pass records no
 * `ffi-nul` site for it (`foreignStringIsNulFree`, #2298). The node marked is
 * the argument itself, a local, a `+` or a template (`isForeignTextShape`). A call whose
 * arguments write anything proves none of them: every argument is judged in
 * the state the last one leaves, so `f(s, (s = "ok"))` would prove the `s`
 * read before the write.
 *
 * Once an argument is past here its text is NUL-free whether that was proved
 * or tested, because a NUL panics before C runs: a local keeps that fact, so
 * the next C function handed it makes no test of its own. A host function is
 * handed the bytes and their count and tests nothing, so it proves nothing.
 */
const judgeForeignStrings = (walk: BoundsWalk, state: State, call: Node): void => {
  const ctx = walk.ctx
  const target = ctx.program.nodeCallees[call.id]
  if (target === null || !target.foreign() || writesSomething(call.children[1])) {
    return
  }
  const origin = target.origin
  const host = origin !== null && origin.host
  for (const arg of call.children[1].children) {
    const inner = unwrapBoundsParens(arg)
    if (ctx.program.nodeTypes[inner.id] !== T_STRING || !isForeignTextShape(inner)) {
      continue
    }
    if (nulFreeText(walk, state, inner)) {
      noteProof(walk, inner)
    }
    // `localOf` answers `null` for a `+` or a template, which names no local.
    const local = localOf(ctx.program, inner)
    if (local !== null && !host) {
      addFact(state, new Fact(FactKind.Excludes, local, null, 0))
    }
  }
}

/**
 * `a.load(i)`, `a.add(i, v)` or another element method of an `AtomicI32Array`
 * or `AtomicI64Array`, whose emitted body checks `i` against the array's
 * `length` after every argument has run: its index is judged at the call,
 * once argument 0 is evaluated, against the receiver's `length` (#2206).
 */
const isAtomicElementCall = (ctx: CheckContext, call: Node): boolean => {
  const target = ctx.program.nodeCallees[call.id]
  if (target === null || !isAtomicArrayMethod(target)) {
    return false
  }
  return unwrapBoundsParens(call.children[0]).kind === NodeKind.Member && call.children[1].children.length > 0
}

/**
 * `s.spawn(entry, arg, dst, at)`, the four-argument form, whose task stores
 * into `dst[at]` when its scope joins: its slot is judged at the call as that
 * index would be (`PANIC_SPAWN_SLOT` in `src/analysis/panics.ts`). The destination
 * rules keep `dst` from changing length before the join.
 */
const isSlotSpawn = (ctx: CheckContext, call: Node): boolean => {
  const target = ctx.program.nodeCallees[call.id]
  return (
    target !== null && isSpawnEntry(target) && !isVoidSpawn(target) && call.children[1].children.length === 4
  )
}

/**
 * `parallelMapInto(src, dst, f)`, whose body checks `dst.length >= src.length`
 * before it divides the work (`PANIC_PARALLEL_LENGTH` in `src/analysis/panics.ts`).
 */
const isParallelMapInto = (ctx: CheckContext, call: Node): boolean => {
  const target = ctx.program.nodeCallees[call.id]
  return (
    target !== null && parallelRoleOf(target) === ParallelKind.Map && call.children[1].children.length === 3
  )
}

/**
 * Record a `parallelMapInto` call whose length check the caller proves: `src`
 * and `dst` are arrays the walk holds facts about, and `src.length <=
 * dst.length` holds once the arguments have run: the callee compares the two
 * lengths first thing, before `f` runs at all.
 */
const judgeParallelLength = (walk: BoundsWalk, state: State, call: Node): void => {
  if (walk.tables !== null) {
    return
  }
  const args = call.children[1].children
  const src = holderOf(walk, args[0])
  const dst = holderOf(walk, args[1])
  if (
    src === null ||
    dst === null ||
    !walk.ctx.table.isArray(src.type) ||
    !walk.ctx.table.isArray(dst.type)
  ) {
    return
  }
  if (knownLengthAtMost(state, src, dst)) {
    noteProof(walk, call)
  }
}

// ---- Range checks and array lengths ---------------------------------------------------

/**
 * `new Array<T>(n)` with an `i32` `n`, whose check `emitNewArrayLength` writes
 * (`newArrayLengthChecked` in `src/codegen/arrays.ts`): `n` may be negative. The
 * check also bounds `n` above, but by a limit of at least `INT_MAX`, which no
 * `i32` passes, so a non-negative `n` passes it and the check is proven: a
 * local of a range from 0 (the checker reads it as its base `i32` at the
 * call), one a guard or initialiser left `>= 0`, a literal or a sum of them.
 * Pass 2 only, as `judgeDivision` says.
 */
const judgeArrayLength = (walk: BoundsWalk, state: State, node: Node): void => {
  const args = node.children[2].children
  if (args.length === 1 && walk.ctx.table.isArray(walk.ctx.program.nodeTypes[node.id])) {
    judgeLength(walk, state, node, args[0])
  }
}

/** Proves the length check of `node`, an allocation of `length` elements, where `length` is a non-negative `i32`. */
const judgeLength = (walk: BoundsWalk, state: State, node: Node, length: Node): void => {
  if (walk.tables !== null) {
    return
  }
  const ctx = walk.ctx
  const type = ctx.program.nodeTypes[length.id]
  if (type < 0 || ctx.table.baseOf(type) !== T_I32) {
    return
  }
  if (impliesNonNegative(walk, state, length)) {
    noteProof(walk, node)
  }
}

/**
 * Whether `call` is `readCBytes(p, n)` from `nish:unsafe`, whose `n` is the
 * length of the array it answers and is checked as `new Array`'s is.
 */
const isReadCBytes = (program: CheckedProgram, call: Node): boolean =>
  call.children[0].kind === NodeKind.Ident &&
  program.nodeCallees[call.id] === null &&
  call.children[1].children.length === 2 &&
  builtinNameOf(program, call) === "readCBytes"

/** Whether `found` is the local `v`: what a lookup that may find nothing answers. */
export const isLocal = (found: Local | null, v: Local): boolean => found !== null && found === v

/**
 * A bound of a range check in one of the shapes this section reads, none of
 * which writes anything: a literal or a constant, a local, a `.length`, or a
 * sum or difference of two of them. The value the check compares is then the
 * one the state describes once the arguments have run.
 */
const isQuietBound = (walk: BoundsWalk, expr: Node): boolean => {
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Number || e.kind === NodeKind.Ident) {
    return true
  }
  if (lengthOf(walk, e) !== null || constantValue(walk, e) >= 0) {
    return true
  }
  if (e.kind === NodeKind.Binary && (e.text === "+" || e.text === "-")) {
    return isQuietBound(walk, e.children[0]) && isQuietBound(walk, e.children[1])
  }
  return false
}

/**
 * Whether `node` may change anything an earlier argument read: an
 * assignment, `++` or `--` may rebind a bound's local, and a call or a `new`
 * may resize the holder, whose length the check reads after every argument
 * has run, while a bound spelled `buf.length` was read before it. A builtin
 * integer conversion calls nothing, so a position spelled `toI64(0)` is quiet.
 */
const changesAnything = (program: CheckedProgram, node: Node): boolean => {
  if (node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) {
    return true
  }
  if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    return true
  }
  if (node.kind === NodeKind.New || (node.kind === NodeKind.Call && !isQuietConversion(program, node))) {
    return true
  }
  for (const child of node.children) {
    if (changesAnything(program, child)) {
      return true
    }
  }
  return false
}

/** A builtin integer conversion, lowered inline (`isBuiltinConversion`). */
const isQuietConversion = (program: CheckedProgram, call: Node): boolean =>
  isBuiltinConversion(program, call, "toI32") ||
  isBuiltinConversion(program, call, "toI64") ||
  isBuiltinConversion(program, call, "toU32") ||
  isBuiltinConversion(program, call, "toU64")

/**
 * The holder whose `.length` `expr` reads exactly: the bare member, or `toI32`
 * of an `i32` one. `lengthOf` also answers a `toI32` that may stop short of
 * the length, which is enough for an upper bound and not for an equality.
 */
const exactLengthOf = (walk: BoundsWalk, expr: Node): Local | null => {
  let e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Call && isBuiltinToI32(walk.ctx.program, e)) {
    e = unwrapBoundsParens(e.children[1].children[0])
    if (walk.ctx.program.nodeTypes[e.id] !== T_I32) {
      return null
    }
  }
  if (e.kind !== NodeKind.Member || e.text !== "length") {
    return null
  }
  return holderOf(walk, e.children[0])
}

/**
 * `bound <= w.length`: the length itself, a literal the length is known to
 * reach, a local known at most the length, `i + c` with `i` reaching `c - 1`
 * below it, or a difference `e - c` of one of those.
 */
const provesWithin = (walk: BoundsWalk, state: State, bound: Node, w: Local): boolean => {
  const ctx = walk.ctx
  // Another holder's length, known at most this one's: `p.length <= s.length`.
  const holder = lengthOf(walk, bound)
  if (holder !== null && knownLengthAtMost(state, holder, w)) {
    return true
  }
  const n = constantValue(walk, bound)
  if (n >= 0) {
    return n === 0 || knownMinLength(state, w, n)
  }
  const v = indexLocal(ctx, bound)
  if (v !== null) {
    return knownAtMost(state, v, w)
  }
  const sum = offsetIndex(ctx, bound)
  if (sum !== null) {
    return belowReach(state, sum.v, w) >= sum.c - 1
  }
  // The difference is exact (`minusLiteral`), so it is below its left side.
  const minus = minusLiteral(ctx, bound)
  if (minus !== null) {
    const baseHolder = lengthOf(walk, minus.base)
    if (baseHolder !== null && knownLengthAtMost(state, baseHolder, w)) {
      return true
    }
    const base = indexLocal(ctx, minus.base)
    return base !== null && knownAtMost(state, base, w)
  }
  return false
}

/**
 * `from <= to`: `to` is some holder's length and `from` is within that
 * holder, the two are one local or `ordered`, `to` is `from + c`, or what bounds
 * them apart says so: the most `from` can be is no more than the least `to`
 * can be. (`from` as `to - c` never reaches here: `provesRange` first asks
 * `impliesNonNegative(from)`, which refuses a subtraction.)
 */
const provesOrdered = (walk: BoundsWalk, state: State, from: Node, to: Node): boolean => {
  const ctx = walk.ctx
  // `to` is exactly some holder's length: `from` within that holder is `from <= to`.
  const toHolder = exactLengthOf(walk, to)
  if (toHolder !== null && provesWithin(walk, state, from, toHolder)) {
    return true
  }
  const a = indexLocal(ctx, from)
  const b = indexLocal(ctx, to)
  if (a !== null && b !== null && sameBase(ctx, a, b) && knownOrdered(state, a, b)) {
    return true
  }
  const sum = offsetIndex(ctx, to)
  if (a !== null && sum !== null && sum.v === a) {
    return true
  }
  const ceiling = boundCeiling(walk, state, from)
  if (ceiling === 0) {
    return impliesNonNegative(walk, state, to)
  }
  return ceiling >= 0 && ceiling <= boundFloor(walk, state, to)
}

/** `0 <= from <= to <= w.length`: what `emitSliceCheck` asks of `[from, to)`. */
const provesRange = (walk: BoundsWalk, state: State, w: Local, from: Node, to: Node): boolean =>
  isQuietBound(walk, from) &&
  isQuietBound(walk, to) &&
  impliesNonNegative(walk, state, from) &&
  provesWithin(walk, state, to, w) &&
  provesOrdered(walk, state, from, to)

/**
 * Whether `[off, off + count)` is inside `w` for a constant `count`, `off`
 * already known quiet and non-negative: a count of 0 needs `off <= w.length`,
 * a constant `off` a known minimum length, and an index `off` a recorded
 * `off + count - 1 < w.length`, which `off + count <= w.length` records.
 */
const provesCount = (walk: BoundsWalk, state: State, w: Local, off: Node, count: i32): boolean => {
  if (count === 0) {
    return provesWithin(walk, state, off, w)
  }
  const start = constantValue(walk, off)
  if (start >= 0) {
    return toI64(start) + toI64(count) < I32_MAX && knownMinLength(state, w, start + count)
  }
  const v = indexLocal(walk.ctx, off)
  return v !== null && belowReach(state, v, w) >= count - 1
}

/**
 * `0 <= off` and `off + len <= w.length` with `len >= 0`, the window
 * `[off, off + len)` a buffer call checks (`emitNetCall`): `off` is 0 and
 * `len` within the length, `len` is a literal `off` reaches that far below
 * the length, `len` is a local a guard left `len <= w.length - off`
 * (`FactKind.Window`), or `len` is `end - off` for an `end` the range `[off, end)`
 * of `w` holds (`provesRange`), the rest of the buffer `w.length - off`
 * among them.
 */
const provesWindow = (walk: BoundsWalk, state: State, w: Local, off: Node, len: Node): boolean => {
  const ctx = walk.ctx
  if (!isQuietBound(walk, off) || !isQuietBound(walk, len) || !impliesNonNegative(walk, state, off)) {
    return false
  }
  const start = constantValue(walk, off)
  if (start === 0) {
    return impliesNonNegative(walk, state, len) && provesWithin(walk, state, len, w)
  }
  const count = constantValue(walk, len)
  if (count >= 0) {
    return provesCount(walk, state, w, off, count)
  }
  const v = indexLocal(ctx, off)
  const local = indexLocal(ctx, len)
  if (v !== null && local !== null && knownWindow(state, v, local, w)) {
    return impliesNonNegative(walk, state, len)
  }
  const rest = unwrapBoundsParens(len)
  if (rest.kind !== NodeKind.Binary || rest.text !== "-" || !checksOverflow(ctx.program, ctx.table, rest)) {
    return false
  }
  // The difference is exact (`checksOverflow`), so `off + len` is `end`.
  const end = rest.children[0]
  return (
    v !== null &&
    isLocal(indexLocal(ctx, rest.children[1]), v) &&
    provesWithin(walk, state, end, w) &&
    provesOrdered(walk, state, off, end)
  )
}

/** Whether no argument of `call` from `first` on may change what the check compares (`changesAnything`). */
const quietFrom = (program: CheckedProgram, call: Node, first: i32): boolean =>
  quietArguments(program, call.children[1], first)

/** Whether no argument of `list` from `first` on may change what the check compares (`changesAnything`). */
const quietArguments = (program: CheckedProgram, list: Node, first: i32): boolean => {
  let k = 0
  for (const arg of list.children) {
    if (k >= first && changesAnything(program, arg)) {
      return false
    }
    k = k + 1
  }
  return true
}

/** Whether `p` and `q` are index locals whose product a `product` fact bounds by `cap` or less. */
const provesProduct = (walk: BoundsWalk, state: State, p: Node | null, q: Node | null, cap: i32): boolean => {
  if (p === null || q === null || !isQuietBound(walk, p) || !isQuietBound(walk, q)) {
    return false
  }
  const v = indexLocal(walk.ctx, p)
  const w = indexLocal(walk.ctx, q)
  if (v === null || w === null) {
    return false
  }
  const known = knownProductCap(state, v, w)
  return known >= 0 && known <= cap
}

/**
 * Whether every comparison of `target`'s caller contract is false for `args`,
 * the call's arguments (a method's leave `this` out): each one's opposite, or
 * a stronger fact, holds once they have run. A bound in a shape the section
 * does not read (`isQuietBound`) proves nothing.
 */
const provesPrecondition = (walk: BoundsWalk, state: State, target: FunctionSig, args: Node[]): boolean => {
  const shift = target.paramNames.length > 0 && target.paramNames[0] === "this" ? 1 : 0
  const atoms = target.preconditionAtoms
  let k = 0
  // `k + 3`, the last slot of an atom, is `ATOM_WIDTH - 1` spelled so the prover reads it.
  while (k >= 0 && k + 3 < atoms.length) {
    const p = contractArg(args, atoms[k + 1], shift)
    const q = contractArg(args, atoms[k + 2], shift)
    const shape = atoms[k]
    if (shape === ATOM_PRODUCT_OVER) {
      // Both factors constants whose product is at most the cap, held in the
      // `b` slot, or two locals a guard bounded the product of (`FactKind.Product`).
      const a = p === null ? -1 : constantValue(walk, p)
      const c = q === null ? -1 : constantValue(walk, q)
      const constants = a >= 0 && c >= 0 && toI64(a) * toI64(c) <= toI64(atoms[k + 3])
      if (!constants && !provesProduct(walk, state, p, q, atoms[k + 3])) {
        return false
      }
      k = k + ATOM_WIDTH
      continue
    }
    if (holdsConstant(shape)) {
      // A constant shape reads only `p`'s value, which no argument changes
      // (`quietArguments`, asked before this), so any shape `valueRange` reads will do.
      if (p === null || !provesAgainstConstant(walk, state, shape, p, atoms[k + 3])) {
        return false
      }
      k = k + ATOM_WIDTH
      continue
    }
    const b = contractArg(args, atoms[k + 3], shift)
    if (p === null || !isQuietBound(walk, p) || (q !== null && !isQuietBound(walk, q))) {
      return false
    }
    const w: Local | null = b === null ? null : holderOf(walk, b)
    if (shape === ATOM_NEGATIVE) {
      if (!impliesNonNegative(walk, state, p)) {
        return false
      }
    } else if (w === null) {
      return false
    } else if (shape === ATOM_PAST_END) {
      if (!provesWithin(walk, state, p, w)) {
        return false
      }
    } else if (shape === ATOM_AT_END) {
      if (!proves(walk.ctx, state, w, p)) {
        return false
      }
    } else if (shape === ATOM_PAST_REST) {
      if (q === null || !provesWindow(walk, state, w, q, p)) {
        return false
      }
    } else if (q === null || !provesOrdered(walk, state, q, p)) {
      // `p < q`: `p` is the range's end, within `w` by the contract's own `p > toI32(w.length)`.
      return false
    }
    k = k + ATOM_WIDTH
  }
  return true
}

/**
 * Whether `p op c`, the comparison `shape` names, is false for the argument
 * `p`: the range it holds here (`valueRange`, which reads a constant, a
 * conversion's range and the bounds the caller's guards left) lies wholly on
 * the side the comparison does not test. `p === c` is false also where the
 * state excludes `c`, which it records for 0 and -1 (`addDisequalityFacts`).
 */
const provesAgainstConstant = (walk: BoundsWalk, state: State, shape: i32, p: Node, c: i32): boolean => {
  const range = valueRange(walk, state, p, T_I32)
  const at = toI64(c)
  if (shape === ATOM_BELOW_CONST) {
    return range.lo >= at
  }
  if (shape === ATOM_ABOVE_CONST) {
    return range.hi <= at
  }
  if (shape === ATOM_AT_LEAST_CONST) {
    return range.hi < at
  }
  if (shape === ATOM_AT_MOST_CONST) {
    return range.lo > at
  }
  if (shape === ATOM_DIFFERS_CONST) {
    return range.lo === at && range.hi === at
  }
  if (range.lo > at || range.hi < at) {
    return true
  }
  const v = indexLocal(walk.ctx, p)
  return v !== null && knownExcludes(state, v, c)
}

/** The argument for parameter `k` (`shift` is 1 past a method's `this`), or null. */
const contractArg = (args: Node[], k: i32, shift: i32): Node | null =>
  k - shift >= 0 && k - shift < args.length ? args[k - shift] : null

/** `String.fromBytes(bytes, start, end)`, the builtin (`emitFromBytes`). */
const isFromBytes = (ctx: CheckContext, call: Node): boolean => {
  const callee = unwrapBoundsParens(call.children[0])
  return (
    callee.kind === NodeKind.Member &&
    callee.text === "fromBytes" &&
    callee.children[0].kind === NodeKind.Ident &&
    callee.children[0].text === "String" &&
    ctx.program.nodeCallees[call.id] === null &&
    call.children[1].children.length === 3
  )
}

/** `dst.set(src)` or `dst.set(src, at)` on an array receiver (`emitSet`). */
const isArraySet = (ctx: CheckContext, call: Node): boolean => {
  const callee = unwrapBoundsParens(call.children[0])
  const count = call.children[1].children.length
  if (callee.kind !== NodeKind.Member || callee.text !== "set" || count < 1 || count > 2) {
    return false
  }
  return (
    ctx.program.nodeCallees[call.id] === null &&
    ctx.table.isArray(ctx.program.nodeTypes[callee.children[0].id])
  )
}

/**
 * The name of a builtin buffer call that checks a `(buf, off, len)` window
 * (`emitNetCall`): `writeBytes`, `readStdin`, `fileReadAt` and the `nish:net`
 * ones, by the name the checker resolved, or "" for any other call.
 */
const windowCallName = (ctx: CheckContext, call: Node): string => {
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Ident || ctx.program.nodeCallees[call.id] !== null) {
    return ""
  }
  const imported = ctx.program.nodeBuiltins[call.id]
  const name = imported.length > 0 ? imported : callee.text
  if (name !== "writeBytes" && name !== "readStdin" && name !== "fileReadAt" && !isNetExport(name)) {
    return ""
  }
  return netRangeBuffer(name) >= 0 ? name : ""
}

/** Whether a call with `count` arguments passes every window argument of `target`; a literal count (-1) is none. */
const windowArgsFit = (target: FunctionSig, count: i32): boolean => {
  for (const at of target.window) {
    if (at >= count) {
      return false
    }
  }
  return true
}

/**
 * A call into a window guard (#2296) that returns leaves `[off, off + len)`
 * inside `buf`: the guard returns exactly when `0 <= off`, `0 <= len` and
 * `off + len <= buf.length`. So a statement call on an index local `off`
 * records `off >= 0`, and a constant count `n` from 1 up records
 * `off + n - 1 < buf.length`, which proves `buf[off]` to `buf[off + n - 1]`;
 * any other count records `off <= buf.length`, and an index local one
 * `len <= buf.length` too. A guard's arguments that may change
 * anything record nothing, and so does a call into a forwarder: its body may
 * change `buf` after its guard returns, so only the guard's own call is read.
 */
const noteGuardedWindow = (walk: BoundsWalk, state: State, expr: Node): void => {
  const call = unwrapBoundsParens(expr)
  if (call.kind !== NodeKind.Call) {
    return
  }
  const ctx = walk.ctx
  const target = ctx.program.nodeCallees[call.id]
  const args = call.children[1].children
  // A guard checks a window of its own and hands it to no guard (`isWindowGuard`).
  if (
    target === null ||
    target.window.length !== 3 ||
    target.windowGuard !== null ||
    !windowArgsFit(target, args.length) ||
    !quietFrom(ctx.program, call, 0)
  ) {
    return
  }
  const at = target.window
  const w = holderOf(walk, args[at[0]])
  const off = indexLocal(ctx, args[at[1]])
  if (w === null || off === null) {
    return
  }
  addFact(state, new Fact(FactKind.NonNegative, off, null, 0))
  const count = constantValue(walk, args[at[2]])
  if (count > 0) {
    addFact(state, new Fact(FactKind.Below, off, w, count - 1))
    return
  }
  addFact(state, new Fact(FactKind.AtMost, off, w, 0))
  const len = indexLocal(ctx, args[at[2]])
  if (len !== null) {
    addFact(state, new Fact(FactKind.AtMost, len, w, 0))
  }
}

/**
 * Record a range check the caller proves, judged once every argument has run,
 * where the emitter compares: `String.fromBytes`, an array's `set`, a string's
 * or an array's `slice`, and the window of a buffer call. Each bound must be
 * a shape `isQuietBound` reads and no later argument may assign or call
 * anything (`changesAnything`), so the state describes the values compared. A proof goes into
 * `nodeProvenIndex` on the call, which the emitter reads to leave the check
 * out (an array's `slice` keeps the check in `std/array.ts`, and the proof is
 * the call's, as a `spawn` slot's is). Pass 2 only, as `judgeDivision` says.
 */
const judgeRangeCheck = (walk: BoundsWalk, state: State, call: Node): void => {
  if (walk.tables !== null) {
    return
  }
  const ctx = walk.ctx
  const args = call.children[1].children
  if (isFromBytes(ctx, call)) {
    const w = holderOf(walk, args[0])
    if (w !== null && quietFrom(ctx.program, call, 1) && provesRange(walk, state, w, args[1], args[2])) {
      noteProof(walk, call)
    }
    return
  }
  const callee = unwrapBoundsParens(call.children[0])
  if (isArraySet(ctx, call)) {
    // The write is `[at, at + src.length)` of `dst`: from 0, it is in range
    // exactly when `src` is no longer than `dst`.
    const dst = holderOf(walk, callee.children[0])
    const src = holderOf(walk, args[0])
    const fromZero = args.length === 1 || constantValue(walk, args[1]) === 0
    if (dst !== null && src !== null && fromZero && knownLengthAtMost(state, src, dst)) {
      noteProof(walk, call)
    }
    return
  }
  // A string's `slice` keeps its receiver in the callee; an array's is the
  // call of a `std/array.ts` template with the receiver moved to the front of
  // the arguments (`checkAsTemplateCall` in `src/checker/arrays.ts`).
  const target = ctx.program.nodeCallees[call.id]
  const arraySlice = target !== null && isArraySliceInstance(target) && args.length >= 2
  if (isSliceCall(ctx, call) || arraySlice) {
    if (!arraySlice && callee.kind !== NodeKind.Member) {
      return
    }
    const first = arraySlice ? 1 : 0
    const w = holderOf(walk, arraySlice ? args[0] : callee.children[0])
    if (w === null || !quietFrom(ctx.program, call, first)) {
      return
    }
    const proven =
      args.length === first + 1
        ? isQuietBound(walk, args[first]) &&
          impliesNonNegative(walk, state, args[first]) &&
          provesWithin(walk, state, args[first], w)
        : provesRange(walk, state, w, args[first], args[first + 1])
    if (proven) {
      noteProof(walk, call)
    }
    return
  }
  // A window contract's buffer, offset and count (#2296, `src/contracts/window.ts`).
  if (target !== null && target.window.length === 3 && windowArgsFit(target, args.length)) {
    const at = target.window
    const w = holderOf(walk, args[at[0]])
    // A literal count is the forward's own (`windowCount`), not an argument.
    const literal = at[2] < 0
    const first = literal ? Math.min(at[0], at[1]) : Math.min(at[0], Math.min(at[1], at[2]))
    const off = args[at[1]]
    if (
      w !== null &&
      quietFrom(ctx.program, call, first + 1) &&
      (literal
        ? isQuietBound(walk, off) &&
          impliesNonNegative(walk, state, off) &&
          provesCount(walk, state, w, off, target.windowCount)
        : provesWindow(walk, state, w, off, args[at[2]]))
    ) {
      noteProof(walk, call)
    }
    return
  }
  // A caller contract's leading tests (#2296, `src/contracts/caller.ts`).
  if (target !== null && isCallerContract(target)) {
    if (quietFrom(ctx.program, call, 0) && provesPrecondition(walk, state, target, args)) {
      noteProof(walk, call)
    }
    return
  }
  const name = windowCallName(ctx, call)
  if (name.length === 0) {
    return
  }
  // Every window of the call, `netWrite2`'s two included, or none.
  let windows = 0
  let at = 0
  while (at + 2 < args.length) {
    // All three are read before the first call, which no length fact survives.
    const buffer = args[at]
    const off = args[at + 1]
    const len = args[at + 2]
    if (isNetRangeBuffer(name, at)) {
      const w = holderOf(walk, buffer)
      if (w === null || !quietFrom(ctx.program, call, at + 1) || !provesWindow(walk, state, w, off, len)) {
        return
      }
      windows = windows + 1
    }
    at = at + 1
  }
  if (windows > 0) {
    noteProof(walk, call)
  }
}

/**
 * `r.unwrapOr(d)` or `r.expect(m)` on a `Result`, whose one argument
 * `src/codegen/result.ts` evaluates on the `Err` path only, or "" for any other
 * call. The names are the checker's (`checkResultMethod` in `src/checker/result.ts`);
 * they are matched here rather than through the emitter's `resultMethodName`,
 * because a checker module does not reach into the emitter.
 */
const lazyResultMethod = (ctx: CheckContext, call: Node): string => {
  const callee = unwrapBoundsParens(call.children[0])
  if (callee.kind !== NodeKind.Member || call.children[1].children.length !== 1) {
    return ""
  }
  if (callee.text !== "unwrapOr" && callee.text !== "expect") {
    return ""
  }
  return ctx.table.isResult(ctx.program.nodeTypes[callee.children[0].id]) ? callee.text : ""
}

/**
 * A call that is lowered inline and calls nothing, so it cannot reach an array
 * and move its `len`: the one exception to "any call drops every array length
 * fact". `charCodeAt` is a load. The builtin `toI32`, `toI64`, `toU32` and
 * `toU64` (`isQuietConversion`) are each a cast or one `llvm.fpto*.sat`:
 * without them `const m: i32 = toI32(ys.length)` would drop the fact
 * `const n: i32 = toI32(xs.length)` recorded one line above, and the
 * `toU32(7)` argument of `setU32LE(b, 0, toU32(7))` would drop the
 * `b.length >= 4` its window is proven by.
 * `uncheckedGet` and `uncheckedSet` are the load and the store `xs[i]` and
 * `xs[i] = v` are, less the check (`isUncheckedElementCall`), and without them
 * the rewrite of one access in `a[at[0]] + b[at[1]]` would un-prove the other.
 * `enumOrdinal` and `enumCount` are the value itself, a `switch` or a constant.
 * The walk and the loop-effect scan both ask this, so they cannot disagree.
 */
export const callsNothing = (ctx: CheckContext, call: Node): boolean =>
  isCharCodeAt(ctx, call) ||
  isQuietConversion(ctx.program, call) ||
  isUncheckedElementCall(ctx.program, call) ||
  isBuiltinConversion(ctx.program, call, "enumOrdinal") ||
  isBuiltinConversion(ctx.program, call, "enumCount") ||
  isSimdCall(ctx.program, call)

/**
 * A `nish:simd` call: a constructor, a splat, a lane operation, a load or a
 * store. Every one lowers inline and calls nothing but the `noreturn` index
 * panic (`identifierBuiltinCalleesNamed`), and none can reach a length or a
 * local. A load reads elements and a store writes them, and no fact here
 * describes an element's value. Without this, the `extract` or `bitmask` that
 * reads a vector just loaded would drop the facts that proved the load.
 */
const isSimdCall = (program: CheckedProgram, call: Node): boolean =>
  call.kind === NodeKind.Call &&
  program.nodeCallees[call.id] === null &&
  isSimdExport(program.nodeBuiltins[call.id])

/**
 * The lane count of `nish:simd`'s `load…(xs, i)` or `store(v, xs, i)`, the
 * calls `emitVectorAccess` lowers to one checked vector load or store, or 0
 * for any other call. They are reachable only by import, so the checker's
 * record of the imported name is the whole test (`isVectorAccess` in
 * `src/codegen/arrays.ts`).
 */
export const vectorAccessLanes = (program: CheckedProgram, table: TypeTable, call: Node): i32 => {
  if (call.kind !== NodeKind.Call) {
    return 0
  }
  const args = call.children[1].children
  if (args.length < 2) {
    return 0
  }
  const name = program.nodeBuiltins[call.id]
  if (name === "store" && args.length === 3) {
    return table.laneCount(program.nodeTypes[args[0].id])
  }
  if (simdTypeLane(simdSuffix(name, "load")).length > 0) {
    return table.laneCount(program.nodeTypes[call.id])
  }
  return 0
}

/**
 * A vector access of `lanes` elements from `i` checks `0 <= i` and
 * `i + lanes <= xs.length` at once, so it is proven by `i`'s floor and a
 * `below` fact that reaches `lanes - 1` past `i`, and it leaves both behind
 * when its check passes. The index is a local, `i + c` or a literal, the
 * shapes `judge` reads for one element.
 */
const judgeVectorAccess = (walk: BoundsWalk, state: State, call: Node, lanes: i32): void => {
  const args = call.children[1].children
  const holder = holderOf(walk, args[args.length - 2])
  if (holder === null) {
    return
  }
  const index = args[args.length - 1]
  const last = lanes - 1
  const constant = literalValue(index)
  if (constant >= 0) {
    // Past `INT_MAX` the access cannot pass its check, and the sum is no
    // length: it keeps its check and leaves nothing behind.
    if (toI64(constant) + toI64(lanes) > I32_MAX) {
      return
    }
    if (knownMinLength(state, holder, constant + lanes)) {
      noteProof(walk, call)
    }
    addFact(state, new Fact(FactKind.MinLength, holder, null, constant + lanes))
    return
  }
  // A passed `w[i + c]` says nothing about `i >= 0`, as in `recordPassedCheck`.
  const offset = offsetIndex(walk.ctx, index)
  if (offset !== null) {
    if (toI64(offset.c) + toI64(last) > I32_MAX) {
      return
    }
    if (knownNonNegative(state, offset.v) && belowReach(state, offset.v, holder) >= offset.c + last) {
      noteProof(walk, call)
    }
    addFact(state, new Fact(FactKind.Below, offset.v, holder, offset.c + last))
    return
  }
  const i = indexLocal(walk.ctx, index)
  if (i === null) {
    return
  }
  if (knownNonNegative(state, i) && belowReach(state, i, holder) >= last) {
    noteProof(walk, call)
  }
  addFact(state, new Fact(FactKind.NonNegative, i, null, 0))
  addFact(state, new Fact(FactKind.Below, i, holder, last))
}

/**
 * `uncheckedGet(xs, i)` or `uncheckedSet(xs, i, v)` from `nish:unsafe`, by the
 * name it was imported as: `isUncheckedAccess` in `src/codegen/util.ts`, spelled
 * again here rather than imported, as `isBoundsAssignment` is. Neither moves a
 * length or a local, and `uncheckedSet` stores only a number (`src/checker/builtins.ts`),
 * which no fact here describes, so neither changes the state. Neither has a
 * check to have passed, either, so neither records one (`recordPassedCheck`).
 */
const isUncheckedElementCall = (program: CheckedProgram, call: Node): boolean => {
  const callee = call.children[0]
  if (
    callee.kind !== NodeKind.Ident ||
    program.nodeCallees[call.id] !== null ||
    call.children[1].children.length === 0
  ) {
    return false
  }
  const imported = program.nodeBuiltins[call.id]
  const name = imported.length > 0 ? imported : callee.text
  return name === "uncheckedGet" || name === "uncheckedSet"
}

/**
 * What an access leaves behind on the path that continues past it: its check
 * either passed or panicked, and `nish_panic_index` is `noreturn`, so from here
 * on `0 <= i < holder.length` — or `holder.length > n` for a literal index. The
 * facts go into the ordinary families, keyed on the ordinary holder, so every
 * invalidation in the header takes them away exactly as it takes away the ones
 * a guard wrote; nothing about them needs a rule of its own.
 *
 * A proven access has no check, and adds only what the state already entails.
 *
 * The check must have read the array the holder still names once the access is
 * over. `a[i] = v` can break that, and is not judged when `v` does
 * (`rebindsAccess`).
 */
const recordPassedCheck = (walk: BoundsWalk, state: State, holder: Local, index: Node): void => {
  const constant = literalValue(index)
  if (constant >= 0) {
    addFact(state, new Fact(FactKind.MinLength, holder, null, constant + 1))
    return
  }
  // A passed `w[i + c]` leaves `i + c < w.length` behind, and nothing about
  // `i >= 0`: the sum can be in range while `i` is not.
  const offset = offsetIndex(walk.ctx, index)
  if (offset !== null) {
    addFact(state, new Fact(FactKind.Below, offset.v, holder, offset.c))
    return
  }
  const i = indexLocal(walk.ctx, index)
  if (i === null) {
    return
  }
  addFact(state, new Fact(FactKind.NonNegative, i, null, 0))
  addFact(state, new Fact(FactKind.Below, i, holder, 0))
}

/**
 * WP66 S4: whether `index` is inside a fixed-length array of `length`
 * elements whatever it runs as. The length is fixed by the field's type and
 * nothing can change it, so, as for a constant table, the index's declared
 * range (an `integer<0, 4>` into five elements), a literal or folded
 * constant, or the range the state gives an `i32` or `i64` index, below the
 * length is the proof.
 */
const provesCArrayIndex = (walk: BoundsWalk, state: State, index: Node, length: i32): boolean => {
  const declared = constantOrDeclaredRange(walk, index)
  if (declared !== null) {
    return declared.lo >= toI64(0) && declared.hi < toI64(length)
  }
  const written = walk.ctx.program.nodeTypes[index.id]
  if (written < 0 || writesSomething(index)) {
    return false
  }
  const type = walk.ctx.table.baseOf(written)
  if (type !== T_I32 && type !== T_I64) {
    return false
  }
  const range = valueRange(walk, state, index, type)
  return range.lo >= toI64(0) && range.hi < toI64(length)
}

/**
 * Record the verdict for one access. A proof goes into the side table the
 * emitter reads; the absence of one inside a loop goes on the list the WP15 §8
 * walk reports from, but only for the shape the analysis could have proved —
 * a field receiver or a computed index was never a candidate, and the §8 bar
 * is that a warning names a rewrite rather than a limitation.
 *
 * It is called where the emitter runs the check, so the state it leaves is
 * the one past the check, and `passes` says whether what the check passed on
 * may be recorded there (`recordPassedCheck`). The proof is taken first, from
 * the state before the check, because a check may not prove itself.
 */
const judge = (
  walk: BoundsWalk,
  state: State,
  node: Node,
  receiver: Node,
  index: Node,
  passes: boolean
): void => {
  const ctx = walk.ctx
  if (provesTableIndex(walk, state, receiver, index)) {
    noteProof(walk, node)
    return
  }
  // WP66 S4: a fixed-length array field has a length the type spells, and no
  // holder a fact could name; a constant or a range inside it is proved here.
  const array = cArrayField(ctx.program, ctx.table, receiver)
  if (array !== null) {
    if (provesCArrayIndex(walk, state, index, array.cLength)) {
      noteProof(walk, node)
    }
    return
  }
  const holder = holderOf(walk, receiver)
  if (holder === null) {
    return
  }
  const proven = proves(ctx, state, holder, index) || provesByRange(walk, state, receiver, holder, index)
  if (passes) {
    recordPassedCheck(walk, state, holder, index)
  }
  if (proven) {
    noteProof(walk, node)
    return
  }
  // A path receiver is proved when it can be and never warned about: the
  // warning's rewrite is a local, and a field receiver was not a candidate
  // before paths were.
  // An atomic array's element call is not one either: the warning names an
  // element access, and the check it keeps is in the method's body.
  if (
    walk.loops === 0 ||
    lengthHolder(ctx, receiver) === null ||
    (node.kind === NodeKind.Call && isAtomicElementCall(ctx, node))
  ) {
    return
  }
  // A local and an offset from one are the indices a guard can prove, so they
  // are the ones the warning can name a rewrite for.
  if (indexLocal(ctx, index) === null && offsetIndex(ctx, index) === null) {
    return
  }
  walk.unproven.push(node)
}

/**
 * `s.substring(a)` / `s.substring(a, b)` on a string receiver: the shape whose
 * bounds are clamped rather than checked. Two arguments at most, because that
 * is the arity the checker accepts; a third is already an error and is never
 * judged here.
 */
const isSubstringCall = (ctx: CheckContext, call: Node): boolean => isStringRangeCall(ctx, call, "substring")

/** `s.slice(a)` / `s.slice(a, b)` on a string receiver: checked rather than clamped (`proveSliceBounds`). */
const isSliceCall = (ctx: CheckContext, call: Node): boolean => isStringRangeCall(ctx, call, "slice")

/** A call of the string method `name` with the one or two bounds the checker accepts. */
const isStringRangeCall = (ctx: CheckContext, call: Node, name: string): boolean => {
  const callee = unwrapBoundsParens(call.children[0])
  if (callee.kind !== NodeKind.Member || callee.text !== name) {
    return false
  }
  const count = call.children[1].children.length
  if (count < 1 || count > 2) {
    return false
  }
  return ctx.program.nodeTypes[callee.children[0].id] === T_STRING
}

/**
 * `0 <= bound <= holder.length`, which is what makes the clamp a no-op.
 *
 * It is one fact weaker than `proves`, and deliberately so: an *index* has to
 * be below the length to name an element, while a substring bound may equal it
 * — `s.substring(i, s.length)` is an ordinary thing to write. That is exactly
 * what the `atMost` family records, and what `const n = s.length` gives a
 * program for free.
 *
 * A literal `0` is proven with no facts at all, because no string the runtime
 * builds has a negative length. That is not a special case for its own sake: it
 * is the lower bound of `s.substring(0, n)`, the commonest spelling of the call
 * there is, and it means the fold reaches code nobody rewrote.
 */
const provesClamp = (ctx: CheckContext, state: State, holder: Local | null, bound: Node): boolean => {
  const constant = literalValue(bound)
  if (constant >= 0) {
    return constant === 0 || (holder !== null && knownMinLength(state, holder, constant))
  }
  if (holder === null) {
    return false
  }
  const i = indexLocal(ctx, bound)
  if (i === null || !knownNonNegative(state, i)) {
    return false
  }
  // `knownAtMost` answers `knownBelow` too, and `i < len` implies `i <= len`.
  return knownAtMost(state, i, holder)
}

/**
 * Record whether the clamp on **one** `substring` bound can be dropped.
 *
 * The unit is the bound rather than the call, and that is the whole of the
 * soundness argument. `emitSubstring` clamps argument 0 and only then
 * evaluates argument 1, so the verdict on a bound has to be taken in the state
 * that reaches *that* bound: `walkExpression` calls this from inside the
 * argument loop. Judging both ends against the state the whole argument list
 * left behind proved `k` in range in `s.substring(k, (k = s.length))` — on a
 * negative `k`, whose clamp the emitter had already dropped — and read three
 * bytes before the string body.
 *
 * Judging after the bound's own walk rather than before it is not a third
 * order: the only shapes `provesClamp` can prove are a bare identifier and a
 * decimal literal, and walking either changes nothing.
 *
 * Nothing is pushed on to the unproven list here: the warning for the bounds
 * that stay clamped is reported by `checkPerformance`, which re-derives the
 * shape from the syntax and reads this table for the verdict, so that all of
 * WP15 §8's warnings still come out of one source-order walk.
 */
const judgeClampBound = (walk: BoundsWalk, state: State, holder: Local | null, bound: Node): void => {
  if (!provesClamp(walk.ctx, state, holder, bound)) {
    return
  }
  if (walk.record) {
    walk.ctx.program.nodeProvenClamp[bound.id] = true
  } else {
    walk.clamps.push(bound)
  }
}

/**
 * What a `slice` call's first bound left for its second one to be ordered
 * against: whether `provesClamp` proved it, and the largest value it can have
 * when it was proven at all (-1 otherwise).
 */
class SliceStart {
  ceiling: i32
  clamped: boolean

  constructor() {
    this.ceiling = -1
    this.clamped = false
  }
}

/**
 * `judgeClampBound` for a `slice` bound: the same proof in the same state,
 * since `emitSlice` also reads the receiver's length first and each bound in
 * order, with the literal receiver's length (`provesLiteralSlice`) added. The
 * verdict goes to `sliceClamps` and nowhere else, whatever the walk's
 * `record` says.
 *
 * The literal proof judges each bound alone, but `emitSlice` also panics on
 * `start > end`. Before it, a receiver whose length only its text gives never
 * had both ends proven, so `"abcdef".slice(5, 2)` warned, and it has to keep
 * warning (#326). So when the literal proof proved either bound, the second
 * one is recorded only when `start <= end` is known as well
 * (`boundsOrdered`). A pair `provesClamp` proved alone is recorded as it
 * always was: that proof does not relate a call's two bounds, which
 * `src/portability/strings.ts` states. The first bound is recorded whenever
 * it is proven, so the warning names the bound that fails.
 */
const judgeSliceBound = (
  walk: BoundsWalk,
  state: State,
  call: Node,
  holder: Local | null,
  bound: Node,
  start: SliceStart
): void => {
  const proved = walk.sliceClamps
  if (proved === null) {
    return
  }
  const receiver = unwrapBoundsParens(call.children[0]).children[0]
  const clamped = provesClamp(walk.ctx, state, holder, bound)
  if (!clamped && !provesLiteralSlice(walk, state, receiver, bound)) {
    return
  }
  if (bound === call.children[1].children[0]) {
    proved.push(bound)
    start.clamped = clamped
    start.ceiling = boundCeiling(walk, state, bound)
    return
  }
  const paired = clamped && start.clamped
  if (paired || (start.ceiling >= 0 && boundsOrdered(start.ceiling, boundFloor(walk, state, bound)))) {
    proved.push(bound)
  }
}

/** `start <= end`, from the largest `start` can be and the smallest `end` can be. */
const boundsOrdered = (startCeiling: i32, endFloor: i32): boolean =>
  startCeiling === 0 || (endFloor >= 0 && startCeiling <= endFloor)

/** The largest value a non-negative literal or a bounded local `bound` can have, or -1. */
const boundCeiling = (walk: BoundsWalk, state: State, bound: Node): i32 => {
  const constant = literalValue(bound)
  if (constant >= 0) {
    return constant
  }
  const i = indexLocal(walk.ctx, bound)
  if (i === null || !knownNonNegative(state, i)) {
    return -1
  }
  const above = maxIndexOf(state, i)
  return above > 0 ? above - 1 : -1
}

/** The smallest value a non-negative literal or a local with a known floor `bound` can have, or -1. */
const boundFloor = (walk: BoundsWalk, state: State, bound: Node): i32 => {
  const constant = literalValue(bound)
  if (constant >= 0) {
    return constant
  }
  const i = indexLocal(walk.ctx, bound)
  return i === null ? -1 : minValueOf(state, i)
}

/**
 * A `slice` bound placed inside `[0, length]` by the receiver's own text
 * (#326): `"abcdef".slice(1, 3)`, or the same on a `const` bound to that
 * literal or a module constant folded to one. The length is the literal's,
 * and the bound is a decimal literal or a local known to lie between 0 and
 * that length, so neither the native check nor TypeScript's clamp can move it.
 *
 * The receiver must be ASCII, so that its byte length and its UTF-16 length
 * are the one number. A non-ASCII literal is longer here than in TypeScript,
 * and a bound between the two lengths would be cut differently.
 *
 * This is deliberately not a `State` fact. `provesClamp` is shared with the
 * `substring` fold the emitter reads, and teaching it literal lengths would
 * drop clamps from emitted IR, which this change does not set out to do.
 */
const provesLiteralSlice = (walk: BoundsWalk, state: State, receiver: Node, bound: Node): boolean => {
  const length = asciiLiteralLength(walk, receiver)
  const ceiling = boundCeiling(walk, state, bound)
  return length >= 0 && ceiling >= 0 && ceiling <= length
}

/** The length of the ASCII string `expr` spells out, through a `const` or a module constant, or -1. */
const asciiLiteralLength = (walk: BoundsWalk, expr: Node): i32 => {
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.String) {
    return isAsciiText(e.text) ? e.text.length : -1
  }
  if (e.kind !== NodeKind.Ident) {
    return -1
  }
  const constant = walk.ctx.program.nodeConstants[e.id]
  if (constant !== null) {
    const folded = constant.type === T_STRING && constant.folded && isAsciiText(constant.textValue)
    return folded ? constant.textValue.length : -1
  }
  const v = walk.ctx.program.nodeLocals[e.id]
  if (v === null) {
    return -1
  }
  let k = 0
  while (k < walk.literalStrings.length) {
    if (walk.literalStrings[k] === v) {
      return walk.literalLengths[k]
    }
    k = k + 1
  }
  return -1
}

/**
 * Whether evaluating `node` can rebind the local `v`.
 *
 * An assignment or a step written inside it is the only thing that can. It is
 * asked of a `substring` receiver, because `emitSubstring` loads the length of
 * the receiver *value* before either bound runs — so once an argument has
 * rebound the variable, a fact stated against that variable is a fact about a
 * different string, and the length it bounds is not the length the clamp would
 * have used.
 *
 * "A callee cannot reach a caller's local" is the conclusion, not the
 * mechanism, and the mechanism is eight separate refusals. A syntactic scan of
 * the argument list is complete only while every one of these holds; any of
 * them relaxing makes a write reachable that this function does not see, and
 * nothing in the suite would fail:
 *
 *   - no arrow function and no nested `function` in a body
 *     (`Unsupported expression in Phase 1: ArrowFunction`,
 *     `Unsupported statement in Phase 1: FunctionDeclaration`) — so an
 *     argument cannot call something that assigns to a local of *this* frame.
 *     This is the one to watch. The moment an arrow *expression* is legal in
 *     a body, `s.substring(n, f())` rebinds the receiver with no assignment
 *     syntax anywhere in the argument list and this answers false.
 *   - no top-level `let` (``Top-level `let` is not supported; a module has no
 *     top-level code, so only `const` is available``) — a callee has no
 *     mutable module binding to write through either.
 *   - a parameter cannot be assigned (``Cannot assign to `p` because it is a
 *     parameter``) — a receiver bound to a parameter cannot be rebound at all,
 *     here or anywhere.
 *   - only a simple variable is an assignment target (`Only simple variables
 *     can be assigned`) — `[s, n] = ...` is refused, so `localOf` on the
 *     left-hand side sees every write there is.
 *   - `+=` is numeric (``Operator `+=` requires two operands of the same
 *     numeric type``) — so `=` is the only operator that writes a `string`,
 *     and `isBoundsAssignment` covers it.
 *   - no comma expression (`Comma expressions are forbidden in Nish`) — an
 *     argument is one expression, so a write cannot ride along beside a value.
 *   - no spread argument (`Unsupported expression in Phase 1: SpreadElement`)
 *     — the argument list is positionally the bound list, so argument 0 *is*
 *     bound 0 and the interleaved walk is the emitter's order.
 *   - no address of a local — `CPtr` is an address a C function owns and hands
 *     back, never one of ours, so nothing outside the frame has a pointer to
 *     write through.
 *
 * If one of those goes, the scan stops being a proof and the conservative
 * answer is to drop the holder at *any* call inside an argument instead. That
 * is sound without this list, and costs fold reach that today's language does
 * not make anyone pay for.
 */
const writesLocal = (program: CheckedProgram, node: Node, v: Local): boolean => {
  const steps = node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")
  if ((node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) || steps) {
    const target = localOf(program, node.children[0])
    if (target !== null && target === v) {
      return true
    }
  }
  for (const child of node.children) {
    if (writesLocal(program, child, v)) {
      return true
    }
  }
  return false
}

/**
 * A computed index proved by the values it can take: `freeMaxs[c + r]` with
 * `c` and `r` each below 8 and the array known to hold 16. The range is the
 * one the overflow proofs already read (`valueRange`): every local's facts and
 * declared range, carried through `+ - *`, a mask, a conversion or a call's
 * return summary. It is a proof only where that range is the value's own,
 * which needs three things:
 *
 *   - the arithmetic is exact. A signed add, subtract or multiply panics on
 *     overflow or is proven not to, so the value that reaches the check is
 *     the true one and the range saturates at the type's ends. At an
 *     unsigned type a sum wraps by definition, and at `f64` an index is
 *     truncated; neither is read;
 *   - nothing in the index writes. The check is judged in the state its
 *     operands left, so in `xs[i + (i = 0) * 0]` the left `i` would have
 *     been read before a write the state already records, and its range
 *     would be the new value's. The validator refuses the plain ones
 *     (`xs[i++]`) but not one inside an operand it does not look into
 *     (`xs[-(i = 1) & 3]`);
 *   - the array is the one the state describes. It is read before the index,
 *     so in `h.xs[(h.swap() + h.xs[3]) & 3]` a `swap` that stores `h.xs`
 *     leaves a length that is not the read array's (`rebindsReceiver`). A
 *     local, a literal or an offset from one runs nothing, so `proves` has no
 *     such case;
 *   - the top of the range is below a length the state knows, and the bottom
 *     is not negative.
 */
const provesByRange = (
  walk: BoundsWalk,
  state: State,
  receiver: Node,
  holder: Local,
  index: Node
): boolean => {
  const ctx = walk.ctx
  const written = ctx.program.nodeTypes[index.id]
  if (written < 0 || writesSomething(index)) {
    return false
  }
  const type = ctx.table.baseOf(written)
  if (type !== T_I32 && type !== T_I64) {
    return false
  }
  const range = valueRange(walk, state, index, type)
  if (range.lo < toI64(0) || range.hi >= I32_MAX || !knownMinLength(state, holder, toI32(range.hi) + 1)) {
    return false
  }
  const effects = new Effects()
  collectEffects(walk, index, effects)
  return !rebindsReceiver(walk, effects, receiver)
}

/**
 * Whether `index` is inside the constant table or the module storage
 * `receiver` names (`fixedLength`). Either length is fixed when it is folded
 * and nothing can change it, so no fact is needed and none is forgotten: the
 * index's declared range (a `u8` into a 256-entry table), a literal or folded
 * constant, or the range the state gives an `i32` or `i64` index, below the
 * length is the proof.
 */
const provesTableIndex = (walk: BoundsWalk, state: State, receiver: Node, index: Node): boolean => {
  const length = fixedLength(walk.ctx.program, receiver)
  if (length < toI64(0)) {
    return false
  }
  const declared = declaredValueRange(walk.ctx, index)
  if (declared !== null) {
    return declared.lo >= toI64(0) && declared.hi < length
  }
  const written = walk.ctx.program.nodeTypes[index.id]
  if (written < 0 || writesSomething(index)) {
    return false
  }
  const type = walk.ctx.table.baseOf(written)
  if (type !== T_I32 && type !== T_I64) {
    return false
  }
  const range = valueRange(walk, state, index, type)
  return range.lo >= toI64(0) && range.hi < length
}

/**
 * The length of the constant table or the module storage `expr` names, or -1.
 * A table's length is its folded literal's; a storage's is the constant its
 * `new` folds to, and nothing changes it afterwards: no method runs on a
 * storage, its `length` is never assigned and its name is never a value
 * but as a typed-array argument, which has no `push`, `pop` or `length =`
 * (`src/features/module-storage/storage.ts`). A storage whose length did not fold to a valid
 * one has been reported, and answers -1 here.
 */
const fixedLength = (program: CheckedProgram, expr: Node): i64 => {
  const e = unwrapBoundsParens(expr)
  if (e.kind !== NodeKind.Ident) {
    return toI64(-1)
  }
  const constant = program.nodeConstants[e.id]
  if (constant === null || !(constant.table || constant.storage) || !constant.folded) {
    return toI64(-1)
  }
  return constant.storage && constant.intValue < toI64(1) ? toI64(-1) : constant.intValue
}

/**
 * Whether an atomic element call's arguments after the index leave the index
 * and the holder as the call found them, so the check the method runs on its
 * index, after every argument, may be recorded against them
 * (`recordPassedCheck`). An assignment, a step or any call — which may
 * rebind a field the holder names — refuses.
 */
const atomicArgumentsStill = (call: Node): boolean => {
  const args = call.children[1].children
  for (let at = 1; at < args.length; at++) {
    if (writesSomething(args[at]) || callsSomething(args[at])) {
      return false
    }
  }
  return true
}

/** Whether `node` holds a call or a `new`, either of which may run any code. */
const callsSomething = (node: Node): boolean => {
  if (node.kind === NodeKind.Call || node.kind === NodeKind.New) {
    return true
  }
  for (const child of node.children) {
    if (callsSomething(child)) {
      return true
    }
  }
  return false
}

/** Whether `node` assigns, increments or decrements anything, anywhere inside it. */
const writesSomething = (node: Node): boolean => {
  if (node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) {
    return true
  }
  if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    return true
  }
  for (const child of node.children) {
    if (writesSomething(child)) {
      return true
    }
  }
  return false
}

/** The proof itself: `0 <= i` and `i < holder.length`, by whichever route the state has. */
const proves = (ctx: CheckContext, state: State, holder: Local, index: Node): boolean => {
  const constant = literalValue(index)
  if (constant >= 0) {
    return knownMinLength(state, holder, constant + 1)
  }
  // `w[i + k]`: `i >= 0` keeps the exact sum non-negative, and a reach of `k`
  // or more, or a literal bound on `i` that `k` more still fits under a known
  // length, keeps it below.
  const offset = offsetIndex(ctx, index)
  if (offset !== null) {
    if (!knownNonNegative(state, offset.v)) {
      return false
    }
    if (belowReach(state, offset.v, holder) >= offset.c) {
      return true
    }
    const top = maxIndexOf(state, offset.v)
    return top >= 0 && toI64(top) + toI64(offset.c) < I32_MAX && knownMinLength(state, holder, top + offset.c)
  }
  // `w[v - c]`: a floor of at least `c` keeps the difference non-negative, so
  // it cannot wrap, and with `c >= 1` a `v <= w.length` puts it below the
  // length. `const j = v - c; w[j]` is proved the same way (`differenceFacts`).
  const e = unwrapBoundsParens(index)
  if (e.kind === NodeKind.Binary && e.text === "-") {
    const c = literalValue(e.children[1])
    // `w[w.length - c]`: a length of at least `c` keeps it non-negative, and
    // `c >= 1` below the length, as `const last = w.length - 1` is.
    const of = unwrapBoundsParens(e.children[0])
    const ofHolder: Local | null =
      c >= 1 && of.kind === NodeKind.Member && of.text === "length" ? lengthHolder(ctx, of.children[0]) : null
    if (ofHolder !== null && ofHolder === holder) {
      return knownMinLength(state, holder, c)
    }
    const v = indexLocal(ctx, e.children[0])
    if (c < 1 || v === null || minValueOf(state, v) < c) {
      return false
    }
    return (
      knownAtMost(state, v, holder) ||
      (maxIndexOf(state, v) >= 0 && knownMinLength(state, holder, maxIndexOf(state, v) - c))
    )
  }
  const i = indexLocal(ctx, index)
  if (i === null || !knownNonNegative(state, i)) {
    return false
  }
  if (knownBelow(state, i, holder)) {
    return true
  }
  const bound = maxIndexOf(state, i)
  return bound >= 0 && knownMinLength(state, holder, bound)
}

/**
 * Walk an expression in evaluation order, proving the accesses it contains and
 * applying what it does to the state. The order is the emitter's: an access is
 * judged at the point its check runs, which is after its own operands and
 * before anything that follows it. A range entry is the same: the emitter
 * checks a value once it has been computed (`emitExpression`), so it is judged
 * in the state the value's own evaluation left.
 */
const walkExpression = (walk: BoundsWalk, state: State, expr: Node): void => {
  walkOperands(walk, state, expr)
  let e = expr
  while (true) {
    judgeRange(walk, state, e)
    if (e.kind !== NodeKind.Paren) {
      return
    }
    e = e.children[0]
  }
}

/**
 * Argument `index` of a call to `callee` (`null` when the checker recorded
 * none). When the callee checks that ranged parameter in its own prologue
 * (WP31 §9: it is outside the linkage condition `privateAbi` states, read here
 * from the context), the emitter writes no check at the call, so a warning
 * that one survives in this loop would name a guard that removes nothing.
 */
const walkArgument = (
  walk: BoundsWalk,
  state: State,
  arg: Node,
  callee: FunctionSig | null,
  index: i32
): void => {
  walkExpression(walk, state, arg)
  const count = walk.unprovenRanges.length
  if (callee === null || count === 0 || walk.unprovenRanges[count - 1] !== arg) {
    return
  }
  // Only the argument's own entry goes; one inside it (a nested call's) stands.
  // A method's or a constructor's `this` is parameter 0 and no argument.
  const param = callee.role === FunctionRole.Free ? index : index + 1
  const ctx = walk.ctx
  const inPrologue =
    param < callee.paramTypes.length &&
    ctx.table.isRanged(callee.paramTypes[param]) &&
    !(ctx.strictExports && !callee.visibleOutside())
  if (inPrologue) {
    walk.unprovenRanges.pop()
  }
}

/** `walkExpression` without the range judge: what an expression does, and the accesses inside it. */
const walkOperands = (walk: BoundsWalk, state: State, expr: Node): void => {
  // A leaf — a name, a literal, `this` — changes nothing and proves nothing.
  if (expr.children.length === 0 || walk.done) {
    return
  }
  const ctx = walk.ctx
  const e = unwrapBoundsParens(expr)

  // WP29: an arrow argument is a function of its own, proved when it was
  // lifted; it runs in the callee, not here, and reads nothing of this body's.
  if (e.kind === NodeKind.Arrow) {
    return
  }

  if (e.kind === NodeKind.Index) {
    walkExpression(walk, state, e.children[0])
    walkExpression(walk, state, e.children[1])
    judge(walk, state, e, e.children[0], e.children[1], true)
    return
  }

  if (e.kind === NodeKind.Call) {
    const callee = unwrapBoundsParens(e.children[0])
    if (callee.kind === NodeKind.Member) {
      walkExpression(walk, state, callee.children[0])
    } else if (callee.kind !== NodeKind.Ident) {
      walkExpression(walk, state, callee)
    }
    const lazy = lazyResultMethod(ctx, e)
    if (lazy !== "") {
      // The argument runs on the `Err` path alone. `unwrapOr`'s fallback then
      // joins the `Ok` path, so only what holds either way survives; `expect`'s
      // message is followed by the exit, so nothing it did reaches past it.
      const errPath = cloneState(state)
      walkExpression(walk, errPath, e.children[1].children[0])
      if (lazy === "unwrapOr") {
        copyInto(state, intersect(state, errPath))
      }
      forgetCallEffects(walk, state)
      return
    }
    // A `substring`'s clamps are decided one bound at a time, interleaved with
    // the arguments, because that is the order `emitSubstring` writes them in:
    // bound 0 is clamped before bound 1 is evaluated, so nothing bound 1 does
    // may reach back. The receiver's length is read before either, so the
    // holder is dropped the moment an argument rebinds it — a literal `0`
    // still folds after that, because no string has a negative length.
    const slice = walk.sliceClamps !== null && isSliceCall(ctx, e)
    const clamped = slice || isSubstringCall(ctx, e)
    let holder: Local | null = null
    // What the first `slice` bound proved, for the second to be ordered against (`judgeSliceBound`).
    const start: SliceStart | null = slice ? new SliceStart() : null
    if (clamped) {
      holder = lengthHolder(ctx, callee.children[0])
    }
    const target = ctx.program.nodeCallees[e.id]
    // An atomic element method is passed argument 0's value as it stands once
    // it is evaluated, so the index is judged there: a later `(i = k)` must
    // not stand in for the value the method was passed. Its check runs in the
    // method's body, after every argument, so what it passed on is recorded
    // only then, and only when no later argument could have moved the index
    // or the holder (`atomicArgumentsStill`): a later `x[i]` must not lean on
    // a check that has not run.
    const atomic = isAtomicElementCall(ctx, e)
    let at = 0
    for (const arg of e.children[1].children) {
      walkArgument(walk, state, arg, target, at)
      if (atomic && at === 0) {
        judge(walk, state, e, callee.children[0], arg, false)
      }
      at = at + 1
      if (clamped) {
        if (holder !== null && writesLocal(ctx.program, arg, holder)) {
          holder = null
        }
        if (start !== null) {
          judgeSliceBound(walk, state, e, holder, arg, start)
        } else {
          judgeClampBound(walk, state, holder, arg)
        }
      }
    }
    if (atomic && atomicArgumentsStill(e)) {
      const atomicHolder = holderOf(walk, callee.children[0])
      if (atomicHolder !== null) {
        recordPassedCheck(walk, state, atomicHolder, e.children[1].children[0])
      }
    }
    if (isCharCodeAt(ctx, e)) {
      judge(walk, state, e, callee.children[0], e.children[1].children[0], true)
    }
    if (isSlotSpawn(ctx, e)) {
      judge(walk, state, e, e.children[1].children[2], e.children[1].children[3], true)
    }
    if (isParallelMapInto(ctx, e)) {
      judgeParallelLength(walk, state, e)
    }
    const lanes = vectorAccessLanes(ctx.program, ctx.table, e)
    if (lanes > 0) {
      judgeVectorAccess(walk, state, e, lanes)
    }
    if (isArrayPop(ctx, e)) {
      judgePop(walk, state, e)
    }
    judgeRangeCheck(walk, state, e)
    judgeForeignStrings(walk, state, e)
    if (isReadCBytes(ctx.program, e)) {
      judgeLength(walk, state, e, e.children[1].children[1])
    }
    if (callsNothing(ctx, e)) {
      return
    }
    // The state here is the one the callee starts in: every argument has run
    // and the call has not.
    if (walk.tables !== null) {
      noteCallSite(walk, state, e)
    }
    // `nish_str_new` is a callee like any other, so the array lengths go here
    // whether or not this call was a `substring` — and every path goes, string
    // or array, because a callee can store to any field it can reach.
    applyCallEffects(walk, state, e)
    // What every normal return of the callee leaves, now that it has returned.
    const exit = exitOfCall(walk, e)
    if (exit !== null) {
      addFacts(state, exitFactsAt(walk, e, exit.always))
    }
    return
  }

  if (e.kind === NodeKind.New) {
    const target = ctx.program.nodeCallees[e.id]
    let at = 0
    for (const arg of e.children[2].children) {
      walkArgument(walk, state, arg, target, at)
      at = at + 1
    }
    judgeArrayLength(walk, state, e)
    // A constructor's caller contract (#2296, `src/contracts/caller.ts`), its arguments past `this`.
    if (
      walk.tables === null &&
      target !== null &&
      isCallerContract(target) &&
      quietArguments(ctx.program, e.children[2], 0) &&
      provesPrecondition(walk, state, target, e.children[2].children)
    ) {
      noteProof(walk, e)
    }
    applyCallEffects(walk, state, e) // a constructor body is a callee like any other
    return
  }

  if (e.kind === NodeKind.Binary) {
    walkBinary(walk, state, e)
    return
  }

  if (e.kind === NodeKind.Conditional) {
    walkExpression(walk, state, e.children[0])
    const facts = conditionFacts(walk, state, e.children[0])
    const whenTrue = cloneState(state)
    addFacts(whenTrue, facts.whenTrue)
    walkExpression(walk, whenTrue, e.children[1])
    const whenFalse = cloneState(state)
    addFacts(whenFalse, facts.whenFalse)
    walkExpression(walk, whenFalse, e.children[2])
    copyInto(state, intersect(whenTrue, whenFalse))
    return
  }

  if (e.kind === NodeKind.Unary) {
    const operand = e.children[0]
    walkExpression(walk, state, operand)
    if (isAwait(e)) {
      forgetCallEffects(walk, state)
      return
    }
    // `-x`, `x++` and `x--` are judged on the value read, before the step.
    judgeOverflow(walk, state, e, operand, null)
    if (e.text !== "++" && e.text !== "--") {
      return
    }
    const field = unwrapBoundsParens(operand)
    if (field.kind === NodeKind.Member) {
      forgetPathsThrough(walk, state, field.text)
      return
    }
    const v = localOf(ctx.program, operand)
    if (v === null) {
      return
    }
    if (e.text === "++") {
      applyAssignment(walk, state, v, null, true)
    } else {
      applyDecrement(walk, state, v, 1)
    }
    return
  }

  // A template hole, an array or object literal, a member access, a bare
  // identifier: nothing here changes the state by itself, but a call nested
  // inside one still has to take the array lengths away, so every child is
  // walked rather than skipped.
  for (const child of e.children) {
    walkExpression(walk, state, child)
  }
}

// ---- Range entries (WP31 §6 and §8) -------------------------------------------------

/** The `Lo` of a range with no lower end to prove. */
const I32_MIN: i64 = -2147483648

/**
 * Whether `node` stores back into a ranged place: a compound assignment or an
 * increment, whose sum enters the target's range again. It is
 * `rangedStoreOf` in `src/codegen/util.ts`, asked here without reaching into the
 * emitter (the reason `isBoundsAssignment` gives).
 */
const storesBackRange = (ctx: CheckContext, node: Node): boolean => {
  const steps = node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")
  const compound = node.kind === NodeKind.Binary && node.text !== "=" && isBoundsAssignment(node.text)
  return (steps || compound) && ctx.table.isRanged(ctx.program.nodeTypes[node.children[0].id])
}

/**
 * The range a value enters at `node` with a check, or -1: an entry the
 * checker recorded (a ranged `nodeTypes` beside the source in
 * `nodeCoercions`), or a store back into a ranged place. The two the emitter
 * checks (`emitRangeEntry` and `emitRangedStore`), less the entries that cost
 * nothing already (`entryIsFree`).
 */
const rangeEntryOf = (ctx: CheckContext, node: Node): i32 => {
  const program = ctx.program
  const table = ctx.table
  const from = program.nodeCoercions[node.id]
  const to = program.nodeTypes[node.id]
  if (from >= 0 && table.isRanged(to)) {
    return table.entryIsFree(from, to) ? -1 : to
  }
  if (storesBackRange(ctx, node)) {
    const target = program.nodeTypes[node.children[0].id]
    return table.entryIsFree(T_I32, target) ? -1 : target
  }
  return -1
}

/**
 * Whether the value `source` already lies in `to` where it enters (WP31 §8).
 * Two sources can be judged. `toI32(x)` lands in `x`'s declared range
 * (`convertedRange`), so `toI32(b)` on a `u8` enters `integer<0, 255>` for
 * nothing. A local is judged by its facts, one end at a time:
 *
 *   - the lower end holds when `Lo` is `-2147483648`, or `Lo <= 0` and the
 *     local is known non-negative. `Lo > 0` is never proven from flow, because
 *     `orderFacts` records no lower bound but zero (§11 leaves that open);
 *   - the upper end holds when `Hi` is `2147483647`, or `maxIndexOf` bounds
 *     the local by at most `Hi + 1`.
 *
 * A declared range on the source counts through the same two queries, so a
 * wider range is narrowed by a guard exactly as an `i32` is.
 */
const provesEntry = (walk: BoundsWalk, state: State, source: Node, to: i32): boolean => {
  const ctx = walk.ctx
  const lo = toI64(ctx.table.rangeLo(to))
  const hi = toI64(ctx.table.rangeHi(to))
  const converted = convertedRange(walk, source)
  if (converted !== null) {
    return converted.lo >= lo && converted.hi <= hi
  }
  const v = indexLocal(ctx, source)
  if (v === null) {
    return false
  }
  const low = lo === I32_MIN || (lo <= toI64(0) && knownNonNegative(state, v))
  if (!low) {
    return false
  }
  if (hi === I32_MAX) {
    return true
  }
  const bound = maxIndexOf(state, v)
  return bound >= 0 && toI64(bound) <= hi + toI64(1)
}

/**
 * Record the verdict for one range entry, the way `judge` does for an access:
 * a proof goes into `program.nodeProvenRange`, where the emitter and the
 * attribute pass read it, and a check left inside a loop goes on the list
 * `src/checker/checker.ts` warns from (WP31 §8).
 *
 * Only pass 2 judges an entry. `src/analysis/ranges.ts` walks bodies again with what
 * the whole program knows, and could prove more, but a warning pass 2 gave
 * would then have to be taken back (`retractWarnings` does that for an
 * access); an entry it leaves checked is sound, and costs what it did.
 *
 * The warning names a guard, so it is only given where a guard can prove the
 * entry: a range starting at 0 or at `-2147483648`. A lower end above zero is
 * never proven from flow, and one below it only by `v >= 0`, which would
 * refuse values the range allows.
 */
const judgeRange = (walk: BoundsWalk, state: State, node: Node): void => {
  if (walk.tables !== null) {
    return
  }
  const ctx = walk.ctx
  const to = rangeEntryOf(ctx, node)
  if (to < 0) {
    return
  }
  // An entry with no recorded source is a store back, a sum no fact is stated about.
  if (ctx.program.nodeCoercions[node.id] >= 0 && provesEntry(walk, state, node, to)) {
    ctx.program.nodeProvenRange[node.id] = true
    return
  }
  const lo = toI64(ctx.table.rangeLo(to))
  if (walk.loops > 0 && (lo === toI64(0) || lo === I32_MIN)) {
    walk.unprovenRanges.push(node)
  }
}

/** Apply `v = <rhs>` to the state; `increment` covers `v += c`, `v++` and `++v` too. */
const applyAssignment = (
  walk: BoundsWalk,
  state: State,
  v: Local,
  rhs: Node | null,
  increment: boolean
): void => {
  const ctx = walk.ctx
  const steps = increment || (rhs !== null && isIncrement(ctx.program, v, rhs))
  if (steps && knownNonNegative(state, v)) {
    forgetUpperBounds(state, v)
    forgetWrappedFloor(state, v)
    addFact(state, new Fact(FactKind.NonNegative, v, null, 0))
    return
  }
  // The value is computed before the store, so what it proves is read from the
  // state the variable's own facts are still in.
  let facts: Fact[] = []
  if (rhs !== null) {
    facts = initialiserFacts(walk, state, v, rhs)
  }
  forgetLocal(walk, state, v)
  addFacts(state, facts)
}

/**
 * Apply `v = v - c` to the state: the floor drops by `c` and every upper bound
 * stays, when the subtraction cannot wrap (`keepsUpperBound`). A loop that
 * counts down from a last index, `for (let i = n - 1; i >= 0; i -= 1)`, is
 * proved by exactly this: the condition gives the floor back on each pass.
 */
const applyDecrement = (walk: BoundsWalk, state: State, v: Local, c: i32): void => {
  const floor = minValueOf(state, v)
  if (!keepsUpperBound(walk.ctx, v)) {
    forgetLocal(walk, state, v)
    return
  }
  forgetLowerBounds(state, v)
  if (floor >= c) {
    addFact(state, new Fact(FactKind.MinValue, v, null, floor - c))
  }
}

/**
 * Whether an operator writes its left operand: `=` and every `op=`. The same
 * rule `src/codegen/util.ts` states, spelled again here rather than imported,
 * because a checker module that reaches into the emitter is a dependency
 * neither compiler has.
 */
export const isBoundsAssignment = (op: string): boolean => {
  if (op === "=") {
    return true
  }
  if (op.length < 2 || !op.endsWith("=")) {
    return false
  }
  // `===`, `!==`, `<=`, `>=` end in `=` and write nothing.
  return op !== "===" && op !== "!==" && op !== "==" && op !== "!=" && op !== "<=" && op !== ">="
}

/** `recordStoreType`: the element store writes a pointer or a value, and rewrites no record. */
export const NO_RECORD: i32 = -1
/** `recordStoreType`: the checker recorded no element type, so nothing says what the store reaches. */
const ANY_RECORD: i32 = -2

/**
 * Which record an element store writes in place. An array of records keeps
 * its elements inline (WP15 §2a) and `const r = rs[0]` is an interior pointer,
 * so `rs[0] = other` rewrites `r.xs` with no field name anywhere in the
 * statement. An array of classes holds pointers, so `nodes[i] = spare` stores a
 * pointer and rewrites no object; `inlineElementStruct` is the layout rule that
 * tells the two apart, and it is asked rather than restated. The answer is the
 * record's type, `NO_RECORD` for a pointer or a value, and `ANY_RECORD` for an
 * element whose type the checker did not record, because nothing says it is a
 * pointer.
 *
 * The header hoist in `src/codegen/arrays.ts` (`storedFields`) asks the same
 * question about a field load it would lift out of a loop, and reads this
 * answer rather than a copy of it (#180).
 */
export const recordStoreType = (program: CheckedProgram, table: TypeTable, access: Node): i32 => {
  const type = program.nodeTypes[access.id]
  if (type < 0) {
    return ANY_RECORD
  }
  return inlineElementStruct(program, table, type) === null ? NO_RECORD : type
}

/**
 * Whether a whole-record store of `stored` can rewrite a field read off a
 * holder declared `holder`. The only memory the store writes is one slot of
 * inline storage, and the only thing that can point into that slot is a value
 * of the element's own type: a field of struct type is a pointer, never an
 * inline copy, and interfaces are nominal, so no other declared type is ever
 * bound to it. A path whose every link is read off something else — a class,
 * above all, which is never inline — keeps its facts, and its header hoist.
 * The proof here and the hoist in `src/codegen/arrays.ts` ask this one question.
 */
export const recordReaches = (stored: i32, holder: i32): boolean =>
  stored === ANY_RECORD || holder < 0 || (stored !== NO_RECORD && stored === holder)

/**
 * Whether evaluating `value`, whose `effects` the caller collected, can change
 * what the access `target` reads before it: a local anywhere in the index, a
 * length the index is taken from, or the array (`rebindsReceiver`).
 * `a[i] = value` reads the index and the array before `value` and checks after
 * it, so a proof stated in the state after `value` is a proof about them only
 * while `value` leaves them alone, and only then does the check that passed
 * say anything about the array `a` still names.
 */
const rebindsAccess = (walk: BoundsWalk, effects: Effects, target: Node): boolean =>
  writesLocalIn(walk.ctx.program, effects, target.children[1]) ||
  (effects.calls && isLengthOffset(walk.ctx, target.children[1])) ||
  rebindsReceiver(walk, effects, target.children[0])

/** Whether `effects` writes a local `node` reads. */
const writesLocalIn = (program: CheckedProgram, effects: Effects, node: Node): boolean => {
  const v = localOf(program, node)
  if (v !== null && writesVariable(effects, v)) {
    return true
  }
  return node.children.some((child) => writesLocalIn(program, effects, child))
}

/**
 * Whether `index` is `w.length - c`, which `proves` reads against the length
 * the state knows now. A call may resize the array, and `xs[xs.length - 1]`
 * was then taken from the length before it.
 */
const isLengthOffset = (ctx: CheckContext, index: Node): boolean => {
  const e = unwrapBoundsParens(index)
  if (e.kind !== NodeKind.Binary || e.text !== "-") {
    return false
  }
  const of = unwrapBoundsParens(e.children[0])
  return of.kind === NodeKind.Member && of.text === "length" && lengthHolder(ctx, of.children[0]) !== null
}

/**
 * Whether `effects` can leave `receiver` naming another array than the one it
 * named before them. No callee can reach a local. A path is different: a call
 * nothing summarises can store to any field, and the state after it may know
 * the new array's length (`h.xs[2] = h.swap() + h.xs[3]`).
 */
const rebindsReceiver = (walk: BoundsWalk, effects: Effects, receiver: Node): boolean => {
  const local = localOf(walk.ctx.program, receiver)
  if (local !== null) {
    return contains(effects.clobbered, local)
  }
  const holder = pathHolder(walk, receiver)
  if (holder === null) {
    return false
  }
  if (effects.calls) {
    return true
  }
  for (const path of walk.paths) {
    if (path.holder !== holder) {
      continue
    }
    if (contains(effects.clobbered, path.root)) {
      return true
    }
    for (const stored of effects.records) {
      if (recordRewritesPath(stored, path)) {
        return true
      }
    }
    for (const field of effects.fields) {
      if (path.fields.indexOf(field) >= 0) {
        return true
      }
    }
  }
  return false
}

/**
 * The length of the array `value` builds, when it is a fresh array whose
 * evaluation changes nothing the walk tracks: `new Array<T>(n)` with a literal
 * `n` or an `enumCount(k)` whose `k` writes nothing and calls nothing, or an
 * array literal whose elements do neither.
 * -1 for every other value.
 */
const freshLength = (walk: BoundsWalk, value: Node): i32 => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(value)
  if (!ctx.table.isArray(ctx.program.nodeTypes[e.id])) {
    return -1
  }
  if (e.kind === NodeKind.New && e.children[2].children.length === 1) {
    const size = unwrapBoundsParens(e.children[2].children[0])
    const written = writtenSize(ctx.program, size)
    if (written < 0 || size.kind !== NodeKind.Call) {
      return written
    }
    const k = size.children[1]
    return writesSomething(k) || callsSomething(k) ? -1 : written
  }
  if (e.kind !== NodeKind.Array) {
    return -1
  }
  const effects = new Effects()
  collectEffects(walk, e, effects)
  const quiet =
    !effects.calls &&
    effects.stepped.length === 0 &&
    effects.decremented.length === 0 &&
    effects.clobbered.length === 0 &&
    effects.fields.length === 0 &&
    effects.records.length === 0
  return quiet ? e.children.length : -1
}

/**
 * The length `recv.f = value` leaves `recv.f` with: a fresh array's
 * (`freshLength`), or what a helper's call returns (`returnedLength`) when the
 * receiver is `this` or a `const` local. A call may store anywhere it can
 * reach, so the path is one link off a root no call can rebind: what the
 * receiver named before the call is what it names at the store. -1 for every
 * other value.
 */
const storedLength = (walk: BoundsWalk, target: Node, value: Node): i32 => {
  const fresh = freshLength(walk, value)
  if (fresh >= 0) {
    return fresh
  }
  const receiver = unwrapBoundsParens(target.children[0])
  if (receiver.kind !== NodeKind.This) {
    const root = localOf(walk.ctx.program, receiver)
    if (root === null || root.mutable) {
      return -1
    }
  }
  return returnedLength(walk.ctx, value)
}

/** Assignments and the short-circuit operators; every other binary is left then right. */
const walkBinary = (walk: BoundsWalk, state: State, expr: Node): void => {
  const ctx = walk.ctx
  const op = expr.text
  const left = expr.children[0]
  const right = expr.children[1]

  // WP32: `a ?? d` runs `d` only where `a` is missing, the same join with no
  // condition for the right operand to assume.
  if (op === "&&" || op === "||" || op === "??") {
    if (op === "??" && isOptionalChain(unwrapParens(left))) {
      // A `?.` chain stops at the first link whose receiver is `null`, so any
      // prefix of it may be all that ran: what it proves is proved where its
      // own links run, and what reaches the default is what no part of it
      // could have disturbed.
      walkExpression(walk, cloneState(state), left)
      forgetAcross(walk, state, left)
    } else {
      walkExpression(walk, state, left)
    }
    if (op === "??") {
      const maybeRan = cloneState(state)
      walkExpression(walk, maybeRan, right)
      copyInto(state, intersect(state, maybeRan))
      return
    }
    const facts = conditionFacts(walk, state, left)
    const guarded = cloneState(state)
    addFacts(guarded, op === "&&" ? facts.whenTrue : facts.whenFalse)
    walkExpression(walk, guarded, right)
    // The right operand may not have run at all, so only what holds either way
    // survives — which also puts back whatever the guard added and the right
    // operand did not take away.
    copyInto(state, intersect(state, guarded))
    return
  }

  if (!isBoundsAssignment(op)) {
    walkExpression(walk, state, left)
    walkExpression(walk, state, right)
    judgeOverflow(walk, state, expr, left, right)
    judgeDivision(walk, state, expr)
    return
  }

  const target = unwrapBoundsParens(left)
  if (target.kind === NodeKind.Index) {
    walkExpression(walk, state, target.children[0])
    walkExpression(walk, state, target.children[1])
    if (op !== "=") {
      // `a[i] op= v` checks, loads and only then evaluates `v`
      // (`emitElementAssignment`), so the check is judged before `v` runs.
      judge(walk, state, target, target.children[0], target.children[1], true)
      walkExpression(walk, state, right)
      judgeOverflow(walk, state, expr, target, right)
      judgeDivision(walk, state, expr)
    } else {
      // `a[i] = v` reads the array and the index, evaluates `v`, and only then
      // checks — with the index and the array it read *before* `v`. So a call
      // in the value is one the proof has to survive, which judging after it
      // gives; and a value that writes the index or rebinds the array makes
      // the state after it describe something the store does not use, so
      // there is no proof at all: `xs[i] = (i = 0)` checked the new `i` and
      // stored through the old one.
      walkExpression(walk, state, right)
      const effects = new Effects()
      collectEffects(walk, right, effects)
      if (!rebindsAccess(walk, effects, target)) {
        judge(walk, state, target, target.children[0], target.children[1], true)
      }
    }
    const stored = recordStoreType(ctx.program, ctx.table, target)
    if (stored !== NO_RECORD) {
      forgetPathsRecord(walk, state, stored)
    }
    return
  }

  if (target.kind === NodeKind.Member) {
    // `recv.f = v` evaluates the receiver, and every check inside it, before
    // `v` (`emitFieldAssignment`), so the receiver is walked first: walking it
    // second judged `g.hs[i]` in `g.hs[i].n = (i = 0)` against the new `i`.
    walkExpression(walk, state, target.children[0])
    walkExpression(walk, state, right)
    if (op !== "=") {
      judgeOverflow(walk, state, expr, target, right)
    }
    judgeDivision(walk, state, expr)
    forgetPathsThrough(walk, state, target.text)
    // `this.v = new Array<i32>(6)` leaves the path naming an array of six,
    // which is what a later `this.v[5]` — or a callee handed `this` — needs.
    // A literal size with no effects of its own cannot rebind the root between
    // reading the receiver and the store; a helper's call is taken only where
    // nothing can (`storedLength`).
    const size = op === "=" ? storedLength(walk, target, right) : -1
    if (size >= 0) {
      const holder = pathHolder(walk, target)
      if (holder !== null) {
        addFact(state, new Fact(FactKind.MinLength, holder, null, size))
      }
    }
    return
  }
  walkExpression(walk, state, right)
  if (op !== "=") {
    judgeOverflow(walk, state, expr, target, right)
  }
  judgeDivision(walk, state, expr)
  const v = localOf(ctx.program, target)
  if (v === null) {
    return
  }
  if (op === "=" && isDecrement(ctx.program, v, right)) {
    applyDecrement(walk, state, v, literalValue(unwrapBoundsParens(right).children[1]))
    return
  }
  if (op === "=") {
    applyAssignment(walk, state, v, right, false)
    return
  }
  if (op === "-=" && literalValue(right) >= 0) {
    applyDecrement(walk, state, v, literalValue(right))
    return
  }
  // `i += <non-negative literal>` steps the same way `i = i + n` does; every
  // other compound operator can move the value anywhere.
  applyAssignment(walk, state, v, null, op === "+=" && literalValue(right) >= 0)
}

// ---- Loops ------------------------------------------------------------------------

/**
 * What survives entering `root`, which is a loop at every call site but one:
 * the same pruning is what a statement the walk cannot model precisely gets.
 *
 * Every variable the node assigns loses its facts, because the second
 * iteration reaches the top of the body with the assignment behind it — except
 * a variable whose every assignment is an increment, which keeps its lower
 * bound and loses its upper ones, and one whose every assignment is a
 * decrement, which does the opposite. Every array length goes too as soon as
 * the node contains a call with no summary. A path goes with its root, with a
 * store to any field it names — its calls' summaries included — with a call or
 * a `new` with no summary anywhere in the node, and with a whole-record store
 * there that can reach one of its links (`recordReaches`).
 * That leaves the loop *condition* to re-establish the upper bound on each
 * pass, which is exactly what it does.
 */
const forgetAcross = (walk: BoundsWalk, state: State, root: Node): void => {
  const ctx = walk.ctx
  const effects = new Effects()
  collectEffects(walk, root, effects)
  // A variable every write masks to `[0, c]`, and that is in that range on the
  // way in, is in it at the top of every pass.
  const kept: Local[] = []
  const keptTops: i32[] = []
  let k = 0
  while (k < effects.masked.length && k < effects.maskTops.length) {
    const v = effects.masked[k]
    const top = effects.maskTops[k]
    const bound = maxIndexOf(state, v)
    const fresh = !contains(effects.unmasked, v) && !contains(effects.stepped, v)
    if (
      fresh &&
      !contains(effects.decremented, v) &&
      knownNonNegative(state, v) &&
      bound >= 0 &&
      bound <= top + 1
    ) {
      kept.push(v)
      keptTops.push(top)
    }
    k = k + 1
  }
  for (const v of effects.clobbered) {
    forgetLocal(walk, state, v)
  }
  k = 0
  while (k < kept.length && k < keptTops.length) {
    const v = kept[k]
    const top = keptTops[k]
    if (top < toI32(I32_MAX) - 1) {
      addFact(state, new Fact(FactKind.NonNegative, v, null, 0))
      addFact(state, new Fact(FactKind.MaxIndex, v, null, top + 1))
    }
    k = k + 1
  }
  for (const v of effects.stepped) {
    if (contains(effects.clobbered, v)) {
      continue
    }
    if (!contains(effects.decremented, v)) {
      forgetUpperBounds(state, v)
      forgetWrappedFloor(state, v)
    } else {
      forgetLocal(walk, state, v)
    }
  }
  // A variable only ever counted down keeps its upper bounds, as one only
  // ever counted up keeps its lower one. The state reaching the loop says
  // nothing about the value at each decrement, so the wrap is ruled out by
  // `nsw` alone here.
  for (const v of effects.decremented) {
    if (contains(effects.clobbered, v) || contains(effects.stepped, v)) {
      continue
    }
    if (keepsUpperBound(ctx, v)) {
      forgetLowerBounds(state, v)
    } else {
      forgetLocal(walk, state, v)
    }
  }
  for (const field of effects.fields) {
    forgetPathsThrough(walk, state, field)
  }
  if (effects.calls) {
    forgetCallEffects(walk, state)
  } else {
    for (const stored of effects.records) {
      forgetPathsRecord(walk, state, stored)
    }
  }
}

/**
 * What a statement can do to the state on its way round: the locals it steps
 * and the ones it overwrites, the field names it stores to, whether it calls
 * anything, and which records it stores whole — the last two reach fields it
 * does not name.
 */
class Effects {
  stepped: Local[]
  /** Written only by `v -= c`, `v = v - c` and `v--`, with `c` a non-negative literal. */
  decremented: Local[]
  clobbered: Local[]
  /**
   * Of `clobbered`, the variables some write gives a value of any size, and
   * beside them the ones every write masks — `v = e & c`, `c` a non-negative
   * literal — with the largest mask. A masked variable is in `[0, c]` after
   * every pass whatever it was before, so a loop keeps that much of it.
   */
  unmasked: Local[]
  masked: Local[]
  maskTops: i32[]
  fields: string[]
  calls: boolean
  /** The record types a whole-record store writes (`recordStoreType`), each once. */
  records: i32[]

  constructor() {
    this.stepped = []
    this.decremented = []
    this.clobbered = []
    this.unmasked = []
    this.masked = []
    this.maskTops = []
    this.fields = []
    this.calls = false
    this.records = []
  }
}

/** Record whether the write `node` makes to `v` is a mask (`Effects.masked`). */
const noteMask = (node: Node, v: Local, effects: Effects): void => {
  const value = unwrapBoundsParens(node.children[1])
  const literal =
    node.text === "=" && value.kind === NodeKind.Binary && value.text === "&"
      ? anyLiteral(value.children[1])
      : toI64(-1)
  const top = literal >= toI64(0) && literal < I32_MAX ? toI32(literal) : -1
  if (top < 0) {
    effects.unmasked.push(v)
    return
  }
  let k = 0
  while (k < effects.masked.length) {
    if (effects.masked[k] === v) {
      if (top > effects.maskTops[k]) {
        effects.maskTops[k] = top
      }
      return
    }
    k = k + 1
  }
  effects.masked.push(v)
  effects.maskTops.push(top)
}

const contains = (list: Local[], v: Local): boolean => {
  for (const x of list) {
    if (x === v) {
      return true
    }
  }
  return false
}

/** What a write to `target` does to paths: a field name it stores, or a whole record. */
const noteStoredField = (ctx: CheckContext, target: Node, effects: Effects): void => {
  const t = unwrapBoundsParens(target)
  if (t.kind === NodeKind.Member && effects.fields.indexOf(t.text) < 0) {
    effects.fields.push(t.text)
  }
  if (t.kind === NodeKind.Index) {
    const stored = recordStoreType(ctx.program, ctx.table, t)
    if (stored !== NO_RECORD && effects.records.indexOf(stored) < 0) {
      effects.records.push(stored)
    }
  }
}

const collectEffects = (walk: BoundsWalk, node: Node, effects: Effects): void => {
  const ctx = walk.ctx
  const stepped = effects.stepped
  const clobbered = effects.clobbered
  if (node.kind === NodeKind.New || (node.kind === NodeKind.Call && !callsNothing(ctx, node))) {
    noteCallEffects(walk, node, effects)
  }
  if (isAwait(node)) {
    effects.calls = true
  }
  if (node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) {
    noteStoredField(ctx, node.children[0], effects)
    const v = localOf(ctx.program, node.children[0])
    if (v !== null) {
      const steps =
        (node.text === "=" && isIncrement(ctx.program, v, node.children[1])) ||
        (node.text === "+=" && literalValue(node.children[1]) >= 0)
      const falls =
        (node.text === "=" && isDecrement(ctx.program, v, node.children[1])) ||
        (node.text === "-=" && literalValue(node.children[1]) >= 0)
      if (steps) {
        stepped.push(v)
      } else if (falls) {
        effects.decremented.push(v)
      } else {
        clobbered.push(v)
        noteMask(node, v, effects)
      }
    }
  }
  if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    noteStoredField(ctx, node.children[0], effects)
    const v = localOf(ctx.program, node.children[0])
    if (v !== null) {
      if (node.text === "++") {
        stepped.push(v)
      } else {
        effects.decremented.push(v)
      }
    }
  }
  for (const child of node.children) {
    // A leaf — a name, a literal, `this` — writes nothing and calls nothing.
    if (child.children.length > 0) {
      collectEffects(walk, child, effects)
    }
  }
}

/**
 * A call's share of `Effects`: what its summary says it stores, or `calls`
 * when nothing does (`callSummary`).
 */
const noteCallEffects = (walk: BoundsWalk, call: Node, effects: Effects): void => {
  const summary = callSummary(walk, call)
  if (summary === null) {
    effects.calls = true
    return
  }
  for (const field of summary.fields) {
    if (effects.fields.indexOf(field) < 0) {
      effects.fields.push(field)
    }
  }
  for (const stored of summary.records) {
    if (effects.records.indexOf(stored) < 0) {
      effects.records.push(stored)
    }
  }
}

// ---- Statements -------------------------------------------------------------------

/**
 * The state a `for` update or a `do/while` condition runs in: what holds at the
 * end of the body and at every `continue` in it. A body that always leaves
 * without a `continue` makes the update unreachable; it is still walked, from
 * the end of the body, so the accesses in it are judged at all.
 */
const continueJoin = (walk: BoundsWalk, end: State, exits: boolean): State => {
  let joined = end
  let k = 0
  if (exits && walk.continues.length > 0) {
    joined = walk.continues[0]
    k = 1
  }
  while (k < walk.continues.length) {
    joined = intersect(joined, walk.continues[k])
    k = k + 1
  }
  return joined
}

/**
 * The state after a `for` or `while`: what holds where the condition fails,
 * joined with every `break` out of the body. Written into `exit`, which is the
 * condition's state and so the one the enclosing block goes on in.
 */
const breakJoin = (walk: BoundsWalk, exit: State): void => {
  if (walk.breaks.length === 0) {
    return
  }
  let joined = exit
  for (const b of walk.breaks) {
    joined = intersect(joined, b)
  }
  copyInto(exit, joined)
}

/**
 * The label `walk` holds for the statement about to be walked, taken so that a
 * statement nested in it does not take it too.
 */
const takeLabel = (walk: BoundsWalk): string => {
  const label = walk.label
  walk.label = ""
  return label
}

/** Name `breaks` and the current `continues` by `label`, when there is one. */
const openLabel = (walk: BoundsWalk, label: string, breaks: State[]): void => {
  if (label !== "") {
    walk.labels.push(label)
    walk.labelBreaks.push(breaks)
    walk.labelContinues.push(walk.continues)
  }
}

const closeLabel = (walk: BoundsWalk, label: string): void => {
  if (label !== "") {
    walk.labels.pop()
    walk.labelBreaks.pop()
    walk.labelContinues.pop()
  }
}

/**
 * Where a `break` or `continue` that names `label` lands among the labelled
 * statements being walked, or -1 for a jump without a label.
 */
const labelTarget = (walk: BoundsWalk, label: string): i32 => {
  if (label === "") {
    return -1
  }
  let i = walk.labels.length - 1
  while (i >= 0 && walk.labels[i] !== label) {
    i = i - 1
  }
  return i
}

/**
 * Walk one statement, returning whether control definitely leaves it. That
 * answer is what makes the early-exit guard work: after
 * `if (i >= s.length) { return 0; }` the negation of the test holds for the
 * rest of the block, which is the shape a scanner is written in.
 */
const walkBoundsStatement = (walk: BoundsWalk, state: State, stmt: Node): boolean => {
  if (walk.done) {
    return false
  }

  if (stmt.kind === NodeKind.Block) {
    for (const inner of stmt.children) {
      if (walkBoundsStatement(walk, state, inner)) {
        return true
      }
    }
    return false
  }

  if (stmt.kind === NodeKind.Var) {
    for (const decl of stmt.children[0].children) {
      walkDeclaration(walk, state, decl)
    }
    return false
  }

  if (stmt.kind === NodeKind.ExprStmt) {
    // `panic(…)` and `process.exit(…)` end the path as a `return` does, so a
    // guard ending in one proves the access after it. The answer is the
    // checker's own `terminatesControlFlow`, the test `checkStatement` uses
    // for unreachable code, so the two passes cannot disagree.
    if (isOptionalChain(stmt.children[0])) {
      // WP28 C1: a statement `?.` chain stops at any link whose receiver is
      // `null`, as one on the left of `??` does, so it is walked the same way.
      walkExpression(walk, cloneState(state), stmt.children[0])
      forgetAcross(walk, state, stmt.children[0])
      return false
    }
    walkExpression(walk, state, stmt.children[0])
    noteGuardedWindow(walk, state, stmt.children[0])
    return terminatesControlFlow(walk.ctx, stmt.children[0])
  }

  if (stmt.kind === NodeKind.If) {
    walkExpression(walk, state, stmt.children[0])
    const facts = conditionFacts(walk, state, stmt.children[0])
    const thenState = cloneState(state)
    addFacts(thenState, facts.whenTrue)
    const thenExits = walkBoundsStatement(walk, thenState, stmt.children[1])
    const elseState = cloneState(state)
    addFacts(elseState, facts.whenFalse)
    const hasElse = stmt.children[2].kind !== NodeKind.Empty
    const elseExits = hasElse ? walkBoundsStatement(walk, elseState, stmt.children[2]) : false
    if (thenExits && elseExits) {
      return true
    }
    if (thenExits) {
      copyInto(state, elseState)
    } else if (elseExits) {
      copyInto(state, thenState)
    } else {
      copyInto(state, intersect(thenState, elseState))
    }
    return false
  }

  if (stmt.kind === NodeKind.Labeled) {
    const target = stmt.children[0]
    if (target.kind !== NodeKind.Block) {
      walk.label = stmt.text
      return walkBoundsStatement(walk, state, target)
    }
    // A labelled block goes on after its closing brace from its end and from
    // every `break` that names it, so the state there is the join of those.
    const breaks: State[] = []
    openLabel(walk, stmt.text, breaks)
    const exits = walkBoundsStatement(walk, state, target)
    closeLabel(walk, stmt.text)
    if (breaks.length === 0) {
      return exits
    }
    let joined = exits ? breaks[0] : state
    for (const b of breaks) {
      joined = intersect(joined, b)
    }
    copyInto(state, joined)
    return false
  }

  if (stmt.kind === NodeKind.While) {
    const label = takeLabel(walk)
    const accumulated = accumulatorFacts(walk, state, stmt)
    forgetAcross(walk, state, stmt)
    addFacts(state, accumulated.top)
    walk.loops = walk.loops + 1
    walkExpression(walk, state, stmt.children[0])
    const body = cloneState(state)
    addFacts(body, conditionFacts(walk, state, stmt.children[0]).whenTrue)
    addFacts(body, accumulated.body)
    // A `continue` here goes back to the condition, which was walked in the
    // state `forgetAcross` left, so its states are collected only to keep them
    // away from an enclosing loop's update.
    const outer = walk.continues
    const outerBreaks = walk.breaks
    walk.continues = []
    walk.breaks = []
    openLabel(walk, label, walk.breaks)
    walkBoundsStatement(walk, body, stmt.children[1])
    closeLabel(walk, label)
    breakJoin(walk, state)
    walk.continues = outer
    walk.breaks = outerBreaks
    walk.loops = walk.loops - 1
    return false
  }

  if (stmt.kind === NodeKind.Do) {
    const label = takeLabel(walk)
    forgetAcross(walk, state, stmt)
    walk.loops = walk.loops + 1
    const body = cloneState(state)
    // The state after a `do/while` is the one `forgetAcross` left, which never
    // saw the condition's facts, so a `break` has nothing to take back; its
    // states are collected only to keep them away from an enclosing loop.
    const outer = walk.continues
    const outerBreaks = walk.breaks
    walk.continues = []
    walk.breaks = []
    openLabel(walk, label, walk.breaks)
    const exits = walkBoundsStatement(walk, body, stmt.children[0])
    closeLabel(walk, label)
    const condition = continueJoin(walk, body, exits)
    walk.continues = outer
    walk.breaks = outerBreaks
    walkExpression(walk, condition, stmt.children[1])
    walk.loops = walk.loops - 1
    return false
  }

  if (stmt.kind === NodeKind.For) {
    const label = takeLabel(walk)
    // The initializer runs once, before the loop, so it is walked in the outer
    // state and its facts are what `forgetAcross` then prunes.
    const init = stmt.children[0]
    if (init.kind === NodeKind.Var) {
      for (const decl of init.children[0].children) {
        walkDeclaration(walk, state, decl)
      }
    } else if (init.kind !== NodeKind.Empty) {
      walkExpression(walk, state, init)
    }
    const accumulated = accumulatorFacts(walk, state, stmt)
    forgetAcross(walk, state, stmt)
    addFacts(state, accumulated.top)
    walk.loops = walk.loops + 1
    const cond = stmt.children[1]
    if (cond.kind !== NodeKind.Empty) {
      walkExpression(walk, state, cond)
    }
    const body = cloneState(state)
    if (cond.kind !== NodeKind.Empty) {
      addFacts(body, conditionFacts(walk, state, cond).whenTrue)
    }
    addFacts(body, accumulated.body)
    const outer = walk.continues
    const outerBreaks = walk.breaks
    walk.continues = []
    walk.breaks = []
    openLabel(walk, label, walk.breaks)
    const exits = walkBoundsStatement(walk, body, stmt.children[3])
    closeLabel(walk, label)
    const update = continueJoin(walk, body, exits)
    breakJoin(walk, state)
    walk.continues = outer
    walk.breaks = outerBreaks
    if (stmt.children[2].kind !== NodeKind.Empty) {
      walkExpression(walk, update, stmt.children[2])
    }
    walk.loops = walk.loops - 1
    return false
  }

  if (stmt.kind === NodeKind.ForOf) {
    const label = takeLabel(walk)
    walkExpression(walk, state, stmt.children[1])
    forgetAcross(walk, state, stmt)
    walk.loops = walk.loops + 1
    const body = cloneState(state)
    // As with `do/while`, the state after the loop never saw a fact the loop
    // re-establishes, so a `break` is only kept away from an enclosing loop.
    const outer = walk.continues
    const outerBreaks = walk.breaks
    walk.continues = []
    walk.breaks = []
    openLabel(walk, label, walk.breaks)
    walkBoundsStatement(walk, body, stmt.children[2])
    closeLabel(walk, label)
    walk.continues = outer
    walk.breaks = outerBreaks
    walk.loops = walk.loops - 1
    return false
  }

  if (stmt.kind === NodeKind.Return) {
    if (stmt.children[0].kind !== NodeKind.Empty) {
      noteReturn(walk, state, stmt.children[0])
      walkExpression(walk, state, stmt.children[0])
    }
    noteExit(walk, state, stmt.children[0])
    return true
  }

  if (stmt.kind === NodeKind.Continue) {
    const at = labelTarget(walk, stmt.text)
    if (at < 0) {
      walk.continues.push(cloneState(state))
    } else {
      walk.labelContinues[at].push(cloneState(state))
    }
    return true
  }

  if (stmt.kind === NodeKind.Break) {
    const at = labelTarget(walk, stmt.text)
    if (at < 0) {
      walk.breaks.push(cloneState(state))
    } else {
      walk.labelBreaks[at].push(cloneState(state))
    }
    return true
  }

  if (stmt.kind === NodeKind.Throw) {
    walkExpression(walk, state, stmt.children[0])
    return true
  }

  if (stmt.kind === NodeKind.Switch) {
    const label = takeLabel(walk)
    walkExpression(walk, state, stmt.children[0])
    // A clause is entered from the discriminant alone, and any of them may be
    // the one that ran before the code after the `switch`, so each is walked
    // from the state the whole `switch` is sound under and nothing it decided
    // survives past the closing brace.
    forgetAcross(walk, state, stmt)
    // A `break` in a clause leaves the `switch`, not a loop around it, and the
    // state after the `switch` is already the pruned one, so its states go no
    // further. A `continue` does reach the loop, and stays in its frame.
    const outerBreaks = walk.breaks
    walk.breaks = []
    openLabel(walk, label, walk.breaks)
    for (const clause of stmt.children[1].children) {
      const clauseState = cloneState(state)
      const body = clause.kind === NodeKind.Case ? clause.children[1] : clause.children[0]
      for (const inner of body.children) {
        if (walkBoundsStatement(walk, clauseState, inner)) {
          break
        }
      }
    }
    closeLabel(walk, label)
    walk.breaks = outerBreaks
    return false
  }

  // Anything else: forget whatever it touches, then prove what it contains.
  forgetAcross(walk, state, stmt)
  for (const child of stmt.children) {
    walkExpression(walk, state, child)
  }
  return false
}

const walkDeclaration = (walk: BoundsWalk, state: State, decl: Node): void => {
  const init = decl.children[2]
  if (init.kind !== NodeKind.Empty) {
    walkExpression(walk, state, init)
  }
  const v = walk.ctx.program.nodeLocals[decl.id]
  if (v === null) {
    return
  }
  let facts: Fact[] = []
  if (init.kind !== NodeKind.Empty) {
    facts = initialiserFacts(walk, state, v, init)
  }
  forgetLocal(walk, state, v)
  addFacts(state, facts)
  noteConstRange(walk, state, v, init)
  const value =
    v.mutable || !isInteger(v.type) || init.kind === NodeKind.Empty ? -1 : constantValue(walk, init)
  if (value >= 0) {
    walk.constLocals.push(v)
    walk.constValues.push(value)
  }
  // `const t = "abcdef"`: what `asciiLiteralLength` reads `t.slice(1, 3)` against.
  if (walk.sliceClamps === null || v.mutable || v.type !== T_STRING) {
    return
  }
  const length = asciiLiteralLength(walk, init)
  if (length >= 0) {
    walk.literalStrings.push(v)
    walk.literalLengths.push(length)
  }
}

/**
 * Record the range of a `const` integer's initialiser (`State.rangeVar`),
 * read in the state the initialiser leaves, when that range says more than
 * the local's own type. An initialiser that writes a local is read before
 * the write it makes, so it records nothing.
 */
const noteConstRange = (walk: BoundsWalk, state: State, v: Local, init: Node): void => {
  const ctx = walk.ctx
  const type = ctx.table.baseOf(v.type)
  if (v.mutable || init.kind === NodeKind.Empty || (type !== T_I32 && type !== T_I64)) {
    return
  }
  if (writesAnyLocal(ctx.program, init)) {
    return
  }
  const r = valueRange(walk, state, init, type)
  const own = localRange(state, v, type)
  if (r.lo <= own.lo && r.hi >= own.hi) {
    return
  }
  state.rangeVar.push(v)
  state.rangeLo.push(r.lo > own.lo ? r.lo : own.lo)
  state.rangeHi.push(r.hi < own.hi ? r.hi : own.hi)
}

/**
 * Prove the indices and the range entries of one checked function body.
 * Returns the walk, whose `unproven` and `unprovenRanges` are the accesses and
 * entries whose check survived inside a loop, so that the WP15 §8 walk reports
 * them from the same source-order traversal every other warning of the class
 * comes out of.
 *
 * The proofs themselves go into `program.nodeProvenIndex` and
 * `program.nodeProvenRange`, which are the only things the emitter ever reads
 * from here.
 */
export const analyzeBounds = (ctx: CheckContext, body: Node): BoundsWalk => {
  const walk = new BoundsWalk(ctx)
  // A body with nothing to judge has nothing to prove and nothing to warn
  // about, and the walk writes nothing else.
  if (!judgesAnything(ctx, body)) {
    return walk
  }
  const state = new State(ctx.table)
  if (body.kind === NodeKind.Block) {
    walkBoundsStatement(walk, state, body)
  } else {
    walkExpression(walk, state, body)
  }
  return walk
}

/**
 * Whether `node` holds anything `judge`, `judgeClampBound`, `judgeRange`,
 * `judgeDivision`, `judgePop`, `judgeRangeCheck`, `judgeArrayLength` or
 * `judgeForeignStrings` is ever
 * called on: an element access, a call spelled `.charCodeAt(...)`,
 * `.substring(...)`, `.pop()`, `.spawn(...)`, `.slice(...)`, `.set(...)` or
 * `.fromBytes(...)` whatever its receiver, an atomic array's element method,
 * a buffer call, a call into a window guard or forward or a caller contract,
 * a foreign call, a `new`, a `readCBytes`, a
 * division, or a value entering a range. Read
 * off the syntax and the entries the checker recorded, so it answers `true`
 * for more than the walk judges, never less.
 */
const judgesAnything = (ctx: CheckContext, node: Node): boolean => {
  if (node.kind === NodeKind.Index || rangeEntryOf(ctx, node) >= 0) {
    return true
  }
  if (checksOverflow(ctx.program, ctx.table, node)) {
    return true
  }
  if (node.kind === NodeKind.Call) {
    const callee = unwrapBoundsParens(node.children[0])
    const name = callee.kind === NodeKind.Member ? callee.text : ""
    if (name === "charCodeAt" || name === "substring" || name === "pop" || name === "spawn") {
      return true
    }
    // The range checks `judgeRangeCheck` reads.
    if (name === "slice" || name === "set" || name === "fromBytes" || windowCallName(ctx, node).length > 0) {
      return true
    }
    if (isParallelMapInto(ctx, node)) {
      return true
    }
    // An array's `slice`, once the checker has rewritten it into a template call.
    // A window or caller contract's call, whose check `judgeRangeCheck` proves (#2296).
    const target = ctx.program.nodeCallees[node.id]
    if (
      target !== null &&
      (isArraySliceInstance(target) ||
        isAtomicArrayMethod(target) ||
        target.window.length === 3 ||
        isCallerContract(target))
    ) {
      return true
    }
    // A foreign call, whose string arguments `judgeForeignStrings` proves NUL-free.
    if (target !== null && target.foreign()) {
      return true
    }
    if (isReadCBytes(ctx.program, node)) {
      return true
    }
  }
  // A `new Array<T>(n)` length (`judgeArrayLength`).
  if (node.kind === NodeKind.New) {
    return true
  }
  // A division is judged for its divisor (`judgeDivision`), whatever its type.
  if (
    node.kind === NodeKind.Binary &&
    (node.text === "/" || node.text === "%" || node.text === "/=" || node.text === "%=")
  ) {
    return true
  }
  for (const child of node.children) {
    // A leaf judges nothing unless a value enters a range there (WP31 §6).
    if (child.children.length > 0 ? judgesAnything(ctx, child) : rangeEntryOf(ctx, child) >= 0) {
      return true
    }
  }
  return false
}

// ---- Signed overflow --------------------------------------------------------------
//
// A signed `+ - *`, a negation, an increment or a decrement either fits its
// type or panics (docs/LANGUAGE.md, "Semantics decisions"). The emitter checks
// every one with `llvm.s*.with.overflow` unless this walk proved the result
// fits, which it records in `program.nodeProvenNoOverflow`; the emitter then
// writes the plain instruction with `nsw`, and that flag is the proof.
//
// The proof is interval arithmetic. Each operand is given the range of values
// it can hold at the point it is read: a literal or a folded constant is one
// value, `w.length` is `[0, MAX]`, a `toI32` of a `u8` or `u16` is its type's
// range, and a local is its type's range — a declared one for `integer<Lo,
// Hi>` — narrowed by what the state knows: its floor (`minValueOf`), its
// `maxIndex`, and `i < w.length`, which leaves it at most `MAX - 1`. A nested
// operation is the operation of its operands' ranges, cut to the type, which
// is sound *because* overflow panics: a value past either end never reaches
// the operator above it. The operation is proven when its range fits.
//
// The ranges are read off the state after both operands ran, so the walk
// proves nothing in an expression that writes a local (`writesAnyLocal`):
// there a variable could hold one value where it was read and another where
// the state describes it. A call writes no local of the caller — a local
// cannot be reached through an alias — so calls do not count.
//
// Every fact it reads is one the bounds walk already keeps sound under checked
// arithmetic, because a step past `MAX` that would have broken a floor
// panics instead.

/** `2^63 - 1`, built from `2^62` because a literal past `2^53` cannot be written exactly. */
const i64Max = (): i64 => {
  const half: i64 = toI64(1) << toI64(62)
  return half - toI64(1) + half
}

/** The closed range of values an operand may hold, `lo <= v <= hi`. */
class Interval {
  lo: i64
  hi: i64

  constructor(lo: i64, hi: i64) {
    this.lo = lo
    this.hi = hi
  }
}

/**
 * The base type a node's signed arithmetic is checked at, or -1 when it is
 * not checked: `+ - *` and `+= -= *=` on a signed integer (a ranged value
 * computes at its base), unary `-` on one — but not on a literal, which the
 * emitter writes as the negated constant — and `++` / `--`. `checksOverflow`
 * is the export, so that `src/analysis/attributes.ts` asks the same question the
 * emitter's path answers, and reads the same verdict.
 */
const checkedArithmeticType = (program: CheckedProgram, table: TypeTable, node: Node): i32 => {
  const op = node.text
  if (node.kind === NodeKind.Binary) {
    if (op !== "+" && op !== "-" && op !== "*" && op !== "+=" && op !== "-=" && op !== "*=") {
      return -1
    }
  } else if (node.kind === NodeKind.Unary) {
    if (op !== "-" && op !== "++" && op !== "--") {
      return -1
    }
    if (op === "-" && unwrapBoundsParens(node.children[0]).kind === NodeKind.Number) {
      return -1
    }
  } else {
    return -1
  }
  const type = program.nodeTypes[node.children[0].id]
  if (type < 0) {
    return -1
  }
  const base = table.baseOf(type)
  return isInteger(base) && !isUnsigned(base) ? base : -1
}

/** Whether `node` is signed arithmetic the emitter checks unless it is proven (`checkedArithmeticType`). */
export const checksOverflow = (program: CheckedProgram, table: TypeTable, node: Node): boolean =>
  checkedArithmeticType(program, table, node) >= 0

const typeMin = (type: i32): i64 => (type === T_I32 ? I32_MIN : -i64Max() - toI64(1))
const typeMax = (type: i32): i64 => (type === T_I32 ? I32_MAX : i64Max())

/** `x + y`, held at `[min, max]` rather than overflowing, for the ends of a range. */
const saturatingAdd = (x: i64, y: i64, min: i64, max: i64): i64 => {
  if (y > toI64(0) && x > max - y) {
    return max
  }
  if (y < toI64(0) && x < min - y) {
    return min
  }
  const sum = x + y
  if (sum > max) {
    return max
  }
  return sum < min ? min : sum
}

/** `x - y`, held at `[min, max]` the same way. */
const saturatingSub = (x: i64, y: i64, min: i64, max: i64): i64 => {
  if (y < toI64(0) && x > max + y) {
    return max
  }
  if (y > toI64(0) && x < min + y) {
    return min
  }
  const difference = x - y
  if (difference > max) {
    return max
  }
  return difference < min ? min : difference
}

/** `2^31`: products of ends inside `[-2^31, 2^31]` cannot overflow the `i64` they are computed in. */
const PRODUCT_LIMIT: i64 = 2147483648

const smallEnds = (a: Interval): boolean =>
  a.lo >= -PRODUCT_LIMIT && a.lo <= PRODUCT_LIMIT && a.hi >= -PRODUCT_LIMIT && a.hi <= PRODUCT_LIMIT

/**
 * The range of `a * b`, or `null` when an end is too large to multiply in an
 * `i64` without overflowing the compiler's own arithmetic. The four products
 * of the ends bound it, because a product is monotone in each factor.
 */
const productRange = (a: Interval, b: Interval): Interval | null => {
  if (!smallEnds(a) || !smallEnds(b)) {
    return null
  }
  const p1 = a.lo * b.lo
  const p2 = a.lo * b.hi
  const p3 = a.hi * b.lo
  const p4 = a.hi * b.hi
  const lo = p1 < p2 ? p1 : p2
  const hi = p1 > p2 ? p1 : p2
  const lo2 = p3 < p4 ? p3 : p4
  const hi2 = p3 > p4 ? p3 : p4
  return new Interval(lo < lo2 ? lo : lo2, hi > hi2 ? hi : hi2)
}

/** The arithmetic operator a node applies: `+`, `-` or `*`, with `++` / `--` as `+` / `-` and unary `-` as `neg`. */
const arithmeticOperator = (node: Node): string => {
  const op = node.text
  if (node.kind === NodeKind.Unary) {
    if (op === "++") {
      return "+"
    }
    return op === "--" ? "-" : "neg"
  }
  return op.endsWith("=") ? op.substring(0, op.length - 1) : op
}

/**
 * The range of `a op b` at `type`, cut to the type's own range: a result past
 * either end panicked rather than reaching whatever reads it.
 */
const combinedRange = (op: string, a: Interval, b: Interval, type: i32): Interval => {
  const min = typeMin(type)
  const max = typeMax(type)
  if (op === "+") {
    return new Interval(saturatingAdd(a.lo, b.lo, min, max), saturatingAdd(a.hi, b.hi, min, max))
  }
  if (op === "-") {
    return new Interval(saturatingSub(a.lo, b.hi, min, max), saturatingSub(a.hi, b.lo, min, max))
  }
  if (op === "neg") {
    const zero = toI64(0)
    return new Interval(saturatingSub(zero, a.hi, min, max), saturatingSub(zero, a.lo, min, max))
  }
  const product = productRange(a, b)
  if (product === null) {
    return new Interval(min, max)
  }
  return new Interval(product.lo < min ? min : product.lo, product.hi > max ? max : product.hi)
}

/**
 * Whether `a op b` lands inside `type` for every pair of values the ranges
 * allow. Each comparison is arranged so that the compiler's own arithmetic
 * cannot overflow while it decides: `hi + b.hi <= max` is asked as
 * `hi <= max - b.hi` with `b.hi > 0`, and so on.
 */
const fitsType = (op: string, a: Interval, b: Interval, type: i32): boolean => {
  const min = typeMin(type)
  const max = typeMax(type)
  const zero = toI64(0)
  if (op === "+") {
    const highFits = b.hi <= zero || a.hi <= max - b.hi
    const lowFits = b.lo >= zero || a.lo >= min - b.lo
    return highFits && lowFits
  }
  if (op === "-") {
    const highFits = b.lo >= zero || a.hi <= max + b.lo
    const lowFits = b.hi <= zero || a.lo >= min + b.hi
    return highFits && lowFits
  }
  if (op === "neg") {
    // `-x` fits for every `x` but the minimum, whose negation is one past the top.
    return a.lo > min
  }
  const product = productRange(a, b)
  return product !== null && product.lo >= min && product.hi <= max
}

/**
 * The longest reach recorded for `i` against any holder, or -1 when `i` is
 * known below no length. `i + c < w.length` puts `i` at least `c + 1` below
 * the top, which is what lets the `i + 4` that steps a four-wide loop stay
 * unchecked.
 */
const longestReach = (state: State, i: Local): i32 => {
  let best = -1
  let k = 0
  while (k < state.belowIndex.length) {
    if (state.belowIndex[k] === i && state.belowOffset[k] > best) {
      best = state.belowOffset[k]
    }
    k = k + 1
  }
  return best
}

/** The range a local holds here: its type's, or its declared one, narrowed by the state. */
const localRange = (state: State, v: Local, type: i32): Interval =>
  new Interval(localLow(state, v, type), localHigh(state, v, type))

/** The low end of `localRange`: the type's, the declared range's, or the recorded floor. */
const localLow = (state: State, v: Local, type: i32): i64 => {
  let lo = typeMin(type)
  const declared = state.table.declaredRange(v.type)
  if (declared !== null && declared.lo > lo) {
    lo = declared.lo
  }
  const floor = minValueOf(state, v)
  if (floor >= 0 && toI64(floor) > lo) {
    lo = toI64(floor)
  }
  const recorded = recordedRange(state, v)
  return recorded !== null && recorded.lo > lo ? recorded.lo : lo
}

/** The high end of `localRange`: the type's, the declared range's, or one below a recorded bound. */
const localHigh = (state: State, v: Local, type: i32): i64 => {
  let hi = typeMax(type)
  const declared = state.table.declaredRange(v.type)
  if (declared !== null && declared.hi < hi) {
    hi = declared.hi
  }
  const bound = maxIndexOf(state, v)
  if (bound >= 0 && toI64(bound) - toI64(1) < hi) {
    hi = toI64(bound) - toI64(1)
  }
  // A length is at most the type's top, so an index below one is below the
  // top, and one whose length reaches `c` further is `c` further below it.
  const reach = longestReach(state, v)
  if (reach >= 0 && hi > typeMax(type) - toI64(1) - toI64(reach)) {
    hi = typeMax(type) - toI64(1) - toI64(reach)
  }
  const recorded = recordedRange(state, v)
  return recorded !== null && recorded.hi < hi ? recorded.hi : hi
}

/**
 * The range `expr` can evaluate to at `type`, in `state`. Anything it does not
 * recognise is the whole type, which proves nothing and costs nothing.
 */
const valueRange = (walk: BoundsWalk, state: State, expr: Node, type: i32): Interval => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(expr)
  const literal = anyLiteral(e)
  if (literal >= toI64(0)) {
    return new Interval(literal, literal)
  }
  if (e.kind === NodeKind.Unary && e.text === "-") {
    const negated = anyLiteral(e.children[0])
    if (negated >= toI64(0)) {
      return new Interval(-negated, -negated)
    }
    // `-9223372036854775808`, whose operand 2^63 `anyLiteral` cannot read.
    if (isI64MinLiteral(e, type)) {
      return new Interval(typeMin(T_I64), typeMin(T_I64))
    }
  }
  const named = constantValue(walk, e)
  if (named >= 0) {
    return new Interval(toI64(named), toI64(named))
  }
  if (e.kind === NodeKind.Ident) {
    const constant = ctx.program.nodeConstants[e.id]
    if (constant !== null) {
      if (constant.folded && ctx.table.baseOf(constant.type) === type && constant.intIsExact()) {
        return new Interval(constant.intValue, constant.intValue)
      }
      return new Interval(typeMin(type), typeMax(type))
    }
  }
  if (lengthOf(walk, e) !== null) {
    return new Interval(toI64(0), typeMax(type))
  }
  const converted = convertedRange(walk, e)
  if (converted !== null) {
    return new Interval(converted.lo, converted.hi)
  }
  const kept = identityConversionOf(ctx.program, ctx.table, e, type)
  if (kept !== null) {
    return valueRange(walk, state, kept, type)
  }
  const widened = widenedRange(walk, state, e, type)
  if (widened !== null) {
    return widened
  }
  const v = localOf(ctx.program, e)
  if (v !== null && ctx.table.baseOf(v.type) === type) {
    return localRange(state, v, type)
  }
  const masked = maskedRange(walk, state, e, type)
  if (masked !== null) {
    return masked
  }
  const divided = dividedRange(walk, state, e, type)
  if (divided !== null) {
    return divided
  }
  // A conditional is one of its two arms.
  if (e.kind === NodeKind.Conditional && ctx.table.baseOf(ctx.program.nodeTypes[e.id]) === type) {
    const yes = valueRange(walk, state, e.children[1], type)
    const no = valueRange(walk, state, e.children[2], type)
    return new Interval(yes.lo < no.lo ? yes.lo : no.lo, yes.hi > no.hi ? yes.hi : no.hi)
  }
  if (
    checkedArithmeticType(ctx.program, ctx.table, e) === type &&
    e.kind === NodeKind.Binary &&
    e.text.length === 1
  ) {
    const a = valueRange(walk, state, e.children[0], type)
    const b = valueRange(walk, state, e.children[1], type)
    return combinedRange(e.text, a, b, type)
  }
  if (
    e.kind === NodeKind.Unary &&
    e.text === "-" &&
    checkedArithmeticType(ctx.program, ctx.table, e) === type
  ) {
    const a = valueRange(walk, state, e.children[0], type)
    return combinedRange("neg", a, a, type)
  }
  // `s.charCodeAt(i)` and `Math.clz32(x)` answer a documented `[0, top]`.
  const top = builtinAnswerTop(ctx.program, ctx.table, e)
  if (top >= 0 && ctx.table.baseOf(ctx.program.nodeTypes[e.id]) === type) {
    return new Interval(toI64(0), toI64(top))
  }
  if (e.kind === NodeKind.Call) {
    const returned = callRange(walk, state, e, type)
    if (returned !== null) {
      return returned
    }
  }
  // A field or an element is its declared range, when its type has one, and an
  // enum's ordinal is below its count.
  const declared = declaredValueRange(ctx, e)
  if (declared !== null && ctx.table.baseOf(ctx.program.nodeTypes[e.id]) === type) {
    return new Interval(declared.lo, declared.hi)
  }
  return new Interval(typeMin(type), typeMax(type))
}

// ---- Return ranges ----------------------------------------------------------------

/**
 * `"Ok"` or `"Err"` for a call to the builtin `Result` constructor of that
 * name, and `""` for anything else, a user function called `Ok` included
 * (`isResultConstructorCall` in src/codegen/result.ts asks the same).
 */
const resultConstructor = (program: CheckedProgram, table: TypeTable, call: Node): string => {
  if (call.kind !== NodeKind.Call || program.nodeCallees[call.id] !== null) {
    return ""
  }
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Ident || (callee.text !== "Ok" && callee.text !== "Err")) {
    return ""
  }
  return table.isResult(program.nodeTypes[call.id]) ? callee.text : ""
}

/**
 * The position of the parameter `e` reads the `Ok` payload of — `r.value`,
 * with `r` a parameter of the body being walked — or -1. The checker allows
 * `r.value` only where `r.isOk()` is proved, and a parameter is never
 * assigned, so the value is the payload the caller passed.
 */
const payloadParameter = (walk: BoundsWalk, e: Node): i32 => {
  if (e.kind !== NodeKind.Member || e.text !== "value") {
    return -1
  }
  const receiver = unwrapBoundsParens(e.children[0])
  const local: Local | null =
    receiver.kind === NodeKind.Ident ? walk.ctx.program.nodeLocals[receiver.id] : null
  if (local === null || local.storage !== Storage.Param || !walk.ctx.table.isResult(local.type)) {
    return -1
  }
  let k = 0
  for (const p of walk.returnParams) {
    if (p !== null && p === local) {
      return k
    }
    k = k + 1
  }
  return -1
}

/**
 * Add what `expr`, returned from the body being walked, can be to its
 * summary (`ReturnSummary`), in the state the return starts in. A return
 * whose expression writes a local is read before it runs, so it says nothing,
 * and neither does any return of a `Result` but `Ok(x)`, `Err(...)` and a call
 * with a summary of its own.
 */
const noteReturn = (walk: BoundsWalk, state: State, expr: Node): void => {
  if (walk.returns === null) {
    return
  }
  walk.callRanges = true
  gatherReturn(walk, state, expr)
  walk.callRanges = false
}

const gatherReturn = (walk: BoundsWalk, state: State, expr: Node): void => {
  const summary = walk.returns
  if (summary === null) {
    return
  }
  const ctx = walk.ctx
  const table = ctx.table
  const e = unwrapBoundsParens(expr)
  if (writesAnyLocal(ctx.program, e)) {
    walk.returns = null
    return
  }
  if (table.isResult(summary.type)) {
    const payload = table.baseOf(table.okOf(summary.type))
    const made = resultConstructor(ctx.program, table, e)
    if (made === "Err") {
      return
    }
    let range: Interval | null = null
    if (made === "Ok" && e.children[1].children.length === 1) {
      range = valueRange(walk, state, e.children[1].children[0], payload)
    } else if (e.kind === NodeKind.Call) {
      range = calledPayload(walk, e, payload)
    }
    keepGathering(walk, summary, range, payload)
    return
  }
  const type = table.baseOf(summary.type)
  const k = payloadParameter(walk, e)
  if (k < 0) {
    keepGathering(walk, summary, valueRange(walk, state, e, type), type)
    return
  }
  const declared = walk.returnParams[k]
  if (declared === null || table.baseOf(table.okOf(declared.type)) !== type) {
    walk.returns = null
  } else if (summary.flows.indexOf(k) < 0) {
    summary.flows.push(k)
  }
}

/**
 * Join `range` into the summary being gathered, or stop gathering: when
 * nothing is known about a return, or when the summary has become the whole
 * of `type`, which proves nothing and is not worth a caller's walk.
 */
const keepGathering = (walk: BoundsWalk, summary: ReturnSummary, range: Interval | null, type: i32): void => {
  if (range === null) {
    walk.returns = null
    return
  }
  joinReturn(summary, range)
  if (summary.lo <= typeMin(type) && summary.hi >= typeMax(type)) {
    walk.returns = null
  }
}

/**
 * The summary of the function `call` calls, when it is one a summary can be
 * trusted for: a plain function — a method may be dispatched to another body —
 * with a body in the tables, called under its own name.
 */
const summaryOfCall = (walk: BoundsWalk, call: Node): ReturnSummary | null => {
  const tables = walk.tables
  const callee = walk.ctx.program.nodeCallees[call.id]
  if (!walk.callRanges || tables === null || callee === null) {
    return null
  }
  if (callee.role !== FunctionRole.Free || callee.instance !== null) {
    return null
  }
  return tables.returnOf(tables.at(walk.callees, call, callee))
}

/**
 * The range a call to a function with a return summary evaluates to at
 * `type`, or `null`: the summary's own range, joined with the payload range
 * of each argument whose payload it hands back (`payloadRange`).
 */
const callRange = (walk: BoundsWalk, state: State, call: Node, type: i32): Interval | null => {
  const ctx = walk.ctx
  const table = ctx.table
  const callee = ctx.program.nodeCallees[call.id]
  if (callee === null || table.isResult(callee.returnType) || table.baseOf(callee.returnType) !== type) {
    return null
  }
  const summary = summaryOfCall(walk, call)
  if (summary === null) {
    return null
  }
  const out = new ReturnSummary(summary.type)
  if (summary.known) {
    joinReturn(out, new Interval(summary.lo, summary.hi))
  }
  const args = call.children[1].children
  for (const k of summary.flows) {
    if (k < 0 || k >= args.length) {
      return null
    }
    joinReturn(out, payloadRange(walk, state, args[k], type))
  }
  return out.known ? new Interval(out.lo, out.hi) : null
}

/**
 * The range of the `Ok` payload a call to a function returning a `Result`
 * hands back, from its summary, or `null`. Its summary says nothing about a
 * payload a parameter passes on, which a `Result` summary never records.
 */
const calledPayload = (walk: BoundsWalk, call: Node, type: i32): Interval | null => {
  const ctx = walk.ctx
  const table = ctx.table
  const callee = ctx.program.nodeCallees[call.id]
  if (callee === null || !table.isResult(callee.returnType)) {
    return null
  }
  if (table.baseOf(table.okOf(callee.returnType)) !== type) {
    return null
  }
  const summary = summaryOfCall(walk, call)
  if (summary === null || !summary.known || summary.flows.length > 0) {
    return null
  }
  return new Interval(summary.lo, summary.hi)
}

/** The range of the `Ok` payload `arg`, a `Result`, can carry: from `Ok(x)` or a summarised call, else the whole type. */
const payloadRange = (walk: BoundsWalk, state: State, arg: Node, type: i32): Interval => {
  const ctx = walk.ctx
  const e = unwrapBoundsParens(arg)
  if (resultConstructor(ctx.program, ctx.table, e) === "Ok" && e.children[1].children.length === 1) {
    return valueRange(walk, state, e.children[1].children[0], type)
  }
  const passed: Interval | null = e.kind === NodeKind.Call ? calledPayload(walk, e, type) : null
  return passed ?? new Interval(typeMin(type), typeMax(type))
}

/**
 * The range of an operator that cannot leave its operands' range by much and
 * cannot overflow at all: `x & c`, `x >> c`, `x >>> c`, `x % c` and `x / c`
 * for a non-negative literal `c`, or `null` for anything else. These are what
 * a hash folded into a table size or a byte pulled out of a word look like,
 * and the sum they feed is then proven. `unsignedRange` reads the same
 * operators by shape alone, for the unsigned operand of `toI32`, where no
 * state is at hand.
 */
const maskedRange = (walk: BoundsWalk, state: State, e: Node, type: i32): Interval | null => {
  const ctx = walk.ctx
  if (e.kind !== NodeKind.Binary || ctx.program.nodeTypes[e.id] < 0) {
    return null
  }
  if (ctx.table.baseOf(ctx.program.nodeTypes[e.id]) !== type) {
    return null
  }
  const op = e.text
  const literal = anyLiteral(e.children[1])
  const c = literal >= toI64(0) && literal < I32_MAX ? toI32(literal) : -1
  if (op === "&") {
    // Either side non-negative bounds the result by that side, whatever the other is.
    const a = valueRange(walk, state, e.children[0], type)
    const b = valueRange(walk, state, e.children[1], type)
    if (b.lo >= toI64(0) && (a.lo < toI64(0) || b.hi <= a.hi)) {
      return new Interval(toI64(0), b.hi)
    }
    if (a.lo >= toI64(0)) {
      return new Interval(toI64(0), a.hi)
    }
    return null
  }
  if (c < 0) {
    return null
  }
  const bits = type === T_I32 ? 32 : 64
  if (op === ">>" || op === ">>>") {
    const count = toI64(c & (bits - 1))
    const a = valueRange(walk, state, e.children[0], type)
    if (op === ">>" || a.lo >= toI64(0)) {
      // An arithmetic shift is monotone, and a logical one is the same shift on a non-negative value.
      return new Interval(a.lo >> count, a.hi >> count)
    }
    // A logical shift of anything by at least one is below `2^(bits - count)`.
    if (count >= toI64(1)) {
      return new Interval(toI64(0), typeMax(type) >> (count - toI64(1)))
    }
    return null
  }
  if ((op === "%" || op === "/") && c > 0) {
    const a = valueRange(walk, state, e.children[0], type)
    const divisor = toI64(c)
    if (op === "/") {
      // Truncation toward zero is monotone in the dividend.
      return new Interval(a.lo / divisor, a.hi / divisor)
    }
    const top = divisor - toI64(1)
    return new Interval(a.lo >= toI64(0) ? toI64(0) : -top, a.hi <= toI64(0) ? toI64(0) : top)
  }
  return null
}

/**
 * The range of `a / b` or `a % b` whose divisor's range is at least one:
 * the quotient is nearest zero at the divisor's top and furthest from it at
 * its floor, and the remainder is below the divisor's top with the dividend's
 * sign. A divisor of at least two is what keeps a floor division's
 * `a / b - 1` step above the least value of its type. `null` for anything
 * else, as for `maskedRange`.
 */
const dividedRange = (walk: BoundsWalk, state: State, e: Node, type: i32): Interval | null => {
  const ctx = walk.ctx
  if (e.kind !== NodeKind.Binary || (e.text !== "/" && e.text !== "%")) {
    return null
  }
  if (ctx.program.nodeTypes[e.id] < 0 || ctx.table.baseOf(ctx.program.nodeTypes[e.id]) !== type) {
    return null
  }
  const b = valueRange(walk, state, e.children[1], type)
  const low = b.lo
  const high = b.hi
  if (low < toI64(1)) {
    return null
  }
  const a = valueRange(walk, state, e.children[0], type)
  const zero = toI64(0)
  if (e.text === "%") {
    const top = high - toI64(1)
    return new Interval(a.lo >= zero ? zero : -top, a.hi <= zero ? zero : top)
  }
  return new Interval(a.lo >= zero ? a.lo / high : a.lo / low, a.hi >= zero ? a.hi / low : a.hi / high)
}

// ---- Bounded accumulation -----------------------------------------------------------

/** A `for` or `while` loop's condition. */
const loopCondition = (loop: Node): Node => (loop.kind === NodeKind.For ? loop.children[1] : loop.children[0])

/** A `for` or `while` loop's body. */
const loopBody = (loop: Node): Node => (loop.kind === NodeKind.For ? loop.children[3] : loop.children[1])

/** The conjuncts of `expr`'s `&&` chain, each one true whenever `expr` is. */
const conjunctsOf = (expr: Node, out: Node[]): void => {
  const e = unwrapBoundsParens(expr)
  if (e.kind === NodeKind.Binary && e.text === "&&") {
    conjunctsOf(e.children[0], out)
    conjunctsOf(e.children[1], out)
    return
  }
  out.push(e)
}

/**
 * The bound a loop's counter gives the number of passes, or -1 when it gives
 * none. The shape is a condition with a conjunct `i < X` (or `<=`) and a step
 * `i++` (or `i += c` with `c >= 1`) every pass makes: a `for` loop's update,
 * or in a `while` loop a statement of the body that no `continue` can skip.
 * The loop writes `i` nowhere else but upward, `X` is a literal, a local the
 * loop does not write that the state bounds, or else an `i32` at most its
 * type's maximum, and `i` has a floor on the way in: each pass moves `i` up by
 * at least one, and the pass that would reach the bound is the condition's
 * `false`. Of several such conjuncts the tightest bounds the loop.
 */
const passBound = (walk: BoundsWalk, state: State, loop: Node, effects: Effects): i64 => {
  const ctx = walk.ctx
  const conjuncts: Node[] = []
  conjunctsOf(loopCondition(loop), conjuncts)
  let best = toI64(-1)
  for (const cond of conjuncts) {
    if (cond.kind !== NodeKind.Binary || (cond.text !== "<" && cond.text !== "<=")) {
      continue
    }
    const i = indexLocal(ctx, cond.children[0])
    if (i === null || ctx.table.baseOf(i.type) !== T_I32) {
      continue
    }
    const steps =
      loop.kind === NodeKind.For
        ? stepsByOne(ctx, loop.children[2], i)
        : stepsEveryPass(ctx, loopBody(loop), i) && !containsKind(loopBody(loop), NodeKind.Continue)
    if (!steps || contains(effects.clobbered, i) || contains(effects.decremented, i)) {
      continue
    }
    const strict = cond.text === "<"
    // The largest value `X` can hold on any pass, which `i` stays below (or at).
    let top = toI64(-1)
    const literal = literalValue(cond.children[1])
    const bound = indexLocal(ctx, cond.children[1])
    if (literal >= 0) {
      top = toI64(literal)
    } else if (bound !== null && !writesVariable(effects, bound) && maxIndexOf(state, bound) >= 0) {
      top = toI64(maxIndexOf(state, bound)) - toI64(1)
    } else if (ctx.table.baseOf(ctx.program.nodeTypes[cond.children[1].id]) === T_I32) {
      top = I32_MAX
    }
    const ceiling = strict ? top : top + toI64(1)
    const floor = minValueOf(state, i)
    if (top < toI64(0) || floor < 0) {
      continue
    }
    const passes = ceiling > toI64(floor) ? ceiling - toI64(floor) : toI64(0)
    if (best < toI64(0) || passes < best) {
      best = passes
    }
  }
  return best
}

/**
 * Whether `stmt` steps `i` by one or more each time it runs to its end: a step
 * itself, a block with one among its statements, or an `if` whose arms both
 * do. A path that leaves early — a `break` or a `return` — ends the loop, so
 * only falling off the end, or a `continue`, could skip the step.
 */
const stepsEveryPass = (ctx: CheckContext, stmt: Node, i: Local): boolean => {
  if (stmt.kind === NodeKind.ExprStmt) {
    return stepsByOne(ctx, stmt.children[0], i)
  }
  if (stmt.kind === NodeKind.Block) {
    for (const child of stmt.children) {
      if (stepsEveryPass(ctx, child, i)) {
        return true
      }
    }
    return false
  }
  return (
    stmt.kind === NodeKind.If &&
    stepsEveryPass(ctx, stmt.children[1], i) &&
    stepsEveryPass(ctx, stmt.children[2], i)
  )
}

/** Whether `node` holds a node of `kind`, outside any function inside it. */
const containsKind = (node: Node, kind: NodeKind): boolean => {
  if (node.kind === kind) {
    return true
  }
  if (node.kind === NodeKind.Arrow) {
    return false
  }
  for (const child of node.children) {
    if (containsKind(child, kind)) {
      return true
    }
  }
  return false
}

/** Whether `expr` names the local `v`. */
const isLocalNamed = (program: CheckedProgram, expr: Node, v: Local): boolean => {
  const named = localOf(program, expr)
  return named !== null && named === v
}

/** Whether `update` is `i++`, `++i`, `i += c` or `i = i + c` with `c >= 1`. */
const stepsByOne = (ctx: CheckContext, update: Node, i: Local): boolean => {
  const e = unwrapBoundsParens(update)
  if (e.kind === NodeKind.Unary && e.text === "++") {
    return isLocalNamed(ctx.program, e.children[0], i)
  }
  if (e.kind !== NodeKind.Binary || !isLocalNamed(ctx.program, e.children[0], i)) {
    return false
  }
  if (e.text === "+=") {
    return literalValue(e.children[1]) >= 1
  }
  return (
    e.text === "=" &&
    isIncrement(ctx.program, i, e.children[1]) &&
    literalValue(unwrapBoundsParens(e.children[1]).children[1]) >= 1
  )
}

/** One local's writes in a loop body, while they are all steps of a bounded size. */
class Accumulator {
  v: Local
  /** The sum of each site's largest step up, and of each site's largest step down (as a negative). */
  up: i64
  down: i64
  /** False once any write to `v` is not a bounded step, or sits in a nested loop. */
  bounded: boolean

  constructor(v: Local) {
    this.v = v
    this.up = toI64(0)
    this.down = toI64(0)
    this.bounded = true
  }
}

/** The accumulator for `v` in `list`, added when it is not there yet. */
const accumulatorOf = (list: Accumulator[], v: Local): Accumulator => {
  for (const a of list) {
    if (a.v === v) {
      return a
    }
  }
  const fresh = new Accumulator(v)
  list.push(fresh)
  return fresh
}

/** `2^31`: a step or a pass count past it is not one this proof multiplies. */
const STEP_LIMIT: i64 = 2147483648

/**
 * Note every write in `node` to a local: a step of a range no state can move —
 * a literal, `toI32` of a `u8`, a mask — counts once per pass when it is not
 * inside a nested loop, and anything else, or anything in a nested loop,
 * leaves the local unbounded.
 */
const collectSteps = (walk: BoundsWalk, node: Node, list: Accumulator[], nested: boolean): void => {
  const ctx = walk.ctx
  const steps = node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")
  if ((node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) || steps) {
    const v = localOf(ctx.program, node.children[0])
    if (v !== null) {
      const a = accumulatorOf(list, v)
      const delta = stepRange(walk, node, v)
      if (nested || delta === null || ctx.table.baseOf(v.type) !== T_I32) {
        a.bounded = false
      } else {
        a.up = a.up + (delta.hi > toI64(0) ? delta.hi : toI64(0))
        a.down = a.down + (delta.lo < toI64(0) ? delta.lo : toI64(0))
      }
    }
  }
  const inner =
    nested ||
    node.kind === NodeKind.For ||
    node.kind === NodeKind.While ||
    node.kind === NodeKind.Do ||
    node.kind === NodeKind.ForOf
  if (node.kind === NodeKind.Arrow) {
    return
  }
  for (const child of node.children) {
    if (child.children.length > 0) {
      collectSteps(walk, child, list, inner)
    }
  }
}

/** The range one write adds to `v`, or `null` when it is not a step of a state-free size. */
const stepRange = (walk: BoundsWalk, node: Node, v: Local): Interval | null => {
  const one = toI64(1)
  if (node.kind === NodeKind.Unary) {
    return node.text === "++" ? new Interval(one, one) : new Interval(-one, -one)
  }
  let delta: Node | null = null
  let negate = false
  const rhs = unwrapBoundsParens(node.children[1])
  if (node.text === "+=" || node.text === "-=") {
    delta = node.children[1]
    negate = node.text === "-="
  } else if (node.text === "=" && rhs.kind === NodeKind.Binary && (rhs.text === "+" || rhs.text === "-")) {
    if (isLocalNamed(walk.ctx.program, rhs.children[0], v)) {
      delta = rhs.children[1]
      negate = rhs.text === "-"
    } else if (rhs.text === "+" && isLocalNamed(walk.ctx.program, rhs.children[1], v)) {
      delta = rhs.children[0]
    }
  }
  if (delta === null || writesAnyLocal(walk.ctx.program, delta)) {
    return null
  }
  // An empty state: the range holds whatever the facts at the write are.
  const range = valueRange(walk, new State(walk.ctx.table), delta, T_I32)
  if (range.lo <= -STEP_LIMIT || range.hi >= STEP_LIMIT) {
    return null
  }
  return negate ? new Interval(-range.hi, -range.lo) : range
}

/** What a bounded accumulation proves of a loop: at its top and after it, and on entry to its body. */
class LoopFacts {
  top: Fact[]
  body: Fact[]

  constructor() {
    this.top = []
    this.body = []
  }
}

/**
 * The facts a bounded accumulation keeps at the top of a `for` or `while`
 * loop, which `forgetAcross` would otherwise drop: a local that every pass
 * moves by at most a bounded step, in a loop that makes at most `passBound`
 * passes, stays within its entry range widened by that many steps — on every
 * pass, part way through one, and after the loop. `sum = sum + toI32(buf[i])`
 * over 256 bytes is at most 65280, and `count++` once a pass under `i <= n` is
 * at most `n`. A pass the body runs has at least one more pass after it, so
 * the body starts from the range widened by one step fewer: `count + 1` there
 * cannot pass the bound the loop's end holds. Checked arithmetic is what makes
 * the steps steps: a step past the range panics rather than landing anywhere.
 */
const accumulatorFacts = (walk: BoundsWalk, state: State, loop: Node): LoopFacts => {
  const out = new LoopFacts()
  const cond = loopCondition(loop)
  if (cond.kind === NodeKind.Empty) {
    return out
  }
  const effects = new Effects()
  collectEffects(walk, loop, effects)
  const passes = passBound(walk, state, loop, effects)
  if (passes < toI64(0) || passes >= STEP_LIMIT) {
    return out
  }
  const list: Accumulator[] = []
  collectSteps(walk, loopBody(loop), list, false)
  // A write in the condition or the update runs on a schedule of its own,
  // which the per-pass count does not cover.
  const head = new Effects()
  collectEffects(walk, cond, head)
  if (loop.kind === NodeKind.For) {
    collectEffects(walk, loop.children[2], head)
  }
  for (const a of list) {
    if (!a.bounded || a.up >= STEP_LIMIT || a.down <= -STEP_LIMIT || writesVariable(head, a.v)) {
      continue
    }
    accumulatedRange(state, a, passes, out.top)
    if (passes >= toI64(1)) {
      accumulatedRange(state, a, passes - toI64(1), out.body)
    }
  }
  return out
}

/** Push to `out` the range `a`'s local keeps over `passes` steps from its entry range. */
const accumulatedRange = (state: State, a: Accumulator, passes: i64, out: Fact[]): void => {
  const lo = localLow(state, a.v, T_I32) + a.down * passes
  const hi = localHigh(state, a.v, T_I32) + a.up * passes
  if (lo >= toI64(0) && lo < I32_MAX) {
    out.push(new Fact(FactKind.MinValue, a.v, null, toI32(lo)))
  }
  // `hi + 1` must fit an `i32`: a local at most `I32_MAX - 1` is below `I32_MAX`.
  if (hi >= toI64(0) && hi < I32_MAX) {
    out.push(new Fact(FactKind.MaxIndex, a.v, null, toI32(hi) + 1))
  }
}

/**
 * The range of the builtin `toI64(x)` for an `x` that is an `i32`, a `u8`, a
 * `u16` or a `u32`: `x`'s own, since the conversion widens without changing
 * the value. It is what proves `toI64(a) * toI64(b)` cannot overflow, and the
 * `i64` arithmetic on a value that is really a bit or a byte.
 */
const widenedRange = (walk: BoundsWalk, state: State, e: Node, type: i32): Interval | null => {
  const program = walk.ctx.program
  if (type !== T_I64 || e.kind !== NodeKind.Call || !isBuiltinConversion(program, e, "toI64")) {
    return null
  }
  const x = e.children[1].children[0]
  const from = walk.ctx.table.baseOf(program.nodeTypes[x.id])
  if (from === T_I32) {
    return valueRange(walk, state, x, T_I32)
  }
  if (from === T_U8 || from === T_U16 || from === T_U32) {
    const declared = walk.ctx.table.declaredRange(from)
    return declared !== null ? new Interval(declared.lo, declared.hi) : null
  }
  return null
}

/** Whether evaluating `node` assigns, increments or decrements any local. */
const writesAnyLocal = (program: CheckedProgram, node: Node): boolean => {
  const steps = node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")
  if ((node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) || steps) {
    if (localOf(program, node.children[0]) !== null) {
      return true
    }
  }
  for (const child of node.children) {
    if (writesAnyLocal(program, child)) {
      return true
    }
  }
  return false
}

/**
 * `a - b` between two index locals of one base with `0 <= b <= a`, the
 * length of a window `[b, a)`: the difference lies in `[0, a]`, so it fits
 * whatever the two ends are, which no interval of each alone can say.
 */
const orderedDifference = (walk: BoundsWalk, state: State, node: Node): boolean => {
  const ctx = walk.ctx
  if (node.kind !== NodeKind.Binary || node.text !== "-") {
    return false
  }
  const a = indexLocal(ctx, node.children[0])
  const b = indexLocal(ctx, node.children[1])
  return (
    a !== null &&
    b !== null &&
    sameBase(ctx, a, b) &&
    knownOrdered(state, b, a) &&
    impliesNonNegative(walk, state, node.children[1])
  )
}

/**
 * Record the verdict for one checked operation, in the state its operands
 * left. `left` is what the operator reads first — the target of a compound
 * assignment or a step — and `right` the other operand, or `null` for a
 * unary one. An increment or a decrement adds one. Pass 2 judges every
 * body, and `src/analysis/ranges.ts` judges again what is left with what the callers
 * prove about the parameters, as it does an access: a loop bounded by a
 * parameter every caller passes a literal for is where that pays.
 */
const judgeOverflow = (walk: BoundsWalk, state: State, node: Node, left: Node, right: Node | null): void => {
  const ctx = walk.ctx
  const type = checkedArithmeticType(ctx.program, ctx.table, node)
  // The intervals below are at an `i32`'s or an `i64`'s ends, so an `i8` or
  // `i16` operation keeps its check.
  if (type < 0 || isNarrowSigned(type) || ctx.program.nodeProvenNoOverflow[node.id]) {
    return
  }
  // The target of `x op= e` and of `x++` is written by the node itself, after
  // the operator; only what runs before it may not write.
  if (writesAnyLocal(ctx.program, left) || (right !== null && writesAnyLocal(ctx.program, right))) {
    return
  }
  if (orderedDifference(walk, state, node)) {
    walk.noOverflow.push(node)
    if (walk.record) {
      ctx.program.nodeProvenNoOverflow[node.id] = true
    }
    return
  }
  walk.callRanges = true
  const a = valueRange(walk, state, left, type)
  const one = toI64(1)
  const b = right === null ? new Interval(one, one) : valueRange(walk, state, right, type)
  walk.callRanges = false
  if (!fitsType(arithmeticOperator(node), a, b, type)) {
    return
  }
  walk.noOverflow.push(node)
  if (walk.record) {
    ctx.program.nodeProvenNoOverflow[node.id] = true
  }
}

// ---- What crosses a call (src/analysis/ranges.ts) -----------------------------------------

/**
 * What a call can do to the facts, as far as the whole program can tell: the
 * field names the callee, or anything it calls, may store to, and the record
 * types it may store whole. A summary exists only for a callee that resizes no
 * array — it calls nothing that could (`src/analysis/ranges.ts` builds them) — so a
 * call with one keeps every array length the caller knows, and every path
 * whose fields and links it leaves alone. Everything else is `null` and drops
 * them all, which is what every call does in pass 2.
 */
export class CallSummary {
  fields: string[]
  records: i32[]

  constructor() {
    this.fields = []
    this.records = []
  }
}

/**
 * The whole-program facts a walk may read, keyed by `FunctionSig.name`:
 * each function's `CallSummary` (`null` for one that may do anything), and
 * whether it takes entry facts from its call sites. `none` is the summary of a
 * call that stores nothing at all.
 */
/** What `RangeTables.callees` records for a call whose callee has no body in the tables. */
export const NOT_HERE: i32 = 1073741824

export class RangeTables {
  index: StringMap
  summaries: (CallSummary | null)[]
  candidates: boolean[]
  none: CallSummary
  /**
   * Per program, and in step with `programs`, what `index` answers for the
   * callee of each call and `new` node, plus one: `NOT_HERE` for a callee with
   * no body in the tables, and `0` for a node nobody recorded. A walk meets a
   * call once per round and again inside a loop, and a name lookup there cost
   * more than the rest of the call's handling.
   */
  programs: CheckedProgram[]
  callees: i32[][]
  /**
   * Per candidate, an empty `EntryFacts` once the fixpoint has entered it with
   * nothing (`settleEmpty`), and `null` until then. An empty entry stays empty,
   * so what a site proves for such a callee cannot change its join, and
   * `noteCallSite` hands it this rather than working it out.
   */
  settledEmpty: (EntryFacts | null)[]
  /**
   * Per body, what its returns are known to be (`ReturnSummary`), or `null`
   * for nothing known. `src/analysis/ranges.ts` sets one only from a walk of the body
   * under the entry it settles on, and clears them all if the fixpoint does
   * not settle, so a summary a walk reads is one every call of the body keeps.
   */
  returns: (ReturnSummary | null)[]
  /**
   * Per body, the facts its normal returns leave (`ExitFacts`), or `null` for
   * none known. Set only for a body `src/analysis/ranges.ts` lets hand its exit facts
   * on, from a walk under the entry it settles on, and cleared with the
   * returns when the fixpoint does not settle.
   */
  exits: (ExitFacts | null)[]

  constructor() {
    this.index = new StringMap()
    this.summaries = []
    this.candidates = []
    this.none = new CallSummary()
    this.programs = []
    this.callees = []
    this.settledEmpty = []
    this.returns = []
    this.exits = []
  }

  /** Record that the candidate at `at` is entered with nothing, which is for good. */
  settleEmpty(at: i32, empty: EntryFacts): void {
    while (this.settledEmpty.length <= at) {
      const none: EntryFacts | null = null
      this.settledEmpty.push(none)
    }
    if (at >= 0 && at < this.settledEmpty.length) {
      this.settledEmpty[at] = empty
    }
  }

  /** The callee table of `program`, made the first time it is asked for. */
  calleesOf(program: CheckedProgram): i32[] {
    let k = 0
    while (k < this.programs.length) {
      if (this.programs[k] === program) {
        return this.callees[k]
      }
      k = k + 1
    }
    const made = new Array<i32>(program.nodeCallees.length)
    this.programs.push(program)
    this.callees.push(made)
    return made
  }

  /**
   * The index of `sig`, the callee of `call`, read from `known` when it was
   * recorded there. A callee with no body here is recorded as `NOT_HERE`,
   * whose index is past every table, so it answers what `-1` does.
   */
  at(known: i32[], call: Node, sig: FunctionSig): i32 {
    const cached = call.id < known.length ? known[call.id] : 0
    return cached > 0 ? cached - 1 : this.index.get(sig.name, -1)
  }

  add(sig: FunctionSig, candidate: boolean): void {
    this.index.set(sig.name, this.summaries.length)
    const unknown: CallSummary | null = null
    this.summaries.push(unknown)
    this.candidates.push(candidate)
    const nothing: ReturnSummary | null = null
    this.returns.push(nothing)
    const noExit: ExitFacts | null = null
    this.exits.push(noExit)
  }

  exitOf(at: i32): ExitFacts | null {
    return at < 0 || at >= this.exits.length ? null : this.exits[at]
  }

  setExit(at: i32, exit: ExitFacts | null): void {
    if (at >= 0 && at < this.exits.length) {
      this.exits[at] = exit
    }
  }

  /** Forget every exit: what an unsettled fixpoint leaves is not known to hold. */
  clearExits(): void {
    let k = 0
    while (k < this.exits.length) {
      this.exits[k] = null
      k = k + 1
    }
  }

  returnOf(at: i32): ReturnSummary | null {
    return at < 0 || at >= this.returns.length ? null : this.returns[at]
  }

  setReturn(at: i32, summary: ReturnSummary | null): void {
    if (at >= 0 && at < this.returns.length) {
      this.returns[at] = summary
    }
  }

  /** Forget every return summary: what an unsettled fixpoint leaves is not known to hold. */
  clearReturns(): void {
    let k = 0
    while (k < this.returns.length) {
      this.returns[k] = null
      k = k + 1
    }
  }

  dropCandidate(at: i32): void {
    if (at >= 0 && at < this.candidates.length) {
      this.candidates[at] = false
    }
  }

  setSummary(at: i32, summary: CallSummary): void {
    if (at >= 0 && at < this.summaries.length) {
      this.summaries[at] = summary
    }
  }

  summaryOf(at: i32): CallSummary | null {
    return at < 0 || at >= this.summaries.length ? null : this.summaries[at]
  }

  isCandidate(at: i32): boolean {
    return at >= 0 && at < this.candidates.length && this.candidates[at]
  }
}

/**
 * Whether `node`, an access pass 2 left checked or a `substring` call, is one
 * some walk could still prove, whatever the state it is judged in. `judge`
 * proves nothing without a holder, and `proves` nothing unless the index is a
 * literal or a bare local of an integer type; `provesClamp` needs a local
 * receiver for anything but a literal `0`, which pass 2 has already folded.
 * All of that is read off the syntax and the declared types, so an access
 * this answers `false` for keeps its check under every entry fact and every
 * summary there could be.
 */
export const isOpenAccess = (ctx: CheckContext, node: Node): boolean => {
  const program = ctx.program
  if (node.kind === NodeKind.Index) {
    return !program.nodeProvenIndex[node.id] && couldProve(ctx, node.children[0], node.children[1])
  }
  if (node.kind !== NodeKind.Call) {
    return false
  }
  const callee = unwrapBoundsParens(node.children[0])
  if (isCharCodeAt(ctx, node)) {
    return (
      !program.nodeProvenIndex[node.id] && couldProve(ctx, callee.children[0], node.children[1].children[0])
    )
  }
  if (!isSubstringCall(ctx, node) || lengthHolder(ctx, callee.children[0]) === null) {
    return false
  }
  for (const bound of node.children[1].children) {
    if (!program.nodeProvenClamp[bound.id] && (literalValue(bound) >= 0 || indexLocal(ctx, bound) !== null)) {
      return true
    }
  }
  return false
}

/** Whether `holderOf` answers for `receiver` at all, and `proves` reads `index`. */
const couldProve = (ctx: CheckContext, receiver: Node, index: Node): boolean => {
  if (literalValue(index) < 0 && indexLocal(ctx, index) === null) {
    return false
  }
  if (lengthHolder(ctx, receiver) !== null) {
    return true
  }
  const fields: string[] = []
  const links: i32[] = []
  const type = declaredPathType(ctx, receiver, fields, links)
  return fields.length > 0 && type >= 0 && hasIndexLength(ctx, type)
}

/** A value no call can reach memory through: a number, a boolean or a string, which is immutable. */
const inertType = (type: i32): boolean =>
  type >= 0 && (isNumeric(type) || type === T_BOOL || type === T_STRING)

const inertOperands = (program: CheckedProgram, args: Node[]): boolean => {
  for (const arg of args) {
    if (!inertType(program.nodeTypes[arg.id])) {
      return false
    }
  }
  return true
}

/**
 * What `call` (a `NodeKind.Call` or a `NodeKind.New`) may do, or `null` for "anything a
 * call can". A user function answers with its summary. A builtin, or a `new`
 * with no constructor, can reach memory only through what it is handed —
 * there is no function value to call back through, and the one mutable
 * module state, module storage, is named only by the program's code (its
 * module's, or an importer's when it is exported), never by a builtin, and
 * never changes length — so one handed nothing but numbers, booleans and
 * strings stores nothing and resizes nothing. `Arena` is the exception, and it is named: a
 * release takes no reference and still hands the memory behind every array
 * built since the mark to whatever allocates next.
 */
const callSummary = (walk: BoundsWalk, call: Node): CallSummary | null => {
  const tables = walk.tables
  if (tables === null) {
    return null
  }
  const callee = walk.ctx.program.nodeCallees[call.id]
  if (callee !== null) {
    return tables.summaryOf(tables.at(walk.callees, call, callee))
  }
  return isInertBuiltin(walk.ctx.program, call) ? tables.none : null
}

/** A call with no user function behind it, handed nothing a store could reach (`callSummary`). */
export const isInertBuiltin = (program: CheckedProgram, call: Node): boolean => {
  if (program.nodeCallees[call.id] !== null) {
    return false
  }
  if (call.kind === NodeKind.New) {
    return inertOperands(program, call.children[2].children)
  }
  const target = unwrapBoundsParens(call.children[0])
  if (target.kind === NodeKind.Member) {
    const receiver = unwrapBoundsParens(target.children[0])
    const type = program.nodeTypes[receiver.id]
    const namespace =
      receiver.kind === NodeKind.Ident &&
      program.nodeLocals[receiver.id] === null &&
      receiver.text !== "Arena"
    if (!inertType(type) && !(type < 0 && namespace)) {
      return false
    }
  } else if (target.kind !== NodeKind.Ident) {
    return false
  }
  return inertOperands(program, call.children[1].children)
}

/** What a call leaves: its summary's stores, or every array length and every path. */
const applyCallEffects = (walk: BoundsWalk, state: State, call: Node): void => {
  const summary = callSummary(walk, call)
  if (summary === null) {
    forgetCallEffects(walk, state)
    return
  }
  for (const field of summary.fields) {
    forgetPathsThrough(walk, state, field)
  }
  for (const stored of summary.records) {
    forgetPathsRecord(walk, state, stored)
  }
}

/**
 * The facts that hold where a function is entered, stated against its
 * parameters by position — `params[0]` is `this` for a method — so that one
 * call site's facts and another's can be compared. Per parameter, a floor
 * (`p >= floor`, -1 for none) and a `maxIndex` (`p < n`, -1 for none); then
 * a list of length facts, each about a holder named by a parameter and the
 * fields read off it (`fields`, empty for the parameter itself):
 * `FactKind.MinLength` with its `values`, or
 * `FactKind.Below` / `FactKind.AtMost` with the parameter that is the index.
 */
/**
 * What a function's returns are known to be, for a call site to read
 * (`callRange`). For a function returning `i32` or `i64` it is the value's
 * range; for one returning a `Result` whose `Ok` arm is one of those it is the
 * `Ok` payload's, its `Err` returns adding nothing. `lo`/`hi` is the join of
 * every return the walk put a range on, once `known`, and `flows` the
 * parameters whose own `Ok` payload a `return r.value` hands back unchanged:
 * only a call site knows a range for that, from its argument
 * (`payloadRange`). A summary with neither says nothing.
 */
export class ReturnSummary {
  lo: i64
  hi: i64
  flows: i32[]
  /** The declared return type it describes. */
  type: i32
  known: boolean

  constructor(type: i32) {
    this.lo = toI64(0)
    this.hi = toI64(0)
    this.flows = []
    this.type = type
    this.known = false
  }
}

/** Whether two summaries say the same thing; `null` is nothing known. */
export const sameReturn = (a: ReturnSummary | null, b: ReturnSummary | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  if (a.known !== b.known || a.flows.length !== b.flows.length) {
    return false
  }
  if (a.known && (a.lo !== b.lo || a.hi !== b.hi)) {
    return false
  }
  for (const k of a.flows) {
    if (b.flows.indexOf(k) < 0) {
      return false
    }
  }
  return true
}

/** The summary a finished walk gathered, or `null` when it cannot be used. */
export const gatheredReturn = (walk: BoundsWalk): ReturnSummary | null => {
  const gathered = walk.returns
  if (gathered === null || walk.done) {
    return null
  }
  if (!gathered.known && gathered.flows.length === 0) {
    return null
  }
  return gathered
}

/**
 * What a body's normal returns leave (#2223, `docs/wp15-performance.md` §2.4),
 * stated against its parameters by position as `EntryFacts` are: `always` the
 * meet over every return and the reachable end of the body, `whenTrue` over
 * those that do not return the literal `false`, and `whenFalse` over those
 * that do not return the literal `true`. `null` is no return seen, which a
 * caller reads as nothing known.
 */
export class ExitFacts {
  always: EntryFacts | null
  whenTrue: EntryFacts | null
  whenFalse: EntryFacts | null

  constructor() {
    this.always = null
    this.whenTrue = null
    this.whenFalse = null
  }
}

const sameExitHalf = (a: EntryFacts | null, b: EntryFacts | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return sameEntryFacts(a, b)
}

/** Whether two sets of exit facts say the same thing; `null` is nothing known. */
export const sameExit = (a: ExitFacts | null, b: ExitFacts | null): boolean => {
  if (a === null || b === null) {
    return a === null && b === null
  }
  return (
    sameExitHalf(a.always, b.always) &&
    sameExitHalf(a.whenTrue, b.whenTrue) &&
    sameExitHalf(a.whenFalse, b.whenFalse)
  )
}

/** The exit facts a finished walk gathered, or `null` when it cannot be used. */
export const gatheredExit = (walk: BoundsWalk): ExitFacts | null => {
  const gathered = walk.exits
  if (gathered === null || walk.done) {
    return null
  }
  if (saysNothing(gathered.always) && saysNothing(gathered.whenTrue) && saysNothing(gathered.whenFalse)) {
    return null
  }
  return gathered
}

const saysNothing = (facts: EntryFacts | null): boolean => facts === null || facts.isEmpty()

const meetExit = (now: EntryFacts | null, next: EntryFacts): EntryFacts =>
  now === null ? next : joinEntryFacts(now, next)

/**
 * Add the state a normal return leaves to the exit facts being gathered:
 * each index parameter's floor and bound, and the length facts of every
 * holder a parameter reaches. A parameter is never written, so a fact about
 * it at the return is one about the value its caller passed. `value` is what
 * is returned: the literal `false` adds nothing to `whenTrue`, and `true`
 * nothing to `whenFalse`.
 */
const noteExit = (walk: BoundsWalk, state: State, value: Node): void => {
  const exits = walk.exits
  if (exits === null) {
    return
  }
  const out = exitFactsOf(walk, state)
  exits.always = meetExit(exits.always, out)
  const returned = unwrapBoundsParens(value)
  if (returned.kind === NodeKind.True || returned.kind === NodeKind.False) {
    if (returned.kind === NodeKind.True) {
      exits.whenTrue = meetExit(exits.whenTrue, out)
    } else {
      exits.whenFalse = meetExit(exits.whenFalse, out)
    }
    return
  }
  if (returned.kind === NodeKind.Block || walk.ctx.program.nodeTypes[returned.id] !== T_BOOL) {
    exits.whenTrue = meetExit(exits.whenTrue, out)
    exits.whenFalse = meetExit(exits.whenFalse, out)
    return
  }
  // A returned test leaves what it tests on the side it answers.
  const facts = conditionFacts(walk, state, returned)
  const yes = cloneState(state)
  addFacts(yes, facts.whenTrue)
  exits.whenTrue = meetExit(exits.whenTrue, exitFactsOf(walk, yes))
  const no = cloneState(state)
  addFacts(no, facts.whenFalse)
  exits.whenFalse = meetExit(exits.whenFalse, exitFactsOf(walk, no))
}

/** What `state` knows of the parameters of the body being gathered (`walk.exitParams`), as entry facts state it. */
const exitFactsOf = (walk: BoundsWalk, state: State): EntryFacts => {
  const table = walk.ctx.table
  const params = walk.exitParams
  const out = new EntryFacts(params.length)
  const indexVars: (Local | null)[] = []
  let k = 0
  for (const p of params) {
    let v: Local | null = null
    if (p !== null && isIndexType(table, p.type)) {
      v = p
      out.floor[k] = minValueOf(state, p)
      out.maxIndex[k] = maxIndexOf(state, p)
    }
    indexVars.push(v)
    k = k + 1
  }
  k = 0
  for (const p of params) {
    if (p !== null && !isIndexType(table, p.type)) {
      mapHolderFacts(walk, state, out, k, p, [], indexVars)
    }
    k = k + 1
  }
  return out
}

/**
 * The exit facts of the callee of `call`, when the walk has the tables and
 * the callee is this module's: an exit fact never crosses a module.
 */
const exitOfCall = (walk: BoundsWalk, call: Node): ExitFacts | null => {
  const tables = walk.tables
  const program = walk.ctx.program
  const callee = program.nodeCallees[call.id]
  if (tables === null || callee === null || !callee.definedIn(program.source)) {
    return null
  }
  return tables.exitOf(tables.at(walk.callees, call, callee))
}

/**
 * `facts`, a callee's exit facts, restated against the caller's arguments
 * just after `call` returns. Only where no argument writes anything, so each
 * local an argument names still holds the value passed: a call writes no
 * caller's local. An index fact needs the argument's local to have the
 * parameter's type, as `siteFacts` does.
 */
const exitFactsAt = (walk: BoundsWalk, call: Node, facts: EntryFacts | null): Fact[] => {
  const out: Fact[] = []
  const ctx = walk.ctx
  const callee = ctx.program.nodeCallees[call.id]
  if (facts === null || callee === null) {
    return out
  }
  const args: Node[] = []
  const target = unwrapBoundsParens(call.children[0])
  if (callee.role === FunctionRole.Method) {
    if (target.kind !== NodeKind.Member) {
      return out
    }
    args.push(target.children[0])
  }
  for (const arg of call.children[1].children) {
    args.push(arg)
  }
  if (args.length !== callee.paramNames.length || args.length !== facts.floor.length) {
    return out
  }
  const locals: (Local | null)[] = []
  let k = 0
  for (const arg of args) {
    if (mayWrite(ctx, arg)) {
      return []
    }
    const e = unwrapBoundsParens(arg)
    let v: Local | null = null
    if (e.kind === NodeKind.Ident || e.kind === NodeKind.This) {
      v = ctx.program.nodeLocals[e.id]
    }
    if (v !== null && isIndexType(ctx.table, callee.paramTypes[k]) && v.type !== callee.paramTypes[k]) {
      v = null
    }
    locals.push(v)
    k = k + 1
  }
  k = 0
  while (k < locals.length) {
    const v = locals[k]
    if (v !== null && isIndexType(ctx.table, v.type)) {
      if (facts.floor[k] >= 0) {
        out.push(new Fact(FactKind.MinValue, v, null, facts.floor[k]))
      }
      if (facts.maxIndex[k] >= 0) {
        out.push(new Fact(FactKind.MaxIndex, v, null, facts.maxIndex[k]))
      }
    }
    k = k + 1
  }
  k = 0
  while (k < facts.kinds.length) {
    const root = locals[facts.roots[k]]
    let holder: Local | null = null
    if (root !== null && facts.fields[k].length === 0) {
      holder = ctx.table.isArray(root.type) || root.type === T_STRING ? root : null
    } else if (root !== null && !isIndexType(ctx.table, root.type)) {
      holder = internPath(walk, root, facts.fields[k])
    }
    if (holder !== null && facts.kinds[k] === FactKind.MinLength) {
      out.push(new Fact(FactKind.MinLength, holder, null, facts.values[k]))
    } else if (holder !== null && facts.index[k] >= 0) {
      const i = locals[facts.index[k]]
      if (i !== null && isIndexType(ctx.table, i.type)) {
        out.push(new Fact(facts.kinds[k], i, holder, 0))
      }
    }
    k = k + 1
  }
  return out
}

const joinReturn = (summary: ReturnSummary, range: Interval): void => {
  if (summary.known && summary.lo <= range.lo && range.hi <= summary.hi) {
    return
  }
  if (!summary.known) {
    summary.lo = range.lo
    summary.hi = range.hi
    summary.known = true
    return
  }
  if (range.lo < summary.lo) {
    summary.lo = range.lo
  }
  if (range.hi > summary.hi) {
    summary.hi = range.hi
  }
}

export class EntryFacts {
  floor: i32[]
  maxIndex: i32[]
  kinds: FactKind[]
  index: i32[]
  roots: i32[]
  fields: string[][]
  values: i32[]

  constructor(count: i32) {
    this.floor = []
    this.maxIndex = []
    let k = 0
    while (k < count) {
      this.floor.push(-1)
      this.maxIndex.push(-1)
      k = k + 1
    }
    this.kinds = []
    this.index = []
    this.roots = []
    this.fields = []
    this.values = []
  }

  addLength(kind: FactKind, index: i32, root: i32, fields: string[], value: i32): void {
    if (this.find(kind, index, root, fields) >= 0) {
      return
    }
    this.kinds.push(kind)
    this.index.push(index)
    this.roots.push(root)
    this.fields.push(fields)
    this.values.push(value)
  }

  find(kind: FactKind, index: i32, root: i32, fields: string[]): i32 {
    let k = 0
    while (k < this.kinds.length) {
      if (
        this.kinds[k] === kind &&
        this.index[k] === index &&
        this.roots[k] === root &&
        sameFields(this.fields[k], fields)
      ) {
        return k
      }
      k = k + 1
    }
    return -1
  }

  isEmpty(): boolean {
    if (this.kinds.length > 0) {
      return false
    }
    let k = 0
    while (k < this.floor.length) {
      if (this.floor[k] >= 0 || this.maxIndex[k] >= 0) {
        return false
      }
      k = k + 1
    }
    return true
  }
}

/**
 * What holds at both of two call sites: the lower floor, the higher `maxIndex`,
 * the shorter minimum length, and a relation only where both state it.
 */
/** How many times a parameter's floor or bound may move before the entry fixpoint drops it. */
const WIDEN_AFTER: i32 = 16

/**
 * `next`, with the floor and the bound of every parameter that has now moved
 * more than `WIDEN_AFTER` times dropped. A bound an argument computes —
 * `walk(depth + 1)` — can climb by one per round for as long as the recursion
 * is unbounded, and the fixpoint would run out of rounds and keep no entry
 * fact anywhere; dropping that one parameter's bound is what lets it settle.
 * A recursion that does stop (AWFY Queens' `placeQueen(c + 1)` behind
 * `c === 7`) settles in fewer moves than that. `moves` is the count so far,
 * one per parameter, kept by the caller for each function.
 */
export const widenEntryFacts = (now: EntryFacts, next: EntryFacts, moves: i32[]): EntryFacts => {
  let widened: EntryFacts | null = null
  let k = 0
  while (k < next.floor.length && k < now.floor.length && k < moves.length) {
    if (next.floor[k] !== now.floor[k] || next.maxIndex[k] !== now.maxIndex[k]) {
      moves[k] = moves[k] + 1
      if (moves[k] > WIDEN_AFTER && (next.floor[k] >= 0 || next.maxIndex[k] >= 0)) {
        const copy: EntryFacts = widened ?? copyEntryFacts(next)
        copy.floor[k] = -1
        copy.maxIndex[k] = -1
        widened = copy
      }
    }
    k = k + 1
  }
  return widened ?? next
}

/** A copy of `facts` whose per-parameter floors and bounds can be changed alone. */
const copyEntryFacts = (facts: EntryFacts): EntryFacts => {
  const out = new EntryFacts(0)
  for (const f of facts.floor) {
    out.floor.push(f)
  }
  for (const m of facts.maxIndex) {
    out.maxIndex.push(m)
  }
  out.kinds = facts.kinds
  out.index = facts.index
  out.roots = facts.roots
  out.fields = facts.fields
  out.values = facts.values
  return out
}

export const joinEntryFacts = (a: EntryFacts, b: EntryFacts): EntryFacts => {
  const out = new EntryFacts(a.floor.length)
  let k = 0
  while (k < a.floor.length && k < b.floor.length) {
    if (a.floor[k] >= 0 && b.floor[k] >= 0) {
      out.floor[k] = a.floor[k] < b.floor[k] ? a.floor[k] : b.floor[k]
    }
    if (a.maxIndex[k] >= 0 && b.maxIndex[k] >= 0) {
      out.maxIndex[k] = a.maxIndex[k] > b.maxIndex[k] ? a.maxIndex[k] : b.maxIndex[k]
    }
    k = k + 1
  }
  k = 0
  while (k < a.kinds.length) {
    const other = b.find(a.kinds[k], a.index[k], a.roots[k], a.fields[k])
    if (other >= 0) {
      const value = a.values[k] < b.values[other] ? a.values[k] : b.values[other]
      out.addLength(a.kinds[k], a.index[k], a.roots[k], a.fields[k], value)
    }
    k = k + 1
  }
  return out
}

/** Whether two sets of entry facts say the same thing, which is when the fixpoint stops. */
export const sameEntryFacts = (a: EntryFacts, b: EntryFacts): boolean => {
  if (a.floor.length !== b.floor.length || a.kinds.length !== b.kinds.length) {
    return false
  }
  let k = 0
  while (k < a.floor.length) {
    if (a.floor[k] !== b.floor[k] || a.maxIndex[k] !== b.maxIndex[k]) {
      return false
    }
    k = k + 1
  }
  k = 0
  while (k < a.kinds.length) {
    const other = b.find(a.kinds[k], a.index[k], a.roots[k], a.fields[k])
    if (other < 0 || b.values[other] !== a.values[k]) {
      return false
    }
    k = k + 1
  }
  return true
}

/** One call to a function that takes entry facts, and what the call proves for it. */
export class RangeSite {
  call: Node
  callee: FunctionSig
  /** The callee's index in `RangeTables`. */
  at: i32
  facts: EntryFacts

  constructor(call: Node, callee: FunctionSig, at: i32, facts: EntryFacts) {
    this.call = call
    this.callee = callee
    this.at = at
    this.facts = facts
  }
}

const noteCallSite = (walk: BoundsWalk, state: State, call: Node): void => {
  const tables = walk.tables
  const callee = walk.ctx.program.nodeCallees[call.id]
  if (tables === null || callee === null) {
    return
  }
  const at = tables.at(walk.callees, call, callee)
  if (tables.isCandidate(at)) {
    let settled: EntryFacts | null = null
    if (at < tables.settledEmpty.length) {
      settled = tables.settledEmpty[at]
    }
    const facts = settled ?? siteFacts(walk, state, call, callee)
    walk.sites.push(new RangeSite(call, callee, at, facts))
    if (walk.stopAfter >= 0 && walk.sites.length >= walk.stopAfter) {
      walk.done = true
    }
  }
}

/** Whether evaluating something with these `effects` can write `v`. */
const writesVariable = (effects: Effects, v: Local): boolean =>
  contains(effects.stepped, v) || contains(effects.decremented, v) || contains(effects.clobbered, v)

/**
 * What one call site proves for its callee's parameters, read off `state`,
 * which is the state once every argument has run. The receiver and the
 * arguments are evaluated in order before the call, so a fact about the local
 * an argument named is a fact about the value passed only while nothing
 * evaluated after it writes that local; and a fact about a path read off an
 * argument is one about the object passed only while nothing after it stores
 * to a link of the path, or calls something that might.
 */
const siteFacts = (walk: BoundsWalk, state: State, call: Node, callee: FunctionSig): EntryFacts => {
  const count = callee.paramNames.length
  const out = new EntryFacts(count)
  const args: Node[] = []
  const target = unwrapBoundsParens(call.children[0])
  if (callee.role === FunctionRole.Method) {
    if (target.kind !== NodeKind.Member) {
      return out
    }
    args.push(target.children[0])
  }
  for (const arg of call.children[1].children) {
    args.push(arg)
  }
  if (args.length !== count) {
    return out
  }
  // Past the last argument that can write anything, the later arguments
  // have no effects to collect.
  let quiet = args.length
  while (quiet > 0 && !mayWrite(walk.ctx, args[quiet - 1])) {
    quiet = quiet - 1
  }
  // Per parameter: the caller's local an index was read from, and the root
  // and fields a holder was.
  const indexVars: (Local | null)[] = []
  const holderRoots: (Local | null)[] = []
  const holderFields: string[][] = []
  let k = 0
  for (const arg of args) {
    let indexVar: Local | null = null
    let holderRoot: Local | null = null
    let fields: string[] = []
    const type = callee.paramTypes[k]
    if (isIndexType(walk.ctx.table, type)) {
      const constant = literalValue(arg)
      const v = indexLocal(walk.ctx, arg)
      if (constant >= 0) {
        out.floor[k] = constant
        out.maxIndex[k] = constant + 1
      } else if (
        v !== null &&
        v.type === type &&
        (k + 1 >= quiet || !writesVariable(laterEffects(walk, args, k), v))
      ) {
        // The same type, or no fact at all: an `i32` with an upper bound and
        // no floor may be negative, and handed to a `u32` it is not below
        // anything.
        indexVar = v
        out.floor[k] = minValueOf(state, v)
        out.maxIndex[k] = maxIndexOf(state, v)
      } else if (v === null && k + 1 >= quiet) {
        arithmeticSiteFacts(walk, state, arg, type, out, k)
      }
    } else {
      const links: i32[] = []
      const root = argumentRoot(walk, arg, fields, links)
      if (root !== null && k + 1 >= quiet) {
        holderRoot = root
      } else if (root !== null) {
        const later = laterEffects(walk, args, k)
        const moved = later.calls || later.records.length > 0 || sharesField(later.fields, fields)
        if (!writesVariable(later, root) && (fields.length === 0 || !moved)) {
          holderRoot = root
        }
      }
      if (holderRoot === null) {
        fields = []
      }
    }
    indexVars.push(indexVar)
    holderRoots.push(holderRoot)
    holderFields.push(fields)
    k = k + 1
  }
  let r = 0
  for (const root of holderRoots) {
    if (root !== null && r < holderFields.length) {
      mapHolderFacts(walk, state, out, r, root, holderFields[r], indexVars)
    }
    r = r + 1
  }
  return out
}

/**
 * The floor and bound an `i32` argument computed by arithmetic gives its
 * parameter: `placeQueen(c + 1)` behind `if (c === 7) return` hands on
 * `c + 1 <= 7` once `c` is known below 8, which is what lets the recursion's
 * entry settle at `[0, 7]` (`valueRange`). Only for the last argument that can
 * write anything or later, so nothing evaluated after it rebinds what it read,
 * and only for one that writes no local itself.
 */
const arithmeticSiteFacts = (
  walk: BoundsWalk,
  state: State,
  arg: Node,
  type: i32,
  out: EntryFacts,
  k: i32
): void => {
  const ctx = walk.ctx
  // `toI32(a / b)` passes the quotient itself, as `valueRange` reads it.
  const bare = unwrapBoundsParens(arg)
  const kept = identityConversionOf(ctx.program, ctx.table, bare, T_I32)
  const e = kept !== null ? unwrapBoundsParens(kept) : bare
  if (e.kind !== NodeKind.Binary || ctx.table.baseOf(type) !== T_I32) {
    return
  }
  if (ctx.program.nodeTypes[e.id] !== type || writesAnyLocal(ctx.program, e)) {
    return
  }
  const range = valueRange(walk, state, e, T_I32)
  if (range.lo >= toI64(0) && range.lo < I32_MAX) {
    out.floor[k] = toI32(range.lo)
  }
  if (range.hi >= toI64(0) && range.hi < I32_MAX - toI64(1)) {
    out.maxIndex[k] = toI32(range.hi) + 1
  }
}

/**
 * Whether evaluating `node` could put anything in an `Effects`: a call, a
 * `new` or an `await`, an assignment, or a step. `collectEffects` finds
 * nothing in a node this answers `false` for.
 */
const mayWrite = (ctx: CheckContext, node: Node): boolean => {
  if (node.kind === NodeKind.New || (node.kind === NodeKind.Call && !callsNothing(ctx, node))) {
    return true
  }
  if (node.kind === NodeKind.Binary && isBoundsAssignment(node.text)) {
    return true
  }
  if (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    return true
  }
  if (isAwait(node)) {
    return true
  }
  for (const child of node.children) {
    if (mayWrite(ctx, child)) {
      return true
    }
  }
  return false
}

/** What evaluating every argument after the `k`th can do. */
const laterEffects = (walk: BoundsWalk, args: Node[], k: i32): Effects => {
  const later = new Effects()
  let j = 0
  for (const next of args) {
    if (j > k) {
      collectEffects(walk, next, later)
    }
    j = j + 1
  }
  return later
}

/**
 * The local an argument is rooted at, pushing the fields it reads off it on to
 * `fields`: a local or `this` alone, or a path of plain struct links from one.
 * `null` for anything else.
 */
const argumentRoot = (walk: BoundsWalk, arg: Node, fields: string[], links: i32[]): Local | null => {
  const program = walk.ctx.program
  let e = unwrapBoundsParens(arg)
  if (e.kind === NodeKind.Member && declaredPathType(walk.ctx, e, fields, links) < 0) {
    return null
  }
  while (e.kind === NodeKind.Member) {
    e = unwrapBoundsParens(e.children[0])
  }
  if (e.kind !== NodeKind.Ident && e.kind !== NodeKind.This) {
    return null
  }
  return program.nodeLocals[e.id]
}

const sharesField = (stored: string[], fields: string[]): boolean => {
  for (const field of fields) {
    if (stored.indexOf(field) >= 0) {
      return true
    }
  }
  return false
}

/**
 * The length facts of every caller holder that parameter `r` reaches — the
 * argument itself, and every path the caller has facts about that extends it
 * — restated against `r` and the fields past the argument.
 */
const mapHolderFacts = (
  walk: BoundsWalk,
  state: State,
  out: EntryFacts,
  r: i32,
  root: Local,
  prefix: string[],
  indexVars: (Local | null)[]
): void => {
  if (prefix.length === 0 && (walk.ctx.table.isArray(root.type) || root.type === T_STRING)) {
    mapOneHolder(state, out, r, root, [], indexVars)
  }
  for (const path of walk.paths) {
    if (path.root !== root || path.fields.length < prefix.length) {
      continue
    }
    let k = 0
    let matches = true
    while (k < prefix.length) {
      if (path.fields[k] !== prefix[k]) {
        matches = false
      }
      k = k + 1
    }
    if (!matches) {
      continue
    }
    const rest: string[] = []
    while (k < path.fields.length) {
      rest.push(path.fields[k])
      k = k + 1
    }
    mapOneHolder(state, out, r, path.holder, rest, indexVars)
  }
}

const mapOneHolder = (
  state: State,
  out: EntryFacts,
  r: i32,
  holder: Local,
  rest: string[],
  indexVars: (Local | null)[]
): void => {
  const length = minLengthOf(state, holder)
  if (length > 0) {
    out.addLength(FactKind.MinLength, -1, r, rest, length)
  }
  let k = 0
  while (k < indexVars.length) {
    const v = indexVars[k]
    if (v !== null && knownBelow(state, v, holder)) {
      out.addLength(FactKind.Below, k, r, rest, 0)
    } else if (v !== null && knownAtMost(state, v, holder)) {
      out.addLength(FactKind.AtMost, k, r, rest, 0)
    }
    k = k + 1
  }
}

/**
 * The `Local` of each of `sig`'s parameters as `body` uses them, by position,
 * or `null` for one it never reads. The checker binds a parameter to a fresh
 * `Local` in a scope it does not keep, so the uses are where it is found; an
 * arrow's own parameters are not this function's, and its body is skipped.
 */
export const parameterLocals = (program: CheckedProgram, sig: FunctionSig, body: Node): (Local | null)[] => {
  const out: (Local | null)[] = []
  while (out.length < sig.paramNames.length) {
    out.push(null)
  }
  findParameters(program, body, sig.paramNames, out, out.length)
  return out
}

/**
 * Fill each still empty slot of `out` with the first use, in tree order, of
 * the parameter of that name, in one pass for all of them. `left` is how many
 * slots are empty, and the answer is how many still are, so that the search
 * stops when none is.
 */
const findParameters = (
  program: CheckedProgram,
  node: Node,
  names: string[],
  out: (Local | null)[],
  left: i32
): i32 => {
  if (node.kind === NodeKind.Arrow) {
    return left
  }
  let empty = left
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.This) {
    const local = program.nodeLocals[node.id]
    if (local !== null && local.storage === Storage.Param) {
      const k = names.indexOf(local.name)
      if (k >= 0 && k < out.length && out[k] === null) {
        out[k] = local
        empty = empty - 1
      }
    }
  }
  for (const child of node.children) {
    if (empty === 0) {
      return 0
    }
    empty = findParameters(program, child, names, out, empty)
  }
  return empty
}

/** Put `entering` into `state`, stated against the parameters' own locals (`parameterLocals`). */
const seedEntry = (walk: BoundsWalk, state: State, params: (Local | null)[], entering: EntryFacts): void => {
  let k = 0
  while (k < params.length && k < entering.floor.length) {
    const p = params[k]
    if (p !== null && isIndexType(walk.ctx.table, p.type)) {
      if (entering.floor[k] >= 0) {
        addFact(state, new Fact(FactKind.MinValue, p, null, entering.floor[k]))
      }
      if (entering.maxIndex[k] >= 0) {
        addFact(state, new Fact(FactKind.MaxIndex, p, null, entering.maxIndex[k]))
      }
    }
    k = k + 1
  }
  k = 0
  while (k < entering.kinds.length) {
    const root = params[entering.roots[k]]
    let holder: Local | null = null
    if (root !== null && entering.fields[k].length === 0) {
      holder = walk.ctx.table.isArray(root.type) || root.type === T_STRING ? root : null
    } else if (root !== null) {
      holder = internPath(walk, root, entering.fields[k])
    }
    if (holder !== null && entering.kinds[k] === FactKind.MinLength) {
      addFact(state, new Fact(FactKind.MinLength, holder, null, entering.values[k]))
    } else if (holder !== null && entering.index[k] >= 0) {
      const i = params[entering.index[k]]
      if (i !== null && isIndexType(walk.ctx.table, i.type)) {
        addFact(state, new Fact(entering.kinds[k], i, holder, 0))
      }
    }
    k = k + 1
  }
}

/**
 * Record what an unrecorded walk proved, once its caller knows the facts it
 * started from hold: `src/analysis/ranges.ts` knows that when the entry fixpoint has
 * settled, and the last walk of a body was the one under its settled entry.
 */
export const commitProofs = (program: CheckedProgram, walk: BoundsWalk): void => {
  for (const node of walk.proved) {
    program.nodeProvenIndex[node.id] = true
  }
  for (const bound of walk.clamps) {
    program.nodeProvenClamp[bound.id] = true
  }
  for (const node of walk.noOverflow) {
    program.nodeProvenNoOverflow[node.id] = true
  }
}

/**
 * WP33 NL8002: record in `nodeProvenClamp` each `slice` bound of `body` that
 * the `substring` proof, or the length of an ASCII literal receiver, places
 * inside `[0, s.length]`, and nothing else. The portability pass calls it once
 * per body it walks, before it reads a `slice` verdict, so a compile without
 * `--warn-portability` never does this work.
 *
 * It is the pass-2 walk — the facts the body proves by itself, with no entry
 * facts from its callers, which `src/analysis/ranges.ts` adds to `substring` verdicts —
 * run unrecorded, so every other verdict it reaches is thrown away and the
 * side tables the emitter reads are exactly what they were. The context is a
 * fresh one over the checked program: the walk reads only its program, table
 * and flags, and it reports nothing into the sink it is given.
 */
export const proveSliceBounds = (
  program: CheckedProgram,
  table: TypeTable,
  opts: Options,
  body: Node
): void => {
  const ctx = new CheckContext(table, program, new DiagnosticSink(), opts.numberMode, opts.strictExports)
  const walk = new BoundsWalk(ctx)
  const proved: Node[] = []
  walk.record = false
  walk.sliceClamps = proved
  const state = new State(table)
  if (body.kind === NodeKind.Block) {
    walkBoundsStatement(walk, state, body)
  } else {
    walkExpression(walk, state, body)
  }
  for (const bound of proved) {
    program.nodeProvenClamp[bound.id] = true
  }
}

/**
 * Walk one body the way `analyzeBounds` does, with what the whole program
 * knows: callee summaries in `tables`, and `entering` — or nothing — as the facts
 * that hold where it starts, stated against `params` (`parameterLocals`).
 * `callees` is the body's program's table from `RangeTables.calleesOf`. The
 * walk comes back with the call sites it saw and, when `record` is set, the
 * proofs it added. An unrecorded walk stops once it has noted `stopAfter`
 * sites, when that is not -1: its proofs are then only what it proved before.
 */
export const walkWithRanges = (
  ctx: CheckContext,
  params: (Local | null)[],
  body: Node,
  tables: RangeTables,
  callees: i32[],
  entering: EntryFacts | null,
  record: boolean,
  stopAfter: i32,
  returnType: i32,
  returnParams: (Local | null)[],
  gatherExits: boolean
): BoundsWalk => {
  const walk = new BoundsWalk(ctx)
  walk.tables = tables
  walk.callees = callees
  walk.record = record
  walk.stopAfter = record ? -1 : stopAfter
  if (returnType >= 0) {
    walk.returns = new ReturnSummary(returnType)
    walk.returnParams = returnParams
    walk.stopAfter = -1
  }
  if (gatherExits) {
    walk.exits = new ExitFacts()
    walk.exitParams = params
    walk.stopAfter = -1
  }
  const state = new State(ctx.table)
  if (entering !== null && !entering.isEmpty()) {
    seedEntry(walk, state, params, entering)
  }
  if (body.kind === NodeKind.Block) {
    if (!walkBoundsStatement(walk, state, body)) {
      // The end of the body is reached: a `void` body's return.
      noteExit(walk, state, body)
    }
  } else {
    // An arrow written as an expression returns it.
    noteReturn(walk, state, body)
    walkExpression(walk, state, body)
    noteExit(walk, state, body)
  }
  return walk
}

/** Every entry of `table` false: the answer a proof that was never tried gives. */
const forgetTable = (table: boolean[]): void => {
  for (let i = 0; i < table.length; i++) {
    table[i] = false
  }
}

/**
 * `--no-elision` (`Options.noElision`): take back every proof the check
 * committed over `program`, its instantiations' included, so the attribute
 * walk and the emitter see a program nothing was proven about — every index,
 * clamp, range and overflow keeps its check and every lookup its own probe.
 * Cleared in place, because a lifted arrow shares its outer body's tables.
 */
export const forgetProofs = (program: CheckedProgram): void => {
  forgetTable(program.nodeProvenIndex)
  forgetTable(program.nodeProvenClamp)
  forgetTable(program.nodeProvenRange)
  forgetTable(program.nodeProvenNoOverflow)
  forgetTable(program.nodeDisjointCopy)
  program.fusion.ids = []
  program.fusion.roles = []
  program.fusion.partners = []
  program.accumulate.ids = []
  program.accumulate.roles = []
  program.accumulate.partners = []
  for (const info of program.instantiationList) {
    forgetTable(info.nodeProvenIndex)
    forgetTable(info.nodeProvenClamp)
    forgetTable(info.nodeProvenRange)
    forgetTable(info.nodeProvenNoOverflow)
    forgetTable(info.nodeDisjointCopy)
    info.fusion.ids = []
    info.fusion.roles = []
    info.fusion.partners = []
  }
}
