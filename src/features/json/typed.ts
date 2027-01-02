// Typed JSON: which calls of `nish/json-typed` the compiler writes the code
// for, which classes it can write it for, and what that code calls.
//
// `jsonDecode<T>(d, out)` and `jsonEncode<T>(w, value)` are generic templates
// in `std/json-typed.ts` whose bodies are what Node runs. Natively every call
// is lowered in place, in the module that makes it, to code written from the
// fields of the class `T` is bound to (`src/features/json/emit.ts`). This module is the
// checker's half and the half the attribute pass shares:
//
//   - `jsonRouteRole` marks the two templates' instantiations, as
//     `mapIntrinsicRole` marks `nish/map`'s; an instantiation is never
//     defined or declared anywhere, because no call reaches it;
//   - `jsonRefusal` is the rule a call is checked against, over every class
//     the route reaches: `T` itself, a nested class, an array's element and a
//     `| null` field's class alike, so the rule covers each way in;
//   - `noteJsonOptions` and `checkJsonOptions` read a class's
//     `static readonly json = { rename: { ... }, optional: [ ... ],
//     presence: { ... } }` once its fields are collected, and write what it
//     says into each field (`FieldInfo.wireName`, `jsonOptional`,
//     `jsonPresence`, `jsonOffWire`), which is all the emitter reads;
//   - `jsonRouteCallees` is everything the written code calls, which the
//     attribute pass counts as the instance's callees (`markJsonRoute`) and
//     the checker declares in the calling module (`noteJsonRoute` in
//     `src/checker/generics.ts`).
//
// docs/LANGUAGE.md, "Typed JSON", is the rule in prose.

import {
  CheckedProgram,
  FieldInfo,
  FunctionSig,
  JSON_DECODE,
  JSON_DECODE_TABLE,
  JSON_DECODE_UNION,
  JSON_ENCODE,
  JSON_NONE,
  JsonConstraint,
  STRUCT_CLASS,
  StructInfo,
  StructInstantiation,
  TemplateInfo,
} from "../../checker/program"
import { StringMap, StringSet } from "../../support/map"
import { CheckContext } from "../../checker/context"
import { StringBuilder, jsonQuote } from "../../support/strings"
import { withoutSeparators } from "../../syntax/lexer"
import { parseIntegerLiteral } from "../../checker/constants"
import { JSON_CONSTRAINTS_SPECIFIER } from "../../checker/std-modules"
import { regexCompile } from "nish/regex"
import { jsonFormatId } from "nish/json-format"
import {
  FLAG_COMPUTED,
  FLAG_DEFINITE,
  FLAG_OPTIONAL,
  FLAG_READONLY,
  FLAG_STATIC,
  Node,
  NodeKind,
} from "../../syntax/nodes"
import { T_BOOL, T_F64, T_I32, T_I64, T_STRING, T_U32, T_U64, TypeTable } from "../../checker/types"

/** A value that is one scalar: an integer, an `f64`, a `boolean` or a `string`. */
export const JSON_FIELD_SCALAR: i32 = 1
/** An object of a class. */
export const JSON_FIELD_CLASS: i32 = 2
/** An array of scalars or strings. */
export const JSON_FIELD_ARRAY: i32 = 3
/** An array of objects of a class. */
export const JSON_FIELD_CLASS_ARRAY: i32 = 4
/** A value of a numeric `enum`: its number, and only a member's. */
export const JSON_FIELD_ENUM: i32 = 5
/** An array of values of a numeric `enum`. */
export const JSON_FIELD_ENUM_ARRAY: i32 = 6
/** A `Map<string, V>`: a JSON object whose keys are the map's and whose values are each a `V`. */
export const JSON_FIELD_MAP: i32 = 7
/** A tagged union of classes: an object whose tag picks the variant. */
export const JSON_FIELD_UNION: i32 = 8
/** An array of a tagged union's values. */
export const JSON_FIELD_UNION_ARRAY: i32 = 9
/** A variant's tag, an enum member type: its string on the wire, and only its own. */
export const JSON_FIELD_TAG: i32 = 10

/**
 * One value as the written code reads and writes it: a field of a class, or
 * the value type of a `Map` field, which has no field of its own.
 */
export class JsonField {
  // Declared widest first, so no padding falls between two fields; only the
  // tail after `nullable` pads the object to its pointers' alignment.
  /** The field, or `null` for a `Map`'s value. */
  field: FieldInfo | null
  /** The class of an object or of an array's element; `null` otherwise. */
  cls: StructInfo | null
  /** The `Map` instance of a map value; `null` otherwise. */
  map: StructInfo | null
  /** What a map holds; `null` for every other kind. */
  value: JsonField | null
  /** The union's variants, in `TypeTable.variantsOf`'s order; empty for every other kind. */
  variants: StructInfo[]
  /** The value's type, `| null` included. */
  type: i32
  /** One of the `JSON_FIELD_*` kinds. */
  kind: i32
  /** The scalar type of a scalar or of an array's element; `0` otherwise. */
  scalar: i32
  /** The enum of an enum value or of an array's element; `0` otherwise. */
  enumType: i32
  /** The union of a union value or of an array's element, `| null` stripped; `-1` otherwise. */
  union: i32
  /** Whether the type is `| null`. */
  nullable: boolean

  constructor(field: FieldInfo | null, type: i32, kind: i32, nullable: boolean) {
    this.field = field
    this.type = type
    this.kind = kind
    this.nullable = nullable
    this.scalar = 0
    this.cls = null
    this.enumType = 0
    this.map = null
    this.value = null
    this.union = -1
    this.variants = []
  }
}

// ---- The class's options ------------------------------------------------------------------

/** The name of the `static readonly` member that holds a class's typed JSON options. */
export const JSON_OPTIONS: string = "json"

/**
 * The class's `static readonly json`, kept for `checkJsonOptions`, which
 * reads it once every field is collected. It is not a field and has no slot:
 * the class's layout is what it would be without it.
 */
export const noteJsonOptions = (ctx: CheckContext, owner: StructInfo, decl: Node): void => {
  if (owner.jsonOptions !== null) {
    ctx.error(decl.children[0], `Duplicate member \`${JSON_OPTIONS}\` in class \`${owner.name}\``)
    return
  }
  owner.jsonOptions = decl
}

/**
 * NL2492's sentence, for options written in a shape the compiler does not
 * read: shared by `checkJsonOptions` and the pass 1 sweep, which refuses
 * them on a generic class whether or not anything instantiates it.
 */
export const jsonOptionsShapeMessage = (shown: string): string =>
  // The words after the class's name are NL2492's.
  `\`static\` member \`${JSON_OPTIONS}\` of class \`${shown}\` is written \`static readonly json = { ... }\`, ` +
  "with no type annotation, in a class that is not generic: it holds the class's typed JSON options and is not a field"

/** A string written as a literal: `"a"`, or a template with no holes. */
const jsonIsStringLiteral = (node: Node): boolean =>
  node.kind === NodeKind.String || (node.kind === NodeKind.Template && node.children.length <= 1)

/** The text of a string literal `jsonIsStringLiteral` accepted. */
const jsonStringLiteral = (node: Node): string => {
  if (node.kind === NodeKind.String) {
    return node.text
  }
  return node.children.length > 0 ? node.children[0].text : ""
}

/**
 * Whether the bytes of `s` are well-formed UTF-8, as the tokenizer holds every
 * key to: no stray continuation byte, no overlong form, no surrogate (a lone
 * `"\ud800"` in the source is stored as its three bytes) and nothing past
 * U+10FFFF.
 */
export const jsonIsUtf8 = (s: string): boolean => {
  const n = s.length
  let i = 0
  while (i < n) {
    const b = toI32(s.charCodeAt(i))
    let more = 0
    let lo = 128
    let hi = 191
    if (b < 128) {
      more = 0
    } else if (b >= 194 && b <= 223) {
      more = 1
    } else if (b >= 224 && b <= 239) {
      more = 2
      if (b === 224) {
        lo = 160
      } else if (b === 237) {
        hi = 159
      }
    } else if (b >= 240 && b <= 244) {
      more = 3
      if (b === 240) {
        lo = 144
      } else if (b === 244) {
        hi = 143
      }
    } else {
      return false
    }
    i = i + 1
    while (more > 0) {
      if (i >= n) {
        return false
      }
      const c = toI32(s.charCodeAt(i))
      if (c < lo || c > hi) {
        return false
      }
      lo = 128
      hi = 191
      more = more - 1
      i = i + 1
    }
  }
  return true
}

/** Any other literal: a number, `true`, `false`, `null`, an object or an array. */
const jsonIsOtherLiteral = (node: Node): boolean =>
  node.kind === NodeKind.Number ||
  node.kind === NodeKind.True ||
  node.kind === NodeKind.False ||
  node.kind === NodeKind.Null ||
  node.kind === NodeKind.Object ||
  node.kind === NodeKind.Array ||
  (node.kind === NodeKind.Unary && node.children.length > 0 && node.children[0].kind === NodeKind.Number)

/** `where` in the class's options is not written as the literal it must be. */
const jsonNotLiteral = (ctx: CheckContext, info: StructInfo, node: Node, where: string): void => {
  // The words after `where` are NL2493's in `src/diagnostics/codes.ts`.
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`${where} is not written as a literal: typed JSON reads a class's options from its text when it writes the class's code, ` +
      "so `json` is an object literal, `rename` an object literal of string literals and `optional` an array literal of string literals, " +
      "and `presence` an object literal of string literals"
  )
}

/** A `...x` among the options or inside `rename` or `presence`: the options are read from the text alone. */
const jsonSpread = (ctx: CheckContext, info: StructInfo, node: Node, where: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`${where} spreads another value into the typed JSON options: ` +
      "typed JSON reads a class's options from its text, where a spread names nothing it can see, " +
      "so write each option out by name"
  )
}

/** The field `name` of `info` that an option names, or `null`, reported as not one of its fields. */
const jsonOptionField = (
  ctx: CheckContext,
  info: StructInfo,
  node: Node,
  option: string,
  name: string
): FieldInfo | null => {
  const field = info.field(name)
  if (field === null) {
    // The words after the class's name are NL2495's.
    ctx.error(
      node,
      `\`${info.name}.${JSON_OPTIONS}\` names \`${name}\` in \`${option}\`, which is not a field of \`${info.name}\`: ` +
        "an option names one of the class's own fields, spelled as it is declared"
    )
  }
  return field
}

/** Two options name one field, or two fields would share a key: NL2497's words after the detail. */
const jsonDuplicate = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\` ${detail}: each field is renamed and made optional at most once, ` +
      "and no two fields share a key on the wire"
  )
}

/** `rename: { field: "key", ... }`: each field's key on the wire. */
const jsonReadRename = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (value.kind !== NodeKind.Object) {
    jsonNotLiteral(ctx, info, value, "'s `rename`")
    return
  }
  const renamed = new StringSet()
  for (const prop of value.children) {
    if (ctx.errored) {
      return
    }
    if (prop.kind === NodeKind.Spread) {
      jsonSpread(ctx, info, prop, "'s `rename`")
      return
    }
    // A computed key was refused by Phase 0 (NL1041).
    if (prop.kind !== NodeKind.Property || (prop.flags & FLAG_COMPUTED) !== 0 || prop.children.length === 0) {
      continue
    }
    const to = prop.children[0]
    const field = jsonOptionField(ctx, info, prop, "rename", prop.text)
    if (field === null) {
      return
    }
    if (!renamed.add(field.name)) {
      jsonDuplicate(ctx, info, prop, `renames \`${field.name}\` twice`)
      return
    }
    if (jsonIsStringLiteral(to) && !jsonIsUtf8(jsonStringLiteral(to))) {
      // The words after the field's name are NL2499's.
      ctx.error(
        to,
        `\`${info.name}.${JSON_OPTIONS}\` renames \`${field.name}\` to a key that is not valid UTF-8: ` +
          "the decoder reads every key as UTF-8 and refuses a lone surrogate, so no input could give it"
      )
    } else if (jsonIsStringLiteral(to)) {
      field.wireName = jsonStringLiteral(to)
    } else if (jsonIsOtherLiteral(to)) {
      // The words after the field's name are NL2496's.
      ctx.error(
        to,
        `\`${info.name}.${JSON_OPTIONS}\` renames \`${field.name}\` to a value that is not a string: ` +
          "a field's key on the wire is a string literal"
      )
    } else {
      jsonNotLiteral(ctx, info, to, `'s \`rename.${field.name}\``)
    }
  }
}

/** `optional: ["field", ...]`: the fields a missing key sets to their default. */
const jsonReadOptional = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (value.kind !== NodeKind.Array) {
    jsonNotLiteral(ctx, info, value, "'s `optional`")
    return
  }
  for (const element of value.children) {
    if (ctx.errored) {
      return
    }
    if (!jsonIsStringLiteral(element)) {
      jsonNotLiteral(ctx, info, element, "'s `optional`")
      return
    }
    const field = jsonOptionField(ctx, info, element, "optional", jsonStringLiteral(element))
    if (field === null) {
      return
    }
    if (field.jsonOptional) {
      jsonDuplicate(ctx, info, element, `makes \`${field.name}\` optional twice`)
      return
    }
    if (field.initializer === null) {
      const assigned = jsonCtorAssignment(info.decl, field.name)
      if (assigned === null) {
        // The words after the field's name are NL2498's.
        ctx.error(
          element,
          `\`${info.name}.${JSON_OPTIONS}\` makes \`${field.name}\` optional, and the field has no default: ` +
            "a missing optional key sets its field to its default, a literal initializer or the " +
            "`[]`, `new Map()` or `new C()` its constructor assigns"
        )
        return
      }
      if (assigned.kind !== NodeKind.Binary) {
        jsonBadDefault(ctx, info, field, element, "assigns it more than once, or under a condition")
        return
      }
    }
    field.jsonOptional = true
  }
}

/**
 * The one statement of `cls`'s constructor that assigns its field `name`:
 * a top-level `this.name = value`, as a `NodeKind.Binary`. `null` when nothing
 * assigns it (or there is no constructor), and the constructor's declaration
 * when it is assigned more than once or inside another statement, which a
 * reset in place cannot stand for.
 */
const jsonCtorAssignment = (cls: Node, name: string): Node | null => {
  for (const member of cls.children[3].children) {
    if (member.kind !== NodeKind.Constructor) {
      continue
    }
    const hits: Node[] = []
    jsonAssignmentsTo(member.children[1], name, hits)
    if (hits.length === 0) {
      return null
    }
    for (const stmt of member.children[1].children) {
      if (hits.length === 1 && stmt.kind === NodeKind.ExprStmt && stmt.children[0] === hits[0]) {
        return hits[0]
      }
    }
    return member
  }
  return null
}

/** Every `this.name = value` under `node`, into `out`. */
const jsonAssignmentsTo = (node: Node, name: string, out: Node[]): void => {
  if (jsonIsFieldAssignment(node) && node.children[0].text === name) {
    out.push(node)
  }
  for (const child of node.children) {
    jsonAssignmentsTo(child, name, out)
  }
}

/** Whether `node` is `this.f = value`, for any field `f`. */
const jsonIsFieldAssignment = (node: Node): boolean =>
  node.kind === NodeKind.Binary &&
  node.text === "=" &&
  node.children[0].kind === NodeKind.Member &&
  node.children[0].children[0].kind === NodeKind.This

