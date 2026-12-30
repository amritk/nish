/**
 * Structs that hold a C union beside the tag that says which member is there
 * (WP99 S6), which Nish reads and writes as a discriminated union. Each is
 * made in C, where the header annotates the members with their tag values, and
 * in Nish by hand, under the names `c-import` gives the same header. So one set
 * of reads fits both modules.
 */
import { SCALARS, VALUES, nishLiteral, nishShown } from "./shapes.js"

/** What a union's member can be besides a scalar: a struct of `f0`, `f1` and so on. */
const PAYLOADS = Object.fromEntries([
  ["Floats", ["f32", "f32"]],
  ["Doubles", ["f64", "f64"]],
  ["Loose", ["i8", "i32"]],
  ["Narrow", ["u16", "u8"]],
  ["Handle", ["ptr", "i32"]],
  ["Large", ["i64", "f64", "i32", "u8"]],
])

/**
 * The members of the unions. The last of each is a scalar, so that the last
 * load of a read is one that clang's read of the member can be held to.
 */
const UNIONS = [
  ["i32", "f32"],
  ["Floats", "f64"],
  ["Doubles", "f32"],
  ["i8[9]", "Loose", "f64"],
  ["ptr", "u16"],
  ["Narrow", "i8"],
  ["Large", "ptr", "i64"],
  ["Handle", "i32[3]", "u8"],
]

/** How the struct around the union is laid out: what C says of it, the class's markers, and the place of the tag. */
const FORMS = [
  { said: "", markers: "", isLate: false },
  { said: "", markers: "", isLate: true },
  { said: "__attribute__((packed)) ", markers: " implements CPacked", isLate: false },
  { said: "__attribute__((aligned(16))) ", markers: " implements CAligned<16>", isLate: true },
  { said: "__attribute__((aligned(32))) ", markers: " implements CAligned<32>", isLate: false },
]

/** The integer types a tag has, each with values only it holds, up to one for each member. */
const TAGS = [
  ["i32", [-2, 70000, 3]],
  ["u8", [200, 1, 7]],
  ["i16", [-300, 2, 9]],
  ["u16", [40000, 5, 0]],
  ["i8", [-128, 127, 4]],
  ["u32", [2147483647, 0, 6]],
]

const TAIL = "u16"

const shapes = UNIONS.flatMap((members, u) =>
  FORMS.map((form, f) => {
    const [tag, values] = TAGS[(u + f) % TAGS.length]
    return { ...form, name: `T${u}${f}`, tag, values, members }
  })
)

/** Member `i` in its two languages: its types, its class where Nish needs one of a single field, and its leaves. */
const memberOf = ({ name, members }, i) => {
  const [, type, length] = /^(\w+?)(?:\[(\d+)\])?$/.exec(members[i])
  const variant = `${name}_${name}_K${i}`
  if (type in PAYLOADS) {
    const leaves = PAYLOADS[type].map((leaf, j) => ({ scalar: leaf, c: `.f${j}`, nish: `.f${j}` }))
    return { variant, c: `${type} m${i}`, nish: type, holder: null, leaves }
  }
  const scalar = SCALARS[type]
  if (length === undefined && type !== "ptr") {
    return {
      variant,
      c: `${scalar.c} m${i}`,
      nish: scalar.nish,
      holder: null,
      leaves: [{ scalar: type, c: "", nish: "" }],
    }
  }
  const holder = `${variant}_m${i}`
  const isArray = length !== undefined
  const held = isArray ? `Record<integer<0, ${length - 1}>, ${scalar.nish}>` : "CPtr | null"
  const leaves = Array.from({ length: Number(length ?? 1) }, (_, j) => ({
    scalar: type,
    c: isArray ? `[${j}]` : "",
    nish: isArray ? `.value[${j}]` : ".value",
  }))
  return {
    variant,
    c: `${scalar.c} m${i}${isArray ? `[${length}]` : ""}`,
    nish: holder,
    holder: `declare class ${holder} {\n  value: ${held}\n}`,
    leaves,
  }
}

const membersOf = (shape) => shape.members.map((_, i) => memberOf(shape, i))

/** The fields in the order C has them. */
const fieldsOf = ({ isLate }) => [...(isLate ? ["data", "tag"] : ["tag", "data"]), "tail"]

/** The value of leaf `j` of member `i`, going to C and coming back from it. */
const sent = (scalar, i, j) => VALUES[scalar].js(i * 11 + j * 5 + 1)
const given = (i, j) => i * 13 + j * 3 + 2

const cStruct = (shape) => {
  const { name, said, tag, values } = shape
  const union = membersOf(shape)
    .map(({ c }, i) => `${c} __attribute__((annotate("nish:tag(tag, ${name}_K${i})")));`)
    .join(" ")
  const fields = {
    tag: `${SCALARS[tag].c} tag;`,
    data: `union { ${union} } data;`,
    tail: `${SCALARS[TAIL].c} tail;`,
  }
  const enumerators = shape.members.map((_, i) => `${name}_K${i} = ${values[i]}`).join(", ")
  const body = fieldsOf(shape).map((field) => fields[field])
  return `enum ${name}_kind { ${enumerators} };\ntypedef struct ${said}${name} { ${body.join(" ")} } ${name};`
}

