/**
 * The compile-time run of a fault function (WP96 S2, `docs/LANGUAGE.md` →
 * "A fault guard"). `evaluateFault` runs a guard's pure `F` on a literal
 * argument, as the compiled program would, and answers the string `F` returns,
 * or `null` where it cannot be sure: a value or an operation outside the
 * subset below, an overflow, a division by zero, a shift past the width, an
 * out-of-range `charCodeAt`, or a run past its budget. `null` never proves a
 * site, so every doubt answers it.
 *
 * The subset is what `isFaultPure` (`src/contracts/fault.ts`) admits: integers
 * of a known width, booleans, strings and the fields of an argument object;
 * `const`/`let`, assignment to a local, `if`, `while`, `do`, `for`, `break`,
 * `continue` and `return`; integer arithmetic, comparisons and logic, `?:`,
 * templates with string or integer holes, string `+`, `.length` and
 * `.charCodeAt(i)`, `toI32`/`toI64`, and calls to other fault-pure functions
 * of the guard's module.
 *
 * The hidden flag `--emit-fault-evals <file>` (parsed in `src/compile.ts`, not
 * on `nish --help`: it is a test seam) appends one JSON line per answer to
 * `file`, as it is given, so a refused compile (NL2829) has written its
 * answers before it exits: `{"module", "function", "argument", "answer",
 * "known", "f64"}`, where `argument` is the literal's source text, `answer`
 * is `F`'s string or "unknown" with `known` false, and `f64` is whether
 * `--number-mode f64` was in force. `tests/run.js` (the `fault-eval`
 * section) runs each recorded `F` natively on the argument and compares the
 * text.
 */
import { appendTextFile } from "../driver/files"
import { isFractional, parseIntegerLiteral } from "../checker/constants"
import { FLAG_POSTFIX, Node, NodeKind } from "../syntax/nodes"
import { CheckedProgram, FunctionSig, StructInfo, FunctionRole } from "../checker/program"
import { jsonQuote } from "../support/strings"
import { T_BOOL, T_I32, T_I64, T_STRING } from "../checker/types"

/** What a value of the run is, which says the field that holds it. */
enum FaultValueKind {
  /** An integer; `width` says which. */
  Int = 0,
  /** `true` or `false`, in `int` as 1 or 0. */
  Bool = 1,
  /** A string, in `text`. */
  String = 2,
  /** An object: `names[i]` holds `fields[i]`, `null` for a field the run cannot read. */
  Object = 3,
}

/** An untyped literal's width: an `i32` in range, which takes the other operand's width. */
const W_LITERAL: i32 = 0

/** The most statements and expressions one run takes before it answers unknown. */
const FAULT_STEPS: i32 = 100000
/** The deepest call chain one run follows. */
const FAULT_DEPTH: i32 = 32
/** The most string UTF-16 code units one run builds, over all its templates and `+`s, before it answers unknown. */
const FAULT_BYTES: i32 = 1048576

/** A value the run computes. */
export class FaultValue {
  int: i64
  text: string
  names: string[]
  fields: (FaultValue | null)[]
  kind: FaultValueKind
  /** 32 or 64 for an `i32` or `i64`, `W_LITERAL` for an untyped literal. */
  width: i32
  /** The literal a call's argument was read from, for `--emit-fault-evals`; `null` for a value the run computed. */
  literal: Node | null

  constructor(kind: FaultValueKind) {
    this.kind = kind
    this.literal = null
    this.int = toI64(0)
    this.width = W_LITERAL
    this.text = ""
    this.names = []
    this.fields = []
  }
}

/** The integer `value` of `width`. */
const evalIntValue = (value: i64, width: i32): FaultValue => {
  const out = new FaultValue(FaultValueKind.Int)
  out.int = value
  out.width = width
  return out
}

/** The boolean `value`. */
const evalBoolValue = (value: boolean): FaultValue => {
  const out = new FaultValue(FaultValueKind.Bool)
  out.int = value ? toI64(1) : toI64(0)
  return out
}

/** The string `text`. */
const faultString = (text: string): FaultValue => {
  const out = new FaultValue(FaultValueKind.String)
  out.text = text
  return out
}

/** Whether `value` fits an `i32`. */
const fitsI32 = (value: i64): boolean => value >= toI64(-2147483647) - toI64(1) && value <= toI64(2147483647)

