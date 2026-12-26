/**
 * WP99 D10: a handle opened from another is tied to it. `new VertexBuffer(g, 8)`
 * keeps what it took from `g`, so it has to close before `g` does, and a close
 * run after its lender's is a use of freed native state.
 *
 * The tie is read off the call and nothing else: a handle a `new` or a
 * function opens is tied to every handle that call is lent, whatever the body
 * does with it. No body is summarised, so the answer cannot depend on the
 * order functions and modules are checked in, and recursion needs no
 * fixpoint. A handle moved into the one being built carries its own ties along.
 *
 * `handleFindings` has already confined every handle to three destinations and
 * every lender to a name, and this pass runs only once it is satisfied. That
 * settles most of the rule: nothing else can store, capture or rename a handle,
 * and a `using` initialiser names only handles in scope, which close later.
 * What is left is walked here: a `return`, which outlives every `using` of its
 * function; an owned field, which outlives every `using` of its constructor and
 * every field declared after it, since fields close in the reverse of their
 * order; and a pointer or an object that carries what it took from a lender out
 * of the lender's block, or round a loop, to where a `using` opens from it. An
 * object in a field of a handle is one of these: the handle outlives the lender.
 * That last one is followed through one body, and not across a call.
 */

import { isAssignmentOperator, unwrapParens } from "../../codegen/util"
import { FLAG_USING, Node, NodeKind } from "../../syntax/nodes"
import {
  CheckedProgram,
  FunctionSig,
  OwnedField,
  ROLE_CONSTRUCTOR,
  ROLE_FUNCTION,
  STRUCT_CLASS,
  StructInfo,
} from "../../checker/program"
import { isNativePointer } from "../../checker/structs"
import { Local, sourceLocal, STORAGE_PARAM } from "../../checker/symbols"
import { isNumeric, T_BOOL, T_STRING, T_VOID, TypeTable } from "../../checker/types"
import {
  fieldTaking,
  HandleFinding,
  handleOf,
  namesHandle,
  ownsArgument,
  signatureHandle,
  thisField,
} from "./handles"

const tieMessage = (child: string, lender: string, closes: string): string =>
  `A \`${child}\` opened from \`${lender}\` cannot outlive it, and here it would: ${closes}. Open both in one block, borrow the lender as a parameter, or move both into one handle class that declares the lender's field first`

/** A `using` binding, with the block that closes it and its declarator. */
class Opened {
  local: Local
  block: Node
  decl: Node

  constructor(local: Local, block: Node, decl: Node) {
    this.local = local
    this.block = block
    this.decl = decl
  }
}

/** A `const`, a `let` or a `using` that may point into a handle, and where it is declared. */
class Holder {
  local: Local
  /** The objects it may be: those that may be one another, or hold one another, share a group. */
  group: i32
  start: i32

  constructor(local: Local, group: i32, start: i32) {
    this.local = local
    this.group = group
    this.start = start
  }
}

/** A handle the names of a group may point into, by an expression that names it. */
class Tie {
  lender: Node
  group: i32
  /** Where the first name the pointer went through is declared: it lasts from there on. */
  since: i32
  /** The `using` that opened the lender, or `null` when the body has none for it. */
  opened: Opened | null

  constructor(lender: Node, group: i32, since: i32, opened: Opened | null) {
    this.lender = lender
    this.group = group
    this.since = since
    this.opened = opened
  }
}

/**
 * What an expression may point into: the handles it names, and the groups of
 * the objects it names, whose own ties stay with the group and are not copied
 * here, as a body may hold as many as it has lines.
 */
class Reach {
  ties: Tie[]
  groups: i32[]

  constructor() {
    this.ties = []
    this.groups = []
  }
}

/**
 * The group of every object that is no `const`, `let` or `using` of the body: a
 * parameter, a module constant, `this`. Any of them may be another.
 */
const SHARED: i32 = 0

/** One body, and what the walk has met in it. */
class TieWalk {
  program: CheckedProgram
  table: TypeTable
  out: HandleFinding[]
  body: Node
  /** The handle class being built, or `null` in a function that returns one. */
  built: StructInfo | null
  /** In a constructor, the index in `built.owned` of the field being written. */
  field: i32
  /** Where the `using` being checked is declared, or -1 for a handle that leaves the body. */
  bound: i32
  opened: Opened[]
  /** The loop bodies, whose next pass may find what the last one left. */
  repeats: Node[]
  holders: Holder[]
  ties: Tie[]
  /** Whether the pass under way learned anything. */
  grew: boolean

