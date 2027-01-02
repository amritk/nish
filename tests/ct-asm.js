/**
 * The WP34 N6 assembly check: does a constant-time function stay constant time
 * after LLVM has seen it?
 *
 * `ctSelect` and `ctEq` are lowered behind an optimisation barrier so that
 * `opt -O2` cannot turn a mask back into a `select` and `llc` cannot turn that
 * `select` into a branch (docs/LANGUAGE.md, "Constant time"). A golden `.ll`
 * cannot show that the promise holds, because the promise is about the machine
 * code: this reads the `.s` that `clang -O2 -S` writes for x86-64 and aarch64
 * and refuses, inside each function a fixture names,
 *
 *   - **any conditional branch** — `j<cc>` (every `j` but `jmp`), `loop`,
 *     `jrcxz` on x86-64; `b.<cond>`, `cbz`, `cbnz`, `tbz` and `tbnz` on
 *     aarch64 — whether or not it depends on a secret, because a function
 *     that is straight-line cannot leak through its branches at all;
 *   - **any call to code this check does not read** — and so any jump out of
 *     the function too: a `jmp` or `b` to a symbol is a tail call, and `br` or
 *     an indirect `jmp` goes who knows where. A call to a function whose body
 *     is in the same listing is not refused but followed (below);
 *   - **any load or store whose address depends on a secret**;
 *   - **any instruction whose latency depends on its operands, given a
 *     secret** — an integer divide (`div`, `idiv`; `udiv`, `sdiv`) or a
 *     floating-point divide or square root — because a divide takes as long
 *     as its operands say on every processor this targets, and so says what
 *     they were without a branch.
 *
 * The last two are a taint analysis over registers, and it is only as good as what
 * it models, so here is what that is. A register is *secret* when it holds a
 * secret argument the fixture names, a byte loaded out of an array whose
 * contents the fixture calls secret, or any value computed from one — the
 * condition flags included, so `sete` or `csetm` after a secret compare is
 * secret. "Loaded out of an array" means loaded through a pointer that itself
 * came out of memory: an array is a header whose `data` field is loaded first,
 * so the header read is public and the element read behind it is not.
 *
 * **The stack is followed by offset.** The model knows where the stack pointer
 * is relative to where it was on entry, through every `push`, `pop`, `sub` and
 * pre- or post-indexed store, and it knows which registers hold a stack
 * address and at which offset (`lea 16(%rsp)`, `add x8, sp, #16`, a frame
 * pointer, a copy of any of them). Each byte stored to the stack keeps the
 * taint of what was stored, so a value spilled and reloaded, or an array the
 * function builds on its own stack and reads back, comes back exactly as it
 * went in, whichever register the address was spelled through. A pointer to
 * the stack that is itself reloaded from the stack stays a pointer to the
 * stack, but one written anywhere else is refused (`escape`), because the model
 * could no longer tell which writes land in the frame.
 *
 * **A call is followed into the callee.** A ladder step or a window step is
 * a sequence of field operations that LLVM does not inline, so it calls them.
 * When the callee's body is in the same listing, the call is not refused: the
 * callee is read on the caller's own state, from a return address pushed where
 * the call pushes it, so its arguments carry exactly the taint they have, what
 * it stores into the caller's frame lands in the bytes it lands in, and a
 * violation inside it is reported at the call. A callee elsewhere, the
 * runtime's for one, is code this check does not read, and a chain of calls
 * deeper than `CALL_DEPTH` is refused rather than followed.
 *
 * Where the model cannot be exact it errs towards refusing. The flags only ever
 * gain a secret, since telling apart the instructions that leave them alone is
 * a table this would get wrong. A write to an 8- or 16-bit register, a lane
 * insert or a bit-set keeps the taint already in the register. A store whose
 * width or place this cannot tell only ever adds taint to the bytes it may
 * have written, and a read it cannot place is secret if any stack byte might
 * be. A `set<cc>` writes the one byte it names. A register whose low byte
 * alone is public keeps that through a spill of the whole register, for a read
 * of that one byte. A read at an index this
 * cannot place is a stack address only if it is eight bytes wide, so an
 * element of an array built on the stack is not mistaken for the frame's
 * pointer to it. The pass runs once, in order, which is exact for
 * straight-line code; code with a conditional branch has already failed,
 * unless the fixture asks for `loops` (below). Memory other than the stack
 * is not followed byte by byte, but in a module read whole
 * (`moduleViolations`), where each object is a region of its own: a secret
 * stored there makes every element read from then on secret, since it could
 * come back through another pointer. `tests/run.js` holds each of these
 * corners to a hand-written leak the check must refuse; the stack, call and
 * region rules' own corners are at the foot of this file and are checked when
 * it loads; and `ct_asm_x25519` holds the call rule to one leak in real
 * compiler output.
 *
 * A fixture says which functions to read and what is secret in comments:
 *
 * ```ts
 * // ct-check: macEqual secret=contents
 * // ct-check: selectU32 secret=mask,a,b
 * // ct-check: naiveEqual secret=contents expect=branch
 * ```
 *
 * `secret=` names parameters, or `contents` for the elements of every array
 * argument. `expect=<kind>` marks a function written to fail, which is how the
 * suite proves the check can: it must find a violation of that kind (`branch`,
 * `call`, `load` for a load or a store, `latency`). `via=<callee>` adds that the
 * violation must be found inside that callee, reached by following a call, so
 * a fixture can show the following happens rather than that LLVM inlined it.
 * `tests/cases/ct_asm_refused` holds one such function for every rule, and
 * `SEEDED` at the foot of this file is the list it must keep.
 *
 * **`loops` reads a loop whole.** A function marked `loops` is read with its
 * labels (`settle`): each label's state is the join of every edge into it,
 * back edges included, and the walk repeats until no label's state grows, so
 * a secret carried across the back edge reaches the top of the loop. A
 * conditional branch is then refused only if its flags are secret, so a loop
 * on a public counter passes and one that stops on a secret does not; the
 * callees are read the same way. A `loops` function must reach a back edge,
 * a branch or jump to a label at or above it, in its own body or a callee it
 * follows (`noloop`): a forward branch, as a bounds check left in an unrolled
 * body, is no loop, and a check that read none would pass whatever the loop
 * did. A function clang unrolls whole, its loops gone and a public guard
 * left, is marked `branches` instead: read the same way, its branches judged
 * by their flags, and no loop claimed for it. A call to a `nish_panic_*` runtime function ends its
 * path: the branch that reaches it has been judged already, and a panic does
 * not return.
 */

import fs from "node:fs"
import path from "node:path"

/**
 * What each `expect=` kind refuses, in the words the suite's check names use.
 * `ctSpecs` reads the kinds from these keys, so a kind it accepts always has a
 * name, and a `call` or `latency` seed is never reported as a branch (CT-14).
 */
const EXPECT_KINDS = {
  branch: "a conditional branch",
  call: "a call to code the check does not read",
  load: "a load or store at a secret address",
  latency: "an instruction whose latency depends on a secret",
  noloop: "no loop where a `loops` check expects one",
}

const KINDS = Object.keys(EXPECT_KINDS).join("|")

/** Parameter types a fixture may give a function: each arrives in one general register. */
const REGISTER_PARAM = /^(?:[iu](?:8|16|32|64)|boolean|[\w<>, ]+\[\])$/

/**
 * Every `// ct-check:` line of a fixture, with each secret parameter turned into
 * its position from the function's own signature. A spec that cannot be read
 * exactly carries `problems`, which the suite fails on: a misspelt secret would
 * otherwise leave a register untainted and the check reading as a pass. Each
 * spec also carries the parameter and return types, which is what
 * `tests/ct-timing.js` calls the function with.
 */
export const ctSpecs = (source) => {
  const specs = []
  for (const line of source.split("\n").filter((l) => l.startsWith("// ct-check"))) {
    const m = line.match(
      new RegExp(
        `^// ct-check: (\\w+) secret=([\\w,]+)( loops| branches)?(?: expect=(${KINDS})(?: via=(\\w+))?)?\\s*$`
      )
    )
    if (m === null) {
      specs.push({
        name: line,
        problems: [
          `not \`// ct-check: <fn> secret=<names> [loops|branches] [expect=${KINDS} [via=<callee>]]\``,
        ],
      })
      continue
    }
    const [, name, secret, loops, expect, via] = m
    const signature = source.match(new RegExp(`export const ${name} = \\(([^)]*)\\)(?::\\s*([^=]+?))?\\s*=>`))
    const params = signature === null || signature[1].trim().length === 0 ? [] : signature[1].split(",")
    const names = params.map((p) => p.split(":")[0].trim())
    const types = params.map((p) => (p.split(":")[1] ?? "").trim())
    const problems = signature === null ? [`no \`export const ${name}\` in the fixture`] : []
    // Parameters are matched to argument registers by position, which holds
    // only while every one takes a general register and there are no more of
    // them than the smaller target has (six on x86-64).
    types.forEach((type, i) => {
      if (!REGISTER_PARAM.test(type)) {
        problems.push(`parameter ${names[i]}: ${type} does not arrive in a general register`)
      }
    })
    if (params.length > 6) {
      problems.push(`${params.length} parameters: past six, x86-64 passes them on the stack`)
    }
    const secrets = secret.split(",").filter((n) => n !== "contents")
    for (const unknown of secrets.filter((n) => !names.includes(n))) {
      problems.push(`secret=${unknown} names no parameter`)
    }
    // `contents` of a function with no array argument taints nothing, and a
    // check with nothing secret passes whatever the function does.
    if (secrets.length === 0 && !types.some((type) => type.endsWith("[]"))) {
      problems.push(
        "secret=contents, and no parameter is an array: nothing is secret, so the check proves nothing"
      )
    }
    const promises = {
      none: "no branch, call, secret-indexed access or secret-dependent latency",
      " loops":
        "loops on public bounds only; no secret branch, call, secret-indexed access or secret-dependent latency",
      " branches":
        "branches on public values only, no loop left; no secret branch, call, secret-indexed access or secret-dependent latency",
    }
    const clean = promises[loops ?? "none"]
    specs.push({
      name,
      problems,
      contents: secret.split(",").includes("contents"),
      secretArgs: secrets.map((n) => names.indexOf(n)),
      types,
      returns: signature === null || signature[2] === undefined ? "void" : signature[2].trim(),
      loops: loops !== undefined,
      // `branches` reads the body as `loops` does but claims no loop: clang
      // unrolled it, and what is left is a public guard and straight code.
      needsLoop: loops !== " branches",
      expect: expect ?? null,
      via: via ?? null,
      // What the suite names the check by: clean, or refused for its kind and where.
      promise:
        expect === undefined
          ? clean
          : `refused for ${EXPECT_KINDS[expect]}${via === undefined ? "" : ` inside ${via}`}`,
    })
  }
  return specs
}

/** The whole listing each body was read from, so that a call can find its callee's body. */
const LISTINGS = new WeakMap()

/** The bodies already read out of each listing: a loop settles by walking its calls again and again. */
const BODIES = new WeakMap()

/**
 * The instruction lines of `symbol` in the lines of an ELF `.s` for `target`, from its label to the
 * `.Lfunc_end` LLVM writes after it: no directives, labels or comments. `null`
 * when the symbol is not there, which the caller treats as a failure — a check
 * that read nothing has proved nothing. With `labels`, each local label is
 * kept as its own line (`.LBB0_3:`), for tests/ct-asm-runtime.js, which reads
 * the control flow between them.
 */
export const functionBody = (lines, symbol, target, { labels = false } = {}) => {
  const key = `${symbol} ${target.name} ${labels}`
  const known = BODIES.get(lines) ?? new Map()
  BODIES.set(lines, known)
  if (known.has(key)) {
    return known.get(key)
  }
  const start = lines.findIndex((line) => line.startsWith(`${symbol}:`))
  if (start < 0) {
    known.set(key, null)
    return null
  }
  const body = []
  known.set(key, body)
  for (let i = start + 1; i < lines.length; i++) {
    if (/^\.Lfunc_end\d+:/.test(lines[i])) {
      break
    }
    const text = lines[i].replace(target.comment, "").trim()
    if (labels && /^\.L\w+:$/.test(text)) {
      body.push(text)
      continue
    }
    if (text.length === 0 || text.startsWith(".") || text.endsWith(":")) {
      continue
    }
    body.push(text)
  }
  LISTINGS.set(body, lines)
  return body
}

/** Split operands on the commas outside `()`, `[]` and `{}`. */
const splitOperands = (text) => {
  const out = []
  let depth = 0
  let current = ""
  for (const ch of text) {
    if (ch === "(" || ch === "[" || ch === "{") {
      depth++
    } else if (ch === ")" || ch === "]" || ch === "}") {
      depth--
    }
    if (ch === "," && depth === 0) {
      out.push(current.trim())
      current = ""
    } else {
      current += ch
    }
  }
  if (current.trim().length > 0) {
    out.push(current.trim())
  }
  return out
}

/** An x86-64 register, as the one physical register every width of it names. */
const x86Register = (name) => {
  const r = name.replace(/^%/, "")
  const legacy = r.match(/^[re]?([abcd])[xlh]$/)
  if (legacy !== null) {
    return legacy[1]
  }
  const indexed = r.match(/^[re]?(si|di|bp|sp)l?$/)
  if (indexed !== null) {
    return indexed[1]
  }
  const numbered = r.match(/^(r\d+)[dwb]?$/)
  if (numbered !== null) {
    return numbered[1]
  }
  const vector = r.match(/^[xyz]mm(\d+)$/)
  if (vector !== null) {
    return `v${vector[1]}`
  }
  return r
}

/** An aarch64 register, likewise: `x3` and `w3` are `r3`; `q0`, `d0` and `v0.16b` are `v0`. */
const armRegister = (name) => {
  const r = name.split(".")[0].replace(/\[\d+\]$/, "")
  const general = r.match(/^[xw](\d+)$/)
  if (general !== null) {
    return `r${general[1]}`
  }
  const vector = r.match(/^[vqdshb](\d+)$/)
  if (vector !== null) {
    return `v${vector[1]}`
  }
  if (r === "wsp") {
    return "sp"
  }
  if (r === "xzr" || r === "wzr") {
    return "zero"
  }
  return r
}

