/**
 * The C functions the by-value conformance harness calls (WP99 S5): which
 * structs they take and give back, and the C and the Nish of each. Both sides
 * are written from one table, so they cannot disagree about a declaration, and
 * what the program must print is computed here, by neither.
 */

/** Each scalar: its spelling in Nish and in C. */
export const SCALARS = {
  i8: { nish: "i8", c: "signed char" },
  u8: { nish: "u8", c: "unsigned char" },
  i16: { nish: "i16", c: "short" },
  u16: { nish: "u16", c: "unsigned short" },
  i32: { nish: "i32", c: "int" },
  u32: { nish: "u32", c: "unsigned" },
  i64: { nish: "i64", c: "long long" },
  u64: { nish: "u64", c: "unsigned long long" },
  f32: { nish: "f32", c: "float" },
  f64: { nish: "f64", c: "double" },
  ptr: { nish: "CPtr", c: "void *" },
}

/**
 * The shapes: a name, and its fields as `type`, `type[n]` or another shape's
 * name, in order. They cover each class an ABI knows and both sides of each
 * limit: one register, two, and memory; four floats and five; a struct that is
 * one scalar, and one that is that struct.
 */
const SHAPES = Object.fromEntries([
  ["I8x2", ["i8", "i8"]],
  ["F32x2", ["f32", "f32"]],
  ["F64x4", ["f64", "f64", "f64", "f64"]],
  ["I64F64", ["i64", "f64"]],
  ["U8x3", ["u8", "u8", "u8"]],
  ["Bytes24", ["i64", "i64", "i64"]],
  ["Bytes40", ["i64", "i64", "i64", "i64", "i64"]],
  ["WithArray", ["i32", "i16[3]"]],
  ["F64I64", ["f64", "i64"]],
  ["F32x1", ["f32"]],
  ["F32x3", ["f32", "f32", "f32"]],
  ["F32x4", ["f32", "f32", "f32", "f32"]],
  ["F32x5", ["f32", "f32", "f32", "f32", "f32"]],
  ["F64x1", ["f64"]],
  ["F64x2", ["f64", "f64"]],
  ["F64x3", ["f64", "f64", "f64"]],
  ["F32Array", ["f32[3]"]],
  ["F64Array1", ["f64[1]"]],
  ["NestedFloats", ["F32x2", "F32x2"]],
  ["F32F64", ["f32", "f64"]],
  ["F64F32", ["f64", "f32"]],
  ["F32I32", ["f32", "i32"]],
  ["I32F32F32", ["i32", "f32", "f32"]],
  ["I8", ["i8"]],
  ["I16", ["i16"]],
  ["I32", ["i32"]],
  ["NestedI32", ["I32"]],
  ["I32x3", ["i32", "i32", "i32"]],
  ["I32I8", ["i32", "i8"]],
  ["I16I64", ["i16", "i64"]],
  ["I64I8", ["i64", "i8"]],
  ["Pointer", ["ptr"]],
  ["PointerI32", ["ptr", "i32"]],
  ["U8x5", ["u8[5]"]],
  ["U8x12", ["u8[12]"]],
  ["U8x16", ["u8[16]"]],
  ["U8x17", ["u8[17]"]],
])

/**
 * The shapes of WP99 S6, whose layout a marker states: `packed` and `aligned`
 * are the C attributes, a `union` puts every field at its first byte, and a
 * field `i32:3` is a bitfield of three bits. Each limit of the plain shapes
 * comes back with a leaf that is not where its type's alignment would put it.
 */
