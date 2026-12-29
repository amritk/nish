// WP99 S6: the layouts a system header uses that a plain list of fields cannot
// state, on a `declare class` (docs/wp99-native-interop.md §6.3).
//
// A class says them with markers `runtime/nish.d.ts` declares: `implements
// CPacked`, `CAligned<N>` and `CSized<N>` on the class, `CAt<T, Offset>` and
// `CBits<T, N, At>` on a field. `structs.ts` collects them through this file
// and lays the class out here; `src/codegen/c-fields.ts` reads the offsets.
// A class with none of them keeps `computeLayout`'s walk.
//
// A marked class is laid out twice where the target is Windows: its bitfields
// follow Microsoft's rule there and the Itanium one everywhere else, and a
// module is checked before the triple is known. So the pass that knows it
// (`src/features/fnrefs/fnrefs.ts`) checks the Windows layouts again. What it
// leaves is `refuseMisalignedNested`, which judges a nested address by the
// Itanium offsets: a packed class whose bitfields state no place can pass an
// address there that only Windows misaligns. x86-64 reads one all the same.

import { declaresType } from "./annotations"
import { isFractional, numericLiteralValue, parseIntegerLiteral } from "./constants"
import { CheckContext } from "./context"
import { CheckedProgram, FieldInfo, STRUCT_INTERFACE, StructInfo } from "./program"
import {
  collectStructMembers,
  fieldAlign,
  fieldWidth,
  isLayoutScalar,
  layoutClass,
  roundUpTo,
} from "./structs"
import { T_CPTR, T_I16, T_I32, T_I64, T_I8, T_U16, T_U32, T_U64, T_U8, TypeTable } from "./types"
import { unwrapParens } from "../codegen/util"
import { Node, NodeKind } from "../syntax/nodes"

const PACKED: string = "CPacked"
const ALIGNED: string = "CAligned"
const SIZED: string = "CSized"
const AT: string = "CAt"
const BITS: string = "CBits"

/** The largest alignment `CAligned` raises a class to: a page, past which no C object is aligned in practice. */
const ALIGN_MAX: i32 = 4096

/** The furthest byte a field may be stated at, so that a bit's position fits an `i32` too. */
const OFFSET_MAX: i32 = 134217728

/** A field typed `number`, where C has one layout whatever `--number-mode` says. `what` names it. */
export const numberFieldMessage = (what: string): string =>
  `${what} has type \`number\`, whose width \`--number-mode\` chooses: a C struct field has one layout, so spell it \`i32\` or \`f64\``

/** Whether `name` is one of the global types a C layout is stated with. */
export const isLayoutMarker = (name: string): boolean =>
  name === PACKED || name === ALIGNED || name === SIZED || name === AT || name === BITS

/** A layout marker anywhere but the place it is read. */
export const layoutMarkerPlaceMessage = (name: string): string =>
  name === AT || name === BITS
    ? `\`${name}\` places a field in a C struct, so it is written only as the whole type of a field of a \`declare class\``
    : `\`${name}\` lays out a C struct, so it is written only after \`implements\` on a \`declare class\``

/**
 * The type arguments of `node` when it names the global marker `name`, or
 * `null`. A marker without a list answers the empty node the parser left.
 */
const markerArguments = (ctx: CheckContext, node: Node, name: string): Node | null =>
  node.kind === NodeKind.TypeRef && node.text === name && !declaresType(ctx, name) ? node.children[0] : null

/** The arguments of a field annotation `CAt<T, Offset>`, or `null`. */
export const cAtArguments = (ctx: CheckContext, annotation: Node): Node | null =>
  markerArguments(ctx, annotation, AT)

/** The arguments of a field annotation `CBits<T, N, At>`, or `null`. */
export const cBitsArguments = (ctx: CheckContext, annotation: Node): Node | null =>
  markerArguments(ctx, annotation, BITS)