/** A decimal or hexadecimal immediate, or `null` for anything symbolic. */
const immediate = (text) => {
  const m = text.match(/^[$#]?(-?(?:0x[\da-f]+|\d+))$/i)
  return m === null ? null : Number(m[1])
}

/**
 * The registers an operand reads, and whether it is a memory operand; for one
 * that is, its base, index and constant displacement (`null` when symbolic).
 */
const x86Operand = (text) => {
  const open = text.indexOf("(")
  if (open >= 0) {
    const parts = text
      .slice(open + 1, text.lastIndexOf(")"))
      .split(",")
      .map((p) => p.trim())
    const reg = (part) => (part !== undefined && part.startsWith("%") ? x86Register(part) : null)
    const base = reg(parts[0])
    const index = reg(parts[1])
    const disp = text.slice(0, open).replace(/^\*/, "").trim()
    const address = [base, index].filter((r) => r !== null)
    return {
      memory: true,
      address,
      registers: address,
      text,
      base,
      index,
      disp: disp.length === 0 ? 0 : immediate(disp),
      imm: null,
    }
  }
  const registers = [...text.matchAll(/%\w+/g)].map((m) => x86Register(m[0]))
  return { memory: false, address: [], registers, text, imm: text.startsWith("$") ? immediate(text) : null }
}

const ARM_REGISTER = /\b(?:[xw]\d+|[vqdshb]\d+(?:\.\w+)?|sp|wsp|xzr|wzr)\b/g
/** `ARM_REGISTER` without the `g`, whose `test` would otherwise keep a position between calls. */
const ARM_ONE_REGISTER = new RegExp(ARM_REGISTER.source)

const armOperand = (text) => {
  if (text.startsWith("[")) {
    const parts = text
      .slice(1, text.indexOf("]"))
      .split(",")
      .map((p) => p.trim())
    const address = [...parts.join(",").matchAll(ARM_REGISTER)].map((m) => armRegister(m[0]))
    const second = parts[1]
    const indexed = second !== undefined && ARM_ONE_REGISTER.test(second)
    const disp = second === undefined || indexed ? 0 : immediate(second)
    return {
      memory: true,
      address,
      registers: address,
      text: `[${parts.join(", ")}]`,
      base: armRegister(parts[0]),
      index: indexed ? armRegister(second) : null,
      disp,
      writeback: text.endsWith("!"),
      imm: null,
    }
  }
  const registers = [...text.matchAll(ARM_REGISTER)].map((m) => armRegister(m[0]))
  return { memory: false, address: [], registers, text, imm: immediate(text) }
}

/**
 * How many bytes an x86-64 memory access moves, as `[width, exact]`: from the
 * register on the other side, or from the mnemonic's suffix beside an
 * immediate. `exact` is false when only an upper bound is known, and then a
 * store only adds taint.
 */
const x86Width = (mnemonic, others) => {
  // A sign- or zero-extending move reads what its first suffix names, not
  // its destination's width: `movslq` loads four bytes into a 64-bit register.
  const extend = mnemonic.match(/^mov[sz]([bwl])[wlq]$/)
  if (extend !== null) {
    return [{ b: 1, w: 2, l: 4 }[extend[1]], true]
  }
  // `set<cc>` writes one byte and carries no size suffix: `seto 7(%rsp)` is
  // that byte, not a 64-byte smear over the spill slots beside it.
  if (/^set[a-z]+$/.test(mnemonic)) {
    return [1, true]
  }
  // A scalar float turned into an integer is as wide in memory as the float,
  // whatever register the integer goes to.
  const converted = mnemonic.match(/^v?cvtt?s([sd])2u?si[lq]?$/)
  if (converted !== null) {
    return [converted[1] === "d" ? 8 : 4, true]
  }
  // The `%cl` of a shift is its count, and says nothing of how much it moves.
  const counted = /^(sh[lr]d?|sa[lr]|ro[lr]|rc[lr])[bwlq]$/.test(mnemonic)
  const register = others.find(
    (op) => !op.memory && op.registers.length > 0 && !(counted && op.text === "%cl")
  )
  if (register !== undefined) {
    const name = register.text.replace(/^\*/, "")
    if (/^%[xyz]mm/.test(name)) {
      const full = { x: 16, y: 32, z: 64 }[name[1]]
      if (/^v?(movq|movsd|movlp[sd]|movhp[sd]|p(?:ins|ext)rq|pbroadcastq)$/.test(mnemonic)) {
        return [8, true]
      }
      if (/^v?(movd|movss|p(?:ins|ext)rd|pbroadcastd|(?:insert|extract)ps|broadcastss)$/.test(mnemonic)) {
        return [4, true]
      }
      const lane = mnemonic.match(/^v?p(?:(?:ins|ext)r|broadcast)([bw])$/)
      if (lane !== null) {
        return [lane[1] === "b" ? 1 : 2, true]
      }
      if (/^v(?:insert|extract|broadcast)[if]128$/.test(mnemonic)) {
        return [16, true]
      }
      if (/^v?(mov[au]p[sd]|movdq[au]|movnt\w+)$/.test(mnemonic)) {
        return [full, true]
      }
      return [full, false]
    }
    if (/^%(?:[abcd][lh]|[sd]il|[bs]pl|r\d+b)$/.test(name)) {
      return [1, true]
    }
    if (/^%(?:[abcd]x|[sd]i|[bs]p|r\d+w)$/.test(name)) {
      return [2, true]
    }
    if (/^%(?:e\w+|r\d+d)$/.test(name)) {
      return [4, true]
    }
    return [8, true]
  }
  const suffix = { b: 1, w: 2, l: 4, q: 8 }[mnemonic.slice(-1)]
  return suffix === undefined ? [64, false] : [suffix, true]
}

/**
 * How many bytes one aarch64 register operand of a load or store moves, as
 * `[width, exact]`. A register list (`{ v0.16b, v1.16b }`) is read as its
 * registers' whole width, and only ever adds taint.
 */
const armWidth = (mnemonic, op) => {
  if (/^(ld|st)\w*b$/.test(mnemonic)) {
    return [1, true]
  }
  if (/^(ld|st)\w*h$/.test(mnemonic)) {
    return [2, true]
  }
  if (/^(ldu?rsw|ldpsw)$/.test(mnemonic)) {
    return [4, true]
  }
  if (op.text.startsWith("{")) {
    return [16 * op.registers.length, false]
  }
  const width = { x: 8, w: 4, q: 16, d: 8, s: 4, h: 2, b: 1 }[op.text[0]]
  return width === undefined ? [16, false] : [width, true]
}

/**
 * How deep a chain of followed calls may go before the model stops and refuses.
 * Twice the deepest chain any reading follows, which is 12, in `x25519.ts`. A
 * chain past it is refused, so a limit set too low fails a reading and one set
 * too high costs only time.
 */
const CALL_DEPTH = 24

/**
 * Taint state: per register, whether it is secret, whether it came out of
 * memory (a loaded pointer, whose element reads are secret under `contents`),
 * and which stack offset it holds, if it holds a stack address. `flags` is
 * the condition register, as a register of its own. `sp` is the stack pointer's offset from its value on entry, or
 * `null` once an instruction moves it by something this cannot follow.
 * Exported for tests/ct-asm-runtime.js, which runs the same steps over code
 * with loops and joins these states where control flow meets.
 */
export class Taint {
  constructor(spec, target) {
    this.target = target
    this.secret = new Set()
    this.loaded = new Set()
    // The registers that hold a secret or an address and whose low byte alone
    // holds neither: x86-64's `movb $1, %al` over a secret %rax, which is how
    // a boolean is returned.
    this.lowPublic = new Set()
    this.stackAt = new Map()
    this.sp = 0
    this.bytes = new Bytes()
    this.unknownSecret = false
    this.contents = spec.contents
    this.listing = null
    this.depth = 0
    this.found = []
    this.preciseFlags = spec.preciseFlags === true
    // Read a callee's labels and loops too (`settle`), as a `loops` spec does.
    this.loops = false
    // Under a `loops` spec, the back edges reached in it and every callee it
    // follows, shared by every copy of the state: whether a loop was read.
    this.loopsRead = null
    this.mnemonic = ""
    // Set by `moduleViolations`: every object memory is read as (see `Regions`).
    this.regions = null
    // The call sites followed to here and the instruction being stepped,
    // which name an allocation's region.
    this.path = ""
    this.site = 0
    // What the caller kept back from this callee (see `callInRegions`).
    this.aside = null
    // `ctSpecs` has already refused a secret that names no parameter or one
    // past the registers, so every index here is a register.
    for (const index of spec.secretArgs) {
      this.secret.add(target.args[index])
    }
  }

  anySecret(registers) {
    return registers.some((r) => this.secret.has(r))
  }

  anyLoaded(registers) {
    return registers.some((r) => this.loaded.has(r))
  }

  /** The stack offset `register` holds: a number, `null` for one this cannot place, `undefined` for none. */
  stackOf(register) {
    if (register === "sp") {
      return this.sp
    }
    return this.stackAt.get(register)
  }

  /** What a register operand, or an immediate, holds. */
  valueOf(op) {
    const single = op.registers.length === 1 ? op.registers[0] : null
    return {
      secret: this.anySecret(op.registers),
      loaded: this.anyLoaded(op.registers),
      stack: single === null ? undefined : this.stackOf(single),
    }
  }

  /** `valueOf` for an operand an instruction only reads, which may name a public low byte. */
  readOf(op) {
    const value = this.valueOf(op)
    return X86_LOW_BYTE.test(op.text) && this.lowPublic.has(op.registers[0])
      ? { ...value, secret: false, stack: undefined }
      : value
  }

  set(register, secret, loaded) {
    this.setValue(register, { secret, loaded, stack: undefined })
  }

  setValue(register, value) {
    if (register === "zero") {
      return
    }
    if (register === "sp") {
      this.sp = typeof value.stack === "number" ? value.stack : null
      return
    }
    this.lowPublic.delete(register)
    if (value.secret) {
      this.secret.add(register)
    } else {
      this.secret.delete(register)
    }
    if (value.loaded) {
      this.loaded.add(register)
    } else {
      this.loaded.delete(register)
    }
    if (value.stack === undefined) {
      this.stackAt.delete(register)
    } else {
      this.stackAt.set(register, value.stack)
    }
  }

  /**
   * By default the flags only ever gain a secret: an instruction that leaves them alone
   * must not clear one, and telling those apart per mnemonic is a table this
   * check would get wrong. A false alarm is a fixture to look at; a cleared
   * taint would be a pass nobody earned.
   */
  taintFlags(secret) {
    if (this.preciseFlags && (this.target.name === "aarch64" || X86_FLAGS_ASSIGN.test(this.mnemonic))) {
      this.assignFlag("flags", secret)
      this.assignFlag("cf", secret)
      return
    }
    // `inc` and `dec` write every flag but CF, which keeps its taint
    // from whatever wrote it last (a round counter's `decl; jne`).
    if (this.preciseFlags && X86_FLAGS_KEEP_CF.test(this.mnemonic)) {
      this.assignFlag("flags", secret)
      return
    }
    if (secret && !(this.preciseFlags && X86_FLAGS_KEEP.test(this.mnemonic))) {
      this.secret.add("flags")
      this.secret.add("cf")
    }
  }

  /** Sets or clears the taint of one flags pseudo-register, "flags" (ZF, SF, OF, PF) or "cf". */
  assignFlag(name, secret) {
    if (secret) {
      this.secret.add(name)
    } else {
      this.secret.delete(name)
    }
  }

  /**
   * Whether the flags an x86-64 condition reads are secret: every
   * condition reads "flags" but those that read only ZF, SF, OF or PF
   * skip "cf". On aarch64 every flag write sets both alike.
   */
  flagsSecret(mnemonic) {
    if (this.secret.has("flags")) {
      return true
    }
    return this.secret.has("cf") && !X86_NO_CF_CONDITION.test(mnemonic)
  }

  /** A copy that shares nothing mutable with this state. */
  clone() {
    const c = new Taint(
      { contents: this.contents, secretArgs: [], preciseFlags: this.preciseFlags },
      this.target
    )
    c.secret = new Set(this.secret)
    c.loaded = new Set(this.loaded)
    c.lowPublic = new Set(this.lowPublic)
    c.stackAt = new Map(this.stackAt)
    c.sp = this.sp
    c.bytes = this.bytes.clone()
    c.unknownSecret = this.unknownSecret
    c.listing = this.listing
    c.depth = this.depth
    c.loops = this.loops
    c.loopsRead = this.loopsRead
    c.regions = this.regions === null ? null : this.regions.clone()
    c.path = this.path
    c.site = this.site
    c.aside = this.aside
    return c
  }

  /** Takes on `other`'s registers, stack and memory: the state a callee returned in. */
  adopt(other) {
    this.secret = new Set(other.secret)
    this.loaded = new Set(other.loaded)
    this.lowPublic = new Set(other.lowPublic)
    this.stackAt = new Map(other.stackAt)
    this.sp = other.sp
    this.bytes = other.bytes.clone()
    this.unknownSecret = other.unknownSecret
    this.contents = other.contents
    this.regions = other.regions === null ? null : other.regions.clone()
  }

  /**
   * Joins `other` into this state, where control flow meets, and answers
   * whether that changed it: everything
   * secret on either side is secret, and a stack place the sides do not agree
   * on is one this cannot place. Under `regions` it is still in one of the
   * regions either side names: a side that holds no address there adds none,
   * and `contents`, always set there, answers for what it loads. A stack byte
   * only one side wrote holds, on the other, whatever the frame held, which is
   * secret if anything unplaced was.
   */
  joinIn(other) {
    let changed = false
    const place = (a, b) => (a === b ? a : this.around([a, b]))
    const addAll = (mine, theirs) => {
      for (const r of theirs) {
        changed ||= !mine.has(r)
        mine.add(r)
      }
    }
    const lowIn = (t, r) => t.lowPublic.has(r) || (!t.secret.has(r) && t.stackOf(r) === undefined)
    for (const r of [...this.lowPublic, ...other.lowPublic]) {
      if (lowIn(this, r) && lowIn(other, r)) {
        this.lowPublic.add(r)
      } else {
        changed = this.lowPublic.delete(r) || changed
      }
    }
    addAll(this.secret, other.secret)
    addAll(this.loaded, other.loaded)
    for (const r of new Set([...this.stackAt.keys(), ...other.stackAt.keys()])) {
      const old = this.stackAt.get(r)
      const joined = place(old, other.stackAt.get(r))
      changed ||= joined !== old
      this.stackAt.set(r, joined)
    }
    const sp = this.sp === other.sp ? this.sp : null
    changed ||= sp !== this.sp
    this.sp = sp
    const joinByte = (at, joined) => {
      if (!sameByte(this.bytes.get(at), joined)) {
        this.bytes.set(at, joined)
        changed = true
      }
    }
    const alone = (at, byte, unwritten) =>
      joinByte(at, {
        ...byte,
        secret: byte.secret || unwritten.unwrittenSecret(at),
        loaded: true,
        from: null,
      })
    for (const [at, x] of this.bytes.unlike(other.bytes)) {
      const y = other.bytes.get(at)
      if (y === undefined) {
        alone(at, x, other)
      } else if (x !== y) {
        const same = x.from === y.from && x.width === y.width
        const joined = {
          secret: x.secret || y.secret,
          loaded: x.loaded || y.loaded,
          stack: place(x.stack, y.stack),
          from: same ? x.from : null,
          width: same ? x.width : null,
        }
        // A pushed register's low byte is public after the join as it is in
        // `lowIn` above: when both sides say so, or hold nothing else.
        const low = [x, y].every((byte) => byte.low === true || isPlain(byte)) && !isPlain(joined)
        joinByte(at, { ...joined, low })
      }
    }
    for (const [at, y] of other.bytes.unlike(this.bytes)) {
      if (!this.bytes.has(at)) {
        alone(at, y, this)
      }
    }
    for (const flag of ["unknownSecret", "contents"]) {
      changed ||= other[flag] && !this[flag]
      this[flag] ||= other[flag]
    }
    if (this.regions !== null) {
      changed = this.regions.joinIn(other.regions) || changed
    }
    return changed
  }

  /** Whether `other` holds exactly what this does, so a body read from one reads the same from the other. */
  same(other) {
    const { bytes, stackAt } = this
    return (
      this.sp === other.sp &&
      this.unknownSecret === other.unknownSecret &&
      this.contents === other.contents &&
      sameSet(this.secret, other.secret) &&
      sameSet(this.loaded, other.loaded) &&
      sameSet(this.lowPublic, other.lowPublic) &&
      [...stackAt.keys(), ...other.stackAt.keys()].every((r) => stackAt.get(r) === other.stackAt.get(r)) &&
      [...bytes.unlike(other.bytes)].every(([at, b]) => sameByte(b, other.bytes.get(at))) &&
      [...other.bytes.unlike(bytes)].every(([at]) => bytes.has(at)) &&
      this.regions?.same(other.regions) !== false
    )
  }

  /** The stack pointer moves by `delta`, or by an amount this cannot follow when `delta` is `null`. */
  moveSp(delta) {
    this.sp = this.sp === null || delta === null ? null : this.sp + delta
  }

  /** Where a memory operand points: `{ stack, at }`, `at` the stack offset or `null` when it cannot be placed. */
  addressOf(op) {
    const base = op.base === null ? undefined : this.stackOf(op.base)
    const index = op.index === null ? undefined : this.stackOf(op.index)
    if (base !== undefined) {
      const exact = typeof base === "number" && op.index === null && op.disp !== null
      return { stack: true, at: exact ? base + op.disp : this.around([base, index]) }
    }
    return { stack: index !== undefined, at: this.around([index]) }
  }

  /**
   * Where a value made from `places` points: `undefined` when none is an
   * address, else in any of the regions those are in. That covers a chosen
   * one and a sum alike: the difference of two addresses points nowhere until
   * it is added to a third, and the sum then has the third's region too.
   */
  among(places) {
    const addresses = places.filter((p) => p !== undefined)
    return addresses.length === 0 ? undefined : this.around(addresses)
  }

  /**
   * The regions `places` are in between them, as `~3` or `~3,5`, or `null` for
   * any: also with no `regions`, where the frame is all there is.
   */
  around(places) {
    if (this.regions === null) {
      return null
    }
    const ids = new Set()
    for (const p of places) {
      if (p === null) {
        return null
      }
      for (const id of p === undefined ? [] : regionsOf(p)) {
        ids.add(id)
      }
    }
    return ids.size === 0 ? null : `~${[...ids].sort((x, y) => x - y).join(",")}`
  }

  /** Whether a byte no store has reached is secret. */
  unwrittenSecret(at) {
    return this.regions === null ? this.unknownSecret : this.regions.secretAt(regionsOf(at))
  }

  /** The bytes written in the regions `at` may be in, or every one for `null`, as `[at, byte]`. */
  bytesAround(at) {
    return [...this.bytes.within(regionsOf(at))]
  }

  /** Notes that `width` bytes at `at` may be ones the caller kept back, so this read of the callee does not stand. */
  touch(at, width) {
    if (this.aside === null) {
      return
    }
    const { ids, floor } = this.aside
    const reached = regionsOf(at)
    if (
      reached === null ||
      reached.some((id) => ids.has(id)) ||
      (reached.includes(0) && (typeof at !== "number" || at + width > floor))
    ) {
      this.regions.shared.touched = true
    }
  }

  /** What `width` bytes of the stack at `at` hold; exactly what was stored when one store wrote them all. */
  readStack(at, width) {
    this.touch(at, width)
    if (typeof at !== "number") {
      // A read this cannot place may be any slot, so it is secret if any is.
      // It is a stack address only if it is wide enough to be one: both
      // targets' addresses are eight bytes, and a narrower read through a
      // counted index, `keystream[w]` in an array built on the stack, is an
      // element, not the frame's own pointer beside it.
      let secret = this.unwrittenSecret(at)
      let stack = false
      for (const [, b] of this.bytesAround(at)) {
        secret = secret || b.secret
        stack = stack || (width >= 8 && b.stack !== undefined)
      }
      return { secret, loaded: true, stack: stack ? null : undefined }
    }
    const first = this.bytes.get(at)
    if (width === 1 && first !== undefined && first.low === true && first.from === at) {
      // The first byte of a spilled register is its low one, and no store since
      // has moved it or written over it.
      return { secret: false, loaded: first.loaded, stack: undefined }
    }
    let whole = first !== undefined && first.width === width
    let secret = false
    let loaded = false
    const stacks = []
    for (let i = 0; i < width; i++) {
      const b = this.bytes.get(at + i)
      if (b === undefined) {
        secret = secret || this.unwrittenSecret(at + i)
        loaded = true
        continue
      }
      whole = whole && b.from === at
      secret = secret || b.secret
      loaded = loaded || b.loaded
      if (b.stack !== undefined) {
        stacks.push(b.stack)
      }
    }
    if (whole) {
      return { secret: first.secret, loaded: first.loaded, stack: first.stack, low: first.low }
    }
    if (stacks.length === 0) {
      return { secret, loaded, stack: undefined }
    }
    // A vector that takes two addresses at once, as a copied object's fields,
    // holds one or the other in each lane. A narrower read holds a piece of one.
    return { secret, loaded, stack: width >= 8 ? this.around(stacks) : null }
  }

  /**
   * Stores `value` into `width` bytes of the stack at `at`. An inexact store,
   * or one this cannot place, only adds taint to what it may have written.
   */
  writeStack(at, width, value, exact) {
    this.touch(at, width)
    if (typeof at !== "number") {
      if (value.secret) {
        this.unknownSecret = true
        if (this.regions !== null) {
          this.regions.taint(regionsOf(at))
        }
        for (const [b, byte] of this.bytesAround(at)) {
          this.bytes.set(b, { ...byte, secret: true, low: false })
        }
      }
      return
    }
    if (this.regions !== null && this.regions.isElements(regionOf(at))) {
      // An argument's elements stay secret whatever is written over them.
      return
    }
    for (let i = 0; i < width; i++) {
      const old = this.bytes.get(at + i)
      if (exact || old === undefined) {
        this.bytes.set(at + i, {
          ...value,
          from: at,
          width,
          secret: value.secret || (!exact && this.unwrittenSecret(at + i)),
        })
      } else {
        this.bytes.set(at + i, {
          ...old,
          secret: old.secret || value.secret,
          loaded: old.loaded || value.loaded,
          from: null,
        })
      }
    }
  }

  /** A load: from the stack, what was stored there; through a loaded pointer, secret under `contents`. */
  loadFrom(op, width) {
    const place = this.addressOf(op)
    if (place.stack) {
      return this.readStack(place.at, width)
    }
    return { secret: this.contents && this.anyLoaded(op.address), loaded: true, stack: undefined }
  }

  /**
   * A store through `op`. A stack address written anywhere but the stack is
   * refused, since the frame could then be written through memory this does
   * not follow. A secret written anywhere but the stack makes every element
   * read from then on secret, since it could be read back through another
   * pointer. With regions, everything a function is given or allocates is in
   * one, so such a store is to a global, whose bytes this does not follow, and
   * is refused.
   */
  storeTo(op, width, exact, value) {
    const place = this.addressOf(op)
    if (place.stack) {
      if (
        this.regions !== null &&
        value.stack !== undefined &&
        !(exact && this.keepsAddress(place.at, width))
      ) {
        return "escape"
      }
      this.writeStack(place.at, width, value, exact)
      return null
    }
    if (value.stack !== undefined) {
      return "escape"
    }
    if (value.secret) {
      if (this.regions !== null) {
        return "escape"
      }
      this.contents = true
    }
    return null
  }

  /**
   * A call (`tail` false) or tail call to `operands`. A function whose body is
   * in the same listing is followed: its body is walked on this same state, so
   * its arguments carry exactly the taint they have here, what it stores to
   * this frame lands in the bytes it lands in, and a violation inside it is
   * reported at the call. Anything else is code this check does not read.
   */
  call(operands, tail) {
    const symbol = operands.length === 1 ? operands[0].replace(/@PLT$/, "") : ""
    const body =
      this.listing === null || symbol.length === 0
        ? null
        : functionBody(this.listing, symbol, this.target, { labels: this.loops })
    // A runtime panic does not return. In a `loops` read the branch that
    // reaches it has been judged already: a check on a public counter or
    // length panics only on public values, and one on a secret is refused as
    // a branch. So the path ends there, unread and unrefused.
    if (this.loops && /^nish_panic_\w+$/.test(symbol)) {
      return "noreturn"
    }
    const model = this.regions === null ? undefined : REGION_CALLS.get(symbol)
    if (model !== undefined) {
      const args = this.target.args.slice(0, model.args)
      return this.anySecret(args) ? "call" : model.run(this, args)
    }
    if (body === null || this.depth >= CALL_DEPTH) {
      return "call"
    }
    if (this.regions !== null) {
      return this.callInRegions(symbol, body, tail)
    }
    const returnAddress = tail ? 0 : this.target.returnAddress
    this.moveSp(-returnAddress)
    this.depth++
    const outer = this.found
    this.found = []
    if (this.loops) {
      // The callee's loops are settled from this state, and what it returns
      // in is where the caller goes on from.
      const { found, exit } = settle(this, body)
      this.found = found
      if (exit !== null) {
        this.adopt(exit)
      }
    } else {
      walk(this, body)
    }
    for (const v of this.found) {
      outer.push({ kind: v.kind, line: `${symbol}: ${v.line}` })
    }
    this.found = outer
    this.depth--
    this.moveSp(returnAddress)
    return null
  }

  /** Whether any region `places` may be in holds an address. */
  holdsAddress(places) {
    return places.some(
      (p) => p === null || regionsOf(p).some((id) => [...this.bytes.addressesIn(id)].length > 0)
    )
  }

  /** Whether an address stored at `at` can be read back as itself: only at a known offset, and not among an argument's elements. */
  keepsAddress(at, width) {
    return typeof at === "number" && width >= 8 && !this.regions.isElements(regionOf(at))
  }

  /**
   * `call` under `regions`. A callee settled once from one state at one site
   * gives the same answer again, so the answer is kept: a caller's loop walks
   * its calls until its own labels settle. The callee is read without the
   * bytes its arguments do not reach (`aside`), which is most of a big
   * caller's; if it may have touched one all the same (`touch`), that read is
   * thrown away and it is read again with every byte.
   */
  callInRegions(symbol, body, tail) {
    const returnAddress = tail ? 0 : this.target.returnAddress
    const entry = this.clone()
    entry.path = `${this.path}/${this.site}:${symbol}`
    entry.moveSp(-returnAddress)
    entry.depth = this.depth + 1
    // Violations go to the walk of the callee, not to this copy of the caller's.
    entry.found = []
    const { shared } = this.regions
    const outer = shared.touched
    const kept = this.keepAside()
    let answer = null
    if (kept !== null) {
      const framed = entry.clone()
      framed.aside = kept.aside
      framed.bytes = kept.rest
      answer = settleOnce(framed, body)
    }
    const whole = answer === null || answer.touched
    if (whole) {
      answer = settleOnce(entry, body)
    }
    // A read of what this function's own caller kept back is its to answer for.
    shared.touched = outer || (whole && answer.touched)
    const { found, exit } = answer
    for (const v of found) {
      this.found.push({ kind: v.kind, line: `${symbol}: ${v.line}` })
    }
    if (exit === null) {
      return "noreturn"
    }
    this.adopt(exit)
    if (!whole) {
      this.bytes.putBack(kept.bytes)
    }
    this.moveSp(returnAddress)
    this.leaveCallee()
    return null
  }

  /**
   * What a call from here need not carry: `{ aside, bytes, rest }`, `bytes`
   * those in the regions no argument reaches (`aside.ids`) and in the frame
   * from `aside.floor` up, past the arguments passed on the stack, and `rest`
   * the others. `null` when an argument may point anywhere, or the frame's own
   * end is not known.
   */
  keepAside() {
    if (this.sp === null) {
      return null
    }
    const floor = this.sp + STACK_ARGUMENTS
    const pending = this.target.args.map((r) => this.stackOf(r))
    for (const [at, b] of this.bytes.within([0])) {
      if (at < floor) {
        pending.push(b.stack)
      }
    }
    const reached = this.reachedFrom(pending)
    if (reached === null) {
      return null
    }
    const ids = new Set(this.aside?.ids)
    for (const id of this.regions.known.keys()) {
      if (id !== 0 && !reached.has(id)) {
        ids.add(id)
      }
    }
    const { bytes, rest } = this.bytes.split(ids, floor)
    return { aside: { ids, floor, live: [...this.regions.known.keys()] }, bytes, rest }
  }

  /**
   * What a call leaves behind, under `regions`: the registers the calling
   * convention lets a callee change hold nothing the caller may read (secret,
   * so a read of one is refused), and its frame and every allocation no
   * address left reaches are gone.
   */
  leaveCallee() {
    for (const r of this.target.clobbered) {
      this.set(r, true, true)
    }
    if (this.sp !== null) {
      this.bytes.dropFrameBelow(this.sp)
    }
    this.dropUnreached()
  }

  /** The regions `places` lead to, through every address held in one, or `null` for any. */
  reachedFrom(places) {
    const reached = new Set()
    const pending = places.filter((p) => p !== undefined)
    while (pending.length > 0) {
      const ids = regionsOf(pending.pop())
      if (ids === null) {
        return null
      }
      for (const id of ids.filter((k) => !reached.has(k))) {
        reached.add(id)
        pending.push(...this.bytes.addressesIn(id))
      }
    }
    return reached
  }

  /**
   * Forgets every allocation no register, frame byte or reached region holds
   * an address in. What was live when the caller kept bytes back stays: one of
   * those may hold its address.
   */
  dropUnreached() {
    const live = (this.aside?.live ?? []).map((id) => id * REGION_SPAN)
    const reached = this.reachedFrom([0, ...live, ...this.stackAt.values()])
    if (reached === null) {
      return
    }
    this.regions.keepOnly(reached)
    this.bytes.keepOnly(reached)
  }
}

/** How much of a caller's frame a callee is given for arguments past the registers: four words. */
const STACK_ARGUMENTS = 32

/** The allocator's name where the object is zeroed whole before anything reads it. */
const ZEROED = "nish_alloc_zeroed"

/** `Bytes.addressesIn`'s answer for a region's map, until the map is written. */
const HELD = new WeakMap()

/**
 * What a state knows of each byte: a map from address to record, kept region
 * by region so that a copy costs the regions and not the bytes. A record is
 * replaced, never changed, and a region's map is copied before its first
 * write in a copy, so two states share whatever neither has written since.
 */
class Bytes {
  constructor(parts = new Map()) {
    this.parts = parts
    this.owned = new Set()
  }

  clone() {
    this.owned.clear()
    return new Bytes(new Map(this.parts))
  }

  get(at) {
    return this.parts.get(regionOf(at))?.get(at)
  }

  has(at) {
    return this.get(at) !== undefined
  }

  set(at, byte) {
    const id = regionOf(at)
    if (!this.owned.has(id)) {
      this.parts.set(id, new Map(this.parts.get(id)))
      this.owned.add(id)
    }
    const part = this.parts.get(id)
    part.set(at, byte)
    HELD.delete(part)
  }

  /** The `[at, byte]` pairs in the regions `ids`, or in every one for `null`. */
  *within(ids) {
    for (const id of ids ?? [...this.parts.keys()]) {
      yield* this.parts.get(id) ?? []
    }
  }

  /** Every place an address stored in region `id` points. */
  addressesIn(id) {
    const part = this.parts.get(id)
    if (part === undefined) {
      return []
    }
    if (!HELD.has(part)) {
      HELD.set(part, new Set([...part.values()].map((b) => b.stack).filter((p) => p !== undefined)))
    }
    return HELD.get(part)
  }

  /** The pairs in the regions that `other` does not share with this. */
  unlike(other) {
    return this.within([...this.parts.keys()].filter((id) => this.parts.get(id) !== other.parts.get(id)))
  }

  /** These bytes in two: `bytes`, in the regions `ids` or in the frame from `floor` up, and `rest`. */
  split(ids, floor) {
    const bytes = new Bytes()
    const rest = new Bytes()
    for (const [id, part] of this.parts) {
      if (id !== 0) {
        ;(ids.has(id) ? bytes : rest).parts.set(id, part)
      }
    }
    for (const [at, b] of this.within([0])) {
      ;(at >= floor ? bytes : rest).set(at, b)
    }
    // Both share the maps of the regions they took whole.
    this.owned.clear()
    return { bytes, rest }
  }

  /** Takes back what `split` set aside: regions this no longer has, and bytes of the frame. */
  putBack(bytes) {
    for (const [id, part] of bytes.parts) {
      if (id !== 0) {
        this.parts.set(id, part)
        this.owned.delete(id)
      }
    }
    for (const [at, b] of bytes.within([0])) {
      this.set(at, b)
    }
  }

  /** Forgets the frame below `sp`, which no live function owns. */
  dropFrameBelow(sp) {
    this.parts.set(0, new Map([...this.within([0])].filter(([at]) => at >= sp)))
    this.owned.add(0)
  }

  keepOnly(ids) {
    for (const id of [...this.parts.keys()]) {
      if (!ids.has(id)) {
        this.parts.delete(id)
        this.owned.delete(id)
      }
    }
  }
}

/** Whether two bytes' records say the same thing. */
const sameByte = (x, y) =>
  x === y ||
  (x !== undefined &&
    y !== undefined &&
    x.secret === y.secret &&
    x.loaded === y.loaded &&
    x.stack === y.stack &&
    (x.low ?? false) === (y.low ?? false) &&
    x.from === y.from &&
    x.width === y.width)

/** Whether two sets hold the same members. */
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x))