  constructor(
    program: CheckedProgram,
    table: TypeTable,
    out: HandleFinding[],
    body: Node,
    built: StructInfo | null
  ) {
    this.program = program
    this.table = table
    this.out = out
    this.body = body
    this.built = built
    this.field = -1
    this.bound = -1
    this.opened = []
    this.repeats = []
    this.holders = []
    this.ties = []
    this.grew = false
  }

  localOf(node: Node): Local | null {
    return sourceLocal(this.program.nodeLocals[node.id])
  }

  handleAt(node: Node): StructInfo | null {
    return handleOf(this.program, this.table, this.program.nodeTypes[unwrapParens(node).id])
  }
}

/** The index in `info.owned` of the field a constructor moves its parameter `name` into, or -1. */
const fieldTakingName = (info: StructInfo, name: string): i32 => {
  const ctor = info.ctor
  if (ctor === null) {
    return -1
  }
  let index = 0
  for (const param of ctor.decl.children[0].children) {
    if (param.children[0].text === name) {
      return fieldTaking(info, index)
    }
    index = index + 1
  }
  return -1
}

const ownerFieldNamed = (info: StructInfo, name: string): i32 => {
  let at = 0
  for (const owned of info.owned) {
    if (owned.name === name) {
      return at
    }
    at = at + 1
  }
  return -1
}

/** Why field `at` of the object being built closes before the one being written, or `""` when it closes after. */
const fieldCloses = (walk: TieWalk, info: StructInfo, at: i32): string => {
  if (at < walk.field || at >= info.owned.length) {
    return ""
  }
  const name = info.owned[at].name
  let line = walk.program.source.lineOf(info.decl.start)
  for (const member of info.decl.children[3].children) {
    if (member.kind === NodeKind.Field && member.children[0].text === name) {
      line = walk.program.source.lineOf(member.start)
    }
  }
  return `fields close in the reverse of their declaration order, so \`${name}\` on line ${line} closes first`
}

/** Whether `region` spans the source position `at`. */
const spans = (region: Node, at: i32): boolean => region.start <= at && at < region.end

/**
 * Whether the `using` being checked may open from `opened` once that has
 * closed, through a pointer that lasts from `since` on. It may when the block
 * of `opened` ends first, and when a loop runs both again while the pointer
 * stays. No arrow opens a `using`, so a body runs in the order it is written
 * but for its loops.
 */
const closedByThen = (walk: TieWalk, opened: Opened, since: i32): boolean => {
  if (opened.decl.start < walk.bound && !spans(opened.block, walk.bound)) {
    return true
  }
  return walk.repeats.some(
    (repeat) => spans(repeat, walk.bound) && !spans(repeat, since) && spans(repeat, opened.decl.start)
  )
}

/**
 * Why the lender of `tie`, named by `root`, closes before the handle does, or
 * `""` when it closes after. The pointer into it lasts from `since` on.
 */
const lenderCloses = (walk: TieWalk, tie: Tie, root: Node, since: i32): string => {
  const info = walk.built
  const local = walk.localOf(root)
  const leaves = walk.bound < 0
  if (root.kind === NodeKind.This) {
    return info === null || !leaves
      ? ""
      : fieldCloses(walk, info, ownerFieldNamed(info, thisField(tie.lender)))
  }
  if (local !== null && local.storage === STORAGE_PARAM) {
    // A lent parameter outlives the call, and the caller ties what the call
    // gives back to it. One a constructor takes is a field from then on.
    const at = info === null ? -1 : fieldTakingName(info, root.text)
    return info === null || at < 0 || !leaves ? "" : fieldCloses(walk, info, at)
  }
  // Every other name is a `using` binding of this body, and none outlives it.
  // One the walk did not meet is refused too, as closed where the body ends.
  const opened = tie.opened
  if (opened !== null && !leaves && !closedByThen(walk, opened, since)) {
    return ""
  }
  const block = opened === null ? walk.body : opened.block
  return `\`${root.text}\` closes at the end of its block, on line ${walk.program.source.lineOf(block.end - 1)}`
}

/** The lender as the message names it: `g`, `rig.gpu` or `this.par`. */
const lenderName = (lender: Node): string => {
  const at = unwrapParens(lender)
  if (at.kind === NodeKind.Member) {
    return `${lenderName(at.children[0])}.${at.text}`
  }
  return at.kind === NodeKind.This ? "this" : at.text
}

