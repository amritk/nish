// `--emit-header <file.h>`: a C header for every function a host can call
// (stage0's `src/interop/header.ts`, WP8).
//
// The C ABI of a compiled function is the LLVM signature the emitter wrote:
//   number   -> int32_t (i32 mode) or double (f64 mode)
//   boolean  -> bool (i1, zero-extended in a register, as clang does)
//   string   -> nish_str * (const-qualified as a parameter; see nish.h)
//   T[]      -> nish_array * (WP4 header; `const` when the function provably
//               never stores through it, the same proof that gives the IR
//               parameter `readonly`); the element type is in the comment
//   enum     -> `typedef int32_t <Name>;`, its members `<Name>_<Member>`
//   declare class -> `struct <Name> *`, defined with its size and offsets asserted
//   handle class  -> `struct <Name> *`, opaque, closed by `<Name>_free`
//   void     -> void
//   Result<T,E> -> the one-word `nish_result_<T>_<E>_word` when it is returned
//               by value (WP17), otherwise `struct nish_result_<T>_<E> *`; both
//               are defined below and the word carries a `sizeof` assertion
// Parameters are passed by value, in order; there is no hidden context
// argument, no return-slot pointer, no name mangling. A `.ll` module and a C
// file that includes this header therefore link with a plain `clang a.ll b.c`.

import { HEADER_GUARD_PREFIX, LANGUAGE, RUNTIME_HEADER } from "../driver/branding"
import { Compilation } from "../driver/compilation"
import {
  banner,
  cAliasReason,
  cEnumMember,
  cEnumName,
  cFieldType,
  cFunctionName,
  cNamesBeside,
  cPrototype,
  cStructName,
  cType,
  describedStructs,
  ExternalFunction,
  guardStem,
  HeaderEnum,
  headerEnums,
  headerHandles,
  HeaderRecord,
  headerLayouts,
  holdsLink,
  POS_RETURN,
  pushAll,
  resultDefinitions,
  spaceAfter,
  structsHoldingLayouts,
  structsHoldingVectors,
  tsKeyword,
  tsSignatureLine,
} from "./abi"
import { CheckedProgram, FieldInfo, inlineElementStruct, StructInfo, STRUCT_CLASS } from "../checker/program"
import { isCollectionStruct } from "../checker/generics"
import { handleFreeSymbol } from "../features/handles/handles"
import { isSecretStruct, secretFieldOf } from "../features/secret/secret"
import { K_ARRAY, TypeTable } from "../checker/types"

/** What a header says after the signature of a `main` that is not exported. */
export const OWNED_MAIN: string =
  ": not declared; a C host owns `main`. Export it to make it the process entry. */"

/** What a header says after a signature it cannot declare. */
export const NO_C_SPELLING: string = ": not declared; no C spelling for one of its types. */"

/**
 * ` -- xs: double elements, returns int32_t elements`: what an `nish_array`
 * holds, per array in the signature, and the range a ranged parameter is
 * checked against (` -- day: panics outside [1, 7]`).
 *
 * WP15 §2a made this two answers rather than one. A record element type (an
 * `interface`) is stored *inline*: `data` is a C array of the structs
 * themselves, so the note spells the element `struct Point` with no `*` and
 * says `inline`, which is a host's cue that `((struct Point *)a->data)[i]` is
 * element `i` and needs no marshalling. A `nish:simd` vector element is
 * inline too, sixteen bytes a slot, and C has no portable type for it, so a
 * signature holding one is skipped and a class holding one is opaque
 * (`holdsVector`) rather than noted here. Every other element type is one
 * pointer per slot and keeps the pointer spelling it always had.
 */
export const elementNotes = (table: TypeTable, fn: ExternalFunction): string => {
  const notes: string[] = []
  const program = fn.unit.checker.program
  let i = 0
  while (i < fn.sig.paramNames.length) {
    const t = fn.sig.paramTypes[i]
    const elem = elementNote(program, table, t)
    if (elem.length > 0) {
      notes.push(`${fn.sig.paramNames[i]}: ${elem}`)
    }
    // WP31 §9: the function checks a ranged argument on entry, and a C host
    // has no exception to catch, so the note says what leaving the range does.
    if (table.isRanged(t)) {
      notes.push(`${fn.sig.paramNames[i]}: panics outside [${table.rangeLo(t)}, ${table.rangeHi(t)}]`)
    }
    i = i + 1
  }
  const returned = elementNote(program, table, fn.sig.returnType)
  if (returned.length > 0) {
    notes.push(`returns ${returned}`)
  }
  return notes.length > 0 ? ` -- ${notes.join(", ")}` : ""
}

