// DWARF debug info for stage1 (stage0's `src/codegen/debug.ts`, WP10 `-g`), for
// docs/wp14-selfhost.md milestone S4.
//
// Builds the metadata a debugger needs and hands the emitter the `!dbg`
// references to attach:
//
//   - one `DICompileUnit` (language C99: no DWARF language code exists for
//     TypeScript, and C is what every debugger renders best) and one `DIFile`
//     per module, plus the `Debug Info Version` / `Dwarf Version` module flags
//     without which LLVM strips the metadata;
//   - a `DISubprogram` per function (`beginFunction`), attached to the
//     `define` and used as the scope of every location in the body;
//   - a `DILocation` per distinct (line, column) the emitter visits
//     (`locationOf`); the emitter sets it on the `IRFunction` when a statement
//     or expression begins, and `IRFunction.emit` appends `, !dbg !N` to every
//     instruction while a location is active;
//   - `DILocalVariable`s: `llvm.dbg.value` for parameters (SSA values) and
//     `llvm.dbg.declare` for `let`/`const` slots (entry-block allocas).
//
// The type mapping is stage0's and is not restated here; stage0's `src/codegen/debug.ts`
// has it, and `tests/self/ir_oracle.js` compares the two byte for byte over
// every `-g` case in the corpus, metadata numbering included.
//
// **Two things differ from stage0's `src/`, and neither is visible in the output:**
//
//   - The type cache is keyed by `TypeTable.mangle`, not by the type id. Two
//     ids can name one type — a `Result` carries the checker's proof about the
//     use site in its id (`R_OK`, `R_ERR`) and stage0's `typeToString` cannot
//     see that proof — so keying by the id would describe one struct twice and
//     the metadata numbers would drift apart. Not by `typeName` either: that is
//     the spelling a person reads (`Box<i32>`, WP18 §6.7), and the mangling is
//     the one spelling that is injective by construction, because every symbol
//     an instantiation gets is built from it.
//   - There are no optional parameters, so `beginFunction` takes `artificial`
//     and `name` positionally and `member` takes an empty `file` for a member
//     with no declaration to point at.
//
// **Columns are bytes**, as everywhere in `src/` — and stage0 counts bytes
// here too now, which it did not always. Its diagnostics are still UTF-16 code
// units (the caveat `src/diagnostics/diagnostics.ts` opens with), so the two used to
// disagree about every `DILocation` whose line holds a multi-byte character
// above the column. "Every line of every `-g` case is ASCII" was what kept
// that invisible, and it was a fact about `tests/cases` rather than about the
// corpus: `--parity` compiles `src/` with `-g` as well, and `src/checker/checker.ts`
// has an em dash inside a warning string. Bytes is the right answer rather
// than the convenient one — it is what `clang -g` writes, and what a debugger
// reads the column back against (`tests/cases/dbg_utf8`,
// `docs/wp19-stage0-retirement.md` §A5).
//
// **The one host dependency, and what was done about it.** A `DIFile` carries
// a filename and a directory, and stage0 used to spell the directory
// `process.cwd()`. stage1 has no working directory to ask for — D4 keeps the
// host-dependent half of the driver in stage0 and will not grow the runtime
// for one string — so *both* compilers now spell it `.`, and the filename
// stays the name the entry was given, exactly as the module header does
// (docs/wp14-selfhost.md §4). For a relatively-spelled entry the two agree
// string for string, and the metadata is reproducible across machines into the
// bargain, which is what clang's `-fdebug-compilation-dir=.` is for.
//
// Without `-g` nothing here runs and the IR is byte for byte what it was.

import { CLI, VERSION } from "../driver/branding"
import { SourceFile } from "../diagnostics/diagnostics"
import { internalErrorFor } from "../support/ice"
import { IRFunction, IRModule, paramSuffix } from "./ir"
import { StringMap } from "../support/map"
import { Node } from "../syntax/nodes"
import { CheckedProgram, EnumInfo, FieldInfo, FunctionSig, StructInfo } from "../checker/program"
import { ResultLayout, resultLayout } from "../checker/result"
import { fieldWidth } from "../checker/structs"
import { StringBuilder } from "../support/strings"
import { Local } from "../checker/symbols"
import {
  intBits,
  T_BOOL,
  T_CPTR,
  T_F32,
  T_F64,
  T_I32,
  T_I64,
  T_STRING,
  T_I16,
  T_I8,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
  TypeTable,
} from "../checker/types"

/** The directory a `DIFile` names; see the header for why it is not the working directory. */
const DEBUG_COMPILATION_DIR: string = "."

/**
 * The `!DIBasicType` of a scalar, named as the C ABI header
 * (`runtime/nish.h`) names it. The unsigned widths carry `DW_ATE_unsigned`
 * so a debugger prints 4294967295 rather than -1, which is the whole point of
 * having them (WP15).
 */
