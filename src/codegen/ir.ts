// The textual LLVM IR builder for stage1 (stage0's `src/codegen/ir.ts`,
// docs/wp14-selfhost.md milestone S4).
//
// Responsible only for the *shape* of the output: module header, type and
// global declarations, function definitions, basic blocks, attribute groups
// and SSA temporary numbering. It knows nothing about the language; every
// instruction is a string the emitter decided on.
//
// SSA numbering follows LLVM's rules: unnamed values (`%0`, `%1`, ...) are
// numbered per function in order of definition. Every block and every
// parameter this builder emits is *named*, so they never consume a number and
// the first temporary of a function is always `%0`.
//
// Two shape changes from stage0's `src/`, both forced by the language and neither
// visible in the output:
//
//   - `Map<string, i32>` becomes `StringMap`, for the label and alloca
//     counters that suffix a reused name (`if.then.1`, `x.addr.1`).
//   - Deduplication of the module's declaration lists is `indexOf` on a
//     `string[]` rather than a `Set`. The lists are short — a module declares
//     a few dozen symbols — and they have to keep insertion order anyway,
//     which is what makes the output stable enough to diff against stage0.
//
// The metadata list is the `-g` half (`src/codegen/debug.ts`): numbered nodes that
// are interned by text so identical `!DILocation`s share one, plus the named
// lines (`!llvm.dbg.cu`) that must precede them. The module flags share that
// list: `-g`'s two and the hardening ones `src/codegen/target.ts` gives every
// native module are gathered into the one `!llvm.module.flags` line a module
// may have.

import { StringBuilder } from "../support/strings"
import { StringMap } from "../support/map"

/**
 * WP50 S3: the panic sites of a wasm32 module, numbered in the order the
 * emitter first writes a call of the panic at each (kind, position). Each
 * call is tagged `!nish.site !{i32 N}`, which code generation drops, so
 * `--profile wasm` links the bytes it did; `scripts/build.sh --profile
 * wasm-host` rewrites a tagged call into the runtime's `_at` variant that
 * hands N to the page's `nish.panic` import, and writes the table, which the
 * module ends with as `; nish.site` comments, to `<out>.sites.json`.
 * The table exists only for a program whose loader guards panics
 * (`Compilation.guardsPanics`), and its text starts with a `; nish.sites`
 * line even when it lists none: that line is what tells build.sh to link
 * the panic import, so a program without one links main's bytes.
 */
export class PanicSiteTable {
  kinds: string[]
  ats: string[]
  /** "<kind> <at>" to its site number. */
  numbers: StringMap

  constructor() {
    this.kinds = []
    this.ats = []
    this.numbers = new StringMap()
  }

  /** The number of the site `kind` at `at` ("path:line:col"), given at its first call. */
  add(kind: string, at: string): i32 {
    const key = `${kind} ${at}`
    const known = this.numbers.get(key, -1)
    if (known >= 0) {
      return known
    }
    this.kinds.push(kind)
    this.ats.push(at)
    this.numbers.set(key, this.kinds.length - 1)
    return this.kinds.length - 1
  }

  /** The table as the comments the module ends with: the `; nish.sites <count>` line, then one site a line. */
  toText(): string {
    const out = new StringBuilder()
    out.add(`\n; nish.sites ${this.kinds.length}\n`)
    let k = 0
    while (k < this.kinds.length) {
      out.add(`; nish.site ${k} ${this.kinds[k]} ${this.ats[k]}\n`)
      k = k + 1
    }
    return out.toText()
  }
}

/** The kind a site table records for a call of runtime panic `callee`, or "" for none. */
const panicCallKind = (instr: string): string => {
  if (!instr.startsWith("call void @nish_panic")) {
    return ""
  }
  if (instr.startsWith("call void @nish_panic(") || instr.startsWith("call void @nish_panic_chain(")) {
    return "panic"
  }
  if (instr.startsWith("call void @nish_panic_index(")) {
    return "index"
  }
  if (instr.startsWith("call void @nish_panic_slice(")) {
    return "slice"
  }
  if (instr.startsWith("call void @nish_panic_div(")) {
    return "divide"
  }
  if (instr.startsWith("call void @nish_panic_overflow(")) {
    return "overflow"
  }
  return ""
}

