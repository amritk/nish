// Where clang puts a struct's fields, for `nish c-import` (WP99 S6).
//
// The JSON dump `src/tools/c-import/c-import.ts` reads says that a struct is
// packed or that a field is a bitfield, but not what that does to the offsets,
// and it says nothing about `#pragma pack`. A wrong offset is silent memory
// corruption, so no offset is worked out from the attributes. clang lays each
// record out (`-fdump-record-layouts`) and this file reads the answer.
//
// It also picks how a `declare class` says that layout. The class markers
// (`CPacked`, `CAligned`) read the way the header does, so they are taken
// whenever Nish's own rule under them gives clang's numbers field by field.
// Otherwise every field is written at its offset.

import { roundUpTo } from "../../checker/structs"
import { StringMap } from "../../support/map"
import { splitByte } from "../../support/strings"
import { trimSpaces } from "./c-import"

/** One line of a record's layout: the record itself, or a member with its own members under it. */
export class LayoutNode {
  /** The type and the name, as clang prints them. A nameless member ends with a space. */
  text: string
  /** The first byte, counted from the start of the outermost record. */
  offset: i32
  /** For a bitfield, its first bit in that byte. */
  bit: i32 = 0
  /** For a bitfield, how many bits it has. -1 for any other member. */
  bits: i32 = -1
  children: LayoutNode[]

  constructor(text: string, offset: i32) {
    this.text = text
    this.offset = offset
    this.children = []
  }

  /** Whether this is the member the header calls `name`, which is empty for a nameless one. */
  isNamed(name: string): boolean {
    return this.text.endsWith(` ${name}`)
  }
}

/** The layout of one record. */
export class RecordLayout {
  /** The number the probe gave the record, or -1 for a C11 anonymous one. */
  id: i32
  root: LayoutNode
  size: i32
  /** 0 for an anonymous record that clang's text does not tell from another. */
  align: i32

  constructor(id: i32, root: LayoutNode, size: i32, align: i32) {
    this.id = id
    this.root = root
    this.size = size
    this.align = align
  }
}

/** The layouts in one dump of clang's. */
export class RecordLayouts {
  probed: RecordLayout[]
  /** The C11 anonymous records, which only their place in the header tells apart. */
  anonymous: RecordLayout[]
  /** Per anonymous record's text, its index in `anonymous`. */
  byText: StringMap

  constructor() {
    this.probed = []
    this.anonymous = []
    this.byText = new StringMap()
  }

  /**
   * Adds a layout. One macro can put two anonymous records at one place, and
   * when they are not alike neither has an answer.
   */
  add(layout: RecordLayout): void {
    if (layout.id >= 0) {
      this.probed.push(layout)
      return
    }
    const seen = this.byText.get(layout.root.text, -1)
    if (seen < 0 || seen >= this.anonymous.length) {
      this.byText.set(layout.root.text, toI32(this.anonymous.length))
      this.anonymous.push(layout)
      return
    }
    const first = this.anonymous[seen]
    if (first.size !== layout.size || first.align !== layout.align) {
      first.align = 0
    }
  }

  /** The layout of the anonymous record that is the nameless member `node`, or `null`. */
  anonymousAt(node: LayoutNode): RecordLayout | null {
    const index = this.byText.get(trimSpaces(node.text), -1)
    return index >= 0 && index < this.anonymous.length ? this.anonymous[index] : null
  }
}

/** A field as Nish's layout rule sees it, with the place clang gave it. */
export class LaidField {
  offset: i32
  bit: i32
  /** The bits of a bitfield, or -1. */
  bits: i32
  /** The bytes of the field, or of a bitfield's declared type. */
  width: i32
  /** The alignment of its type. */
  align: i32

  constructor(offset: i32, bit: i32, bits: i32, width: i32, align: i32) {
    this.offset = offset
    this.bit = bit
    this.bits = bits
    this.width = width
    this.align = align
  }
}