const basicType = (type: i32, json: boolean): string => {
  switch (type) {
    case T_I32:
      return '!DIBasicType(name: "int", size: 32, encoding: DW_ATE_signed)'
    case T_I64:
      return '!DIBasicType(name: "long", size: 64, encoding: DW_ATE_signed)'
    case T_I8:
      return '!DIBasicType(name: "signed char", size: 8, encoding: DW_ATE_signed_char)'
    case T_I16:
      return '!DIBasicType(name: "short", size: 16, encoding: DW_ATE_signed)'
    case T_U8:
      return '!DIBasicType(name: "unsigned char", size: 8, encoding: DW_ATE_unsigned_char)'
    case T_U16:
      return '!DIBasicType(name: "unsigned short", size: 16, encoding: DW_ATE_unsigned)'
    case T_U32:
      return '!DIBasicType(name: "unsigned int", size: 32, encoding: DW_ATE_unsigned)'
    case T_U64:
      return '!DIBasicType(name: "unsigned long", size: 64, encoding: DW_ATE_unsigned)'
    case T_F32:
      return '!DIBasicType(name: "float", size: 32, encoding: DW_ATE_float)'
    case T_F64:
      return '!DIBasicType(name: "double", size: 64, encoding: DW_ATE_float)'
    case T_BOOL:
      return '!DIBasicType(name: "bool", size: 8, encoding: DW_ATE_boolean)'
    default:
      process.exit(internalErrorFor(`debug: no DWARF basic type for type id ${type}`, json))
  }
}

/** Storage size of a field, for `DW_TAG_member`; pointers are 64-bit on every supported target. */
const bitsOf = (type: i32): i32 => {
  const bits = intBits(type)
  if (bits > 0) {
    return bits
  }
  if (type === T_F32) {
    return 32
  }
  if (type === T_BOOL) {
    return 8
  }
  if (type === T_VOID) {
    return 0
  }
  return 64
}

/**
 * `bitsOf` for a type id that may be an enum (WP23), one of its member types or a
 * range (WP31): each is an `i32`, and `bitsOf` knows none of them, because each is a
 * kind of the table rather than a scalar id.
 */
const bitsOfIn = (table: TypeTable, type: i32): i32 => {
  if (table.isVector(type)) {
    return 128
  }
  // A mask's `<N x i1>` packs one bit a lane.
  if (table.isMask(type)) {
    return table.laneCount(type)
  }
  if (table.isRegion(type)) {
    return 64
  }
  if (table.isHostHandle(type)) {
    return 32
  }
  // WP93 S4: a closure is its tag and its capture slots.
  if (table.fnRefWidth(type) > 0) {
    return 8 * table.byteSize(type)
  }
  return table.enumBase(type) >= 0 || table.isRanged(type) ? 32 : bitsOf(type)
}

/**
 * A metadata string literal: backslash and double quote escaped, as stage0's `src/`
 * does it with two `String.replace` calls. Nothing else needs escaping — the
 * only strings that reach here are file paths and source identifiers.
 */
const quote = (text: string): string => {
  const out = new StringBuilder()
  out.addChar(34)
  let i = 0
  while (i < text.length) {
    const code = text.charCodeAt(i)
    if (code === 92 || code === 34) {
      out.addChar(92)
    }
    out.addChar(code)
    i = i + 1
  }
  out.addChar(34)
  return out.toText()
}

export class DebugInfo {
  module: IRModule
  program: CheckedProgram
  table: TypeTable
  source: SourceFile
  /** The foreign pointer's `void *`, memoised apart from `typeKeys`; see `foreignPointer`. */
  cptr: string
  /** `!N` of the `DICompileUnit` every `DISubprogram` names as its `unit`. */
  cu: string
  /** `!N` of this module's own `DIFile`. */
  file: string
  /**
   * One `DIFile` per source file a declaration comes from, by path. There is
   * more than one: a class this module never named can still reach it through
   * an imported class's signatures (`tests/link/reachable_struct`), and
   * describing its fields with *this* module's file would point a debugger at
   * lines in the wrong source.
   */
  fileKeys: StringMap
  fileRefs: string[]
  /**
   * `TypeTable.mangle` -> index into `typeRefs`. A composite is reserved
   * before its members are built, so a field whose type is the struct itself
   * finds the reference already there instead of recursing forever.
   */
  typeKeys: StringMap
  typeRefs: string[]
  /** The `DISubprogram` of the function being emitted: the scope of every location and variable. */
  subprogram: string
  /** A pointer's width in bits: 32 under wasm32's `p:32:32`, 64 natively, as `computeLayout` lays it out. */
  pointerBits: i32
  /** Whether that function is a reference's dispatcher, whose every location is line 0 (WP51 §5.3). */
  synthetic: boolean

  constructor(module: IRModule, program: CheckedProgram, table: TypeTable, pointerBits: i32) {
    this.module = module
    this.pointerBits = pointerBits
    this.program = program
    this.table = table
    this.source = program.source
    this.typeKeys = new StringMap()
    this.typeRefs = []
    this.fileKeys = new StringMap()
    this.fileRefs = []
    this.subprogram = ""
    this.synthetic = false
    this.cptr = ""
    // Every field carries a value before a method is called on `this`, which is
    // what the language asks of a constructor; the two that matter are filled
    // in immediately below.
    this.cu = ""
    this.file = ""
    // The compile unit refers to the file, so reserve its number first (`!0`, as clang does).
    this.cu = module.reserveMetadata()
    this.file = this.fileOf(program.source)
    module.setMetadata(
      this.cu,
      `distinct !DICompileUnit(language: DW_LANG_C99, file: ${this.file}, producer: ${quote(`${CLI} ${VERSION}`)}, isOptimized: false, runtimeVersion: 0, emissionKind: FullDebug)`
    )
    module.addNamedMetadata(`!llvm.dbg.cu = !{${this.cu}}`)
    module.addModuleFlag('!{i32 7, !"Dwarf Version", i32 5}')
    module.addModuleFlag('!{i32 2, !"Debug Info Version", i32 3}')
  }