/** One basic block: a label and the instructions under it. */
export class IRBlock {
  label: string
  instructions: string[]

  constructor(label: string) {
    this.label = label
    this.instructions = []
  }

  /**
   * Whether a terminator has been emitted. stage0's `src/` asks this with the regular
   * expression `^(ret|br|switch|unreachable)\b`; the language has no regular
   * expressions, and a prefix test with the word boundary spelled out is the
   * same predicate over the instructions this builder can produce.
   */
  terminated(): boolean {
    if (this.instructions.length === 0) {
      return false
    }
    const last = this.instructions[this.instructions.length - 1]
    return (
      startsWithWord(last, "ret") ||
      startsWithWord(last, "br") ||
      startsWithWord(last, "switch") ||
      startsWithWord(last, "unreachable")
    )
  }

  toText(): string {
    const out = new StringBuilder()
    out.add(this.label)
    out.add(":\n")
    let i = 0
    while (i < this.instructions.length) {
      if (i > 0) {
        out.add("\n")
      }
      out.add("  ")
      out.add(this.instructions[i])
      i = i + 1
    }
    return out.toText()
  }
}

/**
 * `text` begins with `word` at a word boundary, which is `\b` in the regular
 * expression stage0's `src/` uses. The boundary matters: with `-g` an `unreachable` is
 * written `unreachable, !dbg !9`, so testing only for a following space would
 * miss the terminator and the emitter would add a second one.
 */
const startsWithWord = (text: string, word: string): boolean => {
  if (!text.startsWith(word)) {
    return false
  }
  return text.length === word.length || !isWordByte(text.charCodeAt(word.length))
}

/** The `\w` of a regular expression: a letter, a digit or an underscore. */
const isWordByte = (code: i32): boolean => {
  if (code >= 48 && code <= 57) {
    return true
  }
  if (code >= 65 && code <= 90) {
    return true
  }
  if (code >= 97 && code <= 122) {
    return true
  }
  return code === 95
}

/**
 * What a parameter's `%` name appends to the name the source wrote. LLVM names
 * a function's arguments, blocks and allocas in one namespace, and a parameter
 * keeps its own name because every other name the emitter writes there is a
 * number, `%this`, or carries a dot a source identifier cannot — except two:
 * the `entry` block every function opens with, and the `chr` byte
 * `String.fromCharCode` allocates (`emitFromCharCode`). A parameter spelled
 * like either takes a `.param` suffix instead (issue #266), so a new dot-free
 * block label or alloca name joins this test. The answer is a literal, so
 * `-g`'s long `llvm.dbg.value` line can splice it in without building the
 * parameter's name as a string of its own.
 */
export const paramSuffix = (name: string): string => (name === "entry" || name === "chr" ? ".param" : "")

/**
 * The `%` name a parameter is written with: `%<name>`, plus `paramSuffix`.
 * It branches rather than appending, so the usual parameter is one string.
 */
export const paramValue = (name: string): string =>
  paramSuffix(name).length > 0 ? `%${name}.param` : `%${name}`

/** One parameter of a `define`: `<type> <attrs...> %<name>`. */
export class IRParam {
  name: string
  type: string
  attrs: string[]

  constructor(name: string, type: string, attrs: string[]) {
    this.name = name
    this.type = type
    this.attrs = attrs
  }
}

