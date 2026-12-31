/**
 * The loop pre-pass: what a union or enum variable may hold at the head of a
 * loop and after it, by TypeScript's rule rather than by every value the body
 * writes anywhere.
 *
 * The checker reads a loop's body once. Before this pass it widened each
 * variable the loop assigns to everything that might reach the head — a
 * union to its declared type, an enum to what it held before the loop and
 * every member the body writes — so a comparison after the loop that
 * TypeScript's fixpoint proves disjoint compiled here (the loop accept-gap).
 * This pass runs that fixpoint over the loop first, on sets of variants and
 * members, and the checker then reads the body from the head it found:
 *
 *   entry₀ = before;  entryₙ₊₁ = before ∪ update(end ∪ continues)
 *   after  = entry* narrowed by the condition being false, ∪ breaks
 *
 * where `update` is a `for`'s update, which the checker reads after the body,
 * and nothing for any other loop; for a `do`, whose body runs first, the
 * condition reads the body's end and continues. Every union or enum variable
 * the loop names is tracked, written or only tested: an `if` or a `switch` on
 * it narrows its arms here as the checker narrows them. The pass is coarser
 * than the checker everywhere it differs — a store it cannot read (a field
 * read through an element or a call, a `let` the loop declares) leaves the
 * variable whatever it was declared, and a test narrows only against a value
 * whose members it knows as surely as the checker's `memberSetOf`
 * (`flowKnown`) — and gives a loop up whole
 * (`status` "bail") on a form it does not model: a `try`, a label, a
 * destructuring, unreachable code. An enum or a union's tag held by a
 * path, `h.k`, is a variable of its own, as it is to the checker
 * (`pathVariable`). What a closure, a compound assignment or an assignment
 * inside an expression may write it leaves untracked, to the checker's own
 * widening.
 *
 * What the checker then finds at each `continue`, at the end of the body and
 * at each `break` must lie within what the pass imposed: that is what makes
 * the head a fixpoint of the checker's own reading. A state outside it is an
 * internal compiler error, never a silent pass.
 */

import { CheckContext, FlowKey, LoopFlow } from "./context"
import { isOptionalChain, unwrapParens } from "../codegen/util"
import {
  enumMembersOf,
  heldMembers,
  holdKept,
  indexKey,
  keyCovers,
  literalIndexName,
  narrowToVariants,
  pathRoot,
  pathsCovered,
  pathVariable,
  writesLeft,
} from "./expressions"
import { internalErrorFor } from "../support/ice"
import { FLAG_CONST, Node, NodeKind } from "../syntax/nodes"
import { StructInfo } from "./program"
import { Local, Scope } from "./symbols"

/** The most rounds of the fixpoint before the pass gives the loop up. */
const FLOW_ROUNDS: i32 = 1000

/** What a loop writes and what disqualifies, read from its source before it is checked. */
class FlowScan {
  /** The variables written any other way, or named inside a nested function. */
  disq: string[]
  /** The names a declaration inside the loop binds. */
  declared: string[]
  /** The names it binds more than once. */
  redeclared: string[]
  /** Its `const` declarations that have an initializer. */
  consts: Node[]
  /** What the loop tests, switches on or stores to with a statement of its own that may be a path. */
  paths: Node[]
  /** Every name the loop mentions outside a nested function, `this` among them: what it may test or write. */
  mentioned: string[]
  bail: boolean

  constructor() {
    this.mentioned = []
    this.disq = []
    this.declared = []
    this.redeclared = []
    this.consts = []
    this.paths = []
    this.bail = false
  }
}

const flowAddName = (names: string[], name: string): void => {
  if (names.indexOf(name) < 0) {
    names.push(name)
  }
}

/** The variable a write through `target` lands in, or `""`: `h` for `h.k[0] = v`. */
const flowRootName = (target: Node): string => {
  let node = target
  while (
    node.kind === NodeKind.Paren ||
    node.kind === NodeKind.As ||
    node.kind === NodeKind.Member ||
    node.kind === NodeKind.Index
  ) {
    node = node.children[0]
  }
  return node.kind === NodeKind.Ident ? node.text : ""
}

/** Every name `node` mentions, a variable a nested function may write. */
const flowNamesIn = (node: Node, scan: FlowScan): void => {
  if (node.kind === NodeKind.Ident) {
    flowAddName(scan.disq, node.text)
  }
  for (const child of node.children) {
    flowNamesIn(child, scan)
  }
}

/** Note `node`, which the loop tests or stores to, when it may be a path. */
const flowAddPath = (node: Node, scan: FlowScan): void => {
  const read = unwrapParens(node)
  if (read.kind === NodeKind.Member || read.kind === NodeKind.Index) {
    scan.paths.push(read)
  }
}

const flowScanNode = (node: Node, top: boolean, scan: FlowScan): void => {
  const kind = node.kind
  if (
    kind === NodeKind.Try ||
    kind === NodeKind.With ||
    kind === NodeKind.Labeled ||
    (kind === NodeKind.VarDecl && node.children[0].kind === NodeKind.BindingPattern)
  ) {
    scan.bail = true
    return
  }
  if ((kind === NodeKind.Break || kind === NodeKind.Continue) && node.text !== "") {
    scan.bail = true
    return
  }
  if (
    kind === NodeKind.FunctionDecl ||
    kind === NodeKind.Arrow ||
    kind === NodeKind.Method ||
    kind === NodeKind.Constructor ||
    kind === NodeKind.Class
  ) {
    flowNamesIn(node, scan)
    return
  }
  if (kind === NodeKind.Ident) {
    flowAddName(scan.mentioned, node.text)
  }
  if (kind === NodeKind.This) {
    flowAddName(scan.mentioned, "this")
  }
  if (kind === NodeKind.VarDecl && node.children.length > 0) {
    const name = node.children[0].text
    if (scan.declared.indexOf(name) >= 0) {
      flowAddName(scan.redeclared, name)
    }
    flowAddName(scan.declared, name)
  }
  if (kind === NodeKind.Var && (node.flags & FLAG_CONST) !== 0 && node.children.length > 0) {
    for (const decl of node.children[0].children) {
      if (
        decl.kind === NodeKind.VarDecl &&
        decl.children.length > 2 &&
        decl.children[2].kind !== NodeKind.Empty
      ) {
        scan.consts.push(decl)
      }
    }
  }
  if (kind === NodeKind.Binary && writesLeft(node.text)) {
    const target = node.children[0]
    // A statement-level `x = e` is one the pass reads; any other write is not.
    if (!top || node.text !== "=" || target.kind !== NodeKind.Ident) {
      const root = flowRootName(target)
      if (root !== "") {
        flowAddName(scan.disq, root)
      }
      flowAddPath(target, scan)
    }
  }
  if (kind === NodeKind.Binary && (node.text === "===" || node.text === "!==")) {
    flowAddPath(node.children[0], scan)
    flowAddPath(node.children[1], scan)
  }
  if (kind === NodeKind.Switch) {
    flowAddPath(node.children[0], scan)
  }
  if (kind === NodeKind.Unary && (node.text === "++" || node.text === "--")) {
    const root = flowRootName(node.children[0])
    if (root !== "") {
      flowAddName(scan.disq, root)
    }
  }
  // A destructuring head's pattern (`patternOf`) is source text: its names
  // are the declarators after it, scanned as any other.
  const scanned = kind === NodeKind.VarDecl && node.children.length > 3 ? 3 : node.children.length
  let i = 0
  for (const child of node.children) {
    if (i >= scanned) {
      break
    }
    // A statement's own expression, and a `for`'s initializer and update, may
    // assign a tracked variable; an assignment anywhere else in an expression may not.
    flowScanNode(child, kind === NodeKind.ExprStmt || (kind === NodeKind.For && (i === 0 || i === 2)), scan)
    i = i + 1
  }
}

