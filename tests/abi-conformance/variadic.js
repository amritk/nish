/**
 * WP99 S7: the variadic functions that `tests/suite/abi-conformance.js` calls
 * from C and from Nish, with one list of arguments each, and what a program that
 * passes them right prints.
 *
 * The C reads its arguments by the letters of its first parameter, as `printf`
 * does, so one body serves every row and none is unread.
 */

/**
 * What a variable argument may be: how C declares its own, how Nish does, and
 * the letter that names what the callee reads after C's promotions.
 */
const KINDS = {
  bool: { c: "_Bool", nish: "boolean", read: "i", values: ["true", "false"], shown: ["1", "0"] },
  i8: { c: "signed char", nish: "i8", read: "i", values: ["-5", "7"] },
  u8: { c: "unsigned char", nish: "u8", read: "i", values: ["250", "9"] },
  i16: { c: "short", nish: "i16", read: "i", values: ["-300", "301"] },
  u16: { c: "unsigned short", nish: "u16", read: "i", values: ["65000", "11"] },
  i32: { c: "int", nish: "i32", read: "i", values: ["-70000", "13"] },
  u32: { c: "unsigned", nish: "u32", read: "u", values: ["4000000000", "15"] },
  i64: { c: "long long", nish: "i64", read: "l", values: ["-5000000000", "17"] },
  u64: { c: "unsigned long long", nish: "u64", read: "l", values: ["6000000000", "19"] },
  f64: { c: "double", nish: "f64", read: "d", values: ["0.5", "-2.25"] },
  text: { c: "const char *", nish: "string", read: "s", values: ['"one"', '"two"'], shown: ["one", "two"] },
}

/**
 * The named parameters of each function and the kinds after them. The named ones
 * use registers up first, and the lists run past the eight that the longest
 * convention has, alone and with integers and floats taking turns.
 */
const FUNCTIONS = [
  { name: "none", fixed: [], args: [] },
  ...Object.keys(KINDS).map((kind) => ({ name: `one_${kind}`, fixed: [], args: [kind, kind] })),
  { name: "ints", fixed: ["i32"], args: Array(10).fill("i32") },
  { name: "wides", fixed: ["i64"], args: Array(10).fill("i64") },
  { name: "floats", fixed: ["f64"], args: Array(10).fill("f64") },
  { name: "turns", fixed: ["f64", "i32"], args: Array(8).fill(["f64", "u8", "i64"]).flat() },
  { name: "late", fixed: Array(8).fill("i64"), args: ["i8", "f64", "text", "bool"] },
  { name: "lateFloats", fixed: Array(9).fill("f64"), args: ["f64", "i32", "u64"] },
  { name: "narrowFixed", fixed: ["i8", "u16", "bool"], args: ["i8", "u16", "bool"] },
  { name: "byValue", fixed: ["Pair"], args: ["i32", "f64"] },
  { name: "bigByValue", fixed: ["Big"], args: ["i64", "f64"] },
  { name: "givesPair", fixed: [], args: ["f64", "i32"], result: "Pair" },
  { name: "givesBig", fixed: [], args: ["f64", "i32"], result: "Big" },
]

/** The structs a named parameter or a result has: one in registers on most targets, one in memory on all. */
const STRUCTS = new Map([
  ["Pair", ["i32", "f64"]],
  ["Big", ["i64", "i64", "f64"]],
])

const FIELD_VALUE = ["3", "4", "5.5"]

const isStruct = (type) => STRUCTS.has(type)

/** `n`th value of `kind`, as both languages write it, and as `printf` shows it. */
const literalOf = (kind, n) => KINDS[kind].values[n % 2]
const shownOf = (kind, n) => (KINDS[kind].shown ?? KINDS[kind].values)[n % 2]

const lettersOf = ({ args }) => args.map((kind) => KINDS[kind].read).join("")

const cLiteral = (kind, n) => {
  const suffix = { u32: "u", i64: "LL", u64: "ULL" }[kind] ?? ""
  return `${literalOf(kind, n).replace("true", "1").replace("false", "0")}${suffix}`
}

/** What a function shows of a named parameter it was passed. */
const FIXED_FORMAT = { l: "%lld", d: "%g", i: "%d", u: "%u" }

