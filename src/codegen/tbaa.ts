/**
 * Type-based alias analysis metadata for class field access (WP9) and for
 * array element access.
 *
 * `!tbaa` says what an access *is* rather than where it points, so a `double`
 * at offset 48 of a `Body` cannot be the `double` at offset 24 of a `Body`
 * whatever the two pointers are. It is sound here because Nish has no
 * inheritance, no casts, no unions and no pointer arithmetic — with one
 * exception, `implements`, whose prefix layout really is subtyping, and which
 * `fieldTbaa` answers with no tag at all.
 *
 * Element slots get a subtree of their own beside the scalars the fields use,
 * so that an element store is not read as a clobber of the class field that
 * holds the array (`elementTbaa` has the argument), and so does the array
 * header, so that a field store is not read as a clobber of an array's
 * `length` or `data` (`headerTbaa`). The whole rule is in
 * `docs/ARCHITECTURE.md`, "Attribute soundness rules".
 */
import { Emitter } from "./emit"
import { StringMap } from "../support/map"
import { FieldInfo, STRUCT_INTERFACE, StructInfo } from "../checker/program"

/**
 * The nodes one module's emitter has already interned, so that a field access
 * builds and hashes its class's path once rather than on every load and store
 * (it was a fifth of a heavy compile). Each entry is the `!N` the uncached
 * path would answer: metadata numbers never move once handed out, and only
 * `src/codegen/debug.ts` fills a reserved number, with `!DI…` text that is never a
 * TBAA node's. A hit therefore skips only lookups of nodes that already
 * exist, and the interning order, which numbers the nodes, is unchanged.
 */
export class TbaaCache {
  /** `!N` of the `omnipotent char` node, or `""` before the first tag. */
  char: string
  /** `!N` of each value type's scalar node, by `TypeTable` id; `""` where not yet interned. */
  scalars: string[]
  /** `!N` of the `ref32` node a compact link's accesses hang off, or `""` before the first. */
  ref32: string
  /** Class name -> index into `structs` and `structNodes`. */
  structIndex: StringMap
  structs: StructInfo[]
  /** `!N` of each class's path node (`structNode`). */
  structNodes: string[]

  constructor() {
    this.char = ""
    this.scalars = []
    this.ref32 = ""
    this.structIndex = new StringMap()
    this.structs = []
    this.structNodes = []
  }
}

/** The root and the `char` node every scalar hangs off, as clang spells them. */
const charNode = (emitter: Emitter): string => {
  const cache = emitter.tbaa
  if (cache.char.length === 0) {
    const root = emitter.metadata(`!{!"nish TBAA"}`)
    cache.char = emitter.metadata(`!{!"omnipotent char", ${root}, i64 0}`)
  }
  return cache.char
}

/**
 * A value type as a TBAA node names it: its LLVM type, so that two modules
 * agree under LTO, with every pointer spelled `ptr`.
 */
const typeName = (emitter: Emitter, type: i32): string => {
  const ty = emitter.llvm(type)
  return ty.endsWith("*") ? "ptr" : ty
}

/**
 * The scalar node for a field type. Every pointer shares one node (`ptr`): the
 * struct path already keeps one class's fields away from another's.
 */
const scalarNode = (emitter: Emitter, type: i32): string => {
  const scalars = emitter.tbaa.scalars
  while (scalars.length <= type) {
    scalars.push("")
  }
  if (scalars[type].length === 0) {
    scalars[type] = emitter.metadata(`!{!"${typeName(emitter, type)}", ${charNode(emitter)}, i64 0}`)
  }
  return scalars[type]
}

/**
 * The scalar node of a compact class's link (WP48): a 32-bit offset that is
 * neither an `i32` value nor a pointer, so a sibling of both under the root
 * rather than a child of `i32` — a store to an `i32` field cannot clobber a
 * link, nor a link store an `i32`. That is sound because Nish IR writes a
 * link slot only through `storeField`'s encode and reads it only through
 * `loadField`'s decode, both tagged here (or both untagged, where `fieldTbaa`
 * answers `""`); a whole-record copy is an untagged `llvm.memcpy`, and a call
 * is opaque to TBAA. Interned on the first link, so a program without one
 * emits no new node and its IR does not move.
 */