// ---- states -------------------------------------------------------------------------------
//
// A state is one set per tracked variable, laid end to end in one array of
// words: variable `k`'s set is the `f.words[k]` words from `f.at[k]`, a bit
// per variant or member and, past a union's last variant, one for `null`. The
// empty array is a point no path reaches. A variable whose set is empty holds
// nothing there, as TypeScript's `never`, which does not make the point
// unreachable.

const flowDead = (s: i32[]): boolean => s.length === 0

const flowCopy = (s: i32[]): i32[] => {
  const out: i32[] = []
  for (const bits of s) {
    out.push(bits)
  }
  return out
}

/** Whether bit `i` of the set that starts at word `at` of `s` is set. */
const flowHas = (s: i32[], at: i32, i: i32): boolean => {
  const w = at + (i >> 5)
  return i >= 0 && w >= 0 && w < s.length && (s[w] & (1 << (i & 31))) !== 0
}

const flowAdd = (s: i32[], at: i32, i: i32): void => {
  const w = at + (i >> 5)
  if (i >= 0 && w >= 0 && w < s.length) {
    s[w] = s[w] | (1 << (i & 31))
  }
}

const flowRemove = (s: i32[], at: i32, i: i32): void => {
  const w = at + (i >> 5)
  if (i >= 0 && w >= 0 && w < s.length) {
    s[w] = s[w] & ~(1 << (i & 31))
  }
}

/** Write variable `k`'s set in `from` over its set in `s`. */
const flowFill = (f: LoopFlow, s: i32[], from: i32[], k: i32): void => {
  let w = f.at[k]
  const end = w + f.words[k]
  while (w >= 0 && w < end && w < s.length && w < from.length) {
    s[w] = from[w]
    w = w + 1
  }
}

/** Whether variable `k`'s set is the same in `a` and in `b`. */
const flowSame = (f: LoopFlow, a: i32[], b: i32[], k: i32): boolean => {
  let w = f.at[k]
  const end = w + f.words[k]
  while (w < end) {
    if (w < 0 || w >= a.length || w >= b.length || a[w] !== b[w]) {
      return false
    }
    w = w + 1
  }
  return true
}

/** Whether variable `k` holds nothing in `s`. */
const flowEmpty = (f: LoopFlow, s: i32[], k: i32): boolean => {
  let w = f.at[k]
  const end = w + f.words[k]
  while (w >= 0 && w < end && w < s.length) {
    if (s[w] !== 0) {
      return false
    }
    w = w + 1
  }
  return true
}

/** Whether the union variable `k` may be `null` in `s`. */
const flowNull = (f: LoopFlow, s: i32[], k: i32): boolean =>
  !f.enums[k] && flowHas(s, f.at[k], f.members[k].length)

/** A nullable union's set that holds `null` is every value: what the checker narrows `null` with no variant to. */
const flowNormal = (f: LoopFlow, s: i32[]): void => {
  let k = 0
  while (k < f.locals.length) {
    if (flowNull(f, s, k)) {
      flowFill(f, s, f.full, k)
    }
    k = k + 1
  }
}

const flowJoin = (f: LoopFlow, a: i32[], b: i32[]): i32[] => {
  if (flowDead(a)) {
    return flowCopy(b)
  }
  if (flowDead(b)) {
    return flowCopy(a)
  }
  const out: i32[] = []
  let w = 0
  while (w < a.length && w < b.length) {
    out.push(a[w] | b[w])
    w = w + 1
  }
  flowNormal(f, out)
  return out
}

const flowMeet = (a: i32[], b: i32[]): i32[] => {
  if (flowDead(a) || flowDead(b)) {
    return []
  }
  const out: i32[] = []
  let k = 0
  while (k < a.length && k < b.length) {
    out.push(a[k] & b[k])
    k = k + 1
  }
  return out
}

/** Whether every value `a` allows, `b` allows too. */
const flowWithin = (a: i32[], b: i32[]): boolean => {
  if (flowDead(a)) {
    return true
  }
  if (flowDead(b)) {
    return false
  }
  let k = 0
  while (k < a.length && k < b.length) {
    if ((a[k] & ~b[k]) !== 0) {
      return false
    }
    k = k + 1
  }
  return true
}

/** `s` where variable `k` may hold anything it is declared to. */
const flowOpen = (f: LoopFlow, s: i32[], k: i32): i32[] => {
  const out = flowCopy(s)
  flowFill(f, out, f.full, k)
  return out
}

/** The tracked variable `name` stands for, or -1. */
const flowIndex = (f: LoopFlow, name: string): i32 => {
  let k = 0
  while (k < f.plain) {
    if (f.locals[k].name === name) {
      return k
    }
    k = k + 1
  }
  return -1
}

// ---- reading and imposing -----------------------------------------------------------------

/**
 * Add `type`, a variant or a member, to variable `k`'s set in `s`, and answer
 * where to look for the one after it. The search starts at `from`, so a list in
 * the order of the variable's own, which every one the checker keeps is, is
 * added in one pass over it.
 */
const flowAddType = (ctx: CheckContext, f: LoopFlow, k: i32, type: i32, s: i32[], from: i32): i32 => {
  const keys = f.enums[k] ? f.domain[k] : f.members[k]
  const key = f.enums[k] ? ctx.table.memberValue(type) : type
  let i = from
  let left = keys.length
  while (left > 0) {
    if (i < 0 || i >= keys.length) {
      i = 0
    }
    if (i < keys.length && keys[i] === key) {
      flowAdd(s, f.at[k], i)
      return i + 1
    }
    i = i + 1
    left = left - 1
  }
  return from
}

/** What the checker leaves each tracked variable in `scope`. */
const flowRead = (ctx: CheckContext, f: LoopFlow, scope: Scope): i32[] => {
  const out = f.full.map((_word) => 0)
  let k = 0
  while (k < f.locals.length) {
    const local = f.locals[k]
    let next = 0
    if (f.enums[k]) {
      if (scope.heldBy(local) === -1) {
        flowFill(f, out, f.full, k)
      } else {
        for (const member of heldMembers(ctx, scope, local)) {
          next = flowAddType(ctx, f, k, member, out, next)
        }
      }
    } else if (!scope.exhausted(local)) {
      const type = scope.typeOf(local)
      const bare = ctx.table.stripNull(type)
      const base = ctx.table.stripNull(local.type)
      if (bare === base) {
        flowFill(f, out, f.allv, k)
      } else if (ctx.table.isUnion(bare)) {
        // The variants `variantsIn` would list, read in place so a pass allocates nothing.
        for (const variant of ctx.table.variantsOf(bare)) {
          next = flowAddType(ctx, f, k, variant, out, next)
        }
      } else if (ctx.table.hasVariant(base, bare)) {
        flowAddType(ctx, f, k, bare, out, 0)
      } else {
        flowFill(f, out, f.full, k)
      }
      if (ctx.table.isNullable(type)) {
        flowFill(f, out, f.full, k)
      }
    }
    k = k + 1
  }
  return out
}

/** Narrow each tracked variable in `scope` to its set in `s`, where the checker reads it otherwise. */
const flowImpose = (ctx: CheckContext, f: LoopFlow, scope: Scope, s: i32[]): void => {
  if (flowDead(s)) {
    return
  }
  const current = flowRead(ctx, f, scope)
  let k = 0
  while (k < f.locals.length) {
    if (!flowSame(f, s, current, k)) {
      const local = f.locals[k]
      const members = f.members[k]
      if (flowSame(f, s, f.full, k)) {
        scope.narrow(local, local.type)
        if (f.enums[k]) {
          scope.hold(local, -1)
        }
      } else if (f.enums[k]) {
        const kept: i32[] = []
        let i = 0
        while (i < members.length) {
          if (flowHas(s, f.at[k], i)) {
            kept.push(members[i])
          }
          i = i + 1
        }
        holdKept(ctx, scope, local, kept)
      } else if (flowSame(f, s, f.allv, k)) {
        scope.narrow(local, ctx.table.stripNull(local.type))
      } else {
        const base = ctx.table.stripNull(local.type)
        const tags = ctx.table.tagsOf(base)
        const keptVariants: i32[] = []
        const keptTags: i32[] = []
        let i = 0
        while (i < members.length && i < tags.length) {
          if (flowHas(s, f.at[k], i)) {
            const tag = tags[i]
            keptVariants.push(members[i])
            keptTags.push(tag)
          }
          i = i + 1
        }
        narrowToVariants(ctx, scope, local, keptVariants, keptTags)
      }
    }
    k = k + 1
  }
}

