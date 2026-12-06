// The SIMD hints (NL9032, NL9033): two loop shapes that LLVM leaves scalar at
// -O2 and that `nish:simd` vectorises by hand.
//
// A floating-point sum (`acc += xs[i]` over `f32[]` or `f64[]`) stays scalar
// because LLVM may not reorder an `fadd` without fast-math, and a vector sum
// is a reordering. A search that leaves at the first match (`if (xs[i] === c)
// return i`) stays scalar because LLVM 18 does not vectorise a loop with an
// early exit. Both are matched only in the narrowest form whose IR is pinned:
// a counted loop over the whole array (`for (let i = 0; i < xs.length; i++)`)
// or a `for...of`, whose body is the one statement. An integer sum and an
// element-wise loop are left alone: LLVM vectorises those itself.

import { CheckContext } from "./context"
import { Node, NodeKind } from "./nodes"
import { Local } from "./symbols"
import { T_F32, T_F64, T_I32, T_U16, T_U32, T_U8 } from "./types"

/**
 * Report a hint on `node` when it is a loop of either shape. The one entry
 * point the performance walk calls, once per node; nothing on `wasm32`, which
 * this compiler builds without `simd128`, so a `nish:simd` vector there is
 * lowered lane by lane and the rewrite would gain nothing.
 */
export const checkSimdHints = (ctx: CheckContext, node: Node): void => {
  if (ctx.wasm) {
    return
  }
  if (node.kind === NodeKind.For) {
    checkCountedLoop(ctx, node)
  } else if (node.kind === NodeKind.ForOf) {
    checkElementLoop(ctx, node)
  }
}

/** `for (let i = 0; i < xs.length; i++) <one statement>`, the sum or the search. */
const checkCountedLoop = (ctx: CheckContext, loop: Node): void => {
  const counter = countedLocal(ctx, loop)
  if (counter === null) {
    return
  }
  const array = lengthBound(ctx, loop.children[1], counter)
  if (array === null) {
    return
  }
  const statement = soleStatement(loop.children[3])
  if (statement === null) {
    return
  }
  if (statement.kind === NodeKind.ExprStmt) {
    const acc = summedInto(ctx, statement.children[0], array, counter)
    if (acc !== null) {
      reportSum(ctx, loop, array, acc)
    }
  } else if (statement.kind === NodeKind.If) {
    checkSearch(ctx, loop, statement, array, counter)
  }
}

/** `for (const x of xs) acc += x`: the same sum, written without the counter. */
const checkElementLoop = (ctx: CheckContext, loop: Node): void => {
  const element = boundLocal(ctx, loop.children[0])
  const array = identLocal(ctx, loop.children[1])
  const statement = soleStatement(loop.children[2])
  if (element === null || array === null || statement === null || statement.kind !== NodeKind.ExprStmt) {
    return
  }
  const acc = summedInto(ctx, statement.children[0], element, null)
  if (acc !== null) {
    reportSum(ctx, loop, array, acc)
  }
}

/**
 * The `i` of a `for` that declares `let i = 0` and steps it by one
 * (`i++`, `++i`, `i += 1`, `i = i + 1`), or `null` for any other `for`.
 */
const countedLocal = (ctx: CheckContext, loop: Node): Local | null => {
  const counter = boundLocal(ctx, loop.children[0])
  if (counter === null || counter.type !== T_I32) {
    return null
  }
  const decl = loop.children[0].children[0].children[0]
  const start = decl.children[2]
  if (start.kind !== NodeKind.Number || start.text !== "0") {
    return null
  }
  const step = loop.children[2]
  if (step.kind === NodeKind.Unary) {
    return step.text === "++" && binds(ctx, step.children[0], counter) ? counter : null
  }
  if (step.kind !== NodeKind.Binary || !binds(ctx, step.children[0], counter)) {
    return null
  }
  if (step.text === "+=") {
    return isOne(step.children[1]) ? counter : null
  }
  if (step.text === "=") {
    const sum = step.children[1]
    const adds = sum.kind === NodeKind.Binary && sum.text === "+"
    return adds && binds(ctx, sum.children[0], counter) && isOne(sum.children[1]) ? counter : null
  }
  return null
}

/** The array `xs` of a condition `i < xs.length`, or `null` for any other condition. */
const lengthBound = (ctx: CheckContext, cond: Node, counter: Local): Local | null => {
  if (cond.kind !== NodeKind.Binary || cond.text !== "<" || !binds(ctx, cond.children[0], counter)) {
    return null
  }
  const bound = cond.children[1]
  if (bound.kind !== NodeKind.Member || bound.text !== "length") {
    return null
  }
  return identLocal(ctx, bound.children[0])
}

/**
 * `acc += e` or `acc = acc + e` over a float array: `acc`, or `null`. With a
 * `counter`, `e` is `source[counter]`; without one, `e` is `source` itself,
 * the element a `for...of` binds.
 */
const summedInto = (ctx: CheckContext, expr: Node, source: Local, counter: Local | null): Local | null => {
  if (expr.kind !== NodeKind.Binary) {
    return null
  }
  const acc = identLocal(ctx, expr.children[0])
  if (acc === null || (acc.type !== T_F64 && acc.type !== T_F32)) {
    return null
  }
  const value = expr.children[1]
  if (expr.text === "+=") {
    return isTerm(ctx, value, source, counter) && ctx.program.nodeTypes[value.id] === acc.type ? acc : null
  }
  if (expr.text !== "=" || value.kind !== NodeKind.Binary || value.text !== "+") {
    return null
  }
  const left = value.children[0]
  const right = value.children[1]
  let added: Node | null = null
  if (binds(ctx, left, acc)) {
    added = right
  } else if (binds(ctx, right, acc)) {
    added = left
  }
  if (added === null) {
    return null
  }
  return isTerm(ctx, added, source, counter) && ctx.program.nodeTypes[added.id] === acc.type ? acc : null
}

