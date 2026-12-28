// Phase 0 for stage1 (stage0's `src/validator.ts`, docs/wp14-selfhost.md milestone S3):
// a syntax-only sweep that refuses every construct the language can *never*
// compile, before the checker runs.
//
// The distinction Phase 0 draws is the one `docs/LANGUAGE.md` draws: what is
// here is forbidden by design — an interpreter at run time, a prototype
// chain, dynamic property lookup, unwinding — and what the checker refuses
// with `Unsupported ... in Phase 1` is merely not implemented yet. Keeping
// them apart is why a rejection message can say *why* rather than "no".
//
// Part of it is what parses as ordinary source and is forbidden anyway — a
// banned identifier, a `__proto__` or `.prototype` member, an `Object.*`
// shape mutation, a string-keyed element access. The rest is syntax the
// language forbids, which the parser reads into a node so that the rule is
// stated here rather than as a syntax error (WP33 R1; the shapes are in
// `src/syntax/nodes.ts`): `var`, `try`, `with`, a label outside
// the compatibility dialect or on anything but a loop, a block or a `switch`,
// `for...in`, and the forbidden expressions — `==`, `?.`, `typeof` and the rest of the
// operators the language does not have, a regex, a dynamic `import()`,
// `import.meta` and an assertion to `any` or `unknown` — and the forbidden
// declarations: `async`, a generator, a decorator, a `namespace` or `module`
// block, `declare global` and type parameters on an alias — and the import
// forms nothing could make mean anything: `import defer`, a module export
// name written as a string, and import attributes — and the shapes a fixed
// layout rules out: a computed name in an object literal, a class or an
// interface. Object spread is the checker's (`checkObjectLiteral`), which
// lowers it to field copies; NL1061 stays reserved. What the parser still turns down itself is
// syntax TypeScript refuses as syntax too, listed case by case in
// `tests/self/parser-refusals.txt`.

import { builtinTypeName } from "./annotations"
import { LANGUAGE } from "../driver/branding"
import { CheckContext } from "./context"
import { Edit } from "../diagnostics/diagnostics"
import { isOptionalChain, isStore, unwrapParens } from "../codegen/util"
import { isIteratorMethod, isThreadsSource } from "../features/parallel/parallel"
import {
  FLAG_ASYNC,
  FLAG_ATTRIBUTES,
  FLAG_COMPUTED,
  FLAG_DEFER,
  FLAG_FOR_IN,
  FLAG_GENERATOR,
  FLAG_OPTIONAL,
  FLAG_SATISFIES,
  FLAG_VAR,
  Node,
  NodeKind,
} from "../syntax/nodes"

/**
 * `undefined`, as a value and as a type. One sentence for both, and for the
 * checker's refusal of `x === undefined` where `x` is not a `Map.get` result,
 * the one thing `undefined` may be compared with (WP32).
 */
export const undefinedForbidden = (): string =>
  "`undefined` is forbidden in " + LANGUAGE + "; use `null` with a `T | null` type"

/**
 * A computed name — `{ [k]: 1 }`, `[k]: i32` in a class or an interface, and
 * `[Symbol.iterator]() { }` — in every container that can hold one.
 */
const computedNameForbidden = (): string =>
  "Computed property names are forbidden in " + LANGUAGE + " (member names are fixed at compile time)"

/** The message for an identifier that may never appear as a value, or "". */
const forbiddenValue = (name: string): string => {
  if (name === "eval") {
    return "`eval` is forbidden in " + LANGUAGE + " (no interpreter at runtime)"
  }
  if (name === "Function") {
    return "`Function` is forbidden in " + LANGUAGE + " (no interpreter at runtime)"
  }
  if (name === "Proxy") {
    return "`Proxy` is forbidden in " + LANGUAGE + " (no dynamic property interception)"
  }
  if (name === "Reflect") {
    return "`Reflect` is forbidden in " + LANGUAGE + " (no runtime reflection)"
  }
  if (name === "Symbol") {
    return "`Symbol` is forbidden in " + LANGUAGE + " (no symbol type)"
  }
  if (name === "globalThis") {
    return "`globalThis` is forbidden in " + LANGUAGE + " (no global object)"
  }
  if (name === "arguments") {
    return "`arguments` is forbidden in " + LANGUAGE + " (functions have fixed arity)"
  }
  if (name === "undefined") {
    return undefinedForbidden()
  }
  if (name === "debugger") {
    // `debugger;` parses as an expression statement naming an identifier, so
    // this is where it lands rather than in the parser.
    return "`debugger` is forbidden in " + LANGUAGE + " (no debugger hook)"
  }
  return ""
}