/** How far apart regions sit in `Taint`'s one map of bytes: further than any offset into one. */
const REGION_SPAN = 2 ** 32

/** The region an exact address is in. */
const regionOf = (at) => Math.round(at / REGION_SPAN)

/** The regions a place may be in, `null` when it may be any: one for an exact address, those a `~3,5` names. */
const regionsOf = (place) => {
  if (place === null) {
    return null
  }
  return typeof place === "number" ? [regionOf(place)] : place.slice(1).split(",").map(Number)
}

/**
 * The objects a function read by `moduleViolations` reaches: region 0 is the
 * frame, and every argument, every object an argument points at and every
 * allocation is another. A region's bytes are `Taint`'s own, `REGION_SPAN`
 * apart; what is kept here is whether a byte no store has placed is secret.
 * It is, in every region, until a fill says otherwise: a frame slot nobody
 * wrote and memory the arena hands back hold whatever was there before.
 */
class Regions {
  constructor(shared) {
    this.shared = shared
    this.known = new Map([[0, { secret: true, elements: false }]])
  }

  /** A copy. A region's record is replaced, never changed, so copies may share it. */
  clone() {
    const c = new Regions(this.shared)
    c.known = new Map(this.known)
    return c
  }

  /** Every region either side knows, secret where either says so; whether that changed this one. */
  joinIn(other) {
    let changed = false
    for (const [id, theirs] of other.known) {
      const mine = this.known.get(id)
      if (mine === undefined || (theirs.secret && !mine.secret)) {
        this.known.set(id, theirs)
        changed = true
      }
    }
    return changed
  }

  same(other) {
    const { known } = this
    return (
      known.size === other.known.size &&
      [...known].every(([id, r]) => other.known.get(id)?.secret === r.secret)
    )
  }

  /** The region `name` is, the same each time it is asked for, and whether it is already live. */
  open(name, { elements = false, secret = true } = {}) {
    const { ids } = this.shared
    if (!ids.has(name)) {
      ids.set(name, ids.size + 1)
    }
    const id = ids.get(name)
    const live = this.known.has(id)
    this.known.set(id, { secret, elements })
    return { at: id * REGION_SPAN, live }
  }

  /** Whether an unwritten byte of any of the regions `ids` is secret; of any region at all, for `null`. */
  secretAt(ids) {
    return ids === null || ids.some((id) => this.known.get(id)?.secret !== false)
  }

  isElements(id) {
    return this.known.get(id)?.elements === true
  }

  taint(ids) {
    for (const [k, r] of this.known) {
      if (ids === null || ids.includes(k)) {
        this.known.set(k, { ...r, secret: true })
      }
    }
  }

  keepOnly(ids) {
    for (const id of this.known.keys()) {
      if (!ids.has(id)) {
        this.known.delete(id)
      }
    }
  }
}

/** An allocation's address: a region of its own, `secret` in the bytes no store has placed. */
const allocate = (t, secret) => {
  // What the call drops goes first: nothing holds the new object's address yet.
  t.leaveCallee()
  const { at, live } = t.regions.open(`${t.path}@${t.site}`, { secret })
  t.setValue(t.target.result, { secret: false, loaded: false, stack: at })
  // Two objects of one site alive at once would share one region's bytes.
  return live ? "unmodelled" : null
}

/** Where a `nish_array` keeps its capacity and the address of its elements, after its length. */
const ARRAY_CAPACITY = 8
const ARRAY_DATA = 16

/**
 * The calls out of a module that `moduleViolations` reads by what they do.
 * Each is refused when an argument is secret; `args` is how many it takes.
 */
const REGION_CALLS = new Map([
  // Copies only bytes: an address among them, or one it may write over, would
  // no longer be where this says it is.
  [
    "memcpy",
    {
      args: 3,
      run: (t, [to, from]) => {
        const at = t.stackOf(to)
        const source = t.stackOf(from)
        if (at === undefined || source === undefined || t.holdsAddress([at, source])) {
          return "unmodelled"
        }
        const copied = t.readStack(t.around([source]), 1)
        t.writeStack(t.around([at]), 1, { ...copied, stack: undefined }, false)
        return returnPublic(t, at)
      },
    },
  ],
  // The elements move to a bigger block, one region per array however often it
  // grows, and every byte there is secret from then on: what was copied, and
  // whatever the block held before. An array that holds nothing yet has no
  // block to copy. The old block is not followed: a grown array's elements are
  // reached through its header, which now holds the new address.
  [
    "nish_array_grow",
    {
      args: 2,
      run: (t, [array]) => {
        const at = t.stackOf(array)
        if (typeof at !== "number") {
          return "unmodelled"
        }
        const old = t.readStack(at + ARRAY_DATA, 8)
        if (old.secret || (old.stack !== undefined && t.holdsAddress([old.stack]))) {
          return "unmodelled"
        }
        const plain = { secret: false, loaded: false, stack: undefined }
        const { at: data } = t.regions.open(`elements@${at}`)
        t.writeStack(t.around([data]), 1, { ...plain, secret: true }, false)
        t.writeStack(at + ARRAY_DATA, 8, { ...plain, stack: data }, true)
        t.writeStack(at + ARRAY_CAPACITY, 8, plain, true)
        return returnPublic(t)
      },
    },
  ],
  ["nish_sha256_hw", { args: 0, run: (t) => returnPublic(t) }],
  // The kernel's own listing is `tests/ct-asm-runtime.js`'s to read. It writes
  // the hash state's elements and nothing else, and answers with which kernel
  // ran.
  [
    "nish_sha256_compress",
    {
      args: 4,
      run: (t, [state]) => {
        const at = t.stackOf(state)
        const data = typeof at === "number" ? t.readStack(at + ARRAY_DATA, 8).stack : undefined
        if (data === undefined) {
          return "unmodelled"
        }
        t.writeStack(t.around([data]), 1, { secret: true, loaded: true, stack: undefined }, false)
        return returnPublic(t)
      },
    },
  ],
  // `moduleForReading` leaves the allocator undefined, so each allocation is a
  // call, and gives the one whose whole object is zeroed next its own name.
  ["nish_alloc_struct", { args: 1, run: (t) => allocate(t, true) }],
  [ZEROED, { args: 1, run: (t) => allocate(t, false) }],
  ["nish_arena_mark", { args: 0, run: (t) => returnPublic(t) }],
  ["nish_arena_release", { args: 1, run: (t) => returnPublic(t) }],
  // The DIT pair reads the CPU's feature bit and the thread's own DIT bit, and
  // what `nish_dit_leave` takes is the answer `nish_dit_enter` gave.
  ["nish_dit_enter", { args: 0, run: (t) => returnPublic(t) }],
  ["nish_dit_leave", { args: 1, run: (t) => returnPublic(t) }],
  // The byte and the length are public, so a fill adds no secret. How far it
  // reaches is not read, so it clears none either.
  [
    "memset",
    {
      args: 3,
      run: (t, [to]) => {
        const at = t.stackOf(to)
        return returnPublic(t, at)
      },
    },
  ],
])

const returnPublic = (t, stack) => {
  t.leaveCallee()
  t.setValue(t.target.result, { secret: false, loaded: false, stack })
  return null
}

/** `jmp` in every width AT&T spells it; unconditional, so read as a jump and never as a branch. */
const X86_JUMP = /^jmp[wlq]?$/
/** The conditional jumps: every `j<cc>` (anything `X86_JUMP` is not), the `loop` family and `jcxz`. */
const X86_BRANCH = /^(j[a-z]+|loop\w*)$/
/**
 * Instructions whose last operand is only written. `pshufb` is not among them,
 * though `pshufd` is: it shuffles its destination by its source, and reading
 * it as an overwrite would hand a secret block the taint of a public shuffle
 * mask (`vpshufb`, with three operands, does overwrite).
 */
const X86_OVERWRITE =
  /^(v?mov|lea|set|cvt|v?pmovmsk|v?movmsk|v?pbroadcast|v?pshuf[dhlw]|vpshufb|bsf|bsr|tzcnt|lzcnt|popcnt)/
/** A plain move: the destination is exactly the source, stack address and all. */
const X86_COPY = /^(mov[bwlq]?|movabsq)$/
const X86_COMPARE = /^(cmp[bwlq]?|test[bwlq]?|bt[wlq]?|v?u?comis[sd]|v?ptest)$/
/** Writes that keep the rest of the register: a lane insert, a scalar move between xmm registers, a half moved in. */
const X86_MERGE = /^(pinsr[bwdq]|insertps|movs[sd]|movlp[sd]|movhp[sd]|movhlps|movlhps)$/
/**
 * Three operands, and the last is only written. Any other three-operand
 * instruction is read as reading its destination too (`shld`, a fused
 * multiply-add, and the SSE forms of `shufps` and `palignr`, which take half
 * or more of their result from it; their VEX forms are under `v`), because a
 * wrong guess that way costs a false alarm and the other way a missed leak.
 */
const X86_THREE_OVERWRITE =
  /^(imul|andn|rorx|sarx|shlx|shrx|pdep|pext|bextr|bzhi|pshuf|extractps|v(?!fn?m|pternlog|perm[it]2|pdp|pmadd52|psh[lr]dv))/
/** An 8- or 16-bit register name: a write to one leaves the upper bits as they were. */
const X86_PARTIAL = /^%(?:[abcd][lhx]|[sd]il?|[bs]pl?|r\d+[bw])$/
/** The low byte of a register, as an operand spells it. */
const X86_LOW_BYTE = /^%(?:[abcd]l|[sd]il|[bs]pl|r\d+b)$/
/** Whether an operand holds neither a secret nor an address. */
const isPlain = (value) => !value.secret && value.stack === undefined
const X86_READS_FLAGS = /^(set|cmov|sbb|adc|adox|rcl|rcr)/
/**
 * An operand combined with itself into zero whatever it held. A float subtract
 * is not one: a NaN less itself is a NaN.
 */
const X86_ZERO_IDIOM = /^(xor[bwlq]?|sub[bwlq]?|v?pxor[dq]?|v?xorp[sd]|v?psub[bwdq])$/
const X86_WIDE = /^(i?mul|i?div)[bwlq]?$/
/** A divide or square root, whose latency follows its operands. */
const X86_LATENCY = /^(i?div[bwlq]?|v?(div|sqrt)[ps][sd])$/
/**
 * Prefixes the assembler prints before the instruction they modify, on its
 * line (`notrack jmpq *%rax`, `lock xaddl`) or alone on the line before. `rep`
 * is not among them: a string instruction is refused whole.
 */
const X86_PREFIX = /^(lock|notrack|bnd|data16|data32|addr32|rex64|[c-gs]s)$/
/** An AVX-512 write under a mask that keeps the lanes it does not write (`{%k1}` without `{z}`). */
const X86_MERGE_MASK = /\{%k\d\}(?!\s*\{z\})/

/**
 * Under `preciseFlags` (tests/ct-asm-runtime.js, which reads loops), the
 * flags follow the last instruction that wrote them rather than only gaining a
 * secret. These x86-64 instructions write every flag a conditional jump reads.
 */
const X86_FLAGS_ASSIGN = /^(cmp|test|add|sub|and|or|xor|neg|adc|sbb)[bwlq]?$|^v?(ptest|u?comis[sd])$/
/** These write ZF, SF, OF and PF from their operand and leave CF alone. */
const X86_FLAGS_KEEP_CF = /^(inc|dec)[bwlq]?$/
/** A jump, set or move whose condition reads no CF: `je`, `jne`, `js`, `jl`, `jg`, `jo`, `jp` and their aliases. */
const X86_NO_CF_CONDITION = /^(j|set|cmov)(n?[ezsop]|pe|po|n?[lg]e?)[bwlq]?$/
/**
 * And these write none. `p...` is every SSE integer instruction (and `push`,
 * `pop`, `pdep`, `pext`), less `ptest`, `popcnt` and the string compares
 * (`pcmpistri` and its kin), which set CF, ZF, SF and OF from their operands.
 * The BMI2 shifts write none either; `andn`, `bzhi` and `bextr` do. `mulx`
 * writes none and is not here: `stepX86` reads it whole before it asks.
 * Anything in none of these lists still only adds its taint. On aarch64 only a
 * compare or an `s`-suffixed instruction writes the flags, all four at once,
 * so there every write sets them.
 */
const X86_FLAGS_KEEP =
  /^(v?mov\w*|lea[wlq]?|(?:rorx|sarx|shlx|shrx)[lq]|bswap[lq]?|not[bwlq]?|set\w+|cmov\w+|cltq|cqto|cltd|cwtl|v?p(?!test|opcnt|cmp[ei]str)\w+|v?aes\w+|v?(shuf|unpck[hl]|xor|andn?|or|blend)p[sd]|v?insertps|v?extractps)$/

/** One x86-64 (AT&T) instruction: the violation it is, if any, and its effect on `t`. */
const stepX86 = (t, mnemonic, operands) => {
  t.mnemonic = mnemonic
  if (X86_PREFIX.test(mnemonic)) {
    // What follows is the instruction itself, read as though the prefix were not there.
    return operands.length === 0 ? null : stepX86(t, ...parseInstruction(operands.join(", ")))
  }
  if (!X86_JUMP.test(mnemonic) && X86_BRANCH.test(mnemonic)) {
    return "branch"
  }
  if (mnemonic.startsWith("call")) {
    return t.call(operands, false)
  }
  // A jump to a local label is control flow inside the function; one anywhere
  // else is a tail call, followed like a call, or an indirect jump, code this
  // check does not read.
  if (X86_JUMP.test(mnemonic)) {
    return operands.length === 1 && operands[0].startsWith(".L") ? null : t.call(operands, true)
  }
  if (mnemonic.startsWith("ret") || mnemonic.startsWith("nop") || mnemonic === "endbr64") {
    return null
  }
  // A string instruction repeats over memory by a count in a register, and
  // `xlatb` loads by one no operand names: this follows neither. Nor does it
  // follow `maskmov`'s store through `%rdi`, `leave`'s move of the stack
  // pointer, or the x87 stack, whose instructions are the ones that start `f`.
  if (
    /^rep|^xlatb?$|^(stos|movs|cmps|scas|lods)[bwlq]?$|^(push|pop)f[wlq]?$/.test(mnemonic) ||
    /^v?maskmov(dqu|q)$|^leave[wlq]?$|^f/.test(mnemonic)
  ) {
    return "unmodelled"
  }
  // `lea` computes an address and touches no memory, so its operand is read as
  // the registers in it.
  const lea = mnemonic.startsWith("lea")
  const ops = operands.map(x86Operand)
  for (const op of ops) {
    if (op.memory && !lea && t.anySecret(op.address)) {
      return "load"
    }
  }
  // Sign extensions with no operands: within %rax, or %rax's sign into %rdx.
  if (/^(cltq|cwtl|cdqe|cbtw)$/.test(mnemonic)) {
    t.set("a", t.anySecret(["a"]), false)
    return null
  }
  if (/^(cqto|cltd|cwtd|cqo)$/.test(mnemonic)) {
    t.set("d", t.anySecret(["a"]), false)
    return null
  }
  if (/^push[wlq]?$/.test(mnemonic)) {
    const value = ops[0].memory ? t.loadFrom(ops[0], 8) : t.valueOf(ops[0])
    t.moveSp(-8)
    const low = !ops[0].memory && t.lowPublic.has(ops[0].registers[0])
    t.writeStack(t.sp, 8, { ...value, low }, true)
    return null
  }
  if (/^pop[wlq]?$/.test(mnemonic)) {
    // Its memory operand is a store, which this reads only from a register.
    if (ops[0].memory) {
      return "unmodelled"
    }
    const top = t.readStack(t.sp, 8)
    t.moveSp(8)
    t.setValue(ops[0].registers[0], top)
    if (top.low) {
      t.lowPublic.add(ops[0].registers[0])
    }
    return null
  }
  if (/^xchg[bwlq]?$/.test(mnemonic) && ops.every((op) => !op.memory)) {
    const [a, b] = ops.map((op) => t.valueOf(op))
    t.setValue(ops[0].registers[0], b)
    t.setValue(ops[1].registers[0], a)
    return null
  }
  // An exchange with memory writes the register with what memory held, which
  // the read-then-write below does not model, so it is refused rather than
  // read as leaving the register as it was.
  if (/^(xchg|xadd|cmpxchg\w*)[bwlq]?$/.test(mnemonic)) {
    return "unmodelled"
  }
  // The SSE4.2 string compares write a register they do not name: the `i` forms
  // an index into %ecx, the `m` forms a mask into %xmm0, each from both operands
  // (and %eax and %edx, the lengths, for the `e` forms). They write the flags
  // from the same operands.
  const stringCompare = mnemonic.match(/^v?pcmp([ei])str([im])$/)
  if (stringCompare !== null) {
    const regs = ops.flatMap((op) => (op.memory ? [] : op.registers))
    const secret =
      ops.some((op) => op.memory && t.loadFrom(op, 16).secret) ||
      t.anySecret(regs) ||
      (stringCompare[1] === "e" && t.anySecret(["a", "d"]))
    t.set(stringCompare[2] === "i" ? "c" : "v0", secret, false)
    t.taintFlags(secret)
    return null
  }
  // `mulx` multiplies by %rdx, which it does not name, and writes both of the
  // registers it does: the high half to the last, the low to the one before.
  if (/^mulx[lq]$/.test(mnemonic) && ops.length === 3) {
    const by = ops[0].memory ? t.loadFrom(ops[0], mnemonic.endsWith("q") ? 8 : 4) : t.valueOf(ops[0])
    const secret = by.secret || t.anySecret(["d"])
    t.set(ops[1].registers[0], secret, false)
    t.set(ops[2].registers[0], secret, false)
    return null
  }
  const readsFlags = X86_READS_FLAGS.test(mnemonic)
  const sources = ops.length > 1 ? ops.slice(0, -1) : ops
  const dest = ops.length > 0 ? ops[ops.length - 1] : null
  const memory = ops.find((op) => op.memory && !lea)
  const [width, exact] = x86Width(
    mnemonic,
    ops.filter((op) => op !== memory)
  )
  let secret = readsFlags && t.flagsSecret(mnemonic)
  let loaded = false
  const places = []
  const lowSources = []
  let copied = null
  for (const op of sources) {
    const value = op.memory && !lea ? t.loadFrom(op, width) : t.readOf(op)
    secret = secret || value.secret
    loaded = loaded || value.loaded
    places.push(value.stack)
    copied = value
    if (!/^set/.test(mnemonic)) {
      // A `setl %al` writes its one operand and reads only the flags.
      lowSources.push(value)
    }
  }
  // What the last operand held: read by a compare, and by an instruction that
  // modifies rather than overwrites it.
  let old = null
  if (dest !== null && !lea) {
    old = dest.memory ? t.loadFrom(dest, width) : t.valueOf(dest)
  }
  if (X86_COMPARE.test(mnemonic)) {
    // A compare reads both operands; `sources` stopped short of the last.
    t.taintFlags(secret || (dest.memory ? old : t.readOf(dest)).secret)
    return null
  }
  if (X86_WIDE.test(mnemonic) && ops.length === 1) {
    const all = secret || t.anySecret(["a", "d"])
    t.set("a", all, false)
    t.set("d", all, false)
    t.taintFlags(all)
    return all && X86_LATENCY.test(mnemonic) ? "latency" : null
  }
  if (dest === null) {
    return null
  }
  // `vpxor %xmm0, %xmm0, %xmm1` names its two equal sources before the
  // register it zeroes.
  const zeroIdiom =
    (ops.length === 2 || ops.length === 3) &&
    !dest.memory &&
    ops[0].text === ops[1].text &&
    X86_ZERO_IDIOM.test(mnemonic)
  const partial = !dest.memory && X86_PARTIAL.test(dest.text)
  const merge = partial || X86_MERGE.test(mnemonic) || X86_MERGE_MASK.test(dest.text)
  const overwrite =
    !merge &&
    (zeroIdiom || X86_OVERWRITE.test(mnemonic) || (ops.length >= 3 && X86_THREE_OVERWRITE.test(mnemonic)))
  if (!overwrite) {
    // A two-operand instruction reads its destination too: `andl %esi, %eax`.
    secret = secret || old.secret
    loaded = loaded || old.loaded
    if (!dest.memory && !X86_OVERWRITE.test(mnemonic)) {
      lowSources.push(t.readOf(dest))
    }
    if (ops.length > 1) {
      // The one operand of an `incq` was `sources`' already, and is one address.
      places.push(old.stack)
    }
  }
  // Where the result points, if at the stack: a copy keeps the source's
  // offset, `lea` and an immediate `add` or `sub` move it, and anything else
  // computed from a stack address is one this cannot place.
  let result = { secret, loaded, stack: t.among(places) }
  if (zeroIdiom) {
    // A byte cleared, or lanes under a mask, leaves the rest as it was.
    result = merge ? { ...old } : { secret: false, loaded: false, stack: undefined }
  } else if (/^sbb[lq]$/.test(mnemonic) && !dest.memory && ops[0].text === dest.text) {
    // A register less itself less the carry is 0 or -1, whatever it held: how
    // clang spreads a carry into a mask without a `cmov`.
    result = { secret: t.flagsSecret(mnemonic), loaded: false, stack: undefined }
  } else if (lea) {
    const place = t.addressOf(ops[0])
    result.stack = place.stack ? place.at : undefined
  } else if (X86_COPY.test(mnemonic) && ops.length === 2 && !partial && copied !== null) {
    result = copied
  } else if (/^(inc|dec)q$/.test(mnemonic) && typeof old.stack === "number") {
    result.stack = old.stack + (mnemonic === "incq" ? 1 : -1)
  } else if (/^(neg|not)[bwlq]?$/.test(mnemonic) && old.stack !== undefined) {
    result.stack = null
  } else if (/^(add|sub)q$/.test(mnemonic) && sources[0].imm !== null && typeof old.stack === "number") {
    result.stack = old.stack + (mnemonic.startsWith("add") ? sources[0].imm : -sources[0].imm)
  }
  if (partial && old !== null && old.stack !== undefined) {
    result.stack = null
  }
  // Whether this one writes the flags is not asked: they only gain taint, so
  // a `mov` that leaves them alone costs at most a false alarm.
  t.taintFlags(result.secret)
  const latency = result.secret && X86_LATENCY.test(mnemonic) ? "latency" : null
  if (dest.memory) {
    // A whole register spilled takes its low byte with it, as a push does: a
    // boolean kept as `movl %ecx, 4(%rsp)` and tested as `cmpb $0, 4(%rsp)`.
    const low =
      exact &&
      !merge &&
      X86_COPY.test(mnemonic) &&
      ops.length === 2 &&
      !ops[0].memory &&
      !X86_PARTIAL.test(ops[0].text) &&
      t.lowPublic.has(ops[0].registers[0])
    return t.storeTo(dest, width, exact && !merge, { ...result, low }) ?? latency
  }
  if (dest.registers.length > 0) {
    // A whole register copied to another takes the low byte with it: a boolean
    // a callee answers in %al goes through a saved register as `movl %eax, %ebp`.
    const lowPlain =
      X86_COPY.test(mnemonic) && !partial
        ? !ops[0].memory && t.lowPublic.has(ops[0].registers[0])
        : X86_LOW_BYTE.test(dest.text) &&
          (zeroIdiom || (!(readsFlags && t.flagsSecret(mnemonic)) && lowSources.every(isPlain)))
    t.setValue(dest.registers[0], result)
    if (lowPlain && (result.secret || result.stack !== undefined)) {
      t.lowPublic.add(dest.registers[0])
    }
  }
  return latency
}