const MARKED = Object.fromEntries([
  ["Packed", { packed: true, fields: ["u8", "i32", "u8", "i64", "i16[3]"] }],
  ["PackedTwo", { packed: true, fields: ["i8", "i32"] }],
  ["PackedPair", { packed: true, fields: ["i32", "i64"] }],
  ["PackedFloats", { packed: true, fields: ["f32", "f64"] }],
  ["PackedOdd", { packed: true, fields: ["u8", "f32", "f32"] }],
  ["PackedPointer", { packed: true, fields: ["u8", "ptr"] }],
  ["PackedNested", { packed: true, fields: ["u8", "I64I8"] }],
  ["PackedNatural", { packed: true, fields: ["i32", "i32", "i32"] }],
  ["HoldsPacked", { fields: ["i32", "PackedTwo", "f64"] }],
  ["PackedFour", { packed: true, aligned: 4, fields: ["u8", "i64"] }],
  ["Aligned16", { aligned: 16, fields: ["i32"] }],
  ["Aligned16Pair", { aligned: 16, fields: ["i64", "i64"] }],
  ["Aligned16Floats", { aligned: 16, fields: ["f32", "f32"] }],
  ["Aligned32", { aligned: 32, fields: ["i32", "f64"] }],
  ["Aligned8", { aligned: 8, fields: ["i32"] }],
  ["Aligned2", { aligned: 2, fields: ["i32", "i8"] }],
  ["HoldsAligned", { fields: ["i8", "Aligned16"] }],
  ["HoldsAligned32", { fields: ["i8", "Aligned32", "i8"] }],
  ["Bits", { fields: ["i32:3", "u32:7", "u8:1", "i16", "i64:40"] }],
  ["BitsOne", { fields: ["i32:3"] }],
  ["BitsFull", { fields: ["u32:32"] }],
  ["BitsByte", { fields: ["u8:1", "u8:7"] }],
  ["BitsUnits", { fields: ["u8:5", "u8:5", "u32:20", "u16:9"] }],
  ["BitsMixed", { fields: ["i8", "i32:20", "i32:20", "i8", "u64:33"] }],
  ["BitsWide", { fields: ["i64:63", "u64:64", "i64:1"] }],
  ["BitsFloat", { fields: ["f32", "u32:4"] }],
  ["BitsPacked", { packed: true, fields: ["u8", "u32:12", "i32:29", "i64:50"] }],
  ["BitsAligned", { aligned: 16, fields: ["u32:1", "u32:30"] }],
  ["Num", { union: true, fields: ["i64", "f64"] }],
  ["NumNarrow", { union: true, fields: ["i32", "f32", "u8[4]"] }],
  ["NumFloats", { union: true, fields: ["f32[3]", "f32"] }],
  ["NumDoubles", { union: true, fields: ["F64x2", "f64"] }],
  ["NumBytes", { union: true, fields: ["u8[13]", "i32"] }],
  ["NumWide", { union: true, fields: ["i64[3]", "f64", "u8[20]"] }],
  ["NumPacked", { union: true, packed: true, fields: ["u8[5]", "i32"] }],
  ["NumBits", { union: true, fields: ["u32:9", "i8"] }],
  ["HoldsUnion", { fields: ["i32", "Num"] }],
  ["HoldsFloats", { fields: ["f32", "NumFloats"] }],
  ["Aligned16Doubles", { aligned: 16, fields: ["f64", "f64"] }],
  ["HoldsWideDoubles", { fields: ["Aligned16Doubles"] }],
  ["PackedWide", { packed: true, fields: ["Aligned16"] }],
  ["PackedAligned", { packed: true, fields: ["i32", "Aligned8"] }],
  ["Aligned8Floats", { aligned: 8, fields: ["f32", "f32"] }],
  ["PackedThreeFloats", { packed: true, fields: ["f32", "Aligned8Floats"] }],
  ["AlignedNested", { aligned: 8, fields: ["I32"] }],
  ["PackedDeep", { packed: true, fields: ["i32", "AlignedNested"] }],
  ["BitsByteWide", { aligned: 2, fields: ["u8:1", "u8:7"] }],
  ["NumReals", { union: true, fields: ["f32", "f64"] }],
  ["NumRealsBack", { union: true, fields: ["f64", "f32"] }],
  ["NumOne", { union: true, fields: ["f64"] }],
  ["HoldsNumOne", { fields: ["NumOne"] }],
  ["PaddedFloat", { aligned: 8, fields: ["f32"] }],
  ["PaddedDouble", { aligned: 16, fields: ["f64"] }],
  // Two floats first: clang types a lone float before padding as a `double`
  // on SysV, which is the same register.
  ["HoldsPaddedFloat", { fields: ["f32", "f32", "PaddedFloat"] }],
  // Floats fill the union, but a struct in it has padding.
  ["NumPaddedFloat", { union: true, fields: ["f32[2]", "PaddedFloat"] }],
  ["NumPaddedDouble", { union: true, fields: ["f64[4]", "PaddedDouble"] }],
  ["NumPaddedDeep", { union: true, fields: ["f32[4]", "HoldsPaddedFloat"] }],
])