/** An optional field whose constructor's assignment is not a default: the words after the detail are NL2883's. */
const jsonBadDefault = (
  ctx: CheckContext,
  info: StructInfo,
  field: FieldInfo,
  node: Node,
  detail: string
): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\` makes \`${field.name}\` optional, and its constructor ${detail}: ` +
      "a field with no initializer has the default its constructor assigns once, unconditionally, " +
      "as `[]`, `new Map()` or `new C()` with no arguments"
  )
}

/**
 * Hold every optional field with no initializer of the module's typed JSON
 * classes to its default, once every class is collected: the `[]`,
 * `new Map()` or `new C()` its constructor assigns must be what a missing key
 * can reset the field to in place, with nothing allocated (`src/features/json/emit.ts`,
 * `emitJsonReset`).
 */
const checkJsonDefaults = (ctx: CheckContext, info: StructInfo): void => {
  for (const field of info.fields) {
    if (!field.jsonOptional || ctx.errored) {
      continue
    }
    if (field.initializer !== null) {
      field.jsonNoRow = jsonNoRowDefault(ctx, field)
      continue
    }
    const assigned = jsonCtorAssignment(info.decl, field.name)
    if (assigned === null || assigned.kind !== NodeKind.Binary) {
      continue
    }
    const value = assigned.children[1]
    // A statement besides the assignments (`this.xs.push(1)`) would give a
    // new object a default the reset does not restore.
    if (jsonCtorOnlyDefaults(info) !== "") {
      jsonBadDefault(ctx, info, field, value, "does more than assign defaults")
      continue
    }
    const path: string[] = []
    const problem = jsonDefaultProblem(ctx, field.type, value, path, false)
    if (problem === JSON_NOT_DEFAULT) {
      jsonBadDefault(
        ctx,
        info,
        field,
        value,
        "assigns it something other than `[]`, `new Map()` or a `new` of its class"
      )
    } else if (problem !== "") {
      // The words after the detail are NL2884's.
      ctx.error(
        value,
        `\`${info.name}.${JSON_OPTIONS}\` makes \`${field.name}\` optional, and its default cannot be reset in place: ${problem}: ` +
          "a missing optional key resets the field's object to what a new one holds, " +
          "so its class takes no constructor arguments and every field it has gets a default"
      )
    }
  }
}

/** The class `value`, a `new C(...)` the module being checked wrote, builds; null when `C` names none. */
const jsonClassBuilt = (ctx: CheckContext, value: Node): StructInfo | null =>
  ctx.program.struct(value.children[0].text)

/**
 * Why a JSON table cannot write the `new C(...)` an optional field is
 * initialized with, or `""` when it can. `jsonDecode` calls the constructor for
 * a missing key. A table holds no object, so it writes the record from `C`'s own
 * defaults, and those say what the object is only when nothing is passed in.
 */
const jsonNoRowDefault = (ctx: CheckContext, field: FieldInfo): string => {
  const init = field.initializer
  if (init === null || init.kind !== NodeKind.New || init.children[0].kind !== NodeKind.Ident) {
    return ""
  }
  if (init.children[2].children.length > 0) {
    return `\`new ${init.children[0].text}(...)\` is given arguments`
  }
  // A name that is no class is refused where the initializer is checked.
  const made = jsonClassBuilt(ctx, init)
  if (made === null) {
    return ""
  }
  const path: string[] = []
  return jsonResetProblem(ctx, made, path, true)
}

/** `jsonDefaultProblem`'s answer for a value that is no default of the field's type. */
const JSON_NOT_DEFAULT: string = "-"

/**
 * Why `value`, the default of a field of type `type`, cannot be reset in
 * place: `""` when it can, `JSON_NOT_DEFAULT` when it is not `[]` of an array
 * type, `new Map()` of a `Map` type or `new C()` of the class `type` is, and
 * otherwise the class's reason. `path` is the classes being reset around it.
 */
const jsonDefaultProblem = (
  ctx: CheckContext,
  type: i32,
  value: Node,
  path: string[],
  rawToo: boolean
): string => {
  if (value.kind === NodeKind.Array) {
    return value.children.length === 0 && ctx.table.isArray(type) && !ctx.table.isNullable(type)
      ? ""
      : JSON_NOT_DEFAULT
  }
  if (
    value.kind !== NodeKind.New ||
    value.children[2].children.length > 0 ||
    value.children[0].kind !== NodeKind.Ident
  ) {
    return JSON_NOT_DEFAULT
  }
  if (value.children[0].text === "Map") {
    return jsonMapOf(ctx.program, ctx.table, type) !== null ? "" : JSON_NOT_DEFAULT
  }
  const made = jsonClassBuilt(ctx, value)
  if (made === null || made.type !== type || value.children[1].children.length > 0) {
    return JSON_NOT_DEFAULT
  }
  return jsonResetProblem(ctx, made, path, rawToo)
}

/**
 * Why an object of `cls` cannot be reset in place to what a new one holds,
 * or `""` when it can: `JsonNumber`, or a plain class whose constructor takes
 * no arguments and only assigns defaults, and whose every field has one, a
 * literal initializer or a default `jsonDefaultProblem` accepts.
 *
 * `rawToo` is a table's answer: it resets no object, and writes a new
 * `JsonRaw`'s `null` as the text it is.
 */
const jsonResetProblem = (ctx: CheckContext, cls: StructInfo, path: string[], rawToo: boolean): string => {
  if (cls.jsonNumber || (rawToo && cls.jsonRaw)) {
    return ""
  }
  for (const outer of path) {
    if (outer === cls.symbol) {
      return `a new \`${cls.name}\` builds another`
    }
  }
  if (
    cls.kind !== STRUCT_CLASS ||
    cls.instance !== null ||
    cls.handle ||
    cls.layout ||
    cls.jsonRaw ||
    cls.atomic
  ) {
    return `\`${cls.name}\` is not a plain class`
  }
  const ctor: FunctionSig | null = cls.ctor
  if (ctor !== null && ctor.decl.children[0].children.length > 0) {
    return `\`${cls.name}\`'s constructor takes arguments`
  }
  path.push(cls.symbol)
  let problem = jsonCtorOnlyDefaults(cls)
  for (const field of cls.fields) {
    if (problem !== "") {
      break
    }
    const init = field.initializer
    if (init !== null && init.kind !== NodeKind.Array && init.kind !== NodeKind.New) {
      continue
    }
    // A field no constructor assigns is refused by the class rule already,
    // and one assigned twice or in another statement by `jsonCtorOnlyDefaults`.
    const assigned: Node | null = init ?? jsonCtorAssignment(cls.decl, field.name)
    if (assigned !== null) {
      const value = assigned.kind === NodeKind.Binary ? assigned.children[1] : assigned
      problem = jsonDefaultProblem(ctx, field.type, value, path, rawToo)
      if (problem === JSON_NOT_DEFAULT) {
        problem = `\`${cls.name}.${field.name}\`'s default is not \`[]\`, \`new Map()\` or a \`new\` with no arguments in a field that is not \`| null\``
      }
    }
  }
  path.pop()
  return problem
}

/**
 * Why `cls`'s constructor does more than assign defaults, or `""`: each of
 * its statements must be `this.f = value` for a field with no initializer,
 * and no field is assigned twice, so resetting each field is the whole of
 * what a new object holds.
 */
const jsonCtorOnlyDefaults = (cls: StructInfo): string => {
  for (const member of cls.decl.children[3].children) {
    if (member.kind !== NodeKind.Constructor) {
      continue
    }
    const seen = new StringSet()
    for (const stmt of member.children[1].children) {
      const expr = stmt.kind === NodeKind.ExprStmt ? stmt.children[0] : stmt
      const field: FieldInfo | null = jsonIsFieldAssignment(expr) ? cls.field(expr.children[0].text) : null
      if (field === null || field.initializer !== null || !seen.add(field.name)) {
        return `\`${cls.name}\`'s constructor does more than assign defaults`
      }
    }
  }
  return ""
}

/** A presence field misused: NL2592's words after the detail. */
const jsonPresenceMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`presence\` ${detail}: a presence field is a \`boolean\` that is not \`readonly\` ` +
      "and records whether one other field's key was given; it is off the wire, so no option renames it, makes it optional or records it"
  )
}

/**
 * The presence misuse of a flag that is not a `boolean` field one may set:
 * `why` says what it is, and an empty one names its type. It is a function of
 * its own because it returns nothing, so the type's name it makes is released
 * when it returns rather than kept for every pass of the caller's loop.
 */
const jsonPresenceFlagIs = (
  ctx: CheckContext,
  info: StructInfo,
  to: Node,
  field: FieldInfo,
  flag: FieldInfo,
  why: string
): void => {
  const what = why.length > 0 ? why : `\`${ctx.table.typeName(flag.type)}\``
  jsonPresenceMisuse(ctx, info, to, `gives \`${field.name}\` the field \`${flag.name}\`, which is ${what}`)
}

/**
 * `presence: { field: "hasField", ... }`: for each field, the `boolean` field
 * a decoding sets to whether its key was given. The presence field leaves the
 * wire: neither route reads or writes it.
 */
const jsonReadPresence = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (value.kind !== NodeKind.Object) {
    jsonNotLiteral(ctx, info, value, "'s `presence`")
    return
  }
  for (const prop of value.children) {
    if (ctx.errored) {
      return
    }
    if (prop.kind === NodeKind.Spread) {
      jsonSpread(ctx, info, prop, "'s `presence`")
      return
    }
    // A computed key was refused by Phase 0 (NL1041).
    if (prop.kind !== NodeKind.Property || (prop.flags & FLAG_COMPUTED) !== 0 || prop.children.length === 0) {
      continue
    }
    const to = prop.children[0]
    if (!jsonIsStringLiteral(to)) {
      jsonNotLiteral(ctx, info, to, `'s \`presence.${prop.text}\``)
      return
    }
    const field = jsonOptionField(ctx, info, prop, "presence", prop.text)
    if (field === null) {
      return
    }
    const flag = jsonOptionField(ctx, info, to, "presence", jsonStringLiteral(to))
    if (flag === null) {
      return
    }
    if (field.jsonPresence !== null) {
      jsonPresenceMisuse(ctx, info, prop, `records \`${field.name}\` twice`)
      return
    }
    if (flag === field) {
      jsonPresenceMisuse(ctx, info, to, `gives \`${field.name}\` itself as its presence field`)
      return
    }
    if (flag.jsonOffWire) {
      jsonPresenceMisuse(ctx, info, to, `gives \`${flag.name}\` to two fields`)
      return
    }
    if (field.jsonOffWire) {
      jsonPresenceMisuse(ctx, info, prop, `records \`${field.name}\`, which is a presence field`)
      return
    }
    if (flag.jsonPresence !== null) {
      jsonPresenceFlagIs(ctx, info, to, field, flag, "recorded by a presence field of its own")
      return
    }
    if (flag.type !== T_BOOL) {
      jsonPresenceFlagIs(ctx, info, to, field, flag, "")
      return
    }
    if (flag.readonly) {
      jsonPresenceFlagIs(ctx, info, to, field, flag, "`readonly`")
      return
    }
    field.jsonPresence = flag
    flag.jsonOffWire = true
  }
}

/** Whether the enum member type `member` tags a variant of some union the program declares. */
const jsonIsUnionTag = (table: TypeTable, member: i32): boolean => {
  for (const tags of table.unionTags) {
    if (tags.indexOf(member) >= 0) {
      return true
    }
  }
  return false
}

/** Whether `info` has a field whose type is one enum member: a tag, which makes it a union's variant. */
const jsonHasTag = (table: TypeTable, info: StructInfo): boolean => {
  for (const field of info.fields) {
    if (table.isEnumMemberType(field.type)) {
      return true
    }
  }
  return false
}

/** `tag: "wire"`: the string a union's variant writes its tag as, in place of its enum member's name. */
const jsonReadTag = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (!jsonIsStringLiteral(value)) {
    // The words after the class's name are NL2722's.
    ctx.error(
      value,
      `\`${info.name}.${JSON_OPTIONS}\`'s \`tag\` is not a string literal: ` +
        "a variant's tag is written on the wire as a string, and typed JSON reads which one from the class's text"
    )
    return
  }
  const wire = jsonStringLiteral(value)
  if (!jsonIsUtf8(wire)) {
    // The words after `tag` are NL2499's.
    ctx.error(
      value,
      `\`${info.name}.${JSON_OPTIONS}\` sets \`tag\` to a key that is not valid UTF-8: ` +
        "the decoder reads every key as UTF-8 and refuses a lone surrogate, so no input could give it"
    )
    return
  }
  if (!jsonHasTag(ctx.table, info)) {
    // The words after the class's name are NL2724's.
    ctx.error(
      value,
      `\`${info.name}.${JSON_OPTIONS}\` gives a \`tag\`, and \`${info.name}\` has no field whose type is one enum member: ` +
        "`tag` is the string a tagged union's variant writes its tag as, so only a variant gives one"
    )
    return
  }
  info.jsonTag = wire
}

/** `unwrap` misused: NL2863's words after the detail. */
const jsonUnwrapMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`unwrap\` ${detail}: an unwrapped variant is read and written as one field's value alone, ` +
      "so `unwrap` names, as a string literal, the one field a class has besides its tag, and the class gives no other option"
  )
}

/** A `ref` option misused: NL2867's words after the detail. */
const jsonRefMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`ref\` ${detail}: \`ref: true\` reads the key \`$ref\` into the class's field \`ref\`, ` +
      "a `string | null` with an initializer that no other option renames, makes optional or makes a presence field"
  )
}

/**
 * `unwrap: "field"`: the union's variant `info` is read and written as the
 * value of `field` alone, and picked by that value's JSON kind, not by a tag
 * key. Its other field is its tag, which stays off the wire.
 */
const jsonReadUnwrap = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (!jsonIsStringLiteral(value)) {
    jsonUnwrapMisuse(ctx, info, value, "is not a string literal")
    return
  }
  const name = jsonStringLiteral(value)
  const field = jsonOptionField(ctx, info, value, "unwrap", name)
  if (field === null) {
    return
  }
  if (ctx.table.isEnumMemberType(field.type) || !jsonHasTag(ctx.table, info)) {
    jsonUnwrapMisuse(
      ctx,
      info,
      value,
      `names \`${name}\`, and \`${info.name}\` has no other field whose type is one enum member`
    )
    return
  }
  for (const other of info.fields) {
    if (other !== field && !ctx.table.isEnumMemberType(other.type)) {
      jsonUnwrapMisuse(
        ctx,
        info,
        value,
        `names \`${name}\`, and \`${info.name}\` has another field, \`${other.name}\``
      )
      return
    }
  }
  info.jsonUnwrap = name
}

/**
 * `ref: true`: the field `ref` is read from the key `$ref`, and a missing one
 * leaves it `null`, so `jsonResolveRef` can follow it after the decode. It
 * only sets the field's key and makes it optional, which the decoder already
 * reads, so a class without it compiles to the code it did before.
 */
const jsonReadRef = (ctx: CheckContext, info: StructInfo, prop: Node): void => {
  const value = prop.children[0]
  if (value.kind === NodeKind.False) {
    return
  }
  if (value.kind !== NodeKind.True) {
    jsonRefMisuse(ctx, info, value, "is not `true` or `false`")
    return
  }
  const field = info.field("ref")
  if (field === null) {
    jsonRefMisuse(ctx, info, prop, `is \`true\`, and \`${info.name}\` has no field \`ref\``)
    return
  }
  const type = field.type
  if (!ctx.table.isNullable(type) || ctx.table.stripNull(type) !== T_STRING) {
    jsonRefMisuse(ctx, info, prop, `is \`true\`, and the field \`ref\` is a \`${ctx.table.typeName(type)}\``)
    return
  }
  if (field.initializer === null) {
    jsonRefMisuse(ctx, info, prop, "is `true`, and the field `ref` has no initializer")
    return
  }
  field.jsonRef = true
}