/** The message for a type name that may never be referenced, or "". */
const forbiddenType = (name: string): string => {
  if (name === "Function") {
    return "`Function` type is forbidden in " + LANGUAGE + " (no dynamic function values)"
  }
  if (name === "Symbol") {
    return "`Symbol` type is forbidden in " + LANGUAGE + " (no symbol type)"
  }
  if (name === "Proxy") {
    return "`Proxy` type is forbidden in " + LANGUAGE + " (no dynamic property interception)"
  }
  if (name === "symbol") {
    return "`symbol` type is forbidden in " + LANGUAGE + " (no symbol type)"
  }
  if (name === "bigint") {
    return "`bigint` type is forbidden in " + LANGUAGE + " (use number, i32, or f64)"
  }
  if (name === "undefined") {
    return undefinedForbidden()
  }
  if (name === "any") {
    return "`any` is forbidden in " + LANGUAGE
  }
  if (name === "unknown") {
    return "`unknown` is forbidden in " + LANGUAGE
  }
  return ""
}

/** The message for an operator the language forbids, by its text on a NodeKind.Binary or NodeKind.Unary, or "". */
const forbiddenOperator = (operator: string): string => {
  if (operator === "==" || operator === "!=") {
    return "Loose equality is forbidden; use === / !=="
  }
  if (operator === "in") {
    return "`in` operator is forbidden in " + LANGUAGE + " (no dynamic property lookup)"
  }
  if (operator === "instanceof") {
    return "`instanceof` is forbidden in " + LANGUAGE + " (no prototype chain)"
  }
  if (operator === ",") {
    return "Comma expressions are forbidden in " + LANGUAGE + " (write separate statements)"
  }
  if (operator === "typeof") {
    return "`typeof` is forbidden in " + LANGUAGE + " (no runtime type tags)"
  }
  if (operator === "void") {
    return "`void` expressions are forbidden in " + LANGUAGE + " (no `undefined` value)"
  }
  if (operator === "delete") {
    return "`delete` is forbidden in " + LANGUAGE + " (object layout is fixed)"
  }
  if (operator === "yield") {
    return "`yield` is forbidden in " + LANGUAGE + " (no coroutine runtime)"
  }
  return ""
}

/**
 * The fix for loose equality: `==` becomes `===` and `!=` becomes `!==`, the
 * operator token and nothing else. It keeps the meaning because both operands
 * already have to be one type in this language — the coercions that set `==`
 * apart from `===` are exactly what the checker refuses — and TypeScript reads
 * the strict operator the way it was plainly meant. Empty, so no fix, for any
 * other operator, and when the token cannot be found between the operands.
 */
const strictEqualityFix = (ctx: CheckContext, node: Node): Edit[] => {
  const edits: Edit[] = []
  if (node.text !== "==" && node.text !== "!=") {
    return edits
  }
  const at = ctx.operatorStart(node)
  if (at >= 0) {
    edits.push(ctx.edit(at, at + node.text.length, `${node.text}=`))
  }
  return edits
}

/** `Object.<member>` calls that mutate an object's shape or its prototype chain. */
const isShapeMutation = (member: string): boolean =>
  member === "assign" ||
  member === "create" ||
  member === "defineProperty" ||
  member === "defineProperties" ||
  member === "setPrototypeOf" ||
  member === "getPrototypeOf"

/**
 * Whether an element-access key *looks* numeric. It is a syntactic test, not
 * a type test — Phase 0 has no types — so it accepts anything arithmetic or
 * bitwise and refuses the shapes that could only be a property name. A
 * conditional is refused with them, as the index or as an operand of a binary
 * operator or of `~`. A store (`k = 1`, `k++`) is let through: the checker
 * refuses it for being read as a value. What it does not look into, it does
 * not refuse: a call's arguments, a receiver, the operand of a unary `-`.
 */
const isNumericIndexShape = (expr: Node): boolean => {
  if (isStore(expr)) {
    return true
  }
  switch (expr.kind) {
    case NodeKind.Ident:
      return true
    case NodeKind.Number:
      return true
    case NodeKind.Call:
      return true
    case NodeKind.Member:
      return true
    case NodeKind.Index:
      return true
    case NodeKind.Paren:
      return isNumericIndexShape(expr.children[0])
    case NodeKind.Unary:
      if (expr.text === "~") {
        return isNumericIndexShape(expr.children[0])
      }
      return expr.text === "-" || expr.text === "+"
    case NodeKind.Binary:
      if (
        expr.text === "+" ||
        expr.text === "-" ||
        expr.text === "*" ||
        expr.text === "/" ||
        expr.text === "%" ||
        expr.text === "&" ||
        expr.text === "|" ||
        expr.text === "^" ||
        expr.text === "<<" ||
        expr.text === ">>" ||
        expr.text === ">>>"
      ) {
        return isNumericIndexShape(expr.children[0]) && isNumericIndexShape(expr.children[1])
      }
      return false
    default:
      return false
  }
}

/**
 * Sweep a whole tree, and report the first forbidden construct in source
 * order. The walk goes on past a refusal, but `ctx.error` stays quiet once the
 * module has one (`CheckContext.errored`, which nothing here clears), and a
 * Phase 0 refusal ends the module (`src/compilation.ts`, as stage0's `throw`
 * out of `load` did): one diagnostic per module
 * (`tests/cases/reject_stmt_forms_together`, pinned through `--json`).
 */