/** What an array's elements are, or `""` when the type is not an array. */
const elementNote = (program: CheckedProgram, table: TypeTable, t: i32): string => {
  if (table.kindOf(t) !== K_ARRAY) {
    return ""
  }
  const elem = table.refOf(t)
  const inline = inlineElementStruct(program, table, elem)
  if (inline !== null) {
    // WP48: a record holding a link is opaque, so its elements are too.
    const opaque = holdsLink(inline) ? ", opaque: each holds a compact link" : ""
    return `struct ${cStructName(inline.symbol)} elements, inline${opaque}`
  }
  const c = cType(table, elem, POS_RETURN, false)
  return c.length > 0 ? `${c} elements` : "nish_array * elements"
}

/** ` implements A, B` in a struct's comment, or nothing. */
const implementsClause = (info: StructInfo): string => {
  const names = info.implementsInfos.map((iface) => iface.name)
  return names.length > 0 ? ` implements ${names.join(", ")}` : ""
}

/**
 * An opaque struct and its free for every handle class the rest of the header
 * names. The struct stays incomplete: a host that could write a field could
 * make the free close something else.
 */
const handleDefinitions = (compilation: Compilation, fns: ExternalFunction[]): string[] => {
  const lines: string[] = []
  const handles = headerHandles(compilation, fns)
  if (handles.length === 0) {
    return lines
  }
  lines.push("")
  lines.push("/* Handles: opaque, each with the free that closes what it owns. A handle a")
  lines.push(" * function returns is yours to free once. One you pass stays yours, unless the")
  lines.push(" * function keeps it in the handle it makes or fills: then freeing that one closes")
  lines.push(" * both. Get one from such a function: a constructor needs storage only its module")
  lines.push(" * makes. Free a handle before the ones it was made from. Freeing NULL does nothing. */")
  for (const h of handles) {
    pushAll(lines, handleDefinition(h))
  }
  return lines
}

const handleDefinition = (h: HeaderRecord): string[] => {
  const info = h.info
  const name = cStructName(info.symbol)
  const free = cFunctionName(handleFreeSymbol(info))
  return [
    `/* ${h.unit.name}: class ${info.name}, freed by its [Symbol.dispose] */`,
    `typedef struct ${name} ${name};`,
    `void ${free.ident}(struct ${name} *handle)${free.label};`,
  ]
}

/**
 * `typedef int32_t <Name>;` and its members for every numeric enum the rest of
 * the header names. The typedef is the parameter's own `i32`, where a C `enum`
 * type would leave the width to the compiler.
 */
const enumDefinitions = (compilation: Compilation, fns: ExternalFunction[]): string[] => {
  const lines: string[] = []
  const enums = headerEnums(compilation, fns)
  if (enums.length === 0) {
    return lines
  }
  lines.push("")
  lines.push("/* Enums: an int32_t and its members. Pass only a member's value: nothing")
  lines.push(" * checks it on the way in. */")
  for (const e of enums) {
    pushAll(lines, enumDefinition(e))
  }
  return lines
}

const enumDefinition = (e: HeaderEnum): string[] => {
  const info = e.info
  const name = cEnumName(info.symbol)
  const lines = [`/* ${e.unit.name}: enum ${info.name} */`, `typedef int32_t ${name};`]
  if (info.memberNames.length === 0) {
    return lines
  }
  const members = info.memberNames.map((m) => cEnumMember(name, m))
  lines.push("enum {")
  let i = 0
  while (i < members.length && i < info.memberValues.length) {
    lines.push(`  ${members[i]} = ${info.memberValues[i]},`)
    i = i + 1
  }
  lines.push("};")
  return lines
}

/**
 * `struct <Name> { ... };` for every `declare class` an export reaches, each
 * with an assertion on its size and on every offset: the module was compiled
 * against this layout, so a host built for another is told at compile time.
 */
