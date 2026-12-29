/**
 * Where the fields of a struct are, read back out of what each compiler says:
 * clang from the record layouts it dumps, Nish from the functions of
 * `shapes.js` that read one field each.
 */

/** The bodies of the functions `ir` defines, by name. */
const bodiesOf = (ir) =>
  new Map(
    [...ir.matchAll(/^define [^@]*@(at_\w+)\([^\n]*\n([\s\S]*?)^\}/gm)].map(([, name, body]) => [name, body])
  )

/** The last load of `body`, which is the field's: what it loads and the alignment it claims. */
const lastLoad = (body) => {
  const found = [...body.matchAll(/= load ([^,]+), [^,]+, align (\d+)/g)].at(-1)
  return found && { type: found[1], align: Number(found[2]) }
}

/**
 * The end of `body` from the last place it reaches into `%struct.<name>`. A
 * tagged union's read reaches in for the tag first and for its last member
 * last, and then loads that member out of the copy it made.
 */
const lastReach = (body, name) =>
  body.slice(Math.max(0, body.lastIndexOf(`getelementptr inbounds %struct.${name},`)))

/** What Nish's read `body` of a field of `name` loads: the first load after the field is reached. */
const fieldLoad = (body, name) => {
  const found = /= load ([^,]+), [^,]+, align (\d+)/.exec(lastReach(body, name))
  return found && { type: found[1], align: Number(found[2]) }
}

/** The bytes a loaded `type` is aligned to where nothing says otherwise. */
const naturalAlign = (type, pointer) =>
  /\*$|^ptr$/.test(type) ? pointer : ({ float: 4, double: 8 }[type] ?? Number(type.slice(1)) / 8)

/**
 * The records of clang's `-fdump-record-layouts-complete`, each its size and
 * the first bit of every direct field. A bitfield also has its width.
 */
export const clangLayouts = (dump) => {
  const layouts = new Map()
  for (const text of dump.split("*** Dumping AST Record Layout\n").slice(1)) {
    const lines = text.split("\n")
    const name = /^ +0 \| (?:struct|union) (\w+)$/.exec(lines[0])?.[1]
    const size = /\[sizeof=(\d+), align=(\d+)/.exec(text)
    if (name === undefined || size === null) {
      continue
    }
    const fields = lines.flatMap((line) => {
      // A direct field is indented by three, and what it holds by two more.
      const at = /^ *(\d+)(?::(\d+)-(\d+))? \| {3}(?! )/.exec(line)
      if (at === null) {
        return []
      }
      const [, byte, first, last] = at
      return first === undefined
        ? [{ bit: Number(byte) * 8 }]
        : [{ bit: Number(byte) * 8 + Number(first), width: Number(last) - Number(first) + 1 }]
    })
    layouts.set(name, { size: Number(size[1]), fields })
  }
  return layouts
}

/** The size and alignment of LLVM's `type`, and of a struct the first byte of each element, from the types `ir` defines. */
const llvmLayout = (ir, type, pointer) => {
  const array = /^\[(\d+) x (.*)\]$/.exec(type)
  if (array !== null) {
    const { size, align } = llvmLayout(ir, array[2], pointer)
    return { size: Number(array[1]) * size, align }
  }
  if (!type.startsWith("%struct.") || type.endsWith("*")) {
    const size = naturalAlign(type, pointer)
    return { size, align: size }
  }
  const body = new RegExp(`^${type.replace(".", "\\.")} = type \\{ (.*) \\}$`, "m").exec(ir)?.[1]
  const layout = { size: 0, align: 1, offsets: [] }
  for (const element of (body ?? "").split(", ")) {
    const { size, align } = llvmLayout(ir, element, pointer)
    const offset = Math.ceil(layout.size / align) * align
    layout.offsets.push(offset)
    layout.size = offset + size
    layout.align = Math.max(layout.align, align)
  }
  return { ...layout, size: Math.ceil(layout.size / layout.align) * layout.align }
}

/** The first bit and, of a bitfield, the width that the body of one of Nish's reads takes from `%struct.<name>`, whose elements start at `offsets`. */
const readBits = (body, name, offsets) => {
  const element = new RegExp(
    `getelementptr inbounds %struct\\.${name}, [^\\n]*, i32 0, i32 (\\d+)(?:, i64 (\\d+))?`
  ).exec(lastReach(body, name))
  if (element === null) {
    return undefined
  }
  const start = (offsets[Number(element[1])] + Number(element[2] ?? 0)) * 8
  const { type } = fieldLoad(body, name)
  const unit = Number(type.slice(1))
  const shift = (op) => Number(new RegExp(`= ${op} i${unit} [^,]+, (\\d+)`).exec(body)?.[1] ?? 0)
  const above = shift("shl")
  const width = unit - (shift("lshr") || shift("ashr"))
  return { byte: start, first: start + unit - width - above, width }
}

/**
 * How the fields of `names` differ between Nish's reads `nish` and clang's
 * reads `c` and record layouts `dump`, one line for each. `reads` maps a name
 * to whether its fields are bitfields, in order.
 */
export const layoutDifferences = (reads, { nish, c, dump, pointer }) => {
  const ours = bodiesOf(nish)
  const theirs = bodiesOf(c)
  const layouts = clangLayouts(dump)
  return Object.entries(reads).flatMap(([name, fields]) => {
    const layout = layouts.get(name)
    const { size, offsets } = llvmLayout(nish, `%struct.${name}`, pointer)
    if (layout === undefined || size !== layout.size) {
      return [`${name}: nish ${size} bytes, clang ${layout?.size}`]
    }
    return fields.flatMap(({ isBits, leafIsBits }, i) => {
      const read = `at_${name}_${i}`
      const at = readBits(ours.get(read) ?? "", name, offsets)
      const want = layout.fields[i]
      if (isBits) {
        return at !== undefined && at.first === want.bit && at.width === want.width
          ? []
          : [`${read}: nish bit ${at?.first} for ${at?.width}, clang ${want.bit} for ${want.width}`]
      }
      if (at?.byte !== want.bit) {
        return [`${read}: nish byte ${at?.byte / 8}, clang ${want.bit / 8}`]
      }
      if (leafIsBits) {
        return []
      }
      // A larger alignment than the field has is undefined behaviour, and a
      // smaller one a slower load. Clang also claims what is above natural.
      const { type, align } = fieldLoad(ours.get(read), name)
      const known = Math.min(naturalAlign(type, pointer), lastLoad(theirs.get(read)).align)
      return align === known ? [] : [`${read}: nish loads at align ${align}, clang ${known}`]
    })
  })
}