// ---- conditions ---------------------------------------------------------------------------

/** The enum `node` names a member of, `Kind` in `Kind.A`, when nothing in the loop shadows it; or -1. */
const flowConstEnum = (ctx: CheckContext, f: LoopFlow, node: Node): i32 => {
  const bare = unwrapParens(node)
  if (bare.kind !== NodeKind.Member || isOptionalChain(bare)) {
    return -1
  }
  const owner = bare.children[0]
  if (
    owner.kind !== NodeKind.Ident ||
    f.scope.lookup(owner.text) !== null ||
    f.declared.indexOf(owner.text) >= 0
  ) {
    return -1
  }
  const info = ctx.program.enumNamed(owner.text)
  if (info === null || !info.hasMember(bare.text)) {
    return -1
  }
  return info.type
}

const flowConstValue = (ctx: CheckContext, node: Node): i32 => {
  const bare = unwrapParens(node)
  const info = ctx.program.enumNamed(bare.children[0].text)
  return info === null ? 0 : info.memberValue(bare.text)
}

/** The enum whose members variable `k`'s domain lists: its own, or a union's tag enum. */
const flowWant = (ctx: CheckContext, f: LoopFlow, k: i32): i32 =>
  f.enums[k] ? f.locals[k].type : ctx.table.tagEnumOf(ctx.table.stripNull(f.locals[k].type))

/** An empty set of the members variable `k`'s domain lists, for `flowKnown` to add to; empty where `k` is -1. */
const flowDomainSet = (f: LoopFlow, k: i32): i32[] => {
  if (k < 0) {
    return []
  }
  const out: i32[] = [0]
  let left = f.domain[k].length >> 5
  while (left > 0) {
    out.push(0)
    left = left - 1
  }
  return out
}

/** Add the member of variable `k`'s domain whose value is `value` to `into`; false where there is none. */
const flowAddValue = (f: LoopFlow, k: i32, value: i32, into: i32[]): boolean => {
  const at = f.domain[k].indexOf(value)
  flowAdd(into, 0, at)
  return at >= 0
}

/** Where in variable `k`'s domain its member, or its variant's tag, `i` is, or -1. */
const flowValueAt = (f: LoopFlow, k: i32, i: i32): i32 => {
  if (f.enums[k]) {
    return i
  }
  const tagAt = f.tagAt[k]
  return i >= 0 && i < tagAt.length ? tagAt[i] : -1
}

/**
 * Add what tracked variable `j` holds in `s`, its members or its variants'
 * tags, to `into`, a set over the enum `j` reads; false where that is nothing,
 * or anything it is declared to hold.
 */
const flowAddHeld = (f: LoopFlow, j: i32, s: i32[], into: i32[]): boolean => {
  if (flowNull(f, s, j) || flowEmpty(f, s, j) || flowSame(f, s, f.full, j)) {
    return false
  }
  let i = 0
  while (i < f.members[j].length) {
    if (flowHas(s, f.at[j], i)) {
      const at = flowValueAt(f, j, i)
      if (at < 0) {
        return false
      }
      flowAdd(into, 0, at)
    }
    i = i + 1
  }
  return true
}

/** Leave variable `k` only the members, or the variants tagged with one, that `known` has. */
const flowKeep = (f: LoopFlow, s: i32[], k: i32, known: i32[]): void => {
  let i = 0
  while (i < f.members[k].length) {
    if (!flowHas(known, 0, flowValueAt(f, k, i))) {
      flowRemove(s, f.at[k], i)
    }
    i = i + 1
  }
}

/** Take from variable `k` the members, or the variants tagged with one, that `known` has and `except` has not. */
const flowDrop = (f: LoopFlow, s: i32[], k: i32, known: i32[], except: i32[]): void => {
  let i = 0
  while (i < f.members[k].length) {
    const at = flowValueAt(f, k, i)
    if (flowHas(known, 0, at) && !flowHas(except, 0, at)) {
      flowRemove(s, f.at[k], i)
    }
    i = i + 1
  }
}

/** Whether `known`, a set over variable `k`'s domain, has one member. */
const flowIsOne = (f: LoopFlow, k: i32, known: i32[]): boolean => {
  let n = 0
  let i = 0
  while (i < f.domain[k].length && n < 2) {
    if (flowHas(known, 0, i)) {
      n = n + 1
    }
    i = i + 1
  }
  return n === 1
}

/** The one `const` in the loop that declares `name` with an initializer, or `null`. */
const flowConstDecl = (f: LoopFlow, name: string): Node | null => {
  if (f.redeclared.indexOf(name) >= 0) {
    return null
  }
  for (const decl of f.consts) {
    if (decl.children[0].text === name) {
      return decl
    }
  }
  return null
}

/** What a test reads through `(e)` and an assignment, as the checker's `testedRead`. */
const flowTestedRead = (node: Node): Node => {
  let read = unwrapParens(node)
  while (read.kind === NodeKind.Binary && read.text === "=") {
    read = unwrapParens(read.children[0])
  }
  return read
}

/** Add `type` to `into` when it is a member of the enum variable `k` reads; false when it is not. */
const flowAddMember = (ctx: CheckContext, f: LoopFlow, k: i32, type: i32, into: i32[]): boolean =>
  ctx.table.isEnumMemberType(type) &&
  ctx.table.enumBase(type) === flowWant(ctx, f, k) &&
  flowAddValue(f, k, ctx.table.memberValue(type), into)

/** The name the scope keeps the start of a path under: `node`, an identifier or `this`. */
const flowScopeName = (node: Node): string => (node.kind === NodeKind.This ? "this" : node.text)

/**
 * The class or interface `node` is declared as, whatever the loop does, or
 * `null`: `this`, a local or parameter the loop does not redeclare, and a
 * field of one of those, nullable or not. A class's fields and methods are
 * typed up front, so a member-typed one reads as that member, as the checker
 * reads it.
 */
const flowStructOf = (ctx: CheckContext, f: LoopFlow, node: Node, depth: i32): StructInfo | null => {
  if (depth > 8) {
    return null
  }
  const bare = unwrapParens(node)
  let type = -1
  if (bare.kind === NodeKind.This || bare.kind === NodeKind.Ident) {
    const name = flowScopeName(bare)
    const local = f.scope.lookup(name)
    type = local === null || f.declared.indexOf(name) >= 0 ? -1 : local.type
  } else if (bare.kind === NodeKind.Member && !isOptionalChain(bare)) {
    const owner = flowStructOf(ctx, f, bare.children[0], depth + 1)
    if (owner !== null) {
      const field = owner.field(bare.text)
      type = field === null ? -1 : field.type
    }
  }
  // A read through a nullable one compiles only where it is not null.
  type = type < 0 ? type : ctx.table.stripNull(type)
  if (type < 0 || !ctx.table.isStruct(type)) {
    return null
  }
  return ctx.program.structByType(type)
}

/** Whether `name` is the tag of `type`, a union or a nullable one. */
const flowIsTag = (ctx: CheckContext, type: i32, name: string): boolean => {
  const union = ctx.table.stripNull(type)
  return ctx.table.isUnion(union) && name === ctx.table.tagNameOf(union)
}

/** Whether `node` reads the tag of a union variable, which that variable's own set answers for. */
const flowIsTagOfLocal = (ctx: CheckContext, f: LoopFlow, node: Node): boolean => {
  if (node.kind !== NodeKind.Member) {
    return false
  }
  const receiver = unwrapParens(node.children[0])
  if (receiver.kind !== NodeKind.Ident) {
    return false
  }
  const local = f.scope.lookup(receiver.text)
  return local !== null && flowIsTag(ctx, local.type, node.text)
}