/** `jsonUnknownPolicy`'s answers: the decoder's `ignoreUnknown` decides, the class ignores, the class refuses. */
export enum JsonUnknown {
  Decoder = 0,
  Ignore = 1,
  Error = 2,
}

/** What an `unknown` option's value says, `JsonUnknown.Decoder` for anything but the two literals. */
const jsonUnknownValue = (value: Node): JsonUnknown => {
  if (!jsonIsStringLiteral(value)) {
    return JsonUnknown.Decoder
  }
  const text = jsonStringLiteral(value)
  if (text === "ignore") {
    return JsonUnknown.Ignore
  }
  return text === "error" ? JsonUnknown.Error : JsonUnknown.Decoder
}

/**
 * What a key `info` does not declare does to its decode: the class's own
 * `unknown: "ignore" | "error"`, read again from its checked options, or
 * `JsonUnknown.Decoder` when it gives none and the decoder's
 * `ignoreUnknown` decides. Read by `src/features/json/emit.ts`, per class, so a nested
 * class's option holds inside an outer class's decode.
 */
export const jsonUnknownPolicy = (info: StructInfo): JsonUnknown => {
  const decl = info.jsonOptions
  if (decl === null || decl.children.length < 3 || decl.children[2].kind !== NodeKind.Object) {
    return JsonUnknown.Decoder
  }
  for (const prop of decl.children[2].children) {
    if (
      prop.kind === NodeKind.Property &&
      (prop.flags & FLAG_COMPUTED) === 0 &&
      prop.text === "unknown" &&
      prop.children.length > 0
    ) {
      return jsonUnknownValue(prop.children[0])
    }
  }
  return JsonUnknown.Decoder
}

/** An `unknown` option misused: NL2885's words after the detail. */
const jsonUnknownMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`unknown\` ${detail}: \`unknown\` is \`"ignore"\`, which skips a key the class ` +
      'does not declare, or `"error"`, which refuses it, and a class whose `rest` keeps those keys takes neither'
  )
}

/** A `rest` option misused: NL2873's words after the detail. */
const jsonRestMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`rest\` ${detail}: \`rest\` names, as a string literal, a field typed ` +
      "`Map<string, JsonRaw>` that keeps every key the class does not declare, and no other option names it"
  )
}

/**
 * `rest: "field"`: `field`, a `Map<string, JsonRaw>`, keeps every key of the
 * object that the class does not declare, its value's text verbatim, and an
 * encoding writes them back after the declared fields. Whether another option
 * names it is read once every option is.
 */
const jsonReadRest = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (!jsonIsStringLiteral(value)) {
    jsonRestMisuse(ctx, info, value, "is not a string literal")
    return
  }
  const name = jsonStringLiteral(value)
  const field = jsonOptionField(ctx, info, value, "rest", name)
  if (field === null) {
    return
  }
  info.jsonRest = name
  info.jsonRestNode = value
}

/** A `coerce` option misused: NL2901's words after the detail. */
const jsonCoerceMisuse = (ctx: CheckContext, info: StructInfo, node: Node, detail: string): void => {
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\`'s \`coerce\` ${detail}: \`coerce: true\` makes a decode into the class answer OK, ` +
      "a value it cannot read losslessly taking its field's default and an unknown key skipped, so the option is `true` or `false` and the class gives no `unknown`"
  )
}

/**
 * `coerce: true`: a decode into the class converts what it can losslessly
 * and gives every other field its default, recording each repair; the class's
 * fields' defaults are checked by `checkJsonCoerceDefaults`.
 */
const jsonReadCoerce = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (value.kind !== NodeKind.True && value.kind !== NodeKind.False) {
    jsonCoerceMisuse(ctx, info, value, "is not `true` or `false`")
    return
  }
  info.jsonCoerce = value.kind === NodeKind.True
}

/**
 * Why `field` of a `coerce` class has no default a coerced decode can give it,
 * or `""`: a `| null` field gets its literal initializer or `null`, an array
 * no elements and a `Map` no keys; a scalar, `string` or enum field needs an
 * initializer, a class field one that resets in place, and a union is a `| null`
 * field of its own, never an array's element or a `Map`'s value.
 */
const jsonCoerceDefaultProblem = (ctx: CheckContext, info: StructInfo, field: FieldInfo): string => {
  const f = jsonFieldOf(ctx.program, ctx.table, field)
  if (f === null) {
    return ""
  }
  // A union is coerced only as a `| null` field of its own: an array of one,
  // a `Map` of one and `U[] | null` have no repair for a value no variant reads.
  const value = f.value
  const mapUnion = value !== null && value.union >= 0
  if ((f.union >= 0 || mapUnion) && !(f.kind === JSON_FIELD_UNION && f.nullable)) {
    return f.kind === JSON_FIELD_UNION
      ? `\`${info.name}.${field.name}\` is a union that is not \`| null\``
      : `\`${info.name}.${field.name}\` holds a union not as a \`| null\` field of its own`
  }
  if (f.nullable || f.kind === JSON_FIELD_TAG || f.map !== null) {
    return ""
  }
  const init = field.initializer
  const literal = init !== null && init.kind !== NodeKind.Array && init.kind !== NodeKind.New
  if (f.kind === JSON_FIELD_SCALAR || f.kind === JSON_FIELD_ENUM) {
    return literal
      ? ""
      : `\`${info.name}.${field.name}\` is \`${ctx.table.typeName(field.type)}\` with no initializer`
  }
  const cls = f.cls
  if (f.kind === JSON_FIELD_CLASS && cls !== null) {
    const path: string[] = [info.name]
    const problem = jsonResetProblem(ctx, cls, path, false)
    return problem === ""
      ? ""
      : `\`${info.name}.${field.name}\`'s object cannot be reset in place: ${problem}`
  }
  return ""
}

/** Refuse a field of the `coerce` class `info` that has no default: NL2902's words after the detail. */
const checkJsonCoerceDefaults = (ctx: CheckContext, info: StructInfo): void => {
  for (const field of info.fields) {
    if (ctx.errored || !jsonOnWire(info, field)) {
      continue
    }
    const problem = jsonCoerceDefaultProblem(ctx, info, field)
    if (problem !== "") {
      ctx.error(
        field.decl,
        `\`${info.name}.${JSON_OPTIONS}\` gives \`coerce: true\`, and ${problem}: ` +
          "a coerced decode gives a value it cannot read its field's default, so a scalar, `string` or enum field has an initializer, " +
          "a class field's object resets in place, and a union field is `| null`"
      )
    }
  }
}

/**
 * Refuse every `rest` this module's classes name whose field is not a
 * `Map<string, JsonRaw>`, and read each class's `constraints`. Options are
 * read while a class's members are collected, before imports are bound, when
 * neither `JsonRaw`, `JsonNumber` nor a field's `Map` instance resolves yet,
 * so the types are checked here, once they do.
 */
export const checkJsonRests = (ctx: CheckContext): void => {
  for (const info of ctx.program.structList) {
    if (info.jsonOptions !== null && info.origin === ctx.program.source) {
      const errored = ctx.errored
      ctx.errored = false
      checkJsonDefaults(ctx, info)
      if (info.jsonCoerce) {
        checkJsonCoerceDefaults(ctx, info)
      }
      const constraints = info.jsonConstraintsNode
      if (constraints !== null) {
        jsonReadConstraints(ctx, info, constraints)
      }
      ctx.errored = ctx.errored || errored
    }
    const value = info.jsonRestNode
    if (value === null || info.origin !== ctx.program.source) {
      continue
    }
    const field = info.field(info.jsonRest)
    const map: StructInfo | null = field === null ? null : jsonMapOf(ctx.program, ctx.table, field.type)
    const instance: StructInstantiation | null = map?.instance ?? null
    const raw: StructInfo | null =
      instance === null ? null : jsonRawOf(ctx.program, ctx.table, instance.typeArgs[1])
    if (field !== null && raw === null) {
      // The field's type is not spelled out: naming it allocates on a pass of
      // a loop that cannot release it (`jsonMapOf` may instantiate the `Map`),
      // and the declaration the error points at shows it.
      jsonRestMisuse(ctx, info, value, `names \`${info.jsonRest}\`, which is not a \`Map<string, JsonRaw>\``)
      info.jsonRest = ""
    }
  }
}

/** The class `type` is when it is `nish/json-typed`'s `JsonRaw`, or `null`. */
const jsonRawOf = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo | null => {
  if (!table.isStruct(type)) {
    return null
  }
  const info = program.structByType(type)
  return info !== null && info.jsonRaw ? info : null
}

/*
 * WP61 S1: the keywords of `constraints`, numbered as `JSON_KEYWORD_*` in
 * `std/json-typed.ts` numbers them, since the decoder records the one that
 * failed in `failedKeyword`.
 */
export const JSON_KEYWORD_MINIMUM: i32 = 1
export const JSON_KEYWORD_MAXIMUM: i32 = 2
export const JSON_KEYWORD_EXCLUSIVE_MINIMUM: i32 = 3
// 4 is exclusiveMaximum: the emitter reads it as the fallback of exclusiveMinimum.
export const JSON_KEYWORD_MULTIPLE_OF: i32 = 5
export const JSON_KEYWORD_MIN_LENGTH: i32 = 6
export const JSON_KEYWORD_MAX_LENGTH: i32 = 7
export const JSON_KEYWORD_PATTERN: i32 = 8
export const JSON_KEYWORD_FORMAT: i32 = 9
export const JSON_KEYWORD_ENUM: i32 = 10
export const JSON_KEYWORD_CONST: i32 = 11
export const JSON_KEYWORD_MIN_ITEMS: i32 = 12
export const JSON_KEYWORD_MAX_ITEMS: i32 = 13
export const JSON_KEYWORD_UNIQUE_ITEMS: i32 = 14
export const JSON_KEYWORD_MIN_PROPERTIES: i32 = 15
export const JSON_KEYWORD_MAX_PROPERTIES: i32 = 16

/** The keyword `name` spells, or 0 for none. */
const jsonKeywordOf = (name: string): i32 => {
  const names = [
    "minimum",
    "maximum",
    "exclusiveMinimum",
    "exclusiveMaximum",
    "multipleOf",
    "minLength",
    "maxLength",
    "pattern",
    "format",
    "enum",
    "const",
    "minItems",
    "maxItems",
    "uniqueItems",
    "minProperties",
    "maxProperties",
  ]
  for (let i = 0; i < names.length; i = i + 1) {
    if (names[i] === name) {
      return i + 1
    }
  }
  return 0
}

/* What a constrained field holds, as far as which keywords apply to it. */
const JSON_HOLDS_NONE: i32 = 0
const JSON_HOLDS_INTEGER: i32 = 1
const JSON_HOLDS_F64: i32 = 2
const JSON_HOLDS_NUMBER: i32 = 3
const JSON_HOLDS_STRING: i32 = 4
const JSON_HOLDS_ARRAY: i32 = 5
const JSON_HOLDS_MAP: i32 = 6

/** What `field` holds, for the keywords that apply to it; `JSON_HOLDS_NONE` for a field no keyword applies to. */
const jsonHoldsOf = (ctx: CheckContext, field: FieldInfo): i32 => {
  const f = jsonFieldOf(ctx.program, ctx.table, field)
  if (f === null) {
    return JSON_HOLDS_NONE
  }
  if (f.kind === JSON_FIELD_SCALAR) {
    if (f.scalar === T_STRING) {
      return JSON_HOLDS_STRING
    }
    if (f.scalar === T_F64) {
      return JSON_HOLDS_F64
    }
    return f.scalar === T_BOOL ? JSON_HOLDS_NONE : JSON_HOLDS_INTEGER
  }
  if (
    f.kind === JSON_FIELD_ARRAY ||
    f.kind === JSON_FIELD_CLASS_ARRAY ||
    f.kind === JSON_FIELD_ENUM_ARRAY ||
    f.kind === JSON_FIELD_UNION_ARRAY
  ) {
    return JSON_HOLDS_ARRAY
  }
  if (f.kind === JSON_FIELD_MAP) {
    return JSON_HOLDS_MAP
  }
  const cls = f.cls
  if (f.kind === JSON_FIELD_CLASS && cls !== null && cls.jsonNumber) {
    return JSON_HOLDS_NUMBER
  }
  return JSON_HOLDS_NONE
}

/** Whether `keyword` applies to a field that holds `holds`; `uniqueItems` is narrowed further by its element. */
const jsonKeywordFits = (keyword: i32, holds: i32): boolean => {
  if (keyword <= JSON_KEYWORD_MULTIPLE_OF) {
    return holds === JSON_HOLDS_INTEGER || holds === JSON_HOLDS_F64 || holds === JSON_HOLDS_NUMBER
  }
  if (keyword <= JSON_KEYWORD_FORMAT) {
    return holds === JSON_HOLDS_STRING
  }
  if (keyword <= JSON_KEYWORD_CONST) {
    return holds === JSON_HOLDS_STRING || holds === JSON_HOLDS_INTEGER
  }
  if (keyword <= JSON_KEYWORD_UNIQUE_ITEMS) {
    return holds === JSON_HOLDS_ARRAY
  }
  return holds === JSON_HOLDS_MAP
}

/** A number literal's text without `_`, its `-` included; "" when `node` is not one. */
const jsonNumberLiteralText = (node: Node): string => {
  if (node.kind === NodeKind.Number) {
    return withoutSeparators(node.text)
  }
  if (
    node.kind === NodeKind.Unary &&
    node.text === "-" &&
    node.children.length > 0 &&
    node.children[0].kind === NodeKind.Number
  ) {
    return `-${withoutSeparators(node.children[0].text)}`
  }
  return ""
}

/** Whether `text` is a JSON number: `-`, then `0` or digits without a leading zero, then a fraction and an exponent, each optional. */
const jsonIsNumberText = (text: string): boolean => {
  const n = text.length
  let i = 0
  if (i < n && text.charCodeAt(i) === 45) {
    i = i + 1
  }
  const digitsAt = i
  while (i < n && text.charCodeAt(i) >= 48 && text.charCodeAt(i) <= 57) {
    i = i + 1
  }
  if (i === digitsAt || (text.charCodeAt(digitsAt) === 48 && i - digitsAt > 1)) {
    return false
  }
  if (i < n && text.charCodeAt(i) === 46) {
    i = i + 1
    const fractionAt = i
    while (i < n && text.charCodeAt(i) >= 48 && text.charCodeAt(i) <= 57) {
      i = i + 1
    }
    if (i === fractionAt) {
      return false
    }
  }
  if (i < n && (text.charCodeAt(i) === 101 || text.charCodeAt(i) === 69)) {
    i = i + 1
    if (i < n && (text.charCodeAt(i) === 43 || text.charCodeAt(i) === 45)) {
      i = i + 1
    }
    const exponentAt = i
    while (i < n && text.charCodeAt(i) >= 48 && text.charCodeAt(i) <= 57) {
      i = i + 1
    }
    if (i === exponentAt) {
      return false
    }
  }
  return i === n
}