/** Whether `value` is small enough that a sum, difference or product of two such fits an `i64`. */
const small = (value: i64): boolean => value >= toI64(-2147483647) && value <= toI64(2147483647)

/** `value` as an integer of `width`, or `null` when it is out of that width's range. */
const ranged = (value: i64, width: i32): FaultValue | null =>
  width === 64 || fitsI32(value) ? evalIntValue(value, width) : null

/**
 * The integer a `Number` literal spells, of `width`, or `null` for a fraction,
 * an exponent or one too long to read without wrapping.
 */
const faultLiteralInt = (text: string, negative: boolean, width: i32): FaultValue | null => {
  if (text.length > 17 || isFractional(text) || text.indexOf("e") >= 0 || text.indexOf("E") >= 0) {
    return null
  }
  const value = parseIntegerLiteral(text)
  return ranged(negative ? toI64(0) - value : value, width)
}

/** The width a declared type gives an integer: 32 or 64, or -1 for a type the run does not hold. */
const widthOf = (type: i32): i32 => {
  if (type === T_I32) {
    return 32
  }
  return type === T_I64 ? 64 : -1
}

/**
 * The value a literal `node` spells as a `type`, the type checked for it:
 * a number, a negated number, a string or a boolean, or an object literal of
 * those whose fields `struct` lists. `null` for anything else.
 */
export const faultLiteralValue = (node: Node, type: i32, struct: StructInfo | null): FaultValue | null => {
  const out = literalValue(node, type, struct)
  if (out !== null) {
    out.literal = node
  }
  return out
}

/** `faultLiteralValue` without the literal kept. */
const literalValue = (node: Node, type: i32, struct: StructInfo | null): FaultValue | null => {
  if (node.kind === NodeKind.Paren) {
    return literalValue(node.children[0], type, struct)
  }
  if (node.kind === NodeKind.Number || (node.kind === NodeKind.Unary && node.text === "-")) {
    const negative = node.kind === NodeKind.Unary
    const digits = negative ? node.children[0] : node
    const width = widthOf(type)
    return digits.kind === NodeKind.Number && width > 0 ? faultLiteralInt(digits.text, negative, width) : null
  }
  if (node.kind === NodeKind.String) {
    return type === T_STRING ? faultString(node.text) : null
  }
  if (node.kind === NodeKind.True || node.kind === NodeKind.False) {
    return type === T_BOOL ? evalBoolValue(node.kind === NodeKind.True) : null
  }
  if (node.kind !== NodeKind.Object || struct === null || struct.type !== type) {
    return null
  }
  const out = new FaultValue(FaultValueKind.Object)
  for (const property of node.children) {
    if (property.kind !== NodeKind.Property || property.children.length !== 1) {
      return null
    }
    let field = -1
    let at = 0
    for (const info of struct.fields) {
      if (info.name === property.text) {
        field = at
      }
      at = at + 1
    }
    if (field < 0) {
      return null
    }
    out.names.push(property.text)
    // A field the run cannot hold (a nested object, a float) is read as unknown,
    // so an `F` that never reads it still runs.
    out.fields.push(literalValue(property.children[0], struct.fields[field].type, null))
  }
  return out
}

/** One call's locals, innermost last. */
class FaultFrame {
  names: string[]
  values: FaultValue[]

  constructor() {
    this.names = []
    this.values = []
  }
}

/** How a statement ended. */
enum FaultFlow {
  /** It ran to its end: the next statement runs. */
  Normal = 0,
  Break = 1,
  Continue = 2,
  Return = 3,
  /** The run cannot go on: the answer is unknown. */
  Unknown = 4,
}

/** One run's state: its budget, its depth and the value the last `return` gave. */
class FaultRun {
  /** The guard's own module, or `null` when the call is in another: then helper calls and constants answer unknown. */
  program: CheckedProgram | null
  /**
   * The width of a `.length` or a `charCodeAt`: an `i32`, or under
   * `--number-mode f64`, where both are an `f64`, an untyped literal, which the
   * run never divides, shifts or prints.
   */
  lengthWidth: i32
  steps: i32
  depth: i32
  /** The string UTF-16 code units this run has built, against `FAULT_BYTES`. */
  bytes: i32
  returned: FaultValue | null