/**
 * The type the path `node` is declared to have, whatever the loop does, or -1
 * where the pass cannot read it: from `this` or a variable, through fields,
 * elements and a union's tag. A field of a union's variants has the type the
 * first one with that field gives it: a path is keyed by its type as well, so a
 * variant that gives it another reads a path the pass does not follow.
 */
const flowPathType = (ctx: CheckContext, f: LoopFlow, node: Node, depth: i32): i32 => {
  const bare = unwrapParens(node)
  if (bare.kind === NodeKind.This || bare.kind === NodeKind.Ident) {
    const local = f.scope.lookup(flowScopeName(bare))
    return local === null ? -1 : local.type
  }
  if (depth > 8 || (bare.kind !== NodeKind.Member && bare.kind !== NodeKind.Index) || isOptionalChain(bare)) {
    return -1
  }
  const held = flowPathType(ctx, f, bare.children[0], depth + 1)
  if (held < 0) {
    return -1
  }
  const owner = ctx.table.stripNull(held)
  if (bare.kind === NodeKind.Index) {
    return ctx.table.isArray(owner) ? ctx.table.refOf(owner) : -1
  }
  if (!ctx.table.isUnion(owner)) {
    return flowFieldType(ctx, owner, bare.text)
  }
  if (bare.text === ctx.table.tagNameOf(owner)) {
    return ctx.table.tagEnumOf(owner)
  }
  for (const variant of ctx.table.variantsOf(owner)) {
    const field = flowFieldType(ctx, variant, bare.text)
    if (field >= 0) {
      return field
    }
  }
  return -1
}

/** The declared type of the field `name` of the class or interface `owner`, or -1. */
const flowFieldType = (ctx: CheckContext, owner: i32, name: string): i32 => {
  if (!ctx.table.isStruct(owner)) {
    return -1
  }
  const info = ctx.program.structByType(owner)
  if (info === null) {
    return -1
  }
  const field = info.field(name)
  return field === null ? -1 : field.type
}

/** Whether the path `node` mentions one of `names`: the variable it starts at, or one that keys an index. */
const flowMentions = (names: string[], node: Node): boolean => {
  if (node.kind === NodeKind.Ident) {
    return names.indexOf(node.text) >= 0
  }
  if (node.kind === NodeKind.This) {
    return names.indexOf("this") >= 0
  }
  return node.children.some((child) => flowMentions(names, child))
}

/**
 * Whether `node` mentions a name the loop declares. The pass reads names where
 * the loop starts, so there it may be another variable, or another element.
 */
const flowHidden = (f: LoopFlow, node: Node): boolean => flowMentions(f.declared, node)

/**
 * List the numbers each `const` the loop declares may key an index by, as
 * `indexKey` finds them: the literal it is initialised with, or that of a `const`
 * it copies, one with no annotation declared before it. A name declared in two
 * blocks has the numbers of both, since the pass does not tell them apart.
 */
const flowListKeys = (f: LoopFlow): void => {
  for (const decl of f.consts) {
    const value = unwrapParens(decl.children[2])
    const found: string[] = []
    const literal = literalIndexName(value, f.scope)
    if (literal !== "") {
      found.push(literal)
    }
    if (value.kind === NodeKind.Ident) {
      for (const known of f.keys) {
        if (known.literal && known.name === value.text) {
          flowAddName(found, known.key)
        }
      }
    }
    const literalType = decl.children[1].kind === NodeKind.Empty
    for (const key of found) {
      flowAddKey(f, decl.children[0].text, key, literalType)
    }
  }
}

const flowAddKey = (f: LoopFlow, name: string, key: string, literal: boolean): void => {
  for (const known of f.keys) {
    if (known.name === name && known.key === key && known.literal === literal) {
      return
    }
  }
  f.keys.push(new FlowKey(name, key, literal))
}

/** Whether an index in the path `target` is a `const` of the loop that a number keys. */
const flowMayAlias = (f: LoopFlow, target: Node): boolean => {
  if (f.keys.length === 0) {
    return false
  }
  let node = unwrapParens(target)
  while (node.kind === NodeKind.Index || node.kind === NodeKind.Member) {
    if (node.kind === NodeKind.Index && node.children[1].kind === NodeKind.Ident) {
      const index = node.children[1].text
      if (f.keys.some((known) => known.name === index)) {
        return true
      }
    }
    node = unwrapParens(node.children[0])
  }
  return false
}

/**
 * Every key (`pathKey`) the path `target` may have in the loop: `@[0].k` for
 * `xs[i].k` where the body's `i` is 0, and the one its names have where the loop
 * starts. None when an index keys nothing, as a counter's `xs[j]`.
 */
const flowKeysOf = (ctx: CheckContext, f: LoopFlow, target: Node): string[] => {
  const node = unwrapParens(target)
  if (node.kind === NodeKind.Ident || node.kind === NodeKind.This) {
    return ["@"]
  }
  if (node.kind === NodeKind.Member) {
    return flowKeysOf(ctx, f, node.children[0]).map((base) => `${base}.${node.text}`)
  }
  if (node.kind !== NodeKind.Index) {
    return []
  }
  const index = node.children[1]
  const at: string[] = []
  const outer = indexKey(ctx, index, f.scope)
  if (outer !== "") {
    at.push(outer)
  }
  if (index.kind === NodeKind.Ident) {
    for (const known of f.keys) {
      if (known.name === index.text) {
        flowAddName(at, known.key)
      }
    }
  }
  const out: string[] = []
  for (const base of flowKeysOf(ctx, f, node.children[0])) {
    for (const key of at) {
      out.push(`${base}[${key}]`)
    }
  }
  return out
}

/**
 * `s` after a store through an index the loop declares (`flowMayAlias`), which
 * the checker's widening could not place: each path `target` may be, and each
 * one through it, holds anything. Not the value stored, because the checker
 * loses that where a branch declares the index: it cannot place the store from
 * outside the branch either.
 */
const flowAliased = (ctx: CheckContext, f: LoopFlow, target: Node, s: i32[]): i32[] => {
  const root = pathRoot(ctx, target, f.scope)
  if (root === null) {
    return s
  }
  let out = s
  const keys = flowKeysOf(ctx, f, target)
  let i = 0
  while (i < ctx.pathLocals.length && i < ctx.pathRoots.length && i < ctx.pathKeys.length) {
    const path = ctx.pathKeys[i]
    if (ctx.pathRoots[i] === root && keys.some((key) => keyCovers(key, path))) {
      const j = flowLocalIndex(f, ctx.pathLocals[i])
      if (j >= 0) {
        flowFill(f, f.loose, f.full, j)
        out = flowOpen(f, out, j)
      }
    }
    i = i + 1
  }
  return out
}

/**
 * Track the enum paths the loop may test or change: every one a test or a
 * store in it names, made here so that it starts at what it holds before the
 * loop, and every one the function made earlier that shares a name with the
 * loop, which a store to that variable changes. Only a statement writes a path,
 * or a variable that keys one.
 */
const flowTrackPaths = (ctx: CheckContext, f: LoopFlow, scan: FlowScan): void => {
  for (const node of scan.paths) {
    const type = flowPathType(ctx, f, node, 0)
    if (type >= 0 && ctx.table.isEnum(type) && !flowHidden(f, node) && !flowIsTagOfLocal(ctx, f, node)) {
      pathVariable(ctx, node, f.scope, type, true)
    }
  }
  let i = 0
  while (i < ctx.pathLocals.length && i < ctx.pathNodes.length) {
    const path = ctx.pathLocals[i]
    const node = ctx.pathNodes[i]
    i = i + 1
    if (!flowMentions(scan.mentioned, node)) {
      continue
    }
    const named = pathVariable(ctx, node, f.scope, path.type, false)
    if (named !== null && named === path && !flowIsTagOfLocal(ctx, f, node)) {
      flowTrackEnum(ctx, f, path)
    }
  }
}