/**
 * A JSON number's value as `digits` times ten to `exponent`, with `digits`
 * free of leading and trailing zeros ("" for zero), so two spellings of one
 * value read alike and whether it is an integer is `exponent >= 0`.
 */
class JsonDecimal {
  digits: string
  exponent: i32
  negative: boolean

  constructor(text: string) {
    this.negative = text.length > 0 && text.charCodeAt(0) === 45
    const digits = new StringBuilder()
    let exponent = 0
    let i = 0
    if (this.negative) {
      i = 1
    }
    let fraction = false
    while (i < text.length) {
      const c = text.charCodeAt(i)
      if (c === 46) {
        fraction = true
      } else if (c === 101 || c === 69) {
        break
      } else {
        digits.addChar(c)
        if (fraction) {
          exponent = exponent - 1
        }
      }
      i = i + 1
    }
    if (i < text.length) {
      // The exponent, read to a bound past any value a field holds, so a long one cannot overflow.
      i = i + 1
      let sign = 1
      if (text.charCodeAt(i) === 43 || text.charCodeAt(i) === 45) {
        sign = text.charCodeAt(i) === 45 ? -1 : 1
        i = i + 1
      }
      let e = 0
      while (i < text.length) {
        if (e < 100000) {
          e = e * 10 + (text.charCodeAt(i) - 48)
        }
        i = i + 1
      }
      exponent = exponent + sign * e
    }
    let all = digits.toText()
    let from = 0
    while (from < all.length && all.charCodeAt(from) === 48) {
      from = from + 1
    }
    let to = all.length
    while (to > from && all.charCodeAt(to - 1) === 48) {
      to = to - 1
      exponent = exponent + 1
    }
    all = all.slice(from, to)
    this.digits = all
    this.exponent = all.length === 0 ? 0 : exponent
  }

  /** -1, 0 or 1 as the value is below, equal to or above `other`'s, compared exactly. */
  compare(other: JsonDecimal): i32 {
    const sign = this.sign()
    const otherSign = other.sign()
    if (sign !== otherSign) {
      return sign < otherSign ? -1 : 1
    }
    // Same sign: the magnitudes' order, by their count of integer digits, then digit by digit.
    let order = 0
    const length = this.digits.length + this.exponent
    const otherLength = other.digits.length + other.exponent
    if (length !== otherLength) {
      order = length < otherLength ? -1 : 1
    } else {
      const longest = Math.max(this.digits.length, other.digits.length)
      for (let i = 0; i < longest && order === 0; i = i + 1) {
        const a = i < this.digits.length ? this.digits.charCodeAt(i) : 48
        const b = i < other.digits.length ? other.digits.charCodeAt(i) : 48
        if (a !== b) {
          order = a < b ? -1 : 1
        }
      }
    }
    return sign < 0 ? -order : order
  }

  /** -1, 0 or 1 as the value is negative, zero or positive. */
  private sign(): i32 {
    if (this.digits.length === 0) {
      return 0
    }
    return this.negative ? -1 : 1
  }

  /** Whether the value is a whole number. */
  integer(): boolean {
    return this.exponent >= 0
  }

  /** The value's magnitude when it is an integer no larger than 2^63 - 1, else -1. */
  magnitude(): i64 {
    if (this.exponent < 0 || this.digits.length + this.exponent > 19) {
      return toI64(-1)
    }
    const max: i64 = 9223372036854775807
    let value = toI64(0)
    for (let i = 0; i < this.digits.length + this.exponent; i = i + 1) {
      const digit = toI64(i < this.digits.length ? this.digits.charCodeAt(i) - 48 : 0)
      if (value > (max - digit) / toI64(10)) {
        return toI64(-1)
      }
      value = value * toI64(10) + digit
    }
    return value
  }

  /**
   * Whether the value is exactly a double: an integer times a power of two,
   * the integer no larger than 2^53. With the digits `d` and a negative
   * exponent `-k`, the value is `d / 5^k / 2^k`, so `5^k` divides `d`.
   */
  exactF64(): boolean {
    if (this.digits.length === 0) {
      return true
    }
    if (this.digits.length > 18) {
      return false
    }
    const limit: i64 = 9007199254740992
    let d = toI64(0)
    for (let i = 0; i < this.digits.length; i = i + 1) {
      d = d * toI64(10) + toI64(this.digits.charCodeAt(i) - 48)
    }
    if (this.exponent >= 0) {
      for (let i = 0; i < this.exponent; i = i + 1) {
        if (d > limit / toI64(10)) {
          return false
        }
        d = d * toI64(10)
      }
      return d <= limit
    }
    const k = -this.exponent
    // 5^23 is past 2^53, so a larger power divides no digits that are left to test.
    if (k > 22) {
      return false
    }
    let power = toI64(1)
    for (let i = 0; i < k; i = i + 1) {
      power = power * toI64(5)
    }
    return d % power === toI64(0) && d / power <= limit
  }
}

/** The bounds of the integers a field of `type` holds that a bound may name: an `i64`'s and a `u64`'s stop at 2^63 - 1. */
const jsonIntegerFits = (type: i32, negative: boolean, magnitude: i64): boolean => {
  if (magnitude < toI64(0)) {
    return false
  }
  if (type === T_I32) {
    const low: i64 = 2147483648
    const high: i64 = 2147483647
    return negative ? magnitude <= low : magnitude <= high
  }
  if (type === T_U32) {
    const high: i64 = 4294967295
    return !negative || magnitude === toI64(0) ? magnitude <= high : false
  }
  if (type === T_U64) {
    return !negative || magnitude === toI64(0)
  }
  return true
}

/** The decimal text of an integer bound that fits `type`, or "" when `text` spells none. */
const jsonIntegerBound = (type: i32, text: string): string => {
  if (!jsonIsNumberText(text)) {
    return ""
  }
  const value = new JsonDecimal(text)
  if (!value.integer()) {
    return ""
  }
  const magnitude = value.magnitude()
  if (!jsonIntegerFits(type, value.negative, magnitude)) {
    return ""
  }
  return value.negative && magnitude !== toI64(0) ? `-${magnitude}` : `${magnitude}`
}

/** A count's value: a non-negative integer literal no larger than 2^31 - 1, or -1. */
const jsonCountOf = (node: Node): i32 => {
  const text = jsonNumberLiteralText(node)
  const bound = text.length === 0 ? "" : jsonIntegerBound(T_I32, text)
  if (bound.length === 0 || bound.charCodeAt(0) === 45) {
    return -1
  }
  return toI32(parseIntegerLiteral(bound))
}

/** A `constraints` value that is not a literal its keyword can check (NL2896); `why` says what is wrong. */
const jsonConstraintValue = (
  ctx: CheckContext,
  info: StructInfo,
  node: Node,
  field: string,
  keyword: string,
  why: string
): void => {
  // The words after `why` are NL2896's.
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\` gives \`${field}\`'s \`${keyword}\` a value it cannot check (${why}): ` +
      "a bound is a number literal the field's type holds exactly, a length or a count a non-negative integer, " +
      "`multipleOf` a positive number, `pattern` and `format` a string literal, `enum` an array literal, `const` one literal, and `uniqueItems` `true` or `false`"
  )
}

/** A value of `enum` or `const` that is not a literal of the field's type (NL2900). */
const jsonEnumValue = (
  ctx: CheckContext,
  info: StructInfo,
  node: Node,
  field: FieldInfo,
  keyword: string
): void => {
  // The words after the type are NL2900's.
  ctx.error(
    node,
    `\`${info.name}.${JSON_OPTIONS}\` gives \`${field.name}\`'s \`${keyword}\` a value not of its type \`${ctx.table.typeName(ctx.table.stripNull(field.type))}\`: ` +
      "each value of `enum` and `const` is a literal of the field's own type, written as it decodes, so a decoded value can equal it"
  )
}

/** The text an `enum` or `const` value of `field` is compared with, or `null` when it is no literal of the field's type, reported. */
const jsonEnumText = (
  ctx: CheckContext,
  info: StructInfo,
  node: Node,
  field: FieldInfo,
  holds: i32,
  keyword: string
): string | null => {
  if (holds === JSON_HOLDS_STRING) {
    if (jsonIsStringLiteral(node)) {
      return jsonStringLiteral(node)
    }
  } else {
    const text = jsonNumberLiteralText(node)
    const bound = text.length === 0 ? "" : jsonIntegerBound(ctx.table.stripNull(field.type), text)
    if (bound.length > 0) {
      return bound
    }
  }
  jsonEnumValue(ctx, info, node, field, keyword)
  return null
}

/** One keyword of one field's `constraints`: checked against the field, and recorded on it. */
const jsonReadConstraint = (
  ctx: CheckContext,
  info: StructInfo,
  field: FieldInfo,
  holds: i32,
  prop: Node
): void => {
  const name = prop.text
  const keyword = jsonKeywordOf(name)
  const value = prop.children[0]
  if (keyword === 0) {
    // The words after the keyword are NL2894's.
    ctx.error(
      prop,
      `\`${info.name}.${JSON_OPTIONS}\` constrains \`${field.name}\` by \`${name}\`, which is no keyword typed JSON checks: ` +
        "a constraint is one of `minimum`, `maximum`, `exclusiveMinimum`, `exclusiveMaximum`, `multipleOf`, `minLength`, `maxLength`, " +
        "`pattern`, `format`, `enum`, `const`, `minItems`, `maxItems`, `uniqueItems`, `minProperties` and `maxProperties`"
    )
    return
  }
  const type = ctx.table.stripNull(field.type)
  let fits = jsonKeywordFits(keyword, holds)
  if (fits && keyword === JSON_KEYWORD_UNIQUE_ITEMS) {
    const f = jsonFieldOf(ctx.program, ctx.table, field)
    fits = f !== null && f.kind === JSON_FIELD_ARRAY && f.scalar !== T_F64
  }
  if (!fits) {
    // The words after the type are NL2895's.
    ctx.error(
      prop,
      `\`${info.name}.${JSON_OPTIONS}\` constrains \`${field.name}\` by \`${name}\`, which does not apply to its type \`${ctx.table.typeName(type)}\`: ` +
        "the bounds and `multipleOf` apply to a number, `minLength`, `maxLength`, `pattern` and `format` to a string, " +
        "`enum` and `const` to a string or an integer, `minItems` and `maxItems` to an array, " +
        "`uniqueItems` to an array of integers, strings or booleans, and `minProperties` and `maxProperties` to a `Map`"
    )
    return
  }
  if (keyword <= JSON_KEYWORD_MULTIPLE_OF) {
    const text = jsonNumberLiteralText(value)
    if (text.length === 0 || !jsonIsNumberText(text)) {
      jsonConstraintValue(ctx, info, value, field.name, name, "it is not a decimal number literal")
      return
    }
    const decimal = new JsonDecimal(text)
    if (keyword === JSON_KEYWORD_MULTIPLE_OF && (decimal.negative || decimal.digits.length === 0)) {
      jsonConstraintValue(ctx, info, value, field.name, name, "it is not above zero")
      return
    }
    let bound = text
    if (holds === JSON_HOLDS_INTEGER) {
      bound = jsonIntegerBound(type, text)
      if (bound.length === 0) {
        jsonConstraintValue(
          ctx,
          info,
          value,
          field.name,
          name,
          `it is not an integer a \`${ctx.table.typeName(type)}\` holds` +
            (type === T_I64 || type === T_U64 ? " no larger than 2^63 - 1 in magnitude" : "")
        )
        return
      }
    } else if (holds === JSON_HOLDS_F64 && keyword !== JSON_KEYWORD_MULTIPLE_OF && !decimal.exactF64()) {
      jsonConstraintValue(
        ctx,
        info,
        value,
        field.name,
        name,
        "it is not exactly an `f64`, so the bound would round"
      )
      return
    }
    field.jsonConstraints.push(new JsonConstraint(keyword, bound, 0))
    return
  }
  if (keyword === JSON_KEYWORD_PATTERN || keyword === JSON_KEYWORD_FORMAT) {
    if (!jsonIsStringLiteral(value)) {
      jsonConstraintValue(ctx, info, value, field.name, name, "it is not a string literal")
      return
    }
    const text = jsonStringLiteral(value)
    if (keyword === JSON_KEYWORD_PATTERN) {
      const compiled = regexCompile(text, "")
      if (compiled.isErr()) {
        // The words after the reason are NL2898's.
        ctx.error(
          value,
          `\`${info.name}.${JSON_OPTIONS}\` gives \`${field.name}\` a \`pattern\` that \`nish/regex\` refuses (${compiled.error}): ` +
            "a pattern is compiled with the program, so it is one `regexCompile` accepts"
        )
        return
      }
      field.jsonConstraints.push(new JsonConstraint(keyword, text, 0))
      return
    }
    const id = jsonFormatId(text)
    if (id < 0) {
      // The words after the format's name are NL2899's.
      ctx.error(
        value,
        `\`${info.name}.${JSON_OPTIONS}\` gives \`${field.name}\` the \`format\` ${jsonQuote(text)}, which \`nish/json-format\` does not check: ` +
          "a format is one of `date-time`, `date`, `time`, `duration`, `email`, `hostname`, `ipv4`, `ipv6`, `uuid`, " +
          "`uri`, `uri-reference`, `iri`, `iri-reference`, `uri-template` and `regex`"
      )
      return
    }
    field.jsonConstraints.push(new JsonConstraint(keyword, text, id))
    return
  }
  if (keyword === JSON_KEYWORD_ENUM || keyword === JSON_KEYWORD_CONST) {
    const constraint = new JsonConstraint(keyword, "", 0)
    if (keyword === JSON_KEYWORD_CONST) {
      const text = jsonEnumText(ctx, info, value, field, holds, name)
      if (text === null) {
        return
      }
      constraint.values.push(text)
    } else {
      if (value.kind !== NodeKind.Array || value.children.length === 0) {
        jsonConstraintValue(
          ctx,
          info,
          value,
          field.name,
          name,
          "it is not an array literal of one value or more"
        )
        return
      }
      for (const element of value.children) {
        if (element.kind === NodeKind.Spread) {
          jsonSpread(ctx, info, element, `'s \`constraints\``)
          return
        }
        const text = jsonEnumText(ctx, info, element, field, holds, name)
        if (text === null) {
          return
        }
        constraint.values.push(text)
      }
    }
    field.jsonConstraints.push(constraint)
    return
  }
  if (keyword === JSON_KEYWORD_UNIQUE_ITEMS) {
    if (value.kind === NodeKind.True) {
      field.jsonConstraints.push(new JsonConstraint(keyword, "", 1))
    } else if (value.kind !== NodeKind.False) {
      jsonConstraintValue(ctx, info, value, field.name, name, "it is not `true` or `false`")
    }
    return
  }
  const count = jsonCountOf(value)
  if (count < 0) {
    jsonConstraintValue(ctx, info, value, field.name, name, "it is not a non-negative integer below 2^31")
    return
  }
  field.jsonConstraints.push(new JsonConstraint(keyword, "", count))
}

/** The constraint `keyword` of `field`, or `null`. */
export const jsonConstraintOf = (field: FieldInfo, keyword: i32): JsonConstraint | null => {
  for (const c of field.jsonConstraints) {
    if (c.keyword === keyword) {
      return c
    }
  }
  return null
}