const layoutDefinitions = (compilation: Compilation): string[] => {
  const lines: string[] = []
  const layouts = headerLayouts(compilation)
  if (layouts.length === 0) {
    return lines
  }
  lines.push("")
  lines.push("/* C structs, each declared as a `declare class`. Compiling this header")
  lines.push(" * checks the size and every offset against the compiled code. A header that")
  lines.push(" * defines one of them too cannot be included beside this one. */")
  lines.push("#if defined(__cplusplus)")
  lines.push("#define NISH_LAYOUT_ASSERT(c, m) static_assert(c, m)")
  lines.push("#elif defined(__STDC_VERSION__) && __STDC_VERSION__ >= 201112L")
  lines.push("#define NISH_LAYOUT_ASSERT(c, m) _Static_assert(c, m)")
  lines.push("#else")
  lines.push("#define NISH_LAYOUT_ASSERT(c, m) /* pre-C11: no static assertion available */")
  lines.push("#endif")
  for (const layout of layouts) {
    pushAll(lines, layoutDefinition(compilation.table, layout))
  }
  return lines
}

const layoutDefinition = (table: TypeTable, layout: HeaderRecord): string[] => {
  const info = layout.info
  const name = cStructName(info.symbol)
  const fields = info.fields
  const types = fields.map((f) => cLayoutFieldType(table, f))
  const names = cNamesBeside(
    fields.map((f) => f.name),
    types
  )
  const lines = ["", `/* ${layout.unit.name}: declare class ${info.name} */`, `struct ${name} {`]
  let i = 0
  while (i < fields.length && i < types.length && i < names.length) {
    lines.push(layoutMember(types[i], names[i], fields[i].cLength))
    i = i + 1
  }
  lines.push("};")
  lines.push(
    `NISH_LAYOUT_ASSERT(sizeof(struct ${name}) == ${info.size}, "struct ${name} is ${info.size} bytes");`
  )
  i = 0
  while (i < fields.length && i < names.length) {
    lines.push(layoutOffsetAssert(name, names[i], fields[i].offset))
    i = i + 1
  }
  return lines
}

const layoutMember = (type: string, field: string, length: i32): string =>
  `  ${type}${spaceAfter(type)}${field}${length >= 0 ? `[${length}]` : ""};`

const layoutOffsetAssert = (name: string, field: string, offset: i32): string =>
  `NISH_LAYOUT_ASSERT(offsetof(struct ${name}, ${field}) == ${offset}, "${name}.${field} is at ${offset}");`

/** C spelling of a `declare class` field, whose nested struct is embedded where a class's is a pointer. */
const cLayoutFieldType = (table: TypeTable, field: FieldInfo): string => {
  const nested = field.nested
  return nested !== null ? `struct ${cStructName(nested.symbol)}` : cFieldType(table, field.type)
}

/**
 * `struct <Name> { ... };` for every class and interface of every module but
 * a `declare class` (`layoutDefinitions`):
 * forward declarations first (a field may point at a struct defined later),
 * then the bodies in module order. The fields are exactly the compiled
 * `%struct.<Name>` at natural alignment, which is clang's layout for the same
 * C struct. A class that `implements` an interface (WP25) lists the
 * interface's fields first, flattened: nesting them as a member would not
 * match, since C never places a following member in a nested struct's tail
 * padding. A class without fields
 * stays an incomplete type (C has no empty structs); pointers to it still work.
 */