  constructor(program: CheckedProgram | null, f64Mode: boolean) {
    this.program = program
    this.lengthWidth = f64Mode ? W_LITERAL : 32
    this.steps = 0
    this.depth = 0
    this.bytes = 0
    this.returned = null
  }

  /** `value`, with a string it built counted against `FAULT_BYTES`: `null` once the run has built more. */
  charge(value: FaultValue | null): FaultValue | null {
    if (value === null || value.kind !== FaultValueKind.String) {
      return value
    }
    if (value.text.length > FAULT_BYTES - this.bytes) {
      return null
    }
    this.bytes = this.bytes + value.text.length
    return value
  }

  /** Spend one step; false once the budget is gone. */
  step(): boolean {
    if (this.steps >= FAULT_STEPS) {
      return false
    }
    this.steps = this.steps + 1
    return true
  }

  /** `sig` called with `args`, or `null`. */
  call(sig: FunctionSig, args: FaultValue[]): FaultValue | null {
    const body = sig.body()
    if (body === null || this.depth >= FAULT_DEPTH || args.length !== sig.paramNames.length) {
      return null
    }
    const frame = new FaultFrame()
    let at = 0
    for (const name of sig.paramNames) {
      if (at < 0 || at >= args.length) {
        return null
      }
      const value = asType(args[at], sig.paramTypes[at])
      if (value === null) {
        return null
      }
      frame.names.push(name)
      frame.values.push(value)
      at = at + 1
    }
    this.depth = this.depth + 1
    if (body.kind !== NodeKind.Block) {
      // A concise arrow body is the expression it returns.
      const value = this.value(frame, body)
      this.depth = this.depth - 1
      return value
    }
    this.returned = null
    const status = this.run(frame, body)
    this.depth = this.depth - 1
    const out = this.returned
    this.returned = null
    return status === FaultFlow.Return ? out : null
  }

  /** The statements of `block`, in a scope of their own. */
  block(frame: FaultFrame, block: Node): FaultFlow {
    const mark = frame.names.length
    let status = FaultFlow.Normal
    for (const stmt of block.children) {
      status = this.run(frame, stmt)
      if (status !== FaultFlow.Normal) {
        break
      }
    }
    leave(frame, mark)
    return status
  }

  /** Run one statement. */
  run(frame: FaultFrame, stmt: Node): FaultFlow {
    if (!this.step()) {
      return FaultFlow.Unknown
    }
    switch (stmt.kind) {
      case NodeKind.Block:
        return this.block(frame, stmt)
      case NodeKind.Empty:
        return FaultFlow.Normal
      case NodeKind.ExprStmt:
        return this.value(frame, stmt.children[0]) === null ? FaultFlow.Unknown : FaultFlow.Normal
      case NodeKind.Var:
        for (const decl of stmt.children[0].children) {
          if (decl.children[0].kind !== NodeKind.Ident || decl.children[2].kind === NodeKind.Empty) {
            return FaultFlow.Unknown
          }
          const value = this.value(frame, decl.children[2])
          const typed: FaultValue | null = value === null ? null : declared(decl.children[1], value)
          if (typed === null) {
            return FaultFlow.Unknown
          }
          frame.names.push(decl.children[0].text)
          frame.values.push(typed)
        }
        return FaultFlow.Normal
      case NodeKind.If: {
        const test = this.test(frame, stmt.children[0])
        if (test < 0) {
          return FaultFlow.Unknown
        }
        return test === 1 ? this.scoped(frame, stmt.children[1]) : this.scoped(frame, stmt.children[2])
      }
      case NodeKind.While:
        return this.loop(frame, stmt.children[0], stmt.children[1], null, false)
      case NodeKind.Do:
        return this.loop(frame, stmt.children[1], stmt.children[0], null, true)
      case NodeKind.For: {
        const mark = frame.names.length
        let status = FaultFlow.Normal
        if (stmt.children[0].kind !== NodeKind.Empty) {
          status =
            stmt.children[0].kind === NodeKind.Var
              ? this.run(frame, stmt.children[0])
              : this.effect(frame, stmt.children[0])
        }
        if (status === FaultFlow.Normal) {
          status = this.loop(frame, stmt.children[1], stmt.children[3], stmt.children[2], false)
        }
        leave(frame, mark)
        return status
      }
      case NodeKind.Break:
        return stmt.text.length === 0 ? FaultFlow.Break : FaultFlow.Unknown
      case NodeKind.Continue:
        return stmt.text.length === 0 ? FaultFlow.Continue : FaultFlow.Unknown
      case NodeKind.Return: {
        if (stmt.children.length === 0 || stmt.children[0].kind === NodeKind.Empty) {
          return FaultFlow.Unknown
        }
        const value = this.value(frame, stmt.children[0])
        if (value === null) {
          return FaultFlow.Unknown
        }
        this.returned = value
        return FaultFlow.Return
      }
      default:
        return FaultFlow.Unknown
    }
  }