/** The conditional branches, `bc.<cond>` (FEAT_HBC) among them. */
const ARM_BRANCH = /^(bc?\.\w+|cbn?z|tbn?z)$/
/** A call through a register, pointer-authenticated (`blraa`, `blrabz`) or not. */
const ARM_CALL = /^blr(a[ab]z?)?$/
/** A jump through a register, likewise. */
const ARM_JUMP = /^br(a[ab]z?)?$/
const ARM_STORE = /^(st[rpu]\w*|st[1-4]|stlr\w*|stnp)$/
const ARM_LOAD = /^(ld[rpu]\w*|ld[1-4]\w*|ldar\w*|ldax\w*|ldapu?r\w*|ldnp|ldx\w*)$/
/** A prefetch reads no register's worth of memory; only its address is checked. */
const ARM_PREFETCH = /^prfu?m$/
const ARM_COMPARE = /^(cmp|cmn|tst|f?ccmpe?|f?ccmn|fcmpe?)$/
const ARM_READS_FLAGS = /^(cs\w+|cset\w*|cinc|cinv|cneg|adcs?|sbcs?|ngcs?|f?ccmpe?|f?ccmn|fcsel)$/
/** A divide or square root, whose latency follows its operands. */
const ARM_LATENCY = /^([us]div|fdiv|fsqrt)$/
const ARM_SETS_FLAGS = /^(adds|subs|ands|bics|negs|adcs|sbcs|ngcs)$/
/**
 * Instructions with a general-register destination that read it as well as
 * write it: the bitfield moves, and the pointer authentication group.
 */
const ARM_READ_MODIFY_WRITE = /^(movk|bfi|bfc|bfxil|bfm|pac\w+|aut\w+|xpac\w+)$/
/**
 * Instructions that write the whole of a vector destination and read none of
 * it. Every other one is read as keeping what the register held: the
 * accumulating forms, the narrowing ones (`xtn2`) that write only the upper
 * half, the inserting shifts and selects, and the AES, SHA, SM3 and SM4 rounds.
 * A form missing here costs a false alarm; one wrongly here is a missed leak.
 */
const ARM_VECTOR_OVERWRITE = new RegExp(
  `^(${[
    "movi?|mvni?|fmov|dup|not|neg|abs|eor3|bcax|rax1|xar",
    "add|sub|mul|pmul|addp|addv|[us]addlp|[us]addlv|[us](add|sub)[lw]2?|[us]mull2?|pmull2?",
    "shl|[us]r?shr|[us]r?shl|[us]?shll2?|[us]xtl2?|xtn|r?shrn|r?(add|sub)hn",
    "ext|tbl|zip[12]|uzp[12]|trn[12]|rev(16|32|64)|rbit|cnt|cl[sz]",
    "cm(eq|ge|gt|hi|hs|le|lt|tst)|[us](max|min)[pv]?|[us]abd|[us]abdl2?|[us]r?hadd|[us]hsub|[us]q(add|sub)",
    "fn?(add|sub|mul|madd|msub)|fdiv|fneg|fabs|fsqrt|fcsel|f(max|min)(nm)?|frint\\w|[us]cvtf|fcvt|fcvtz[us]",
    "aesi?mc",
  ].join("|")})$`
)
/** These overwrite a vector from two registers, and combine it with an immediate (`orr v0.4s, #1`) in place. */
const ARM_VECTOR_LOGIC = /^(and|orr|eor|bic|orn)$/
/** A single lane, as `v0.s[1]` or `{ v0.s }[1]`: writing one leaves the register's others as they were. */
const ARM_LANE = /\[\d+\]$/

/** Whether the aarch64 instruction leaves some of `ops[0]`, its destination, as it was or takes its result from it. */
const armReadsDestination = (mnemonic, ops) => {
  const [dest] = ops
  if (ARM_LANE.test(dest.text)) {
    return true
  }
  if (!dest.registers[0]?.startsWith("v")) {
    return ARM_READ_MODIFY_WRITE.test(mnemonic)
  }
  if (ARM_VECTOR_LOGIC.test(mnemonic)) {
    return !(ops[2]?.registers.length > 0)
  }
  return !ARM_VECTOR_OVERWRITE.test(mnemonic)
}