/** The tracked path `node` reads or stores to, or -1. */
const flowPathIndex = (ctx: CheckContext, f: LoopFlow, node: Node): i32 => {
  if (f.plain === f.locals.length || (node.kind !== NodeKind.Member && node.kind !== NodeKind.Index)) {
    return -1
  }
  if (flowHidden(f, node)) {
    return -1
  }
  const type = flowPathType(ctx, f, node, 0)
  if (type < 0) {
    return -1
  }
  const path = pathVariable(ctx, node, f.scope, type, false)
  return path === null ? -1 : flowLocalIndex(f, path)
}

/** The tracked path `path` is, or -1. */
const flowLocalIndex = (f: LoopFlow, path: Local): i32 => {
  let k = f.plain
  while (k < f.locals.length) {
    if (f.locals[k] === path) {
      return k
    }
    k = k + 1
  }
  return -1
}

/**
 * Add to `into` the members `node` holds in state `s`, as a set over variable
 * `k`'s domain, where the pass can read before the body is checked what the
 * checker's `memberSetOf` will answer: a member; a ternary of two known arms,
 * each read on its side of the condition; a chained `=`'s right side; a local,
 * a function, a field or a method of a member type; a `const` the loop
 * declares once, by its initializer; what a tracked enum variable or a
 * tracked union's tag holds in `s`, which the checker reads no wider. False is
 * unknown, whatever `into` then has: a `let` declared in the loop, a tracked
 * variable that may hold anything, whose read the checker records no members
 * for.
 */
const flowKnown = (
  ctx: CheckContext,
  f: LoopFlow,
  k: i32,
  node: Node,
  s: i32[],
  depth: i32,
  into: i32[]
): boolean => {
  const bare = unwrapParens(node)
  const want = flowWant(ctx, f, k)
  if (depth > 8 || want < 0) {
    return false
  }
  if (flowConstEnum(ctx, f, bare) === want) {
    return flowAddValue(f, k, flowConstValue(ctx, bare), into)
  }
  if (bare.kind === NodeKind.Conditional) {
    const cond = bare.children[0]
    return (
      flowKnown(ctx, f, k, bare.children[1], flowCond(ctx, f, cond, s, true), depth + 1, into) &&
      flowKnown(ctx, f, k, bare.children[2], flowCond(ctx, f, cond, s, false), depth + 1, into)
    )
  }
  if (bare.kind === NodeKind.Binary && bare.text === "=") {
    return flowKnown(ctx, f, k, bare.children[1], s, depth + 1, into)
  }
  if (bare.kind === NodeKind.Ident) {
    const name = bare.text
    const j = flowIndex(f, name)
    if (j >= 0) {
      return f.enums[j] && f.locals[j].type === want && flowAddHeld(f, j, s, into)
    }
    if (f.declared.indexOf(name) >= 0) {
      const decl = flowConstDecl(f, name)
      if (decl === null || f.scope.lookup(name) !== null) {
        return false
      }
      return flowKnown(ctx, f, k, decl.children[2], f.full, depth + 1, into)
    }
    const local = f.scope.lookup(name)
    return local !== null && flowAddMember(ctx, f, k, local.type, into)
  }
  if (bare.kind === NodeKind.Call && bare.children[0].kind === NodeKind.Ident) {
    const name = bare.children[0].text
    if (f.scope.lookup(name) !== null || f.declared.indexOf(name) >= 0) {
      return false
    }
    const sig = ctx.signature(name)
    return sig !== null && flowAddMember(ctx, f, k, sig.returnType, into)
  }
  if (
    bare.kind === NodeKind.Call &&
    bare.children[0].kind === NodeKind.Member &&
    !isOptionalChain(bare.children[0])
  ) {
    const access = bare.children[0]
    const info = flowStructOf(ctx, f, access.children[0], 0)
    if (info === null) {
      return false
    }
    const method = info.method(access.text)
    return method !== null && flowAddMember(ctx, f, k, method.returnType, into)
  }
  const path = flowPathIndex(ctx, f, bare)
  if (path >= 0) {
    return f.locals[path].type === want && flowAddHeld(f, path, s, into)
  }
  if (bare.kind !== NodeKind.Member || isOptionalChain(bare)) {
    return false
  }
  if (bare.children[0].kind === NodeKind.Ident) {
    const j = flowIndex(f, bare.children[0].text)
    if (j >= 0 && !f.enums[j]) {
      const type = f.locals[j].type
      if (
        flowIsTag(ctx, type, bare.text) &&
        ctx.table.tagEnumOf(ctx.table.stripNull(type)) === want &&
        flowAddHeld(f, j, s, into)
      ) {
        return true
      }
    }
  }
  const info = flowStructOf(ctx, f, bare.children[0], 0)
  if (info === null) {
    return false
  }
  const field = info.field(bare.text)
  return field !== null && flowAddMember(ctx, f, k, field.type, into)
}

/**
 * `s` with variable `k` narrowed by `k === other` coming out `same`, as the
 * checker's `narrowHeld` and `narrowToTags` narrow it: to the members `other`
 * holds, or for one member also to the others. What the pass reads `other`
 * to hold is never less than the checker's set for it, so keeping those
 * members keeps no fewer; dropping them is left to one member, which the
 * checker's set then is too.
 */
const flowNarrowTo = (
  ctx: CheckContext,
  f: LoopFlow,
  k: i32,
  other: Node,
  s: i32[],
  same: boolean
): i32[] => {
  const known = flowDomainSet(f, k)
  if (!flowKnown(ctx, f, k, other, s, 0, known) || (!same && !flowIsOne(f, k, known))) {
    return s
  }
  const out = flowCopy(s)
  if (same) {
    flowKeep(f, out, k, known)
  } else {
    flowDrop(f, out, k, known, [])
  }
  return out
}

/**
 * `s` where `test`, `x === e` or `x !== e`, comes out `whenTrue`. The checker
 * narrows one side, in its order: a union's tag on the left, then on the
 * right, and failing both an enum variable on the left, then on the right.
 * Where that side may be a variable the pass does not track — a name the loop
 * declares, or a path through one — the pass narrows nothing, which is never
 * finer.
 */
const flowEquality = (ctx: CheckContext, f: LoopFlow, test: Node, s: i32[], whenTrue: boolean): i32[] => {
  const same = test.text === "===" ? whenTrue : !whenTrue
  let side = 0
  while (side < 2) {
    const read = unwrapParens(test.children[side])
    const other = unwrapParens(test.children[1 - side])
    if (read.kind === NodeKind.Ident && other.kind === NodeKind.Null) {
      const k = flowIndex(f, read.text)
      if (k >= 0 && !f.enums[k]) {
        // `u !== null` leaves the variants; `u === null` leaves what held.
        if (same) {
          return s
        }
        const out = flowCopy(s)
        flowRemove(out, f.at[k], f.members[k].length)
        return out
      }
    }
    side = side + 1
  }
  side = 0
  while (side < 2) {
    const read = unwrapParens(test.children[side])
    if (read.kind === NodeKind.Member && !isOptionalChain(read)) {
      const receiver = flowTestedRead(read.children[0])
      if (receiver.kind === NodeKind.Ident) {
        if (f.declared.indexOf(receiver.text) >= 0) {
          return s
        }
        const local = f.scope.lookup(receiver.text)
        if (local !== null && flowIsTag(ctx, local.type, read.text)) {
          const k = flowIndex(f, receiver.text)
          if (k < 0 || f.enums[k] || flowEmpty(f, s, k) || flowNull(f, s, k)) {
            return s
          }
          return flowNarrowTo(ctx, f, k, test.children[1 - side], s, same)
        }
      }
    }
    side = side + 1
  }
  side = 0
  while (side < 2) {
    const read = flowTestedRead(test.children[side])
    if (read.kind === NodeKind.Ident) {
      if (f.declared.indexOf(read.text) >= 0) {
        return s
      }
      const local = f.scope.lookup(read.text)
      if (local !== null && ctx.table.isEnum(local.type)) {
        const k = flowIndex(f, read.text)
        if (k < 0 || !f.enums[k]) {
          return s
        }
        return flowNarrowTo(ctx, f, k, test.children[1 - side], s, same)
      }
    } else if (
      (read.kind === NodeKind.Member || read.kind === NodeKind.Index || read.kind === NodeKind.This) &&
      flowConstEnum(ctx, f, read) < 0
    ) {
      // A path is a variable of the checker's own. One the pass does not
      // track, or one an assignment inside the test writes, it narrows nothing for.
      const k = flowPathIndex(ctx, f, unwrapParens(test.children[side]))
      return k < 0 ? s : flowNarrowTo(ctx, f, k, test.children[1 - side], s, same)
    }
    side = side + 1
  }
  return s
}