/**
 * The whole number from `lo` to `hi` the type argument `node` spells, or -1
 * once it is refused. `what` names the number in the message.
 */
const markerNumber = (ctx: CheckContext, node: Node, what: string, lo: i32, hi: i32): i32 => {
  if (node.kind === NodeKind.TypeLiteral && !isFractional(node.text)) {
    // A string literal type has no digits, and reads as NaN.
    const magnitude = numericLiteralValue(node.text)
    if (magnitude >= toF64(lo) && magnitude <= toF64(hi)) {
      return toI32(parseIntegerLiteral(node.text))
    }
  }
  ctx.error(node, `${what} must be a whole number literal from ${lo} to ${hi}, got \`${ctx.textOf(node)}\``)
  return -1
}

/**
 * Reads `iface`, an entry of a `declare class`'s `implements` list, as a
 * layout marker. Answers whether it is one, refused or not.
 */
export const takeLayoutMarker = (ctx: CheckContext, info: StructInfo, iface: Node): boolean => {
  const packed = markerArguments(ctx, iface, PACKED)
  if (packed !== null) {
    if (packed.children.length > 0) {
      ctx.error(
        iface,
        `\`${PACKED}\` takes no number of bytes: it is C's \`packed\` attribute, which places every field at the next byte. Give a field \`#pragma pack\` places elsewhere its offset with \`${AT}\``
      )
      info.poisoned = true
      return true
    }
    info.cPacked = true
    return true
  }
  const aligned = markerArguments(ctx, iface, ALIGNED)
  const args = aligned ?? markerArguments(ctx, iface, SIZED)
  if (args === null) {
    return false
  }
  const name = iface.text
  if (args.children.length !== 1) {
    ctx.error(iface, `\`${name}\` takes one number of bytes, e.g. \`implements ${name}<16>\``)
    info.poisoned = true
    return true
  }
  const what = `The bytes of \`${name}\``
  const bytes = markerNumber(ctx, args.children[0], what, 1, aligned !== null ? ALIGN_MAX : OFFSET_MAX)
  if (bytes < 0) {
    info.poisoned = true
    return true
  }
  if (aligned === null) {
    if (info.cSize !== 0) {
      ctx.error(iface, `\`declare class ${info.name}\` states its size twice: write one \`${SIZED}\``)
      info.poisoned = true
      return true
    }
    info.cSize = bytes
    return true
  }
  if ((bytes & (bytes - 1)) !== 0) {
    ctx.error(args.children[0], `The bytes of \`${ALIGNED}\` must be a power of two, got \`${bytes}\``)
    info.poisoned = true
    return true
  }
  // C keeps the strictest of several `aligned` attributes.
  if (bytes > info.cAlign) {
    info.cAlign = bytes
  }
  return true
}

/**
 * Reads the `Offset` of a `CAt<T, Offset>` whose arguments are `args`: the
 * byte the field starts at, or -1 once it is refused.
 */
export const cAtOffset = (ctx: CheckContext, annotation: Node, args: Node): i32 => {
  if (args.children.length !== 2) {
    ctx.error(annotation, `\`${AT}\` takes a field's type and its byte offset, e.g. \`${AT}<i32, 8>\``)
    return -1
  }
  return markerNumber(ctx, args.children[1], `The offset of \`${AT}\``, 0, OFFSET_MAX)
}

/** The bits of the integer type `type`, or 0 for any other. */
const integerBits = (type: i32): i32 => {
  if (type === T_I8 || type === T_U8) {
    return 8
  }
  if (type === T_I16 || type === T_U16) {
    return 16
  }
  if (type === T_I32 || type === T_U32) {
    return 32
  }
  return type === T_I64 || type === T_U64 ? 64 : 0
}

/** Whether `args`, those of a `CBits<…>` written at `annotation`, are two or three; refuses any other count. */
export const cBitsForm = (ctx: CheckContext, annotation: Node, args: Node): boolean => {
  if (args.children.length === 2 || args.children.length === 3) {
    return true
  }
  ctx.error(
    annotation,
    `\`${BITS}\` takes a bitfield's type, its bits and optionally its first bit in the struct, e.g. \`${BITS}<u32, 3>\``
  )
  return false
}