const ref32Node = (emitter: Emitter): string => {
  const cache = emitter.tbaa
  if (cache.ref32.length === 0) {
    cache.ref32 = emitter.metadata(`!{!"ref32", ${charNode(emitter)}, i64 0}`)
  }
  return cache.ref32
}

/** The scalar node an access of `field` hangs off: `ref32` for a link, else its type's. */
const fieldScalar = (emitter: Emitter, field: FieldInfo): string =>
  field.link ? ref32Node(emitter) : scalarNode(emitter, field.type)

/**
 * `!{!"Body", <double>, i64 0, <double>, i64 8, ...}`: the whole layout, in
 * offset order. Remembered by symbol for the `StructInfo` it was built from:
 * another layout under the same symbol is built afresh rather than trusted.
 */
const structNode = (emitter: Emitter, info: StructInfo): string => {
  const cache = emitter.tbaa
  const at = cache.structIndex.get(info.symbol, -1)
  if (at >= 0 && cache.structs[at] === info) {
    return cache.structNodes[at]
  }
  const node = buildStructNode(emitter, info)
  if (at < 0) {
    cache.structIndex.set(info.symbol, cache.structs.length)
    cache.structs.push(info)
    cache.structNodes.push(node)
  }
  return node
}

/** `structNode`'s text, interned. */
const buildStructNode = (emitter: Emitter, info: StructInfo): string => {
  let members = ""
  let i = 0
  while (i < info.fields.length) {
    const field = info.fields[i]
    // An inline array field is not a member of the path: its bytes are the
    // array's header and slots, read and written only through `headerTbaa`
    // and `elementTbaa` tags, never through a field access of this class.
    if (!field.inline() && !field.boxed) {
      // Interned in stage0's order, so the two compilers number the nodes
      // alike. A compact link sits at its 4-byte offset under `ref32`.
      members = `${members}, ${fieldScalar(emitter, field)}, i64 ${field.offset}`
    }
    i = i + 1
  }
  return emitter.metadata(`!{!"${info.symbol}"${members}}`)
}

/**
 * `, !tbaa !N` for a load or store of `field`, or `""` where the access must
 * stay conservative: under `--no-optimize-attributes`, and for an interface or
 * a class that implements one, whose layouts really do overlap, and a
 * `declare class` layout.
 */
export const fieldTbaa = (emitter: Emitter, info: StructInfo, field: FieldInfo): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  // A layout class (WP27 S4.1) is C's memory as much as ours: foreign code
  // writes it through a pointer, and a nested layout's fields are reached
  // through the inner class's path, so its accesses carry no tag.
  if (info.kind === STRUCT_INTERFACE || info.implementsInfos.length > 0 || info.layout) {
    return ""
  }
  const base = structNode(emitter, info)
  const scalar = fieldScalar(emitter, field)
  return `, !tbaa ${emitter.metadata(`!{${base}, ${scalar}, i64 ${field.offset}}`)}`
}

/**
 * `, !tbaa !N` for a load or store of one array element slot holding a value
 * of `elem`, or `""` under `--no-optimize-attributes`.
 *
 * The node is `element <type>`, a sibling of the field scalars under the root
 * rather than a child of one, so an element access is NoAlias with every
 * tagged field access — the pointer-typed ones included, which is what keeps
 * `this.v` live across `this.v[i] = x` whatever `v` holds. That is sound
 * because element storage and the bytes a class field access reaches never
 * overlap: a data block is an arena bump, an entry-block alloca, a
 * `nish_alloc_array` block or the tail of `nish_argv_init`'s `malloc`, and a
 * class object is a `nish_alloc_struct` bump or an alloca of its own. An
 * inline array field (`src/analysis/inline-arrays.ts`) does put slots inside a class
 * object, but never where a field access goes: the field is never loaded or
 * stored as a field, and `structNode` leaves it out of the class's path. The one
 * kind of object that does live inside element storage is an inline record
 * (`inlineElementStruct`: an interface nothing implements), and its field
 * accesses carry no tag (`fieldTbaa` answers `""` for every interface), while
 * the slot itself is written by an untagged `llvm.memcpy` — so this must never
 * be asked for an inline record, and the callers ask only on the scalar path.
 * Two element types never share a slot either, because there is no cast and
 * no view of one array's storage as another's.
 */