export class IRFunction {
  name: string
  params: IRParam[]
  returnType: string
  blocks: IRBlock[]
  current: IRBlock
  nextTemp: i32
  /** Instructions hoisted into the entry block before everything else (allocas). */
  entryPrelude: string[]
  /**
   * Calls that run at the function's entry, after its allocas: the touches of
   * the module storage it names (`src/features/module-storage/mirror.ts`). A
   * list of its own because `transformAsync` turns every `entryPrelude` line into a
   * frame slot; these stay, so each resumption makes them again.
   */
  entryTouches: string[]
  /** How many times each block base name has been handed out (`if.then`, `if.then.1`, ...). */
  labelCounts: StringMap
  /** The same for alloca names (`x.addr`, `x.addr.1`, ...). */
  allocaCounts: StringMap
  /** Function attribute group reference, e.g. `#0`. Empty when there is none. */
  attrGroup: string
  returnAttrs: string[]
  /** Linkage keyword (`internal`, ...). Empty means LLVM's default, external. */
  linkage: string
  /** `!N` of the function's `DISubprogram` (`-g`); empty without debug info. */
  subprogram: string
  /** WP50 S3: the module's panic sites on wasm32 (`PanicSiteTable`); null elsewhere, and nothing is tagged. */
  sites: PanicSiteTable | null
  /** The "path:line:col" a panic call emitted now is the site of; set with the location. */
  siteAt: string
  /** The `siteAt` of each overflow block, the first check's that branches to it. */
  overflowSiteAts: string[]
  /**
   * `!N` of the `DILocation` to attach to every instruction emitted from now
   * on (`-g`). Empty means none: the emitter sets it when a statement or an
   * expression begins and restores the previous one afterwards.
   */
  dbgLocation: string
  /**
   * The blocks the failed overflow checks of this function branch to, laid
   * out after the body, one per `-g` location: without debug info every check
   * shares the one block, and with it each source location keeps a call of its
   * own, so a panic is reported where it happened. One block rather than one
   * per check because each `call` to the panic counts against inlining the
   * function, and a small function whose few checks each cost a call stopped
   * being inlined into its loop (AWFY Queens' `getRowColumn`).
   * `overflowLocations` is each block's location, `overflowEdges` the blocks
   * that branch to one, `overflowOwners` which block each edge goes to,
   * `overflowCodes` what each one reports (a `phi` when a block's differ), and
   * `overflowCallee` the panic as the module spells it.
   */
  overflowFails: IRBlock[]
  overflowLocations: string[]
  overflowEdges: string[]
  overflowOwners: i32[]
  overflowCodes: i32[]
  overflowCallee: string

  constructor(name: string, params: IRParam[], returnType: string) {
    this.name = name
    this.params = params
    this.returnType = returnType
    this.current = new IRBlock("entry")
    this.blocks = [this.current]
    this.nextTemp = 0
    this.entryPrelude = []
    this.entryTouches = []
    this.labelCounts = new StringMap()
    this.allocaCounts = new StringMap()
    this.attrGroup = ""
    this.returnAttrs = []
    this.linkage = ""
    this.subprogram = ""
    this.dbgLocation = ""
    this.sites = null
    this.siteAt = ""
    this.overflowSiteAts = []
    this.overflowFails = []
    this.overflowLocations = []
    this.overflowEdges = []
    this.overflowOwners = []
    this.overflowCodes = []
    this.overflowCallee = ""
  }

  /**
   * End the current block with a branch to the overflow block for the
   * current `-g` location when `flag` is set, reporting `code`, and continue
   * in a fresh block. `callee` is the panic as the module spells it
   * (`useRuntime`).
   */
  branchOnOverflow(flag: string, code: i32, callee: string): void {
    // A numbered site is part of the key: one block per site, so each
    // overflow reports its own (wasm32 only; native keys on the location).
    const key = this.sites === null ? this.dbgLocation : `${this.dbgLocation}|${this.siteAt}`
    const owner = this.overflowFailAt(key)
    const fail = this.overflowFails[owner]
    const ok = this.newBlock("ovf.ok")
    this.overflowCallee = callee
    this.overflowEdges.push(this.current.label)
    this.overflowOwners.push(owner)
    this.overflowCodes.push(code)
    this.emit(`br i1 ${flag}, label %${fail.label}, label %${ok.label}`)
    this.placeBlock(ok)
  }