/** Whether the fields from `from` up to `to` leave no byte of the `size` bytes at `start` alone. */
export const fillsBytes = (fields: LaidField[], from: i32, to: i32, start: i32, size: i32): boolean => {
  for (let at: i32 = 0; at < size; at++) {
    let held = false
    for (let i = from; i >= 0 && i < to && i < fields.length && !held; i++) {
      const field = fields[i]
      held = field.offset - start <= at && at < field.offset - start + field.width
    }
    if (!held) {
      return false
    }
  }
  return true
}

/** Whether a field that is no bitfield has a type aligned to `align` or more. */
export const holdsAligned = (fields: LaidField[], align: i32): boolean =>
  fields.some((field) => field.bits < 0 && field.align >= align)

/** How a `declare class` spells a layout. */
export class LayoutForm {
  /** The markers after `implements`, in the order they are written. */
  markers: string[]
  /** Whether every field is written at its offset. */
  placed: boolean = false

  constructor() {
    this.markers = []
  }
}

/** What the probe calls the struct it wraps a record in, up to the record's index. */
export const LAYOUT_PROBE: string = "struct nish_layout_"

/** The decimal digits of `text` from `from`, or -1 when there are none or too many for a layout. */
const layoutNumber = (text: string, from: i32): i32 => {
  let value: i32 = -1
  for (let at = from; at >= 0 && at < text.length; at++) {
    const digit = text.charCodeAt(at) - 48
    if (digit < 0 || digit > 9) {
      break
    }
    if (value > 100000000) {
      return -1
    }
    value = (value < 0 ? 0 : value * 10) + digit
  }
  return value
}

/** The number after `word` in `text`, or -1. */
const layoutNumberAfter = (text: string, word: string): i32 => {
  const at = text.indexOf(word)
  return at < 0 ? -1 : layoutNumber(text, at + word.length)
}

/**
 * Reads a member's place, `8` or `28:3-7`, into a node. A zero-width bitfield
 * is `28:-`: it holds nothing, so it becomes a bitfield of no bits.
 */
const layoutNode = (place: string, text: string): LayoutNode | null => {
  const offset = layoutNumber(place, 0)
  if (offset < 0) {
    return null
  }
  const node = new LayoutNode(text, offset)
  const colon = place.indexOf(":")
  if (colon >= 0) {
    const first = layoutNumber(place, colon + 1)
    const last = layoutNumberAfter(place, "-")
    node.bit = Math.max(first, 0)
    node.bits = first < 0 ? 0 : last - first + 1
  }
  return node
}

/** What clang calls a C11 anonymous record in place of a tag, up to its place in the header. */
const ANONYMOUS: string = "(anonymous"

/** The number after `LAYOUT_PROBE`, or -1 for a record of the header's own. */
const probedRecord = (text: string): i32 =>
  text.startsWith(LAYOUT_PROBE) ? layoutNumber(text, LAYOUT_PROBE.length) : -1

/**
 * Reads one block, from the line of its record to the one with its size. The
 * root of a probed record is the member the probe wraps.
 */
const readLayoutBlock = (lines: string[], from: i32): RecordLayout | null => {
  /** The node each line may belong to, outermost first. */
  const open: LayoutNode[] = []
  let id: i32 = -1
  for (let at = from; at >= 0 && at < lines.length; at++) {
    const line = lines[at]
    const bar = line.indexOf("|")
    if (bar < 0 || bar + 2 > line.length) {
      return null
    }
    const text = line.slice(bar + 2)
    const place = trimSpaces(line.slice(0, bar))
    if (place.length === 0) {
      const size = layoutNumberAfter(text, "[sizeof=")
      const align = layoutNumberAfter(text, " align=")
      const depth = id < 0 ? 0 : 1
      const root: LayoutNode | null = depth >= 0 && depth < open.length ? open[depth] : null
      if (root === null || size < 0 || align <= 0) {
        return null
      }
      return new RecordLayout(id, root, size, align)
    }
    let blanks: i32 = 0
    while (blanks < text.length && text.charCodeAt(blanks) === 32) {
      blanks++
    }
    const indent = blanks >> 1
    const node = layoutNode(place, text.slice(blanks))
    if (node === null || indent > open.length) {
      return null
    }
    if (indent === 0) {
      id = probedRecord(text)
      if (id < 0 && text.indexOf(ANONYMOUS) < 0) {
        return null
      }
    }
    // The member itself stays open: it is the root of the answer.
    while (open.length > indent) {
      open.pop()
    }
    if (open.length > 0) {
      open[open.length - 1].children.push(node)
    }
    open.push(node)
  }
  return null
}