/** An aarch64 immediate operand with the `lsl #12` that may follow it, or `null`. */
const armImmediate = (ops, i) => {
  const value = ops[i]?.imm ?? null
  if (value === null) {
    return null
  }
  const shift = ops[i + 1]?.text.match(/^lsl #(\d+)$/)
  return shift === undefined || shift === null ? value : value * 2 ** Number(shift[1])
}

/** One aarch64 instruction, likewise. The destination is the first operand. */
const stepArm = (t, mnemonic, operands) => {
  t.mnemonic = mnemonic
  if (ARM_BRANCH.test(mnemonic)) {
    return "branch"
  }
  if (mnemonic === "bl") {
    return t.call(operands, false)
  }
  if (ARM_CALL.test(mnemonic)) {
    return "call"
  }
  // `b` to a local label stays inside the function; to a symbol it is a tail
  // call, and `br` jumps through a register to code this check does not read.
  if (mnemonic === "b") {
    return operands.length === 1 && operands[0].startsWith(".L") ? null : t.call(operands, true)
  }
  if (ARM_JUMP.test(mnemonic)) {
    return "call"
  }
  const ops = operands.map(armOperand)
  for (const op of ops) {
    if (op.memory && t.anySecret(op.address)) {
      return "load"
    }
  }
  if (mnemonic === "ret" || mnemonic === "nop") {
    return null
  }
  const memoryAt = ops.findIndex((op) => op.memory)
  const store = ARM_STORE.test(mnemonic)
  if ((store || ARM_LOAD.test(mnemonic)) && memoryAt > 0) {
    const mem = ops[memoryAt]
    // Pre-index (`[sp, #-16]!`) moves the base before the access, post-index
    // (`[sp], #16`) after it; either way the base register changes, by an
    // amount this cannot place when it is not an immediate.
    const moveBase = (delta) => {
      if (mem.base === "sp") {
        t.moveSp(delta)
        return
      }
      const base = t.stackOf(mem.base)
      if (base !== undefined) {
        t.stackAt.set(mem.base, typeof base === "number" && delta !== null ? base + delta : t.around([base]))
      }
    }
    let access = mem
    if (mem.writeback) {
      moveBase(mem.disp)
      access = { ...mem, disp: 0 }
    }
    let offset = 0
    let violation = null
    for (const op of ops.slice(0, memoryAt)) {
      const [width, exact] = armWidth(mnemonic, op)
      const piece = { ...access, disp: access.disp === null ? null : access.disp + offset }
      if (store) {
        violation = violation ?? t.storeTo(piece, width, exact, t.valueOf(op))
      } else {
        const value = t.loadFrom(piece, width)
        const lane = ARM_LANE.test(op.text)
        for (const r of op.registers) {
          const kept = lane && t.secret.has(r)
          t.setValue(r, {
            ...value,
            secret: value.secret || kept,
            loaded: value.loaded || (lane && t.loaded.has(r)),
          })
        }
      }
      offset += width
    }
    if (memoryAt < ops.length - 1) {
      const post = ops[memoryAt + 1]
      moveBase(post.imm)
      // `[x8], x9` leaves x8 as secret as the register it moved by.
      if (t.anySecret(post.registers)) {
        t.secret.add(mem.base)
      }
    }
    return violation
  }
  // Anything else that touches memory (an exclusive or atomic access: `stxr`,
  // `ldadd`, `swp`, `cas`) writes registers or memory in a way the generic
  // reading below would get wrong, so it is refused rather than guessed at.
  if (memoryAt >= 0 && !ARM_PREFETCH.test(mnemonic)) {
    return "unmodelled"
  }
  const readsFlags = ARM_READS_FLAGS.test(mnemonic)
  const flagSecret = readsFlags && t.flagsSecret(mnemonic)
  if (ARM_COMPARE.test(mnemonic)) {
    const regs = ops.flatMap((op) => op.registers)
    t.taintFlags(flagSecret || t.anySecret(regs))
    return null
  }
  if (ops.length === 0) {
    return null
  }
  const dest = ops[0]
  const sources = ops.slice(1).flatMap((op) => op.registers)
  const sourceRegs = armReadsDestination(mnemonic, ops) ? [...sources, ...dest.registers] : sources
  const zeroIdiom = mnemonic === "eor" && ops.length === 3 && ops[1].text === ops[2].text
  const secret = !zeroIdiom && (flagSecret || t.anySecret(sourceRegs))
  const loaded = !zeroIdiom && t.anyLoaded(sourceRegs)
  // Where the result points, if at the stack, as on x86-64: `mov` copies, an
  // immediate `add` or `sub` moves, anything else loses the place.
  const sourcePlaces = sourceRegs.map((r) => t.stackOf(r))
  let stack = t.among(sourcePlaces)
  const first = ops[1]?.registers.length === 1 ? t.stackOf(ops[1].registers[0]) : undefined
  if (mnemonic === "mov" && ops.length === 2 && ops[1].registers.length === 1) {
    stack = first
  } else if ((mnemonic === "add" || mnemonic === "sub") && typeof first === "number") {
    const imm = armImmediate(ops, 2)
    if (imm !== null) {
      stack = first + (mnemonic === "add" ? imm : -imm)
    }
  }
  if (zeroIdiom) {
    stack = undefined
  }
  if (dest.registers.length > 0) {
    t.setValue(dest.registers[0], { secret, loaded, stack })
  }
  if (ARM_SETS_FLAGS.test(mnemonic)) {
    t.taintFlags(secret)
  }
  return secret && ARM_LATENCY.test(mnemonic) ? "latency" : null
}

/** The vector registers from `v<from>` up to, not including, `v<to>`. */
const vectors = (from, to) => Array.from({ length: to - from }, (_, i) => `v${from + i}`)

/**
 * The two targets, with the registers the first integer arguments arrive in
 * and how far a call moves the stack pointer to hold its return address.
 */
export const CT_TARGETS = [
  {
    name: "x86-64",
    triple: "x86_64-unknown-linux-gnu",
    args: ["di", "si", "d", "c", "r8", "r9"],
    returnAddress: 8,
    result: "a",
    clobbered: ["c", "d", "si", "di", "r8", "r9", "r10", "r11", "flags", "cf", ...vectors(0, 32)],
    comment: /#.*$/,
    step: stepX86,
  },
  {
    name: "aarch64",
    triple: "aarch64-unknown-linux-gnu",
    args: ["r0", "r1", "r2", "r3", "r4", "r5", "r6", "r7"],
    // The return address goes to the link register, not the stack.
    returnAddress: 0,
    result: "r0",
    // The low halves of v8 to v15 are the caller's, so those keep their taint.
    // Every write of the flags here writes them all, so `cf` follows `flags`.
    clobbered: [
      ...Array.from({ length: 18 }, (_, i) => `r${i + 1}`),
      "flags",
      ...vectors(0, 8),
      ...vectors(16, 32),
    ],
    // `#` starts an immediate here, not a comment.
    comment: /\/\/.*$/,
    step: stepArm,
  },
]

/** One instruction line as `[mnemonic, operands]`. */
export const parseInstruction = (line) => {
  const space = line.search(/\s/)
  return space < 0 ? [line, []] : [line.slice(0, space), splitOperands(line.slice(space + 1))]
}

/** Runs `body` on `t`, adding every violation to `t.found`. */
const walk = (t, body) => {
  for (const line of body) {
    const kind = t.target.step(t, ...parseInstruction(line))
    if (kind !== null) {
      t.found.push({ kind, line })
    }
  }
}

/** A jump `control` has no local label for: a tail call, or a jump to code nothing here reads. */
const TAIL_CALL = /^(jmp[wlq]?|b|br)$/

/**
 * How an instruction moves control, if it does: `{ to, conditional, on }`,
 * where `to` is the local label it may go to and `on` the register a
 * compare-and-branch tests (else the flags). `null` for one that falls
 * through. `ret` ends the path; a jump anywhere but a local label is left to
 * the step, which follows it as a tail call or refuses it.
 */
export const control = (target, mnemonic, operands) => {
  const last = operands.at(-1)
  const label = last !== undefined && /^\.L\w+$/.test(last) ? last : null
  if (target.name === "x86-64") {
    if (/^ret/.test(mnemonic)) {
      return { to: null, conditional: false }
    }
    if (/^jmp[wlq]?$/.test(mnemonic)) {
      return label === null ? null : { to: label, conditional: false }
    }
    if (/^j[a-z]+$/.test(mnemonic) && !/^j[er]?cxz$/.test(mnemonic)) {
      return { to: label, conditional: true, on: "flags" }
    }
    return null
  }
  if (mnemonic === "ret") {
    return { to: null, conditional: false }
  }
  if (mnemonic === "b") {
    return label === null ? null : { to: label, conditional: false }
  }
  if (/^bc?\.\w+$/.test(mnemonic)) {
    return { to: label, conditional: true, on: "flags" }
  }
  if (/^(cbn?z|tbn?z)$/.test(mnemonic)) {
    return { to: label, conditional: true, on: operands[0] }
  }
  return null
}

/** Whether the condition a branch reads is secret in `t`. */
const conditionSecret = (t, on, mnemonic) => {
  if (on === "flags") {
    return t.flagsSecret(mnemonic)
  }
  // `cbz w8` and `tbz x8, #3` test one general register, `w8` and `x8` both `r8`.
  const m = on.match(/^[wx](\d+)$/)
  return m === null || t.secret.has(`r${m[1]}`)
}

/**
 * A body with its labels kept (`functionBody`'s `labels`), read from `entry`
 * until every label's state settles. Each label keeps the join of every state
 * that reaches it (`Taint.join`), and the body is walked again until no
 * label's state changes, so a value a loop's back edge carries round is seen
 * at the loop's head; the violations are those of the last walk, on the
 * settled states. A conditional branch is refused only when its condition is
 * secret: one on a counter, a length or an address is the loop a public bound
 * runs. Gives `{ found, backEdges, exit }`: the violations, the back edges
 * the last walk reached (a branch or jump to a label at or above it, so a
 * caller can say a loop was read, not absent), and the join of the states the
 * body returns in (`null` if it never does). A forward branch, as a bounds
 * check's, is no loop. The back edges are also added to `entry.loopsRead`
 * when it is set, which every copy of a caller's state shares, so a callee's
 * loop counts for its caller. `entry` is not changed otherwise. Read with
 * `preciseFlags`, or the first secret XOR would make every later loop test
 * secret.
 */
export const settle = (entry, body) => {
  const target = entry.target
  /** Each label's joined state. */
  const at = new Map()
  /** Joins `state` into what `label` holds; whether that changed it. */
  const reach = (label, state) => {
    const old = at.get(label)
    if (old !== undefined) {
      return old.joinIn(state)
    }
    at.set(label, state.clone())
    return true
  }
  /** Where each label sits, so a branch to one at or above it is a back edge. */
  const labelAt = new Map()
  body.forEach((line, i) => {
    if (line.endsWith(":")) {
      labelAt.set(line.slice(0, -1), i)
    }
  })
  /** One walk of the body; whether any label's state changed, and what it found. */
  const pass = () => {
    let changed = false
    const found = []
    let backEdges = 0
    let exit = null
    const leave = (state) => {
      if (exit === null) {
        exit = state.clone()
      } else {
        exit.joinIn(state)
      }
    }
    const resume = (state) => {
      const c = state.clone()
      c.found = found
      return c
    }
    let t = resume(entry)
    for (const [i, line] of body.entries()) {
      if (line.endsWith(":")) {
        const label = line.slice(0, -1)
        if (t !== null) {
          changed = reach(label, t) || changed
        }
        t = at.has(label) ? resume(at.get(label)) : null
        continue
      }
      if (t === null) {
        continue
      }
      const [mnemonic, operands] = parseInstruction(line)
      const flow = control(target, mnemonic, operands)
      t.site = i
      if (flow === null) {
        const kind = target.step(t, mnemonic, operands)
        if (kind === "noreturn") {
          t = null
        } else if (kind !== null) {
          found.push({ kind, line })
        }
        // A tail call returns to this function's caller, not to the next line.
        if (t !== null && TAIL_CALL.test(mnemonic)) {
          leave(t)
          t = null
        }
        continue
      }
      if (flow.conditional) {
        if (flow.to === null || conditionSecret(t, flow.on, mnemonic)) {
          found.push({ kind: "branch", line })
        }
      }
      if (flow.to !== null && (labelAt.get(flow.to) ?? Number.POSITIVE_INFINITY) <= i) {
        backEdges++
      }
      if (flow.to !== null) {
        changed = reach(flow.to, t) || changed
      } else if (!flow.conditional) {
        leave(t)
      }
      if (!flow.conditional) {
        t = null
      }
    }
    // Falling off the end leaves too.
    if (t !== null) {
      leave(t)
    }
    // A callee's loops count: its back edges were reached from here.
    if (entry.loopsRead !== null) {
      entry.loopsRead.backEdges += backEdges
    }
    return { changed, found, backEdges, exit }
  }
  // Each walk only joins more into a label, and there are finitely many
  // registers and stack bytes, so this settles; the bound is a guard against
  // a bug here, reported rather than looped on.
  for (let i = 0; i < 64; i++) {
    const { changed, found, backEdges, exit } = pass()
    if (!changed) {
      return { found, backEdges, exit }
    }
  }
  return {
    found: [{ kind: "unsettled", line: "the label states did not settle in 64 walks" }],
    backEdges: 0,
    exit: null,
  }
}

/**
 * `settle`, once for each state a call site is read from: `{ found, exit,
 * touched }`, `touched` whether the callee may have used a byte kept back
 * from it (`Taint.touch`).
 */
const settleOnce = (entry, body) => {
  const { shared } = entry.regions
  const aside =
    entry.aside === null ? "" : `${[...entry.aside.ids].sort((x, y) => x - y)};${entry.aside.floor}`
  const site = `${entry.path} ${aside}`
  if (!shared.memo.has(site)) {
    shared.memo.set(site, [])
  }
  const reads = shared.memo.get(site)
  let read = reads.find((r) => r.entry.same(entry))
  if (read === undefined) {
    shared.touched = false
    const { found, exit } = settle(entry, body)
    read = { entry, found, exit, touched: shared.touched }
    reads.push(read)
  }
  return read
}

/**
 * Every violation in `body` under `spec`. A `loops` spec's body is read with
 * its labels (`settle`), callees too, and must reach a back edge, in its own
 * body or a callee's: one that reaches none read no loop (clang unrolled it,
 * leaving at most a forward bounds check), and a check that read none would
 * pass whatever the loop did. A `branches` spec is read the same way and need
 * reach none.
 *
 * Each is `{ kind, line }`, where `kind` is `branch`, `call`, `load` (a load or
 * store at a secret address), `latency` (a divide or square root of a secret),
 * `escape` (a stack address stored off the stack) or `unmodelled` (an instruction this does not follow). An empty list
 * is a pass. Under a spec's `via=`, a violation found anywhere but inside that
 * callee is reported as `<kind> outside <callee>`, so that `expect=` is met
 * only by what following the call found.
 */
export const ctViolations = (body, spec, target) => {
  const t = new Taint(spec.loops ? { ...spec, preciseFlags: true } : spec, target)
  t.listing = LISTINGS.get(body) ?? null
  if (spec.loops) {
    t.loops = true
    t.loopsRead = { backEdges: 0 }
    const { found } = settle(t, body)
    t.found = found
    if (spec.needsLoop !== false && t.loopsRead.backEdges === 0) {
      t.found.push({ kind: "noloop", line: `${spec.name} reaches no back edge, in it or a callee` })
    }
  } else {
    walk(t, body)
  }
  if (spec.via === null || spec.via === undefined) {
    return t.found
  }
  return t.found.map((v) =>
    v.line.startsWith(`${spec.via}: `) ? v : { ...v, kind: `${v.kind} outside ${spec.via}` }
  )
}

/**
 * The corners of the stack and call rules, each a hand-written leak the model
 * must refuse, or a shape it must pass (`null`). `tests/run.js` holds the
 * model's older corners the same way; these sit beside the rules they pin and
 * run when this module loads, so `npm test`, which imports it, cannot run with
 * a model that misreads one.
 */
const STACK_CORNERS = [
  // A stack address written to the heap: the model can no longer see the frame.
  ["x86-64", "b", "escape", ["leaq 8(%rsp), %rax", "movq %rax, (%rdi)"]],
  ["x86-64", "a", "unmodelled", ["rep stosq %rax, %es:(%rdi)"]],
  // %rbp holding an array's `data` is not a stack slot.
  ["x86-64", "contents", "load", ["movq 16(%rdi), %rbp", "movq 8(%rbp), %rax", "movl (%rsi,%rax,4), %eax"]],
  // `shld` reads its destination.
  ["x86-64", "a", "load", ["movl %edi, %eax", "shldl $3, %esi, %eax", "movl (%rdx,%rax,4), %eax"]],
  // A slot written through %rsp and read back through a register that points at it.
  [
    "x86-64",
    "a",
    "load",
    ["movq %rdi, 16(%rsp)", "leaq 8(%rsp), %rax", "movq 8(%rax), %rcx", "movl (%rsi,%rcx,4), %eax"],
  ],
  // `popcnt` is not a `pop`, and `cltq` leaves %rdx alone.
  ["x86-64", "b", "load", ["movl $0, %eax", "popcntl %esi, %eax", "movl (%rdi,%rax,4), %eax"]],
  ["x86-64", "b", "load", ["movq %rsi, %rdx", "cltq", "movl (%rdi,%rdx,4), %eax"]],
  // A public four-byte spill beside a secret one, reloaded sign-extended: the
  // reload reads its own four bytes and no more, so the index stays public.
  [
    "x86-64",
    "a",
    null,
    ["movl %esi, -12(%rsp)", "movq %rdi, -8(%rsp)", "movslq -12(%rsp), %rax", "movq (%rdx,%rax,8), %rax"],
  ],
  // The other direction: a secret spilled eight bytes wide and reloaded four
  // bytes narrow, or one byte zero-extended, is still secret, because a read
  // takes the taint of every byte it covers.
  ["x86-64", "a", "load", ["movq %rdi, -16(%rsp)", "movslq -12(%rsp), %rax", "movq (%rdx,%rax,8), %rax"]],
  ["x86-64", "a", "load", ["movq %rdi, -16(%rsp)", "movzbl -13(%rsp), %eax", "movq (%rdx,%rax,8), %rax"]],
  // One eight-byte reload across a public four-byte spill and a secret one:
  // its taint is every byte's, not only the first.
  [
    "x86-64",
    "a",
    "load",
    ["movl %esi, -12(%rsp)", "movl %edi, -8(%rsp)", "movq -12(%rsp), %rax", "movq (%rdx,%rax,8), %rax"],
  ],
  // A pre-indexed store and a post-indexed load meet at the same slot.
  ["aarch64", "a", "load", ["str w0, [sp, #-16]!", "ldr w5, [sp], #16", "ldr w6, [x4, x5]"]],
  // #334: an `stp` writes two slots. A public pointer spilled as its second
  // register and reloaded from offset + 8 is public, beside a secret in the
  // first slot and over a secret the slot held before, so a load through it is
  // no violation (fiat's P-256 field multiply spills an array's `data` this
  // way on aarch64).
  [
    "aarch64",
    "a",
    null,
    ["sub sp, sp, #32", "str x0, [sp, #24]", "stp x0, x1, [sp, #16]", "ldr x2, [sp, #24]", "ldr w3, [x2]"],
  ],
  // The first slot of the same pair is the secret, and still refused.
  ["aarch64", "a", "load", ["sub sp, sp, #32", "stp x0, x1, [sp, #16]", "ldr x2, [sp, #16]", "ldr w3, [x2]"]],
  // `seto` writes one byte (chacha20XorInto's overflow check spills one), so
  // the public slot beside it stays public; the byte itself is secret.
  [
    "x86-64",
    "a",
    null,
    [
      "subq $24, %rsp",
      "movq %rsi, 8(%rsp)",
      "cmpl %edi, %esi",
      "seto 7(%rsp)",
      "movq 8(%rsp), %rax",
      "movl (%rdx,%rax,4), %eax",
    ],
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "subq $24, %rsp",
      "movq %rsi, 8(%rsp)",
      "cmpl %edi, %esi",
      "seto 7(%rsp)",
      "movzbl 7(%rsp), %eax",
      "movl (%rdx,%rax,4), %eax",
    ],
  ],
  // An element read at an index the model cannot place, from an array built
  // on the stack beside a pointer into it: four bytes wide, it is an element,
  // not that pointer, and may be stored anywhere; eight bytes wide, it may be
  // the pointer, and storing it off the stack is refused.
  [
    "x86-64",
    "a",
    null,
    [
      "subq $40, %rsp",
      "leaq 8(%rsp), %rax",
      "movq %rax, (%rsp)",
      "movl 8(%rsp,%rsi,4), %ecx",
      "movq %rcx, (%rdx)",
    ],
  ],
  [
    "x86-64",
    "a",
    "escape",
    [
      "subq $40, %rsp",
      "leaq 8(%rsp), %rax",
      "movq %rax, (%rsp)",
      "movq 8(%rsp,%rsi,8), %rcx",
      "movq %rcx, (%rdx)",
    ],
  ],
  // The same on aarch64, where the width is the register's: `ldr w` reads
  // four bytes, `ldr x` eight.
  [
    "aarch64",
    "a",
    null,
    ["sub sp, sp, #48", "add x8, sp, #8", "str x8, [sp]", "ldr w9, [sp, x1, lsl #2]", "str x9, [x2]"],
  ],
  [
    "aarch64",
    "a",
    "escape",
    ["sub sp, sp, #48", "add x8, sp, #8", "str x8, [sp]", "ldr x9, [sp, x1, lsl #3]", "str x9, [x2]"],
  ],
  // Under `loops`, a bounds check's panic ends the path: one on a public index
  // in a counted loop passes, one on a secret is refused as a branch, and any
  // other call out is still refused.
  [
    "x86-64",
    "a",
    null,
    [
      "xorl %r8d, %r8d",
      ".LBB0_1:",
      "cmpl $16, %esi",
      "jae .LBB0_2",
      "movl (%rdx,%rsi,4), %eax",
      "incl %r8d",
      "cmpl $8, %r8d",
      "jne .LBB0_1",
      "retq",
      ".LBB0_2:",
      "callq nish_panic_index@PLT",
    ],
    { loops: true },
  ],
  [
    "x86-64",
    "a",
    "branch",
    [
      "cmpl $16, %edi",
      "jae .LBB0_2",
      "movl (%rdx,%rsi,4), %eax",
      "retq",
      ".LBB0_2:",
      "callq nish_panic_index@PLT",
    ],
    { loops: true },
  ],
  [
    "x86-64",
    "a",
    "call",
    ["cmpl $16, %esi", "jae .LBB0_2", "movl (%rdx,%rsi,4), %eax", "retq", ".LBB0_2:", "callq nish_abort@PLT"],
    { loops: true },
  ],
  // A `nish_panic_*` call is taken to never return, by its name: the runtime
  // defines every one as a call to `abort`. One reached on every path ends
  // the function there, so nothing after it is read, and the loop behind it
  // is no loop the check read.
  [
    "x86-64",
    "a",
    "noloop",
    [
      "callq nish_panic_index@PLT",
      "xorl %r8d, %r8d",
      ".LBB0_1:",
      "movl (%rdx,%rdi,4), %eax",
      "incl %r8d",
      "cmpl $8, %r8d",
      "jne .LBB0_1",
      "retq",
    ],
    { loops: true },
  ],
  // A loop is read as one only by a back edge. An unrolled body with a forward
  // bounds check left in it read no loop, so a `loops` spec over it is refused.
  [
    "x86-64",
    "a",
    "noloop",
    [
      "cmpl $16, %esi",
      "jae .LBB0_2",
      "movl (%rdx,%rsi,4), %eax",
      "movl 4(%rdx,%rsi,4), %ecx",
      "retq",
      ".LBB0_2:",
      "callq nish_panic_index@PLT",
    ],
    { loops: true },
  ],
  // The same body under `branches`, which claims no loop: its public guard
  // passes, and no back edge is asked for.
  [
    "x86-64",
    "a",
    null,
    [
      "cmpl $16, %esi",
      "jae .LBB0_2",
      "movl (%rdx,%rsi,4), %eax",
      "movl 4(%rdx,%rsi,4), %ecx",
      "retq",
      ".LBB0_2:",
      "callq nish_panic_index@PLT",
    ],
    { loops: true, needsLoop: false },
  ],
  // A public counter loop: its back edge is read and its branch is public.
  [
    "x86-64",
    "a",
    null,
    [
      "xorl %r8d, %r8d",
      ".LBB0_1:",
      "movl (%rdx,%r8,4), %eax",
      "xorl %edi, %eax",
      "incl %r8d",
      "cmpl $8, %r8d",
      "jne .LBB0_1",
      "retq",
    ],
    { loops: true },
  ],
  // `branches` claims no loop but still judges every branch: a guard on the
  // secret is refused.
  [
    "x86-64",
    "a",
    "branch",
    [
      "cmpl $16, %edi",
      "jae .LBB0_2",
      "movl (%rdx,%rsi,4), %eax",
      "retq",
      ".LBB0_2:",
      "callq nish_panic_index@PLT",
    ],
    { loops: true, needsLoop: false },
  ],
  // The back-edge rule on aarch64: public `b.ne` and `cbnz` loops are read as
  // loops, and an unrolled body with only a forward bounds check is not.
  [
    "aarch64",
    "a",
    null,
    [
      "mov w8, wzr",
      ".LBB0_1:",
      "ldr w9, [x2, w8, uxtw #2]",
      "eor w9, w9, w0",
      "add w8, w8, #1",
      "cmp w8, #8",
      "b.ne .LBB0_1",
      "ret",
    ],
    { loops: true },
  ],
  [
    "aarch64",
    "a",
    null,
    ["mov w8, #8", ".LBB0_1:", "ldr w9, [x2]", "eor w9, w9, w0", "sub w8, w8, #1", "cbnz w8, .LBB0_1", "ret"],
    { loops: true },
  ],
  [
    "aarch64",
    "a",
    "noloop",
    [
      "cmp w1, #16",
      "b.hs .LBB0_2",
      "ldr w9, [x2, w1, uxtw #2]",
      "ldr w10, [x2, #4]",
      "ret",
      ".LBB0_2:",
      "bl nish_panic_index",
    ],
    { loops: true },
  ],
  // A secret stored at the end of the body, in a stack slot and in a register,
  // and used as an address at the head on the second pass: the label's state
  // is the join of both edges into it, so the load is refused.
  [
    "x86-64",
    "a",
    "load",
    [
      "subq $24, %rsp",
      "movl $0, 8(%rsp)",
      "xorl %r8d, %r8d",
      ".LBB0_1:",
      "movslq 8(%rsp), %rcx",
      "movl (%rdx,%rcx,4), %eax",
      "movl %edi, 8(%rsp)",
      "incl %r8d",
      "cmpl $8, %r8d",
      "jne .LBB0_1",
      "addq $24, %rsp",
      "retq",
    ],
    { loops: true },
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "xorl %ecx, %ecx",
      "xorl %r8d, %r8d",
      ".LBB0_1:",
      "movl (%rdx,%rcx,4), %eax",
      "movl %edi, %ecx",
      "incl %r8d",
      "cmpl $8, %r8d",
      "jne .LBB0_1",
      "retq",
    ],
    { loops: true },
  ],
]

/**
 * The corners the security audit of this model found it misread
 * (docs/security/ct-verification.md), each a shape that passed before and must
 * not: a prefix or a spelling the step tables did not know, a register an
 * instruction writes without naming it, or an instruction whose latency is
 * the leak. Beside them, the shapes the fixes must still pass.
 */