  /** The index of the overflow block for `location` (a `-g` location, then `|` and the site on wasm32), reserved at the first check there. */
  overflowFailAt(location: string): i32 {
    let k = 0
    while (k < this.overflowLocations.length) {
      if (this.overflowLocations[k] === location) {
        return k
      }
      k = k + 1
    }
    this.overflowFails.push(this.newBlock("ovf.fail"))
    this.overflowLocations.push(location)
    this.overflowSiteAts.push(this.siteAt)
    return this.overflowLocations.length - 1
  }

  /** The overflow blocks' text, or "" when no check was emitted. */
  overflowFailText(): string {
    const out = new StringBuilder()
    let owner = 0
    while (owner < this.overflowFails.length) {
      const incoming: string[] = []
      const codes: i32[] = []
      let k = 0
      while (k < this.overflowEdges.length) {
        if (this.overflowOwners[k] === owner) {
          incoming.push(`[ ${this.overflowCodes[k]}, %${this.overflowEdges[k]} ]`)
          codes.push(this.overflowCodes[k])
        }
        k = k + 1
      }
      let same = true
      for (const code of codes) {
        if (code !== codes[0]) {
          same = false
        }
      }
      const block = new IRBlock(this.overflowFails[owner].label)
      let argument = `${codes[0]}`
      if (!same) {
        argument = owner === 0 ? "%ovf.op" : `%ovf.op.${owner}`
        block.instructions.push(`${argument} = phi i32 ${incoming.join(", ")}`)
      }
      const key = this.overflowLocations[owner]
      const bar = key.indexOf("|")
      const location = bar < 0 ? key : key.slice(0, bar)
      const dbg = location.length > 0 ? `, !dbg ${location}` : ""
      block.instructions.push(
        `${this.tagSite(`call void ${this.overflowCallee}(i32 ${argument})`, this.overflowSiteAts[owner])}${dbg}`
      )
      block.instructions.push("unreachable")
      out.add(owner === 0 ? "" : "\n\n")
      out.add(block.toText())
      owner = owner + 1
    }
    return out.toText()
  }

  /** Allocate the next unnamed SSA temporary: `%0`, `%1`, ... */
  newTemp(): string {
    const temp = `%${this.nextTemp}`
    this.nextTemp = this.nextTemp + 1
    return temp
  }

  /** The debug location instructions currently carry, so a caller can restore it. */
  location(): string {
    return this.dbgLocation
  }

  /** Set (or with `""` clear) the debug location appended to subsequent instructions. */
  setLocation(ref: string): void {
    this.dbgLocation = ref
  }

  /**
   * `instr` with its `!nish.site` tag when it calls a runtime panic and the
   * module numbers its sites (wasm32), the site being the panic at `at`.
   */
  tagSite(instr: string, at: string): string {
    const sites = this.sites
    if (sites === null) {
      return instr
    }
    const kind = panicCallKind(instr)
    if (kind.length === 0) {
      return instr
    }
    return `${instr}, !nish.site !{i32 ${sites.add(kind, at)}}`
  }

  /** Append an instruction that produces no value, with `, !dbg !N` while a location is active. */
  emit(raw: string): void {
    const instr = this.tagSite(raw, this.siteAt)
    if (this.dbgLocation.length > 0) {
      this.current.instructions.push(`${instr}, !dbg ${this.dbgLocation}`)
    } else {
      this.current.instructions.push(instr)
    }
  }

  /** Append `%N = <instr>` and answer `%N`. */
  emitValue(instr: string): string {
    const temp = this.newTemp()
    this.emit(`${temp} = ${instr}`)
    return temp
  }

  /**
   * Emit an alloca in the entry block. Keeping every alloca at the top of
   * `entry` is what lets LLVM's mem2reg promote them to registers. A name
   * handed out before (two `let i` in sibling blocks, two `for (const x of
   * ...)` loops) gets a `.N` suffix, as block labels do. `align` of 0 means
   * none, which is what `--plain` asks for.
   */
  emitAlloca(name: string, type: string, align: i32): string {
    const n = this.allocaCounts.get(name, 0)
    this.allocaCounts.set(name, n + 1)
    const slot = n === 0 ? `%${name}` : `%${name}.${n}`
    const suffix = align > 0 ? `, align ${align}` : ""
    this.entryPrelude.push(`${slot} = alloca ${type}${suffix}`)
    return slot
  }