/** A shape in the form of {@link MARKED}, whichever table it is from. */
const formOf = (shape) => (Array.isArray(shape) ? { fields: shape } : shape)

const of = (n, type) => Array.from({ length: n }, () => type)

/**
 * The functions beyond an echo of each shape. SysV and AAPCS64 give a struct
 * registers only while enough are left, and what it does not take a later
 * argument may, so these run out of them on purpose.
 */
const SIGNATURES = [
  { name: "one_integer_left", params: [...of(5, "i64"), "PointerI32", "i32"], result: "i32" },
  { name: "no_integer_left", params: [...of(6, "i64"), "Pointer", "I32", "U8x3", "F32x2"], result: "i32" },
  { name: "one_sse_left", params: [...of(7, "f64"), "F32x4", "f64"], result: "f64" },
  { name: "no_sse_left", params: [...of(8, "f64"), "F32x2", "I64F64", "i64"], result: "f64" },
  { name: "sret_takes_one", params: [...of(4, "i64"), "PointerI32", "i32"], result: "Bytes24" },
  { name: "mixed_exhausted", params: [...of(6, "i64"), "I64F64", "F64x1", "i32"], result: "F32x3" },
  { name: "hfa_exhausted", params: [...of(6, "f32"), "F64x3", "F32x2", "f32"], result: "F64x4" },
  { name: "pair_straddles", params: [...of(7, "i64"), "U8x16", "i64", "U8x12"], result: "U8x16" },
  { name: "stack_order", params: [...of(8, "i64"), "U8x3", "i8", "F32x1", "I16", "Bytes24"], result: "I8x2" },
  { name: "floats_on_stack", params: [...of(8, "f32"), "F32x3", "f32", "F32x1", "F64x2"], result: "F64F32" },
  { name: "many", params: ["Bytes40", "F64x4", "U8x5", "I32F32F32", "NestedFloats", "f64"], result: "U8x17" },
]

/** `n` integers under `limit` from `seed`: the same ones every run, so a failure can be run again. */
const randomFrom = (seed) => {
  let state = seed
  return (limit) => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0
    return (state >>> 16) % limit
  }
}

/** Whether any leaf below the field `field` is a pointer, which no member of a bound union holds. */
const holdsPointer = (shapes, field) =>
  field === "ptr" ||
  (field in shapes && formOf(shapes[field]).fields.some((inner) => holdsPointer(shapes, inner)))

/** `count` shapes and `count` functions nobody chose, which find what the tables above do not name. */
const randomTable = (seed, count, withMarkers) => {
  const next = randomFrom(seed)
  const scalar = () => Object.keys(SCALARS)[next(11)]
  const shapes = {}
  for (let i = 0; i < count; i++) {
    const made = Object.keys(shapes)
    const homogeneous = next(4) === 0 ? ["f32", "f64"][next(2)] : null
    const fields = of(1 + next(4), null).map(() => {
      if (withMarkers && next(3) === 0) {
        const integer = Object.keys(SCALARS)[next(8)]
        return `${integer}:${1 + next(Number(integer.slice(1)))}`
      }
      const kind = next(8)
      if (kind === 0 && made.length > 0) {
        return made[next(made.length)]
      }
      const type = homogeneous ?? scalar()
      return kind === 1 && type !== "ptr" ? `${type}[${1 + next(5)}]` : type
    })
    shapes[`R${i}`] = withMarkers
      ? {
          fields,
          packed: next(3) === 0,
          aligned: next(4) === 0 ? 2 ** next(6) : undefined,
          union: next(4) === 0 && !fields.some((field) => holdsPointer(shapes, field)),
        }
      : fields
  }
  const names = Object.keys(shapes)
  const type = () => (next(2) === 0 ? names[next(names.length)] : scalar())
  const signatures = of(count, null).map((_, i) => ({
    name: `random_${i}`,
    params: of(1 + next(10), null).map(type),
    result: names[next(names.length)],
  }))
  return { shapes, signatures }
}