/** NL2897 when `field`'s lower bound `low` is above its upper bound `high`, so no value passes both. */
const jsonCheckRange = (
  ctx: CheckContext,
  info: StructInfo,
  node: Node,
  field: FieldInfo,
  low: i32,
  high: i32,
  lowName: string,
  highName: string
): void => {
  const lo = jsonConstraintOf(field, low)
  const hi = jsonConstraintOf(field, high)
  if (lo === null || hi === null || ctx.errored) {
    return
  }
  const above =
    lo.text.length > 0 ? new JsonDecimal(lo.text).compare(new JsonDecimal(hi.text)) > 0 : lo.value > hi.value
  if (above) {
    // The words after the upper bound's name are NL2897's.
    ctx.error(
      node,
      `\`${info.name}.${JSON_OPTIONS}\` gives \`${field.name}\` a \`${lowName}\` above its \`${highName}\`: ` +
        "no value passes both, so every decoding that reads the field would fail"
    )
  }
}

/**
 * The `nish/json-constraints` function that checks `keyword` on a field that
 * holds `holds` (an array's elements `scalar`s), or "" for a check the decoder
 * writes inline: an integer's or an `f64`'s bound, and `enum` and `const`.
 */
const jsonCheckName = (keyword: i32, holds: i32, scalar: i32): string => {
  if (keyword === JSON_KEYWORD_MIN_LENGTH || keyword === JSON_KEYWORD_MAX_LENGTH) {
    return "jsonCheckLength"
  }
  if (
    keyword >= JSON_KEYWORD_MIN_ITEMS &&
    keyword <= JSON_KEYWORD_MAX_PROPERTIES &&
    keyword !== JSON_KEYWORD_UNIQUE_ITEMS
  ) {
    return "jsonCheckCount"
  }
  if (keyword === JSON_KEYWORD_PATTERN) {
    return "jsonCheckPattern"
  }
  if (keyword === JSON_KEYWORD_FORMAT) {
    return "jsonCheckFormat"
  }
  if (keyword === JSON_KEYWORD_UNIQUE_ITEMS) {
    if (scalar === T_STRING) {
      return "jsonUniqueString"
    }
    if (scalar === T_BOOL) {
      return "jsonUniqueBoolean"
    }
    if (scalar === T_I64) {
      return "jsonUniqueI64"
    }
    if (scalar === T_U64) {
      return "jsonUniqueU64"
    }
    return scalar === T_U32 ? "jsonUniqueU32" : "jsonUniqueI32"
  }
  if (keyword === JSON_KEYWORD_MULTIPLE_OF && (holds === JSON_HOLDS_NUMBER || holds === JSON_HOLDS_F64)) {
    return "jsonCheckMultipleOf"
  }
  if (keyword <= JSON_KEYWORD_MULTIPLE_OF && holds === JSON_HOLDS_NUMBER) {
    return "jsonCheckNumber"
  }
  return ""
}

/**
 * Bind each of `field`'s constraints to the `nish/json-constraints` function
 * that checks it, imported into the class's module by the checker's
 * `importJsonConstraints`; the decoder that reads the field calls it.
 */
const jsonBindChecks = (ctx: CheckContext, field: FieldInfo, holds: i32): void => {
  const f = jsonFieldOf(ctx.program, ctx.table, field)
  const scalar = f === null ? T_I32 : f.scalar
  for (const c of field.jsonConstraints) {
    const name = jsonCheckName(c.keyword, holds, scalar)
    if (name.length === 0) {
      continue
    }
    for (const imp of ctx.program.imports) {
      if (imp.specifier === JSON_CONSTRAINTS_SPECIFIER && imp.importedName === name) {
        c.check = imp.sig
      }
    }
  }
}

/**
 * The node of the first `constraints` a class's `static readonly json` in
 * `node` gives, or `null`: a syntax scan, so it can run before any class's
 * members are collected, for the checker to import `nish/json-constraints`.
 */
export const jsonConstraintsAt = (node: Node): Node | null => {
  if (node.kind === NodeKind.Field && (node.flags & FLAG_STATIC) !== 0 && node.children.length > 2) {
    const literal = node.children[2]
    if (node.children[0].text === JSON_OPTIONS && literal.kind === NodeKind.Object) {
      for (const prop of literal.children) {
        if (prop.kind === NodeKind.Property && prop.text === "constraints") {
          return prop
        }
      }
    }
    return null
  }
  for (const child of node.children) {
    const found = jsonConstraintsAt(child)
    if (found !== null) {
      return found
    }
  }
  return null
}

/** `constraints: { field: { keyword: value, ... }, ... }`: what the decoder checks each field's value against. */
const jsonReadConstraints = (ctx: CheckContext, info: StructInfo, value: Node): void => {
  if (value.kind !== NodeKind.Object) {
    jsonNotLiteral(ctx, info, value, "'s `constraints`")
    return
  }
  const constrained = new StringSet()
  for (const prop of value.children) {
    if (ctx.errored) {
      return
    }
    if (prop.kind === NodeKind.Spread) {
      jsonSpread(ctx, info, prop, "'s `constraints`")
      return
    }
    if (prop.kind !== NodeKind.Property || (prop.flags & FLAG_COMPUTED) !== 0 || prop.children.length === 0) {
      continue
    }
    const field = jsonOptionField(ctx, info, prop, "constraints", prop.text)
    if (field === null) {
      return
    }
    // The rest field holds the keys no field declares, and no decoding checks
    // a constraint on it.
    if (field.name === info.jsonRest) {
      jsonRestMisuse(ctx, info, prop, `names \`${field.name}\`, and the class's other options also name it`)
      return
    }
    if (!constrained.add(field.name)) {
      jsonDuplicate(ctx, info, prop, `constrains \`${field.name}\` twice`)
      return
    }
    const keywords = prop.children[0]
    if (keywords.kind !== NodeKind.Object) {
      jsonNotLiteral(ctx, info, keywords, `'s \`constraints\` for \`${field.name}\``)
      return
    }
    const holds = jsonHoldsOf(ctx, field)
    const given = new StringSet()
    for (const kw of keywords.children) {
      if (ctx.errored) {
        return
      }
      if (kw.kind === NodeKind.Spread) {
        jsonSpread(ctx, info, kw, "'s `constraints`")
        return
      }
      if (kw.kind !== NodeKind.Property || (kw.flags & FLAG_COMPUTED) !== 0 || kw.children.length === 0) {
        continue
      }
      if (!given.add(kw.text)) {
        jsonDuplicate(ctx, info, kw, `gives \`${field.name}\` \`${kw.text}\` twice`)
        return
      }
      jsonReadConstraint(ctx, info, field, holds, kw)
    }
    jsonBindChecks(ctx, field, holds)
    jsonCheckRange(ctx, info, prop, field, JSON_KEYWORD_MINIMUM, JSON_KEYWORD_MAXIMUM, "minimum", "maximum")
    jsonCheckRange(
      ctx,
      info,
      prop,
      field,
      JSON_KEYWORD_MIN_LENGTH,
      JSON_KEYWORD_MAX_LENGTH,
      "minLength",
      "maxLength"
    )
    jsonCheckRange(
      ctx,
      info,
      prop,
      field,
      JSON_KEYWORD_MIN_ITEMS,
      JSON_KEYWORD_MAX_ITEMS,
      "minItems",
      "maxItems"
    )
    jsonCheckRange(
      ctx,
      info,
      prop,
      field,
      JSON_KEYWORD_MIN_PROPERTIES,
      JSON_KEYWORD_MAX_PROPERTIES,
      "minProperties",
      "maxProperties"
    )
  }
}

/**
 * Read the class's `static readonly json`, now that its fields are known, and
 * write what it says into them: a renamed field's `wireName`, an optional
 * field's `jsonOptional`, and a recorded field's `jsonPresence`. Every misuse
 * is refused here, with the class, so a class that no call decodes is held to
 * the same rule as one that is.
 */
export const checkJsonOptions = (ctx: CheckContext, info: StructInfo): void => {
  const decl = info.jsonOptions
  if (decl === null || ctx.errored) {
    return
  }
  if (
    (decl.flags & FLAG_READONLY) === 0 ||
    (decl.flags & (FLAG_OPTIONAL | FLAG_DEFINITE)) !== 0 ||
    decl.children[1].kind !== NodeKind.Empty ||
    info.instance !== null
  ) {
    ctx.error(decl, jsonOptionsShapeMessage(ctx.table.typeName(info.type)))
    return
  }
  const literal = decl.children[2]
  if (literal.kind !== NodeKind.Object) {
    jsonNotLiteral(ctx, info, literal.kind === NodeKind.Empty ? decl : literal, "")
    return
  }
  const given = new StringSet()
  for (const prop of literal.children) {
    if (ctx.errored) {
      return
    }
    if (prop.kind === NodeKind.Spread) {
      jsonSpread(ctx, info, prop, "")
      return
    }
    if (prop.kind !== NodeKind.Property || (prop.flags & FLAG_COMPUTED) !== 0 || prop.children.length === 0) {
      continue
    }
    const option = prop.text
    if (
      option !== "rename" &&
      option !== "optional" &&
      option !== "presence" &&
      option !== "tag" &&
      option !== "unwrap" &&
      option !== "ref" &&
      option !== "rest" &&
      option !== "unknown" &&
      option !== "constraints" &&
      option !== "coerce"
    ) {
      // The words after the option's name are NL2494's.
      ctx.error(
        prop,
        `\`${info.name}.${JSON_OPTIONS}\` has no option \`${option}\`: typed JSON's options are \`rename\` and \`optional\`, and \`presence\`, \`tag\`, \`unwrap\`, \`ref\`, \`rest\`, \`unknown\`, \`constraints\` and \`coerce\``
      )
      return
    }
    if (!given.add(option)) {
      jsonDuplicate(ctx, info, prop, `gives \`${option}\` twice`)
      return
    }
    if (option === "rename") {
      jsonReadRename(ctx, info, prop.children[0])
    } else if (option === "optional") {
      jsonReadOptional(ctx, info, prop.children[0])
    } else if (option === "tag") {
      jsonReadTag(ctx, info, prop.children[0])
    } else if (option === "unwrap") {
      jsonReadUnwrap(ctx, info, prop.children[0])
    } else if (option === "ref") {
      jsonReadRef(ctx, info, prop)
    } else if (option === "rest") {
      jsonReadRest(ctx, info, prop.children[0])
    } else if (option === "constraints") {
      // Read in `checkJsonRests`, once an imported field type resolves.
      info.jsonConstraintsNode = prop.children[0]
    } else if (option === "coerce") {
      jsonReadCoerce(ctx, info, prop.children[0])
    } else if (option === "unknown") {
      if (jsonUnknownValue(prop.children[0]) === JsonUnknown.Decoder) {
        jsonUnknownMisuse(ctx, info, prop.children[0], 'is not `"ignore"` or `"error"`')
      }
    } else {
      jsonReadPresence(ctx, info, prop.children[0])
    }
  }
  if (ctx.errored) {
    return
  }
  if (given.has("unwrap") && given.size() > 1) {
    jsonUnwrapMisuse(ctx, info, decl, "is given with another option")
    return
  }
  if (given.has("unknown") && given.has("rest")) {
    jsonUnknownMisuse(ctx, info, decl, "is given with `rest`")
    return
  }
  if (info.jsonCoerce && given.has("unknown")) {
    jsonCoerceMisuse(ctx, info, decl, "is `true`, and the class gives `unknown`")
    return
  }
  // The rest field has no key: it holds the keys no field declares, so no
  // other option may name it. Read once every option is, whichever order the
  // literal gives them in, and before the presence fields' check below,
  // which reads `jsonOffWire` as a presence field's.
  const rest: FieldInfo | null = info.jsonRest.length === 0 ? null : info.field(info.jsonRest)
  if (rest !== null) {
    if (rest.jsonOptional || rest.wireName !== rest.name || rest.jsonPresence !== null || rest.jsonOffWire) {
      jsonRestMisuse(ctx, info, decl, `names \`${rest.name}\`, and the class's other options also name it`)
      return
    }
    rest.jsonOffWire = true
  }
  // A presence field has no key, so the other options cannot name it; read
  // once every option is, whichever order the literal gives them in.
  for (const field of info.fields) {
    if (field.jsonOffWire && (field.jsonOptional || field.wireName !== field.name)) {
      const what = field.jsonOptional ? "make it optional" : "rename it"
      jsonPresenceMisuse(
        ctx,
        info,
        decl,
        `names \`${field.name}\` as a presence field, and the class's options also ${what}`
      )
      return
    }
  }
  // The ref field's key is `$ref` and it is optional; read once every option
  // is, so another option naming it is refused whichever comes first.
  for (const field of info.fields) {
    if (field.jsonRef) {
      if (field.jsonOptional || field.wireName !== field.name || field.jsonOffWire) {
        jsonRefMisuse(ctx, info, decl, "is `true`, and the class's other options also name the field `ref`")
        return
      }
      field.wireName = "$ref"
      field.jsonOptional = true
    }
  }
  // A key names one field: no two fields' keys may be equal, a renamed one's
  // and another's own name included.
  const keys = new StringSet()
  for (const field of info.fields) {
    if (!field.jsonOffWire && !keys.add(field.wireName)) {
      let other = ""
      for (const f of info.fields) {
        if (other.length === 0 && f !== field && !f.jsonOffWire && f.wireName === field.wireName) {
          other = f.name
        }
      }
      jsonDuplicate(
        ctx,
        info,
        decl,
        `gives \`${other}\` and \`${field.name}\` one key, \`${field.wireName}\``
      )
      return
    }
  }
}

/**
 * The entry point a `coerce` class is decoded through. It is a `JSON_DECODE`
 * route whose receiver is `JsonCoerceDecoder`, which holds the repair state so
 * that `JsonDecoder`, and a strict class's decode, carry none of it.
 */
const JSON_DECODE_COERCE: string = "jsonDecodeCoerce"
/** The entry point a `coerce` class is written into a table through: a `JSON_DECODE_TABLE` route. */
const JSON_DECODE_TABLE_COERCE: string = "jsonDecodeTableCoerce"

/** The class `jsonDecodeCoerce` decodes through: it wraps a `JsonDecoder` as its field `d`. */
export const JSON_COERCE_DECODER: string = "JsonCoerceDecoder"
/** `JsonDecoder`'s method that answers the patterns it has compiled. */
export const JSON_HELD_PATTERNS_READ: string = "heldPatterns"
/** `JsonDecoder`'s method that keeps the patterns a check compiled. */
export const JSON_HELD_PATTERNS_KEEP: string = "holdPatterns"

/** The `JSON_*` role of an instantiation of `template`. */
export const jsonRouteRole = (template: TemplateInfo): i32 => {
  if (template.owner !== null || !template.home.program.isJsonTyped()) {
    return JSON_NONE
  }
  if (template.sourceName === "jsonDecode" || template.sourceName === JSON_DECODE_COERCE) {
    return JSON_DECODE
  }
  if (template.sourceName === "jsonDecodeUnion") {
    return JSON_DECODE_UNION
  }
  if (template.sourceName === "jsonDecodeTable" || template.sourceName === JSON_DECODE_TABLE_COERCE) {
    return JSON_DECODE_TABLE
  }
  return template.sourceName === "jsonEncode" ? JSON_ENCODE : JSON_NONE
}

/** The `JSON_*` role of `sig`, `JSON_NONE` for anything but an instantiation of one of its templates. */
export const jsonRouteOf = (sig: FunctionSig | null): i32 => {
  if (sig === null) {
    return JSON_NONE
  }
  const instance = sig.instance
  return instance === null ? JSON_NONE : instance.jsonRoute
}