const AUDIT_CORNERS = [
  // A lane insert reads its own lane from memory, not the sixteen bytes there.
  ...[
    ["vpinsrd $1, -20(%rsp), %xmm0, %xmm1", null],
    ["vpinsrd $1, -16(%rsp), %xmm0, %xmm1", "load"],
    ["pinsrd $1, -20(%rsp), %xmm1", null],
    ["pinsrb $1, -17(%rsp), %xmm1", null],
    ["pinsrw $1, -18(%rsp), %xmm1", null],
    ["pinsrw $1, -16(%rsp), %xmm1", "load"],
    ["vpinsrq $1, -24(%rsp), %xmm0, %xmm1", null],
    ["vpinsrq $1, -20(%rsp), %xmm0, %xmm1", "load"],
    ["vpbroadcastd -20(%rsp), %xmm1", null],
    ["vbroadcastss -20(%rsp), %xmm1", null],
    ["vinserti128 $1, -32(%rsp), %ymm0, %ymm1", null],
    ["vinserti128 $1, -24(%rsp), %ymm0, %ymm1", "load"],
  ].map(([insert, kind]) => [
    "x86-64",
    "a",
    kind,
    [
      ...["-32(%rsp)", "-24(%rsp)"].map((slot) => `movq $0, ${slot}`),
      "movq %rdi, -16(%rsp)",
      insert,
      "vmovd %xmm1, %eax",
      "movl (%rdx,%rax,4), %eax",
    ],
  ]),
  // A register combined with itself is zero, and only what was written is: the
  // register named last, the byte an 8-bit form names, and not a float less
  // itself, which a NaN survives.
  ...[
    ["vxorps %xmm0, %xmm0, %xmm0", "%xmm0", null],
    ["vpxor %xmm0, %xmm0, %xmm1", "%xmm1", null],
    ["vpxor %xmm0, %xmm0, %xmm1", "%xmm0", "load"],
    ["vpxor %xmm1, %xmm0, %xmm0", "%xmm0", "load"],
    ["subss %xmm0, %xmm0", "%xmm0", "load"],
    ["vpxord %zmm1, %zmm1, %zmm0 {%k1}", "%xmm0", "load"],
  ].map(([zero, read, kind]) => [
    "x86-64",
    "a",
    kind,
    ["vmovd %edi, %xmm0", zero, `vmovd ${read}, %eax`, "movl (%rdx,%rax,4), %eax"],
  ]),
  ["x86-64", "a", "load", ["movl %edi, %eax", "xorb %al, %al", "movl (%rdx,%rax,4), %eax"]],
  // A `notrack` or `lock` prefix hid the instruction behind it.
  ["x86-64", "a", "call", ["notrack jmpq *%rax"]],
  ["x86-64", "contents", "unmodelled", ["movq 16(%rdi), %rax", "lock xaddl %ecx, (%rax)"]],
  // An exchange with memory writes its register with what memory held.
  ["x86-64", "contents", "unmodelled", ["movq 16(%rdi), %rax", "xchgq %rcx, (%rax)"]],
  // `mulx` reads %rdx and writes both registers it names.
  ["x86-64", "a", "load", ["movq %rdi, %rdx", "mulxq %rsi, %rax, %rcx", "movl (%r8,%rax,4), %eax"]],
  ["x86-64", "a", "load", ["movq %rdi, %rdx", "mulxq %rsi, %rax, %rcx", "movl (%r8,%rcx,4), %eax"]],
  // A merge-masked write and `vpternlog` keep what the destination held.
  [
    "x86-64",
    "a",
    "load",
    ["vmovd %edi, %xmm1", "vmovdqu32 %zmm0, %zmm1 {%k1}", "vmovd %xmm1, %eax", "movl (%rsi,%rax,4), %eax"],
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "vmovd %edi, %xmm2",
      "vpternlogd $150, %xmm0, %xmm1, %xmm2",
      "vmovd %xmm2, %eax",
      "movl (%rsi,%rax,4), %eax",
    ],
  ],
  // A divide or square root of a secret; a divide of public values is not one.
  ["x86-64", "b", "latency", ["movl %edi, %eax", "xorl %edx, %edx", "divl %esi"]],
  ["x86-64", "a", "latency", ["movq %rdi, %xmm0", "sqrtsd %xmm0, %xmm0"]],
  ["x86-64", "a", null, ["movl %esi, %eax", "xorl %edx, %edx", "divl %esi"]],
  // Pointer-authenticated calls and jumps through a register, and `bc.<cond>`.
  ["aarch64", "a", "call", ["blraaz x8"]],
  ["aarch64", "a", "call", ["braa x8, x9"]],
  ["aarch64", "a,b", "branch", ["cmp w0, w1", "bc.eq .LBB0_2"]],
  // An acquire-exclusive load reads an element like any other load.
  ["aarch64", "contents", "load", ["ldr x8, [x0, #16]", "ldaxr w9, [x8]", "ldr w10, [x1, x9]"]],
  // An atomic is refused rather than guessed at; a prefetch is only an address.
  ["aarch64", "contents", "unmodelled", ["ldr x8, [x0, #16]", "ldadd w2, w9, [x8]"]],
  ["aarch64", "a", null, ["prfm pldl1keep, [x1]"]],
  // `fccmpe` is a compare: it sets the flags and writes no register.
  ["aarch64", "a", "load", ["fmov s0, w0", "fccmpe s0, s1, #0, eq", "csetm x2, gt", "ldr w3, [x4, x2]"]],
  ["aarch64", "b", "latency", ["udiv w0, w0, w1"]],
  ["aarch64", "a", null, ["udiv w0, w1, w1"]],
  // Vector instructions that read their destination, found reading
  // runtime/runtime-aes.c (tests/ct-asm-runtime.js): `pshufb` by a public mask,
  // SSE `shufps` and `palignr`, `movhlps`, and `aese` with a public key each
  // keep the secret already in the destination.
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm0",
      "movdqa .LCPI0_0(%rip), %xmm1",
      "pshufb %xmm1, %xmm0",
      "movq %xmm0, %rax",
      "movl (%rsi,%rax,4), %eax",
    ],
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm0",
      "xorps %xmm1, %xmm1",
      "shufps $0, %xmm1, %xmm0",
      "movq %xmm0, %rax",
      "movl (%rsi,%rax,4), %eax",
    ],
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm0",
      "pxor %xmm1, %xmm1",
      "palignr $8, %xmm1, %xmm0",
      "movq %xmm0, %rax",
      "movl (%rsi,%rax,4), %eax",
    ],
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm0",
      "xorps %xmm1, %xmm1",
      "movhlps %xmm1, %xmm0",
      "movq %xmm0, %rax",
      "movl (%rsi,%rax,4), %eax",
    ],
  ],
  [
    "aarch64",
    "a",
    "load",
    [
      "fmov d0, x0",
      "movi v1.2d, #0000000000000000",
      "aese v0.16b, v1.16b",
      "fmov x2, d0",
      "ldr w3, [x4, x2]",
    ],
  ],
  // runtime/runtime-sha256.c: `sha256su0` with a public operand keeps the
  // secret schedule words already in its destination, as `sha256h`, `sha256h2`
  // and `sha256su1` keep the state and words in theirs.
  [
    "aarch64",
    "a",
    "load",
    [
      "fmov d0, x0",
      "movi v1.2d, #0000000000000000",
      "sha256su0 v0.4s, v1.4s",
      "fmov x2, d0",
      "ldr w3, [x4, x2]",
    ],
  ],
  // Its x86-64 kernel's three: `sha256msg1` and `sha256msg2` fold their source into
  // the schedule words in the destination, and `sha256rnds2` runs two rounds on the
  // state already in its destination, with %xmm0 as an implicit third operand.
  ...[
    ["sha256msg1 %xmm1, %xmm2"],
    ["sha256msg2 %xmm1, %xmm2"],
    ["sha256rnds2 %xmm0, %xmm1, %xmm2", "pxor %xmm0, %xmm0"],
  ].map(([op, zero = "pxor %xmm1, %xmm1"]) => [
    "x86-64",
    "a",
    "load",
    ["movq %rdi, %xmm2", zero, op, "movq %xmm2, %rax", "movl (%rsi,%rax,4), %eax"],
  ]),
  // The SSE4.2 string compares: each writes the flags and a register it does not
  // name, %ecx or %xmm0, from its operands. Under `preciseFlags` a flag read after
  // one on a secret was public, and in either mode so was the index or mask it left.
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm0",
      "pcmpistri $0, %xmm1, %xmm0",
      "setb %al",
      "movzbl %al, %eax",
      "movl (%rsi,%rax,4), %eax",
    ],
    { preciseFlags: true },
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "movq %rdi, %xmm1",
      "vpcmpestrm $0, %xmm1, %xmm2",
      "sete %al",
      "movzbl %al, %eax",
      "movl (%rsi,%rax,4), %eax",
    ],
    { preciseFlags: true },
  ],
  ["x86-64", "a", "load", ["movq %rdi, %xmm1", "pcmpestri $0, %xmm1, %xmm2", "movl (%rsi,%rcx,4), %eax"]],
  [
    "x86-64",
    "a",
    "load",
    ["movq %rdi, %xmm1", "pcmpistrm $0, %xmm1, %xmm2", "movq %xmm0, %rax", "movl (%rsi,%rax,4), %eax"],
  ],
  // The arms of the step no row above reaches: an `e` form whose only secret is
  // the length in %eax, and a secret block read from memory as the second operand.
  ["x86-64", "a", "load", ["movl %edi, %eax", "pcmpestri $0, %xmm1, %xmm2", "movl (%rsi,%rcx,4), %eax"]],
  [
    "x86-64",
    "contents",
    "load",
    ["movq 16(%rdi), %rax", "pcmpistri $0, (%rax), %xmm1", "movl (%rsi,%rcx,4), %eax"],
  ],
  // And a string compare on public operands, which leaves %ecx and the flags public.
  ["x86-64", "a", null, ["pcmpistri $0, %xmm1, %xmm2", "movl (%rsi,%rcx,4), %eax"], { preciseFlags: true }],
  // A public byte moved over a secret register is a public low byte, which is
  // what `testb` and `movzbl` read, and the rest of the register is not.
  ...[
    [null, "movb $1, %al", "testb %al, %al"],
    ["load", "movb $1, %al", "testl %eax, %eax"],
    ["load", "movb $1, %al", "testb %ah, %ah"],
    ["load", "movb $1, %ah", "testb %al, %al"],
    ["load", "movb %dil, %al", "testb %al, %al"],
    ["load", "movb $1, %al", "addb %dil, %al", "testb %al, %al"],
  ].map(([kind, ...ops]) => [
    "x86-64",
    "a",
    kind,
    ["movl %edi, %eax", ...ops, "sete %cl", "movzbl %cl, %ecx", "movl (%rsi,%rcx,4), %eax"],
    { preciseFlags: true },
  ]),
  // A BMI2 shift or multiply of a secret between a public compare and the read of
  // its flags leaves them public: znver2 on puts a `rorxl` there in ChaCha20's
  // round loop. `bzhi`, `bextr` and `andn` beside them write flags from their operands.
  ...[
    [null, "rorxl $25, %edi, %eax"],
    [null, "shlxl %ecx, %edi, %eax"],
    [null, "shrxq %rcx, %rdi, %rax"],
    [null, "sarxl %ecx, %edi, %eax"],
    [null, "mulxq %rdi, %rax, %r8"],
    ["load", "bzhil %ecx, %edi, %eax"],
    ["load", "bextrl %ecx, %edi, %eax"],
    ["load", "andnl %ecx, %edi, %eax"],
  ].map(([kind, op]) => [
    "x86-64",
    "a",
    kind,
    ["cmpl $10, %ecx", op, "sete %r9b", "movzbl %r9b, %r9d", "movl (%rsi,%r9,4), %eax"],
    { preciseFlags: true },
  ]),
  // `dec` (a round counter's `decl; jne`) writes ZF, SF, OF and PF from its public
  // operand, so a flag read after it is public: but CF is still the secret add's.
  [
    "x86-64",
    "a",
    null,
    [
      "addl %edi, %eax",
      "movl $10, %ecx",
      "decl %ecx",
      "sete %dl",
      "movzbl %dl, %edx",
      "movl (%rsi,%rdx,4), %eax",
    ],
    { preciseFlags: true },
  ],
  [
    "x86-64",
    "a",
    "load",
    [
      "addl %edi, %eax",
      "movl $10, %ecx",
      "decl %ecx",
      "setb %dl",
      "movzbl %dl, %edx",
      "movl (%rsi,%rdx,4), %eax",
    ],
    { preciseFlags: true },
  ],
  // A rotate is as wide as what it rotates, not as the `%cl` that counts it.
  ...["rorq %cl, -8(%rsp)", "shrdq %cl, %rdx, -8(%rsp)"].map((line) => [
    "x86-64",
    "a",
    "load",
    ["movl $0, -8(%rsp)", "movl %edi, -4(%rsp)", line, "movl -8(%rsp), %eax", "movl (%r8,%rax,4), %eax"],
  ]),
  // A conversion reads the width of the float, not of the integer it makes.
  ...[
    ["cvttsd2si -8(%rsp), %eax", "load"],
    ["cvttss2si -8(%rsp), %rax", null],
  ].map(([line, kind]) => [
    "x86-64",
    "a",
    kind,
    ["movl $0, -8(%rsp)", "movl %edi, -4(%rsp)", line, "movl (%r8,%rax,4), %eax"],
  ]),
  // `ldpsw` reads four bytes for each register, so the second is at #4.
  [
    "aarch64",
    "a",
    "load",
    [
      "sub sp, sp, #16",
      "str wzr, [sp]",
      "str w0, [sp, #4]",
      "str xzr, [sp, #8]",
      "ldpsw x1, x2, [sp]",
      "ldr w3, [x4, x2, lsl #2]",
    ],
  ],
  // An instruction that accumulates into its destination, or writes only the
  // high half of it, keeps the secret already there.
  ...[
    "ssra v0.4s, v1.4s, #2",
    "sqdmlal v0.4s, v1.4h, v2.4h",
    "sqrdmlah v0.4s, v1.4s, v2.4s",
    "usqadd v0.4s, v1.4s",
    "suqadd v0.4s, v1.4s",
    "usdot v0.4s, v1.16b, v2.16b",
    "smmla v0.4s, v1.16b, v2.16b",
    "bfdot v0.4s, v1.8h, v2.8h",
    "bfmmla v0.4s, v1.8h, v2.8h",
    "fmlal v0.4s, v1.4h, v2.4h",
    "fcmla v0.4s, v1.4s, v2.4s, #90",
    "fcvtn2 v0.4s, v1.2d",
    "sha1c q0, s1, v2.4s",
    "sha512h q0, q1, v2.2d",
    "sm3partw1 v0.4s, v1.4s, v2.4s",
    "sm4e v0.4s, v1.4s",
    "aese v0.16b, v1.16b",
    "bsl v0.16b, v1.16b, v2.16b",
    "bit v0.16b, v1.16b, v2.16b",
    "bif v0.16b, v1.16b, v2.16b",
    "tbx v0.16b, { v1.16b }, v2.16b",
    "sli v0.4s, v1.4s, #8",
    "sri v0.4s, v1.4s, #8",
    // An immediate is combined with the register in place, shifted or not.
    "orr v0.4s, #1",
    "bic v0.4s, #1, lsl #8",
    // A lane loaded, or moved in, leaves the others.
    "ld1 { v0.s }[1], [x5]",
    "ld2 { v0.s, v1.s }[1], [x5]",
    "ld1 { v0.d }[1], [x5], #8",
    "mov v0.s[1], w5",
    "ursra v0.4s, v1.4s, #2",
    "umlal2 v0.2d, v1.4s, v2.4s",
    "umlsl v0.2d, v1.2s, v2.2s",
    "sdot v0.4s, v1.16b, v2.16b",
    "uaba v0.4s, v1.4s, v2.4s",
    "sabal2 v0.2d, v1.4s, v2.4s",
    "uadalp v0.2d, v1.4s",
    "xtn2 v0.4s, v1.2d",
    "shrn2 v0.4s, v1.2d, #4",
    "fmla v0.4s, v1.4s, v2.4s",
    "fmls v0.4s, v1.4s, v2.4s",
    "sha256su0 v0.4s, v1.4s",
  ].map((line) => ["aarch64", "a", "load", ["fmov s0, w0", line, "fmov w2, s0", "ldr w3, [x4, x2]"]]),
  // One that writes all of it from other registers, or from memory, does not.
  ...[
    "movi v0.2d, #0",
    "dup v0.4s, w5",
    "orr v0.16b, v1.16b, v2.16b",
    "add v0.4s, v1.4s, v2.4s",
    "umull2 v0.2d, v1.4s, v2.4s",
    "xtn v0.2s, v1.2d",
    "ushr v0.4s, v1.4s, #8",
    "tbl v0.16b, { v1.16b }, v2.16b",
    "cmeq v0.4s, v1.4s, v2.4s",
    "aesmc v0.16b, v1.16b",
    "ld1 { v0.4s }, [x5]",
    "ld1r { v0.4s }, [x5]",
  ].map((line) => ["aarch64", "a", null, ["fmov s0, w0", line, "fmov w2, s0", "ldr w3, [x4, x2]"]]),
  // A general register that is written in part, or signed in place, keeps it too.
  ...[
    "bfc x2, #0, #4",
    "bfi x2, x5, #0, #4",
    "bfm x2, x5, #0, #3",
    "bfxil x2, x5, #0, #4",
    "movk x2, #1, lsl #16",
    "pacia x2, x5",
    "autia x2, x5",
    "xpaci x2",
  ].map((line) => ["aarch64", "a", "load", ["mov x2, x0", line, "ldr w3, [x4, x2]"]]),
  // A lane loaded from the stack leaves a pointer beside it one that was loaded.
  [
    "aarch64",
    "contents",
    "load",
    [
      "sub sp, sp, #16",
      "stp xzr, xzr, [sp]",
      "ldr q0, [x0]",
      "ld1 { v0.d }[1], [sp]",
      "fmov x2, d0",
      "ldr x3, [x2]",
      "ldr w4, [x5, x3]",
    ],
  ],
  // Arithmetic on the low byte of a register reads it as well as writes it.
  [
    "x86-64",
    "a",
    "load",
    ["movl %edi, %eax", "addb $1, %al", "movzbl %al, %ecx", "movl (%rsi,%rcx,4), %eax"],
  ],
  // A post-index register moves the base, which is then as secret as it is.
  ["aarch64", "a", "load", ["ld1 { v0.16b }, [x4], x0", "ldr w3, [x4]"]],
  ["aarch64", "a", null, ["ld1 { v0.16b }, [x4], x1", "ldr w3, [x4]"]],
]

/** The functions `link1` up to one past `CALL_DEPTH`: each calls the one before it, down to `link0`. */
const CALL_CHAIN = Array.from({ length: CALL_DEPTH + 1 }, (_, i) => i + 1)

/** A listing to follow calls through: the callees first, as LLVM lays them out. */
const CALL_LISTING = `get:
	movq	16(%rdi), %rax
	movq	(%rax,%rsi,8), %rax
	retq
.Lfunc_end0:
put:
	movq	16(%rdi), %rax
	movq	%rsi, (%rax)
	retq
.Lfunc_end1:
below:
	movq	16(%rdi), %rax
	movq	(%rax), %rcx
	movq	%rcx, -8(%rax)
	retq
.Lfunc_end2:
calm:
	callq	get@PLT
	retq
.Lfunc_end3:
leak:
	callq	get@PLT
	retq
.Lfunc_end4:
heap:
	pushq	%rbx
	pushq	%r12
	movq	%rdi, %rbx
	movq	%rdx, %r12
	callq	put@PLT
	movq	16(%rbx), %rax
	movq	(%rax), %rax
	movq	16(%r12), %rcx
	movq	(%rcx,%rax,8), %rax
	popq	%r12
	popq	%rbx
	retq
.Lfunc_end5:
under:
	pushq	%rbx
	movq	%rsi, %rbx
	subq	$48, %rsp
	movq	$0, 24(%rsp)
	movq	16(%rdi), %rcx
	movq	(%rcx), %rcx
	movq	%rcx, 32(%rsp)
	leaq	32(%rsp), %rax
	movq	%rax, 16(%rsp)
	movq	%rsp, %rdi
	callq	below@PLT
	movq	24(%rsp), %rax
	movq	16(%rbx), %rcx
	movq	(%rcx,%rax,8), %rax
	addq	$48, %rsp
	popq	%rbx
	retq
.Lfunc_end6:
above:
	movq	8(%rsp), %rax
	movq	(%rdi,%rax,8), %rax
	retq
.Lfunc_end7:
spill:
	subq	$8, %rsp
	movq	%rsi, (%rsp)
	callq	above@PLT
	addq	$8, %rsp
	retq
.Lfunc_end8:
deep:
	callq	deep@PLT
	retq
.Lfunc_end9:
leakVia:
	callq	get@PLT
	retq
.Lfunc_end10:
leakElsewhere:
	movq	16(%rdi), %rax
	movl	(%rax,%rsi,4), %eax
	jmp	put@PLT
.Lfunc_end11:
link0:
	retq
.Lfunc_end12:
${CALL_CHAIN.map((n) => `link${n}:\n\tcallq\tlink${n - 1}@PLT\n\tretq\n.Lfunc_end${n + 12}:\n`).join("")}`

const CALL_SOURCE = `// ct-check: get secret=contents
// ct-check: put secret=v,contents
// ct-check: below secret=contents
// ct-check: calm secret=contents
// ct-check: leak secret=i,contents
// ct-check: heap secret=bit
// ct-check: under secret=contents
// ct-check: above secret=contents
// ct-check: spill secret=s
// ct-check: deep secret=contents
// ct-check: link${CALL_DEPTH} secret=contents
// ct-check: link${CALL_DEPTH + 1} secret=contents
// ct-check: leakVia secret=i,contents expect=load via=get
// ct-check: leakElsewhere secret=i,contents expect=load via=put
export const get = (a: i64[], i: i32): i64 => a[i]
export const put = (a: i64[], v: i64): void => {}
export const below = (a: i64[]): void => {}
export const calm = (a: i64[], i: i32): i64 => get(a, i)
export const leak = (a: i64[], i: i32): i64 => get(a, i)
export const heap = (a: i64[], bit: i64, table: i64[]): i64 => 0
export const under = (a: i64[], table: i64[]): i64 => 0
export const above = (a: i64[]): i64 => 0
export const spill = (a: i64[], s: i64): i64 => 0
export const deep = (a: i64[]): i64 => 0
export const link${CALL_DEPTH} = (a: i64[]): i64 => 0
export const link${CALL_DEPTH + 1} = (a: i64[]): i64 => 0
export const leakVia = (a: i64[], i: i32): i64 => get(a, i)
export const leakElsewhere = (a: i32[], i: i32, v: i64): void => {}
`

const CALL_CORNERS = [
  // A call with a public index into a checked callee is followed.
  ["calm", null],
  // A secret index handed to the callee is refused where the callee uses it.
  ["leak", "load"],
  // What the callee stored through an array's `data` is secret, even to a
  // caller that did not ask for `contents`.
  ["heap", "load"],
  // What it stored into this frame is secret where it landed, below `data` too.
  ["under", "load"],
  // The callee's stack starts below the return address the call pushed, so
  // its first stack slot above that is the caller's own.
  ["spill", "load"],
  // A function that calls itself is refused, not followed for ever.
  ["deep", "call"],
  // A chain of CALL_DEPTH calls is followed to its end, and one more is refused.
  [`link${CALL_DEPTH}`, null],
  [`link${CALL_DEPTH + 1}`, "call"],
  // Under `via=`, a leak inside the named callee keeps its kind, and one
  // anywhere else is renamed, so `expect=` cannot be met by inlined code.
  ["leakVia", "load"],
  ["leakElsewhere", "load outside put"],
]

/** Whether a corner that must be refused as `kind`, or pass for `null`, was read any other way: `found` is what it read. */
export const misread = (kind, found) =>
  kind === null ? found.length > 0 : !found.some((v) => v.kind === kind)

const cornerMisses = () => {
  const missed = []
  for (const [name, secret, kind, body, options = {}] of [...STACK_CORNERS, ...AUDIT_CORNERS]) {
    const target = CT_TARGETS.find((t) => t.name === name)
    const [spec] = ctSpecs(`// ct-check: f secret=${secret}\nexport const f = (a: u32, b: u32): u32 => a\n`)
    const found = ctViolations(body, { ...spec, ...options }, target)
    if (misread(kind, found)) {
      missed.push(`${name}, expected ${kind ?? "no violation"}: ${body.join("; ")}`)
    }
  }
  const lines = CALL_LISTING.split("\n")
  const specs = ctSpecs(CALL_SOURCE)
  for (const [fn, kind] of CALL_CORNERS) {
    const found = ctViolations(
      functionBody(lines, fn, CT_TARGETS[0]),
      specs.find((sp) => sp.name === fn),
      CT_TARGETS[0]
    )
    if (misread(kind, found)) {
      missed.push(
        `${fn}, expected ${kind ?? "no violation"}: ${found.map((v) => `${v.kind}: ${v.line}`).join("; ")}`
      )
    }
  }
  return missed
}

const missedCorners = cornerMisses()
if (missedCorners.length > 0) {
  throw new Error(`tests/ct-asm.js misreads the corners of its own model:\n${missedCorners.join("\n")}`)
}

/**
 * One function written to fail each rule, in `tests/cases/ct_asm_refused`, as
 * `[name, expect, via, what it seeds]`. `tests/run.js` compiles the fixture for
 * both targets and requires every one refused for its kind, on each; this list
 * is what stops a seed being deleted, or its `expect=` loosened, without a
 * failure. `escape` and `unmodelled` have no seed there, because no Nish source
 * reliably compiles to either: they are held by the corners above.
 */
const SEEDED = [
  ["naiveEqual", "branch", null, "a conditional branch"],
  ["indexedLookup", "load", null, "a load at a secret address"],
  ["indexedStore", "load", null, "a store at a secret address"],
  ["unreadCall", "call", null, "a call to code the check does not read"],
  ["secretText", "call", null, "a tail call to code the check does not read"],
  ["callsLeak", "load", "leakyRow", "a secret load inside a followed call"],
  ["tailLeak", "load", "leakyRow", "a secret load inside a followed tail call"],
  ["secretDivide", "latency", null, "a divide of a secret"],
  ["leakyBaseRead", "load", null, "a P-256 comb entry read at the digit's offset"],
  ["leakyDivstep", "branch", null, "a P-256 safegcd divstep that tests g's low bit with an `if`"],
]

const seedMisses = () => {
  const refused = ctSpecs(
    fs.readFileSync(path.join(import.meta.dirname, "cases", "ct_asm_refused.ts"), "utf8")
  )
  const missed = SEEDED.filter(
    ([name, expect, via]) =>
      !refused.some(
        (sp) => sp.name === name && sp.expect === expect && sp.via === via && sp.problems.length === 0
      )
  ).map(
    ([name, expect, via, what]) =>
      `${what}: no \`// ct-check: ${name} ... expect=${expect}${via ? ` via=${via}` : ""}\``
  )
  // A spec that taints nothing would pass whatever its function does.
  const [vacuous] = ctSpecs("// ct-check: f secret=contents\nexport const f = (a: u32): u32 => a\n")
  if (vacuous.problems.length === 0) {
    missed.push("a `secret=contents` with no array parameter reads as a spec, though nothing in it is secret")
  }
  return missed
}

const missedSeeds = seedMisses()
if (missedSeeds.length > 0) {
  throw new Error(
    `tests/cases/ct_asm_refused no longer seeds every rule tests/ct-asm.js enforces:\n${missedSeeds.join("\n")}`
  )
}

/** The function `symbol` defines in `ir`, as its parameters: `[{ type, name }]`, or `null`. */
const irParameters = (ir, symbol) => {
  const quoted = symbol.replace(/[$.]/g, "\\$&")
  const m = ir.match(new RegExp(`^define [^@\\n]*@"?${quoted}"?\\((.*)\\)[^()\\n]*\\{$`, "m"))
  if (m === null) {
    return null
  }
  return splitOperands(m[1]).map((p) => ({
    type: p.split(" ")[0],
    name: p.match(/%([\w.$]+)$/)?.[1] ?? "",
  }))
}