export const validate = (ctx: CheckContext, node: Node): void => {
  visit(ctx, node, false)
}

/**
 * A label outside the compatibility dialect (WP110). It names what strict
 * writes instead: a `return` leaves any number of loops at once.
 */
const labelForbidden = (): string =>
  "A label is accepted only in the compatibility dialect: put the labelled statement in a function and `return` " +
  "where the jump leaves it, or, for `continue outer`, put the inner loop in a function that returns whether to go on"

/**
 * A `?.` whose chain is not the left operand of a `??`. `a?.b` answers
 * `undefined` where `a` is `null`, and `undefined` is not a value here, so a
 * chain has to say what it stands for then, and the only way to say it is a
 * default.
 */
const chainWithoutDefault = (): string =>
  "`?.` is allowed only in a chain that ends in `??`, whose default stands in when a link is `null`: write `a?.b ?? d`, or narrow with `!== null`"

/** NL1049: a `?.` link no dialect, or not this one, admits where it stands. */
const optionalIndexForbidden = (): string =>
  "Optional chaining `?.` is forbidden in " + LANGUAGE + " (narrow with `!== null` instead)"

/**
 * An element read the chain carries on past: a `?.[i]` that ends a `??` chain
 * or a statement chain, or, in a statement chain, any element read that ends
 * it or that a `?.` link tests. Past the end of the array JavaScript answers
 * `undefined`, which the default, the dropped statement or the next `?.`
 * absorbs, and a bounds check panics, so neither dialect admits one: the two
 * would disagree on exactly the reads a `?.` is written to survive. A plain
 * element read a `?.` tests in a `??` chain, `xs[i]?.m() ?? d`, is the strict
 * dialect's own and keeps its meaning: the `?.` tests a nullable element, and
 * the read is bounds-checked as every element read is.
 */
const finalElementLink = (): string =>
  "An element read cannot end a `?.` chain or be what a `?.` tests: past the end of the array JavaScript answers `undefined` and carries on, and the bounds check panics (test the index against `length`, or narrow the array with `!== null` and read the element into a `const`)"

/** An optional call, which no dialect admits yet: its callee has no `null` test to lower to. */
const optionalCall = (): string =>
  "An optional call `f?.()` is not supported, with or without `--compat`: call `f()` directly, or narrow `f` with `!== null` first"

/** Whether `chain`'s last link is a `?.[i]`. */
const endsInElementLink = (chain: Node): boolean =>
  chain.kind === NodeKind.Index && (chain.flags & FLAG_OPTIONAL) !== 0

/**
 * The element read in `chain` that the chain would carry on past, or null:
 * its last link when that is a `?.[i]`; for a statement, also its last link
 * when that is any element read, or an element read, plain or `?.`, whose
 * value a `?.` member link tests, parenthesised or not. `xs[i]?.m();` with `i`
 * past the end reads `undefined` in JavaScript and skips the call, where the
 * bounds check panics. A parenthesised statement, `(a?.xs[i]);`, is no
 * statement chain and is refused by the link's own rule.
 */
const carriedElement = (chain: Node, statement: boolean): Node | null => {
  if (chain.kind === NodeKind.Index && (statement || (chain.flags & FLAG_OPTIONAL) !== 0)) {
    return chain
  }
  if (!statement) {
    return null
  }
  let node = chain
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    // Parentheses change nothing here: `(xs[i])?.m();` reads the element
    // before the `?.` tests it, as `xs[i]?.m();` does.
    const receiver = unwrapParens(node.children[0])
    if (
      (node.flags & FLAG_OPTIONAL) !== 0 &&
      node.kind !== NodeKind.Call &&
      receiver.kind === NodeKind.Index
    ) {
      return receiver
    }
    node = receiver
  }
  return null
}

/**
 * The outermost `?.` member or element link of `chain`, or null when it has
 * one only where no dialect admits it: an optional call, or a final `?.[i]`.
 * It is where strict refuses a chain the compatibility dialect would admit.
 */
const admissibleLink = (chain: Node): Node | null => {
  if (endsInElementLink(chain)) {
    return null
  }
  let found: Node | null = null
  let node = chain
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    if ((node.flags & FLAG_OPTIONAL) !== 0) {
      if (node.kind === NodeKind.Call) {
        return null
      }
      if (found === null) {
        found = node
      }
    }
    node = node.children[0]
  }
  return found
}

/** Whether `chain` has a `?.[i]` link. */
const hasElementLink = (chain: Node): boolean => {
  let node = chain
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    if (node.kind === NodeKind.Index && (node.flags & FLAG_OPTIONAL) !== 0) {
      return true
    }
    node = node.children[0]
  }
  return false
}

/**
 * Admit the `?.` links of `chain`, the left operand of a `??` or, under the
 * `optional-chaining` feature, a whole statement: record each one's receiver
 * as a value the emitter tests for `null`, branching to the default or past
 * the statement. `elements` admits a `?.[i]` link too, which only that
 * feature does. A parenthesis ends a chain, as it does in TypeScript, so
 * `(a?.b).c` is refused at `?.b`, and a call's arguments are expressions of
 * their own, so a `?.` in one needs a `??` of its own.
 */