/** A field's element type, its length, which is `null` for one that is no array, and its bits, `null` but for a bitfield. */
const parseField = (field) => {
  const [, type, length, bits] = /^(\w+)(?:\[(\d+)\])?(?::(\d+))?$/.exec(field)
  return {
    type,
    length: length === undefined ? null : Number(length),
    bits: bits === undefined ? null : Number(bits),
  }
}

/** The leaves of `type`, each with its scalar type and its path below a value of it (`.f1[2]`). */
const leavesOf = (shapes, type) => {
  const { type: element, length, bits } = parseField(type)
  if (bits !== null) {
    return [{ scalar: element, at: "", bits }]
  }
  if (length !== null) {
    return of(length, element).map((scalar, i) => ({ scalar, at: `[${i}]` }))
  }
  if (type in SCALARS) {
    return [{ scalar: type, at: "" }]
  }
  const { fields, union } = formOf(shapes[type])
  // Of a union one member is written, and the others are only laid out.
  return (union ? fields.slice(0, 1) : fields).flatMap((field, i) =>
    leavesOf(shapes, field).map((leaf) => ({ ...leaf, at: `.f${i}${leaf.at}` }))
  )
}

/**
 * A value for a leaf, from a small `n`: wide types get one their low half does
 * not hold, signed ones a negative, and floats a fraction, so a part dropped,
 * cut or extended wrongly shows. Every sum of them is exact in a double.
 */
export const VALUES = {
  i8: { js: (n) => -n, c: "-(n)" },
  u8: { js: (n) => 128 + (n % 128), c: "128 + (n) % 128" },
  i16: { js: (n) => -(n + 512), c: "-((n) + 512)" },
  u16: { js: (n) => n + 40000, c: "(n) + 40000" },
  i32: { js: (n) => -(n + 1048576), c: "-((n) + 1048576)" },
  u32: { js: (n) => n + 3000000000, c: "(n) + 3000000000u" },
  i64: { js: (n) => -(n + 8589934592), c: "-((n) + 8589934592ll)" },
  u64: { js: (n) => n + 8589934592, c: "(n) + 8589934592ull" },
  f32: { js: (n) => n + 0.5, c: "(n) + 0.5f" },
  f64: { js: (n) => n + 0.25, c: "(n) + 0.25" },
  ptr: { js: (n) => n + 4096, c: "(void *)(__INTPTR_TYPE__)((n) + 4096)" },
}

/**
 * The value of a leaf, as {@link VALUES} has them. A bitfield's fits its bits
 * and is its type's lowest value plus the small number, so its top bit is set
 * where the type is signed.
 */
const leafValue = ({ scalar, bits }) => {
  if (bits === undefined) {
    return VALUES[scalar]
  }
  const wide = 2 ** Math.min(bits, 7)
  const low = scalar.startsWith("i") ? wide / 2 : 0
  return { js: (n) => (n % wide) - low, c: `(n) % ${wide} - ${low}` }
}

/** The small number behind leaf `k` of argument `p`. */
const argumentSeed = (p, k) => ((p * 17 + k * 5) % 90) + 1