/** The name a chain of fields starts from: `rig` in `rig.gpu`. */
const rootOf = (node: Node): Node => {
  let root = unwrapParens(node)
  while (root.kind === NodeKind.Member) {
    root = unwrapParens(root.children[0])
  }
  return root
}

/** Checks the tie of a `child`, opened at `opened`, to the handle `tie.lender` names, through a pointer that lasts from `since` on. */
const checkLender = (walk: TieWalk, tie: Tie, since: i32, opened: Node, child: string): void => {
  const bare = unwrapParens(tie.lender)
  // A `null` lent to a nullable parameter is no handle.
  if (bare.kind === NodeKind.Null) {
    return
  }
  const closes = lenderCloses(walk, tie, rootOf(bare), since)
  if (closes === "") {
    return
  }
  const message = tieMessage(child, lenderName(bare), closes)
  for (const finding of walk.out) {
    // One handle reached by two names is one mistake.
    if (finding.node === opened && finding.message === message) {
      return
    }
  }
  walk.out.push(new HandleFinding(opened, message))
}

/**
 * Whether a value of `type` may be a handle, a pointer or an object with one
 * inside. A number, a boolean, an enum or a string, which is copied, is none,
 * and an array or a class is what it is made of. Everything else may be: an
 * interface is whatever class implements it, and a function holds what it
 * captured. `seen` is each class already asked about, which may name itself.
 */
const mayPoint = (walk: TieWalk, type: i32, seen: i32[]): boolean => {
  const table = walk.table
  const bare = type < 0 ? type : table.stripNull(type)
  if (
    bare < 0 ||
    bare === T_BOOL ||
    bare === T_VOID ||
    bare === T_STRING ||
    isNumeric(bare) ||
    table.isRanged(bare) ||
    table.isEnum(bare) ||
    seen.indexOf(bare) >= 0
  ) {
    return false
  }
  if (table.isArray(bare)) {
    return mayPoint(walk, table.refOf(bare), seen)
  }
  const info = walk.program.structByType(bare)
  if (
    info === null ||
    info.handle ||
    info.kind !== STRUCT_CLASS ||
    isNativePointer(table, bare) ||
    handleOf(walk.program, table, bare) !== null
  ) {
    return true
  }
  seen.push(bare)
  return info.fields.some((field) => mayPoint(walk, field.type, seen))
}

/**
 * Whether `type` is that of an object a pointer can be put in, or of a handle
 * that keeps such an object in a field; a pointer is neither. The handles a
 * handle owns are asked in turn, and none owns itself (`handleFindings`).
 */
const holdsPointers = (walk: TieWalk, type: i32): boolean => {
  const handle = handleOf(walk.program, walk.table, type)
  if (handle !== null) {
    return handle.fields.some((field) => holdsPointers(walk, field.type))
  }
  return mayPoint(walk, type, []) && !isNativePointer(walk.table, type)
}

const tieHolderOf = (walk: TieWalk, local: Local | null): Holder | null => {
  for (const holder of walk.holders) {
    if (local !== null && holder.local === local) {
      return holder
    }
  }
  return null
}

/** The group of the object, or of the handle that keeps one, whose name `node` is. */
const groupNamed = (walk: TieWalk, node: Node): i32 => {
  const holder = tieHolderOf(walk, walk.localOf(node))
  return holder === null ? SHARED : holder.group
}

const openedOf = (walk: TieWalk, local: Local | null): Opened | null => {
  for (const opened of walk.opened) {
    if (local !== null && opened.local === local) {
      return opened
    }
  }
  return null
}

const addTie = (into: Reach, lender: Node, since: i32, opened: Opened | null): void => {
  for (const known of into.ties) {
    if (known.lender === lender) {
      known.since = Math.min(since, known.since)
      return
    }
  }
  into.ties.push(new Tie(lender, SHARED, since, opened))
}

const addGroup = (into: Reach, group: i32): void => {
  if (into.groups.indexOf(group) < 0) {
    into.groups.push(group)
  }
}

/** Where the first name of `group` is declared: what any of them points into lasts from there on. */
const groupSince = (walk: TieWalk, group: i32): i32 => {
  let since = group === SHARED ? 0 : walk.body.end
  for (const holder of walk.holders) {
    since = holder.group === group && holder.start < since ? holder.start : since
  }
  return since
}

/** Adds to `into` what the names of `group` may point into. */
const reachGroup = (walk: TieWalk, group: i32, into: Reach): void => {
  const since = groupSince(walk, group)
  for (const tie of walk.ties) {
    if (tie.group === group) {
      addTie(into, tie.lender, Math.min(tie.since, since), tie.opened)
    }
  }
}