const structDefinitions = (compilation: Compilation): string[] => {
  const table = compilation.table
  const structs: StructInfo[] = []
  const files: string[] = []
  for (const unit of compilation.modules) {
    for (const info of unit.checker.program.structList) {
      // A `declare class` has its definition above when an export reaches it,
      // and is not named here otherwise. A handle class is opaque, with its
      // free (`handleDefinitions`).
      if (info.origin === unit.source && !info.layout && !info.handle) {
        structs.push(info)
        files.push(unit.name)
      }
    }
  }
  const lines: string[] = []
  if (structs.length === 0) {
    return lines
  }
  const vectored = structsHoldingVectors(compilation)
  const layouts = structsHoldingLayouts(compilation)
  lines.push("")
  lines.push("/* Classes and interfaces: the field layout of the compiled objects (natural")
  lines.push(" * alignment; a class that `implements` an interface lists its fields first).")
  lines.push(" * Objects live in the arena; a `T | null` parameter or field may be NULL. */")
  for (const info of structs) {
    lines.push(`struct ${cStructName(info.symbol)};`)
  }
  // Three arrays of one length: the tests on the last two drop their bounds checks.
  const clauses = structs.map(implementsClause)
  let i = 0
  while (i < structs.length && i < files.length && i < clauses.length) {
    const info = structs[i]
    const file = files[i]
    const ifaces = clauses[i]
    const kind = info.kind === STRUCT_CLASS ? "class" : "interface"
    const cName = cStructName(info.symbol)
    lines.push("")
    // WP32 (docs/wp32-map.md §8): a `Map` or `Set` is opaque. A C host may hold
    // one it was given and hand it back, and nothing more: its fields are the
    // library's private layout, which is free to change.
    if (isCollectionStruct(info)) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: hold it and pass it back; its layout is not part of the ABI */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    // A `Secret` is opaque too: its field is the key, which leaves only through
    // `expose`, so the header names the struct and keeps its layout back.
    if (isSecretStruct(info)) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: a key, held and passed back but never read here */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    // So is a class holding one: with its layout a host could allocate it and
    // skip the constructor that sets the key. It reaches C only as a pointer.
    if (secretFieldOf(table, info) !== null) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: it holds a key, so only its constructor makes one */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    // A `nish:simd` vector has no portable C spelling, so a class holding one
    // anywhere -- a field, an element, a `Result` arm, another class it
    // points at -- is opaque as well rather than describing what it cannot name.
    if (vectored.has(info.symbol)) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: it holds a nish:simd vector, which C has no portable type for */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    // A record holding a `declare class` no export reaches names a struct the
    // header does not define, so it is opaque the same way.
    if (layouts.has(info.symbol)) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: it holds a \`declare class\`, a C struct its module keeps to itself */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    // WP48: a compact class, and any record with a field narrowed to a link,
    // holds a 32-bit offset C would read as a pointer, so it is a handle only:
    // made and read by exported functions, held and passed back by C.
    if (holdsLink(info)) {
      lines.push(
        `/* ${file}: ${kind} ${info.name}, opaque: it holds a compact link, a 32-bit offset C would read as a pointer */`
      )
      lines.push(`typedef struct ${cName} ${cName};`)
      i = i + 1
      continue
    }
    lines.push(`/* ${file}: ${kind} ${info.name}${ifaces} */`)
    if (info.fields.length === 0) {
      lines.push(`/* struct ${cName} has no fields; it stays incomplete (pointers only). */`)
      i = i + 1
      continue
    }
    lines.push(`struct ${cName} {`)
    const types = info.fields.map((f) => cFieldType(table, f.type))
    // A C keyword as a field name gets the same `_` suffix as a parameter.
    const names = cNamesBeside(
      info.fields.map((f) => f.name),
      types
    )
    let n = 0
    while (n < info.fields.length && n < types.length && n < names.length) {
      const f = info.fields[n]
      const t = types[n]
      const name = names[n]
      // An array names its element type, a ranged field (WP31) its range, a
      // function reference (WP93 S3) the type its tag stands for, and a string
      // enum itself, its integer being the member's place in the declaration.
      const note =
        table.kindOf(f.type) === K_ARRAY ||
        table.isRanged(f.type) ||
        table.isFnRef(table.stripNull(f.type)) ||
        table.enumStrings(f.type) !== null ||
        name !== f.name
          ? ` /* ${f.name}: ${tsKeyword(table, f.type)} */`
          : ""
      lines.push(`  ${t}${spaceAfter(t)}${name};${note}`)
      n = n + 1
    }
    lines.push("};")
    i = i + 1
  }
  return lines
}

/**
 * The comment above a prototype: the signature, the reason and the name to
 * call it by when the C name is an alias, and what each array holds, built as
 * one line.
 */
const prototypeComment = (table: TypeTable, fn: ExternalFunction): string => {
  const name = cFunctionName(fn.sig.name)
  const alias = name.label.length > 0 ? ` (${cAliasReason(fn.sig)}: call it as ${name.ident})` : ""
  return tsSignatureLine(table, fn.sig, "/* ", `${alias}${elementNotes(table, fn)} */`)
}

/**
 * The symbols of the functions `generateHeader` declares, for the export list
 * of a `--lib` library: what the header cannot spell, a host cannot call.
 */
export const headerSymbols = (compilation: Compilation, fns: ExternalFunction[]): string[] => {
  const symbols = headerHandles(compilation, fns).map((h) => handleFreeSymbol(h.info))
  for (const fn of fns) {
    if (cPrototype(compilation.table, fn).length === 0) {
      continue
    }
    symbols.push(fn.sig.name)
  }
  return symbols
}

export const generateHeader = (
  compilation: Compilation,
  fns: ExternalFunction[],
  outFile: string
): string => {
  const table = compilation.table
  const guard = `${HEADER_GUARD_PREFIX}_${guardStem(outFile)}_H`
  const lines: string[] = []
  lines.push(banner(compilation, "--emit-header", "/* "))
  lines.push(" *")
  // WP99 S14: a library holds the runtime, so there is one file to link, and
  // the settings its host was compiled with are checked by `nish_init`.
  if (compilation.opts.lib.length > 0) {
    lines.push(` * C ABI of the ${LANGUAGE} modules listed below, for the library --lib`)
    lines.push(" * wrote: link that one file, which holds the runtime. Before anything else")
    lines.push(" * call nish_init(NISH_LIB_THREADS, NISH_LIB_ABI) once, and give")
    lines.push(" * nish_set_panic_hook a function to hear a panic before the process exits;")
  } else {
    lines.push(` * C ABI of the ${LANGUAGE} modules listed below. Link the .ll module(s),`)
    lines.push(" * runtime/runtime.c, runtime/runtime-text.c (strings and number formatting)")
    lines.push(" * and runtime/runtime-os.c, compiled with -ffp-contract=off, next to your C")
    lines.push(" * code, or hand runtime/runtime.c to scripts/build.sh, which does both;")
  }
  lines.push(` * include runtime/${RUNTIME_HEADER}'s`)
  lines.push(" * directory with -I. Strings (nish_str) and arrays (nish_array, { len, cap,")
  lines.push(" * data }) live in the arena: a returned value is valid until")
  lines.push(" * nish_reset_arena() / nish_arena_release(). A `const nish_array *` parameter")
  lines.push(" * is only read; an `nish_array *` one is written through. To pass your own")
  lines.push(" * buffer build a header on the stack: nish_array a = { n, n, (char *)buf }.")
  lines.push(" * An array of records (an interface below) holds them inline, so its data is")
  lines.push(" * a C array of that struct; every other element type is one pointer per")
  // WP48: a compact program's links count from a range the runtime reserves.
  // Every other header keeps its banner byte for byte.
  if (compilation.opts.compactLinks) {
    lines.push(" * slot. The comment above each prototype says which.")
    lines.push(" *")
    if (compilation.opts.lib.length > 0) {
      lines.push(" * This program has compact classes (WP48). A class that holds a link is")
      lines.push(" * opaque: C holds it and passes it back to an exported function. */")
    } else {
      lines.push(" * This program has compact classes (WP48): compile every runtime unit with")
      lines.push(" * -DNISH_ARENA_RANGE=1, or build the runtime with scripts/build.sh")
      lines.push(" * --arena-range. That runtime reserves the range their 32-bit links count")
      lines.push(" * from. A class that holds a link is opaque: C holds it and passes it back")
      lines.push(" * to an exported function. */")
    }
  } else {
    lines.push(" * slot. The comment above each prototype says which. */")
  }
  lines.push(`#ifndef ${guard}`)
  lines.push(`#define ${guard}`)
  lines.push("")
  lines.push("#include <stdbool.h>")
  lines.push("#include <stdint.h>")
  lines.push(`#include "${RUNTIME_HEADER}"`)
  lines.push("")
  lines.push("#ifdef __cplusplus")
  lines.push('extern "C" {')
  lines.push("#endif")
  pushAll(lines, enumDefinitions(compilation, fns))
  pushAll(lines, layoutDefinitions(compilation))
  pushAll(lines, structDefinitions(compilation))
  pushAll(lines, handleDefinitions(compilation, fns))

  pushAll(lines, resultDefinitions(table, fns, describedStructs(compilation)))

  // A module's path is its identity in this compilation (`src/driver/compilation.ts`),
  // so comparing paths is comparing the units, without a nullable to narrow.
  let lastPath = ""
  let anyModule = false
  for (const fn of fns) {
    if (!anyModule || fn.unit.name !== lastPath) {
      lines.push("")
      lines.push(`/* ${fn.unit.name} */`)
      lastPath = fn.unit.name
      anyModule = true
    }
    if (fn.sig.name === "main") {
      lines.push(tsSignatureLine(table, fn.sig, "/* ", OWNED_MAIN))
      continue
    }
    const proto = cPrototype(table, fn)
    if (proto.length === 0) {
      lines.push(tsSignatureLine(table, fn.sig, "/* ", NO_C_SPELLING))
      continue
    }
    lines.push(prototypeComment(table, fn))
    lines.push(`${proto};`)
  }
  if (!anyModule) {
    lines.push("")
    lines.push("/* No callable functions: every function is internal or the entry point. */")
  }

  lines.push("")
  lines.push("#ifdef __cplusplus")
  lines.push("}")
  lines.push("#endif")
  lines.push("")
  lines.push(`#endif /* ${guard} */`)
  lines.push("")
  return lines.join("\n")
}