const plan = (shapes, signature) => {
  const params = signature.params.map((type, p) =>
    leavesOf(shapes, type).map((leaf, k) => ({ ...leaf, value: leafValue(leaf).js(argumentSeed(p, k)) }))
  )
  // Each leaf weighs its place, so two that change places change the total.
  const total = params.flat().reduce((sum, { value }, i) => sum + value * (i + 1), 0)
  const base = ((Math.trunc(total) % 50) + 50) % 50
  const result = leavesOf(shapes, signature.result).map((leaf, k) => ({
    ...leaf,
    value: leafValue(leaf).js(base + k + 1),
  }))
  return { params, total, result }
}

const cField = (field, i) => {
  const { type, length, bits } = parseField(field)
  const plain = length === null ? "" : `[${length}]`
  const after = bits === null ? plain : ` : ${bits}`
  return `${SCALARS[type]?.c ?? type} f${i}${after};`
}

const cStruct = (name, shape) => {
  const { fields, packed, aligned, union } = formOf(shape)
  const attributes = [...(packed ? ["packed"] : []), ...(aligned ? [`aligned(${aligned})`] : [])]
  const said = attributes.length > 0 ? `__attribute__((${attributes.join(", ")})) ` : ""
  return `typedef ${union ? "union" : "struct"} ${said}${name} { ${fields.map(cField).join(" ")} } ${name};`
}

/** The C: every struct, and every function defined. It includes no header, so any target compiles it. */
const cSource = ({ shapes, signatures }) => {
  const lines = ["double last_total;", "double lastTotal(void) { return last_total; }"]
  lines.push("void *pointerAt(long long n) { return (void *)(__INTPTR_TYPE__)n; }")
  lines.push("long long addressOf(void *p) { return (long long)(__INTPTR_TYPE__)p; }")
  for (const [name, shape] of Object.entries(shapes)) {
    lines.push(cStruct(name, shape))
  }
  const spelled = (type) => SCALARS[type]?.c ?? type
  for (const signature of signatures) {
    const { params, result } = plan(shapes, signature)
    lines.push(
      `${spelled(signature.result)} ${signature.name}(${signature.params.map((type, p) => `${spelled(type)} p${p}`).join(", ")}) {`,
      "  double total = 0;"
    )
    let weight = 0
    params.forEach((leaves, p) => {
      for (const { scalar, at } of leaves) {
        weight++
        const read = scalar === "ptr" ? `(__INTPTR_TYPE__)p${p}${at}` : `p${p}${at}`
        lines.push(`  total += (double)${read} * ${weight};`)
      }
      // The struct is this function's own: a program that sees this lent its object.
      lines.push(`  __builtin_memset(&p${p}, 0x5a, sizeof p${p});`)
    })
    lines.push("  last_total = total;", "  long long base = (((long long)total % 50) + 50) % 50;")
    lines.push(`  ${spelled(signature.result)} r;`, "  __builtin_memset(&r, 0xa5, sizeof r);")
    result.forEach((leaf, k) => {
      lines.push(`  r${leaf.at} = ${leafValue(leaf).c.replace("(n)", `(base + ${k + 1})`)};`)
    })
    lines.push("  return r;", "}")
  }
  return `${lines.join("\n")}\n`
}

const nishType = (field) => {
  const { type, length, bits } = parseField(field)
  if (bits !== null) {
    return `CBits<${type}, ${bits}>`
  }
  return length === null
    ? `${SCALARS[type]?.nish ?? type}${type === "ptr" ? " | null" : ""}`
    : `Record<integer<0, ${length - 1}>, ${SCALARS[type].nish}>`
}

/** The class: a union's members are placed, its bitfield by its first bit. */
const nishClass = (name, shape) => {
  const { fields, packed, aligned, union } = formOf(shape)
  const markers = [...(packed ? ["CPacked"] : []), ...(aligned ? [`CAligned<${aligned}>`] : [])]
  const said = markers.length > 0 ? ` implements ${markers.join(", ")}` : ""
  const placed = (field) => {
    const type = nishType(field)
    if (!union) {
      return type
    }
    return field.includes(":") ? type.replace(">", ", 0>") : `CAt<${type}, 0>`
  }
  return [`declare class ${name}${said} {`, ...fields.map((field, i) => `  f${i}: ${placed(field)}`), "}"]
}