  /** The `DIFile` of one source file, interned so the module's own is written once. */
  fileOf(source: SourceFile): string {
    const known = this.fileKeys.get(source.path, -1)
    if (known >= 0) {
      return this.fileRefs[known]
    }
    const ref = this.module.addMetadata(
      `!DIFile(filename: ${quote(source.path)}, directory: ${quote(DEBUG_COMPILATION_DIR)})`
    )
    this.fileKeys.set(source.path, this.fileRefs.length)
    this.fileRefs.push(ref)
    return ref
  }

  /**
   * The 1-based line a node starts on, in `source` — a struct reached through
   * an import is not measured against the importer's lines, which is why the
   * file is a parameter rather than this module's.
   */
  lineOf(source: SourceFile, node: Node): i32 {
    return source.lineOf(node.start)
  }

  // ---- Types ----------------------------------------------------------------

  /** Metadata reference for a type; `null` for `void` (only valid in a subroutine type's return slot). */
  typeRef(type: i32): string {
    if (type === T_VOID) {
      return "null"
    }
    // A nullable reference keeps its own enumeration, which names tag 0 `null`.
    if (this.table.isNullable(type) && !this.table.isFnRef(this.table.refOf(type))) {
      return this.typeRef(this.table.refOf(type))
    }
    // An enum member type is its enum to a debugger, which then prints the
    // member's name from the enumeration.
    if (this.table.isEnumMemberType(type)) {
      return this.typeRef(this.table.refOf(type))
    }
    if (type === T_CPTR) {
      return this.foreignPointer()
    }
    const key = this.table.mangle(type)
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      return this.typeRefs[known]
    }
    let ref = ""
    if (type === T_STRING) {
      const ch = this.module.addMetadata('!DIBasicType(name: "char", size: 8, encoding: DW_ATE_signed_char)')
      ref = this.pointerTo(ch)
    } else if (this.table.isArray(type)) {
      ref = this.pointerTo(this.arrayHeader(this.table.refOf(type), this.table.typeName(type)))
    } else if (this.table.isStruct(type)) {
      const info = this.program.structByType(type)
      if (info === null) {
        process.exit(
          internalErrorFor(`debug: no struct recorded for \`${this.table.nameOf(type)}\``, this.table.json)
        )
      } else {
        ref = this.pointerTo(this.composite(info))
      }
    } else if (this.table.isEnum(type)) {
      // WP23: an enum is an `i32` with names attached, which is exactly what
      // DWARF's enumeration type is for — so a debugger prints `While` rather
      // than `2`, and the distinctness the checker enforces survives into the
      // debugger.
      const declared = this.program.enumNamed(this.table.nameOf(type))
      if (declared === null) {
        process.exit(
          internalErrorFor(`debug: no enum recorded for \`${this.table.nameOf(type)}\``, this.table.json)
        )
      } else {
        ref = this.enumeration(declared)
      }
    } else if (this.table.isRanged(type)) {
      // WP31 §9: a typedef of `int` named with the display spelling. DWARF's
      // own answer is `DW_TAG_subrange_type` with both bounds, which LLVM 18
      // cannot write, so a debugger sees `integer<0, 255>` and an `int`'s
      // encoding; the bounds are in the name.
      const base = this.typeRef(T_I32)
      ref = this.module.addMetadata(
        `!DIDerivedType(tag: DW_TAG_typedef, name: ${quote(this.table.typeName(type))}, file: ${this.file}, baseType: ${base})`
      )
    } else if (this.table.isRegion(type) || this.table.isHostHandle(type)) {
      // A `nish:region` handle is an `i64` the runtime looks up, so a typedef
      // of `long` named `Region<T>`; a `HostHandle` is the page's `i32`.
      const base = this.typeRef(this.table.isRegion(type) ? T_I64 : T_I32)
      ref = this.module.addMetadata(
        `!DIDerivedType(tag: DW_TAG_typedef, name: ${quote(this.table.typeName(type))}, file: ${this.file}, baseType: ${base})`
      )
    } else if (this.table.isResult(type)) {
      // A `Result` has no `StructInfo` — its layout is derived from the type —
      // but `resultLayout` knows everything a `DW_TAG_structure_type` needs, so
      // `p *r` shows `ok`, `value` and `error` rather than an opaque pointer.
      // Only the arm the discriminant selects is meaningful; the other is
      // whatever the construction left there (WP16 does not zero it).
      ref = this.pointerTo(this.resultComposite(resultLayout(this.table, type, this.pointerBits / 8)))
    } else if (this.table.isUnion(type)) {
      ref = this.pointerTo(this.unionComposite(type))
    } else if (this.table.isNullable(type)) {
      // Only a nullable function reference reaches here (above).
      ref = this.referenceEnumeration(this.table.refOf(type), type)
    } else if (this.table.isFnRef(type)) {
      // WP51 §5.3: a function reference is an `i32` tag naming one function
      // of its signature, so a debugger prints `h = twice` rather than `2`.
      ref = this.referenceEnumeration(type, type)
    } else if (this.table.isDyn(type)) {
      ref = this.dynValue(type)
    } else if (this.table.isVector(type)) {
      // A `nish:simd` vector is a value, so DWARF's vector type: an array of
      // its lanes flagged `DIFlagVector`, which a debugger prints as `{1, 2, 3, 4}`.
      const range = this.module.addMetadata(`!DISubrange(count: ${this.table.laneCount(type)})`)
      const elements = this.module.addMetadata(`!{${range}}`)
      ref = this.module.addMetadata(
        `!DICompositeType(tag: DW_TAG_array_type, baseType: ${this.typeRef(this.table.refOf(type))}, size: 128, flags: DIFlagVector, elements: ${elements})`
      )
    } else if (this.table.isMask(type)) {
      // A mask is a vector of booleans packed a bit a lane, as LLVM stores `<N x i1>`.
      const lanes = this.table.laneCount(type)
      const range = this.module.addMetadata(`!DISubrange(count: ${lanes})`)
      const elements = this.module.addMetadata(`!{${range}}`)
      ref = this.module.addMetadata(
        `!DICompositeType(tag: DW_TAG_array_type, baseType: ${this.typeRef(T_BOOL)}, size: ${lanes}, flags: DIFlagVector, elements: ${elements})`
      )
    } else {
      ref = this.module.addMetadata(basicType(type, this.table.json))
    }
    this.setTypeRef(key, ref)
    return ref
  }

  /**
   * WP60 §5.3: a `Dyn<I>` over one class is that class's own pointer; over
   * several it is `{ tag, object }`, the object typed by the interface, so a
   * debugger shows what every member shares.
   */
  dynValue(type: i32): string {
    const iface = this.table.dynInterface(type)
    const sole = this.table.dynSole(iface)
    if (sole >= 0) {
      // A module that is only handed the value may never name the class, whose
      // layout is then not recorded here: DWARF's forward declaration, as the
      // IR's own `type opaque`.
      return this.program.structByType(sole) !== null
        ? this.typeRef(sole)
        : this.pointerTo(
            this.module.addMetadata(
              `!DICompositeType(tag: DW_TAG_structure_type, name: ${quote(this.table.typeName(sole))}, file: ${this.file}, flags: DIFlagFwdDecl)`
            )
          )
    }
    const ref = this.module.reserveMetadata()
    const tag = this.member("tag", ref, this.typeRef(T_I32), 32, 0, "", 0)
    const object = this.member("object", ref, this.typeRef(iface), this.pointerBits, this.pointerBits, "", 0)
    const elements = this.module.addMetadata(`!{${tag}, ${object}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(this.table.typeName(type))}, file: ${this.file}, size: ${2 * this.pointerBits}, elements: ${elements})`
    )
    return ref
  }

  /** The type a field, an array slot or a `Result` arm is described as: `typeRef`, except for a `Dyn`. */
  storedRef(type: i32): string {
    return this.table.isDyn(type) ? this.dynWord(type) : this.typeRef(type)
  }

  /**
   * WP60 §5.3: a stored `Dyn<I>` is one word, its tag in bits of the address no
   * object uses (`src/features/dyn/emit.ts`), so its two members are bit-fields:
   * the tag above bit 48, or in the low 3 bits on wasm32. `object` is the
   * address, or on wasm32 its high 29 bits: an integer, because DWARF has no
   * pointer narrower than the target's.
   */
  dynWord(type: i32): string {
    const key = `${this.table.mangle(type)}.word`
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      return this.typeRefs[known]
    }
    const wide = this.pointerBits === 64
    const ref = this.module.reserveMetadata()
    const tag = this.wordBits("tag", ref, T_U32, wide ? 8 : 3, wide ? 48 : 0)
    const object = this.wordBits("object", ref, wide ? T_U64 : T_U32, wide ? 48 : 29, wide ? 0 : 3)
    const elements = this.module.addMetadata(`!{${tag}, ${object}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(`${this.table.typeName(type)} word`)}, file: ${this.file}, size: ${this.pointerBits}, elements: ${elements})`
    )
    this.setTypeRef(key, ref)
    return ref
  }

  /** One bit-field member of a `dynWord`. */
  wordBits(name: string, scope: string, type: i32, bits: i32, at: i32): string {
    return this.module.addMetadata(
      `!DIDerivedType(tag: DW_TAG_member, name: ${quote(name)}, scope: ${scope}, baseType: ${this.typeRef(type)}, size: ${bits}, offset: ${at}, flags: DIFlagBitField, extraData: i64 0)`
    )
  }

  /** The `DICompositeType` of `info` itself, not a pointer to it: a layout embedded by value. */
  byValue(info: StructInfo): string {
    this.typeRef(info.type)
    return this.typeRefs[this.typeKeys.get(`=${this.table.mangle(info.type)}`, -1)]
  }

  /** Record `ref` as the metadata for `key`, replacing a reservation made by `composite`. */
  setTypeRef(key: string, ref: string): void {
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      this.typeRefs[known] = ref
      return
    }
    this.typeKeys.set(key, this.typeRefs.length)
    this.typeRefs.push(ref)
  }

  /**
   * `CPtr` (WP27 §7e): an address a C function handed back, and nothing else.
   * There is no pointee type this compiler can honestly name, and DWARF spells
   * that `baseType: null` — `void *`, as clang writes it.
   *
   * It is memoised in a field of its own rather than in `typeKeys`, so no
   * struct key can ever share its entry.
   */
  foreignPointer(): string {
    if (this.cptr === "") {
      this.cptr = this.pointerTo("null")
    }
    return this.cptr
  }

  pointerTo(base: string): string {
    return this.module.addMetadata(
      `!DIDerivedType(tag: DW_TAG_pointer_type, baseType: ${base}, size: ${this.pointerBits})`
    )
  }

  /** The member of a C bitfield, whose size and offset are in bits of the struct (`CBits`). */
  bitMember(name: string, scope: string, type: string, field: FieldInfo, file: string, line: i32): string {
    const offset = field.offset * 8 + field.bitOffset
    return this.module.addMetadata(
      `!DIDerivedType(tag: DW_TAG_member, name: ${quote(name)}, scope: ${scope}, file: ${file}, line: ${line}, baseType: ${type}, size: ${field.bitWidth}, offset: ${offset}, flags: DIFlagBitField)`
    )
  }

  /** One `DW_TAG_member`; an empty `file` is a member with no declaration to point at. */
  member(
    name: string,
    scope: string,
    type: string,
    sizeBits: i32,
    offsetBits: i32,
    file: string,
    line: i32
  ): string {
    const at = file.length === 0 ? "" : `, file: ${file}, line: ${line}`
    return this.module.addMetadata(
      `!DIDerivedType(tag: DW_TAG_member, name: ${quote(name)}, scope: ${scope}${at}, baseType: ${type}, size: ${sizeBits}, offset: ${offsetBits})`
    )
  }

  /**
   * `%struct.<name>` with the checker's layout. Reserved before its members so a
   * self-referencing field resolves. The DWARF `name` is the source spelling,
   * `Box<i32>` for an instantiation, as clang names a C++ template's (WP18 §6.7).
   */
  composite(info: StructInfo): string {
    const ref = this.module.reserveMetadata()
    this.setTypeRef(this.table.mangle(info.type), this.pointerTo(ref))
    // The struct itself, under a key no mangled type starts with, for a
    // layout that embeds this one by value (WP27 S4.1).
    this.setTypeRef(`=${this.table.mangle(info.type)}`, ref)
    const file = this.fileOf(info.origin)
    const members: string[] = []
    for (const f of info.fields) {
      const line = this.lineOf(info.origin, f.decl)
      if (f.boxed || f.inline()) {
        const elem = this.table.refOf(f.type)
        const name = this.table.typeName(f.type)
        if (f.boxed) {
          // An array's `len` and `data` stored in the object (`FieldInfo.boxed`).
          members.push(this.member(f.name, ref, this.arraySlice(elem, name), 128, f.offset * 8, file, line))
        } else {
          // An array stored in the object (`src/analysis/inline-arrays.ts`): the member
          // is the header itself, whose `data` points at the slots after it.
          members.push(this.member(f.name, ref, this.arrayHeader(elem, name), 192, f.offset * 8, file, line))
        }
        continue
      }
      const nested = f.nested
      if (nested !== null) {
        members.push(
          this.member(f.name, ref, this.byValue(nested), nested.size * 8, f.offset * 8, file, line)
        )
        continue
      }
      if (f.tagged.length > 0) {
        // WP99 S6: C's union, whose members all start where it does.
        const bits = fieldWidth(this.table, f, this.pointerBits / 8) * 8
        members.push(this.member(f.name, ref, this.cUnionType(f, bits, file), bits, f.offset * 8, file, line))
        continue
      }
      if (f.cLength >= 0) {
        // WP66 S4: C's `T name[N]` inline, where `f.type` is the element `T`.
        const bits = bitsOfIn(this.table, f.type) * f.cLength
        const range = this.module.addMetadata(
          `!{${this.module.addMetadata(`!DISubrange(count: ${f.cLength})`)}}`
        )
        const array = this.module.addMetadata(
          `!DICompositeType(tag: DW_TAG_array_type, baseType: ${this.typeRef(f.type)}, size: ${bits}, elements: ${range})`
        )
        members.push(this.member(f.name, ref, array, bits, f.offset * 8, file, line))
        continue
      }
      if (f.link) {
        members.push(this.member(f.name, ref, this.linkType(f.type), 32, f.offset * 8, file, line))
        continue
      }
      const base = this.storedRef(f.type)
      if (f.bitWidth >= 0) {
        members.push(this.bitMember(f.name, ref, base, f, file, line))
        continue
      }
      members.push(this.member(f.name, ref, base, this.memberBits(f.type), f.offset * 8, file, line))
    }
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(this.table.typeName(info.type))}, file: ${file}, line: ${this.lineOf(info.origin, info.decl)}, size: ${info.size * 8}, align: ${info.align * 8}, elements: ${elements})`
    )
    return ref
  }

  /**
   * A compact class's link (WP48) as DWARF sees it: the 32-bit offset it is,
   * a typedef of `unsigned int` named `ref32 <Class>`, one per class the link
   * names, so a debugger without the printers shows the raw offset and
   * `tools/gdb/ref32.py` and `tools/lldb/ref32.py` find the class to decode it
   * to by name. A typedef rather than a base type of that name, because lldb
   * answers a base type with the builtin its encoding and size match and
   * drops the name. Keyed under a prefix no mangled type has.
   */
  linkType(type: i32): string {
    const target = this.table.stripNull(type)
    const key = `^${this.table.mangle(target)}`
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      return this.typeRefs[known]
    }
    const base = this.typeRef(T_U32)
    const name = quote(`ref32 ${this.table.typeName(target)}`)
    const ref = this.module.addMetadata(
      `!DIDerivedType(tag: DW_TAG_typedef, name: ${name}, file: ${this.file}, baseType: ${base})`
    )
    this.setTypeRef(key, ref)
    return ref
  }

  /** `enum Kind { ... }` as DWARF sees it: a 32-bit signed enumeration with one enumerator per member (WP23). */
  enumeration(info: EnumInfo): string {
    const file = this.fileOf(info.origin)
    const enumerators: string[] = []
    let i = 0
    while (i < info.memberNames.length) {
      enumerators.push(
        this.module.addMetadata(
          `!DIEnumerator(name: ${quote(info.memberNames[i])}, value: ${info.memberValues[i]})`
        )
      )
      i = i + 1
    }
    const elements = this.module.addMetadata(`!{${enumerators.join(", ")}}`)
    return this.module.addMetadata(
      `!DICompositeType(tag: DW_TAG_enumeration_type, name: ${quote(info.name)}, file: ${file}, line: ${this.lineOf(info.origin, info.decl)}, size: 32, align: 32, elements: ${elements}, baseType: ${this.typeRef(T_I32)})`
    )
  }

  /**
   * A function reference type as DWARF sees it (WP51 §5.3): a 32-bit
   * enumeration named for the signature, one enumerator per function a
   * reference of it may hold, valued by its tag. `named` is the type the
   * enumeration is named for: `type` itself, or its `| null`, which adds a
   * `null` enumerator for tag 0.
   */
  referenceEnumeration(type: i32, named: i32): string {
    const names = this.table.fnRefMembers[this.table.refOf(type)]
    const enumerators: string[] = []
    if (named !== type) {
      enumerators.push(this.module.addMetadata('!DIEnumerator(name: "null", value: 0)'))
    }
    let i = 0
    while (i < names.length) {
      enumerators.push(this.module.addMetadata(`!DIEnumerator(name: ${quote(names[i])}, value: ${i + 1})`))
      i = i + 1
    }
    const elements = this.module.addMetadata(`!{${enumerators.join(", ")}}`)
    return this.module.addMetadata(
      `!DICompositeType(tag: DW_TAG_enumeration_type, name: ${quote(this.table.typeName(named))}, file: ${this.file}, size: 32, align: 32, elements: ${elements}, baseType: ${this.typeRef(T_I32)})`
    )
  }

  /**
   * A boxed array field's `{ len, data }` (`FieldInfo.boxed`), 128 bits,
   * named `<T[]> slice` so that no debugger takes it for the header of the
   * same element type.
   */
  arraySlice(elem: i32, name: string): string {
    const ref = this.module.reserveMetadata()
    const members: string[] = []
    members.push(this.member("len", ref, this.typeRef(T_I64), 64, 0, "", 0))
    members.push(this.member("data", ref, this.pointerTo(this.storedRef(elem)), this.pointerBits, 64, "", 0))
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(`${name} slice`)}, file: ${this.file}, size: 128, align: 64, elements: ${elements})`
    )
    return ref
  }

  /** The `%struct.nish_array` header `{ i64 len, i64 cap, T* data }`, specialised per element type for the debugger's sake. */
  arrayHeader(elem: i32, name: string): string {
    const ref = this.module.reserveMetadata()
    const long = this.typeRef(T_I64)
    const members: string[] = []
    members.push(this.member("len", ref, long, 64, 0, "", 0))
    members.push(this.member("cap", ref, long, 64, 64, "", 0))
    members.push(this.member("data", ref, this.pointerTo(this.storedRef(elem)), this.pointerBits, 128, "", 0))
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(name)}, file: ${this.file}, size: 192, align: 64, elements: ${elements})`
    )
    return ref
  }

  /**
   * The union of a C tagged union's members, each of which starts at its first
   * bit. They are C's own members, which the debugger reads in place, and not
   * the Nish objects a read copies them into.
   */
  cUnionType(field: FieldInfo, bits: i32, file: string): string {
    const ref = this.module.reserveMetadata()
    const members: string[] = []
    for (const payload of field.tagged) {
      const nested = payload.nested
      const width = nested !== null ? nested.size * 8 : this.memberBits(payload.type)
      const type = nested !== null ? this.byValue(nested) : this.typeRef(payload.type)
      members.push(this.member(payload.name, ref, type, width, 0, file, 0))
    }
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_union_type, name: ${quote(field.name)}, file: ${file}, size: ${bits}, elements: ${elements})`
    )
    return ref
  }

  /** A member's width: a pointer is the target's, anything else its own. */
  memberBits(type: i32): i32 {
    return this.table.isPointerValue(type) ? this.pointerBits : bitsOfIn(this.table, type)
  }

  /**
   * `%struct.nish_result.<T>.<E>` with the layout the checker derived: the
   * discriminant, the success payload (absent for `Result<void, E>`) and the
   * error payload, each at its computed byte offset. There is no declaration
   * to take a source line from, so the members carry none.
   */
  resultComposite(layout: ResultLayout): string {
    const ref = this.module.reserveMetadata()
    const names: string[] = []
    const types: i32[] = []
    const offsets: i32[] = []
    names.push("ok")
    types.push(T_BOOL)
    offsets.push(layout.okOffset)
    if (layout.hasValue) {
      names.push("value")
      types.push(layout.valueType)
      offsets.push(layout.valueOffset)
    }
    names.push("error")
    types.push(layout.errorType)
    offsets.push(layout.errorOffset)
    const members: string[] = []
    let i = 0
    while (i < names.length) {
      const base = this.storedRef(types[i])
      members.push(this.member(names[i], ref, base, this.memberBits(types[i]), offsets[i] * 8, "", 0))
      i = i + 1
    }
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(layout.name)}, file: ${this.file}, size: ${layout.size * 8}, align: ${layout.align * 8}, elements: ${elements})`
    )
    return ref
  }

  /**
   * A discriminated union is a pointer to one of its variants, and what every
   * variant shares is the tag at offset 0: so a debugger is shown a structure
   * named as the type is spelled with that one member, and `p u->kind` names
   * the variant.
   */
  unionComposite(type: i32): string {
    const ref = this.module.reserveMetadata()
    const tag = this.table.tagEnumOf(type)
    const member = this.member(this.table.tagNameOf(type), ref, this.typeRef(tag), 32, 0, "", 0)
    const elements = this.module.addMetadata(`!{${member}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(this.table.typeName(type))}, file: ${this.file}, size: 32, align: 32, elements: ${elements})`
    )
    return ref
  }

  /**
   * WP17: the *packed* shape of a `Result` that is returned in a register —
   * `struct { int32_t ok; union { T value; E error; }; }`, which is the C type
   * `--emit-header` writes and the one the ABI actually carries. A debugger
   * told the in-memory layout instead would read a register that does not hold
   * a pointer, so the subroutine type and the parameter variables use this;
   * the in-memory composite is what a local, a field and `p *r` see.
   */
  resultWord(type: i32): string {
    const key = `${this.table.mangle(type)}.word`
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      return this.typeRefs[known]
    }
    const layout = resultLayout(this.table, type, this.pointerBits / 8)
    const ref = this.module.reserveMetadata()
    const union = this.module.reserveMetadata()
    const armNames: string[] = []
    const armTypes: i32[] = []
    if (layout.hasValue) {
      armNames.push("value")
      armTypes.push(layout.valueType)
    }
    if (layout.errorType !== T_VOID) {
      armNames.push("error")
      armTypes.push(layout.errorType)
    }
    let armBits = 8
    for (const arm of armTypes) {
      const bits = bitsOfIn(this.table, arm)
      if (bits > armBits) {
        armBits = bits
      }
    }
    const arms: string[] = []
    let i = 0
    while (i < armNames.length) {
      const base = this.typeRef(armTypes[i])
      arms.push(this.member(armNames[i], union, base, bitsOfIn(this.table, armTypes[i]), 0, "", 0))
      i = i + 1
    }
    const armElements = this.module.addMetadata(`!{${arms.join(", ")}}`)
    this.module.setMetadata(
      union,
      `distinct !DICompositeType(tag: DW_TAG_union_type, name: ${quote(`${layout.name}.arms`)}, file: ${this.file}, size: ${armBits}, elements: ${armElements})`
    )
    const members: string[] = []
    members.push(this.member("ok", ref, this.typeRef(T_I32), 32, 0, "", 0))
    members.push(this.member("as", ref, union, armBits, 32, "", 0))
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(`${layout.name}.word`)}, file: ${this.file}, size: 64, align: 32, elements: ${elements})`
    )
    this.setTypeRef(key, ref)
    return ref
  }

  /**
   * The shape of an all-scalar `Result` too wide for the word that crosses a
   * Nish call by value (`RESULT_WIDE_ARMS`, `{ i1, i64, i64 }`): the flag,
   * then each payload in a 64-bit slot of its own, as the aggregate holds them.
   */
  resultWideArms(type: i32): string {
    const key = `${this.table.mangle(type)}.wide`
    const known = this.typeKeys.get(key, -1)
    if (known >= 0) {
      return this.typeRefs[known]
    }
    const layout = resultLayout(this.table, type, this.pointerBits / 8)
    const ref = this.module.reserveMetadata()
    const members: string[] = []
    members.push(this.member("ok", ref, this.typeRef(T_BOOL), 8, 0, "", 0))
    if (layout.hasValue) {
      members.push(
        this.member(
          "value",
          ref,
          this.typeRef(layout.valueType),
          bitsOfIn(this.table, layout.valueType),
          64,
          "",
          0
        )
      )
    }
    if (layout.errorType !== T_VOID) {
      members.push(
        this.member(
          "error",
          ref,
          this.typeRef(layout.errorType),
          bitsOfIn(this.table, layout.errorType),
          128,
          "",
          0
        )
      )
    }
    const elements = this.module.addMetadata(`!{${members.join(", ")}}`)
    this.module.setMetadata(
      ref,
      `distinct !DICompositeType(tag: DW_TAG_structure_type, name: ${quote(`${layout.name}.wide`)}, file: ${this.file}, size: 192, align: 64, elements: ${elements})`
    )
    this.setTypeRef(key, ref)
    return ref
  }

  /**
   * The type a call boundary of ABI `abi` really carries: the packed word for
   * a small `Result` (WP17), the wide arms for an all-scalar one that crosses
   * by value there, and otherwise the type itself (a pointer, for a `Result`
   * a host may call with).
   */
  abiTypeRef(type: i32, abi: i32): string {
    if (this.table.resultByValue(type)) {
      return this.resultWord(type)
    }
    if (this.table.isResult(type) && this.table.passesResultByValue(type, abi)) {
      return this.resultWideArms(type)
    }
    return this.typeRef(type)
  }

  // ---- Functions --------------------------------------------------------------

  /**
   * Attach a `DISubprogram` to `fn`, make it the current scope, set the
   * function's own line as the default location (so the prologue and any
   * instruction the emitter does not tie to a node still has one), and
   * describe the parameters with `llvm.dbg.value`.
   *
   * `artificial` is the C-ABI entry wrapper, whose signature is
   * `int main(int, char**)` and whose parameters are not described; `name`
   * overrides `sig.sourceName` for it, and is empty everywhere else.
   *
   * `sig.decl` is the position because the parser normalises both spellings of
   * a declaration into one `NodeKind.FunctionDecl` that starts where the declaration does
   * — at `export`, or at `const` (docs/wp22-arrow-functions.md §8). stage0 has
   * to record that node separately (`FunctionSig.declSite`), because its arrow
   * form keeps the `ArrowFunction`, whose own start is the parameter list.
   * Reading a function's position off the arrow is what made the two compilers
   * disagree about three `!DILocation` columns (tests/cases/dbg_arrow).
   */
  beginFunction(fn: IRFunction, sig: FunctionSig, artificial: boolean, name: string, abi: i32): void {
    // WP51 §5.3: a reference's dispatcher is shared by every call whose set is
    // the same, so it has no source line of its own: it is artificial, and its
    // code carries line 0 in its own scope, the convention for generated code.
    this.synthetic = sig.isDispatcher()
    const line = this.synthetic ? 0 : this.lineOf(this.source, sig.decl)
    const types: string[] = []
    if (artificial) {
      types.push(this.typeRef(T_I32))
    } else {
      types.push(this.abiTypeRef(sig.returnType, abi))
      let k = 0
      while (k < sig.paramTypes.length) {
        // WP29: a compile-time function parameter has no LLVM parameter to describe.
        if (!sig.isCompileTime(k)) {
          types.push(this.abiTypeRef(sig.paramTypes[k], abi))
        }
        k = k + 1
      }
    }
    const signature = this.module.addMetadata(
      `!DISubroutineType(types: ${this.module.addMetadata(`!{${types.join(", ")}}`)})`
    )
    // A method's `sourceName` already reads `Owner.method`.
    const printed = name.length > 0 ? name : sig.sourceName
    const flags =
      artificial || sig.isDispatcher() ? "DIFlagPrototyped | DIFlagArtificial" : "DIFlagPrototyped"
    const spFlags =
      fn.linkage === "internal" ? "DISPFlagDefinition | DISPFlagLocalToUnit" : "DISPFlagDefinition"
    this.subprogram = this.module.addMetadata(
      `distinct !DISubprogram(name: ${quote(printed)}, linkageName: ${quote(fn.name)}, scope: ${this.file}, file: ${this.file}, line: ${line}, type: ${signature}, scopeLine: ${line}, flags: ${flags}, spFlags: ${spFlags}, unit: ${this.cu})`
    )
    fn.subprogram = this.subprogram
    fn.setLocation(this.locationOf(sig.decl))
    if (artificial) {
      return
    }

    this.module.addDeclaration("declare void @llvm.dbg.value(metadata, metadata, metadata)")
    let i = 0
    let arg = 0
    while (i < sig.paramNames.length) {
      if (sig.isCompileTime(i)) {
        i = i + 1
        continue
      }
      arg = arg + 1
      const isThis = sig.owner !== null && i === 0
      const extra = isThis ? ", flags: DIFlagArtificial | DIFlagObjectPointer" : ""
      const variable = this.module.addMetadata(
        `!DILocalVariable(name: ${quote(sig.paramNames[i])}, arg: ${arg}, scope: ${this.subprogram}, file: ${this.file}, line: ${line}, type: ${this.abiTypeRef(sig.paramTypes[i], abi)}${extra})`
      )
      // `paramValue`'s spelling, written inline: a call there is one more arena string per parameter (NL9011).
      fn.emit(
        `call void @llvm.dbg.value(metadata ${this.table.llvmAbiType(sig.paramTypes[i], abi)} %${sig.paramNames[i]}${paramSuffix(sig.paramNames[i])}, metadata ${variable}, metadata !DIExpression())`
      )
      i = i + 1
    }
  }

  /** `!N` of the `DILocation` for the start of `node` in the current function; identical positions share one. */
  locationOf(node: Node): string {
    if (this.synthetic) {
      return this.module.addMetadata(`!DILocation(line: 0, scope: ${this.subprogram})`)
    }
    const line = this.source.lineOf(node.start)
    const column = this.source.byteColumnOf(node.start)
    return this.module.addMetadata(`!DILocation(line: ${line}, column: ${column}, scope: ${this.subprogram})`)
  }

  /**
   * `llvm.dbg.value` for a local that is an SSA value rather than a slot: a
   * `const` bound to `Map.get` (WP32), described by its payload `value` of
   * type `type`, which is what a narrowed read of it is.
   */
  describeValue(fn: IRFunction, local: Local, type: i32, value: string, node: Node): void {
    this.module.addDeclaration("declare void @llvm.dbg.value(metadata, metadata, metadata)")
    const variable = this.module.addMetadata(
      `!DILocalVariable(name: ${quote(local.name)}, scope: ${this.subprogram}, file: ${this.file}, line: ${this.lineOf(this.source, node)}, type: ${this.typeRef(type)})`
    )
    fn.emit(
      `call void @llvm.dbg.value(metadata ${this.table.llvmType(type)} ${value}, metadata ${variable}, metadata !DIExpression())`
    )
  }

  /** `llvm.dbg.declare` for a `let`/`const` slot, at the current location. */
  declareLocal(fn: IRFunction, local: Local, slot: string, node: Node): void {
    this.module.addDeclaration("declare void @llvm.dbg.declare(metadata, metadata, metadata)")
    const variable = this.module.addMetadata(
      `!DILocalVariable(name: ${quote(local.name)}, scope: ${this.subprogram}, file: ${this.file}, line: ${this.lineOf(this.source, node)}, type: ${this.typeRef(local.type)})`
    )
    fn.emit(
      `call void @llvm.dbg.declare(metadata ${this.table.llvmType(local.type)}* ${slot}, metadata ${variable}, metadata !DIExpression())`
    )
  }
}