  /** `stmt` in a scope of its own: the body of an `if` or a loop. */
  scoped(frame: FaultFrame, stmt: Node): FaultFlow {
    const mark = frame.names.length
    const status = this.run(frame, stmt)
    leave(frame, mark)
    return status
  }

  /** An expression run for its effect. */
  effect(frame: FaultFrame, node: Node): FaultFlow {
    return this.value(frame, node) === null ? FaultFlow.Unknown : FaultFlow.Normal
  }

  /** A loop: `test` (none for an empty `for` test) before each pass, or after it for a `do`, and `next` after each. */
  loop(frame: FaultFrame, test: Node, body: Node, next: Node | null, after: boolean): FaultFlow {
    let first = after
    while (true) {
      if (!first && test.kind !== NodeKind.Empty) {
        const go = this.test(frame, test)
        if (go < 0) {
          return FaultFlow.Unknown
        }
        if (go === 0) {
          return FaultFlow.Normal
        }
      }
      first = false
      const status = this.scoped(frame, body)
      if (status === FaultFlow.Break) {
        return FaultFlow.Normal
      }
      if (status === FaultFlow.Return || status === FaultFlow.Unknown) {
        return status
      }
      if (next !== null && next.kind !== NodeKind.Empty && this.effect(frame, next) !== FaultFlow.Normal) {
        return FaultFlow.Unknown
      }
      if (!this.step()) {
        return FaultFlow.Unknown
      }
    }
  }

  /** A condition: 1 for true, 0 for false, -1 for unknown. */
  test(frame: FaultFrame, node: Node): i32 {
    const value = this.value(frame, node)
    if (value === null || value.kind !== FaultValueKind.Bool) {
      return -1
    }
    return value.int === toI64(1) ? 1 : 0
  }

  /** The value of `node`, or `null`. */
  value(frame: FaultFrame, node: Node): FaultValue | null {
    if (!this.step()) {
      return null
    }
    switch (node.kind) {
      case NodeKind.Paren:
        return this.value(frame, node.children[0])
      case NodeKind.Number:
        return faultLiteralInt(node.text, false, W_LITERAL)
      case NodeKind.String:
        return faultString(node.text)
      case NodeKind.True:
        return evalBoolValue(true)
      case NodeKind.False:
        return evalBoolValue(false)
      case NodeKind.Ident:
        return this.read(frame, node.text)
      case NodeKind.Template:
        return this.template(frame, node)
      case NodeKind.Member:
        return this.member(frame, node)
      case NodeKind.Conditional: {
        const test = this.test(frame, node.children[0])
        if (test < 0) {
          return null
        }
        return this.value(frame, test === 1 ? node.children[1] : node.children[2])
      }
      case NodeKind.Unary:
        return this.unary(frame, node)
      case NodeKind.Binary:
        return this.binary(frame, node)
      case NodeKind.Call:
        return this.callNode(frame, node)
      default:
        return null
    }
  }

  /** A name: the innermost local, else a literal constant of the guard's module. */
  read(frame: FaultFrame, name: string): FaultValue | null {
    let at = frame.names.length - 1
    while (at >= 0) {
      if (frame.names[at] === name) {
        return frame.values[at]
      }
      at = at - 1
    }
    const program = this.program
    if (program === null) {
      return null
    }
    for (const decl of program.file.children) {
      if (decl.kind !== NodeKind.ModuleConst) {
        continue
      }
      for (const binding of decl.children[0].children) {
        if (binding.children[0].kind === NodeKind.Ident && binding.children[0].text === name) {
          const init = binding.children[2]
          const literal = this.literal(init)
          return literal === null ? null : declared(binding.children[1], literal)
        }
      }
    }
    return null
  }

