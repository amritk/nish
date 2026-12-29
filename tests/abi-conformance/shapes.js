/**
 * The C functions the by-value conformance harness calls (WP99 S5): which
 * structs they take and give back, and the C and the Nish of each. Both sides
 * are written from one table, so they cannot disagree about a declaration, and
 * what the program must print is computed here, by neither.
 */

/** Each scalar: its spelling in Nish and in C. */
const SCALARS = {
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

/** `count` shapes and `count` functions nobody chose, which find what the tables above do not name. */
const randomTable = (seed, count) => {
  const next = randomFrom(seed)
  const scalar = () => Object.keys(SCALARS)[next(11)]
  const shapes = {}
  for (let i = 0; i < count; i++) {
    const made = Object.keys(shapes)
    const homogeneous = next(4) === 0 ? ["f32", "f64"][next(2)] : null
    shapes[`R${i}`] = of(1 + next(4), null).map(() => {
      const kind = next(8)
      if (kind === 0 && made.length > 0) {
        return made[next(made.length)]
      }
      const type = homogeneous ?? scalar()
      return kind === 1 && type !== "ptr" ? `${type}[${1 + next(5)}]` : type
    })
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

/** A field's element type and its length, which is `null` for one that is no array. */
const parseField = (field) => {
  const array = /^(\w+)\[(\d+)\]$/.exec(field)
  return array === null ? { type: field, length: null } : { type: array[1], length: Number(array[2]) }
}

/** The leaves of `type`, each with its scalar type and its path below a value of it (`.f1[2]`). */
const leavesOf = (shapes, type) => {
  const { type: element, length } = parseField(type)
  if (length !== null) {
    return of(length, element).map((scalar, i) => ({ scalar, at: `[${i}]` }))
  }
  if (type in SCALARS) {
    return [{ scalar: type, at: "" }]
  }
  return shapes[type].flatMap((field, i) =>
    leavesOf(shapes, field).map(({ scalar, at }) => ({ scalar, at: `.f${i}${at}` }))
  )
}

/**
 * A value for a leaf, from a small `n`: wide types get one their low half does
 * not hold, signed ones a negative, and floats a fraction, so a part dropped,
 * cut or extended wrongly shows. Every sum of them is exact in a double.
 */
const VALUES = {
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

/** The small number behind leaf `k` of argument `p`. */
const argumentSeed = (p, k) => ((p * 17 + k * 5) % 90) + 1

const plan = (shapes, signature) => {
  const params = signature.params.map((type, p) =>
    leavesOf(shapes, type).map(({ scalar, at }, k) => ({
      scalar,
      at,
      value: VALUES[scalar].js(argumentSeed(p, k)),
    }))
  )
  // Each leaf weighs its place, so two that change places change the total.
  const total = params.flat().reduce((sum, { value }, i) => sum + value * (i + 1), 0)
  const base = ((Math.trunc(total) % 50) + 50) % 50
  const result = leavesOf(shapes, signature.result).map(({ scalar, at }, k) => ({
    scalar,
    at,
    value: VALUES[scalar].js(base + k + 1),
  }))
  return { params, total, result }
}

const cField = (field, i) => {
  const { type, length } = parseField(field)
  return `${SCALARS[type]?.c ?? type} f${i}${length === null ? "" : `[${length}]`};`
}

/** The C: every struct, and every function defined. It includes no header, so any target compiles it. */
const cSource = ({ shapes, signatures }) => {
  const lines = ["double last_total;", "double lastTotal(void) { return last_total; }"]
  lines.push("void *pointerAt(long long n) { return (void *)(__INTPTR_TYPE__)n; }")
  lines.push("long long addressOf(void *p) { return (long long)(__INTPTR_TYPE__)p; }")
  for (const [name, fields] of Object.entries(shapes)) {
    lines.push(`struct ${name} { ${fields.map(cField).join(" ")} };`, `typedef struct ${name} ${name};`)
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
    result.forEach(({ scalar, at }, k) => {
      lines.push(`  r${at} = ${VALUES[scalar].c.replace("(n)", `(base + ${k + 1})`)};`)
    })
    lines.push("  return r;", "}")
  }
  return `${lines.join("\n")}\n`
}

const nishField = (field, i) => {
  const { type, length } = parseField(field)
  return length === null
    ? `  f${i}: ${SCALARS[type]?.nish ?? type}${type === "ptr" ? " | null" : ""}`
    : `  f${i}: Record<integer<0, ${length - 1}>, ${SCALARS[type].nish}>`
}

const nishLiteral = (scalar, value) => (scalar === "ptr" ? `pointerAt(${value})` : `${value}`)

/** `leaves` of the value `base`, for a template literal. A pointer is an address, read into a local that `lines` gains. */
const nishShown = (lines, base, leaves) =>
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
  for (const [name, fields] of Object.entries(shapes)) {
    lines.push(`declare class ${name} {`, ...fields.map(nishField), "}")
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
  expected: expectedOutput(table),
})

/** The chosen shapes, each echoed, and the functions that run out of registers. */
export const chosen = () =>
  withSources({
    shapes: SHAPES,
    signatures: [
      ...Object.keys(SHAPES).map((name) => ({ name: `echo_${name}`, params: [name], result: name })),
      ...Object.keys(SHAPES).map((name) => ({ name: `sum_${name}`, params: ["i32", name], result: "f64" })),
      ...SIGNATURES,
    ],
  })

/** `count` random shapes and functions from `seed`. */
export const random = (seed, count) => withSources(randomTable(seed, count))
