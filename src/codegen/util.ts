// Questions about a checked tree that both the emitter and the whole-program
// analyses ask, for stage1 (docs/wp14-selfhost.md milestone S4).
//
// In stage0's `src/` these live next to the family that owns them — `arrayMethodName`
// in `emit/arrays.ts`, `isStringMethodCall` in `emit/strings.ts`,
// `dottedName` in `checker/builtins.ts` — and `escape.ts` imports them from
// there. Here they are gathered into one module that depends on nothing but
// the tree and the side tables, so `escape.ts` and `attributes.ts` need no
// import from the emitter at all. That is not a tidiness choice: the fact
// collectors and the lowerings must agree *exactly* (an omission in a
// collector is a wrong attribute, not a missed optimisation), and a single
// definition of "is this a `push`" is the cheapest way to keep them agreeing.

import { bufferSignature, isNetWrittenLetter } from "../checker/nish-modules"
import { callsLocal, CheckedProgram, FieldInfo, inlineElementStruct, StructInfo } from "../checker/program"
import { rewrittenArrayMethod, stringMethodOfLocal } from "../checker/std-modules"
import { FLAG_OPTIONAL, Node, NodeKind } from "../syntax/nodes"
import { Local } from "../checker/symbols"
import { T_STRING, TypeTable } from "../checker/types"

/** Through `(e)`, which is transparent to every rule here. */
export const unwrapParens = (expr: Node): Node => {
  let inner = expr
  while (inner.kind === NodeKind.Paren) {
    inner = inner.children[0]
  }
  return inner
}

/**
 * WP66 S4: the fixed-length array field (`FieldInfo.cLength`) the expression
 * `receiver` names, `ctx.h` for `unsigned h[5]` in a `declare class`, or
 * `null`. The checker, the bounds prover and the emitter all ask it of an
 * index's receiver, so they agree on which `a[i]` is an element inside a C
 * struct rather than an element of an array object.
 */
export const cArrayField = (program: CheckedProgram, table: TypeTable, receiver: Node): FieldInfo | null => {
  const member = unwrapParens(receiver)
  if (member.kind !== NodeKind.Member) {
    return null
  }
  const holder = program.nodeTypes[member.children[0].id]
  if (holder < 0) {
    return null
  }
  const inner = table.stripNull(holder)
  if (!table.isStruct(inner)) {
    return null
  }
  const info = program.structByType(inner)
  if (info === null || !info.layout) {
    return null
  }
  const field = info.field(member.text)
  return field !== null && field.cLength >= 0 ? field : null
}

/**
 * Whether the `??` `coalesce` defaults a maybe (`m.get(k)`, `xs.find(f)`, or a
 * `const` bound to one) rather than a `T | null`. Such a `const` is a maybe even
 * where a test has narrowed it, as the checker's `maybeOperand` reads it, so
 * the local's own type decides, and the checker, the emitter and the escape
 * analysis all read the same answer.
 */
export const coalescesMaybe = (program: CheckedProgram, table: TypeTable, coalesce: Node): boolean => {
  const left = unwrapParens(coalesce.children[0])
  const local: Local | null = left.kind === NodeKind.Ident ? program.nodeLocals[left.id] : null
  return table.isMaybe(local !== null ? local.type : program.nodeTypes[left.id])
}

/**
 * Whether `call` answers a maybe (`m.get(k)`, `xs.find(f)`). A `find` over
 * scalars calls a template that answers a `Result`, but the call reads that
 * answer where it stands (`emitMaybe`), so the escape analysis counts no
 * object the caller builds for it, as it does for any other `Result` in a
 * register. Counting one would give a loop that only searches an arena scope
 * with nothing to release.
 */
export const answersMaybe = (program: CheckedProgram, table: TypeTable, call: Node): boolean =>
  table.isMaybe(program.nodeTypes[call.id])

/**
 * The receiver of `link`, a member read, a call or an element read: the next
 * link down its chain. An array method the checker rewrote into a call of its
 * `nish/array` template (`checkAsTemplateCall`) holds the receiver as that
 * call's first argument, so `h?.xs.findIndex(f)` is still a chain over `h`; so
 * does a string method rewritten into a call of `nish/case` (`checkCaseMethod`).
 */