  /** Adds `text`, a call with no result, to the function's entry, once. */
  addEntryTouch(text: string): void {
    if (this.entryTouches.indexOf(text) < 0) {
      this.entryTouches.push(text)
    }
  }

  currentBlock(): IRBlock {
    return this.current
  }

  /**
   * Create a block whose label is unique within the function: the first
   * `if.then` is `if.then`, later ones `if.then.1`, `if.then.2`, ... The block
   * is not part of the function until `placeBlock` appends it, so labels can
   * be reserved in source order while blocks are laid out in control-flow
   * order. Named blocks never consume an SSA number.
   */
  newBlock(base: string): IRBlock {
    const n = this.labelCounts.get(base, 0)
    this.labelCounts.set(base, n + 1)
    return new IRBlock(n === 0 ? base : `${base}.${n}`)
  }

  /** Append a block to the function body and make it the insertion point. */
  placeBlock(block: IRBlock): void {
    this.blocks.push(block)
    this.current = block
  }

  /**
   * The function's `define` line and body. `inlineAttrs` is written after the
   * group reference; a function with no group still gets it, which is how a
   * `--plain` module carries the hardening attributes.
   */
  toText(inlineAttrs: string): string {
    const params: string[] = []
    for (const p of this.params) {
      const parts: string[] = [p.type]
      for (const attr of p.attrs) {
        parts.push(attr)
      }
      parts.push(paramValue(p.name))
      params.push(parts.join(" "))
    }
    const retParts: string[] = []
    for (const attr of this.returnAttrs) {
      retParts.push(attr)
    }
    retParts.push(this.returnType)
    const group = this.attrGroup.length > 0 ? ` ${this.attrGroup}` : ""
    const attrs = this.attrGroup.length === 0 && inlineAttrs.length > 0 ? ` ${inlineAttrs}` : group
    const linkage = this.linkage.length > 0 ? `${this.linkage} ` : ""
    const dbg = this.subprogram.length > 0 ? ` !dbg ${this.subprogram}` : ""
    const out = new StringBuilder()
    out.add(`define ${linkage}${retParts.join(" ")} @${this.name}(${params.join(", ")})${attrs}${dbg} {\n`)
    let i = 0
    while (i < this.blocks.length) {
      if (i > 0) {
        out.add("\n\n")
      }
      const block = this.blocks[i]
      if (i === 0 && this.entryPrelude.length + this.entryTouches.length > 0) {
        const withPrelude = new IRBlock(block.label)
        for (const instr of this.entryPrelude) {
          withPrelude.instructions.push(instr)
        }
        for (const instr of this.entryTouches) {
          withPrelude.instructions.push(instr)
        }
        for (const instr of block.instructions) {
          withPrelude.instructions.push(instr)
        }
        out.add(withPrelude.toText())
      } else {
        out.add(block.toText())
      }
      i = i + 1
    }
    const fail = this.overflowFailText()
    if (fail.length > 0) {
      out.add("\n\n")
      out.add(fail)
    }
    out.add("\n}")
    return out.toText()
  }
}

export class IRModule {
  sourceFileName: string
  typeDecls: string[]
  globals: string[]
  declarations: string[]
  functions: IRFunction[]
  /** Raw IR text (the inline allocator) placed after the declarations. */
  rawDefinitions: string[]
  attrGroups: string[]
  /** `target datalayout` / `target triple`; empty keeps the module target-neutral. */
  targetHeader: string[]
  /** Metadata nodes by number (`!N = <text>`), for debug info (`-g`). Identical texts share a node. */
  metadata: string[]
  /**
   * The lowest number of each non-empty text in `metadata`, so that interning
   * a node is a lookup rather than a scan of every node before it. A reserved
   * number's empty text is not filed: `addMetadata("")` scans, as before.
   */
  metadataNumbers: StringMap
  /**
   * `!N` for each number in `metadata`, formatted once when the number is
   * handed out: a node is referenced far more often than it is made, and
   * `toText` prints the same reference again.
   */
  metadataRefs: string[]
  /** Named metadata lines (`!llvm.dbg.cu = !{...}`), printed before the numbered nodes. */
  namedMetadata: string[]
  /** `!N` of each `!llvm.module.flags` entry, printed as that one named line after the others. */
  moduleFlags: string[]
  /**
   * Function attributes every definition carries, written into each group and
   * on a definition that has none. Empty leaves the module as it was.
   */
  definitionAttrs: string
  /**
   * Function attributes for the definitions given as text, `rawDefinitions`
   * and those among `declarations`, which `definitionAttrs` does not reach.
   */
  rawAttrs: string