/** Whether `call` names the function it calls, rather than a method of an object or a function's value. */
const isNamedCall = (walk: TieWalk, call: Node): boolean =>
  call.children[0].kind === NodeKind.Ident && walk.program.nodeCallees[call.id] !== null

/** Whether `node` is an owned field of the object being built. */
const ownsField = (walk: TieWalk, node: Node): boolean => {
  const info = walk.built
  return info !== null && ownerFieldNamed(info, thisField(node)) >= 0
}

/**
 * Adds to `into` every handle the value of `node` may point into: each one it
 * names, and each one a pointer or an object it names was made from. A number
 * read from a handle is no pointer, so nothing under one is a lender. A node
 * that is no value has no type, -1, and may still have one under it.
 */
const reach = (walk: TieWalk, node: Node, into: Reach): void => {
  const type = walk.program.nodeTypes[node.id]
  if (type >= 0 && !mayPoint(walk, type, [])) {
    return
  }
  const lent = walk.handleAt(node) !== null && node.kind !== NodeKind.New && node.kind !== NodeKind.Call
  if (lent || ownsField(walk, node)) {
    // A handle by its name, or an owned field of the object being built, which
    // closes in its own turn. What either keeps in an object comes with it.
    const root = rootOf(node)
    addTie(into, node, node.start, openedOf(walk, walk.localOf(root)))
    if (holdsPointers(walk, type)) {
      addGroup(into, groupNamed(walk, root))
    }
    return
  }
  if (node.kind === NodeKind.This) {
    addGroup(into, SHARED)
  } else if (node.kind === NodeKind.Ident && type >= 0) {
    if (holdsPointers(walk, type)) {
      addGroup(into, groupNamed(walk, node))
    } else {
      reachGroup(walk, groupNamed(walk, node), into)
    }
  }
  // The name a call or a `new` is of holds nothing, unless it is a function's value.
  const named = node.kind === NodeKind.New || (node.kind === NodeKind.Call && isNamedCall(walk, node))
  let first = named
  for (const child of node.children) {
    if (!first) {
      reach(walk, child, into)
    }
    first = false
  }
}

/** Records that the names of `group` may point into what `from` does. */
const tieGroup = (walk: TieWalk, group: i32, from: Reach): void => {
  for (const tie of from.ties) {
    let known = false
    for (const old of walk.ties) {
      if (old.group === group && old.lender === tie.lender) {
        known = true
        if (tie.since < old.since) {
          old.since = tie.since
          walk.grew = true
        }
      }
    }
    if (!known) {
      walk.ties.push(new Tie(tie.lender, group, tie.since, tie.opened))
      walk.grew = true
    }
  }
}

/** Makes one group of the objects `from` names, `SHARED` when that is among them, tied to each handle it names. */
const joinGroups = (walk: TieWalk, from: Reach): void => {
  let into = -1
  for (const group of from.groups) {
    into = into < 0 || group < into ? group : into
  }
  if (into < 0) {
    return
  }
  for (const holder of walk.holders) {
    if (holder.group !== into && from.groups.indexOf(holder.group) >= 0) {
      holder.group = into
      walk.grew = true
    }
  }
  for (const tie of walk.ties) {
    if (from.groups.indexOf(tie.group) >= 0) {
      tie.group = into
    }
  }
  tieGroup(walk, into, from)
}

/**
 * Ties the pointer, the object or the handle `local` to what `value` may point
 * into. An object is then one of those `value` names, and so is what a handle
 * keeps in a field.
 */
const tieBinding = (walk: TieWalk, local: Local, value: Node): void => {
  const from = new Reach()
  reach(walk, value, from)
  const holder = tieHolderOf(walk, local)
  const group = holder === null ? SHARED : holder.group
  if (holdsPointers(walk, local.type)) {
    addGroup(from, group)
    joinGroups(walk, from)
    return
  }
  // A pointer is no object, so it takes the ties of those it was read from.
  for (const object of from.groups) {
    reachGroup(walk, object, from)
  }
  tieGroup(walk, group, from)
}

/**
 * Ties the objects among `nodes` to every handle among them, and to one
 * another: a call may store any of what it is given in any other, and an
 * assignment stores its value in what its target names.
 */
const tieTogether = (walk: TieWalk, nodes: Node[]): void => {
  const from = new Reach()
  for (const node of nodes) {
    reach(walk, node, from)
  }
  joinGroups(walk, from)
}