/**
 * Reads the bits, and the position where one is stated, of the bitfield
 * `field` from `args`, the arguments of its `CBits<T, N, At>`; `field.type` is
 * `T` already. Answers whether they were right.
 */
export const readCBits = (ctx: CheckContext, field: FieldInfo, args: Node): boolean => {
  const bits = integerBits(field.type)
  if (bits === 0) {
    ctx.error(
      args.children[0],
      `The type of a bitfield must be i8, i16, i32, i64, u8, u16, u32 or u64, got \`${ctx.table.typeName(field.type)}\``
    )
    return false
  }
  field.bitWidth = markerNumber(ctx, args.children[1], `The bits of \`${BITS}\``, 1, bits)
  if (field.bitWidth < 0) {
    return false
  }
  if (args.children.length === 3) {
    const at = markerNumber(ctx, args.children[2], `The first bit of \`${BITS}\``, 0, OFFSET_MAX * 8 - 1)
    if (at < 0) {
      return false
    }
    field.cOffset = at >> 3
    field.bitOffset = at & 7
  }
  return true
}

/**
 * Fills `field.tagged` for a field whose type is a union, C's tagged union:
 * each variant is an interface of two fields, the tag and what the C member
 * holds. False once it has refused the field. The interfaces are ordinary
 * ones, so a program narrows, builds and keeps them as it does any other
 * union's; only the field's own bytes have C's layout.
 */
export const collectTaggedField = (
  ctx: CheckContext,
  owner: StructInfo,
  field: FieldInfo,
  at: Node
): boolean => {
  const what = `Field \`${field.name}\` of \`declare class ${owner.name}\``
  const tags = ctx.table.tagsOf(field.type)
  const variants = ctx.table.variantsOf(field.type)
  for (const variant of variants) {
    const info = ctx.program.structByType(variant)
    if (info === null) {
      return false
    }
    collectStructMembers(ctx, info)
    const held: FieldInfo | null =
      info.fields.length === 2 && info.kind === STRUCT_INTERFACE ? info.fields[1] : null
    const nested: StructInfo | null = held !== null ? layoutClass(ctx.program, ctx.table, held.type) : null
    if (held === null || (nested === null && !isLayoutScalar(held.type))) {
      ctx.error(
        at,
        `${what} is a C tagged union, and \`${info.name}\` cannot be one of its members: each is an interface of two fields, its tag and then a field that is a \`declare class\`, an integer or a float`
      )
      return false
    }
    if (held.viaNumber) {
      ctx.error(at, numberFieldMessage(`Field \`${held.name}\` of \`${info.name}\`, a member of a C union,`))
      return false
    }
    const payload = new FieldInfo(held.name, held.type, held.decl)
    if (nested !== null) {
      if (nested.laying) {
        ctx.error(
          at,
          `${what} embeds \`${nested.name}\` in itself: a C struct cannot contain itself by value`
        )
        return false
      }
      collectStructMembers(ctx, nested)
      payload.nested = nested
    }
    field.tagged.push(payload)
  }
  field.tagValues = tags.map((tag) => ctx.table.memberValue(tag))
  return true
}

/** Whether a tag field of type `type` can hold every value in `values`. */
const holdsValues = (type: i32, values: i32[]): boolean => {
  if (type === T_I32) {
    return true
  }
  let least = 0
  let most = 2147483647
  if (type === T_I8) {
    least = -128
    most = 127
  } else if (type === T_I16) {
    least = -32768
    most = 32767
  } else if (type === T_U8) {
    most = 255
  } else if (type === T_U16) {
    most = 65535
  } else if (type !== T_U32) {
    return false
  }
  const lowest = least
  const highest = most
  return values.every((value) => value >= lowest && value <= highest)
}