/** The layouts of the probed and the anonymous records in clang's dump. A block it cannot read is left out. */
export const readRecordLayouts = (dump: string): RecordLayouts => {
  const found = new RecordLayouts()
  const lines = splitByte(dump, 10)
  for (let at: i32 = 0; at < lines.length; at++) {
    if (lines[at].indexOf("Dumping AST Record Layout") < 0) {
      continue
    }
    const layout = readLayoutBlock(lines, at + 1)
    if (layout !== null) {
      found.add(layout)
    }
  }
  return found
}

/** The first byte past `field`. */
const laidEnd = (field: LaidField): i32 =>
  field.bits < 0 ? field.offset + field.width : field.offset + ((field.bit + field.bits + 7) >> 3)

/**
 * Whether a class with these markers and no offsets lands on clang's layout.
 * It is the rule of `layoutMarked` in `src/checker/c-layout.ts`, and has to
 * stay it: a field that rule puts elsewhere must not be left to it.
 */
const laysOutAs = (
  fields: LaidField[],
  packed: boolean,
  atLeast: i32,
  size: i32,
  recordAlign: i32
): boolean => {
  let align = atLeast
  let next: i32 = 0
  /** The bits still free in the byte before `next`. */
  let spare: i32 = 0
  for (const field of fields) {
    const need = packed ? 1 : field.align
    align = Math.max(align, need)
    let offset = roundUpTo(next, need)
    let bit: i32 = 0
    if (field.bits >= 0) {
      const unit = field.width * 8
      const inUnit = ((next & (field.width - 1)) * 8 - spare + unit) & (unit - 1)
      if (!packed && inUnit + field.bits > unit) {
        next = roundUpTo(next, field.width)
        spare = 0
      }
      offset = spare > 0 ? next - 1 : next
      bit = spare > 0 ? 8 - spare : 0
    }
    if (offset !== field.offset || bit !== field.bit) {
      return false
    }
    next = laidEnd(field)
    spare = field.bits < 0 ? 0 : next * 8 - (offset * 8 + bit + field.bits)
  }
  return align === recordAlign && roundUpTo(next, align) === size
}

/** The form with every field at its offset, for a layout no marker gives. */
const placedForm = (fields: LaidField[], size: i32, align: i32): LayoutForm => {
  const form = new LayoutForm()
  form.placed = true
  let natural: i32 = 1
  let end: i32 = 0
  let hasBits = false
  for (const field of fields) {
    natural = Math.max(natural, field.align)
    end = Math.max(end, laidEnd(field))
    hasBits = hasBits || field.bits >= 0
  }
  if (natural > align) {
    form.markers.push("CPacked")
  }
  if (natural < align || (natural > align && align > 1)) {
    form.markers.push(`CAligned<${align}>`)
  }
  // Windows rounds a bitfield's end up to its whole type, so there the end is
  // no answer for the size and the class always says it.
  if (hasBits || roundUpTo(end, align) !== size) {
    form.markers.push(`CSized<${size}>`)
  }
  return form
}

/**
 * How a class says that `fields` lie where clang put them, in a record of
 * `size` bytes aligned to `align`. `overlaid` is for fields that share bytes or
 * leave a gap where a member is not bound, which only offsets can say.
 */
export const layoutForm = (fields: LaidField[], size: i32, align: i32, overlaid: boolean): LayoutForm => {
  if (overlaid) {
    return placedForm(fields, size, align)
  }
  const form = new LayoutForm()
  if (laysOutAs(fields, false, 1, size, align)) {
    return form
  }
  if (laysOutAs(fields, false, align, size, align)) {
    form.markers.push(`CAligned<${align}>`)
    return form
  }
  if (laysOutAs(fields, true, align, size, align)) {
    form.markers.push("CPacked")
    if (align > 1) {
      form.markers.push(`CAligned<${align}>`)
    }
    return form
  }
  return placedForm(fields, size, align)
}