/** Ties what one declarator binds to `value`, which is its initialiser, or what a `for...of` runs over. */
const noteDeclarator = (walk: TieWalk, decl: Node, value: Node, first: boolean): void => {
  const local = walk.localOf(decl)
  if (local === null || !mayPoint(walk, local.type, [])) {
    return
  }
  if (first) {
    walk.holders.push(new Holder(local, walk.holders.length + 1, decl.start))
  }
  tieBinding(walk, local, value)
}

/** Whether `type` is a handle that keeps an object in a field, which another handle can be opened from. */
const keepsObject = (walk: TieWalk, type: i32): boolean =>
  handleOf(walk.program, walk.table, type) !== null && holdsPointers(walk, type)

/** Notes the part of a loop `node` that runs on each pass: the names its head declares last through all of them. */
const noteRepeat = (walk: TieWalk, node: Node): void => {
  if (node.kind === NodeKind.For) {
    walk.repeats.push(node.children[3])
  } else if (node.kind === NodeKind.ForOf) {
    walk.repeats.push(node.children[2])
  } else if (node.kind === NodeKind.While || node.kind === NodeKind.Do) {
    walk.repeats.push(node)
  }
}

/**
 * One pass over a body that notes each `using` with the block that closes it,
 * and what each pointer and object of the body may point into. `block` is the
 * innermost block around `node`.
 */
const noteTies = (walk: TieWalk, node: Node, block: Node, first: boolean): void => {
  if (node.kind === NodeKind.Var) {
    for (const decl of node.children[0].children) {
      const local = walk.localOf(decl)
      const closes = (node.flags & FLAG_USING) !== 0
      if (closes && first && local !== null) {
        walk.opened.push(new Opened(local, block, decl))
      }
      if (!closes || (local !== null && keepsObject(walk, local.type))) {
        noteDeclarator(walk, decl, decl.children[2], first)
      }
    }
  } else if (node.kind === NodeKind.ForOf && node.children[0].kind === NodeKind.Var) {
    for (const decl of node.children[0].children[0].children) {
      noteDeclarator(walk, decl, node.children[1], first)
    }
  } else if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    const target = unwrapParens(node.children[0])
    const local: Local | null = target.kind === NodeKind.Ident ? walk.localOf(target) : null
    if (local !== null) {
      tieBinding(walk, local, node.children[1])
    } else if (!ownsField(walk, target)) {
      tieTogether(walk, node.children)
    }
  } else if (node.kind === NodeKind.New) {
    tieTogether(walk, node.children[2].children)
  } else if (node.kind === NodeKind.Call) {
    tieTogether(walk, isNamedCall(walk, node) ? node.children[1].children : node.children)
  }
  if (first) {
    noteRepeat(walk, node)
  }
  const inside = node.kind === NodeKind.Block ? node : block
  for (const child of node.children) {
    noteTies(walk, child, inside, first)
  }
}

/**
 * Settles what every pointer of the body may point into before a tie is read
 * from one: passes until one adds nothing, so a write in a loop, or after the
 * read it reaches, counts as much as one before it. A pass that adds nothing
 * comes, since the handles and the names a body holds are finitely many.
 */
const settleTies = (walk: TieWalk): void => {
  noteTies(walk, walk.body, walk.body, true)
  walk.grew = true
  while (walk.grew) {
    walk.grew = false
    noteTies(walk, walk.body, walk.body, false)
  }
}

/** Checks the ties of a `cls`, opened at `opened`, to every handle the lent argument or native write `value` may point into. */
const checkLenders = (walk: TieWalk, value: Node, opened: Node, cls: string): void => {
  const from = new Reach()
  reach(walk, value, from)
  for (const tie of from.ties) {
    checkLender(walk, tie, tie.since, opened, cls)
  }
  for (const group of from.groups) {
    const since = groupSince(walk, group)
    for (const tie of walk.ties) {
      if (tie.group === group) {
        checkLender(walk, tie, Math.min(tie.since, since), opened, cls)
      }
    }
  }
}

/**
 * Checks every tie of the handle `value` opens, which is about to outlive the
 * body: through parentheses, the arms of a conditional, an `Ok(...)`, and the
 * `.expect(...)` or `.orReturn()` that unwraps a `Result`, down to the calls
 * that open one.
 */