export const chainReceiver = (link: Node): Node => {
  const inner = link.children[0]
  if (
    link.kind === NodeKind.Call &&
    inner.kind === NodeKind.Ident &&
    (rewrittenArrayMethod(inner.text) !== "" || stringMethodOfLocal(inner.text) !== "")
  ) {
    return link.children[1].children[0]
  }
  return inner
}

/**
 * Whether `expr` is an optional chain: a member read, a call or an element
 * read whose receivers, followed down until a parenthesis ends the chain as
 * TypeScript ends it, include a link written with `?.`. Phase 0, the checker,
 * the emitter and the analyses that ask whether the left operand of a `??`
 * always runs all read this one definition.
 */
export const isOptionalChain = (expr: Node): boolean => {
  let node = expr
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    if ((node.flags & FLAG_OPTIONAL) !== 0) {
      return true
    }
    node = chainReceiver(node)
  }
  return false
}

/**
 * `console.log` for a member access on a plain identifier, and the empty
 * string for anything else. Mirrors `dottedName` in stage0's `src/checker/builtins.ts`;
 * the empty string stands in for its `undefined`, and no builtin is called
 * `""`, so the two readings cannot be confused.
 */
export const dottedName = (expr: Node): string => {
  if (expr.kind !== NodeKind.Member || expr.children[0].kind !== NodeKind.Ident) {
    return ""
  }
  return `${expr.children[0].text}.${expr.text}`
}

/**
 * Whether `receiver` is a value rather than a builtin namespace. The checker
 * records a type for every expression it checks and none for `console` or
 * `Math`, so the recorded type *is* the answer — the same test as
 * `program.types.has(receiver)` in stage0's `src/`.
 */
export const receiverIsValue = (program: CheckedProgram, receiver: Node): boolean =>
  program.nodeTypes[receiver.id] >= 0

/**
 * Whether `call` is a static the checker bound to a `std/` function through
 * a global's import, `Math.atan2(y, x)`, `Date.UTC(y, m)` or
 * `Temporal.PlainDate.from(s)` (`Checker.importMath`, `Checker.importDate`,
 * `Checker.importTemporal`): the emitter lowers it as an ordinary call to its
 * signature, though its receiver is no value. `Date.now()` binds nothing and
 * stays a builtin.
 */
export const isBoundStaticCall = (program: CheckedProgram, call: Node): boolean => {
  const callee = call.children[0]
  return (
    isTemporalStaticCall(program, call) ||
    (callee.kind === NodeKind.Member &&
      callee.children[0].kind === NodeKind.Ident &&
      (callee.children[0].text === "Math" || callee.children[0].text === "Date") &&
      program.nodeCallees[call.id] !== null)
  )
}

/**
 * Whether `call` is `Temporal.PlainDate.from(s)` or another static of the
 * global `Temporal` the checker bound (WP64 S2). It has no builtin row at
 * all, so every pass reads it as the ordinary call it is.
 */
export const isTemporalStaticCall = (program: CheckedProgram, call: Node): boolean => {
  const callee = call.children[0]
  if (callee.kind !== NodeKind.Member || program.nodeCallees[call.id] === null) {
    return false
  }
  const root = callee.children[0]
  return (
    root.kind === NodeKind.Member &&
    root.children[0].kind === NodeKind.Ident &&
    root.children[0].text === "Temporal"
  )
}

/**
 * The type an expression produces *before* the coercion recorded on it
 * (class -> interface): `nodeTypes` holds the converted
 * type, but `new C(...)` still allocates and constructs a `C`.
 */
export const intrinsicType = (program: CheckedProgram, expr: Node): i32 => {
  const coerced = program.nodeCoercions[expr.id]
  return coerced >= 0 ? coerced : program.nodeTypes[expr.id]
}

/**
 * The range a compound assignment or an increment writes back into, or -1
 * (WP31 §7). The arithmetic is `i32`'s, so the result enters the range again;
 * the checker leaves the target's range on the target's node, and this reads
 * it there for the emitter and the attribute pass alike.
 */
export const rangedStoreOf = (program: CheckedProgram, table: TypeTable, node: Node): i32 => {
  const writesBack =
    node.kind === NodeKind.Unary
      ? node.text === "++" || node.text === "--"
      : node.kind === NodeKind.Binary && node.text !== "=" && isAssignmentOperator(node.text)
  if (!writesBack) {
    return -1
  }
  const target = program.nodeTypes[node.children[0].id]
  return table.isRanged(target) ? target : -1
}