/** What one read of `field` loads: the field, or the first leaf of the struct or array it is. */
const readOf = (shapes, field) => {
  const { type, length, bits } = parseField(field)
  if (type in SCALARS) {
    return { type, at: length === null ? "" : "[0]", isBits: bits !== null }
  }
  const below = readOf(shapes, formOf(shapes[type]).fields[0])
  return { ...below, at: `.f0${below.at}` }
}

/** Reads each field of each shape through a pointer, for the IR of one load. */
const nishReads = (shapes, name) =>
  formOf(shapes[name]).fields.map((field, i) => {
    const { type, at } = readOf(shapes, field)
    return type === "ptr"
      ? `const at_${name}_${i} = (p: ${name}): boolean => p.f${i}${at} === null`
      : `const at_${name}_${i} = (p: ${name}): ${SCALARS[type].nish} => p.f${i}${at}`
  })

export const nishLiteral = (scalar, value) => (scalar === "ptr" ? `pointerAt(${value})` : `${value}`)

/** `leaves` of the value `base`, for a template literal. A pointer is an address, read into a local that `lines` gains. */
export const nishShown = (lines, base, leaves) =>
  leaves
    .map(({ scalar, at }) => {
      if (scalar !== "ptr") {
        return `\${${base}${at}}`
      }
      if (at === "") {
        return `\${addressOf(${base})}`
      }
      const local = `a${lines.length}`
      lines.push(`  const ${local} = ${base}${at}`)
      return `\${${local} === null ? toI64(0) : addressOf(${local})}`
    })
    .join(" ")

/** The program: it calls each function and prints the total C took, the result, and its own structs after. */
const nishSource = ({ shapes, signatures }) => {
  const lines = ["declare function lastTotal(): f64", "declare function pointerAt(n: i64): CPtr"]
  lines.push("declare function addressOf(p: CPtr): i64")
  for (const [name, shape] of Object.entries(shapes)) {
    lines.push(...nishClass(name, shape))
  }
  const spelled = (type) => SCALARS[type]?.nish ?? `ByValue<${type}>`
  for (const signature of signatures) {
    lines.push(
      `declare function ${signature.name}(${signature.params.map((type, p) => `p${p}: ${spelled(type)}`).join(", ")}): ${spelled(signature.result)}`
    )
  }
  for (const signature of signatures) {
    const { params, result } = plan(shapes, signature)
    lines.push(`const call_${signature.name} = (): void => {`)
    params.forEach((leaves, p) => {
      const type = signature.params[p]
      if (type in SCALARS) {
        lines.push(`  const p${p}: ${SCALARS[type].nish} = ${nishLiteral(type, leaves[0].value)}`)
        return
      }
      lines.push(`  const p${p} = new ${type}()`)
      for (const { scalar, at, value } of leaves) {
        lines.push(`  p${p}${at} = ${nishLiteral(scalar, value)}`)
      }
    })
    lines.push(`  const r = ${signature.name}(${params.map((_, p) => `p${p}`).join(", ")})`)
    const given = nishShown(lines, "r", result)
    const after = params.map((leaves, p) => nishShown(lines, `p${p}`, leaves)).join(" ")
    lines.push(`  console.log(\`${signature.name} \${lastTotal()} | ${given} | ${after}\`)`, "}")
  }
  lines.push("export const main = (): i32 => {", ...signatures.map(({ name }) => `  call_${name}()`))
  lines.push("  return 0", "}")
  return `${lines.join("\n")}\n`
}

/** The same reads in C, whose loads say what clang holds each field's alignment to be. */
const cReadSource = ({ shapes }) =>
  Object.entries(shapes)
    .flatMap(([name, shape]) => [
      cStruct(name, shape),
      `int size_${name}[sizeof(${name})];`,
      ...formOf(shape).fields.map((field, i) => {
        const { type, at } = readOf(shapes, field)
        return `${SCALARS[type].c} at_${name}_${i}(${name} *p) { return p->f${i}${at}; }`
      }),
    ])
    .join("\n")