const cSource = () => {
  const lines = [
    "int printf(const char *, ...);",
    "int fflush(void *);",
    ...[...STRUCTS].map(
      ([name, fields]) =>
        `typedef struct { ${fields.map((kind, i) => `${KINDS[kind].c} f${i};`).join(" ")} } ${name};`
    ),
    "static void show(const char *kinds, __builtin_va_list args) {",
    "  for (; *kinds; kinds++) switch (*kinds) {",
    "    case 'i': printf(\" %d\", __builtin_va_arg(args, int)); break;",
    "    case 'u': printf(\" %u\", __builtin_va_arg(args, unsigned)); break;",
    "    case 'l': printf(\" %lld\", __builtin_va_arg(args, long long)); break;",
    "    case 'd': printf(\" %g\", __builtin_va_arg(args, double)); break;",
    "    case 's': printf(\" %s\", __builtin_va_arg(args, const char *)); break;",
    "  }",
    '  printf("\\n");',
    "  fflush(0);",
    "}",
  ]
  for (const { name, fixed, result } of FUNCTIONS) {
    const params = fixed.map((type, i) => `${KINDS[type]?.c ?? type} p${i}`)
    const last = fixed.length > 0 ? `p${fixed.length - 1}` : "kinds"
    lines.push(
      `${result ?? "int"} v_${name}(${["const char *kinds", ...params].join(", ")}, ...) {`,
      `  printf("${name}");`
    )
    fixed.forEach((type, i) => {
      const parts = isStruct(type)
        ? STRUCTS.get(type).map((kind, f) => [kind, `p${i}.f${f}`])
        : [[type, `p${i}`]]
      for (const [kind, read] of parts) {
        lines.push(`  printf(" ${FIXED_FORMAT[KINDS[kind].read]}", ${read});`)
      }
    })
    lines.push(
      "  __builtin_va_list args;",
      `  __builtin_va_start(args, ${last});`,
      "  show(kinds, args);",
      "  __builtin_va_end(args);",
      result === undefined
        ? "  return 7;"
        : `  ${result} r = {${FIELD_VALUE.slice(0, STRUCTS.get(result).length)}};`,
      ...(result === undefined ? [] : ["  return r;"]),
      "}"
    )
  }
  for (const fn of FUNCTIONS) {
    const locals = [...fn.fixed, ...fn.args].map((type, i) =>
      isStruct(type)
        ? `  ${type} a${i} = {${FIELD_VALUE.slice(0, STRUCTS.get(type).length)}};`
        : `  ${KINDS[type].c} a${i} = ${cLiteral(type, i)};`
    )
    lines.push(
      `void call_${fn.name}(void) {`,
      ...locals,
      `  v_${fn.name}(${[`"${lettersOf(fn)}"`, ...locals.map((_, i) => `a${i}`)].join(", ")});`,
      "}"
    )
  }
  return `${lines.join("\n")}\n`
}

const nishSource = () => {
  const lines = [...STRUCTS].flatMap(([name, fields]) => [
    `declare class ${name} {`,
    ...fields.map((kind, i) => `  f${i}: ${KINDS[kind].nish}`),
    "}",
  ])
  const spelled = (type) => (isStruct(type) ? `ByValue<${type}>` : KINDS[type].nish)
  for (const { name, fixed, result } of FUNCTIONS) {
    const params = [
      "kinds: string",
      ...fixed.map((type, i) => `p${i}: ${spelled(type)}`),
      "...args: CVarArg[]",
    ]
    lines.push(
      `declare function v_${name}(${params.join(", ")}): ${result === undefined ? "i32" : spelled(result)}`
    )
  }
  for (const fn of FUNCTIONS) {
    lines.push(`const call_${fn.name} = (): void => {`)
    const types = [...fn.fixed, ...fn.args]
    types.forEach((type, i) => {
      if (isStruct(type)) {
        lines.push(`  const a${i} = new ${type}()`)
        STRUCTS.get(type).forEach((_, f) => {
          lines.push(`  a${i}.f${f} = ${FIELD_VALUE[f]}`)
        })
      } else {
        lines.push(`  const a${i}: ${KINDS[type].nish} = ${literalOf(type, i)}`)
      }
    })
    lines.push(
      `  const r = v_${fn.name}(${[`"${lettersOf(fn)}"`, ...types.map((_, i) => `a${i}`)].join(", ")})`
    )
    const given = fn.result === undefined ? ["r"] : STRUCTS.get(fn.result).map((_, i) => `r.f${i}`)
    lines.push(`  console.log(\`gave ${given.map((leaf) => `\${${leaf}}`).join(" ")}\`)`, "}")
  }
  lines.push("export const main = (): i32 => {", ...FUNCTIONS.map(({ name }) => `  call_${name}()`))
  lines.push("  return 0", "}")
  return `${lines.join("\n")}\n`
}

const expected = () =>
  FUNCTIONS.map(({ name, fixed, args, result }) => {
    const passed = fixed.flatMap((type, i) =>
      isStruct(type) ? FIELD_VALUE.slice(0, STRUCTS.get(type).length) : [shownOf(type, i)]
    )
    const variable = args.map((kind, i) => shownOf(kind, fixed.length + i))
    const gave = result === undefined ? ["7"] : FIELD_VALUE.slice(0, STRUCTS.get(result).length)
    return `${[name, ...passed, ...variable].join(" ")}\ngave ${gave.join(" ")}\n`
  }).join("")

/** The two programs, what the Nish one prints, and the C names both call. */
export const variadic = () => ({
  c: cSource(),
  nish: nishSource(),
  expected: expected(),
  names: FUNCTIONS.map(({ name }) => `v_${name}`),
})