/** Whether an operator writes its left operand: `=` and every `op=`. */
export const isAssignmentOperator = (op: string): boolean => {
  if (op === "=") {
    return true
  }
  if (op.length < 2 || !op.endsWith("=")) {
    return false
  }
  // `===`, `!==`, `<=`, `>=` end in `=` and write nothing.
  return op !== "===" && op !== "!==" && op !== "==" && op !== "!=" && op !== "<=" && op !== ">="
}

/** Whether `node` stores: an assignment, a compound assignment, `++` or `--`. */
export const isStore = (node: Node): boolean =>
  (node.kind === NodeKind.Binary && isAssignmentOperator(node.text)) ||
  (node.kind === NodeKind.Unary && (node.text === "++" || node.text === "--"))

/** `expr` is the left operand of an assignment, so the value it names is written. */
export const isAssignmentTarget = (parent: Node | null, node: Node): boolean => {
  if (parent === null) {
    return false
  }
  return parent.kind === NodeKind.Binary && parent.children[0] === node && isAssignmentOperator(parent.text)
}

/** The receiver of `recv.m(...)`, or `null` when `call` is not a method call. */
export const methodReceiver = (call: Node): Node | null => {
  if (call.kind !== NodeKind.Call || call.children[0].kind !== NodeKind.Member) {
    return null
  }
  return call.children[0].children[0]
}

/**
 * The array method `call` invokes (`push`, `pop`, `indexOf`, `join`), or the
 * empty string. The receiver's *type* decides, so `s.indexOf(t)` on a string
 * is not one of these.
 */
export const arrayMethodName = (program: CheckedProgram, table: TypeTable, call: Node): string => {
  const receiver = methodReceiver(call)
  if (receiver === null) {
    return ""
  }
  const type = program.nodeTypes[receiver.id]
  return type >= 0 && table.isArray(type) ? call.children[0].text : ""
}

/**
 * The array methods that write their receiver: `push` and `pop` move its
 * header, and `set` and `fill` (WP34 N2) write its elements. The readonly
 * rule, the parameter classification and a scope's region rule all ask this.
 */
export const isArrayWriteMethod = (name: string): boolean =>
  name === "push" || name === "pop" || name === "set" || name === "fill"

/**
 * The parameters of the builtin a call reaches, in `netSignature`'s letters,
 * or "" for a call that writes no argument's elements: the argument-side twin
 * of `isArrayWriteMethod`. `crypto.getRandomValues(bytes)` (WP34 N3) and
 * `secureZero(bytes)` (#385) are `w`;
 * a `nish:net` call (WP34 N5) is its signature, whose `w` arguments are
 * `netAddress`'s `out`, `tcpAccept`'s `peer`, `netRead`'s `buf` and
 * `udpRecvFrom`'s and `udpRecvBatch`'s `buf` and `from`, and whose `m`
 * arguments are `udpRecvFrom`'s `meta`, `pollWait`'s `ready` and
 * `udpRecvBatch`'s `lens` (a `v`, an `i32[]` only read, is not written); `readStdin` is `netRead`'s
 * letters less the descriptor and `fileReadAt` its letters with an `i64` `l`
 * after (`bufferSignature`); `uncheckedSet` is `w`, for its
 * receiver; `spawnPiped` is `rrww`, for the two arrays it appends the child's
 * output to, and `spawnPipedWithin` `rrwwn`. A user function that shares a builtin's name wins it, as it wins
 * every identifier builtin, and writes nothing here. The parameter classification, the fact
 * collector and a scope's region rule ask this, each for the reason it asks
 * `isArrayWriteMethod`; a string rather than a list, because they ask it of
 * every call and most answers are "".
 */
export const builtinArgumentLetters = (program: CheckedProgram, call: Node): string => {
  if (call.kind !== NodeKind.Call) {
    return ""
  }
  const callee = call.children[0]
  if (callee.kind === NodeKind.Ident) {
    if (program.nodeCallees[call.id] !== null) {
      return ""
    }
    // `uncheckedSet(xs, i, v)` (`nish:unsafe`) writes an element of `xs`, as
    // `xs[i] = v` does; the index and the value are numbers.
    const name = builtinNameOf(program, call)
    // `spawnPiped(argv, stdin, stdout, stderr)` reads the first two arrays and
    // appends to the last two, which moves their headers as `push` does;
    // `spawnPipedWithin` adds its deadline, a number.
    if (name === "spawnPiped") {
      return "rrww"
    }
    if (name === "spawnPipedWithin") {
      return "rrwwn"
    }
    if (name === "store") {
      // `nish:simd`'s `store(v, xs, i)` writes elements of `xs`.
      return "nw"
    }
    return name === "secureZero" || name === "uncheckedSet" ? "w" : bufferSignature(name)
  }
  return isRandomFill(program, call) ? "w" : ""
}