/**
 * Finds the field each tagged union of `info` is told apart by: the one of
 * the same class with the name its variants give their tag. Each union needs
 * a tag of its own, since a write to a union sets its tag.
 */
export const resolveTagFields = (ctx: CheckContext, info: StructInfo): void => {
  const taken: string[] = []
  for (const field of info.fields) {
    if (field.tagged.length > 0) {
      const name = ctx.table.tagNameOf(field.type)
      let found: FieldInfo | null = null
      for (const other of info.fields) {
        if (other.name === name && other.cLength < 0 && other.bitWidth < 0) {
          found = other
        }
      }
      if (found === null || !holdsValues(found.type, field.tagValues)) {
        ctx.error(
          field.decl.children[0],
          `Field \`${field.name}\` of \`declare class ${info.name}\` is a C tagged union, and nothing says which member it holds: its variants' tag is \`${name}\`, so the class needs a field \`${name}\` whose integer type, of at most 32 bits, holds every tag value`
        )
      } else if (taken.indexOf(name) >= 0) {
        ctx.error(
          field.decl.children[0],
          `Field \`${field.name}\` of \`declare class ${info.name}\` shares its tag \`${name}\` with another union: a write to one union sets its tag, which would change what the other holds`
        )
      } else {
        taken.push(name)
        field.tagBy = found
      }
    }
  }
}

/** Whether any byte of `field` is part of a pointer C may follow. */
const carriesCPtr = (table: TypeTable, field: FieldInfo): boolean => {
  const nested = field.nested
  if (nested === null) {
    return (
      table.stripNull(field.type) === T_CPTR || field.tagged.some((payload) => carriesCPtr(table, payload))
    )
  }
  return nested.fields.some((inner) => carriesCPtr(table, inner))
}

/**
 * The C tagged union `node` names, or `null` for any other expression. Reading
 * one copies the member its tag names into a new object, and writing one
 * copies the object's fields out, so neither is the plain load or store of a
 * reference that another field's is.
 */
export const taggedMember = (program: CheckedProgram, table: TypeTable, node: Node): FieldInfo | null => {
  if (node.kind !== NodeKind.Member) {
    return null
  }
  const type = program.nodeTypes[node.children[0].id]
  const info: StructInfo | null = type < 0 ? null : program.structByType(table.stripNull(type))
  if (info === null) {
    return null
  }
  for (const field of info.fields) {
    if (field.name === node.text && field.tagged.length > 0) {
      return field
    }
  }
  return null
}

/** Whether `field` is the tag of a C union of `info` one of whose members holds a pointer. */
export const tagsPointer = (table: TypeTable, info: StructInfo, field: FieldInfo): boolean =>
  info.fields.some((other) => {
    const tag = other.tagBy
    return tag !== null && tag.name === field.name && carriesCPtr(table, other)
  })

/** Bytes from `field.offset` that the field's bytes or bits touch. */
const fieldSpan = (table: TypeTable, field: FieldInfo, pointer: i32): i32 =>
  field.bitWidth >= 0 ? (field.bitOffset + field.bitWidth + 7) >> 3 : fieldWidth(table, field, pointer)

/**
 * Whether an LLVM struct type cannot state `info`: it carries a marker, or a
 * field that is a bitfield, has a stated offset, or embeds such a class.
 */
export const needsByteBody = (info: StructInfo): boolean => {
  if (info.cPacked || info.cAlign > 0 || info.cSize > 0) {
    return true
  }
  for (const field of info.fields) {
    const nested = field.nested
    if (
      field.cOffset >= 0 ||
      field.bitWidth >= 0 ||
      field.tagged.length > 0 ||
      (nested !== null && nested.byteBody)
    ) {
      return true
    }
  }
  return false
}

/**
 * Lays out the marked class `info`: every field's `offset` (and `bitOffset`),
 * and the class's `size` and `align`. `microsoft` picks the bitfield rule: a
 * bitfield there takes a whole unit of its type, shared only with bitfields
 * of the same width, where the Itanium rule packs bits into the bytes before.
 */