  /** A literal constant's initialiser: a number, a negated number, a string or a boolean. */
  literal(node: Node): FaultValue | null {
    if (node.kind === NodeKind.Unary && node.text === "-" && node.children[0].kind === NodeKind.Number) {
      return faultLiteralInt(node.children[0].text, true, W_LITERAL)
    }
    if (
      node.kind === NodeKind.Number ||
      node.kind === NodeKind.String ||
      node.kind === NodeKind.True ||
      node.kind === NodeKind.False
    ) {
      return this.value(new FaultFrame(), node)
    }
    return null
  }

  /** A template: its text, and each hole a string or an `i32`/`i64`, printed in decimal as the runtime prints it. */
  template(frame: FaultFrame, node: Node): FaultValue | null {
    const pieces: string[] = []
    let length: i32 = 0
    for (const part of node.children) {
      let piece = ""
      if (part.kind === NodeKind.TemplateText) {
        piece = part.text
      } else {
        const value = this.value(frame, part)
        if (value === null) {
          return null
        }
        if (value.kind === FaultValueKind.String) {
          piece = value.text
        } else if (value.kind === FaultValueKind.Int && value.width !== W_LITERAL) {
          piece = `${value.int}`
        } else {
          // An untyped number is an `f64` under `--number-mode f64`, which prints otherwise.
          return null
        }
      }
      if (piece.length > FAULT_BYTES - length) {
        return null
      }
      length = length + piece.length
      pieces.push(piece)
    }
    const text = pieces.join("")
    return this.charge(faultString(text))
  }

  /** `s.length` on a string, or a field of an argument object. */
  member(frame: FaultFrame, node: Node): FaultValue | null {
    const receiver = this.value(frame, node.children[0])
    if (receiver === null) {
      return null
    }
    if (receiver.kind === FaultValueKind.String) {
      return node.text === "length" ? evalIntValue(toI64(receiver.text.length), this.lengthWidth) : null
    }
    if (receiver.kind !== FaultValueKind.Object) {
      return null
    }
    let at = 0
    for (const name of receiver.names) {
      if (name === node.text) {
        return receiver.fields[at]
      }
      at = at + 1
    }
    return null
  }

  /** `!`, unary `-`, `~`, and `++`/`--` on a local. */
  unary(frame: FaultFrame, node: Node): FaultValue | null {
    if (node.text === "++" || node.text === "--") {
      const target = node.children[0]
      const old: FaultValue | null = target.kind === NodeKind.Ident ? this.read(frame, target.text) : null
      if (old === null || old.kind !== FaultValueKind.Int) {
        return null
      }
      const next = evalArithmetic(node.text === "++" ? "+" : "-", old, evalIntValue(toI64(1), W_LITERAL))
      if (next === null || !this.assign(frame, target.text, next)) {
        return null
      }
      return (node.flags & FLAG_POSTFIX) !== 0 ? old : next
    }
    const operand = this.value(frame, node.children[0])
    if (operand === null) {
      return null
    }
    if (node.text === "!") {
      return operand.kind === FaultValueKind.Bool ? evalBoolValue(operand.int === toI64(0)) : null
    }
    if (operand.kind !== FaultValueKind.Int) {
      return null
    }
    if (node.text === "-") {
      return evalArithmetic("-", evalIntValue(toI64(0), operand.width), operand)
    }
    if (node.text === "~") {
      return evalIntValue(toI64(-1) - operand.int, operand.width)
    }
    return null
  }

  /** Store `value` in the innermost local `name`; false when there is none. */
  assign(frame: FaultFrame, name: string, value: FaultValue): boolean {
    let at = frame.names.length - 1
    while (at >= 0) {
      if (frame.names[at] === name) {
        const old = frame.values[at]
        if (old.kind !== value.kind) {
          return false
        }
        // The local keeps its declared width: an untyped literal stored in an `i32` is an `i32`.
        const stored =
          value.kind === FaultValueKind.Int && value.width === W_LITERAL
            ? ranged(value.int, old.width)
            : value
        if (stored === null || (value.kind === FaultValueKind.Int && stored.width !== old.width)) {
          return false
        }
        frame.values[at] = stored
        return true
      }
      at = at - 1
    }
    return false
  }