/** The type a value of the field is read as, when it is one: `i32`, `u32`, `i64`, `u64`, `f64`, `boolean` or `string`. */
const jsonScalar = (type: i32): i32 => {
  if (
    type === T_I32 ||
    type === T_U32 ||
    type === T_I64 ||
    type === T_U64 ||
    type === T_F64 ||
    type === T_BOOL ||
    type === T_STRING
  ) {
    return type
  }
  return 0
}

/** The class `type` is, when it is one the route can read and write: declared, not generic, not a `declare class`. */
const jsonClassOf = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo | null => {
  if (!table.isStruct(type)) {
    return null
  }
  const info = program.structByType(type)
  // WP27 S4.1: a `declare class` is C's memory, filled by C, not by a decoder.
  if (info === null || info.kind !== STRUCT_CLASS || info.instance !== null || info.layout) {
    return null
  }
  return info
}

/**
 * The instance of the global `Map` that `type` is, when its keys are
 * `string`s, the keys a JSON object has; `null` for any other type, a `Map`
 * with other keys and a `Set` included.
 */
const jsonMapOf = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo | null => {
  if (!table.isStruct(type)) {
    return null
  }
  const info = program.structByType(type)
  const instance: StructInstantiation | null = info?.instance ?? null
  if (
    info === null ||
    instance === null ||
    instance.template.sourceName !== "Map" ||
    !instance.template.home.program.isCollections() ||
    instance.typeArgs.length !== 2 ||
    instance.typeArgs[0] !== T_STRING
  ) {
    return null
  }
  return info
}

/**
 * The variants of the union `type` as classes the route can read and write,
 * or `null` when one is not: an interface, say, which `jsonBadVariant` names.
 */
const jsonVariantsOf = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo[] | null => {
  const out: StructInfo[] = []
  for (const variant of table.variantsOf(type)) {
    const cls = jsonClassOf(program, table, variant)
    if (cls === null) {
      return null
    }
    out.push(cls)
  }
  return out
}

/** The first variant of the union `type` that is not a class the route can read and write, or `-1`. */
const jsonBadVariant = (program: CheckedProgram, table: TypeTable, type: i32): i32 => {
  for (const variant of table.variantsOf(type)) {
    if (jsonClassOf(program, table, variant) === null) {
      return variant
    }
  }
  return -1
}

/**
 * The classes a route over `type` starts from: the class itself, or every
 * variant of a union (`| null` stripped); empty when it is neither, or a
 * variant is not a class.
 */
export const jsonRootsOf = (program: CheckedProgram, table: TypeTable, type: i32): StructInfo[] => {
  const base = table.stripNull(type)
  if (table.isUnion(base)) {
    const variants = jsonVariantsOf(program, table, base)
    return variants ?? []
  }
  const out: StructInfo[] = []
  const cls = jsonClassOf(program, table, type)
  if (cls !== null) {
    out.push(cls)
  }
  return out
}

/** Whether `field` holds the tag `info` is a variant of some union by: a union pairs the two. */
const jsonTagsVariant = (table: TypeTable, info: StructInfo, field: FieldInfo): boolean => {
  let u = 0
  while (u < table.unions.length && u < table.unionTags.length) {
    const variants = table.unions[u]
    const tags = table.unionTags[u]
    u = u + 1
    const k = variants.indexOf(info.type)
    if (k >= 0 && k < tags.length && tags[k] === field.type) {
      return true
    }
  }
  return false
}

/**
 * The string the variant `info` writes its tag, the field `field`, as: the
 * `tag` of its options, or else the member the field's type is, by its
 * string for a string enum and by its name for a numeric one. The `tag`
 * names only the field a union tags `info` by, so another enum-member field
 * keeps its member's default.
 */
export const jsonWireTag = (table: TypeTable, info: StructInfo, field: FieldInfo): string => {
  if (info.jsonTag.length > 0 && jsonTagsVariant(table, info, field)) {
    return info.jsonTag
  }
  const texts = table.enumStrings(field.type)
  const at = table.memberValue(field.type)
  return texts !== null && at >= 0 && at < texts.length ? texts[at] : table.nameOf(field.type)
}

/** A value of `type` as the route reads and writes it, held in `field` (`null` for a `Map`'s value), or `null` when it cannot. */
const jsonValueOf = (
  program: CheckedProgram,
  table: TypeTable,
  field: FieldInfo | null,
  type: i32
): JsonField | null => {
  const nullable = table.isNullable(type)
  const base = table.stripNull(type)
  const scalar = jsonScalar(base)
  if (scalar !== 0) {
    // Of these only a `string` can be `| null`: a number has no `null` to hold.
    const f = new JsonField(field, type, JSON_FIELD_SCALAR, nullable)
    f.scalar = scalar
    return f
  }
  if (table.isEnumMemberType(base)) {
    // A tag holds its one member, and a member has no `null`; a member no
    // union tags a variant with is no tag, and stays refused
    // (tests/cases/json_reject_enum_member).
    if (nullable || !jsonIsUnionTag(table, base)) {
      return null
    }
    const f = new JsonField(field, type, JSON_FIELD_TAG, false)
    f.enumType = base
    return f
  }
  if (table.isUnion(base)) {
    const variants = jsonVariantsOf(program, table, base)
    if (variants === null) {
      return null
    }
    const f = new JsonField(field, type, JSON_FIELD_UNION, nullable)
    f.union = base
    f.variants = variants
    return f
  }
  if (table.isEnum(base)) {
    // The checker refuses `Level | null` where it is written (NL2010,
    // tests/cases/json_reject_enum_nullable); a number has no `null`.
    if (nullable) {
      return null
    }
    const f = new JsonField(field, type, JSON_FIELD_ENUM, nullable)
    f.enumType = base
    return f
  }
  if (table.isArray(base)) {
    if (table.isReadonlyArray(base)) {
      return null
    }
    const elem = table.refOf(base)
    const inner = jsonScalar(elem)
    if (inner !== 0) {
      const f = new JsonField(field, type, JSON_FIELD_ARRAY, nullable)
      f.scalar = inner
      return f
    }
    if (table.isEnum(elem)) {
      const f = new JsonField(field, type, JSON_FIELD_ENUM_ARRAY, nullable)
      f.enumType = elem
      return f
    }
    if (table.isUnion(elem)) {
      const variants = jsonVariantsOf(program, table, elem)
      if (variants === null) {
        return null
      }
      const f = new JsonField(field, type, JSON_FIELD_UNION_ARRAY, nullable)
      f.union = elem
      f.variants = variants
      return f
    }
    const cls = jsonClassOf(program, table, elem)
    if (cls === null) {
      return null
    }
    const f = new JsonField(field, type, JSON_FIELD_CLASS_ARRAY, nullable)
    f.cls = cls
    return f
  }
  const map = jsonMapOf(program, table, base)
  if (map !== null) {
    const instance = map.instance
    const held: JsonField | null =
      instance === null ? null : jsonValueOf(program, table, null, instance.typeArgs[1])
    if (held === null) {
      return null
    }
    const f = new JsonField(field, type, JSON_FIELD_MAP, nullable)
    f.map = map
    f.value = held
    return f
  }
  const cls = jsonClassOf(program, table, base)
  if (cls === null) {
    return null
  }
  const f = new JsonField(field, type, JSON_FIELD_CLASS, nullable)
  f.cls = cls
  return f
}

/** `field` as the route reads and writes it, or `null` when its type is not one it can. */
export const jsonFieldOf = (program: CheckedProgram, table: TypeTable, field: FieldInfo): JsonField | null =>
  jsonValueOf(program, table, field, field.type)

/**
 * Whether a route reads and writes `field` of `info`: not a presence field,
 * which a decoding sets and neither route reads, and not an unwrapped
 * variant's tag, which its JSON kind stands for.
 */
export const jsonOnWire = (info: StructInfo, field: FieldInfo): boolean =>
  !field.jsonOffWire && (info.jsonUnwrap.length === 0 || field.name === info.jsonUnwrap)

/** `f` and, for a map, what it holds, and what that holds in turn: every value one field reaches. */
const jsonValuesOf = (f: JsonField, out: JsonField[]): void => {
  let at: JsonField | null = f
  while (at !== null) {
    out.push(at)
    at = at.value
  }
}

/**
 * Every class a route from `roots` reaches, `roots` first and each once, in
 * the order the fields name them, through arrays, `Map` values and a union's
 * variants alike. A field the route cannot handle reaches nothing;
 * `jsonRefusal` has refused it.
 */
export const jsonClasses = (program: CheckedProgram, table: TypeTable, roots: StructInfo[]): StructInfo[] => {
  const out: StructInfo[] = []
  const seen = new StringSet()
  for (const root of roots) {
    if (seen.add(root.symbol)) {
      out.push(root)
    }
  }
  let at = 0
  while (at < out.length) {
    const info = out[at]
    at = at + 1
    // `JsonNumber` and `JsonRaw` are read and written whole, as the text they hold.
    if (info.jsonNumber || info.jsonRaw) {
      continue
    }
    for (const field of info.fields) {
      if (!jsonOnWire(info, field)) {
        continue
      }
      const f = jsonFieldOf(program, table, field)
      if (f === null) {
        continue
      }
      const values: JsonField[] = []
      jsonValuesOf(f, values)
      for (const v of values) {
        const cls = v.cls
        if (cls !== null && seen.add(cls.symbol)) {
          out.push(cls)
        }
        for (const variant of v.variants) {
          if (seen.add(variant.symbol)) {
            out.push(variant)
          }
        }
      }
    }
  }
  return out
}

/** Every value a route from `roots` reads or writes: each field of each class it reaches, and what each `Map` holds. */
const jsonValues = (program: CheckedProgram, table: TypeTable, roots: StructInfo[]): JsonField[] => {
  const out: JsonField[] = []
  for (const info of jsonClasses(program, table, roots)) {
    if (info.jsonNumber || info.jsonRaw) {
      continue
    }
    for (const field of info.fields) {
      if (!jsonOnWire(info, field)) {
        continue
      }
      const f = jsonFieldOf(program, table, field)
      if (f !== null) {
        jsonValuesOf(f, out)
      }
    }
  }
  return out
}

/**
 * Whether a decoding makes the object or the map `f` holds itself, with
 * `new`, rather than decoding into the one it finds: a `| null` field's, which
 * it makes when the field holds `null`, and a `Map`'s value, which is new for
 * each key. An array's elements past its end are made too; `jsonMadeClasses`
 * counts those.
 */
const jsonMakes = (f: JsonField): boolean => f.nullable || f.field === null

/**
 * The classes of a decode from `roots` that the decoder makes itself, with
 * `new C()`: each class an array of objects holds, which it makes past the
 * array's end, each class a `| null` field or a `Map` holds, and every
 * variant of a union, which it makes when the tag names another variant
 * than the one it holds — the roots' too when `union` says they are one. One
 * pass over the values `jsonValues` reaches.
 */
const jsonMadeClasses = (
  program: CheckedProgram,
  table: TypeTable,
  roots: StructInfo[],
  union: boolean
): StructInfo[] => {
  const out: StructInfo[] = []
  const made = new StringSet()
  if (union) {
    for (const root of roots) {
      if (made.add(root.symbol)) {
        out.push(root)
      }
    }
  }
  for (const f of jsonValues(program, table, roots)) {
    const cls = f.cls
    if (cls !== null && (f.kind === JSON_FIELD_CLASS_ARRAY || jsonMakes(f)) && made.add(cls.symbol)) {
      out.push(cls)
    }
    for (const variant of f.variants) {
      if (made.add(variant.symbol)) {
        out.push(variant)
      }
    }
  }
  return out
}

/** Every `Map` a route from `root` reaches, each once; `madeOnly` keeps the ones the decoder makes with `new`. */
const jsonMaps = (
  program: CheckedProgram,
  table: TypeTable,
  roots: StructInfo[],
  madeOnly: boolean
): StructInfo[] => {
  const out: StructInfo[] = []
  const seen = new StringSet()
  for (const f of jsonValues(program, table, roots)) {
    const map = f.map
    if (map !== null && (!madeOnly || jsonMakes(f)) && seen.add(map.symbol)) {
      out.push(map)
    }
  }
  return out
}

/**
 * The union a field of `type` holds, alone, with `| null`, as an array's
 * element or as what a `Map` holds, any of those, or `-1` when it holds none.
 */
const jsonUnionIn = (program: CheckedProgram, table: TypeTable, type: i32): i32 => {
  let at = type
  // Each pass goes one `Map` deeper, and a type is finite.
  while (true) {
    const base = table.stripNull(at)
    if (table.isUnion(base)) {
      return base
    }
    if (table.isArray(base) && table.isUnion(table.refOf(base))) {
      return table.refOf(base)
    }
    const map = jsonMapOf(program, table, base)
    const instance: StructInstantiation | null = map?.instance ?? null
    if (instance === null) {
      return -1
    }
    at = instance.typeArgs[1]
  }
}

/** NL2486's refusal of the union `union`'s variant `variant`, which is not a class, reached by the route `name`. */
const jsonNotClassVariant = (table: TypeTable, name: string, union: i32, variant: i32): string =>
  `\`${name}\` reaches \`${table.typeName(union)}\`'s variant \`${table.typeName(variant)}\`, which is not a class: ` +
  "typed JSON reads and writes an object through the fields of a declared class, and an interface, a generic class or any other type is not one in this version"

/** The field of the variant `info` that holds its tag in the union `union`. */
const jsonTagField = (table: TypeTable, info: StructInfo, union: i32): FieldInfo | null =>
  info.field(table.tagNameOf(union))

/** A JSON kind an unwrapped variant's value is: a string. The decoder's `unionKind` numbers them alike. */
const JSON_KIND_STRING: i32 = 1
/** A number, a numeric enum's member or a `JsonNumber`. */
const JSON_KIND_NUMBER: i32 = 2
/** `true` or `false`. */
const JSON_KIND_BOOLEAN: i32 = 3
/** An array, of any element. */
const JSON_KIND_ARRAY: i32 = 4
/** An object: a class or a `Map`. */
const JSON_KIND_OBJECT: i32 = 5

/** The words for the JSON kind `kind` in a message. */
const jsonKindWords = (kind: i32): string => {
  if (kind === JSON_KIND_STRING) {
    return "a string"
  }
  if (kind === JSON_KIND_NUMBER) {
    return "a number"
  }
  if (kind === JSON_KIND_BOOLEAN) {
    return "`true` or `false`"
  }
  return kind === JSON_KIND_ARRAY ? "an array" : "an object"
}

/**
 * The JSON kind the unwrapped variant `info`'s value is written as, one of
 * `JSON_KIND_*`; `0` when its field's type is no one kind (`| null`, a union,
 * a `JsonRaw`) or is not one the route reads, which `jsonRefusal` names.
 * A field whose class is unwrapped in turn is written as that class's field
 * is, so its kind is followed down, at most `JSON_UNWRAP_DEPTH` classes: a
 * chain that long, or one that comes back to a class, is no one kind.
 */
export const jsonUnwrapKind = (program: CheckedProgram, table: TypeTable, info: StructInfo): i32 =>
  jsonUnwrapKindAt(program, table, info, 0)

/** How many unwrapped classes `jsonUnwrapKind` follows before it gives up. */
const JSON_UNWRAP_DEPTH: i32 = 16