const header = [
  ...Object.entries(PAYLOADS).map(
    ([name, fields]) =>
      `typedef struct ${name} { ${fields.map((type, i) => `${SCALARS[type].c} f${i};`).join(" ")} } ${name};`
  ),
  ...shapes.map(cStruct),
].join("\n")

/**
 * The C functions of one shape. `echo_` reads the member the tag names,
 * overwrites its own copy and answers the next member. `late_` takes the
 * struct where few registers are left.
 */
const cFunctions = (shape) => {
  const { name, members } = shape
  const all = membersOf(shape)
  const total = [
    "  double total = p.tail;",
    "  switch (p.tag) {",
    ...all.map(({ leaves }, i) => {
      const sum = leaves.map(({ scalar, c }, j) => {
        const leaf = `p.data.m${i}${c}`
        return `total += (double)${scalar === "ptr" ? `(__INTPTR_TYPE__)${leaf}` : leaf} * ${j + 1};`
      })
      return `    case ${name}_K${i}: ${sum.join(" ")} break;`
    }),
    "  }",
  ]
  const answers = all.map(({ leaves }, i) => {
    const next = `r.tag = ${name}_K${i};`
    const set = leaves.map(
      ({ scalar, c }, j) => `r.data.m${i}${c} = ${VALUES[scalar].c.replace("(n)", `(${given(i, j)})`)};`
    )
    return `    case ${name}_K${(i + members.length - 1) % members.length}: ${[next, ...set].join(" ")} break;`
  })
  return [
    `${name} echo_${name}(${name} p) {`,
    ...total,
    "  last_total = total;",
    `  ${name} r;`,
    "  __builtin_memset(&r, 0xa5, sizeof r);",
    "  switch (p.tag) {",
    ...answers,
    "  }",
    "  r.tail = 7;",
    "  __builtin_memset(&p, 0x5a, sizeof p);",
    "  return r;",
    "}",
    `double late_${name}(long long a, long long b, long long c, long long d, long long e, float f, ${name} p, int z) {`,
    ...total,
    "  __builtin_memset(&p, 0x5a, sizeof p);",
    "  return total + a + b + c + d + e + f + z;",
    "}",
  ]
}

const cSource = [
  "double last_total;",
  "double lastTotal(void) { return last_total; }",
  "void *pointerAt(long long n) { return (void *)(__INTPTR_TYPE__)n; }",
  "long long addressOf(void *p) { return (long long)(__INTPTR_TYPE__)p; }",
  header,
  ...shapes.flatMap(cFunctions),
  "",
].join("\n")

const nishClasses = [
  ...Object.entries(PAYLOADS).flatMap(([name, fields]) => [
    `declare class ${name} {`,
    ...fields.map((type, i) => `  f${i}: ${SCALARS[type].nish}${type === "ptr" ? " | null" : ""}`),
    "}",
  ]),
  ...shapes.flatMap((shape) => {
    const { name, markers, tag, values } = shape
    const all = membersOf(shape)
    const fields = {
      tag: SCALARS[tag].nish,
      data: all.map(({ variant }) => variant).join(" | "),
      tail: SCALARS[TAIL].nish,
    }
    return [
      ...all.flatMap(({ holder }) => holder ?? []),
      `enum ${name}_data_tag {`,
      ...all.map((_, i) => `  ${name}_K${i} = ${values[i]},`),
      "}",
      ...all.map(
        ({ variant, nish }, i) =>
          `interface ${variant} {\n  readonly tag: ${name}_data_tag.${name}_K${i}\n  m${i}: ${nish}\n}`
      ),
      `declare class ${name}${markers} {`,
      ...fieldsOf(shape).map((field) => `  ${field}: ${fields[field]}`),
      "}",
    ]
  }),
]

/** Reads each field through a pointer, and of a union its last member. */
const importReads = [
  ...shapes.flatMap((shape) => {
    const { name, tag, members } = shape
    const last = members.length - 1
    return fieldsOf(shape).map((field, i) => {
      const head = `const at_${name}_${i} = (p: ${name})`
      if (field !== "data") {
        return `${head}: ${SCALARS[field === "tag" ? tag : TAIL].nish} => p.${field}`
      }
      return [
        `${head}: ${memberOf(shape, last).nish} => {`,
        "  const d = p.data",
        `  if (d.tag === ${name}_data_tag.${name}_K${last}) {`,
        `    return d.m${last}`,
        "  }",
        "  return 0",
        "}",
      ].join("\n")
    })
  }),
  "export const main = (): i32 => {",
  ...shapes.flatMap((shape) => fieldsOf(shape).map((_, i) => `  at_${shape.name}_${i}(new ${shape.name}())`)),
  "  return 0",
  "}\n",
].join("\n")