export const elementTbaa = (emitter: Emitter, elem: i32): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  const node = emitter.metadata(`!{!"element ${typeName(emitter, elem)}", ${charNode(emitter)}, i64 0}`)
  return `, !tbaa ${emitter.metadata(`!{${node}, ${node}, i64 0}`)}`
}

/**
 * `, !tbaa !N` for a load or store of array header field `index` (0 `len`,
 * 1 `cap`, 2 `data`), or `""` under `--no-optimize-attributes`.
 *
 * The header is a struct node of its own, `array header`, whose fields hang
 * off two scalars that are nobody else's (`header i64`, `header ptr`). No
 * class can be named with a space, so no field's struct path can reach that
 * node, and a header access is NoAlias with every tagged class field access
 * and every element access. That is what keeps `this.piles`'s `data` and
 * `len` live across `top.next = null` in AWFY Towers.
 *
 * It is sound because every write of a header's bytes is one of two things.
 * Either it is Nish IR, and then it goes through `storeHeaderField` in
 * `src/codegen/arrays.ts` and carries this tag: `new Array`, a literal, `push`
 * and `pop`, whether the header is an arena bump or an entry-block alloca. Or
 * it is C behind a call: `nish_array_grow`, `nish_alloc_array`,
 * `nish_readdir`, `nish_read_bytes`, `nish_argv_init`, a C caller's stack header or the N-API
 * shim's. An inline array field's header sits inside a class object and is
 * written by `storeHeaderField` alone (`initInlineArrays`,
 * `emitInlineArrayAssignment`), never through the class's field path, which
 * leaves that member out. A call is opaque to TBAA, and under `-flto` the inlined C carries
 * clang's own root, which LLVM answers MayAlias against this one. A header is
 * never a class object, an element slot or an inline record, and is never
 * copied with `llvm.memcpy`. `docs/ARCHITECTURE.md` has the whole argument.
 */
export const headerTbaa = (emitter: Emitter, index: i32): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  const omni = charNode(emitter)
  const word = emitter.metadata(`!{!"header i64", ${omni}, i64 0}`)
  const ptr = emitter.metadata(`!{!"header ptr", ${omni}, i64 0}`)
  const header = emitter.metadata(`!{!"array header", ${word}, i64 0, ${word}, i64 8, ${ptr}, i64 16}`)
  const access = index === 2 ? ptr : word
  return `, !tbaa ${emitter.metadata(`!{${header}, ${access}, i64 ${index * 8}}`)}`
}

/**
 * `, !tbaa !N` for a load or store of a boxed array field's `len` (0) or
 * `data` (1), the `{ i64, i8* }` inside its object (`FieldInfo.boxed`), or
 * `""` under `--no-optimize-attributes`.
 *
 * The node is `array slice`, built from the header's own scalars, and no
 * class names it, so the access is NoAlias with every tagged class field and
 * element access, as a header's is (`headerTbaa`). It is sound for the same
 * reasons: `structNode` leaves the member out of its class's path, only
 * `src/codegen/arrays.ts` reads or writes it, always with this tag, and no C
 * function is ever handed the object's slice.
 */
export const sliceTbaa = (emitter: Emitter, index: i32): string => {
  if (!emitter.opts.optimizeAttributes) {
    return ""
  }
  const omni = charNode(emitter)
  const word = emitter.metadata(`!{!"header i64", ${omni}, i64 0}`)
  const ptr = emitter.metadata(`!{!"header ptr", ${omni}, i64 0}`)
  const slice = emitter.metadata(`!{!"array slice", ${word}, i64 0, ${ptr}, i64 8}`)
  const access = index === 1 ? ptr : word
  return `, !tbaa ${emitter.metadata(`!{${slice}, ${access}, i64 ${index * 8}}`)}`
}