const admitChain = (ctx: CheckContext, chain: Node, elements: boolean): void => {
  let node = chain
  while (node.kind === NodeKind.Member || node.kind === NodeKind.Call || node.kind === NodeKind.Index) {
    const optional = (node.flags & FLAG_OPTIONAL) !== 0
    if (optional && (node.kind === NodeKind.Member || (elements && node.kind === NodeKind.Index))) {
      ctx.program.nodeNullTests[node.children[0].id] = true
    }
    node = node.children[0]
  }
}

/**
 * WP28 C1: the chain on the left of a `??`. Strict admits its `?.b` links;
 * `optional-chaining` admits a `?.[i]` before the last link too, and strict
 * names that feature where it refuses one the feature would admit.
 */
const admitCoalesceChain = (ctx: CheckContext, chain: Node): void => {
  const carried = carriedElement(chain, false)
  if (carried !== null) {
    ctx.error(carried, finalElementLink())
    return
  }
  const elements = ctx.compatAllows("optional-chaining")
  admitChain(ctx, chain, elements)
  if (!elements && hasElementLink(chain) && admissibleLink(chain) !== null) {
    let node = chain
    while ((node.flags & FLAG_OPTIONAL) === 0 || node.kind !== NodeKind.Index) {
      node = node.children[0]
    }
    ctx.errorFeature(node, optionalIndexForbidden(), "optional-chaining")
  }
}

/**
 * WP28 C1: a statement that is a `?.` chain, `a?.b.c()`. JavaScript skips the
 * rest of the statement where a link is `null`, and `optional-chaining` lowers
 * it to the same: each link's receiver is tested, and a `null` one branches
 * past the statement. Strict refuses it at its outermost `?.` link, naming the
 * feature; a chain neither dialect admits is left to the link's own rule.
 */
const admitStatementChain = (ctx: CheckContext, chain: Node): void => {
  const carried = carriedElement(chain, true)
  if (carried !== null) {
    ctx.error(carried, finalElementLink())
    return
  }
  if (ctx.compatAllows("optional-chaining")) {
    admitChain(ctx, chain, true)
    return
  }
  const link = admissibleLink(chain)
  if (link !== null) {
    const message = link.kind === NodeKind.Index ? optionalIndexForbidden() : chainWithoutDefault()
    ctx.errorFeature(link, message, "optional-chaining")
  }
}