/** `s` where `cond` comes out `whenTrue`: dead where it cannot. */
const flowCond = (ctx: CheckContext, f: LoopFlow, cond: Node, s: i32[], whenTrue: boolean): i32[] => {
  if (flowDead(s)) {
    return s
  }
  if (cond.kind === NodeKind.Paren) {
    return flowCond(ctx, f, cond.children[0], s, whenTrue)
  }
  if (cond.kind === NodeKind.Unary && cond.text === "!") {
    return flowCond(ctx, f, cond.children[0], s, !whenTrue)
  }
  if (cond.kind === NodeKind.True) {
    return whenTrue ? s : []
  }
  if (cond.kind === NodeKind.False) {
    return whenTrue ? [] : s
  }
  if (cond.kind !== NodeKind.Binary) {
    return s
  }
  const op = cond.text
  if (op === "&&" || op === "||") {
    const left = cond.children[0]
    const right = cond.children[1]
    // The right operand runs on the left's side that does not decide.
    const goes = flowCond(ctx, f, left, s, op === "&&")
    const decided = flowCond(ctx, f, left, s, op === "||")
    const through = flowCond(ctx, f, right, goes, whenTrue)
    if ((op === "&&") === whenTrue) {
      return through
    }
    return flowJoin(f, decided, through)
  }
  if (op === "===" || op === "!==") {
    return flowEquality(ctx, f, cond, s, whenTrue)
  }
  return s
}

// ---- statements ---------------------------------------------------------------------------

/**
 * `s` after a store of `value` in enum variable `k`: what `flowKnown` reads it
 * to hold, or every member where it reads nothing, which is also what a copy
 * of a variable that holds nothing leaves.
 */
const flowStore = (ctx: CheckContext, f: LoopFlow, k: i32, value: Node, s: i32[]): i32[] => {
  const known = flowDomainSet(f, k)
  const out = flowOpen(f, s, k)
  if (flowKnown(ctx, f, k, value, s, 0, known)) {
    flowKeep(f, out, k, known)
  }
  return out
}

/**
 * `s` after the statement `target = value`: what a tracked target then holds,
 * and every member for each path through it, as the checker's `clearPaths`
 * drops them, those an index the loop declares leads to included
 * (`flowAliased`). A call drops no path, here as there and in TypeScript.
 */
const flowAssign = (ctx: CheckContext, f: LoopFlow, target: Node, value: Node, s: i32[]): i32[] => {
  const named = unwrapParens(target)
  const k = named.kind === NodeKind.Ident ? flowIndex(f, named.text) : flowPathIndex(ctx, f, named)
  let out = s
  if (k >= 0) {
    out = f.enums[k] ? flowStore(ctx, f, k, value, s) : flowOpen(f, s, k)
  }
  if (f.plain < f.locals.length) {
    const covered: Local[] = []
    pathsCovered(ctx, named, f.scope, covered)
    for (const path of covered) {
      const j = flowLocalIndex(f, path)
      if (j >= 0 && j !== k) {
        out = flowOpen(f, out, j)
      }
    }
    if (flowMayAlias(f, named)) {
      out = flowAliased(ctx, f, named, out)
    }
  }
  return out
}

const flowExec = (ctx: CheckContext, f: LoopFlow, node: Node, s: i32[]): i32[] => {
  if (flowDead(s) || f.status === "bail") {
    return s
  }
  const kind = node.kind
  if (
    kind === NodeKind.Empty ||
    kind === NodeKind.Var ||
    kind === NodeKind.FunctionDecl ||
    kind === NodeKind.Class
  ) {
    return s
  }
  if (kind === NodeKind.Block) {
    let state = s
    let i = 0
    while (i < node.children.length) {
      if (flowDead(state)) {
        // Code no path reaches, which the checker still reads.
        f.status = "bail"
        return state
      }
      state = flowExec(ctx, f, node.children[i], state)
      i = i + 1
    }
    return state
  }
  if (kind === NodeKind.ExprStmt) {
    const expr = unwrapParens(node.children[0])
    return expr.kind === NodeKind.Binary && expr.text === "="
      ? flowAssign(ctx, f, expr.children[0], expr.children[1], s)
      : s
  }
  if (kind === NodeKind.Return || kind === NodeKind.Throw) {
    return []
  }
  if (kind === NodeKind.Break) {
    f.breaks = flowJoin(f, f.breaks, s)
    return []
  }
  if (kind === NodeKind.Continue) {
    f.conts = flowJoin(f, f.conts, s)
    return []
  }
  if (kind === NodeKind.If) {
    const cond = node.children[0]
    const thenEnd = flowExec(ctx, f, node.children[1], flowCond(ctx, f, cond, s, true))
    const elseStart = flowCond(ctx, f, cond, s, false)
    if (node.children[2].kind === NodeKind.Empty) {
      if (flowDead(thenEnd)) {
        return elseStart
      }
      return flowJoin(f, thenEnd, elseStart)
    }
    const elseEnd = flowExec(ctx, f, node.children[2], elseStart)
    if (flowDead(thenEnd) && flowDead(elseEnd)) {
      return []
    }
    if (flowDead(thenEnd)) {
      return elseEnd
    }
    if (flowDead(elseEnd)) {
      return thenEnd
    }
    return flowJoin(f, thenEnd, elseEnd)
  }
  if (kind === NodeKind.While || kind === NodeKind.Do || kind === NodeKind.For || kind === NodeKind.ForOf) {
    return flowNested(ctx, f, node, s)
  }
  if (kind === NodeKind.Switch) {
    return flowSwitch(ctx, f, node, s)
  }
  f.status = "bail"
  return s
}

/**
 * The tracked variable a `switch` on `subject` steers, an enum variable or a
 * union variable whose tag it reads with no `null` left in `s`; or -1.
 */
const flowSubject = (ctx: CheckContext, f: LoopFlow, subject: Node, s: i32[]): i32 => {
  const bare = unwrapParens(subject)
  if (bare.kind === NodeKind.Ident) {
    const k = flowIndex(f, bare.text)
    return k >= 0 && f.enums[k] ? k : -1
  }
  const path = flowPathIndex(ctx, f, bare)
  if (path >= 0) {
    return path
  }
  if (bare.kind === NodeKind.Member && !isOptionalChain(bare) && bare.children[0].kind === NodeKind.Ident) {
    const k = flowIndex(f, bare.children[0].text)
    if (k >= 0 && !f.enums[k] && !flowNull(f, s, k)) {
      return flowIsTag(ctx, f.locals[k].type, bare.text) ? k : -1
    }
  }
  return -1
}

/** Add the member a `case` label names to `into`; false when the label is not a member the pass reads. */
const flowAddLabel = (ctx: CheckContext, f: LoopFlow, k: i32, label: Node, into: i32[]): boolean => {
  if (flowConstEnum(ctx, f, label) !== flowWant(ctx, f, k)) {
    return false
  }
  // A member no variant is tagged with is read all the same: it keeps none.
  flowAddValue(f, k, flowConstValue(ctx, label), into)
  return true
}