/** Every `%struct.X` of `ir` as its field types. */
const irStructs = (ir) =>
  new Map(
    [...ir.matchAll(/^(%[\w.$]+|%"[^"]+") = type \{ (.*) \}$/gm)].map((m) => [m[1], splitOperands(m[2])])
  )

const IR_WIDTHS = { i1: 1, i8: 1, i16: 2, i32: 4, i64: 8 }

/** The bytes a value of `type` takes, which is also its alignment here. */
const irWidth = (type) => {
  const width = type.endsWith("*") ? 8 : IR_WIDTHS[type]
  if (width === undefined) {
    throw new Error(`ct-asm: no width for the IR type ${type}`)
  }
  return width
}

/**
 * `ir` as `moduleViolations` reads it. Each function of the module becomes
 * one external symbol nothing is inlined into, so every one can be read on
 * its own and is followed at each call; the arena's inline fast path becomes
 * a call, `nish_alloc_zeroed` where the next instruction zeroes as many bytes
 * as were asked for. A stack array or object becomes an allocation too, so it
 * is a region of its own rather than bytes among the frame's spilled pointers.
 * No other instruction changes.
 */
export const moduleForReading = (ir) => {
  const declared =
    "declare noalias noundef nonnull align 8 i8* @nish_alloc_struct(i64 noundef)\n" +
    `declare noalias noundef nonnull align 8 i8* @${ZEROED}(i64 noundef)\n`
  return ir
    .replace(/^define internal [^\n]*@nish_alloc_struct\([\s\S]*?^\}\n/m, () => declared)
    .replace(
      /^(define) (?:internal |hidden )?([^\n]*?@[^\n]*\)) (#\d+)/gm,
      (_, define, head, attributes) => `${define} ${head} noinline ${attributes}`
    )
    .replace(
      /^( *)(%\S+) = alloca \[(\d+) x (i\d+)\], align \d+$/gm,
      (_, indent, array, count, type) =>
        `${indent}${array}.object = call i8* @nish_alloc_struct(i64 ${Number(count) * irWidth(type)})\n` +
        `${indent}${array} = bitcast i8* ${array}.object to [${count} x ${type}]*`
    )
    .replace(
      /^( *)(%\S+) = alloca (%struct\.[\w.$]+), align \d+$/gm,
      (_, indent, object, type) =>
        `${indent}${object}.object = call i8* @nish_alloc_struct(i64 ptrtoint (${type}* getelementptr (${type}, ${type}* null, i32 1) to i64))\n` +
        `${indent}${object} = bitcast i8* ${object}.object to ${type}*`
    )
    .replace(
      /(%\S+) = call i8\* @nish_alloc_struct\((i64 \S+)\)(\n\s*call void @llvm\.memset\.p0i8\.i64\(i8\* align 8 (%\S+), i8 0, (i64 \S+), i1 false\))/g,
      (whole, object, size, fill, filled, length) =>
        object === filled && size === length ? `${object} = call i8* @${ZEROED}(${size})${fill}` : whole
    )
}

/**
 * Sets up `t`'s memory for an argument of `type`: a pointer is the start of a
 * region laid out as its struct is, an array's elements a region that is
 * always secret, and every other field and length public.
 */
const argumentValue = (t, structs, type, name) => {
  const plain = { secret: false, loaded: false, stack: undefined }
  if (!type.endsWith("*")) {
    return plain
  }
  const fields = structs.get(type.slice(0, -1))
  if (fields === undefined) {
    throw new Error(`ct-asm: no layout for the IR type ${type}`)
  }
  const { at } = t.regions.open(name)
  let offset = 0
  fields.forEach((field, i) => {
    const width = irWidth(field)
    offset = Math.ceil(offset / width) * width
    const inner = `${name}.${i}`
    const value =
      field === "i8*"
        ? { ...plain, stack: t.regions.open(inner, { elements: true }).at }
        : argumentValue(t, structs, field, inner)
    t.writeStack(at + offset, width, value, true)
    offset += width
  })
  return { ...plain, stack: at }
}

/** Whether a function of `parameters` is given a secret: a scalar `secret` names, or an array, however deep. */
const holdsSecret = (structs, parameters, secret) =>
  parameters.some(
    ({ type, name }) =>
      secret.includes(name) ||
      (type.endsWith("*") &&
        structs
          .get(type.slice(0, -1))
          .some((field) => field === "i8*" || holdsSecret(structs, [{ type: field }], [])))
  )

/**
 * Every violation in the module function `spec.name`, read from `listing`,
 * the lines clang wrote for `moduleForReading(ir)`. Every element of every
 * array it is given is secret, and so is every scalar `spec.secret` names.
 * Lengths, the other scalars and which object a pointer is are public. Its
 * own loops and those of every callee are settled (`settle`).
 */
export const moduleViolations = (listing, ir, spec, target) => {
  const parameters = irParameters(ir, spec.name)
  const body = functionBody(listing, spec.name, target, { labels: true })
  if (parameters === null || body === null) {
    return [{ kind: "missing", line: `${spec.name} is not in the module or its listing` }]
  }
  const t = new Taint({ contents: true, secretArgs: [], preciseFlags: true }, target)
  t.regions = new Regions({ ids: new Map(), memo: new Map(), touched: false })
  t.listing = listing
  t.loops = true
  t.loopsRead = { backEdges: 0 }
  const structs = irStructs(ir)
  const unnamed = (spec.secret ?? []).filter(
    (s) => !parameters.some((p) => p.name === s && !p.type.endsWith("*"))
  )
  if (unnamed.length > 0) {
    return [{ kind: "missing", line: `${spec.name} has no scalar parameter ${unnamed.join(", ")}` }]
  }
  // Any other type is passed in a register that is not in `target.args`, so the
  // parameters after it are not where this puts them.
  const unplaced = parameters.filter((p) => !p.type.endsWith("*") && !(p.type in IR_WIDTHS))
  if (unplaced.length > 0) {
    const listed = unplaced.map((p) => `${p.type} ${p.name}`).join(", ")
    return [{ kind: "unmodelled", line: `${spec.name} takes ${listed}` }]
  }
  parameters.forEach(({ type, name }, i) => {
    const value = argumentValue(t, structs, type, name)
    value.secret = (spec.secret ?? []).includes(name)
    if (i < target.args.length) {
      t.setValue(target.args[i], value)
    } else {
      t.writeStack(target.returnAddress + (i - target.args.length) * 8, 8, value, true)
    }
  })
  if (!holdsSecret(structs, parameters, spec.secret ?? [])) {
    return [{ kind: "nosecret", line: `${spec.name} is given nothing secret, so it cannot fail` }]
  }
  const { found } = settle(t, body)
  if (spec.loops && t.loopsRead.backEdges === 0) {
    found.push({ kind: "noloop", line: `${spec.name} reaches no back edge, in it or a callee` })
  }
  return found
}

/** The types `MODULE_CORNERS`' parameters are pointers to. */
const CORNER_STRUCTS = `%struct.nish_array = type { i64, i64, i8* }
%struct.Two = type { i64, i64 }
%struct.Holder = type { %struct.nish_array*, i64 }
`

const ARRAY = "%struct.nish_array* %a"
const TWO = "%struct.Two* %p"
/** Branches on the flags the line before set, and returns either way. */
const ON_FLAGS = ["je .L9", ".L9:", "retq"]
const callOf = (symbol) => `callq ${symbol}@PLT`
/** `%rbx` is the header of an array with no elements yet, which `nish_array_grow` has then grown. */
const GROWN = [
  callOf(ZEROED),
  "movq %rax, %rbx",
  "movq %rbx, %rdi",
  "movl $1, %esi",
  callOf("nish_array_grow"),
  "movq 16(%rbx), %rax",
]
/** `%rbx` is an array whose elements, at `%r12`, are zeroes. */
const ZERO_ARRAY = [
  "movl $24, %edi",
  callOf(ZEROED),
  "movq %rax, %rbx",
  "movl $24, %edi",
  callOf(ZEROED),
  "movq %rax, %r12",
  "movq %r12, 16(%rbx)",
]
const COMPRESS = [
  "movq %rbx, %rdi",
  "xorl %esi, %esi",
  "xorl %edx, %edx",
  "xorl %ecx, %ecx",
  callOf("nish_sha256_compress"),
]
/** `%eax` holds a secret in every byte but the low one, which is whether the length is zero. */
const BOOLEAN = ["movq 16(%rdi), %rax", "movl (%rax), %eax", "cmpq $0, (%rdi)", "sete %al"]

/**
 * Each register a call may change, zeroed before one and branched on after it:
 * its value then is the callee's, so it is refused. One the callee has to give
 * back is still the zero. The registers are written out here, not taken from
 * `CT_TARGETS`, so that one missing there fails its row.
 */
const CLOBBER_CORNERS = [
  ...["cx", "dx", "si", "di", "8", "9", "10", "11", "bx", "bp", "12", "13", "14", "15"].map((r) => [
    /^(b.|1[2-5])$/.test(r) ? null : "branch",
    "i64 %n",
    [`movq $0, %r${r}`, callOf("nish_arena_mark"), `testq %r${r}, %r${r}`, ...ON_FLAGS],
  ]),
  ...Array.from({ length: 32 }, (_, i) => [
    "branch",
    "i64 %n",
    [
      `vpxord %xmm${i}, %xmm${i}, %xmm${i}`,
      callOf("nish_arena_mark"),
      `vmovd %xmm${i}, %ebx`,
      "testl %ebx, %ebx",
      ...ON_FLAGS,
    ],
  ]),
  ["branch", "i64 %n", ["testq %rbx, %rbx", callOf("nish_arena_mark"), ...ON_FLAGS]],
  // `inc` writes every flag but the carry, which is still the callee's.
  [
    "branch",
    "i64 %n",
    ["testq %rbx, %rbx", callOf("nish_arena_mark"), "incl %ebx", "jb .L9", ".L9:", "retq"],
  ],
  ...Array.from({ length: 28 }, (_, i) => [
    i + 1 < 19 ? "branch" : null,
    "i64 %n",
    [`mov x${i + 1}, xzr`, "bl nish_arena_mark", `cbz x${i + 1}, .L9`, ".L9:", "ret"],
    { target: "aarch64" },
  ]),
  ...Array.from({ length: 32 }, (_, i) => [
    i < 8 || i > 15 ? "branch" : null,
    "i64 %n",
    [`movi v${i}.2d, #0`, "bl nish_arena_mark", `fmov x19, d${i}`, "cbz x19, .L9", ".L9:", "ret"],
    { target: "aarch64" },
  ]),
  [
    "branch",
    "i64 %n",
    ["cmp x19, #0", "bl nish_arena_mark", "b.eq .L9", ".L9:", "ret"],
    { target: "aarch64" },
  ],
]

/**
 * What `moduleViolations` must make of a function of its own: `[kind or null,
 * the IR parameters, the lines of `f`, options]`, where `options.g`,
 * `h` and `k` are callees, `options.secret` the scalars called secret, and `options.target`
 * one other than x86-64. Rows come in pairs where they can: the leak a rule
 * must keep refusing beside the code it must let through.
 */
const MODULE_CORNERS = [
  // What an argument holds: lengths and fields public, elements secret, however deep.
  [null, ARRAY, ["cmpq $0, (%rdi)", ...ON_FLAGS]],
  ["branch", ARRAY, ["movq 16(%rdi), %rax", "cmpb $0, (%rax)", ...ON_FLAGS]],
  [null, "%struct.Holder* %h", ["movq (%rdi), %rax", "cmpq $0, (%rax)", ...ON_FLAGS]],
  [
    "branch",
    "%struct.Holder* %h",
    ["movq (%rdi), %rax", "movq 16(%rax), %rax", "cmpb $0, (%rax)", ...ON_FLAGS],
  ],
  [null, "i32 %s", ["testl %edi, %edi", ...ON_FLAGS]],
  ["branch", "i32 %s", ["testl %edi, %edi", ...ON_FLAGS], { secret: ["s"] }],
  ["missing", "i32 %s", ["retq"], { secret: ["t"] }],
  ["missing", ARRAY, ["retq"], { secret: ["a"] }],
  // A reading that is given no secret could not fail, whatever the function did.
  ["nosecret", `i32 %s, ${TWO}`, ["testl %edi, %edi", ...ON_FLAGS]],
  // The seventh argument is passed on the stack.
  ...[null, "branch"].map((kind) => [
    kind,
    "i32 %b, i32 %c, i32 %d, i32 %e, i32 %f, i32 %g, i32 %s",
    ["cmpl $0, 8(%rsp)", ...ON_FLAGS],
    { secret: kind === null ? [] : ["s"] },
  ]),
  [
    "load",
    `${ARRAY}, i64 %s`,
    ["ldr x8, [x0, #16]", "ldrb w8, [x8, x1]", "ret"],
    { target: "aarch64", secret: ["s"] },
  ],
  [null, `${ARRAY}, i64 %s`, ["ldr x8, [x0, #16]", "ldrb w8, [x8, x1]", "ret"], { target: "aarch64" }],
  [
    "branch",
    ARRAY,
    ["ldr x8, [x0, #16]", "ldrb w8, [x8]", "cbz w8, .L9", ".L9:", "ret"],
    { target: "aarch64" },
  ],
  // An address among an argument's elements could be read back as anything.
  ["escape", `${ARRAY}, ${TWO}`, ["movq 16(%rdi), %rax", "movq %rsi, (%rax)", "retq"]],
  // In any other object it is read back as itself.
  [
    null,
    `${TWO}, %struct.Two* %q`,
    ["movq %rsi, (%rdi)", "movq (%rdi), %rax", "cmpq $0, (%rax)", ...ON_FLAGS],
  ],
  // What the arena hands back holds what was there before, unless it is zeroed.
  ["branch", "i64 %n", [callOf("nish_alloc_struct"), "cmpq $0, (%rax)", ...ON_FLAGS]],
  [null, "i64 %n", [callOf(ZEROED), "cmpq $0, (%rax)", ...ON_FLAGS]],
  // Two objects of one allocation site alive at once are one region, so refused.
  ...["unmodelled", null].map((kind) => [
    kind,
    "i64 %n",
    [
      "subq $16, %rsp",
      "movq %rdi, %rbx",
      ".L1:",
      "movl $24, %edi",
      callOf(ZEROED),
      ...(kind === null ? [] : ["movq %rax, 8(%rsp)"]),
      "xorl %eax, %eax",
      "decq %rbx",
      "jne .L1",
      "addq $16, %rsp",
      "retq",
    ],
  ]),
  // A store through one of two objects may be to either, and is to no third.
  ...[
    ["%rdi", "branch"],
    ["%rsi", "branch"],
    ["%rdx", null],
  ].map(([read, kind]) => [
    kind,
    `${TWO}, %struct.Two* %q, %struct.Two* %r, i64 %c, i64 %s`,
    [
      "movq %rdi, %rax",
      "testq %rcx, %rcx",
      "cmoveq %rsi, %rax",
      "movq %r8, (%rax)",
      `cmpq $0, (${read})`,
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ]),
  ...[
    ["x0", "branch"],
    ["x1", "branch"],
    ["x2", null],
  ].map(([read, kind]) => [
    kind,
    `${TWO}, %struct.Two* %q, %struct.Two* %r, i64 %c, i64 %s`,
    ["cmp x3, #0", "csel x8, x0, x1, eq", "str x4, [x8]", `ldr x9, [${read}]`, "cbz x9, .L9", ".L9:", "ret"],
    { target: "aarch64", secret: ["s"] },
  ]),
  // An address on one path and none on the other is still that object's.
  [
    "branch",
    `${TWO}, i64 %c, i64 %s`,
    [
      "xorl %eax, %eax",
      "testq %rsi, %rsi",
      "je .L1",
      "movq %rdi, %rax",
      ".L1:",
      "movq %rdx, (%rax)",
      "cmpq $0, (%rdi)",
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ],
  // A pointer stepped by one is one byte on; one negated is nowhere.
  ...[
    ["incq %rax", null],
    ["decq %rax", "branch"],
  ].map(([step, kind]) => [
    kind,
    `${TWO}, i64 %s`,
    ["movq %rsi, (%rdi)", "leaq 7(%rdi), %rax", step, "cmpb $0, (%rax)", ...ON_FLAGS],
    { secret: ["s"] },
  ]),
  [
    "branch",
    `${TWO}, %struct.Two* %q`,
    ["movq %rsi, %rax", "subq %rdi, %rax", "cmpq $0, (%rdi,%rax)", ...ON_FLAGS],
  ],
  // Two addresses copied at once are read back as either; a merging store of one is not followed.
  ...[
    ["%rsi", "branch"],
    ["%rcx", null],
  ].map(([read, kind]) => [
    kind,
    `${TWO}, %struct.Two* %q, i64 %s, %struct.Two* %r`,
    [
      "movq %rdi, -16(%rsp)",
      "movq %rsi, -8(%rsp)",
      "movups -16(%rsp), %xmm0",
      "pextrq $1, %xmm0, %rax",
      "movq %rdx, (%rax)",
      `cmpq $0, (${read})`,
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ]),
  ["escape", TWO, ["vmovq %rdi, %xmm0", "vmovdqu64 %xmm0, -16(%rsp) {%k1}", "retq"]],
  ["branch", TWO, ["negq %rdi", "cmpq $0, (%rdi)", ...ON_FLAGS]],
  // A copy takes what the source held, and an address in either end is refused.
  ...[
    ["nop", null],
    ["movq %r12, 8(%rsi)", "branch"],
    ["movq %rsi, 8(%rsi)", "unmodelled"],
    ["movq %rsi, 8(%rbx)", "unmodelled"],
  ].map(([before, kind]) => [
    kind,
    `${TWO}, i64 %s`,
    [
      "movq %rdi, %rbx",
      "movq %rsi, %r12",
      callOf(ZEROED),
      "movq %rax, %rsi",
      before,
      "movq %rbx, %rdi",
      "movl $16, %edx",
      callOf("memcpy"),
      "cmpq $0, (%rbx)",
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ]),
  // A grown array: its elements are secret whatever they held, its capacity
  // public, and a store since is read back.
  ["branch", "i64 %n", [...GROWN, "cmpb $0, (%rax)", ...ON_FLAGS]],
  [null, "i64 %n", [...GROWN, "cmpq $0, 8(%rbx)", ...ON_FLAGS]],
  [null, "i64 %n", [...GROWN, "movb $0, (%rax)", "cmpb $0, (%rax)", ...ON_FLAGS]],
  ["branch", "i64 %n", [...GROWN, "movb $0, (%rax)", ...GROWN.slice(2), "cmpb $0, (%rax)", ...ON_FLAGS]],
  [
    null,
    "i64 %n",
    [callOf("nish_alloc_struct"), "movq $0, 16(%rax)", ...GROWN.slice(1), "cmpq $0, 8(%rbx)", ...ON_FLAGS],
  ],
  // One whose elements hold an address, or whose header nobody wrote, is not followed.
  ["unmodelled", "i64 %n", [...GROWN, "movq %rbx, (%rax)", ...GROWN.slice(2), "retq"]],
  ["unmodelled", "i64 %n", [callOf("nish_alloc_struct"), ...GROWN.slice(1), "retq"]],
  // The SHA-256 kernel writes the state's elements, and answers in public.
  [null, "i64 %n", [callOf("nish_sha256_hw"), "testl %eax, %eax", ...ON_FLAGS]],
  // The DIT pair answers in public and takes only its own answer: never a secret.
  [null, "i64 %n", [callOf("nish_dit_enter"), "testb %al, %al", ...ON_FLAGS]],
  [null, "i64 %n", [callOf("nish_dit_enter"), "movzbl %al, %edi", callOf("nish_dit_leave"), "retq"]],
  ["call", "i64 %s", [callOf("nish_dit_leave"), "retq"], { secret: ["s"] }],
  [null, "i64 %n", [...ZERO_ARRAY, "cmpq $0, (%r12)", ...ON_FLAGS]],
  ["branch", "i64 %n", [...ZERO_ARRAY, ...COMPRESS, "cmpq $0, (%r12)", ...ON_FLAGS]],
  [null, "i64 %n", [...ZERO_ARRAY, ...COMPRESS, "testl %eax, %eax", ...ON_FLAGS]],
  ["unmodelled", TWO, ["movq %rdi, %rbx", ...COMPRESS, "retq"]],
  // A boolean is the low byte of a register whose other bytes may be anything.
  // It stays public through a whole copy, a spill and 8-bit logic, and reading
  // more of the register than that byte does not.
  [null, ARRAY, [...BOOLEAN, "testb %al, %al", ...ON_FLAGS]],
  ["branch", ARRAY, [...BOOLEAN, "testl %eax, %eax", ...ON_FLAGS]],
  [null, ARRAY, [...BOOLEAN, "movl %eax, %ecx", "testb %cl, %cl", ...ON_FLAGS]],
  [null, ARRAY, [...BOOLEAN, "xorb $1, %al", "testb %al, %al", ...ON_FLAGS]],
  [null, ARRAY, [...BOOLEAN, "pushq %rax", "popq %rcx", "testb %cl, %cl", ...ON_FLAGS]],
  [null, ARRAY, [callOf("g"), "testb %al, %al", ...ON_FLAGS], { g: [...BOOLEAN, "retq"] }],
  [
    "branch",
    `${ARRAY}, i32 %s`,
    [...BOOLEAN, "andb %sil, %al", "testb %al, %al", ...ON_FLAGS],
    { secret: ["s"] },
  ],
  ["branch", ARRAY, [...BOOLEAN.slice(0, 2), "testl %eax, %eax", "sete %al", "testb %al, %al", ...ON_FLAGS]],
  [
    "branch",
    `${ARRAY}, i64 %i, i32 %s`,
    [...BOOLEAN, "pushq %rax", "movb %dl, (%rsp,%rsi)", "popq %rcx", "testb %cl, %cl", ...ON_FLAGS],
    { secret: ["s"] },
  ],
  // Spilled whole by a move it is that one byte of the slot, and no other: not
  // the next one, a wider read, nor the byte once something is written over it.
  ...[
    [null, [], "cmpb $0, -12(%rsp)"],
    [null, ["movl $0, -12(%rsp)"], "cmpb $0, -12(%rsp)"],
    [null, [], "movzbl -12(%rsp), %ecx", "testl %ecx, %ecx"],
    ["branch", [], "cmpb $0, -11(%rsp)"],
    ["branch", [], "cmpw $0, -12(%rsp)"],
    ["branch", [], "cmpl $0, -12(%rsp)"],
    ["branch", ["movb %sil, -12(%rsp)"], "cmpb $0, -12(%rsp)"],
    ["branch", ["movl %esi, -12(%rsp)"], "cmpb $0, -12(%rsp)"],
    ["branch", ["movl %esi, -14(%rsp)"], "cmpb $0, -12(%rsp)"],
    ["branch", ["movb %ah, -12(%rsp)"], "cmpb $0, -12(%rsp)"],
    ["branch", ["shrl $8, %eax", "movl %eax, -12(%rsp)"], "cmpb $0, -12(%rsp)"],
  ].map(([kind, over, ...read]) => [
    kind,
    `${ARRAY}, i32 %s`,
    [...BOOLEAN, "movl %eax, -12(%rsp)", ...over, ...read, ...ON_FLAGS],
    { secret: ["s"] },
  ]),
  // A slot spilled on two paths holds a public byte only if both left it so.
  ...[
    [null, "movl $0, -12(%rsp)"],
    ["branch", "movl %edx, -12(%rsp)"],
  ].map(([kind, line]) => [
    kind,
    `${ARRAY}, i64 %c, i32 %s`,
    [
      ...BOOLEAN,
      "movl %eax, -12(%rsp)",
      "testq %rsi, %rsi",
      "je .L1",
      line,
      ".L1:",
      "cmpb $0, -12(%rsp)",
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ]),
  // Pushed on two paths, it is public after them only if both pushed it so.
  ...[
    [null, []],
    [null, ["xorl %eax, %eax"]],
    ["branch", ["movq 16(%rdi), %rax", "movl (%rax), %eax"]],
  ].map(([kind, lines]) => [
    kind,
    `${ARRAY}, i64 %c`,
    [
      ...BOOLEAN,
      "testq %rsi, %rsi",
      "je .L1",
      "pushq %rax",
      "jmp .L2",
      ".L1:",
      ...lines,
      "pushq %rax",
      ".L2:",
      "popq %rcx",
      "testb %cl, %cl",
      ...ON_FLAGS,
    ],
  ]),
  // A register less itself keeps the carry and nothing it held, a secret or an address.
  [null, ARRAY, [...BOOLEAN.slice(0, 3), "sbbl %eax, %eax", "testl %eax, %eax", ...ON_FLAGS]],
  ["branch", ARRAY, [...BOOLEAN.slice(0, 3), "sbbl %ecx, %eax", "testl %eax, %eax", ...ON_FLAGS]],
  [
    "branch",
    ARRAY,
    [...BOOLEAN.slice(0, 2), "cmpl $1, %eax", "sbbl %ecx, %ecx", "testl %ecx, %ecx", ...ON_FLAGS],
  ],
  ...[
    [null, "%eax"],
    ["escape", "%ecx"],
  ].map(([kind, less]) => [
    kind,
    ARRAY,
    ["leaq -16(%rsp), %rax", "cmpq $1, (%rdi)", `sbbl ${less}, %eax`, "movl %eax, -4(%rsp)", "retq"],
  ]),
  // It is public only if it is on every path here, and in every round.
  [
    "branch",
    `${ARRAY}, i64 %c`,
    [
      "movq 16(%rdi), %rax",
      "movl (%rax), %eax",
      "testq %rsi, %rsi",
      "je .L1",
      "cmpq $0, (%rdi)",
      "sete %al",
      ".L1:",
      "testb %al, %al",
      ...ON_FLAGS,
    ],
  ],
  [
    "branch",
    `${ARRAY}, i64 %n`,
    [
      "movq %rsi, %rbx",
      "movq 16(%rdi), %r12",
      "movq %rdi, %r13",
      callOf("nish_arena_mark"),
      "movl (%r12), %eax",
      "cmpq $0, (%r13)",
      "sete %al",
      ".L1:",
      callOf("g"),
      "movl (%r12), %eax",
      "cmpq $0, (%r13)",
      "decq %rbx",
      "jne .L1",
      "retq",
    ],
    { g: ["testb %al, %al", ...ON_FLAGS] },
  ],
  // A call may change %rcx and not %rbx, and leaves nothing of its frame.
  ["branch", "i64 %n", ["xorl %ecx, %ecx", callOf("nish_arena_mark"), "testl %ecx, %ecx", ...ON_FLAGS]],
  [null, "i64 %n", ["xorl %ebx, %ebx", callOf("nish_arena_mark"), "testl %ebx, %ebx", ...ON_FLAGS]],
  [
    "branch",
    "i64 %n",
    [callOf("g"), "cmpq $0, -16(%rsp)", ...ON_FLAGS],
    { g: ["movq $0, -8(%rsp)", "retq"] },
  ],
  ...CLOBBER_CORNERS,
  // A callee's counted write from its own frame may reach its caller's.
  [
    "branch",
    "i64 %n, i64 %s",
    [
      "subq $64, %rsp",
      "movq $0, 48(%rsp)",
      callOf("g"),
      "cmpq $0, 48(%rsp)",
      ...ON_FLAGS.slice(0, 2),
      "addq $64, %rsp",
      "retq",
    ],
    { secret: ["s"], g: ["leaq 56(%rsp), %rax", "movq %rsi, (%rax,%rdi,8)", "retq"] },
  ],
  // So may a callee's callee, past the frame between them.
  [
    "branch",
    "i64 %s",
    [
      "subq $64, %rsp",
      "movq $0, 56(%rsp)",
      callOf("g"),
      "cmpq $0, 56(%rsp)",
      ...ON_FLAGS.slice(0, 2),
      "addq $64, %rsp",
      "retq",
    ],
    {
      secret: ["s"],
      g: ["subq $64, %rsp", callOf("h"), "addq $64, %rsp", "retq"],
      h: ["movq %rdi, 136(%rsp)", "retq"],
    },
  ],
  // And one that has reached there still has when its next call does not.
  [
    "branch",
    "i64 %s",
    [
      "subq $64, %rsp",
      "movq $0, 56(%rsp)",
      callOf("g"),
      "cmpq $0, 56(%rsp)",
      ...ON_FLAGS.slice(0, 2),
      "addq $64, %rsp",
      "retq",
    ],
    {
      secret: ["s"],
      g: ["subq $64, %rsp", callOf("h"), callOf("k"), "addq $64, %rsp", "retq"],
      h: ["movq %rdi, 136(%rsp)", "retq"],
      k: ["retq"],
    },
  ],
  // A callee that reaches into the caller's frame, past the arguments it was
  // passed there, reads and writes what the caller has in it.
  [
    null,
    "i64 %n",
    ["subq $64, %rsp", "movq $0, 48(%rsp)", callOf("g"), "addq $64, %rsp", "retq"],
    { g: ["cmpq $0, 56(%rsp)", ...ON_FLAGS] },
  ],
  [
    "branch",
    "i64 %s",
    [
      "subq $64, %rsp",
      "movq $0, 48(%rsp)",
      callOf("g"),
      "cmpq $0, 48(%rsp)",
      "je .L9",
      ".L9:",
      "addq $64, %rsp",
      "retq",
    ],
    { secret: ["s"], g: ["movq %rdi, 56(%rsp)", "retq"] },
  ],
  // What the caller kept back is there again, where it was.
  [null, "i64 %n", ["subq $64, %rsp", "movq $0, 48(%rsp)", callOf("g"), "cmpq $0, 48(%rsp)", ...ON_FLAGS]],
  // One allocation in a callee is two objects from two calls.
  [
    null,
    "i64 %n",
    [callOf("g"), "movq %rax, %rbx", callOf("g"), "movq %rbx, (%rax)", "retq"],
    { g: ["movl $24, %edi", callOf("nish_alloc_struct"), "retq"] },
  ],
  ["call", "i64 %s", [callOf("nish_alloc_struct"), "retq"], { secret: ["s"] }],
  // A tail call and a panic both leave the function: what they were called
  // with is not what the next label is reached with.
  ...["jmp g@PLT", callOf("nish_panic_bounds")].map((leave) => [
    null,
    `${ARRAY}, i64 %n`,
    [
      "cmpq $0, (%rdi)",
      "je .L1",
      "movq 16(%rdi), %rsi",
      "movq (%rsi), %rsi",
      leave,
      ".L1:",
      "testq %rsi, %rsi",
      ...ON_FLAGS,
    ],
    { g: ["retq"] },
  ]),
  ["branch", ARRAY, ["jmp g@PLT"], { g: ["movq 16(%rdi), %rax", "cmpb $0, (%rax)", ...ON_FLAGS] }],
  ["noloop", "i64 %n", ["retq"], { loops: true }],
  // A parameter this has no register for would shift every one after it.
  ["unmodelled", "double %x, i64 %s", ["testq %rdi, %rdi", ...ON_FLAGS], { secret: ["s"] }],
  // A global is in no region, so a secret written to one would read back public.
  ...["movq %rdi, counter(%rip)", "movb %dil, counter(%rip)"].map((store) => [
    "escape",
    "i64 %s",
    [store, "cmpq $0, counter(%rip)", ...ON_FLAGS],
    { secret: ["s"] },
  ]),
  [
    "escape",
    "i64 %s",
    ["adrp x8, counter", "str x0, [x8, :lo12:counter]", "ret"],
    { target: "aarch64", secret: ["s"] },
  ],
  [null, "i64 %n", ["movq %rdi, counter(%rip)", "cmpq $0, counter(%rip)", ...ON_FLAGS]],
  // `xlatb` loads through `%rbx` and `%al`, and names neither.
  ["unmodelled", "i64 %s", ["leaq table(%rip), %rbx", "movl %edi, %eax", "xlatb", "retq"], { secret: ["s"] }],
  // Stores of a secret through an address no operand names as a store's, and a
  // frame taken down by a register no operand names.
  ...[
    ["pushq %rsi", "popq (%rdi)", "cmpq $0, (%rdi)"],
    ["movq %rsi, %xmm0", "maskmovdqu %xmm1, %xmm0", "cmpq $0, (%rdi)"],
    ["movq %rsi, -8(%rsp)", "fildll -8(%rsp)", "fistpll (%rdi)", "cmpq $0, (%rdi)"],
    ["pushq %rbp", "movq %rsp, %rbp", "pushq %rsi", "leave", "cmpq $0, -16(%rsp)"],
  ].map((lines) => ["unmodelled", "%struct.Two* %p, i64 %s", [...lines, ...ON_FLAGS], { secret: ["s"] }]),
  // Reached at two depths, the frame is one this cannot place, and a push
  // there may be over any of it.
  [
    "branch",
    "i64 %s, i64 %n",
    [
      "movq %rsp, %rbp",
      "pushq $0",
      "testq %rsi, %rsi",
      "je .L1",
      "pushq $0",
      ".L1:",
      "popq %rcx",
      "pushq %rdi",
      "cmpq $0, -8(%rbp)",
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ],
  // A callee is read without what its arguments cannot reach. One that stores
  // there all the same, through a register no argument is passed in or through
  // an address this cannot place, is read again with every byte. The first is
  // aarch64's, where a store's address is asked for by nothing but the store.
  ...[
    ["branch", ["str x1, [x19]"]],
    [null, ["str x1, [x0]"]],
  ].map(([kind, store]) => [
    kind,
    `${TWO}, i64 %s`,
    [
      "mov x20, x0",
      "mov x21, x1",
      `bl ${ZEROED}`,
      "mov x19, x0",
      "str xzr, [x19]",
      "mov x0, x20",
      "mov x1, x21",
      "bl g",
      "ldr x8, [x19]",
      "cbz x8, .L9",
      ".L9:",
      "ret",
    ],
    { target: "aarch64", g: [...store, "ret"], secret: ["s"] },
  ]),
  [
    "branch",
    `${TWO}, i64 %s`,
    [
      "movq %rdi, %r14",
      "movq %rsi, %r15",
      callOf(ZEROED),
      "movq %rax, %rbx",
      "movq $0, (%rbx)",
      "movq %r14, %rdi",
      "movq %r15, %rsi",
      "callq g@PLT",
      "cmpq $0, (%rbx)",
      ...ON_FLAGS,
    ],
    { g: ["negq %rdi", "movq %rsi, (%rdi)", "retq"], secret: ["s"] },
  ],
  // An object written on one path only still holds what the arena left there on the other.
  ...[
    ["nish_alloc_struct", "branch"],
    [ZEROED, null],
  ].map(([allocator, kind]) => [
    kind,
    "i64 %n",
    [
      "movq %rdi, %rbx",
      callOf(allocator),
      "testq %rbx, %rbx",
      "je .L1",
      "movq $0, (%rax)",
      ".L1:",
      "cmpq $0, (%rax)",
      ...ON_FLAGS,
    ],
  ]),
  // An argument's elements stay secret after a public store over one.
  ["branch", ARRAY, ["movq 16(%rdi), %rax", "movq $0, (%rax)", "cmpq $0, (%rax)", ...ON_FLAGS]],
  // An address stored through one of two others is at neither for certain.
  [
    "escape",
    `${TWO}, %struct.Two* %q, i64 %n`,
    ["testq %rdx, %rdx", "cmoveq %rsi, %rdi", "movq %rsi, (%rdi)", "retq"],
  ],
  // Eight bytes a later store wrote half of are not what the first one stored.
  [
    "load",
    `${TWO}, i32 %s`,
    ["movq $0, -8(%rsp)", "movl %esi, -4(%rsp)", "movq -8(%rsp), %rax", "movq (%rdi,%rax,8), %rax", "retq"],
    { secret: ["s"] },
  ],
  // Nor are the low four bytes of an address that address.
  ["branch", TWO, ["movq %rdi, -8(%rsp)", "movl -8(%rsp), %eax", "cmpq $0, (%rax)", ...ON_FLAGS]],
  // A store under a mask leaves what some of its lanes held, and adds its own.
  ...[
    ["movq %rsi, -64(%rsp)", "vpxor %xmm0, %xmm0, %xmm0"],
    ["movq $0, -64(%rsp)", "vpbroadcastq %rsi, %zmm0"],
  ].map((before) => [
    "branch",
    `${TWO}, i64 %s`,
    [...before, "vmovdqu64 %zmm0, -64(%rsp) {%k1}", "cmpq $0, -64(%rsp)", ...ON_FLAGS],
    { secret: ["s"] },
  ]),
  [
    "branch",
    "i64 %n",
    [
      callOf("nish_alloc_struct"),
      "vpxor %xmm0, %xmm0, %xmm0",
      "vmovdqu64 %zmm0, (%rax) {%k1}",
      "cmpq $0, (%rax)",
      ...ON_FLAGS,
    ],
  ],
  // A secret written on one path only is one after the paths meet, whichever is read first.
  ...[
    ["je .L1", "movq %r14, (%rax)", ".L1:"],
    ["je .L1", "jmp .L2", ".L1:", "movq %r14, (%rax)", ".L2:"],
  ].map((paths) => [
    "branch",
    "i64 %n, i64 %s",
    [
      "movq %rdi, %rbx",
      "movq %rsi, %r14",
      callOf(ZEROED),
      "testq %rbx, %rbx",
      ...paths,
      "cmpq $0, (%rax)",
      ...ON_FLAGS,
    ],
    { secret: ["s"] },
  ]),
  // A read of more than a store wrote holds what it wrote.
  [
    "branch",
    "i64 %n, i64 %s",
    ["movq %rsi, %rbx", callOf(ZEROED), "movl %ebx, (%rax)", "cmpq $0, (%rax)", ...ON_FLAGS],
    { secret: ["s"] },
  ],
  // A callee leaves what any of its returns does, a tail call among them.
  ...[
    ["movq %rsi, %rax", "retq", ".L51:", "xorl %eax, %eax", "retq"],
    ["xorl %eax, %eax", "retq", ".L51:", "movq %rsi, %rax", "retq"],
    ["jmp h@PLT", ".L51:", "xorl %eax, %eax", "retq"],
    ["xorl %eax, %eax", "retq", ".L51:", "jmp h@PLT"],
  ].map((returns) => [
    "branch",
    "i64 %n, i64 %s",
    [callOf("g"), "testq %rax, %rax", ...ON_FLAGS],
    { g: ["testq %rdi, %rdi", "je .L51", ...returns], h: ["movq %rsi, %rax", "retq"], secret: ["s"] },
  ]),
  // A callee's callee that stores to what the first caller kept back is read again by that caller too.
  [
    "branch",
    `${TWO}, i64 %s`,
    [
      "movq %rdi, %r14",
      "movq %rsi, %r15",
      callOf(ZEROED),
      "movq %rax, %rbx",
      "movq $0, (%rbx)",
      "movq %r14, %rdi",
      "movq %r15, %rsi",
      callOf("g"),
      "cmpq $0, (%rbx)",
      ...ON_FLAGS,
    ],
    { g: [callOf("h"), "retq"], h: ["negq %rdi", "movq %rsi, (%rdi)", "retq"], secret: ["s"] },
  ],
  // One call site a loop reaches with more taint is read again, whatever holds it.
  ...[
    // A byte of the frame, a register, an allocation's byte, and all of an allocation.
    [["movq %rsp, %rdi"], ["movq %r14, (%rsp)"], ["cmpq $0, (%rdi)"]],
    [["movq %r12, %rdi"], ["movq %r14, %r12"], ["testq %rdi, %rdi"]],
    [["movq %r13, %rdi"], ["movq %r14, (%r13)"], ["cmpq $0, (%rdi)"]],
    [["movq %r13, %rdi"], ["movq %r14, (%r13,%rbx,8)"], ["cmpq $0, 8(%rdi)"]],
  ].map(([pass, taint, test]) => [
    "branch",
    "i64 %n, i64 %s",
    [
      "subq $16, %rsp",
      "movq %rsi, %r14",
      "movq %rdi, %rbx",
      callOf(ZEROED),
      "movq %rax, %r13",
      "movq $0, (%r13)",
      "movq $0, (%rsp)",
      "xorl %r12d, %r12d",
      ".L1:",
      ...pass,
      callOf("g"),
      ...taint,
      "decq %rbx",
      "jne .L1",
      "retq",
    ],
    { g: [...test, "je .L51", ".L51:", "retq"], secret: ["s"] },
  ]),
  // A base an access moves points where it was moved to: after the access, or
  // before it, and anywhere in its object when a register moves it.
  ...[
    [null, ["str xzr, [sp, #8]", "str x0, [x1], #8", "ldr x8, [x1]"]],
    ["branch", ["str x0, [sp, #8]", "str xzr, [x1], #8", "ldr x8, [x1]"]],
    [null, ["str x0, [sp]", "str xzr, [x1, #8]!", "ldr x8, [x1]"]],
    ["branch", ["str x0, [sp]", "str xzr, [x1, #8]!", "ldur x8, [x1, #-8]"]],
    ["branch", ["str x0, [sp, #8]", "str xzr, [x1], x2", "ldr x8, [x1]"]],
  ].map(([kind, moves]) => [
    kind,
    "i64 %s, i64 %q, i64 %n",
    ["sub sp, sp, #32", "mov x1, sp", ...moves, "cbz x8, .L9", ".L9:", "ret"],
    { target: "aarch64", secret: ["s"] },
  ]),
  // A copy to or from an address this does not follow is refused.
  ...[`${TWO}, i64 %n`, `i64 %n, ${TWO}`].map((parameters) => [
    "unmodelled",
    parameters,
    ["movl $16, %edx", callOf("memcpy"), "retq"],
  ]),
]

/** One `alloca` of each kind and one allocation the next line zeroes, as the compiler writes them and as they are read. */
const REWRITE_CORNER = [
  `define internal void @f() #0 {
  %a = alloca [4 x i64], align 8
  %o = alloca %struct.Two, align 8
  %z = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memset.p0i8.i64(i8* align 8 %z, i8 0, i64 24, i1 false)
  %y = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memset.p0i8.i64(i8* align 8 %y, i8 0, i64 16, i1 false)
}
`,
  `define void @f() noinline #0 {
  %a.object = call i8* @nish_alloc_struct(i64 32)
  %a = bitcast i8* %a.object to [4 x i64]*
  %o.object = call i8* @nish_alloc_struct(i64 ptrtoint (%struct.Two* getelementptr (%struct.Two, %struct.Two* null, i32 1) to i64))
  %o = bitcast i8* %o.object to %struct.Two*
  %z = call i8* @nish_alloc_zeroed(i64 24)
  call void @llvm.memset.p0i8.i64(i8* align 8 %z, i8 0, i64 24, i1 false)
  %y = call i8* @nish_alloc_struct(i64 24)
  call void @llvm.memset.p0i8.i64(i8* align 8 %y, i8 0, i64 16, i1 false)
}
`,
]

const moduleCornerMisses = () => {
  const missed = []
  for (const [kind, parameters, lines, options = {}] of MODULE_CORNERS) {
    const target = CT_TARGETS.find((t) => t.name === (options.target ?? "x86-64"))
    const listing = ["f:", ...lines, ".Lfunc_end0:", "g:", ...(options.g ?? ["retq"]), ".Lfunc_end1:"]
    if (options.h !== undefined) {
      listing.push("h:", ...options.h, ".Lfunc_end2:")
    }
    if (options.k !== undefined) {
      listing.push("k:", ...options.k, ".Lfunc_end3:")
    }
    // Most rows are about public values. An array after the ones they name is the
    // secret a reading has to be given, and no line of theirs reads it.
    const given = kind === "nosecret" ? parameters : `${parameters}, %struct.nish_array* %unread`
    const ir = `${CORNER_STRUCTS}define void @f(${given}) #0 {\n}\n`
    const spec = { name: "f", secret: options.secret, loops: options.loops }
    const found = moduleViolations(listing, ir, spec, target)
    if (misread(kind, found)) {
      missed.push(
        `(${parameters}), expected ${kind ?? "no violation"}: ${lines.join("; ")}: found ${JSON.stringify(found)}`
      )
    }
  }
  if (moduleForReading(REWRITE_CORNER[0]) !== REWRITE_CORNER[1]) {
    missed.push(`moduleForReading rewrote its corner as:\n${moduleForReading(REWRITE_CORNER[0])}`)
  }
  return missed
}

const missedModuleCorners = moduleCornerMisses()
if (missedModuleCorners.length > 0) {
  throw new Error(
    `tests/ct-asm.js misreads the corners of how it reads a module:\n${missedModuleCorners.join("\n")}`
  )
}