/**
 * `crypto.getRandomValues(bytes)`, the builtin and not a method of a value
 * named `crypto`: it writes every element of `bytes`, and its `Result`'s
 * `Ok` is `bytes` itself.
 */
export const isRandomFill = (program: CheckedProgram, call: Node): boolean => {
  const callee = call.children[0]
  return (
    callee.kind === NodeKind.Member &&
    callee.text === "getRandomValues" &&
    callee.children[0].kind === NodeKind.Ident &&
    callee.children[0].text === "crypto" &&
    !receiverIsValue(program, callee.children[0])
  )
}

/** Whether argument `index` of a builtin call is an array whose elements it writes (`builtinArgumentLetters`). */
export const isWrittenArgument = (letters: string, index: i32): boolean =>
  index >= 0 && index < letters.length && isNetWrittenLetter(letters.charCodeAt(index))

/**
 * The builtin a plain-identifier call reaches: the one a `nish:` import bound,
 * which the checker recorded, or else the identifier's own text. It is "" for
 * a call of a local, whatever the local is called (`callsLocal`).
 */
export const builtinNameOf = (program: CheckedProgram, call: Node): string => {
  const imported = program.nodeBuiltins[call.id]
  if (imported.length > 0) {
    return imported
  }
  return callsLocal(program, call) ? "" : call.children[0].text
}

/**
 * `uncheckedGet(xs, i)` or `uncheckedSet(xs, i, v)` from `nish:unsafe`: an
 * element access with no bounds check, which reads `xs`'s `data` and never its
 * `len`. The loop-header hoist asks, so these lift their receiver's header as
 * `xs[i]` does.
 */
export const isUncheckedAccess = (program: CheckedProgram, call: Node): boolean => {
  if (
    call.kind !== NodeKind.Call ||
    call.children[0].kind !== NodeKind.Ident ||
    program.nodeCallees[call.id] !== null
  ) {
    return false
  }
  const name = builtinNameOf(program, call)
  return (name === "uncheckedGet" || name === "uncheckedSet") && call.children[1].children.length > 0
}

/**
 * `arena()`, the builtin a `using a = arena()` block is opened with: a call of
 * the plain name that no user function of that name won. It cannot be
 * imported under another name, so the text is the whole test.
 */
export const isArenaCall = (program: CheckedProgram, call: Node): boolean =>
  call.kind === NodeKind.Call &&
  call.children[0].kind === NodeKind.Ident &&
  call.children[0].text === "arena" &&
  program.nodeCallees[call.id] === null

/** `recv.push(v)` on an array receiver. */
export const isPushCall = (program: CheckedProgram, table: TypeTable, node: Node): boolean =>
  arrayMethodName(program, table, node) === "push"

/**
 * WP15 §2a: `expr` is an array whose slots hold their elements *inline*, so a
 * value stored into one is copied into the slot rather than pointed at from
 * it. `attributes.ts` reads this to keep `nocapture` exact: a struct handed to
 * `xs.push(p)` or written with `xs[i] = p` is read, not retained, and an
 * object built only to be stored into such an array does not escape its frame.
 */
export const storesInlineElements = (program: CheckedProgram, table: TypeTable, expr: Node): boolean => {
  const type = program.nodeTypes[expr.id]
  if (type < 0 || !table.isArray(type)) {
    return false
  }
  return inlineElementStruct(program, table, table.refOf(type)) !== null
}

/** `parts.join(sep)` bumps one string out of the arena, so it is an allocation site. */
export const isJoinCall = (program: CheckedProgram, table: TypeTable, node: Node): boolean =>
  arrayMethodName(program, table, node) === "join"

/** The byte methods that lower inline on a string receiver (WP14 A2). */
const isStringMethod = (name: string): boolean =>
  name === "charCodeAt" ||
  name === "substring" ||
  name === "slice" ||
  name === "indexOf" ||
  name === "includes" ||
  name === "startsWith" ||
  name === "endsWith"