/** `jsonUnwrapKind` for `info`, reached through `depth` unwrapped classes. */
const jsonUnwrapKindAt = (program: CheckedProgram, table: TypeTable, info: StructInfo, depth: i32): i32 => {
  const field = info.field(info.jsonUnwrap)
  const f: JsonField | null = field === null ? null : jsonFieldOf(program, table, field)
  if (f === null || f.nullable) {
    return 0
  }
  if (f.kind === JSON_FIELD_SCALAR) {
    if (f.scalar === T_STRING) {
      return JSON_KIND_STRING
    }
    return f.scalar === T_BOOL ? JSON_KIND_BOOLEAN : JSON_KIND_NUMBER
  }
  if (f.kind === JSON_FIELD_ENUM) {
    return table.enumStrings(f.enumType) !== null ? JSON_KIND_STRING : JSON_KIND_NUMBER
  }
  if (
    f.kind === JSON_FIELD_ARRAY ||
    f.kind === JSON_FIELD_CLASS_ARRAY ||
    f.kind === JSON_FIELD_ENUM_ARRAY ||
    f.kind === JSON_FIELD_UNION_ARRAY
  ) {
    return JSON_KIND_ARRAY
  }
  if (f.kind === JSON_FIELD_MAP) {
    return JSON_KIND_OBJECT
  }
  const cls = f.cls
  if (f.kind !== JSON_FIELD_CLASS || cls === null || cls.jsonRaw) {
    return 0
  }
  if (cls.jsonUnwrap !== "") {
    return depth < JSON_UNWRAP_DEPTH ? jsonUnwrapKindAt(program, table, cls, depth + 1) : 0
  }
  return cls.jsonNumber ? JSON_KIND_NUMBER : JSON_KIND_OBJECT
}

/**
 * Why the unwrapped variants of `union` cannot be told apart by the JSON
 * kind of their value: a variant beside them that is picked by its tag, a
 * value of no one kind, or two of one kind. `""` when they can.
 */
const jsonKindUnionRefusal = (
  program: CheckedProgram,
  table: TypeTable,
  union: i32,
  variants: StructInfo[]
): string => {
  const owners: string[] = ["", "", "", "", "", ""]
  for (const info of variants) {
    if (info.jsonUnwrap.length === 0) {
      // The words after the type are NL2865's in `src/diagnostics/codes.ts`.
      return (
        `\`${info.name}\` is picked by its tag in \`${table.typeName(union)}\`, whose other variants are unwrapped: ` +
        "a decoder picks a union's variant either by the JSON kind of its value or by its tag key, so every variant of a union is unwrapped or none is"
      )
    }
    const field = info.field(info.jsonUnwrap)
    if (field === null || jsonFieldOf(program, table, field) === null) {
      // `jsonRefusal` names the field's type.
      continue
    }
    const kind = jsonUnwrapKind(program, table, info)
    if (kind === 0) {
      // The words after the type are NL2866's in `src/diagnostics/codes.ts`.
      return (
        `\`${info.name}\` unwraps \`${field.name}\`, which is \`${table.typeName(field.type)}\`: ` +
        "an unwrapped variant is picked by the JSON kind of its value, so its field is a string, a number, a `boolean`, an enum, an array, a class or a `Map`, " +
        "with no `| null`, and not a union or a `JsonRaw`, whose kind is not one"
      )
    }
    if (kind >= 0 && kind < owners.length) {
      if (owners[kind].length > 0) {
        // The words after the kind are NL2864's in `src/diagnostics/codes.ts`.
        return (
          `\`${owners[kind]}\` and \`${info.name}\` are both written in \`${table.typeName(union)}\` as ${jsonKindWords(kind)}: ` +
          "a decoder picks an unwrapped variant by the JSON kind of the value's first token, so each variant of a union is a different kind"
        )
      }
      owners[kind] = info.name
    }
  }
  return ""
}

/**
 * Why the variants of `union` cannot share one wire: two that write their tag
 * as the same string, or two that write it under different keys; for a union
 * whose variants are unwrapped, `jsonKindUnionRefusal`'s. `""` when they can.
 */
const jsonUnionRefusal = (program: CheckedProgram, table: TypeTable, union: i32): string => {
  const variants = jsonVariantsOf(program, table, union)
  if (variants === null) {
    return ""
  }
  for (const info of variants) {
    if (info.jsonUnwrap.length > 0) {
      return jsonKindUnionRefusal(program, table, union, variants)
    }
  }
  const tags = new StringMap()
  let firstKey = ""
  let firstOwner = ""
  let at = 0
  for (const info of variants) {
    at = at + 1
    const field = jsonTagField(table, info, union)
    if (field === null) {
      continue
    }
    const wire = jsonWireTag(table, info, field)
    if (tags.has(wire)) {
      // The words after the tag are NL2720's in `src/diagnostics/codes.ts`.
      return (
        `\`${variants[tags.get(wire, 0)].name}\` and \`${info.name}\` both write their tag in \`${table.typeName(union)}\` as \`${jsonQuote(wire)}\`: ` +
        "a decoder picks a union's variant by the string its tag is written as, so each variant of a union writes a different one"
      )
    }
    tags.set(wire, at - 1)
    if (firstOwner.length === 0) {
      firstOwner = info.name
      firstKey = field.wireName
    } else if (field.wireName !== firstKey) {
      // The words after the keys are NL2721's in `src/diagnostics/codes.ts`.
      return (
        `\`${firstOwner}\` writes its tag \`${field.name}\` under the key \`${jsonQuote(firstKey)}\` and \`${info.name}\` under \`${jsonQuote(field.wireName)}\`: ` +
        "a decoder finds a union's tag before it knows which variant the object is, so every variant of a union writes its tag under the same key"
      )
    }
  }
  return ""
}

/**
 * Why a call of the route `name` (`jsonDecode`, `jsonDecodeUnion`,
 * `jsonDecodeTable` or `jsonEncode`) cannot bind its value to `type`, or `""` when it can. Every
 * class the route reaches is held to the same rule, so a nested class, an
 * array's element, a `Map`'s value, a `| null` field's class and a union's
 * variant are refused exactly as `T` is.
 */
export const jsonRefusal = (
  program: CheckedProgram,
  table: TypeTable,
  name: string,
  role: i32,
  type: i32
): string => {
  const base = table.stripNull(type)
  const union = table.isUnion(base)
  if (role === JSON_DECODE && union) {
    // The words after the type are NL2719's in `src/diagnostics/codes.ts`.
    return (
      `\`${name}\`'s value is \`${table.typeName(type)}\`, a tagged union: ` +
      "`jsonDecode` decodes into the object it is given, and which variant a document holds is known only once its tag is read, " +
      "so a union is decoded with `jsonDecodeUnion(d, prev)`, which answers the object it decoded into"
    )
  }
  if (role === JSON_DECODE_TABLE && union) {
    // The words after the comma are NL2919's in `src/diagnostics/codes.ts`.
    return (
      `\`${name}\`'s table is of \`${table.typeName(type)}\`, a tagged union, ` +
      "which a JSON table has no row for: its header names the row of one class, " +
      "so a union is decoded into a table as a field of a class"
    )
  }
  if (role === JSON_DECODE_UNION && !union) {
    // The words after the type are NL2723's in `src/diagnostics/codes.ts`.
    return (
      `\`${name}\`'s value is \`${table.typeName(type)}\`, which is not a tagged union: ` +
      "`jsonDecodeUnion` picks a variant by the object's tag and answers it, so its value is a union of classes; " +
      "a class is decoded into with `jsonDecode(d, out)`"
    )
  }
  if (union) {
    const bad = jsonBadVariant(program, table, base)
    if (bad >= 0) {
      return jsonNotClassVariant(table, name, base, bad)
    }
  }
  // Only `jsonDecodeUnion`'s value may be `| null`: the object it decodes into when there is one.
  const none: StructInfo[] = []
  const roots = type !== base && role !== JSON_DECODE_UNION ? none : jsonRootsOf(program, table, type)
  const declared: StructInfo | null = table.isStruct(base) ? program.structByType(base) : null
  if (roots.length === 0 && declared !== null && declared.layout) {
    // WP27 S4.1: a `declare class` is C's memory, filled by C, not by a decoder.
    return `\`${name}\`'s value is \`${table.typeName(base)}\`, a \`declare class\`: C reads and writes its fields, and typed JSON only those of a class Nish lays out`
  }
  if (roots.length === 0) {
    return (
      `\`${name}\`'s value is \`${table.typeName(type)}\`, which is not a class: ` +
      "typed JSON reads and writes an object through the fields of a declared class, and an interface, a generic class or any other type is not one in this version"
    )
  }
  if (union) {
    const why = jsonUnionRefusal(program, table, base)
    if (why.length > 0) {
      return why
    }
  }
  if (role === JSON_DECODE_TABLE && jsonIsTextClass(declared)) {
    return `\`${name}\`'s table is of \`${table.typeName(type)}\`, which a JSON table has no row for: its header names the row of a class with fields, so a raw value or a number is decoded into a table as a field of one`
  }
  const decode = role !== JSON_ENCODE
  const classes = jsonClasses(program, table, roots)
  if (decode) {
    const why = jsonCoerceRefusal(name, role, classes)
    if (why.length > 0) {
      return why
    }
  }
  for (const info of classes) {
    // Its fields are the address, the length and the capacity of its block,
    // which `hidesBuilderField` keeps from a program that reads them by name.
    if (info.builder) {
      // The words after the call are NL2918's in `src/diagnostics/codes.ts`.
      return `\`${name}\` cannot handle a \`Builder\`, whose fields are the address and size of its bytes: read or write the \`string\` its \`toString()\` answers`
    }
    if (info.jsonNumber || info.jsonRaw) {
      continue
    }
    for (const field of info.fields) {
      if (!jsonOnWire(info, field)) {
        continue
      }
      const f = jsonFieldOf(program, table, field)
      if (f === null) {
        const inner = jsonUnionIn(program, table, field.type)
        if (inner >= 0) {
          const bad = jsonBadVariant(program, table, inner)
          if (bad >= 0) {
            return jsonNotClassVariant(table, name, inner, bad)
          }
        }
        // The words up to `| null` are NL2485's in `src/diagnostics/codes.ts`, and the
        // kinds added since follow them.
        return (
          `\`${name}\` cannot handle \`${info.name}.${field.name}\`, which is \`${table.typeName(field.type)}\`: ` +
          "a field read or written as JSON is an `i32`, `u32`, `i64`, `f64`, `boolean`, `string` or a declared class, " +
          "an array of one of those, or a `string`, a class or an array with `| null`; " +
          "a `u64` and an enum are too, alone or in an array, and so is a `Map` whose keys are `string` " +
          "and whose values are any of these, with `| null` or not; " +
          "so are a union of classes, alone, with `| null` or in an array, and a variant's tag"
        )
      }
      if (role === JSON_DECODE_TABLE && field.jsonNoRow !== "") {
        // The words after the field are NL2919's in `src/diagnostics/codes.ts`.
        return (
          `\`${name}\` cannot write the default of \`${info.name}.${field.name}\`, ` +
          `which a JSON table has no row for: ${field.jsonNoRow}, ` +
          "and a table is written from its classes' own defaults, with no constructor called"
        )
      }
      // A union is checked wherever the field reaches it: in the field, or as what a `Map` holds.
      let v: JsonField | null = f
      while (v !== null) {
        if (v.union >= 0 && v.variants.length > 0) {
          const why = jsonUnionRefusal(program, table, v.union)
          if (why.length > 0) {
            return why
          }
        }
        if (role === JSON_DECODE_TABLE && !jsonTableHasRow(v.kind)) {
          return `\`${name}\` cannot write \`${info.name}.${field.name}\`, which a JSON table has no row for`
        }
        v = v.value
      }
      if (decode && field.readonly && f.kind !== JSON_FIELD_TAG) {
        // The words after the field are NL2487's in `src/diagnostics/codes.ts`.
        return (
          `\`${info.name}.${field.name}\` is \`readonly\`, and \`jsonDecode\` assigns every field of the class it decodes into` +
          (role === JSON_DECODE_UNION ? ", as `jsonDecodeUnion` does every field but a variant's tag" : "")
        )
      }
    }
  }
  if (decode) {
    for (const info of jsonMadeClasses(program, table, roots, role === JSON_DECODE_UNION)) {
      const ctor = info.ctor
      // A constructor's first parameter is `this`.
      if (ctor !== null && ctor.paramTypes.length > 1) {
        return (
          `\`${name}\` makes a \`${info.name}\` with \`new ${info.name}()\`, and its constructor takes ${ctor.paramTypes.length - 1} parameter(s): ` +
          // The words up to `takes none` are NL2488's in `src/diagnostics/codes.ts`.
          "an array's element and a `| null` field's object are made by the decoder with no arguments, so their class's constructor takes none" +
          ", and so is a `Map`'s value, one for each key, and a union's variant"
        )
      }
    }
  }
  return ""
}

/**
 * Why a decode reaching `classes` cannot coerce, or `""`: every class it
 * reaches is a `coerce` class or none is, since a class's decode either
 * repairs what it reads or refuses it, and `jsonDecodeUnion` does not coerce
 * in this version. A `coerce` class is decoded through `jsonDecodeCoerce`
 * or `jsonDecodeTableCoerce` alone, and those decode nothing else, so the repair state lives in
 * `JsonCoerceDecoder` and a strict decode's `JsonDecoder` holds none of it.
 * `JsonNumber` and `JsonRaw` are read whole and take no part.
 */
const jsonCoerceRefusal = (name: string, role: i32, classes: StructInfo[]): string => {
  const coerces = name === JSON_DECODE_COERCE || name === JSON_DECODE_TABLE_COERCE
  let coerced: StructInfo | null = null
  let strict: StructInfo | null = null
  for (const info of classes) {
    if (info.jsonNumber || info.jsonRaw) {
      continue
    }
    if (info.jsonCoerce && coerced === null) {
      coerced = info
    } else if (!info.jsonCoerce && strict === null) {
      strict = info
    }
  }
  let detail = ""
  if (coerced === null && coerces && strict !== null) {
    detail = `\`${strict.name}\`, which is not a \`coerce\` class, through \`JsonCoerceDecoder\``
  } else if (coerced === null) {
    return ""
  } else if (role === JSON_DECODE_UNION) {
    detail = `\`${coerced.name}\`, a \`coerce\` class, with \`jsonDecodeUnion\`, which does not coerce in this version`
  } else if (strict !== null) {
    detail = `\`${coerced.name}\`, a \`coerce\` class, and \`${strict.name}\`, which is not one`
  } else if (!coerces) {
    const instead = role === JSON_DECODE_TABLE ? JSON_DECODE_TABLE_COERCE : JSON_DECODE_COERCE
    detail = `\`${coerced.name}\`, a \`coerce\` class, through \`JsonDecoder\`, which does not coerce: it is decoded with \`${instead}(c, out)\``
  } else {
    return ""
  }
  // The words after the detail are NL2903's in `src/diagnostics/codes.ts`.
  return (
    `\`${name}\` decodes ${detail}: ` +
    "a coerced decode repairs every value it reads, so every class one decode reaches is a `coerce` class or none is, " +
    "and a union is coerced only as a `| null` field of one"
  )
}

/** The method of `JsonDecoder` and of `JsonWriter` for a value of a scalar type: its name in the language. */
export const jsonScalarMethod = (type: i32): string => {
  if (type === T_I32) {
    return "i32"
  }
  if (type === T_U32) {
    return "u32"
  }
  if (type === T_I64) {
    return "i64"
  }
  if (type === T_U64) {
    return "u64"
  }
  if (type === T_F64) {
    return "f64"
  }
  return type === T_BOOL ? "boolean" : "string"
}