const visit = (ctx: CheckContext, node: Node, inTypePosition: boolean): void => {
  rejectFunctionModifiers(ctx, node)
  // `a?.b`, `a?.[i]` and `f?.()` are the member, element and call they
  // resemble, with a flag (`src/syntax/nodes.ts`). A `?.b` is admitted in a chain
  // whose value is the left operand of a `??`, which `admitChain` marked on
  // the way down, and under `optional-chaining` so are a `?.[i]` before the
  // last link and a chain that is a whole statement. An optional call is
  // always refused.
  const optional = (node.flags & FLAG_OPTIONAL) !== 0
  if (optional && node.kind === NodeKind.Call) {
    ctx.error(node, optionalCall())
  } else if (optional && node.kind === NodeKind.Index && !ctx.program.nodeNullTests[node.children[0].id]) {
    ctx.error(node, optionalIndexForbidden())
  } else if (optional && node.kind === NodeKind.Member && !ctx.program.nodeNullTests[node.children[0].id]) {
    ctx.error(node, chainWithoutDefault())
  }
  if (node.kind === NodeKind.Binary && node.text === "??") {
    admitCoalesceChain(ctx, unwrapParens(node.children[0]))
  }
  if (node.kind === NodeKind.ExprStmt && isOptionalChain(node.children[0])) {
    admitStatementChain(ctx, node.children[0])
  }
  switch (node.kind) {
    case NodeKind.Ident: {
      const message = forbiddenValue(node.text)
      if (message.length > 0) {
        ctx.error(node, message)
      }
      break
    }
    case NodeKind.TypeRef: {
      const message = forbiddenType(node.text)
      if (message.length > 0) {
        ctx.error(node, message)
      }
      break
    }
    case NodeKind.Member:
      rejectForbiddenMember(ctx, node)
      break
    case NodeKind.Index:
      rejectForbiddenIndex(ctx, node)
      break
    case NodeKind.Bigint:
      ctx.error(node, "`bigint` literals are forbidden in " + LANGUAGE + " (use number, i32, or f64)")
      break
    case NodeKind.TypeUnion:
      // Everything but `T | null` is refused here, before the checker reports
      // the offending member on its own — `T | undefined` is a union first.
      checkNullUnion(ctx, node)
      break
    case NodeKind.Property:
      // A computed key is the property's second child, where a string key
      // would be. Its expression is not swept: `[Symbol.iterator]` is one
      // refusal, not two. A destructuring pattern's entry has no second
      // child: its key is dropped, and the checker refuses it (NL2777).
      if ((node.flags & FLAG_COMPUTED) !== 0 && node.children.length > 1) {
        ctx.error(node.children[1], computedNameForbidden())
        visit(ctx, node.children[0], inTypePosition)
        return
      }
      if (node.text === "__proto__") {
        ctx.errorAtKey(node, "`__proto__` is forbidden in " + LANGUAGE + " (no prototype chain)")
      }
      break
    case NodeKind.Field:
    case NodeKind.Method:
      // A computed name is the member's first child, where its IDENT would be.
      // WP29 P3: `nish/threads`'s `Channel` declares `[Symbol.iterator]`, the
      // one computed name it may, for Node's `for...of`; it has no signature
      // here (`collectMethod`), because the compiler lowers the loop itself.
      if ((node.flags & FLAG_COMPUTED) !== 0) {
        if (!(isIteratorMethod(node) && isThreadsSource(ctx.program))) {
          ctx.error(node.children[0], computedNameForbidden())
        }
        for (let i: i32 = 1; i < node.children.length; i++) {
          visit(ctx, node.children[i], inTypePosition)
        }
        return
      }
      break
    case NodeKind.New:
      rejectForbiddenNew(ctx, node)
      break
    case NodeKind.Call:
      rejectForbiddenCall(ctx, node)
      break
    case NodeKind.Unary: {
      const message = forbiddenOperator(node.text)
      if (message.length > 0) {
        ctx.error(node, message)
      }
      break
    }
    case NodeKind.Regex:
      ctx.error(
        node,
        "Regular expression literals are forbidden in " + LANGUAGE + " (no regex engine in the runtime)"
      )
      break
    case NodeKind.As:
      rejectForbiddenAssertion(ctx, node)
      break
    case NodeKind.Enum:
      rejectComputedEnumMembers(ctx, node)
      break
    case NodeKind.Binary: {
      const message = forbiddenOperator(node.text)
      if (message.length > 0) {
        ctx.errorFix(node, message, strictEqualityFix(ctx, node))
      }
      // WP32: `x === undefined` and `x !== undefined` are how a maybe is
      // tested, so `undefined` is let through as an operand of those two and
      // nowhere else. Whether `x` is a maybe is the checker's question.
      if (node.text === "===" || node.text === "!==") {
        for (const child of node.children) {
          if (!isUndefined(child)) {
            visit(ctx, child, inTypePosition)
          }
        }
        return
      }
      break
    }
    case NodeKind.Var:
      rejectVar(ctx, node)
      // WP32: `const a: V | undefined = m.get(k)` is the one place the maybe
      // type is spelled, and `V` itself is still swept. On a `let` the
      // checker refuses it, with the rewrite the unannotated `let` gets.
      for (const decl of node.children[0].children) {
        visitDeclaration(ctx, decl, inTypePosition)
      }
      return
    case NodeKind.ModuleConst:
      rejectVar(ctx, node)
      refuseUndefinedIn(ctx, node)
      break
    case NodeKind.Try:
      ctx.error(
        node,
        "`try`/`catch`/`finally` is forbidden in " + LANGUAGE + " (no unwinding; use `Result<T, E>`)"
      )
      break
    case NodeKind.With:
      ctx.error(node, "`with` is forbidden in " + LANGUAGE + " (no dynamic scope)")
      break
    case NodeKind.Labeled: {
      // A label names what a `break` or `continue` leaves: a loop, a block or
      // a `switch`. On anything else -- another label among them -- it names
      // nothing a jump could use. The parser has already held every jump to a
      // label around it in the same function (`Parser.parseJump`), so refusing
      // the label is refusing the jumps that name it.
      const body = node.children[0].kind
      const named =
        body === NodeKind.While ||
        body === NodeKind.Do ||
        body === NodeKind.For ||
        body === NodeKind.ForOf ||
        body === NodeKind.Block ||
        body === NodeKind.Switch
      if (!named) {
        ctx.error(
          node,
          "Labeled statements are forbidden in " + LANGUAGE + " except on a loop, a block or a `switch`"
        )
      } else if (!ctx.compatAllows("labels")) {
        ctx.errorFeature(node, labelForbidden(), "labels")
      }
      break
    }
    case NodeKind.ForOf:
      if ((node.flags & FLAG_FOR_IN) !== 0) {
        ctx.error(
          node,
          "`for...in` is forbidden in " +
            LANGUAGE +
            " (it enumerates property names, and object layout is fixed at compile time); use `for...of`"
        )
      }
      break
    case NodeKind.Decorator:
      ctx.error(node, "Decorators are forbidden in " + LANGUAGE + " (no runtime metadata or class rewriting)")
      break
    case NodeKind.Namespace:
      if (node.text === "global") {
        ctx.error(node, "`declare global` is forbidden in " + LANGUAGE + " (no global object to augment)")
      } else {
        ctx.error(
          node,
          "`namespace` and `module` blocks are forbidden in " + LANGUAGE + " (use ES module files)"
        )
      }
      break
    case NodeKind.TypeAlias:
      // The third child is the type parameter list, there only when written.
      // WP93 S1: an alias of a function type may take type parameters; it is
      // instantiated at each use, the way a generic class's field is.
      if (node.children.length > 2 && !aliasesFunctionType(node)) {
        ctx.error(
          node,
          "Generic type parameters are forbidden on a type alias in " +
            LANGUAGE +
            " unless it aliases a function type; a generic function, class or interface is monomorphised, and any other alias only renames a type that already exists"
        )
      }
      break
    case NodeKind.Import:
      rejectImportForms(ctx, node)
      return
    case NodeKind.ExportDeclaration:
      // `export { a }` is refused by pass 1 whatever it names (NL2128), and
      // nothing in it is a value for a rule here to judge.
      return
    case NodeKind.Throw:
      // WP16: `throw` never unwound, it trapped and discarded its value, so it
      // was an abort wearing the syntax of error handling. The parser still
      // reads it (so the message can point at the statement) and Phase 0
      // refuses it, exactly as stage0 does.
      ctx.error(
        node,
        "`throw` is forbidden in " +
          LANGUAGE +
          " (it aborts rather than unwinding): return a `Result<T, E>` for a failure a caller should handle, or `panic(message)` to end the process"
      )
      break
    default:
      break
  }
  for (const child of node.children) {
    visit(ctx, child, inTypePosition)
  }
}