/** `call` invokes one of the byte methods on a string receiver. */
export const isStringMethodCall = (program: CheckedProgram, call: Node): boolean => {
  const receiver = methodReceiver(call)
  if (receiver === null || !isStringMethod(call.children[0].text)) {
    return false
  }
  return program.nodeTypes[receiver.id] === T_STRING
}

/**
 * `call` allocates a string: `s.substring(...)`, `s.slice(...)`,
 * `String.fromCharCode(c)` or `String.fromBytes(bytes, start, end)`.
 */
export const isStringAllocCall = (program: CheckedProgram, call: Node): boolean => {
  if (call.kind !== NodeKind.Call) {
    return false
  }
  const callee = call.children[0]
  const dotted = dottedName(callee)
  if (
    (dotted === "String.fromCharCode" || dotted === "String.fromBytes") &&
    !receiverIsValue(program, callee.children[0])
  ) {
    return true
  }
  if (!isStringMethodCall(program, call)) {
    return false
  }
  return callee.text === "substring" || callee.text === "slice"
}

/**
 * A `NodeKind.Template` with at least one hole. A template with none is a plain
 * string literal — stage0's `src/` parses `` `abc` `` as a
 * `NoSubstitutionTemplateLiteral`, which is not a `TemplateExpression` and so
 * is neither an allocation site nor a concatenation, and this is the test that
 * keeps the two trees answering the same way.
 */
export const isTemplateExpression = (node: Node): boolean =>
  node.kind === NodeKind.Template && node.children.length > 1

/** Head, holes and middles/tail in order, with the empty text parts dropped. */
export const templateParts = (node: Node): Node[] => {
  const parts: Node[] = []
  for (const child of node.children) {
    if (child.kind === NodeKind.TemplateText) {
      if (child.text.length > 0) {
        parts.push(child)
      }
    } else {
      parts.push(child)
    }
  }
  return parts
}

/**
 * A template whose only part is a string-typed hole lowers to that hole's
 * value unchanged. The escape analysis must see through it (and through
 * parentheses), or `` return `${s}` `` would wrongly keep `nocapture` on `s`.
 */
export const unwrapStringPassthrough = (program: CheckedProgram, expr: Node): Node => {
  let inner = expr
  for (;;) {
    if (inner.kind === NodeKind.Paren) {
      inner = inner.children[0]
      continue
    }
    if (isTemplateExpression(inner)) {
      const parts = templateParts(inner)
      if (
        parts.length === 1 &&
        parts[0].kind !== NodeKind.TemplateText &&
        program.nodeTypes[parts[0].id] === T_STRING
      ) {
        inner = parts[0]
        continue
      }
    }
    return inner
  }
}

/**
 * The optional fields (`f?: T = lit`) of class `info` that the object literal
 * `expr` leaves out, in declaration order: a field set by name or copied by a
 * spread keeps the value it was given, and every other one takes its
 * initializer (`checkObjectLiteral`).
 */
export const omittedDefaults = (program: CheckedProgram, info: StructInfo, expr: Node): FieldInfo[] => {
  const omitted: FieldInfo[] = []
  for (const field of info.fields) {
    if (field.optional && !literalSets(program, expr, field.name)) {
      omitted.push(field)
    }
  }
  return omitted
}

/** Whether the object literal `expr` sets field `name`, by name or through a spread. */
const literalSets = (program: CheckedProgram, expr: Node, name: string): boolean => {
  for (const prop of expr.children) {
    if (prop.kind === NodeKind.Property && prop.text === name) {
      return true
    }
    if (prop.kind === NodeKind.Spread) {
      const copy = program.nodeSpreadCopies[prop.id]
      if (copy !== null && copy.fields.indexOf(name) >= 0) {
        return true
      }
    }
  }
  return false
}

/** Whether a decimal literal has a fraction or an exponent. */
export const hasFraction = (text: string): boolean =>
  !text.startsWith("0x") &&
  !text.startsWith("0X") &&
  (text.indexOf(".") >= 0 || text.indexOf("e") >= 0 || text.indexOf("E") >= 0)

/**
 * A number literal's text as a `bigint` literal: `1e3` and `2.0` are no
 * `bigint` literals, so a fraction or exponent goes through `BigInt(...)`.
 */
export const bigLiteral = (text: string): string => {
  if (hasFraction(text)) {
    return `BigInt(${text})`
  }
  return `${text}n`
}