/** The term a sum adds: `source[counter]`, or the element local `source` when there is no counter. */
const isTerm = (ctx: CheckContext, e: Node, source: Local, counter: Local | null): boolean => {
  if (counter === null) {
    return binds(ctx, e, source)
  }
  return isElementAt(ctx, e, source, counter)
}

/** `if (xs[i] === c) <return or break>`, with no `else` and `c` the same on every pass. */
const checkSearch = (ctx: CheckContext, loop: Node, test: Node, array: Local, counter: Local): void => {
  if (test.children[2].kind !== NodeKind.Empty || !leavesLoop(test.children[1])) {
    return
  }
  const cond = test.children[0]
  if (cond.kind !== NodeKind.Binary || cond.text !== "===") {
    return
  }
  const left = cond.children[0]
  const right = cond.children[1]
  let needle: Node | null = null
  let element = left
  if (isElementAt(ctx, left, array, counter)) {
    needle = right
  } else if (isElementAt(ctx, right, array, counter)) {
    needle = left
    element = right
  }
  if (needle === null || !isInvariant(ctx, needle, counter)) {
    return
  }
  const lanes = searchLanes(ctx.program.nodeTypes[element.id])
  if (lanes === "") {
    return
  }
  const width = lanes === "U8x16" ? "16" : lanes === "U16x8" ? "8" : "4"
  ctx.performance(
    loop,
    `this loop compares the elements of \`${array.name}\` with \`${needle.text}\` one at a time and leaves at the ` +
      "first match, and LLVM does not vectorise a loop with an early exit, so it stays scalar: compare " +
      `${width} lanes at once with \`nish:simd\` — \`any(eq(load${lanes}(${array.name}, i), ` +
      `splat${lanes}(${needle.text})))\` while \`i <= ${array.name}.length - ${width}\` — and scan one by one ` +
      "only the block that matches and the elements left over"
  )
}

/** The `nish:simd` lane suffix a search over elements of `type` compares, or `""`. */
const searchLanes = (type: i32): string => {
  if (type === T_U8) {
    return "U8x16"
  }
  if (type === T_U16) {
    return "U16x8"
  }
  if (type === T_I32) {
    return "I32x4"
  }
  return type === T_U32 ? "U32x4" : ""
}

const reportSum = (ctx: CheckContext, loop: Node, array: Local, acc: Local): void => {
  const lanes = acc.type === T_F64 ? "F64x2" : "F32x4"
  const width = acc.type === T_F64 ? "2" : "4"
  ctx.performance(
    loop,
    `this loop adds the elements of \`${array.name}\` into \`${acc.name}\` one at a time, and LLVM keeps a ` +
      "floating-point sum in source order, so it stays scalar: add " +
      `${width} lanes at once with \`nish:simd\` — \`v = add(v, load${lanes}(${array.name}, i))\` from ` +
      `\`splat${lanes}(0)\` while \`i <= ${array.name}.length - ${width}\`, then \`sum(v)\` and the elements left ` +
      "over — which rounds in a different order, so the last bits of the total can differ"
  )
}

/** `xs[i]`, read through the array local and the counter local themselves. */
const isElementAt = (ctx: CheckContext, e: Node, array: Local, counter: Local): boolean =>
  e.kind === NodeKind.Index &&
  binds(ctx, e.children[0], array) &&
  binds(ctx, e.children[1], counter)

/**
 * A comparand that holds one value for the whole loop: a literal, or a local
 * other than the counter. The loop body is the one `if` whose branch leaves,
 * so nothing in the loop assigns it before the comparison reads it.
 */
const isInvariant = (ctx: CheckContext, e: Node, counter: Local): boolean => {
  if (e.kind === NodeKind.Number) {
    return true
  }
  return identLocal(ctx, e) !== null && !binds(ctx, e, counter)
}

/** A `return`, an unlabeled `break`, or a block that ends in one. */
const leavesLoop = (branch: Node): boolean => {
  let last = branch
  if (branch.kind === NodeKind.Block) {
    if (branch.children.length === 0) {
      return false
    }
    last = branch.children[branch.children.length - 1]
  }
  return last.kind === NodeKind.Return || (last.kind === NodeKind.Break && last.text === "")
}

/** The body's one statement, through a block of one, or `null`. */
const soleStatement = (body: Node): Node | null => {
  if (body.kind !== NodeKind.Block) {
    return body
  }
  return body.children.length === 1 ? body.children[0] : null
}

/** The local a `let x` / `const x` of a `for` or `for...of` head declares, when it declares exactly one. */
const boundLocal = (ctx: CheckContext, head: Node): Local | null => {
  if (head.kind !== NodeKind.Var || head.children.length !== 1) {
    return null
  }
  const decls = head.children[0]
  if (decls.children.length !== 1) {
    return null
  }
  return ctx.program.nodeLocals[decls.children[0].id]
}

/** The local a bare identifier binds, or `null` for anything else. */
const identLocal = (ctx: CheckContext, e: Node): Local | null =>
  e.kind === NodeKind.Ident ? ctx.program.nodeLocals[e.id] : null

/** Whether `e` is a bare identifier that binds `local`. */
const binds = (ctx: CheckContext, e: Node, local: Local): boolean => {
  const bound = identLocal(ctx, e)
  return bound !== null && bound === local
}

const isOne = (e: Node): boolean => e.kind === NodeKind.Number && e.text === "1"