  constructor(sourceFileName: string) {
    this.sourceFileName = sourceFileName
    this.typeDecls = []
    this.globals = []
    this.declarations = []
    this.functions = []
    this.rawDefinitions = []
    this.attrGroups = []
    this.targetHeader = []
    this.metadata = []
    this.metadataNumbers = new StringMap()
    this.metadataRefs = []
    this.namedMetadata = []
    this.moduleFlags = []
    this.definitionAttrs = ""
    this.rawAttrs = ""
  }

  /** Intern a metadata node and answer its reference (`!N`). */
  addMetadata(text: string): string {
    let index = text.length === 0 ? this.metadata.indexOf(text) : this.metadataNumbers.get(text, -1)
    if (index < 0) {
      index = this.pushMetadata(text)
      // The lookup that missed shows no number holds the text, so it is filed
      // without the second lookup `fileMetadata` would make.
      if (text.length > 0) {
        this.metadataNumbers.set(text, index)
      }
    }
    return this.metadataRefs[index]
  }

  /** Append `text` under the next number, with its `!N`, and answer the number. */
  pushMetadata(text: string): i32 {
    const index = this.metadata.length
    this.metadata.push(text)
    this.metadataRefs.push(`!${index}`)
    return index
  }

  /** File `text`, now at `index`, in `metadataNumbers` unless a lower number already holds it. */
  fileMetadata(text: string, index: i32): void {
    if (text.length === 0) {
      return
    }
    const known = this.metadataNumbers.get(text, -1)
    if (known < 0 || known > index) {
      this.metadataNumbers.set(text, index)
    }
  }

  /**
   * Reserve a number for `setMetadata` to fill later. A composite type has to
   * be referenced before its members are built — a field of a class may be the
   * class itself — so its number is handed out before its text exists.
   */
  reserveMetadata(): string {
    return this.metadataRefs[this.pushMetadata("")]
  }

  setMetadata(ref: string, text: string): void {
    const index = metadataIndex(ref)
    const old = this.metadata[index]
    this.metadata[index] = text
    if (old.length > 0 && old !== text && this.metadataNumbers.get(old, -1) === index) {
      // The old text's lowest number moves to its next copy, if it has one.
      let next = index + 1
      while (next < this.metadata.length && this.metadata[next] !== old) {
        next = next + 1
      }
      this.metadataNumbers.set(old, next < this.metadata.length ? next : -1)
    }
    this.fileMetadata(text, index)
  }

  /** Add a `!llvm.module.flags` entry, interned like any other node. */
  addModuleFlag(text: string): void {
    this.moduleFlags.push(this.addMetadata(text))
  }

  addNamedMetadata(line: string): void {
    if (this.namedMetadata.indexOf(line) < 0) {
      this.namedMetadata.push(line)
    }
  }

  addTypeDecl(text: string): void {
    if (this.typeDecls.indexOf(text) < 0) {
      this.typeDecls.push(text)
    }
  }

  addGlobal(text: string): void {
    if (this.globals.indexOf(text) < 0) {
      this.globals.push(text)
    }
  }

  addDeclaration(text: string): void {
    if (this.declarations.indexOf(text) < 0) {
      this.declarations.push(text)
    }
  }

  addRawDefinition(text: string): void {
    if (this.rawDefinitions.indexOf(text) < 0) {
      this.rawDefinitions.push(text)
    }
  }