/**
 * The import forms that are forbidden by design, in the order the source
 * writes them: `import defer` (NL1059), a module export name written as a
 * string (NL1058), and attributes after the specifier (NL1057). What an
 * import *means* — a default, a namespace, a type-only one — is pass 1a's to
 * refuse (`collectImports`).
 */
const rejectImportForms = (ctx: CheckContext, node: Node): void => {
  if ((node.flags & FLAG_DEFER) !== 0) {
    ctx.error(
      node,
      "`import defer` is forbidden in " +
        LANGUAGE +
        " (a module has no top-level code, so there is nothing to defer)"
    )
  }
  const bindings = node.children[0]
  if (bindings.kind === NodeKind.List) {
    for (const spec of bindings.children) {
      if (spec.children[0].kind === NodeKind.String) {
        ctx.error(
          spec.children[0],
          "A module export name written as a string is forbidden in " +
            LANGUAGE +
            " (an export is a declaration, and a declaration has a name; import it by that name)"
        )
      }
    }
  }
  for (const child of node.children) {
    visit(ctx, child, false)
  }
  if ((node.flags & FLAG_ATTRIBUTES) !== 0) {
    ctx.error(
      node,
      "Import attributes (`with { ... }`) are forbidden in " +
        LANGUAGE +
        " (an import names source this compiler reads, never a resource loaded at run time)"
    )
  }
}

/**
 * `async` on a method, a field or a constructor, which the parser reads as
 * the modifier it is there too, and the `*` of a generator anywhere: an
 * `async function*` is refused as the generator it is.
 */
const rejectFunctionModifiers = (ctx: CheckContext, node: Node): void => {
  const holdsModifiers =
    node.kind === NodeKind.FunctionDecl ||
    node.kind === NodeKind.Method ||
    node.kind === NodeKind.Arrow ||
    node.kind === NodeKind.Field ||
    node.kind === NodeKind.Constructor
  if (!holdsModifiers) {
    return
  }
  // WP49: a top-level function and an arrow may be `async`, and the checker
  // holds them to the rest of the rule; a method, a field and a constructor
  // may not, because a method's `this` would be a value its task keeps.
  const asyncAllowed = node.kind === NodeKind.FunctionDecl || node.kind === NodeKind.Arrow
  if ((node.flags & FLAG_ASYNC) !== 0 && (node.flags & FLAG_GENERATOR) === 0 && !asyncAllowed) {
    ctx.error(
      node,
      "Only a top-level function or an arrow may be `async`: a method, a field or a constructor cannot, because a task never keeps a `this`"
    )
  } else if ((node.flags & FLAG_GENERATOR) !== 0) {
    ctx.error(node, "Generators are forbidden in " + LANGUAGE + " (no coroutine runtime)")
  }
}

/** `var`, in a function body, a `for` head or at the top level. */
const rejectVar = (ctx: CheckContext, node: Node): void => {
  if ((node.flags & FLAG_VAR) !== 0) {
    ctx.error(node, "`var` is forbidden; use `let` or `const`")
  }
}

/** The identifier `undefined`, as a value. */
export const isUndefined = (node: Node): boolean => node.kind === NodeKind.Ident && node.text === "undefined"

/** The type `undefined`, as a union member. */
export const isUndefinedType = (node: Node): boolean =>
  node.kind === NodeKind.TypeRef && node.text === "undefined" && node.children[0].children.length === 0

/**
 * `V | undefined`, `undefined | V`, or `V | null | undefined` for a nullable
 * `V`: the spelling of the maybe type (WP32). The checker resolves exactly
 * this shape (`resolveMaybeAnnotation`), so both layers read it here.
 */