export const layoutMarked = (table: TypeTable, info: StructInfo, pointer: i32, microsoft: boolean): void => {
  let next = 0 // the first byte no field before this one touches
  let spare = 0 // bits still free in the byte before `next`, or in Microsoft's unit
  let unit = 0 // the bytes of Microsoft's open unit, 0 when none is
  let end = 0
  let align = Math.max(info.cAlign, 1)
  for (const field of info.fields) {
    const natural = fieldAlign(table, field, pointer)
    // GCC's `packed` leaves a Microsoft bitfield's unit aligned to its type. A
    // stated place has no unit to align, as a union's member has none.
    const bits = field.bitWidth
    const need = info.cPacked && !(microsoft && bits >= 0 && field.cOffset < 0) ? 1 : natural
    const width = fieldWidth(table, field, pointer)
    if (need > align) {
      align = need
    }
    if (field.cOffset >= 0) {
      field.offset = field.cOffset
      next = field.offset + fieldSpan(table, field, pointer)
      spare = bits >= 0 ? next * 8 - (field.offset * 8 + field.bitOffset + bits) : 0
      unit = 0
      if (microsoft && bits >= 0) {
        // Microsoft's bitfield keeps its type's whole unit, so a union of one
        // is as large as that type however few bits it names.
        end = Math.max(end, (field.offset & ~(width - 1)) + width)
      }
    } else if (bits < 0) {
      field.offset = roundUpTo(next, need)
      next = field.offset + width
      spare = 0
      unit = 0
    } else if (microsoft) {
      if (unit !== width || spare < bits) {
        next = roundUpTo(next, need) + width
        spare = width * 8
        unit = width
      }
      const first = width * 8 - spare
      field.offset = next - width + (first >> 3)
      field.bitOffset = first & 7
      spare = spare - bits
    } else {
      // The bit the field would start at, counted from its type's unit.
      const inUnit = ((next & (width - 1)) * 8 - spare + width * 8) & (width * 8 - 1)
      if (!info.cPacked && inUnit + bits > width * 8) {
        next = roundUpTo(next, width)
        spare = 0
      }
      field.offset = spare > 0 ? next - 1 : next
      field.bitOffset = spare > 0 ? 8 - spare : 0
      next = field.offset + fieldSpan(table, field, pointer)
      spare = next * 8 - (field.offset * 8 + field.bitOffset + bits)
    }
    if (next > end) {
      end = next
    }
    // Every member of a C union starts where the union does.
    for (const payload of field.tagged) {
      payload.offset = field.offset
    }
  }
  info.align = align
  info.size = info.cSize > 0 ? info.cSize : roundUpTo(end, align)
}

/** The alignment of the address `offset` bytes past one aligned to `align`. */
export const alignAt = (align: i32, offset: i32): i32 => {
  let at = align
  while ((offset & (at - 1)) !== 0) {
    at = at >> 1
  }
  return at
}

/**
 * The alignment of the struct `receiver` names, whose layout is `info`: the
 * layout's own, or what is left of the outer struct's when `receiver` is a
 * struct nested in one that is packed.
 */
export const placeAlign = (
  program: CheckedProgram,
  table: TypeTable,
  receiver: Node,
  info: StructInfo
): i32 => {
  const member = unwrapParens(receiver)
  if (member.kind !== NodeKind.Member) {
    return info.align
  }
  // An enum's or a namespace's name is the holder of a member and has no type.
  const holder = program.nodeTypes[member.children[0].id]
  const outer: StructInfo | null = holder < 0 ? null : program.structByType(table.stripNull(holder))
  if (outer === null) {
    return info.align
  }
  const field = outer.field(member.text)
  if (field === null || field.nested === null) {
    return info.align
  }
  return alignAt(placeAlign(program, table, member.children[0], outer), field.offset)
}