/**
 * A `switch` inside the loop: each body starts from `s`, narrowed as the
 * checker narrows it when the `switch` steers a tracked variable — to the
 * labels of its run of clauses, or for a `default` to what no other label
 * names — and a `break` out of it, the last body falling out of the bottom,
 * or a value no label names reaches its end; a `continue` goes on to the
 * loop. The checker refuses any other body that falls out of its bottom, but
 * only after this pass has read it, so one counts as the `break` it lacks. A
 * label the pass does not read narrows nothing it would remove.
 */
const flowSwitch = (ctx: CheckContext, f: LoopFlow, node: Node, s: i32[]): i32[] => {
  if (flowDead(s)) {
    return s
  }
  const breaks = f.breaks
  f.breaks = []
  const k = flowSubject(ctx, f, node.children[0], s)
  const clauses = node.children[1].children
  const labelled = flowDomainSet(f, k)
  if (k >= 0) {
    for (const clause of clauses) {
      if (clause.kind !== NodeKind.Default) {
        flowAddLabel(ctx, f, k, clause.children[0], labelled)
      }
    }
  }
  let out: i32[] = []
  let hasDefault = false
  const group = flowDomainSet(f, k)
  let groupKnown = true
  let groupDefault = false
  let i = 0
  while (i < clauses.length) {
    const clause = clauses[i]
    if (clause.kind === NodeKind.Default) {
      hasDefault = true
      groupDefault = true
    } else if (k >= 0) {
      groupKnown = flowAddLabel(ctx, f, k, clause.children[0], group) && groupKnown
    }
    const body = clause.kind === NodeKind.Default ? clause.children[0] : clause.children[1]
    if (body.children.length > 0 || i === clauses.length - 1) {
      let state = s
      if (k >= 0 && groupDefault) {
        state = flowCopy(s)
        flowDrop(f, state, k, labelled, group)
      } else if (k >= 0 && groupKnown) {
        state = flowCopy(s)
        flowKeep(f, state, k, group)
      }
      for (const statement of body.children) {
        if (flowDead(state)) {
          f.status = "bail"
        } else {
          state = flowExec(ctx, f, statement, state)
        }
      }
      out = flowJoin(f, out, state)
      group.fill(0)
      groupKnown = true
      groupDefault = false
    }
    i = i + 1
  }
  if (!hasDefault) {
    let rest = s
    if (k >= 0) {
      rest = flowCopy(s)
      flowDrop(f, rest, k, labelled, [])
    }
    out = flowJoin(f, out, rest)
  }
  out = flowJoin(f, out, f.breaks)
  f.breaks = breaks
  return out
}

/**
 * A loop inside the loop: run it to its own fixpoint from `s` and leave what
 * reaches its end. The checker begins a pass of its own there, which tracks
 * every variable this one does that the inner loop writes, so this is never
 * finer than what the checker finds after it.
 */
const flowNested = (ctx: CheckContext, f: LoopFlow, node: Node, s: i32[]): i32[] => {
  if (flowDead(s)) {
    return s
  }
  const stmt = f.stmt
  const kind = f.kind
  const entry = f.entry
  const join = f.join
  const after = f.after
  const breaks = f.breaks
  const conts = f.conts
  f.stmt = node
  f.kind = flowKindOf(node)
  flowFixpoint(ctx, f, s)
  const out = f.after
  f.stmt = stmt
  f.kind = kind
  f.entry = entry
  f.join = join
  f.after = after
  f.breaks = breaks
  f.conts = conts
  return out
}

// ---- the fixpoint -------------------------------------------------------------------------

/** Run the loop to its fixpoint from `before`, leaving `entry`, `join`, `after`, `breaks` and `conts` in `f`. */
const flowFixpoint = (ctx: CheckContext, f: LoopFlow, before: i32[]): void => {
  const stmt = f.stmt
  let start = before
  let cond: Node | null = null
  let update: Node | null = null
  let body = stmt.children[1]
  if (f.kind === "for") {
    const init = stmt.children[0]
    if (init.kind === NodeKind.ExprStmt || (init.kind !== NodeKind.Var && init.kind !== NodeKind.Empty)) {
      start = flowExec(ctx, f, init.kind === NodeKind.ExprStmt ? init : flowStatementOf(init), before)
    }
    cond = stmt.children[1]
    body = stmt.children[3]
    if (stmt.children[2].kind !== NodeKind.Empty) {
      update = flowStatementOf(stmt.children[2])
    }
  } else if (f.kind === "while") {
    cond = stmt.children[0]
  } else if (f.kind === "do") {
    body = stmt.children[0]
    cond = stmt.children[1]
  } else {
    body = stmt.children[2]
  }
  let entry = flowCopy(start)
  let rounds = 0
  // One unreached set for every round: a `break` or a `continue` replaces it
  // with a join and never writes into it.
  const unreached: i32[] = []
  while (rounds < FLOW_ROUNDS && f.status !== "bail") {
    rounds = rounds + 1
    f.breaks = unreached
    f.conts = unreached
    let bodyStart = entry
    if (f.kind !== "do" && cond !== null && cond.kind !== NodeKind.Empty) {
      bodyStart = flowCond(ctx, f, cond, entry, true)
    }
    const end = flowExec(ctx, f, body, bodyStart)
    // These joins allocate in the loop on purpose (the one NL9011 the baseline
    // keeps for this file): a round's sets must outlive it, because the next
    // round starts from `entry` and the fixpoint keeps `join` as `f.join`. They
    // are bounded: at most FLOW_ROUNDS rounds, each one i32[] over every tracked variable.
    const join = flowJoin(f, end, f.conts)
    // A `for`'s update runs on the way back, after the body's end and continues.
    let next = flowJoin(f, start, update === null ? join : flowExec(ctx, f, update, join))
    if (f.kind === "do") {
      next = flowJoin(f, start, cond === null ? join : flowCond(ctx, f, cond, join, true))
    }
    if (flowWithin(next, entry)) {
      f.entry = entry
      f.join = join
      if (f.kind === "do") {
        f.after = flowJoin(f, cond === null ? [] : flowCond(ctx, f, cond, join, false), f.breaks)
      } else if (f.kind === "for-of") {
        f.after = flowJoin(f, entry, f.breaks)
      } else if (cond === null || cond.kind === NodeKind.Empty) {
        f.after = flowCopy(f.breaks)
      } else {
        f.after = flowJoin(f, flowCond(ctx, f, cond, entry, false), f.breaks)
      }
      return
    }
    entry = flowJoin(f, entry, next)
  }
  f.status = "bail"
}

/** The name `flowBegin`'s caller gives a loop of `node`'s kind. */
const flowKindOf = (node: Node): string => {
  if (node.kind === NodeKind.While) {
    return "while"
  }
  if (node.kind === NodeKind.Do) {
    return "do"
  }
  if (node.kind === NodeKind.For) {
    return "for"
  }
  return "for-of"
}

/** A `for` initializer that is a bare expression, as the statement it stands for. */
const flowStatementOf = (expr: Node): Node => {
  const stmt = new Node(NodeKind.ExprStmt, expr.start, expr.end)
  stmt.children.push(expr)
  return stmt
}

// ---- the hooks the checker calls ----------------------------------------------------------

/** Track `local`, a union variable or an enum one, over `members`, with `tagAt` for a union. */
const flowTrack = (
  f: LoopFlow,
  local: Local,
  members: i32[],
  domain: i32[],
  tagAt: i32[],
  nullable: boolean
): void => {
  const isEnum = tagAt.length === 0
  const at = f.full.length
  f.locals.push(local)
  f.enums.push(isEnum)
  f.members.push(members)
  f.domain.push(domain)
  f.tagAt.push(tagAt)
  f.at.push(at)
  // A bit past the last member, for a union's `null`.
  const words = (members.length >> 5) + 1
  f.words.push(words)
  let w = 0
  while (w < words) {
    f.full.push(0)
    f.allv.push(0)
    w = w + 1
  }
  let i = 0
  while (i < members.length) {
    flowAdd(f.full, at, i)
    flowAdd(f.allv, at, i)
    i = i + 1
  }
  if (nullable) {
    flowAdd(f.full, at, members.length)
  }
}