export const isMaybeAnnotation = (annotation: Node): boolean => {
  if (annotation.kind !== NodeKind.TypeUnion) {
    return false
  }
  let undefineds = 0
  let nulls = 0
  for (const member of annotation.children) {
    if (isUndefinedType(member)) {
      undefineds = undefineds + 1
    } else if (member.kind === NodeKind.TypeNull) {
      nulls = nulls + 1
    }
  }
  return undefineds === 1 && nulls <= 1 && annotation.children.length - undefineds - nulls === 1
}

/**
 * A declaration annotated with the maybe type whose initialiser is a call of
 * a member named `get` or `find` (docs/wp32-map.md §3.2: the maybe type is
 * spelled only as the annotation of a `const` initialised directly from the
 * call that answers it). Whether the receiver is a `Map` or an array, the
 * annotation its value type and the declaration a `const` is the checker's to say. Every other `T | undefined` is refused
 * below as the union it is.
 */
const isMaybeDeclaration = (decl: Node): boolean => {
  const init = unwrapParens(decl.children[2])
  const answersMaybe =
    init.kind === NodeKind.Call &&
    init.children[0].kind === NodeKind.Member &&
    (init.children[0].text === "get" || init.children[0].text === "find")
  return answersMaybe && isMaybeAnnotation(decl.children[1])
}

/**
 * `undefined` anywhere in a module constant's initialiser. The `===` exemption
 * above is for a `Map.get` result, which a module constant, folded at compile
 * time, never holds, so there it is refused as it always was.
 */
const refuseUndefinedIn = (ctx: CheckContext, node: Node): void => {
  if (isUndefined(node)) {
    ctx.error(node, undefinedForbidden())
    return
  }
  for (const child of node.children) {
    refuseUndefinedIn(ctx, child)
  }
}

/** One declaration of a `const` list, whose annotation may be the maybe type. */
const visitDeclaration = (ctx: CheckContext, decl: Node, inTypePosition: boolean): void => {
  if (!isMaybeDeclaration(decl)) {
    visit(ctx, decl, inTypePosition)
    return
  }
  visit(ctx, decl.children[0], inTypePosition)
  for (const member of decl.children[1].children) {
    if (!isUndefinedType(member)) {
      visit(ctx, member, inTypePosition)
    }
  }
  visit(ctx, decl.children[2], inTypePosition)
}

/**
 * An enum member's value has to be a literal, because a module has no code
 * that could compute one. Either every member is a string literal (a string
 * enum) or none is (a numeric enum): both lower to an `i32`, but a string
 * enum's `i32` is the member's ordinal and its string sits in a table, so a
 * member numbered by position beside members spelled by string would give one
 * enum two meanings for its integer. What the *checker* adds on top is what
 * needs the type model: a numeric literal must be an integer that fits in
 * `i32`, and a string enum's values must be distinct and UTF-8 (WP23).
 */
const rejectComputedEnumMembers = (ctx: CheckContext, node: Node): void => {
  const enumName = node.children[0].text
  let strings = false
  for (const member of node.children[1].children) {
    if (member.children[1].kind === NodeKind.String) {
      strings = true
    }
  }
  for (const member of node.children[1].children) {
    const initializer = member.children[1]
    if (strings && initializer.kind === NodeKind.Empty) {
      ctx.error(
        member.children[0],
        `String enum member \`${enumName}.${member.children[0].text}\` has no initializer: every member of an enum whose members are strings is given its own string literal`
      )
    } else if (initializer.kind === NodeKind.Template) {
      ctx.error(
        initializer,
        "An enum member's value cannot be a template literal: write it as a plain string literal, which is fixed when the enum is declared"
      )
    } else if (strings && initializer.kind !== NodeKind.String && !isNumericLiteralShape(initializer)) {
      ctx.error(
        initializer,
        "A string enum member's value must be a string literal: a computed value is not supported, because the enum's strings are a table fixed when it is declared"
      )
    } else if (
      initializer.kind !== NodeKind.Empty &&
      (strings ? initializer.kind !== NodeKind.String : !isNumericLiteralShape(initializer))
    ) {
      ctx.error(
        initializer,
        "Enum members must be numeric literals in " +
          LANGUAGE +
          ", or every member a string literal (an enum lowers to a plain integer, and one numbering cannot mix with strings)"
      )
    }
  }
}

/** A numeric literal, or one with a leading `-`: everything an enum member may be. */
const isNumericLiteralShape = (expr: Node): boolean => {
  if (expr.kind === NodeKind.Number) {
    return true
  }
  return expr.kind === NodeKind.Unary && expr.text === "-" && expr.children[0].kind === NodeKind.Number
}