  /** A binary operator: assignment, `&&`/`||`, comparison, string `+` or integer arithmetic. */
  binary(frame: FaultFrame, node: Node): FaultValue | null {
    const op = node.text
    if (op === "=" || (op.length >= 2 && op.charCodeAt(op.length - 1) === 61 && evalIsCompound(op))) {
      const target = node.children[0]
      if (target.kind !== NodeKind.Ident) {
        return null
      }
      // A compound assignment reads the target before its right side runs, as native code does:
      // in `n += n++` the old `n` is the one before the `++`.
      const old: FaultValue | null = op === "=" ? null : this.read(frame, target.text)
      if (op !== "=" && old === null) {
        return null
      }
      let value = this.value(frame, node.children[1])
      if (value !== null && old !== null) {
        value = this.charge(combine(op.substring(0, op.length - 1), old, value))
      }
      return value !== null && this.assign(frame, target.text, value) ? value : null
    }
    if (op === "&&" || op === "||") {
      const left = this.test(frame, node.children[0])
      if (left < 0) {
        return null
      }
      if ((op === "&&" && left === 0) || (op === "||" && left === 1)) {
        return evalBoolValue(left === 1)
      }
      const right = this.test(frame, node.children[1])
      return right < 0 ? null : evalBoolValue(right === 1)
    }
    const left = this.value(frame, node.children[0])
    if (left === null) {
      return null
    }
    const right = this.value(frame, node.children[1])
    return right === null ? null : this.charge(combine(op, left, right))
  }

  /** A call: `s.charCodeAt(i)`, `toI32`/`toI64`, or a fault-pure function of the guard's module. */
  callNode(frame: FaultFrame, node: Node): FaultValue | null {
    const callee = node.children[0]
    const args: FaultValue[] = []
    for (const arg of node.children[1].children) {
      const value = this.value(frame, arg)
      if (value === null) {
        return null
      }
      args.push(value)
    }
    if (callee.kind === NodeKind.Member) {
      const receiver = this.value(frame, callee.children[0])
      if (
        receiver === null ||
        receiver.kind !== FaultValueKind.String ||
        callee.text !== "charCodeAt" ||
        args.length !== 1
      ) {
        return null
      }
      const index = args[0]
      if (
        index.kind !== FaultValueKind.Int ||
        index.int < toI64(0) ||
        index.int >= toI64(receiver.text.length)
      ) {
        return null
      }
      return evalIntValue(toI64(receiver.text.charCodeAt(toI32(index.int))), this.lengthWidth)
    }
    if (callee.kind !== NodeKind.Ident) {
      return null
    }
    if ((callee.text === "toI32" || callee.text === "toI64") && args.length === 1) {
      // `isFaultPure` admitted the name as the builtin only where the module declares no other.
      const value = args[0]
      return value.kind === FaultValueKind.Int ? ranged(value.int, callee.text === "toI32" ? 32 : 64) : null
    }
    const program = this.program
    if (program === null) {
      return null
    }
    let found: FunctionSig | null = null
    for (const sig of program.functions) {
      if (sig.sourceName === callee.text) {
        if (found !== null) {
          return null
        }
        found = sig
      }
    }
    return found === null || found.role !== FunctionRole.Free ? null : this.call(found, args)
  }
}

/** Drop the locals declared since `mark`. */
const leave = (frame: FaultFrame, mark: i32): void => {
  while (frame.names.length > mark) {
    frame.names.pop()
    frame.values.pop()
  }
}

/** Whether `op` is a compound assignment the run takes. */
const evalIsCompound = (op: string): boolean =>
  op === "+=" ||
  op === "-=" ||
  op === "*=" ||
  op === "/=" ||
  op === "%=" ||
  op === "&=" ||
  op === "|=" ||
  op === "^=" ||
  op === "<<=" ||
  op === ">>="

/** `value` as a parameter of `type`, or `null` where they disagree. */
const asType = (value: FaultValue, type: i32): FaultValue | null => {
  if (value.kind === FaultValueKind.Int) {
    const width = widthOf(type)
    if (width < 0 || (value.width !== W_LITERAL && value.width !== width)) {
      return null
    }
    return ranged(value.int, width)
  }
  if (value.kind === FaultValueKind.String) {
    return type === T_STRING ? value : null
  }
  if (value.kind === FaultValueKind.Bool) {
    return type === T_BOOL ? value : null
  }
  return value
}