  addFunction(fn: IRFunction): void {
    this.functions.push(fn)
  }

  /** Intern an attribute set and answer its group reference (`#N`). */
  attrGroupFor(attrs: string[]): string {
    const text = attrs.join(" ")
    let index = this.attrGroups.indexOf(text)
    if (index < 0) {
      index = this.attrGroups.length
      this.attrGroups.push(text)
    }
    return `#${index}`
  }

  toText(): string {
    const sections: string[] = []
    const header: string[] = [
      `; ModuleID = '${this.sourceFileName}'`,
      `source_filename = "${this.sourceFileName}"`,
    ]
    for (const line of this.targetHeader) {
      header.push(line)
    }
    sections.push(header.join("\n"))
    if (this.typeDecls.length > 0) {
      sections.push(this.typeDecls.join("\n"))
    }
    if (this.globals.length > 0) {
      sections.push(this.globals.join("\n"))
    }
    if (this.declarations.length > 0) {
      sections.push(withRawAttrs(this.declarations.join("\n"), this.rawAttrs))
    }
    if (this.rawDefinitions.length > 0) {
      sections.push(withRawAttrs(this.rawDefinitions.join("\n\n"), this.rawAttrs))
    }
    if (this.functions.length > 0) {
      const bodies: string[] = []
      for (const fn of this.functions) {
        bodies.push(fn.toText(this.definitionAttrs))
      }
      sections.push(bodies.join("\n\n"))
    }
    if (this.attrGroups.length > 0) {
      const groups: string[] = []
      let i = 0
      while (i < this.attrGroups.length) {
        groups.push(attributeGroup(i, this.attrGroups[i], this.definitionAttrs))
        i = i + 1
      }
      sections.push(groups.join("\n"))
    }
    if (this.metadata.length > 0) {
      const nodes: string[] = []
      for (const line of this.namedMetadata) {
        nodes.push(line)
      }
      if (this.moduleFlags.length > 0) {
        nodes.push(`!llvm.module.flags = !{${this.moduleFlags.join(", ")}}`)
      }
      let m = 0
      while (m < this.metadata.length) {
        nodes.push(`${this.metadataRefs[m]} = ${this.metadata[m]}`)
        m = m + 1
      }
      sections.push(nodes.join("\n"))
    }
    return `${sections.join("\n\n")}\n`
  }
}

/** `text` with `attrs` on each `define` line that does not carry them already. */
const withRawAttrs = (text: string, attrs: string): string => {
  if (attrs.length === 0) {
    return text
  }
  const parts: string[] = []
  let start = 0
  while (start < text.length) {
    const newline = text.indexOf("\n", start)
    const end = newline < 0 ? text.length : newline
    const line = text.slice(start, end)
    const definition = line.startsWith("define ") && line.endsWith(" {") && line.indexOf(attrs) < 0
    parts.push(definition ? `${line.slice(0, line.length - 2)} ${attrs} {` : line)
    start = end + 1
  }
  return parts.join("\n")
}

/**
 * Group `index`'s line, its attributes with `extra` after them. A group a
 * declaration shares gets them too, where they are inert: LLVM reads a function
 * attribute such as `probe-stack` only when it lays out a frame, and a
 * declaration has none. The whole line is built here, so the loop that collects
 * the lines keeps no intermediate string.
 */
const attributeGroup = (index: i32, attrs: string, extra: string): string => {
  if (extra.length === 0) {
    return `attributes #${index} = { ${attrs} }`
  }
  if (attrs.length === 0) {
    return `attributes #${index} = { ${extra} }`
  }
  return `attributes #${index} = { ${attrs} ${extra} }`
}

/**
 * The number in a `!N` reference. stage0's `src/` writes `Number(ref.slice(1))`; the
 * digits are read here instead so that filling a reserved slot needs no
 * `parseInt` call at run time.
 */
const metadataIndex = (ref: string): i32 => {
  let value = 0
  let i = 1 // past the `!`
  while (i < ref.length) {
    value = value * 10 + (ref.charCodeAt(i) - 48)
    i = i + 1
  }
  return value
}