const rejectForbiddenMember = (ctx: CheckContext, node: Node): void => {
  // Against the member name, as stage0 hands `access.name` to `fail`
  // (stage0's `src/validator.ts`), not against the whole access.
  if (node.text === "__proto__") {
    ctx.errorAtProperty(node, "`__proto__` access is forbidden in " + LANGUAGE + " (no prototype chain)")
    return
  }
  if (node.text === "prototype") {
    ctx.errorAtProperty(node, "`.prototype` access is forbidden in " + LANGUAGE + " (no prototype chain)")
    return
  }
  const receiver = node.children[0]
  // `import` is a keyword, so an IDENT of that name is only ever the
  // parser's receiver of `import.meta` (`src/syntax/nodes.ts`). A member access or a
  // call after it is read through and costs nothing more.
  if (receiver.kind === NodeKind.Ident && receiver.text === "import") {
    ctx.error(
      node,
      "`import.meta` is forbidden in " +
        LANGUAGE +
        " (a module has no runtime object; resolve paths at compile time)"
    )
    return
  }
  if (receiver.kind === NodeKind.Ident && receiver.text === "Object" && isShapeMutation(node.text)) {
    ctx.error(
      node,
      "`Object." + node.text + "` is forbidden in " + LANGUAGE + " (object layout is fixed at compile time)"
    )
  }
}

const rejectForbiddenIndex = (ctx: CheckContext, node: Node): void => {
  const key = node.children[1]
  if (key.kind === NodeKind.String || key.kind === NodeKind.Template) {
    ctx.error(
      key,
      "String-keyed element access is forbidden in " +
        LANGUAGE +
        "; use `obj.name` (no dynamic property lookup)"
    )
    return
  }
  if (!isNumericIndexShape(key)) {
    ctx.error(key, "Element access requires a numeric index in " + LANGUAGE + " (no dynamic property lookup)")
  }
}

const rejectForbiddenNew = (ctx: CheckContext, node: Node): void => {
  const callee = node.children[0]
  if (callee.kind !== NodeKind.Ident) {
    return
  }
  if (callee.text === "Function") {
    ctx.error(node, "`new Function` is forbidden in " + LANGUAGE + " (no interpreter at runtime)")
  } else if (callee.text === "Proxy") {
    ctx.error(node, "`new Proxy` is forbidden in " + LANGUAGE + " (no dynamic property interception)")
  }
}

const rejectForbiddenCall = (ctx: CheckContext, node: Node): void => {
  const callee = node.children[0]
  if (callee.kind !== NodeKind.Ident) {
    return
  }
  // `import` is a keyword, so an IDENT of that name is only ever the
  // parser's callee of a dynamic `import(...)` (`src/syntax/nodes.ts`).
  if (callee.text === "import") {
    ctx.error(
      node,
      "Dynamic `import()` is forbidden in " + LANGUAGE + " (modules are resolved at compile time)"
    )
  } else if (callee.text === "eval") {
    ctx.error(node, "`eval` is forbidden in " + LANGUAGE + " (no interpreter at runtime)")
  } else if (callee.text === "Function") {
    ctx.error(node, "`Function` constructor is forbidden in " + LANGUAGE + " (no interpreter at runtime)")
  }
}

/**
 * `x as any`, `<any>x`, and the same to `unknown`: stated here, ahead of the
 * type's own refusal, because the assertion is what the program wrote. Every
 * other assertion, and `satisfies`, is the checker's (NL2256).
 */
const rejectForbiddenAssertion = (ctx: CheckContext, node: Node): void => {
  const type = node.children[1]
  if ((node.flags & FLAG_SATISFIES) !== 0 || type.kind !== NodeKind.TypeRef) {
    return
  }
  if (type.text === "any") {
    ctx.error(node, "Type assertion to `any` is forbidden in " + LANGUAGE)
  } else if (type.text === "unknown") {
    ctx.error(node, "Type assertion to `unknown` is forbidden in " + LANGUAGE)
  }
}

/**
 * `T | null`, and a union of named types with at most one `null`, which the
 * resolver checks is a discriminated union of classes and interfaces
 * (`resolveUnion`). Anything else, a keyword or a scalar among the members, a
 * second `null`, `undefined`, is refused here with one message.
 */
const checkNullUnion = (ctx: CheckContext, node: Node): void => {
  let nulls = 0
  let named = 0
  for (const member of node.children) {
    if (member.kind === NodeKind.TypeNull) {
      nulls = nulls + 1
    } else if (
      member.kind === NodeKind.TypeRef &&
      !builtinTypeName(member.text) &&
      (member.children.length === 0 || member.children[0].children.length === 0)
    ) {
      named = named + 1
    }
  }
  const tagged = nulls <= 1 && named >= 2 && named + nulls === node.children.length
  if (!tagged && (nulls !== 1 || node.children.length !== 2)) {
    ctx.error(
      node,
      "Union types other than `T | null` are forbidden in " + LANGUAGE + " (values have one fixed layout)"
    )
  }
}

/** Whether a `type` alias's right-hand side, parentheses aside, is a function type (WP93 S1). */
const aliasesFunctionType = (alias: Node): boolean => {
  let body = alias.children[1]
  while (body.kind === NodeKind.TypeParen) {
    body = body.children[0]
  }
  return body.kind === NodeKind.TypeFunction
}