/** `value` as a local declared with the annotation `type` (`Empty` for none), or `null`. */
const declared = (type: Node, value: FaultValue): FaultValue | null => {
  if (type.kind === NodeKind.Empty) {
    return value
  }
  // A `TypeRef` keeps its type arguments as one list child, empty for `i32`.
  if (type.kind !== NodeKind.TypeRef || (type.children.length > 0 && type.children[0].children.length > 0)) {
    return null
  }
  if (type.text === "string") {
    return value.kind === FaultValueKind.String ? value : null
  }
  if (type.text === "boolean") {
    return value.kind === FaultValueKind.Bool ? value : null
  }
  if (value.kind !== FaultValueKind.Int) {
    return null
  }
  if (type.text === "number") {
    return value
  }
  if (type.text === "i32" || type.text === "i64") {
    const width = type.text === "i32" ? 32 : 64
    return value.width === W_LITERAL || value.width === width ? ranged(value.int, width) : null
  }
  return null
}

/** `left op right` for a comparison, string `+` or an integer operator. */
const combine = (op: string, left: FaultValue, right: FaultValue): FaultValue | null => {
  if (op === "===" || op === "!==") {
    if (
      left.kind !== right.kind ||
      left.kind === FaultValueKind.Object ||
      (left.kind === FaultValueKind.Int && sharedWidth(left, right) < 0)
    ) {
      return null
    }
    const same = left.kind === FaultValueKind.String ? left.text === right.text : left.int === right.int
    return evalBoolValue(op === "===" ? same : !same)
  }
  if (left.kind === FaultValueKind.String || right.kind === FaultValueKind.String) {
    return op === "+" &&
      left.kind === FaultValueKind.String &&
      right.kind === FaultValueKind.String &&
      left.text.length <= FAULT_BYTES - right.text.length
      ? faultString(left.text + right.text)
      : null
  }
  if (left.kind !== FaultValueKind.Int || right.kind !== FaultValueKind.Int) {
    return null
  }
  if (op === "<" || op === "<=" || op === ">" || op === ">=") {
    if (sharedWidth(left, right) < 0) {
      return null
    }
    const a = left.int
    const b = right.int
    if (op === "<" || op === "<=") {
      return evalBoolValue(op === "<" ? a < b : a <= b)
    }
    return evalBoolValue(op === ">" ? a > b : a >= b)
  }
  return evalArithmetic(op, left, right)
}

/** The width two integers share: one's, where the other is an untyped literal; -1 where they differ. */
const sharedWidth = (left: FaultValue, right: FaultValue): i32 => {
  if (left.width === W_LITERAL) {
    return right.width
  }
  if (right.width === W_LITERAL || right.width === left.width) {
    return left.width
  }
  return -1
}

/**
 * An integer operator with Nish's semantics, or `null` where the program would
 * panic or the run cannot be sure: an overflow, a division by zero, a shift
 * past the width, or a division or shift of an untyped literal (an `f64` under
 * `--number-mode f64`).
 */
const evalArithmetic = (op: string, left: FaultValue, right: FaultValue): FaultValue | null => {
  const width = sharedWidth(left, right)
  if (width < 0) {
    return null
  }
  const a = left.int
  const b = right.int
  if (op === "+" || op === "-" || op === "*") {
    // Two `i32`s, or two `i64`s under 2^31, cannot overflow an `i64`; the range check finds an `i32` overflow.
    if (width === 64 && (!small(a) || !small(b))) {
      return null
    }
    if (op === "*") {
      return ranged(a * b, width)
    }
    return ranged(op === "+" ? a + b : a - b, width)
  }
  if (op === "&" || op === "|" || op === "^") {
    if (op === "^") {
      return evalIntValue(a ^ b, width)
    }
    return evalIntValue(op === "&" ? a & b : a | b, width)
  }
  if (width === W_LITERAL || left.width === W_LITERAL) {
    return null
  }
  if (op === "/" || op === "%") {
    const lowest = width === 32 ? toI64(-2147483647) - toI64(1) : toI64(0)
    if (b === toI64(0) || (b === toI64(-1) && (width === 64 || a === lowest))) {
      return null
    }
    return evalIntValue(op === "/" ? a / b : a % b, width)
  }
  if (op === "<<" || op === ">>" || op === ">>>") {
    if (b < toI64(0) || b >= toI64(width) || (op === ">>>" && a < toI64(0))) {
      return null
    }
    if (op === "<<") {
      // The bits a shift drops are not modelled: a result outside the width answers unknown.
      return small(a) && b < toI64(31) ? ranged(a << b, width) : null
    }
    return evalIntValue(a >> b, width)
  }
  return null
}