/**
 * Lays `info` out again for Windows, whose compilers give a bitfield a unit of
 * its declared type rather than the next free bits. The structs nested in it
 * go first, since it reads their sizes.
 */
export const relayoutForWindows = (table: TypeTable, info: StructInfo, pointer: i32): void => {
  if (!info.byteBody) {
    return
  }
  for (const field of info.fields) {
    const nested = field.nested
    if (nested !== null) {
      relayoutForWindows(table, nested, pointer)
    }
    for (const payload of field.tagged) {
      const member = payload.nested
      if (member !== null) {
        relayoutForWindows(table, member, pointer)
      }
    }
  }
  layoutMarked(table, info, pointer, true)
}

/**
 * Refuses `arg`, the argument of a `declare function`, when it names a struct
 * nested where a packed one leaves it misaligned. C is handed the interior
 * address and compiled to read an aligned one, so the call would trap on some
 * machines. The offsets are the Itanium ones (see the top of this file).
 */
export const refuseMisalignedNested = (ctx: CheckContext, arg: Node, type: i32): void => {
  const info = ctx.program.structByType(ctx.table.stripNull(type))
  if (info === null) {
    return
  }
  const place = placeAlign(ctx.program, ctx.table, arg, info)
  if (place < info.align) {
    ctx.error(
      arg,
      `\`${ctx.textOf(arg)}\` sits at an address that is only a multiple of ${place}, and C reads a \`${info.name}\` at a multiple of ${info.align}: copy its fields into a new \`${info.name}\` and pass that`
    )
  }
}

/**
 * Refuses a marked layout C could not have: one of no fields, a stated size
 * its fields do not fit or its alignment does not divide, and a pointer that
 * shares its bytes with another field.
 */
export const checkMarkedLayout = (ctx: CheckContext, info: StructInfo, pointer: i32): void => {
  if (info.decl.children[3].children.length === 0) {
    ctx.error(
      info.decl.children[0],
      `\`declare class ${info.name}\` lists no fields, so its layout cannot be marked: list them, or drop the markers to keep the class opaque`
    )
    return
  }
  for (const field of info.fields) {
    const tag = field.tagBy
    if (
      tag !== null &&
      tag.offset < field.offset + fieldWidth(ctx.table, field, pointer) &&
      field.offset < tag.offset + fieldSpan(ctx.table, tag, pointer)
    ) {
      ctx.error(
        field.decl.children[0],
        `Field \`${field.name}\` of \`declare class ${info.name}\` is a C tagged union and shares its bytes with its tag \`${tag.name}\`, so writing one would overwrite the other: C keeps the tag beside the union`
      )
      return
    }
    // A tag that says a pointer is there is held as the pointer is.
    if (carriesCPtr(ctx.table, field) || tagsPointer(ctx.table, info, field)) {
      const last = field.offset + fieldWidth(ctx.table, field, pointer)
      for (const other of info.fields) {
        const past = other.offset + fieldSpan(ctx.table, other, pointer)
        if (other !== field && other.offset < last && field.offset < past) {
          ctx.error(
            field.decl.children[0],
            `Field \`${field.name}\` of \`declare class ${info.name}\` holds a pointer or the tag of one, and shares its bytes with \`${other.name}\`: only the pointer-free members of a C union may overlap, since nothing in the struct says which one was written last`
          )
          return
        }
      }
    }
  }
  if (info.cSize === 0) {
    return
  }
  let end = 0
  for (const field of info.fields) {
    const past = field.offset + fieldSpan(ctx.table, field, pointer)
    if (past > end) {
      end = past
    }
  }
  if (info.cSize < end || info.cSize % info.align !== 0) {
    ctx.error(
      info.decl.children[0],
      `\`declare class ${info.name}\` cannot be ${info.cSize} bytes: its fields end at byte ${end}, and a C struct's size is a multiple of its alignment, ${info.align}`
    )
  }
}
