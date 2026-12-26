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
 * settles most of the rule: a `using` initialiser names only handles that are
 * already in scope, so its lender closes later, and nothing else can store,
 * capture or rename one. Two destinations are left, and they are what is
 * walked here: a `return`, which outlives every `using` of its function, and
 * an owned field, which outlives every `using` of its constructor and every
 * field declared after it, since fields close in the reverse of their order.
 */

import { isAssignmentOperator, unwrapParens } from "../../codegen/util"
import { FLAG_USING, Node, NodeKind } from "../../syntax/nodes"
import {
  CheckedProgram,
  FunctionSig,
  OwnedField,
  ROLE_CONSTRUCTOR,
  ROLE_FUNCTION,
  StructInfo,
} from "../../checker/program"
import { Local, sourceLocal, STORAGE_PARAM } from "../../checker/symbols"
import { isNumeric, T_BOOL, T_CPTR, T_STRING, T_VOID, TypeTable } from "../../checker/types"
import { HandleFinding, handleOf, namesHandle, ownsArgument, signatureHandle, thisField } from "./handles"

const tieMessage = (child: string, lender: string, closes: string): string =>
  `A \`${child}\` opened from \`${lender}\` cannot outlive it, and here it would: ${closes}. Open both in one block, borrow the lender as a parameter, or move both into one handle class that declares the lender's field first`

/** One factory's or one constructor's body, and what the walk has met in it. */
class TieWalk {
  program: CheckedProgram
  table: TypeTable
  out: HandleFinding[]
  body: Node
  /** The handle class being built, or `null` in a function that returns one. */
  built: StructInfo | null
  /** In a constructor, the index in `built.owned` of the field being written. */
  field: i32
  /** Each `using` binding met so far, and the block that closes it. */
  bindings: Local[]
  blocks: Node[]
  /** Each local that may point into a handle, paired with a name for that handle. */
  pointers: Local[]
  pointerLenders: Node[]
  /** The handles any object of the body may hold a pointer into: objects alias, so they share one list. */
  heldLenders: Node[]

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
    this.bindings = []
    this.blocks = []
    this.pointers = []
    this.pointerLenders = []
    this.heldLenders = []
  }

  localOf(node: Node): Local | null {
    return sourceLocal(this.program.nodeLocals[node.id])
  }

  handleAt(node: Node): StructInfo | null {
    return handleOf(this.program, this.table, this.program.nodeTypes[unwrapParens(node).id])
  }
}

/** The index in `info.owned` of the field a constructor moves its parameter `name` into, or -1. */
const fieldTaking = (info: StructInfo, name: string): i32 => {
  const ctor = info.ctor
  if (ctor === null) {
    return -1
  }
  const params = ctor.decl.children[0].children
  let at = 0
  for (const owned of info.owned) {
    for (let i = 0; i < params.length; i++) {
      if (owned.child !== null && owned.sink === i && params[i].children[0].text === name) {
        return at
      }
    }
    at = at + 1
  }
  return -1
}