const checkOpened = (walk: TieWalk, value: Node): void => {
  const at = unwrapParens(value)
  if (at.kind === NodeKind.Conditional) {
    checkOpened(walk, at.children[1])
    checkOpened(walk, at.children[2])
    return
  }
  const opens = signatureHandle(walk.program, walk.table, walk.program.nodeTypes[at.id])
  if (opens === null) {
    return
  }
  if (at.kind === NodeKind.New) {
    let index = 0
    for (const arg of at.children[2].children) {
      if (ownsArgument(opens, index)) {
        checkOpened(walk, arg)
      } else {
        checkLenders(walk, arg, at, opens.name)
      }
      index = index + 1
    }
    return
  }
  if (at.kind !== NodeKind.Call) {
    return
  }
  const callee = at.children[0]
  const builtin = walk.program.nodeCallees[at.id] === null
  if (builtin && callee.kind === NodeKind.Member) {
    // `.expect(...)` or `.orReturn()` gives on what its `Result` holds.
    checkOpened(walk, callee.children[0])
    return
  }
  for (const arg of at.children[1].children) {
    if (builtin) {
      // `Ok(...)`; an `Err(...)` holds no handle.
      checkOpened(walk, arg)
    } else {
      checkLenders(walk, arg, at, opens.name)
    }
  }
}

/** Checks each `return` under `node`. */
const checkReturns = (walk: TieWalk, node: Node): void => {
  if (node.kind === NodeKind.Arrow || node.kind === NodeKind.FunctionDecl) {
    return
  }
  for (const child of node.children) {
    if (node.kind === NodeKind.Return) {
      checkOpened(walk, child)
    }
    checkReturns(walk, child)
  }
}

/** Checks each write of an owned field, which only a statement at the top of the constructor may be. */
const checkWrites = (walk: TieWalk, info: StructInfo): void => {
  for (const stmt of walk.body.children) {
    const assign = stmt.kind === NodeKind.ExprStmt ? unwrapParens(stmt.children[0]) : stmt
    if (assign.kind !== NodeKind.Binary || assign.text !== "=") {
      continue
    }
    const at = ownerFieldNamed(info, thisField(assign.children[0]))
    if (at < 0 || at >= info.owned.length) {
      continue
    }
    const owned: OwnedField = info.owned[at]
    const value = assign.children[1]
    walk.field = at
    if (owned.child === null) {
      checkLenders(walk, value, value, info.name)
    } else {
      checkOpened(walk, value)
    }
  }
}

/** Checks what each `using` of the body opens. */
const checkUsings = (walk: TieWalk): void => {
  for (const opened of walk.opened) {
    walk.bound = opened.decl.start
    checkOpened(walk, opened.decl.children[2])
  }
  walk.bound = -1
}

const hasUsing = (node: Node): boolean =>
  (node.kind === NodeKind.Var && (node.flags & FLAG_USING) !== 0) ||
  node.children.some((child) => hasUsing(child))

/** Whether `sig` gives a handle that outlives its body: a function that returns one, or a handle class's constructor. */
const buildsHandle = (program: CheckedProgram, table: TypeTable, sig: FunctionSig): boolean => {
  const owner = sig.owner
  if (sig.role === ROLE_CONSTRUCTOR) {
    return owner !== null && owner.handle
  }
  return sig.role === ROLE_FUNCTION && signatureHandle(program, table, sig.returnType) !== null
}

/**
 * Every handle of `program` that would close after one it was opened from.
 * Run over a module `handleFindings` found nothing in. A generic body gives no
 * handle back but may hold a `using`, so each instance is walked over its own
 * tables, and `checkLender` keeps a finding once.
 */
export const handleTies = (program: CheckedProgram, table: TypeTable): HandleFinding[] => {
  const out: HandleFinding[] = []
  if (!namesHandle(program)) {
    return out
  }
  for (const sig of program.functions) {
    const body = sig.body()
    // A concise body opens no `using`, so its lenders are all parameters.
    if (body === null || body.kind !== NodeKind.Block || sig.lifted || !sig.definedIn(program.source)) {
      continue
    }
    const builds = buildsHandle(program, table, sig)
    if (!builds && !hasUsing(body)) {
      continue
    }
    const instance = sig.instance
    if (instance !== null) {
      program.enterInstance(instance)
    }
    const built: StructInfo | null = builds && sig.role === ROLE_CONSTRUCTOR ? sig.owner : null
    const walk = new TieWalk(program, table, out, body, built)
    settleTies(walk)
    checkUsings(walk)
    if (built !== null) {
      checkWrites(walk, built)
    } else if (builds) {
      checkReturns(walk, body)
    }
    if (instance !== null) {
      program.leaveInstance()
    }
  }
  return out
}