/**
 * What `f` returns on `arg`, its one argument, or `null` where the run cannot
 * be sure. `program` is `f`'s own module, where helper calls and module
 * constants are found; `null` when the call is in another, and then those
 * answer unknown. `f64Mode` is whether `--number-mode f64` is in force.
 */
export const evaluateFault = (
  program: CheckedProgram | null,
  f64Mode: boolean,
  f: FunctionSig,
  arg: FaultValue
): string | null => {
  const run = new FaultRun(program, f64Mode)
  const out = run.call(f, [arg])
  let answer: string | null = null
  if (out !== null && out.kind === FaultValueKind.String) {
    answer = out.text
  }
  const length = FAULT_EVALS_FILE[0]
  if (length > 0) {
    const units: string[] = []
    for (let i: i32 = 1; i <= length && i < FAULT_EVALS_FILE.length; i++) {
      units.push(String.fromCharCode(FAULT_EVALS_FILE[i]))
    }
    recordFaultEval(units.join(""), f64Mode, f, arg, answer)
  }
  return answer
}

/**
 * The file `--emit-fault-evals` names, as its length and then its UTF-16
 * units; a length of 0 (the zero-filled start) when the flag is not given.
 * Module storage, the one place a module keeps state, and spelled out rather
 * than held as an index into `process.argv`, which only an entry may read.
 */
const FAULT_EVALS_FILE = new Int32Array(4097)

/**
 * Turns on `--emit-fault-evals`: `evaluateFault` appends each answer to
 * `file`. The caller has emptied the file.
 * @param file the file to append to
 * @returns false, turning nothing on, for a name longer than 4096 units
 */
export const emitFaultEvals = (file: string): boolean => {
  if (file.length === 0 || file.length >= FAULT_EVALS_FILE.length) {
    return false
  }
  FAULT_EVALS_FILE[0] = file.length
  for (let i: i32 = 0; i < file.length && i + 1 < FAULT_EVALS_FILE.length; i++) {
    FAULT_EVALS_FILE[i + 1] = file.charCodeAt(i)
  }
  return true
}

/** The TypeScript `node`, a literal `faultLiteralValue` read, spells; "" for a node it cannot spell. */
const literalSource = (node: Node): string => {
  if (node.kind === NodeKind.Paren && node.children.length === 1) {
    const inner = literalSource(node.children[0])
    return inner.length > 0 ? `(${inner})` : ""
  }
  if (node.kind === NodeKind.Number) {
    return node.text
  }
  if (node.kind === NodeKind.Unary && node.text === "-" && node.children.length === 1) {
    const inner = literalSource(node.children[0])
    return inner.length > 0 ? `-${inner}` : ""
  }
  if (node.kind === NodeKind.String) {
    return jsonQuote(node.text)
  }
  if (node.kind === NodeKind.True || node.kind === NodeKind.False) {
    return node.kind === NodeKind.True ? "true" : "false"
  }
  if (node.kind !== NodeKind.Object) {
    return ""
  }
  const fields: string[] = []
  for (const property of node.children) {
    const value =
      property.kind === NodeKind.Property && property.children.length === 1
        ? literalSource(property.children[0])
        : ""
    if (value.length === 0) {
      return ""
    }
    fields.push(`${property.text}: ${value}`)
  }
  return `{ ${fields.join(", ")} }`
}

/** Appends one `--emit-fault-evals` line to `file`: `f` run on `arg` answered `answer`. */
const recordFaultEval = (
  file: string,
  f64Mode: boolean,
  f: FunctionSig,
  arg: FaultValue,
  answer: string | null
): void => {
  const origin = f.origin
  const literal = arg.literal
  const source = jsonQuote(origin === null ? "" : origin.path)
  const argument = jsonQuote(literal === null ? "" : literalSource(literal))
  const said = jsonQuote(answer ?? "unknown")
  appendTextFile(
    file,
    `{"module":${source},"function":${jsonQuote(f.sourceName)},"argument":${argument},"answer":${said},` +
      `"known":${answer === null ? "false" : "true"},"f64":${f64Mode ? "true" : "false"}}\n`
  )
}