/** The `JsonDecoder` method a scalar or a scalar array is read with: `i32`, or `i32Array` / `i32ArrayOrNull`. */
export const jsonDecodeMethod = (f: JsonField): string => {
  const scalar = jsonScalarMethod(f.scalar)
  if (f.kind !== JSON_FIELD_ARRAY) {
    return scalar
  }
  return f.nullable ? `${scalar}ArrayOrNull` : `${scalar}Array`
}

/** The type's part of an encoding helper's name, as in `jsonEncodeI32Array`. */
const jsonHelperPart = (type: i32): string => {
  if (type === T_U32) {
    return "U32"
  }
  if (type === T_I64) {
    return "I64"
  }
  if (type === T_U64) {
    return "U64"
  }
  if (type === T_F64) {
    return "F64"
  }
  if (type === T_BOOL) {
    return "Boolean"
  }
  return type === T_STRING ? "String" : "I32"
}

/**
 * The `nish/json-typed` function a value is written with, when it is not one
 * call of the writer: a `u64`, a `string | null` and an array of scalars or
 * strings. `""` for every other value.
 */
export const jsonEncodeHelper = (f: JsonField): string => {
  if (f.kind === JSON_FIELD_SCALAR) {
    if (f.scalar === T_U64) {
      return "jsonEncodeU64"
    }
    return f.nullable ? "jsonEncodeStringOrNull" : ""
  }
  if (f.kind !== JSON_FIELD_ARRAY) {
    return ""
  }
  return f.nullable
    ? `jsonEncode${jsonHelperPart(f.scalar)}ArrayOrNull`
    : `jsonEncode${jsonHelperPart(f.scalar)}Array`
}

/** The `Map` methods the code written for a map calls: to fill one, and to walk one. A table holds no `Map`. */
const jsonMapMethods = (role: i32): string[] => {
  if (role === JSON_DECODE_TABLE) {
    return []
  }
  return role === JSON_ENCODE ? ["walkNext", "keyAt", "valueAt"] : ["clear", "has", "set"]
}

/**
 * Adds to `names` the `JsonDecoder` methods the code written for a union's
 * object calls: to find its tag, and to read on past it; for a union whose
 * `variants` are unwrapped, the one that reads its value's kind. Added one by
 * one, so a loop that calls it leaves nothing behind.
 */
const jsonAddUnionMethods = (names: StringSet, variants: StructInfo[]): void => {
  if (variants.length > 0 && variants[0].jsonUnwrap.length > 0) {
    names.add("unionKind")
    return
  }
  names.add("unionTag")
  names.add("unknownTag")
  names.add("enterUnion")
  names.add("keyLength")
  names.add("keyByte")
  names.add("keyIs")
}

/**
 * Adds to `names` what reads or writes the class `info` when it is one of
 * `nish/json-typed`'s leaves: a `JsonNumber`'s number or a `JsonRaw`'s value.
 */
const jsonAddLeafMethod = (names: StringSet, decode: boolean, info: StructInfo): void => {
  if (info.jsonNumber) {
    names.add(decode ? "number" : "jsonEncodeNumber")
  }
  if (info.jsonRaw) {
    names.add(decode ? "raw" : "jsonEncodeRaw")
  }
}

/**
 * Whether a missing optional key can reset a `JsonNumber` field of `info` in
 * place (`emitJsonReset`). A class a reset reaches is decoded itself, so
 * asking each class this covers every number a reset reaches; a field the
 * reset never reaches only costs the method an unused copy.
 */
const jsonResetsNumber = (program: CheckedProgram, info: StructInfo): boolean => {
  for (const field of info.fields) {
    const cls = program.structByType(field.type)
    if (cls !== null && cls.jsonNumber) {
      return true
    }
  }
  return false
}

/**
 * The names of every method of the receiver and every helper the code for a
 * route from `roots` calls. `union` says the roots are the variants of the
 * union the route's value is.
 */
const jsonRouteNames = (
  program: CheckedProgram,
  table: TypeTable,
  role: i32,
  roots: StructInfo[],
  union: boolean
): StringSet => {
  const names = new StringSet()
  const decode = role !== JSON_ENCODE
  if (decode && union) {
    jsonAddUnionMethods(names, roots)
  }
  if (!decode && union) {
    // A union's encoding writes `null` for a tag no variant has.
    names.add("nullValue")
  }
  if (decode) {
    for (const name of [
      "beginObject",
      "nextField",
      "keyLength",
      "keyByte",
      "keyIs",
      "unknownField",
      "duplicateField",
      "missingField",
      "finish",
    ]) {
      names.add(name)
    }
  } else {
    for (const name of ["beginObject", "key", "keyQuoted", "endObject"]) {
      names.add(name)
    }
  }
  if (role === JSON_DECODE_TABLE) {
    // The two span readers that convert, of a coerce decoder, and a rest field's own room.
    for (const name of ["stringSpan", "numberSpan", "mapRoom"]) {
      names.add(name)
    }
  }
  for (const root of roots) {
    jsonAddLeafMethod(names, decode, root)
  }
  for (const info of jsonClasses(program, table, roots)) {
    if (decode && jsonUnknownPolicy(info) !== JsonUnknown.Decoder) {
      names.add("unknownFieldAs")
    }
    if (decode && info.jsonCoerce) {
      // A coerce class steps over what it cannot take and logs each repair.
      for (const name of [
        "coerceBegin",
        "coerceFinish",
        "coerceMark",
        "coerceRecover",
        "coerceDuplicate",
        "coerceMissing",
        "unknownFieldAs",
      ]) {
        names.add(name)
      }
    }
    if (decode && jsonResetsNumber(program, info)) {
      names.add("resetNumber")
    }
    if (info.jsonRest.length > 0) {
      // A class's rest field is emptied, filled and written by these.
      names.add(decode ? "restBegin" : "jsonEncodeRest")
      if (decode) {
        names.add("restField")
      }
    }
  }
  for (const f of jsonValues(program, table, roots)) {
    const cls = f.cls
    if (cls !== null) {
      jsonAddLeafMethod(names, decode, cls)
    }
    for (const variant of f.variants) {
      jsonAddLeafMethod(names, decode, variant)
    }
    const isUnion = f.kind === JSON_FIELD_UNION || f.kind === JSON_FIELD_UNION_ARRAY
    const holdsObject =
      f.kind === JSON_FIELD_CLASS || f.kind === JSON_FIELD_CLASS_ARRAY || f.kind === JSON_FIELD_MAP || isUnion
    const isEnum = f.kind === JSON_FIELD_ENUM || f.kind === JSON_FIELD_ENUM_ARRAY
    const isArray =
      f.kind === JSON_FIELD_CLASS_ARRAY ||
      f.kind === JSON_FIELD_ENUM_ARRAY ||
      f.kind === JSON_FIELD_UNION_ARRAY
    if (f.kind === JSON_FIELD_TAG) {
      // A tag is checked against its wire string, and written as one.
      names.add(decode ? "tagValue" : "string")
      continue
    }
    if (decode) {
      if (isUnion) {
        jsonAddUnionMethods(names, f.variants)
      }
      if (isEnum && table.enumStrings(f.enumType) !== null) {
        // A string enum's string is matched as a key is.
        names.add("enumString")
        names.add("keyLength")
        names.add("keyByte")
        names.add("keyIs")
        names.add("wrongType")
      } else if (isEnum) {
        names.add("i32")
        names.add("wrongType")
      } else if (!holdsObject) {
        names.add(jsonDecodeMethod(f))
      }
      if (f.nullable) {
        names.add("takeNull")
      }
      const field = f.field
      if (field !== null && jsonConstraintOf(field, JSON_KEYWORD_PATTERN) !== null) {
        names.add(JSON_HELD_PATTERNS_READ)
        names.add(JSON_HELD_PATTERNS_KEEP)
      }
      if (isArray) {
        names.add("beginArray")
        names.add("nextElement")
      }
      if (f.kind === JSON_FIELD_MAP) {
        names.add("mapRoom")
        names.add("key")
      }
      if (role === JSON_DECODE_TABLE && f.kind === JSON_FIELD_ARRAY) {
        // A table's list is read an item at a time, not through a reader of a whole array.
        names.add("beginArray")
        names.add("nextElement")
        names.add(jsonScalarMethod(f.scalar))
      }
      continue
    }
    const helper = jsonEncodeHelper(f)
    if (helper.length > 0) {
      names.add(helper)
    } else if (isEnum) {
      names.add(table.enumStrings(f.enumType) !== null ? "string" : "i32")
    } else if (!holdsObject) {
      names.add(jsonScalarMethod(f.scalar))
    }
    // A union's encoding writes `null` for a tag no variant has, so it calls
    // `nullValue` whether or not the field is nullable.
    if ((f.nullable && holdsObject) || isUnion) {
      names.add("nullValue")
    }
    if (isArray) {
      names.add("beginArray")
      names.add("endArray")
    }
  }
  return names
}

/**
 * Adds to `out` the `nish/json-constraints` check of each constraint on a
 * field `roots` reach, once each: they are functions of that module, not
 * methods of the decoder, so the caller declares them as it does a helper.
 */
const jsonAddChecks = (
  program: CheckedProgram,
  table: TypeTable,
  roots: StructInfo[],
  out: FunctionSig[]
): void => {
  const seen = new Set<string>()
  for (const f of jsonValues(program, table, roots)) {
    const field = f.field
    if (field === null) {
      continue
    }
    for (const c of field.jsonConstraints) {
      const check = c.check
      if (check !== null && !seen.has(check.name)) {
        seen.add(check.name)
        out.push(check)
      }
    }
  }
}

/** The `JsonDecoder` that `receiver` wraps as its field `d`, when it is `JsonCoerceDecoder`. */
const jsonWrappedDecoder = (program: CheckedProgram, receiver: StructInfo): StructInfo | null => {
  if (receiver.name !== JSON_COERCE_DECODER) {
    return null
  }
  const field = receiver.field("d")
  return field === null ? null : program.structByType(field.type)
}

/** Whether `cls` is read as the text it was written in: `JsonRaw` or `JsonNumber`. */
export const jsonIsTextClass = (cls: StructInfo | null): boolean =>
  cls !== null && (cls.jsonRaw || cls.jsonNumber)

/**
 * Whether a table has words for a field of `kind`. A kind it does not name is
 * refused, so one added to typed JSON later is an error here until
 * docs/json-views.md gives it a row, and never a table of wrong words.
 */
const jsonTableHasRow = (kind: i32): boolean => {
  switch (kind) {
    case JSON_FIELD_SCALAR:
    case JSON_FIELD_CLASS:
    case JSON_FIELD_ARRAY:
    case JSON_FIELD_CLASS_ARRAY:
    case JSON_FIELD_ENUM:
    case JSON_FIELD_ENUM_ARRAY:
    case JSON_FIELD_MAP:
    case JSON_FIELD_UNION:
    case JSON_FIELD_UNION_ARRAY:
    case JSON_FIELD_TAG:
      return true
    default:
      return false
  }
}

/** The `JsonTableWriter` a `JsonTable`, the type `table`, fills its words through. */
export const jsonTableWriter = (program: CheckedProgram, table: i32): StructInfo | null => {
  const info = program.structByType(table)
  const field: FieldInfo | null = info?.field("writer") ?? null
  return field === null ? null : program.structByType(field.type)
}

/**
 * Adds to `out` what the code written for a table calls on the `JsonTable`
 * and on its writer. Every name `table.ts` beside this file gives
 * `jsonTableCall`, and the four that end a run, because which ones a class
 * needs follows its fields and one it does not need costs an unused copy. One
 * missing here is an undefined symbol at the link.
 */
const jsonAddTableMethods = (program: CheckedProgram, table: i32, out: FunctionSig[]): void => {
  const info = program.structByType(table)
  const writer = jsonTableWriter(program, table)
  if (info === null || writer === null) {
    return
  }
  for (const name of ["begin", "take"]) {
    const method = info.method(name)
    if (method !== null) {
      out.push(method)
    }
  }
  const calls = [
    "set",
    "flag",
    "push",
    "alloc",
    "mark",
    "closeList",
    "openMap",
    "hasKey",
    "entry",
    "restLost",
    "closeMap",
    "text",
    "stringSpan",
    "textSpan",
    "rawSpan",
    "numberSpan",
    "numberAt",
    "count",
    "listI32",
    "listU32",
    "listI64",
    "listU64",
    "listBoolean",
    "listString",
    "again",
    "againCoerce",
    "seal",
    "sealCoerce",
  ]
  for (const name of calls) {
    const method = writer.method(name)
    if (method !== null) {
      out.push(method)
    }
  }
}

/**
 * Everything the code written for `sig` calls, besides its own functions and
 * the runtime's: the receiver's methods (`JsonDecoder`'s or `JsonWriter`'s)
 * and `nish/json-typed`'s helpers that it names, the methods of each `Map` it
 * fills or walks, and the constructor of each class and map a decoding makes;
 * for a table, the methods of the `JsonTable` and its writer instead of those.
 * `program` is the module the template is in, which has every layout the
 * instantiation reaches.
 */
export const jsonRouteCallees = (
  program: CheckedProgram,
  table: TypeTable,
  sig: FunctionSig
): FunctionSig[] => {
  const out: FunctionSig[] = []
  const instance = sig.instance
  if (instance === null || instance.typeArgs.length !== 1 || sig.paramTypes.length !== 2) {
    return out
  }
  const receiver = program.structByType(sig.paramTypes[0])
  const roots = jsonRootsOf(program, table, instance.typeArgs[0])
  if (receiver === null || roots.length === 0) {
    return out
  }
  const union = table.isUnion(table.stripNull(instance.typeArgs[0]))
  const names = jsonRouteNames(program, table, instance.jsonRoute, roots, union)
  // `JsonCoerceDecoder` reads through the `JsonDecoder` it wraps: a method
  // it does not have is that decoder's.
  const inner = jsonWrappedDecoder(program, receiver)
  let i = 0
  while (i < names.size()) {
    let method = receiver.method(names.at(i))
    if (method === null && inner !== null) {
      method = inner.method(names.at(i))
    }
    if (method !== null) {
      out.push(method)
    }
    i = i + 1
  }
  for (const fn of program.functions) {
    if (fn.instance === null && fn.definedIn(program.source) && names.has(fn.sourceName)) {
      out.push(fn)
    }
  }
  const decode = instance.jsonRoute !== JSON_ENCODE
  const methods = jsonMapMethods(instance.jsonRoute)
  for (const map of jsonMaps(program, table, roots, false)) {
    for (const name of methods) {
      const method = map.method(name)
      if (method !== null) {
        out.push(method)
      }
    }
  }
  if (decode) {
    jsonAddChecks(program, table, roots, out)
  }
  if (instance.jsonRoute === JSON_DECODE_TABLE) {
    // It makes no object: neither a class of the document nor a map.
    jsonAddTableMethods(program, sig.paramTypes[1], out)
  } else if (decode) {
    for (const info of jsonMadeClasses(program, table, roots, union)) {
      const ctor = info.ctor
      if (ctor !== null) {
        out.push(ctor)
      }
    }
    for (const map of jsonMaps(program, table, roots, true)) {
      const ctor = map.ctor
      if (ctor !== null) {
        out.push(ctor)
      }
    }
  }
  return out
}