/** The value of each member of the enum `type`. */
const flowValuesOf = (ctx: CheckContext, type: i32): i32[] => {
  if (type < 0) {
    return []
  }
  return enumMembersOf(ctx, type).map((member) => ctx.table.memberValue(member))
}

/**
 * Where in `domain` the tag of each of `union`'s variants is, -1 for one that
 * is not there. A union usually lists its variants in the enum's order, so a
 * variant's own position is tried before the search: without that, every loop
 * over a union of n variants costs n * n.
 */
const flowTagsAt = (ctx: CheckContext, union: i32, domain: i32[]): i32[] => {
  const at = ctx.table.tagsOf(union).map((tag) => ctx.table.memberValue(tag))
  let i = 0
  while (i < at.length) {
    const value = at[i]
    const found = i < domain.length && domain[i] === value ? i : domain.indexOf(value)
    if (i < at.length) {
      at[i] = found
    }
    i = i + 1
  }
  return at
}

/** Track `local`, a variable or a path of an enum type. */
const flowTrackEnum = (ctx: CheckContext, f: LoopFlow, local: Local): void => {
  const members = enumMembersOf(ctx, local.type)
  if (members.length > 0) {
    flowTrack(f, local, members, flowValuesOf(ctx, local.type), [], false)
  }
}

/**
 * Before the checker widens a loop: choose the variables the pass tracks and
 * run it, from what they hold in `scope`. The frame is pushed by `flowHead`.
 */
export const flowBegin = (ctx: CheckContext, stmt: Node, scope: Scope, kind: string): LoopFlow => {
  const f = new LoopFlow(stmt, kind, scope, ctx.sink.count())
  const scan = new FlowScan()
  flowScanNode(stmt, false, scan)
  if (scan.bail) {
    f.status = "bail"
    return f
  }
  f.declared = scan.declared
  f.redeclared = scan.redeclared
  f.consts = scan.consts
  // Every variable the loop names is tracked, the ones it only tests as much
  // as the ones it writes: a test in the body narrows what reaches a `break`,
  // and a `while`'s condition what leaves.
  for (const name of scan.mentioned) {
    const local = scope.lookup(name)
    if (local === null || scan.disq.indexOf(name) >= 0 || scan.declared.indexOf(name) >= 0) {
      continue
    }
    const base = ctx.table.stripNull(local.type)
    if (ctx.table.isUnion(base)) {
      const variants = ctx.table.variantsOf(base)
      const domain = flowValuesOf(ctx, ctx.table.tagEnumOf(base))
      const tagAt = flowTagsAt(ctx, base, domain)
      if (variants.length > 0 && variants.length === tagAt.length) {
        flowTrack(f, local, variants, domain, tagAt, ctx.table.isNullable(local.type))
      }
    } else if (ctx.table.isEnum(local.type)) {
      flowTrackEnum(ctx, f, local)
    }
  }
  f.plain = f.locals.length
  flowTrackPaths(ctx, f, scan)
  if (f.plain < f.locals.length) {
    flowListKeys(f)
    f.loose = f.full.map((_word) => 0)
  }
  if (f.locals.length === 0) {
    return f
  }
  const before = flowRead(ctx, f, scope)
  flowFixpoint(ctx, f, before)
  if (f.status !== "bail") {
    f.status = "ok"
    f.active = true
  }
  return f
}

/**
 * At the loop's head, once the checker has widened it: narrow `target` to
 * what the pass found reaches the head, within what the checker's widening
 * left in `widenFrom`, and push the frame the body's `break` and `continue`
 * report to.
 */
export const flowHead = (ctx: CheckContext, f: LoopFlow, widenFrom: Scope, target: Scope): void => {
  if (f.active) {
    f.widened = flowJoin(f, flowRead(ctx, f, widenFrom), f.loose)
    const imposed = flowMeet(f.entry, f.widened)
    f.imposed = flowDead(imposed) ? flowCopy(f.widened) : imposed
    flowImpose(ctx, f, target, f.imposed)
  }
  ctx.flowFrames.push(f)
}

const flowTop = (ctx: CheckContext): LoopFlow | null => {
  if (ctx.flowFrames.length === 0) {
    return null
  }
  return ctx.flowFrames[ctx.flowFrames.length - 1]
}

/** A `break` of the innermost loop, in `scope`. */
export const flowNoteBreak = (ctx: CheckContext, scope: Scope): void => {
  const f = flowTop(ctx)
  if (f !== null && f.active) {
    f.realBreaks = flowJoin(f, f.realBreaks, flowRead(ctx, f, scope))
  }
}

/** A way back to the innermost loop's head, a `continue` or the body's end, in `scope`. */
export const flowNoteBack = (ctx: CheckContext, scope: Scope): void => {
  const f = flowTop(ctx)
  if (f !== null && f.active) {
    f.realBack = flowJoin(f, f.realBack, flowRead(ctx, f, scope))
  }
}

const flowFail = (ctx: CheckContext, f: LoopFlow, what: string): void => {
  process.exit(
    internalErrorFor(
      `loop-flow: the checker found ${what} outside the fixpoint of the ${f.kind} loop at ${ctx.source.path}@${f.stmt.start}`,
      ctx.table.json
    )
  )
}

/** A `do` loop's condition, about to be read in `scope`: what the body's end and continues leave. */
export const flowDoCondition = (ctx: CheckContext, f: LoopFlow, scope: Scope): void => {
  if (!f.active) {
    return
  }
  if (ctx.sink.count() === f.errors && !flowWithin(f.realBack, f.join)) {
    flowFail(ctx, f, "a state at the end of the body")
  }
  flowImpose(ctx, f, scope, flowMeet(f.join, f.widened))
}

const flowForUpdated = (f: LoopFlow): boolean =>
  f.kind === "for" && f.stmt.children[2].kind !== NodeKind.Empty

/**
 * A `for`'s update, about to be read in `scope` once the body is checked:
 * what the body's end and continues leave, which is what reaches it.
 */
export const flowForUpdate = (ctx: CheckContext, f: LoopFlow, scope: Scope): void => {
  if (!f.active) {
    return
  }
  if (ctx.sink.count() === f.errors && !flowWithin(f.realBack, f.join)) {
    flowFail(ctx, f, "a state at the end of the body")
  }
  flowImpose(ctx, f, scope, flowMeet(f.join, f.widened))
}

/**
 * A `for`'s update, read in `scope`: what it leaves goes back to the head,
 * so it must lie within what the pass imposed there.
 */
export const flowUpdated = (ctx: CheckContext, f: LoopFlow, scope: Scope): void => {
  if (!f.active || flowDead(flowMeet(f.join, f.widened)) || ctx.sink.count() > f.errors) {
    return
  }
  if (!flowWithin(flowRead(ctx, f, scope), f.imposed)) {
    flowFail(ctx, f, "a state after the update")
  }
}

/** After the loop, once the checker has put back its widening: narrow `scope` to what leaves the loop. */
export const flowEnd = (ctx: CheckContext, f: LoopFlow, scope: Scope): void => {
  const top = flowTop(ctx)
  if (top !== null && top === f) {
    ctx.flowFrames.pop()
  }
  if (f.active) {
    if (ctx.sink.count() > f.errors) {
      flowImpose(ctx, f, scope, f.widened)
    } else {
      if (f.kind !== "do" && !flowForUpdated(f) && !flowWithin(f.realBack, f.imposed)) {
        flowFail(ctx, f, "a state at a way back to the head")
      }
      if (!flowWithin(f.realBreaks, f.breaks)) {
        flowFail(ctx, f, "a state at a `break`")
      }
      const after = flowMeet(f.after, f.widened)
      if (!flowDead(after)) {
        flowImpose(ctx, f, scope, after)
      }
    }
  }
}