/** Whether a marker lays `shape` out, its own or one of a struct it holds. */
const isMarked = (shapes, shape) => {
  const { packed, aligned, union, fields } = formOf(shape)
  return (
    packed === true ||
    aligned !== undefined ||
    union === true ||
    fields
      .map(parseField)
      .some(({ type, bits }) => bits !== null || (type in shapes && isMarked(shapes, shapes[type])))
  )
}

/**
 * What the reads above load of each marked shape, field by field: whether it is
 * a bitfield, and whether its first leaf is. LLVM lays out the others itself.
 */
const readsOf = ({ shapes }) =>
  Object.fromEntries(
    Object.entries(shapes)
      .filter(([, shape]) => isMarked(shapes, shape))
      .map(([name, shape]) => [
        name,
        formOf(shape).fields.map((field) => ({
          isBits: parseField(field).bits !== null,
          leafIsBits: readOf(shapes, field).isBits,
        })),
      ])
  )

/**
 * A program that only reads fields: each has its own function, so the one load
 * in it says where the field is and how it is aligned.
 */
const nishReadSource = (table) => {
  const classes = Object.entries(table.shapes).flatMap(([name, shape]) => nishClass(name, shape))
  return [...classes, importReadSource(table)].join("\n")
}

/** The reads alone, for a module whose classes `c-import` wrote. */
const importReadSource = ({ shapes }) => {
  const reads = Object.keys(shapes).map((name) => ({ name, own: nishReads(shapes, name) }))
  // Only `main` is exported: a wasm export may not take a `declare class`.
  return [
    ...reads.flatMap(({ own }) => own),
    "export const main = (): i32 => {",
    ...reads.flatMap(({ name, own }) => own.map((_, i) => `  at_${name}_${i}(new ${name}())`)),
    "  return 0",
    "}\n",
  ].join("\n")
}

/** What {@link nishSource}'s program prints when every byte arrives. */
const expectedOutput = ({ shapes, signatures }) =>
  signatures
    .map((signature) => {
      const { params, total, result } = plan(shapes, signature)
      const shown = (leaves) => leaves.map(({ value }) => value).join(" ")
      return `${signature.name} ${total} | ${shown(result)} | ${shown(params.flat())}\n`
    })
    .join("")

const withSources = (table) => ({
  ...table,
  c: cSource(table),
  nish: nishSource(table),
  nishReads: nishReadSource(table),
  header: `${Object.entries(table.shapes)
    .map(([name, shape]) => cStruct(name, shape))
    .join("\n")}\n`,
  importReads: importReadSource(table),
  cReads: cReadSource(table),
  reads: readsOf(table),
  expected: expectedOutput(table),
})

/** Each of `names` passed and given back, and passed after another argument. */
const echoesOf = (names) => [
  ...names.map((name) => ({ name: `echo_${name}`, params: [name], result: name })),
  ...names.map((name) => ({ name: `sum_${name}`, params: ["i32", name], result: "f64" })),
]

/** The chosen shapes, each echoed, and the functions that run out of registers. */
export const chosen = () =>
  withSources({ shapes: SHAPES, signatures: [...echoesOf(Object.keys(SHAPES)), ...SIGNATURES] })

/** The shapes a marker lays out, each echoed, and passed where a few registers, or none, are left. */
export const marked = () => {
  const names = Object.keys(MARKED)
  return withSources({
    shapes: { ...SHAPES, ...MARKED },
    signatures: [
      ...echoesOf(names),
      ...names.map((name) => ({
        name: `late_${name}`,
        params: [...of(7, "i64"), name, "i32"],
        result: "i32",
      })),
      ...names.map((name) => ({
        name: `spilled_${name}`,
        params: [...of(8, "i64"), "i8", name, ...of(7, "f32"), name],
        result: "f64",
      })),
    ],
  })
}

/** `count` random shapes and functions from `seed`. */
export const random = (seed, count, withMarkers = false) => withSources(randomTable(seed, count, withMarkers))