const cReads = [
  header,
  ...shapes.flatMap((shape) => {
    const { name, tag, members } = shape
    const last = members.length - 1
    const read = {
      tag: `${SCALARS[tag].c} %(${name} *p) { return p->tag; }`,
      data: `${SCALARS[members[last]].c} %(${name} *p) { return p->data.m${last}; }`,
      tail: `${SCALARS[TAIL].c} %(${name} *p) { return p->tail; }`,
    }
    return [
      `int size_${name}[sizeof(${name})];`,
      ...fieldsOf(shape).map((field, i) => read[field].replace("%", `at_${name}_${i}`)),
    ]
  }),
].join("\n")

/** A function that shows a struct by the member its tag names, one that writes a whole union, and one that calls C with each member. */
const nishFunctions = (shape) => {
  const { name } = shape
  const all = membersOf(shape)
  const union = all.map(({ variant }) => variant).join(" | ")
  const shows = all.flatMap(({ leaves }, i) => {
    const lines = []
    const shown = nishShown(
      lines,
      `d.m${i}`,
      leaves.map(({ scalar, nish }) => ({ scalar, at: nish }))
    )
    return [
      `    case ${name}_data_tag.${name}_K${i}: {`,
      ...lines.map((line) => `    ${line}`),
      `      return \`${i}: ${shown}, \${p.tag} \${p.tail}\``,
      "    }",
    ]
  })
  const calls = all.flatMap(({ variant, nish, leaves }, i) => {
    const isScalar = leaves[0].nish === ""
    const value = (scalar, j) => nishLiteral(scalar, sent(scalar, i, j))
    return [
      `  const p${i} = new ${name}()`,
      `  p${i}.tail = ${i + 3}`,
      ...(isScalar
        ? [`  const m${i}: ${nish} = ${value(leaves[0].scalar, 0)}`]
        : [
            `  const m${i} = new ${nish}()`,
            ...leaves.map((leaf, j) => `  m${i}${leaf.nish} = ${value(leaf.scalar, j)}`),
          ]),
      `  const d${i}: ${variant} = { tag: ${name}_data_tag.${name}_K${i}, m${i} }`,
      `  put_${name}(p${i}, d${i})`,
      `  const r${i} = echo_${name}(p${i})`,
      `  console.log(\`${name} \${lastTotal()} | \${show_${name}(r${i})} | \${show_${name}(p${i})}\`)`,
      `  console.log(\`${name} \${late_${name}(1, 2, 3, 4, 5, 0.5, p${i}, 6)}\`)`,
    ]
  })
  return [
    `declare function echo_${name}(p: ByValue<${name}>): ByValue<${name}>`,
    `declare function late_${name}(a: i64, b: i64, c: i64, d: i64, e: i64, f: f32, p: ByValue<${name}>, z: i32): f64`,
    `const put_${name} = (p: ${name}, d: ${union}): void => {`,
    "  p.data = d",
    "}",
    `const show_${name} = (p: ${name}): string => {`,
    "  const d = p.data",
    "  switch (d.tag) {",
    ...shows,
    "  }",
    "}",
    `const call_${name} = (): void => {`,
    ...calls,
    "}",
  ]
}

const nishSource = [
  "declare function lastTotal(): f64",
  "declare function pointerAt(n: i64): CPtr",
  "declare function addressOf(p: CPtr): i64",
  ...nishClasses,
  ...shapes.flatMap(nishFunctions),
  "export const main = (): i32 => {",
  ...shapes.map(({ name }) => `  call_${name}()`),
  "  return 0",
  "}\n",
].join("\n")

/** What the program prints when every byte arrives. */
const expected = shapes
  .flatMap((shape) => {
    const all = membersOf(shape)
    const shown = (i, value, tail) =>
      `${i}: ${all[i].leaves.map(({ scalar }, j) => value(scalar, j)).join(" ")}, ${shape.values[i]} ${tail}`
    return all.map(({ leaves }, i) => {
      const total = leaves.reduce((sum, { scalar }, j) => sum + sent(scalar, i, j) * (j + 1), i + 3)
      const next = (i + 1) % all.length
      const back = shown(next, (scalar, j) => VALUES[scalar].js(given(next, j)), 7)
      const after = shown(i, (scalar, j) => sent(scalar, i, j), i + 3)
      return `${shape.name} ${total} | ${back} | ${after}\n${shape.name} ${total + 21.5}\n`
    })
  })
  .join("")

/** The table `tests/suite/abi-conformance.js` holds to clang, of the form `shapes.js` gives its own. */
export const tagged = () => ({
  c: cSource,
  nish: nishSource,
  header: `${header}\n`,
  nishReads: [...nishClasses, importReads].join("\n"),
  importReads,
  cReads,
  // No field is a bitfield: C has no bitfield that is a union, and a tag that is one is not bound.
  reads: Object.fromEntries(
    shapes.map((shape) => [shape.name, fieldsOf(shape).map(() => ({ isBits: false, leafIsBits: false }))])
  ),
  signatures: shapes.flatMap(({ name }) => [{ name: `echo_${name}` }, { name: `late_${name}` }]),
  expected,
})