const fieldNamed = (info: StructInfo, name: string): i32 => {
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

/** Why the lender named by `root` closes before the handle does, or `""` when it closes after. */
const lenderCloses = (walk: TieWalk, lender: Node, root: Node): string => {
  const info = walk.built
  const local = walk.localOf(root)
  if (info !== null && root.kind === NodeKind.This) {
    return fieldCloses(walk, info, fieldNamed(info, thisField(lender)))
  }
  if (local !== null && local.storage === STORAGE_PARAM) {
    // A lent parameter outlives the call, and the caller ties what the call
    // gives back to it. One a constructor takes is a field from then on.
    const at = info === null ? -1 : fieldTaking(info, root.text)
    return info === null || at < 0 ? "" : fieldCloses(walk, info, at)
  }
  // Every other name is a `using` binding of this body, and none outlives it.
  // One the walk did not meet is refused too, as closed where the body ends.
  let block = walk.body
  for (let i = 0; i < walk.bindings.length && i < walk.blocks.length; i++) {
    if (local !== null && walk.bindings[i] === local) {
      block = walk.blocks[i]
    }
  }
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

/** Checks the tie of a `child`, opened at `opened`, to the handle `lender` names. */
const checkLender = (walk: TieWalk, lender: Node, opened: Node, child: string): void => {
  const bare = unwrapParens(lender)
  // A `null` lent to a nullable parameter is no handle.
  if (bare.kind === NodeKind.Null) {
    return
  }
  let root = bare
  while (root.kind === NodeKind.Member) {
    root = unwrapParens(root.children[0])
  }
  const closes = lenderCloses(walk, bare, root)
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

/** Whether a value of `type` is one C can hand back a pointer in: a `CPtr`, an opaque class or a `HostHandle`, perhaps null. */
const isNativePointer = (table: TypeTable, type: i32): boolean => {
  const bare = table.stripNull(type)
  return bare === T_CPTR || table.isOpaque(bare) || table.isHostHandle(bare)
}

/**
 * Whether a value of `type` can hold no pointer: a number, a boolean, an enum
 * or a string, which is copied. A node that is no value has no type, -1, and
 * may still have one under it.
 */
const holdsNoPointer = (table: TypeTable, type: i32): boolean =>
  type >= 0 &&
  (type === T_BOOL ||
    type === T_VOID ||
    table.stripNull(type) === T_STRING ||
    isNumeric(type) ||
    table.isRanged(type) ||
    table.isEnum(type))

/** Whether `node` is a value that may hold a pointer inside it: a C struct a program fills in, or any other object that is no handle. */
const holdsPointers = (walk: TieWalk, node: Node): boolean => {
  const type = walk.program.nodeTypes[node.id]
  return (
    type >= 0 &&
    !holdsNoPointer(walk.table, type) &&
    !isNativePointer(walk.table, type) &&
    walk.handleAt(node) === null
  )
}

const addLender = (into: Node[], lender: Node): void => {
  for (const known of into) {
    if (known === lender) {
      return
    }
  }
  into.push(lender)
}

/**
 * Adds to `into` every handle the value of `node` may point into: each one it
 * names, and each one a pointer or an object it names was made from. A number
 * read from a handle is no pointer, so nothing under one is a lender.
 */
const collectLenders = (walk: TieWalk, node: Node, into: Node[]): void => {
  if (holdsNoPointer(walk.table, walk.program.nodeTypes[node.id])) {
    return
  }
  const info = walk.built
  if (info !== null && fieldNamed(info, thisField(node)) >= 0) {
    // An owned field of the object being built, which closes in its own turn.
    addLender(into, node)
    return
  }
  if (walk.handleAt(node) !== null && node.kind !== NodeKind.New && node.kind !== NodeKind.Call) {
    addLender(into, node)
    return
  }
  if (node.kind === NodeKind.Ident) {
    const local = walk.localOf(node)
    for (let i = 0; i < walk.pointers.length && i < walk.pointerLenders.length; i++) {
      if (local !== null && walk.pointers[i] === local) {
        addLender(into, walk.pointerLenders[i])
      }
    }
    if (holdsPointers(walk, node)) {
      for (const lender of walk.heldLenders) {
        addLender(into, lender)
      }
    }
  }
  for (const child of node.children) {
    collectLenders(walk, child, into)
  }
}

/** Records that the pointer `local` may point into every handle `value` does. */
const tiePointer = (walk: TieWalk, local: Local, value: Node): void => {
  const lenders: Node[] = []
  collectLenders(walk, value, lenders)
  for (const lender of lenders) {
    let known = false
    for (let i = 0; i < walk.pointers.length && i < walk.pointerLenders.length; i++) {
      known = known || (walk.pointers[i] === local && walk.pointerLenders[i] === lender)
    }
    if (!known) {
      walk.pointers.push(local)
      walk.pointerLenders.push(lender)
    }
  }
}

/** Ties what the assignment or the declarator of `local` binds, or an object when it is not a pointer's own name. */
const tieBinding = (walk: TieWalk, local: Local | null, value: Node): void => {
  if (local !== null && isNativePointer(walk.table, local.type)) {
    tiePointer(walk, local, value)
  } else if (local === null || !holdsNoPointer(walk.table, local.type)) {
    collectLenders(walk, value, walk.heldLenders)
  }
}

/**
 * Ties the objects a call or a `new` is given to every handle it is given,
 * since it may store one's pointer in the other. `receiver` is what a method
 * is called on, which the method is given too.
 */
const tieArguments = (walk: TieWalk, receiver: Node | null, args: Node[]): void => {
  if (
    !(receiver !== null && holdsPointers(walk, receiver)) &&
    !args.some((arg) => holdsPointers(walk, arg))
  ) {
    return
  }
  if (receiver !== null) {
    collectLenders(walk, receiver, walk.heldLenders)
  }
  for (const arg of args) {
    collectLenders(walk, arg, walk.heldLenders)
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
      if ((node.flags & FLAG_USING) === 0) {
        tieBinding(walk, local, decl.children[2])
      } else if (first && local !== null) {
        walk.bindings.push(local)
        walk.blocks.push(block)
      }
    }
  } else if (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) {
    const target = unwrapParens(node.children[0])
    const info = walk.built
    if (info === null || fieldNamed(info, thisField(target)) < 0) {
      tieBinding(walk, target.kind === NodeKind.Ident ? walk.localOf(target) : null, node.children[1])
    }
  } else if (node.kind === NodeKind.New) {
    tieArguments(walk, null, node.children[2].children)
  } else if (node.kind === NodeKind.Call) {
    const callee = node.children[0]
    const receiver: Node | null = callee.kind === NodeKind.Member ? callee.children[0] : null
    tieArguments(walk, receiver, node.children[1].children)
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
  let known = -1
  while (known !== walk.pointers.length + walk.heldLenders.length) {
    known = walk.pointers.length + walk.heldLenders.length
    noteTies(walk, walk.body, walk.body, false)
  }
}

/** Checks the ties of a `cls`, opened at `opened`, to every handle the lent argument or native write `value` may point into. */
const checkLenders = (walk: TieWalk, value: Node, opened: Node, cls: string): void => {
  const lenders: Node[] = []
  collectLenders(walk, value, lenders)
  for (const lender of lenders) {
    checkLender(walk, lender, opened, cls)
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
    const at = fieldNamed(info, thisField(assign.children[0]))
    if (at < 0 || at >= info.owned.length) {
      continue
    }
    const owned: OwnedField = info.owned[at]
    const value = assign.children[1]
    const moved = owned.sinkAt
    walk.field = at
    if (owned.child === null) {
      checkLenders(walk, value, value, info.name)
    } else if (moved === null || moved !== stmt) {
      checkOpened(walk, value)
    }
  }
}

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
 * Run over a module `handleFindings` found nothing in. No generic function or
 * class opens a handle, so no body here is an instance.
 */
export const handleTies = (program: CheckedProgram, table: TypeTable): HandleFinding[] => {
  const out: HandleFinding[] = []
  if (!namesHandle(program)) {
    return out
  }
  for (const sig of program.functions) {
    const body = sig.body()
    if (body === null || sig.lifted || !sig.definedIn(program.source) || !buildsHandle(program, table, sig)) {
      continue
    }
    if (body.kind !== NodeKind.Block) {
      // A concise body opens no `using`, so its lenders are all parameters.
      continue
    }
    const built: StructInfo | null = sig.role === ROLE_CONSTRUCTOR ? sig.owner : null
    const walk = new TieWalk(program, table, out, body, built)
    settleTies(walk)
    if (built !== null) {
      checkWrites(walk, built)
    } else {
      checkReturns(walk, body)
    }
  }
  return out
}
