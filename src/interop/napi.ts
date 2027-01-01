// `--emit-napi <shim.c>`: a Node-API (N-API) shim that turns every external
// function whose types JS can carry into a JS function
// (stage0's `src/interop/napi.ts`, WP8).
//
// The shim is plain C against node_api.h (Node's stable ABI, so the addon
// survives Node upgrades without a rebuild). Per function it:
//   1. reads the arguments (`napi_get_cb_info`) and checks the count,
//   2. type-checks and converts each one:
//        number   a JS number; ToInt32 semantics in i32 mode (like `x | 0`)
//        integer<Lo, Hi>  a JS number read as a double (`napi_get_value_double`),
//                 which must be an integer in [Lo, Hi] or the call throws a
//                 RangeError naming the function, the parameter and the range
//                 (WP31 §9). ToInt32 would wrap 4294967301 to 5, which is in
//                 range, so the value is judged before it is converted.
//        u8 u16 u32  a JS number through ToUint32 (`napi_get_value_uint32`),
//                 then the width's own modulus, so 300 reaches a `u8` as 44
//                 exactly as `new Uint8Array([300])[0]` does
//        f32      a JS number rounded to nearest through `nish_napi_f32`
//        boolean  a JS boolean
//        i64 u64  a JS bigint (`napi_get_value_bigint_{int,uint}64`)
//        string   a JS string, copied into an arena `nish_str`
//                 (`napi_get_value_string_utf8`, measured first, then copied)
//        Int32Array / Float32Array / Float64Array / BigInt64Array
//                 a JS typed array of exactly that kind, *borrowed*: the
//                 `nish_array` header is built on the C stack over the typed
//                 array's own bytes (`napi_get_typedarray_info`), so nothing
//                 is copied and writes through the parameter land in the
//                 caller's buffer. The callee must not retain the pointer
//                 beyond the call (the arena does not own it), and a `push`
//                 that grows the array moves it into the arena, invisibly to JS.
//   3. calls the compiled function through its C ABI,
//   4. boxes the result: `napi_create_int32` / `napi_create_uint32` (so a `u32`
//      above 2^31 arrives positive) / `napi_create_double` /
//      `napi_get_boolean` / `napi_create_bigint_{int,uint}64`, `undefined` for
//      void, `napi_create_string_utf8` for a string, and a fresh typed array
//      (`napi_create_arraybuffer` + memcpy + `napi_create_typedarray`) for an
//      array, so the JS value never aliases the arena.
// A violated check throws a TypeError naming the function and parameter.
//
// Functions that touch the arena (a string or array parameter or result)
// bracket the call with `nish_arena_mark` / `nish_arena_release`: every arena
// string or array made for the call is recycled before the wrapper returns,
// so a host never has to reset the arena for bridged calls. `nish_reset_arena`
// / `nish_free_arena` are still exported for hosts that want to.
//
// Under `--emit-napi-async` each export also gets a `<name>Async` twin, which
// runs it on libuv's thread pool (WP24 A1). The arena is thread-local and a
// typed array is lent only for one callback, so nothing is borrowed there:
// strings and arrays cross both ways in `malloc`ed copies the work item owns
// (WP97 S3, docs/security/napi.md).
//
// This is the most host-shaped of the five generators, because stage0's `src/` models
// a reader and a boxer as records of closures. Closures are what the language
// does not have, so a `Reader` and a `Boxer` here are **data with a kind**,
// and `napiReaderLines` / `napiBoxerCall` switch on that kind to write the same lines.
// The generated C is identical to the character; the difference is only in
// which side of the record holds the code.
//
// Build: scripts/build.sh <modules.ll> runtime/runtime.c <shim.c> -o x.node --profile napi

import { internalErrorFor } from "../support/ice"
import { CLI, LANGUAGE, RUNTIME_HEADER } from "../driver/branding"
import { Compilation } from "../driver/compilation"
import {
  banner,
  cFunctionName,
  cNamesBeside,
  cPrototype,
  cResultName,
  cResultWord,
  cType,
  ExternalFunction,
  jsExportName,
  POS_PARAM,
  POS_RETURN,
  pushAll,
  resultDefinitions,
  spaceAfter,
  tsKeyword,
  tsSignatureLine,
  TypedView,
  typedView,
  withoutHandles,
} from "./abi"
import { StructInfo } from "../checker/program"
import {
  K_RESULT,
  T_BOOL,
  T_F32,
  T_F64,
  T_I16,
  T_I32,
  T_I64,
  T_I8,
  T_STRING,
  T_U16,
  T_U32,
  T_U64,
  T_U8,
  T_VOID,
  TypeTable,
} from "../checker/types"

const CHAR_UNDERSCORE: i32 = 95

/**
 * `a Float64Array`, `an Int32Array`, `a Uint8Array`.
 *
 * WP30: `u` is deliberately not in the set. The article follows the vowel
 * *sound*, not the letter, and every `u`-initial noun this reaches is a
 * `Uint8Array` / `Uint16Array` / `Uint32Array` — "you-int", which takes `a`
 * the way "a user" does. The rule held by accident while `Int32Array` was the
 * only vowel-initial constructor in the table, and the unsigned rows are what
 * made it observable: `must be an Uint8Array` is what a host used to read.
 */
const withArticle = (noun: string): string => `${napiStartsWithVowel(noun) ? "an" : "a"} ${noun}`

const napiStartsWithVowel = (noun: string): boolean => {
  if (noun.length === 0) {
    return false
  }
  const first = noun.substring(0, 1)
  return (
    first === "a" ||
    first === "e" ||
    first === "i" ||
    first === "o" ||
    first === "A" ||
    first === "E" ||
    first === "I" ||
    first === "O"
  )
}

// How a JS value becomes a parameter of this type. stage0's `src/` writes the lines
// with a closure per shape; here the shape is a tag and the switch in
// `readerLines` writes them.
const READ_SCALAR: i32 = 0
const READ_STRING: i32 = 1
const READ_RESULT: i32 = 2
const READ_VIEW: i32 = 3

/** The double-to-float conversion: a call rather than a cast, defined by the shim itself. */
const F32_HELPER: string = "nish_napi_f32"

/**
 * How N-API reads one scalar, and how what it wrote becomes a C variable of
 * the parameter's own type.
 *
 * `raw` is the type the getter writes, and it differs from `c` exactly where
 * N-API has no getter of that width: `napi_get_value_uint32` is the only
 * unsigned getter for a JS number, so `u8` and `u16` are read as a `uint32_t`
 * and then narrowed by `open` / `close`, and `f32` is read as a `double`. An
 * empty `open` means the getter already writes `c`.
 *
 * Out-of-range JS numbers truncate, they do not throw: 300 reaches a `u8`
 * parameter as 44 and -1 reaches a `u32` as 4294967295, which is what
 * JavaScript itself does storing a number into a typed array. The reasoning is
 * written out over `ScalarReader` in stage0's `src/interop/napi.ts`.
 */
export class ScalarReader {
  jsType: string
  tag: string
  getter: string
  /** C type of the parameter itself. */
  c: string
  /** C type the getter writes; the same as `c` when nothing is narrowed. */
  raw: string
  /** `open` + the raw temporary + `close` is the value as a `c`; empty `open` means no temporary. */
  open: string
  close: string
  /** The bigint getters take a trailing `bool *lossless`. */
  lossless: boolean

  constructor(
    jsType: string,
    tag: string,
    getter: string,
    c: string,
    raw: string,
    open: string,
    close: string,
    lossless: boolean
  ) {
    this.jsType = jsType
    this.tag = tag
    this.getter = getter
    this.c = c
    this.raw = raw
    this.open = open
    this.close = close
    this.lossless = lossless
  }
}

/** A getter that writes the parameter's own type: no temporary, no narrowing. */
const napiDirectReader = (
  jsType: string,
  tag: string,
  getter: string,
  c: string,
  lossless: boolean
): ScalarReader => new ScalarReader(jsType, tag, getter, c, c, "", "", lossless)

/** `napi_get_value_uint32` writes a `uint32_t`; `u8` and `u16` are one cast away from it. */
const napiUnsignedReader = (c: string): ScalarReader => {
  const open = c === "uint32_t" ? "" : `(${c})`
  return new ScalarReader("number", "napi_number", "napi_get_value_uint32", c, "uint32_t", open, "", false)
}

/**
 * `i8` and `i16`, one cast away from the `int32_t` the getter writes. The cast
 * keeps the low bits in two's complement on every compiler a Node addon builds
 * with, which is what `toI8` and `toI16` answer.
 */
const napiNarrowSignedReader = (c: string): ScalarReader =>
  new ScalarReader("number", "napi_number", "napi_get_value_int32", c, "int32_t", `(${c})`, "", false)

/**
 * `SCALAR_READERS` in stage0's `src/`, which is a record keyed by type kind. `null` for
 * a type N-API has no getter for at all — a class, an array, a nullable — and
 * that is what keeps such a parameter out of this shim.
 */
const napiScalarReader = (table: TypeTable, t: i32): ScalarReader | null => {
  switch (table.kindOf(t)) {
    case T_I32:
      return napiDirectReader("number", "napi_number", "napi_get_value_int32", "int32_t", false)
    case T_F64:
      return napiDirectReader("number", "napi_number", "napi_get_value_double", "double", false)
    case T_BOOL:
      return napiDirectReader("boolean", "napi_boolean", "napi_get_value_bool", "bool", false)
    case T_I64:
      return napiDirectReader("bigint", "napi_bigint", "napi_get_value_bigint_int64", "int64_t", true)
    case T_U64:
      return napiDirectReader("bigint", "napi_bigint", "napi_get_value_bigint_uint64", "uint64_t", true)
    case T_I8:
      return napiNarrowSignedReader("int8_t")
    case T_I16:
      return napiNarrowSignedReader("int16_t")
    case T_U8:
      return napiUnsignedReader("uint8_t")
    case T_U16:
      return napiUnsignedReader("uint16_t")
    case T_U32:
      return napiUnsignedReader("uint32_t")
    case T_F32:
      // C leaves a double-to-float conversion undefined when the value is out
      // of range, so `f32` goes through the helper rather than a bare cast.
      return new ScalarReader(
        "number",
        "napi_number",
        "napi_get_value_double",
        "float",
        "double",
        `${F32_HELPER}(`,
        ")",
        false
      )
    default:
      return null
  }
}

/** `napi_get_value_int32(env, <value>, <dest>)`, plus the `&nish_lossless` the bigint getters take. */
const napiScalarGet = (s: ScalarReader, value: string, dest: string): string => {
  if (s.lossless) {
    return `${s.getter}(env, ${value}, ${dest}, &nish_lossless)`
  }
  return `${s.getter}(env, ${value}, ${dest})`
}

export class Reader {
  kind: i32
  /** The JS type named in the TypeError. */
  jsType: string
  /** Needs the shared `napi_valuetype type` local. */
  usesTypeof: boolean
  /** Allocates in the arena or borrows JS memory: the call is arena-scoped. */
  arena: boolean
  /** Reads an `f32` somewhere, so the shim needs the `nish_napi_f32` helper. */
  usesF32: boolean
  /** `READ_SCALAR`: the getter and the C declaration. */
  scalar: ScalarReader | null
  /** `READ_VIEW`: the typed array, and the `const nish_array *` the callee takes. */
  view: TypedView | null
  cDecl: string
  /** `READ_RESULT`: the packed word, and the reader for each arm (`null` ok arm = `Result<void, E>`). */
  word: string
  okScalar: ScalarReader | null
  errScalar: ScalarReader | null
  /**
   * `READ_SCALAR` for a ranged parameter (WP31 §9): the double read is checked
   * against `[lo, hi]`, which `interval` spells for the message; `""` for any
   * other parameter.
   */
  interval: string
  lo: i32
  hi: i32

  constructor(kind: i32, jsType: string, usesTypeof: boolean, arena: boolean) {
    this.kind = kind
    this.jsType = jsType
    this.usesTypeof = usesTypeof
    this.arena = arena
    this.usesF32 = false
    this.scalar = null
    this.view = null
    this.cDecl = ""
    this.word = ""
    this.okScalar = null
    this.errScalar = null
    this.interval = ""
    this.lo = 0
    this.hi = 0
  }
}

const napiReader = (table: TypeTable, t: i32, written: boolean): Reader | null => {
  if (table.isRanged(t)) {
    return napiRangedReader(table, t)
  }
  const scalar = napiScalarReader(table, t)
  if (scalar !== null) {
    const out = new Reader(READ_SCALAR, scalar.jsType, true, false)
    out.scalar = scalar
    out.usesF32 = table.kindOf(t) === T_F32
    return out
  }
  if (table.kindOf(t) === T_STRING) {
    return new Reader(READ_STRING, "string", true, true)
  }
  // WP17: a `Result` the ABI packs is read from the object JS models it with,
  // `{ ok: true, value }` / `{ ok: false, error }` — the same shape the shim
  // hands back. Only the arm `ok` selects is read, because only that one is
  // meaningful; the other stays whatever the initialiser left.
  if (table.kindOf(t) === K_RESULT && table.resultByValue(t)) {
    return napiResultReader(table, t)
  }
  const view = typedView(table, t)
  if (view !== null) {
    const out = new Reader(READ_VIEW, view.ctor, false, true)
    out.view = view
    out.cDecl = cType(table, t, POS_PARAM, written)
    return out
  }
  return null
}

/**
 * The reader for a ranged argument (WP31 §9). It is read as a double, because
 * the int32 getter is ToInt32 and would hand the check a value already wrapped
 * into the range, then checked, and only then narrowed to the `int32_t` the
 * callee takes. It is not in `napiScalarReader`, so a range inside a `Result`
 * payload stays a type the shim does not carry.
 */
const napiRangedReader = (table: TypeTable, t: i32): Reader => {
  const scalar = new ScalarReader(
    "number",
    "napi_number",
    "napi_get_value_double",
    "int32_t",
    "double",
    "(int32_t)",
    "",
    false
  )
  const out = new Reader(READ_SCALAR, scalar.jsType, true, false)
  out.scalar = scalar
  out.interval = `[${table.rangeLo(t)}, ${table.rangeHi(t)}]`
  out.lo = table.rangeLo(t)
  out.hi = table.rangeHi(t)
  return out
}

/**
 * The reader for a packed `Result` argument. Each arm is read with its own
 * scalar getter, straight into the union member when the getter writes that
 * member's type and through a temporary when it does not — a `u8` error or an
 * `f32` value narrows exactly as the same payload does at a plain parameter.
 */
const napiResultReader = (table: TypeTable, t: i32): Reader | null => {
  const ok = table.okOf(t)
  const err = table.errOf(t)
  const isVoidOk = table.kindOf(ok) === T_VOID
  const error = napiScalarReader(table, err)
  if (error === null) {
    return null
  }
  let value: ScalarReader | null = null
  if (!isVoidOk) {
    value = napiScalarReader(table, ok)
    if (value === null) {
      return null
    }
  }
  // A bigint payload would need the `lossless` out-parameter, and a 64-bit
  // payload is too wide for the packed word to begin with.
  if (error.lossless) {
    return null
  }
  if (value !== null && value.lossless) {
    return null
  }
  const out = new Reader(READ_RESULT, "Result object", false, false)
  out.word = cResultWord(table, t)
  // A `null` ok arm is the no-op of `Result<void, E>`: there is nothing to read.
  out.okScalar = value
  out.errScalar = error
  out.usesF32 = table.kindOf(ok) === T_F32 || table.kindOf(err) === T_F32
  return out
}

// How a wrapper gives up: throw, release the arena and throw, or -- once it has
// handed a promise back -- reject that promise. stage0's `src/` picks this with a closure
// per wrapper; a mode is what the language has instead, and the three spell the
// same three failing returns.
const FAIL_THROW: i32 = 0
const FAIL_RELEASE: i32 = 1
const FAIL_REJECT: i32 = 2

const napiFailCall = (mode: i32, message: string): string => {
  if (mode === FAIL_RELEASE) {
    return `nish_napi_fail_at(env, mark, "${message}")`
  }
  if (mode === FAIL_REJECT) {
    return `nish_napi_reject(env, nish_deferred, nish_promise, "${message}")`
  }
  return `nish_napi_fail(env, "${message}")`
}

/** `napiFailCall` for an argument outside its range: the same three returns, with a RangeError. */
const napiRangeFailCall = (mode: i32, message: string): string => {
  if (mode === FAIL_RELEASE) {
    return `nish_napi_range_fail_at(env, mark, "${message}")`
  }
  if (mode === FAIL_REJECT) {
    return `nish_napi_range_reject(env, nish_deferred, nish_promise, "${message}")`
  }
  return `nish_napi_range_fail(env, "${message}")`
}

/**
 * `napiReaderLines`, indented into `lines`. The lines are kept, so building
 * them inside the loop over the parameters is building what the loop keeps,
 * and the loop is told so once, here.
 */
const pushReaderLines = (
  lines: string[],
  r: Reader,
  c: string,
  i: i32,
  what: string,
  mode: i32,
  json: boolean
): void => {
  for (const line of napiReaderLines(r, c, i, what, mode, json)) {
    lines.push(`  ${line}`)
  }
}

/**
 * The reader lines of every parameter whose reader is, or is not, `arena`: all
 * of them in order with `isSplit` false, and one half when a getter splits them.
 */
const pushReaders = (
  lines: string[],
  p: Plan,
  params: string[],
  jsName: string,
  mode: i32,
  isSplit: boolean,
  arena: boolean,
  json: boolean
): void => {
  let i = 0
  while (i < p.readers.length && i < params.length) {
    if (!isSplit || p.readers[i].arena === arena) {
      const what = `${jsName}: argument ${i + 1} (${p.fn.sig.paramNames[i]})`
      pushReaderLines(lines, p.readers[i], params[i], i, what, mode, json)
    }
    i = i + 1
  }
}

/**
 * Declaration and conversion lines for parameter `c` read from `argv[i]`.
 * `what` is `<fn>: argument <n> (<name>)`, which every message here opens with.
 */
const napiReaderLines = (r: Reader, c: string, i: i32, what: string, mode: i32, json: boolean): string[] => {
  const lines: string[] = []
  switch (r.kind) {
    case READ_SCALAR: {
      const scalar = r.scalar
      if (scalar === null) {
        process.exit(internalErrorFor("napi: scalar reader without a scalar", json))
      }
      // The getter writes the parameter itself unless its width is not one
      // N-API has a getter for, and then a temporary carries the raw value.
      const narrows = scalar.open.length > 0
      const dest = narrows ? `${c}_raw` : c
      lines.push(`${scalar.raw} ${dest};`)
      lines.push(`if (napi_typeof(env, argv[${i}], &type) != napi_ok || type != ${scalar.tag})`)
      lines.push(`  return ${napiFailCall(mode, `${what} must be a ${scalar.jsType}`)};`)
      lines.push(`if (${napiScalarGet(scalar, `argv[${i}]`, `&${dest}`)} != napi_ok)`)
      lines.push(`  return ${napiFailCall(mode, `${what} could not be converted`)};`)
      // WP31 §9: in the range, which also makes the narrowing below defined,
      // and an integer, which a NaN or a fraction is not.
      if (r.interval.length > 0) {
        lines.push(`if (!(${dest} >= ${r.lo} && ${dest} <= ${r.hi} && ${dest} == (double)(int32_t)${dest}))`)
        lines.push(`  return ${napiRangeFailCall(mode, `${what} must be an integer in ${r.interval}`)};`)
      }
      if (narrows) {
        lines.push(`${scalar.c} ${c} = ${scalar.open}${dest}${scalar.close};`)
      }
      return lines
    }
    case READ_STRING: {
      // A wrapper with a promise only checks the type here: it copies into
      // memory of its own once the work item that will own the copy exists.
      if (mode !== FAIL_REJECT) {
        lines.push(`const nish_str *${c};`)
      }
      lines.push(`if (napi_typeof(env, argv[${i}], &type) != napi_ok || type != napi_string)`)
      lines.push(`  return ${napiFailCall(mode, `${what} must be a string`)};`)
      if (mode === FAIL_REJECT) {
        return lines
      }
      lines.push(`if ((${c} = nish_napi_string_arg(env, argv[${i}])) == NULL)`)
      lines.push(`  return ${napiFailCall(mode, `${what} could not be converted`)};`)
      return lines
    }
    case READ_RESULT: {
      const shape = `${what} must be { ok: true, value } or { ok: false, error }`
      const errScalar = r.errScalar
      if (errScalar === null) {
        process.exit(internalErrorFor("napi: result reader without an error arm", json))
      }
      // Each arm reads into its union member, or into a temporary the
      // narrowing below turns into that member's own type.
      const okScalar = r.okScalar
      let readOk = "napi_ok"
      let okTemp = ""
      let okAssign = ""
      if (okScalar !== null) {
        if (okScalar.open.length > 0) {
          readOk = napiScalarGet(okScalar, `${c}_arm`, `&${c}_value_raw`)
          okTemp = `${okScalar.raw} ${c}_value_raw = 0;`
          okAssign = `if (${c}_flag) ${c}.as.value = ${okScalar.open}${c}_value_raw${okScalar.close};`
        } else {
          readOk = napiScalarGet(okScalar, `${c}_arm`, `&${c}.as.value`)
        }
      }
      let readErr = napiScalarGet(errScalar, `${c}_arm`, `&${c}.as.error`)
      let errTemp = ""
      let errAssign = ""
      if (errScalar.open.length > 0) {
        readErr = napiScalarGet(errScalar, `${c}_arm`, `&${c}_error_raw`)
        errTemp = `${errScalar.raw} ${c}_error_raw = 0;`
        errAssign = `if (!${c}_flag) ${c}.as.error = ${errScalar.open}${c}_error_raw${errScalar.close};`
      }
      lines.push(`napi_value ${c}_ok, ${c}_arm;`)
      lines.push(`bool ${c}_flag;`)
      lines.push(`if (napi_get_named_property(env, argv[${i}], "ok", &${c}_ok) != napi_ok ||`)
      lines.push(`    napi_get_value_bool(env, ${c}_ok, &${c}_flag) != napi_ok)`)
      lines.push(`  return ${napiFailCall(mode, shape)};`)
      lines.push(`${r.word} ${c};`)
      lines.push(`${c}.ok = ${c}_flag;`)
      lines.push(
        `if (napi_get_named_property(env, argv[${i}], ${c}_flag ? "value" : "error", &${c}_arm) != napi_ok)`
      )
      lines.push(`  return ${napiFailCall(mode, shape)};`)
      // Only the arm the discriminant selects is read, so the temporary of the
      // other one is never written: give both a value so neither is read cold.
      if (okTemp.length > 0) {
        lines.push(okTemp)
      }
      if (errTemp.length > 0) {
        lines.push(errTemp)
      }
      lines.push(`if ((${c}_flag ? ${readOk} : ${readErr}) != napi_ok)`)
      lines.push(`  return ${napiFailCall(mode, `${what} could not be converted`)};`)
      if (okAssign.length > 0) {
        lines.push(okAssign)
      }
      if (errAssign.length > 0) {
        lines.push(errAssign)
      }
      return lines
    }
    default: {
      const view = r.view
      if (view === null) {
        process.exit(internalErrorFor("napi: view reader without a view", json))
      }
      lines.push(`nish_array ${c}_hdr; /* borrowed: the ${view.ctor}'s own bytes, for this call only */`)
      lines.push(`int ${c}_took = nish_napi_array_arg(env, argv[${i}], ${view.napiType}, &${c}_hdr);`)
      lines.push(`if (${c}_took == 0)`)
      lines.push(`  return ${napiFailCall(mode, `${what} must be ${withArticle(view.ctor)}`)};`)
      lines.push(`if (${c}_took < 0)`)
      lines.push(`  return ${napiFailCall(mode, `${what} has more than 2147483647 elements`)};`)
      if (mode !== FAIL_REJECT) {
        lines.push(`${r.cDecl}${c} = &${c}_hdr;`)
      }
      return lines
    }
  }
}

// How a returned value becomes a JS value.
const BOX_SCALAR: i32 = 0
const BOX_STRING: i32 = 1
const BOX_VIEW: i32 = 2
const BOX_RESULT: i32 = 3

export class Boxer {
  kind: i32
  arena: boolean
  /** `BOX_SCALAR`: the napi constructor, `napi_get_undefined` for `void`. */
  scalar: string
  view: TypedView | null
  /** `BOX_RESULT`: the boxer for each arm; `null` for a `void` success arm. */
  okBox: Boxer | null
  errBox: Boxer | null
  /** `BOX_RESULT`: what stands between the C value and an arm, `as.` in the packed word's union. */
  armPath: string

  constructor(kind: i32, arena: boolean) {
    this.kind = kind
    this.arena = arena
    this.scalar = ""
    this.view = null
    this.okBox = null
    this.errBox = null
    this.armPath = ""
  }
}

/**
 * The napi constructor for a scalar, or `""` when the kind has none. `void`
 * answers `napi_get_undefined`, which takes no value; `scalarBoxCall` is
 * where that difference is spelled.
 */
const napiScalarBox = (table: TypeTable, t: i32): string => {
  switch (table.kindOf(t)) {
    case T_I32:
      return "napi_create_int32"
    case T_I8:
    case T_I16:
      return "napi_create_int32"
    case T_F64:
      return "napi_create_double"
    case T_BOOL:
      return "napi_get_boolean"
    case T_I64:
      return "napi_create_bigint_int64"
    // WP15: every unsigned width below 64 bits fits a JS number exactly, so it
    // goes back as one. `napi_create_uint32` is what keeps a `u32` above 2^31
    // positive; `napi_create_int32` would hand JS the negative twin of the same
    // bits. A `uint8_t` / `uint16_t` widens to the `uint32_t` it takes without
    // changing value, so one constructor serves all three.
    case T_U8:
      return "napi_create_uint32"
    case T_U16:
      return "napi_create_uint32"
    case T_U32:
      return "napi_create_uint32"
    case T_U64:
      return "napi_create_bigint_uint64"
    // An `f32` widens to a double exactly, so JS sees the value the module
    // holds rather than a rounded one.
    case T_F32:
      return "napi_create_double"
    case T_VOID:
      return "napi_get_undefined"
    default:
      return ""
  }
}

const napiScalarBoxCall = (box: string, value: string, dest: string): string =>
  box === "napi_get_undefined" ? `napi_get_undefined(env, ${dest})` : `${box}(env, ${value}, ${dest})`

/** The boxing plan for a result of this type, or `null` when it cannot cross. */
const napiBoxer = (table: TypeTable, t: i32): Boxer | null => {
  // WP31: a ranged result is an `int32_t` already inside its range.
  const scalar = table.isRanged(t) ? "napi_create_int32" : napiScalarBox(table, t)
  if (scalar.length > 0) {
    const out = new Boxer(BOX_SCALAR, false)
    out.scalar = scalar
    return out
  }
  if (table.kindOf(t) === T_STRING) {
    return new Boxer(BOX_STRING, true)
  }
  const view = typedView(table, t)
  if (view !== null) {
    const out = new Boxer(BOX_VIEW, true)
    out.view = view
    return out
  }
  // WP17: a `Result` becomes the tagged object JS already models —
  // `{ ok: true, value }` or `{ ok: false, error }`. Only the arm the
  // discriminant selects is boxed, because only that one was written.
  if (table.kindOf(t) === K_RESULT) {
    return napiResultBoxer(table, t)
  }
  return null
}

/**
 * `{ ok: true, value }` / `{ ok: false, error }`: box the arm the discriminant
 * selects into `payload`, then wrap it with `nish_napi_result`. A `Result` too
 * wide for a register comes back as an arena pointer (WP97 S3), and is read
 * out before the arena is released, as a string is; JS never holds the pointer.
 * `null` when a payload is itself something that does not cross, or is another
 * `Result`.
 */
const napiResultBoxer = (table: TypeTable, t: i32): Boxer | null => {
  const isPacked = table.resultByValue(t)
  const error = napiArmBoxer(table, table.errOf(t))
  if (error === null) {
    return null
  }
  const out = new Boxer(BOX_RESULT, !isPacked)
  out.armPath = isPacked ? "as." : ""
  out.errBox = error
  if (table.kindOf(table.okOf(t)) === T_VOID) {
    return out
  }
  const value = napiArmBoxer(table, table.okOf(t))
  if (value === null) {
    return null
  }
  out.okBox = value
  return out
}

/** The boxer for one arm of a `Result`: a scalar, a string or an array a typed array can view. */
const napiArmBoxer = (table: TypeTable, t: i32): Boxer | null =>
  table.kindOf(t) === K_RESULT || table.kindOf(t) === T_VOID || table.isRanged(t) ? null : napiBoxer(table, t)

/**
 * The napi call that puts the value in `dest`. `value` is the C expression,
 * except for a `Result`, whose `value` ends in the `.` or `->` that reaches
 * its members.
 */
const napiBoxerCall = (box: Boxer, value: string, dest: string, json: boolean): string => {
  switch (box.kind) {
    case BOX_SCALAR:
      return napiScalarBoxCall(box.scalar, value, dest)
    case BOX_STRING:
      return `napi_create_string_utf8(env, ${value}->data, ${value}->len, ${dest})`
    case BOX_RESULT:
      return `nish_napi_result(env, ${value}ok != 0, payload, ${dest})`
    default: {
      const view = box.view
      if (view === null) {
        process.exit(internalErrorFor("napi: view boxer without a view", json))
      }
      return `nish_napi_array_result(env, ${value}, ${view.napiType}, ${view.elemSize}, ${dest})`
    }
  }
}

/** The napi call that puts a `Result`'s live arm in `payload`; `value` as `napiBoxerCall` takes it. */
const napiPayloadCall = (box: Boxer, value: string, json: boolean): string => {
  const { okBox, errBox } = box
  if (errBox === null) {
    process.exit(internalErrorFor("napi: result boxer without an error arm", json))
  }
  const okArm =
    okBox === null
      ? "napi_get_undefined(env, &payload)"
      : napiBoxerCall(okBox, `${value}${box.armPath}value`, "&payload", json)
  return `(${value}ok ? ${okArm} : ${napiBoxerCall(errBox, `${value}${box.armPath}error`, "&payload", json)})`
}

/** Whether a boxer answers a value of one `BOX_` kind, itself or in an arm. */
const napiBoxesKind = (box: Boxer | null, kind: i32): boolean =>
  box !== null && (box.kind === kind || napiBoxesKind(box.okBox, kind) || napiBoxesKind(box.errBox, kind))

/** Whether a boxer reads a string or an array, itself or in an arm: what an asynchronous call copies. */
const napiBoxesHeap = (box: Boxer | null): boolean =>
  napiBoxesKind(box, BOX_STRING) || napiBoxesKind(box, BOX_VIEW)

/** What one function needs from the shim's shared helpers. */
export class Plan {
  fn: ExternalFunction
  readers: Reader[]
  box: Boxer
  /** Strings or arrays cross: bracket the call with an arena mark/release. */
  scoped: boolean
  /** A ranged argument is checked (WP31 §9), so the shim needs its RangeError helpers. */
  takesRange: boolean
  /**
   * An argument is read through a property getter, which is JavaScript of the
   * caller's: it can detach a buffer another argument lent, or reset the arena
   * a string argument was copied into. So every argument that borrows or
   * allocates is read after it, the arena's mark included
   * (docs/security/napi.md, NAPI-1).
   */
  runsGetter: boolean

  constructor(fn: ExternalFunction, readers: Reader[], box: Boxer, scoped: boolean) {
    this.fn = fn
    this.readers = readers
    this.box = box
    this.scoped = scoped
    this.takesRange = false
    this.runsGetter = false
    for (const r of readers) {
      if (r.interval.length > 0) {
        this.takesRange = true
      }
      if (r.kind === READ_RESULT) {
        this.runsGetter = true
      }
    }
  }
}

/**
 * The C names of the parameters inside a wrapper, where each one is a local. A
 * local hides whatever has its name, so a parameter moves when that is
 * something the wrapper needs, `callee` and the functions of N-API and of the
 * runtime included. The other direction is the temporaries a reader makes,
 * `a_hdr` for an array `a`: a parameter called `a_hdr` moves out of their way,
 * and so does an `a` whose temporary would hide a `callee` called `a_hdr`.
 *
 * `name` is the export's, which its own `nish_shim_` names end in. It and
 * `callee` can hold any number of `_`, so the name a parameter moves to is
 * tested like the one it had: `a` beside a `callee` called `a__hdr` is `a__`.
 */
const napiParamNames = (names: string[], name: string, callee: string): string[] => {
  const own = [
    callee,
    `nish_shim_work_${name}`,
    `nish_shim_drop_${name}`,
    `nish_shim_exec_${name}`,
    `nish_shim_done_${name}`,
  ]
  // The work item's fields, a local of the synchronous wrapper, and the C
  // library functions that a wrapper calls while its parameters are in scope.
  const beside = ["work", "deferred", "payload", "malloc", "calloc", "free"]
  pushAll(beside, own)
  for (const param of names) {
    // `napi` itself counts: the temporary of a `Result` called that is `napi_ok`.
    let clashes = `${param}_`.startsWith("napi_") || `${param}_`.startsWith("nish_")
    for (const other of names) {
      clashes = clashes || param.startsWith(`${other}_`)
    }
    if (clashes) {
      beside.push(param)
    }
    for (const needed of own) {
      // Every spelling of `param` whose temporaries can be `needed`: each `_` that
      // follows it there ends one.
      if (needed.startsWith(param)) {
        for (
          let end = param.length;
          end < needed.length && needed.charCodeAt(end) === CHAR_UNDERSCORE;
          end++
        ) {
          beside.push(needed.slice(0, end))
        }
      }
    }
  }
  return cNamesBeside(names, beside)
}

/** Whether the shim bridges `fn`, and so declares its C prototype. */
export const napiBridges = (table: TypeTable, fn: ExternalFunction): boolean =>
  fn.sig.name !== "main" && !fn.namesHandle && napiPlan(table, fn) !== null

const napiPlan = (table: TypeTable, fn: ExternalFunction): Plan | null => {
  const readers: Reader[] = []
  let i = 0
  while (i < fn.sig.paramTypes.length) {
    const r = napiReader(table, fn.sig.paramTypes[i], fn.writtenParams.has(fn.sig.paramNames[i]))
    if (r === null) {
      return null
    }
    readers.push(r)
    i = i + 1
  }
  const box = napiBoxer(table, fn.sig.returnType)
  if (box === null) {
    return null
  }
  let scoped = box.arena
  for (const r of readers) {
    if (r.arena) {
      scoped = true
    }
  }
  return new Plan(fn, readers, box, scoped)
}

/**
 * Why `napiPlan` refused this function, naming the position and the type that
 * did it. The shim writes this next to the signature instead of dropping the
 * function without a word: an omission a reader cannot see is exactly how the
 * unsigned widths sat unbridged behind a reader table nobody had extended.
 */
const napiSkipReason = (table: TypeTable, fn: ExternalFunction): string => {
  let i = 0
  while (i < fn.sig.paramTypes.length) {
    const r = napiReader(table, fn.sig.paramTypes[i], fn.writtenParams.has(fn.sig.paramNames[i]))
    if (r === null) {
      const shown = tsKeyword(table, fn.sig.paramTypes[i])
      return `parameter ${i + 1} (${fn.sig.paramNames[i]}) is ${shown}`
    }
    i = i + 1
  }
  if (napiBoxer(table, fn.sig.returnType) === null) {
    return `it returns ${tsKeyword(table, fn.sig.returnType)}`
  }
  // Unreachable while `napiPlan` refuses only for a parameter or the result,
  // and still better than a comment that names nothing if that ever changes.
  return "one of its types does not cross"
}

/**
 * What the asynchronous twin's comment says about the typed arrays the function
 * may write, or `""`. The synchronous wrapper lends JavaScript's own array, so a
 * write shows there; the twin works on a copy, so it does not. The analysis
 * counts an array the function returns or stores as written too, which is why
 * this is a sentence in the shim and not a reason to leave the twin out.
 */
const napiCopyNote = (p: Plan): string => {
  const names: string[] = []
  let i = 0
  while (i < p.readers.length && i < p.fn.sig.paramNames.length) {
    const name = p.fn.sig.paramNames[i]
    if (p.readers[i].kind === READ_VIEW && p.fn.writtenParams.has(name)) {
      names.push(`\`${name}\``)
    }
    i = i + 1
  }
  return names.length === 0 ? "" : `; any write to ${names.join(" or ")} stays in the copy`
}

/** The work item's fields that point at a copy it owns, in declaration order. */
const napiOwned = (p: Plan, params: string[]): string[] => {
  const owned: string[] = []
  let i = 0
  while (i < p.readers.length && i < params.length) {
    if (p.readers[i].arena) {
      owned.push(params[i])
    }
    i = i + 1
  }
  if (p.box.kind !== BOX_RESULT) {
    if (napiBoxesHeap(p.box)) {
      owned.push("result")
    }
    return owned
  }
  if (napiBoxesHeap(p.box.okBox)) {
    owned.push("result.value")
  }
  if (napiBoxesHeap(p.box.errBox)) {
    owned.push("result.error")
  }
  return owned
}

/** `value`, or the call that copies the string or array it is out of the worker's arena. */
const napiHeapCopy = (box: Boxer | null, value: string): string => {
  if (box === null) {
    return value
  }
  if (box.kind === BOX_STRING) {
    return `nish_napi_string_copy(${value})`
  }
  const view = box.view
  return view === null ? value : `nish_napi_array_copy(${value}, ${view.elemSize})`
}

/** What the work item holds for the argument read as `v`: its value, or the copy it owns. */
const napiArgumentCopy = (r: Reader, v: string, i: i32): string => {
  if (r.kind === READ_STRING) {
    return `nish_napi_string_own(env, argv[${i}])`
  }
  const view = r.view
  return view === null ? v : `nish_napi_array_copy(&${v}_hdr, ${view.elemSize})`
}

/** The C test for a result `execute` could not copy, or `""` when there is nothing to copy. */
const napiMissingCopy = (box: Boxer): string => {
  if (!napiBoxesHeap(box)) {
    return ""
  }
  if (box.kind !== BOX_RESULT) {
    return "nish_w->result == NULL"
  }
  const value = napiBoxesHeap(box.okBox) ? "nish_w->result.value == NULL" : "false"
  const error = napiBoxesHeap(box.errBox) ? "nish_w->result.error == NULL" : "false"
  return `nish_w->result.ok ? ${value} : ${error}`
}

/**
 * The asynchronous twin of `napiWrapper` (WP24 §5.1, A1): the same argument
 * reading on the JS thread, then `napi_create_async_work` so that the compiled
 * function runs on one of libuv's thread-pool threads and JavaScript gets a
 * promise instead of a blocked event loop.
 *
 * **The compiled function is not changed in any way.** It is exactly as
 * synchronous as it was; every piece of the asynchrony is in the C below,
 * which is the whole reason this item has no language surface.
 *
 * Three things about the shape are load-bearing:
 *
 *   - **The promise is created before the arguments are read**, so that every
 *     failure from that point on rejects it. A promise-returning function that
 *     threw synchronously for a bad argument would be the one shape a JS
 *     caller cannot reach with `.catch`, and `await` would surface it from the
 *     call rather than from the settle.
 *   - **The arena bracket is taken and released inside `execute`**, on the one
 *     thread that allocates in it. A libuv worker is reused across calls, so
 *     without the bracket whatever the call allocated would stay in that
 *     thread's arena until the process exited.
 *   - **`execute` never touches `env`.** N-API forbids reaching the JS engine
 *     off the loop thread, so the arguments are plain C by then and the result
 *     is boxed back in `complete`, which runs on the JS thread again.
 *
 * A string or an array adds a fourth (WP97 S3): **the work item owns every
 * copy**, and `nish_shim_drop_<name>` is the one thing that frees it. The item
 * starts zeroed, so a copy that was never made is a `NULL` to `free`, and the
 * same helper is right for a copy that failed, a call that was never queued, a
 * promise that settled either way and an environment that is going away. An
 * export with nothing to copy has no helper and frees its item as it stands.
 *
 * Everything written once for each export is named `nish_shim_<kind>_<name>`, the
 * synchronous wrapper's `sync` included, and the helpers every export shares are
 * `nish_napi_`. An export can have any name at all, `string_arg` or `array_copy`
 * included, so the two prefixes are what keeps it from taking a helper's; the
 * kind does the same for `exec_query` beside `query`.
 */
const napiAsyncWrapper = (table: TypeTable, p: Plan): string[] => {
  const sig = p.fn.sig
  const name = jsExportName(sig)
  const jsName = `${name}Async`
  const n = sig.paramNames.length
  const callee = cFunctionName(sig.name).ident
  const params = napiParamNames(sig.paramNames, name, callee)
  const work = `nish_shim_work_${name}`
  const isVoid = table.kindOf(sig.returnType) === T_VOID
  const isResult = p.box.kind === BOX_RESULT
  // An arena `Result` is held by value, so the worker's arena can be released.
  const isUnpacked = isResult && p.box.arena
  const owned = napiOwned(p, params)
  const isOwner = owned.length > 0
  const drop = isOwner ? `nish_shim_drop_${name}(nish_w);` : "free(nish_w);"
  const lines: string[] = []

  lines.push("typedef struct {")
  lines.push("  napi_async_work work;")
  lines.push("  napi_deferred deferred;")
  let i = 0
  while (i < n && i < params.length) {
    const param = params[i]
    const t = cType(table, sig.paramTypes[i], POS_PARAM, p.fn.writtenParams.has(sig.paramNames[i]))
    lines.push(`  ${t}${spaceAfter(t)}${param};`)
    i = i + 1
  }
  if (!isVoid) {
    const ret = isUnpacked
      ? `struct ${cResultName(table, sig.returnType)}`
      : cType(table, sig.returnType, POS_RETURN, false)
    lines.push(`  ${ret}${spaceAfter(ret)}result;`)
  }
  lines.push(`} ${work};`)
  lines.push("")

  if (isOwner) {
    lines.push(`/* Everything a \`${jsName}\` call owns. A copy that was never made is NULL. */`)
    lines.push(`static void nish_shim_drop_${name}(${work} *nish_w) {`)
    for (const field of owned) {
      lines.push(`  free((void *)nish_w->${field});`)
    }
    lines.push("  free(nish_w);")
    lines.push("}")
    lines.push("")
  }

  const args: string[] = []
  i = 0
  while (i < n && i < params.length) {
    args.push(`nish_w->${params[i]}`)
    i = i + 1
  }
  lines.push(`static void nish_shim_exec_${name}(napi_env env, void *nish_data) {`)
  lines.push("  (void)env; /* N-API forbids reaching the JS engine here: this runs off the loop thread. */")
  lines.push(`  ${work} *nish_w = (${work} *)nish_data;`)
  lines.push("  /* The arena is thread-local, so the mark and the release are")
  lines.push("   * both this worker's. A pool thread is reused, so the bracket is what")
  lines.push("   * keeps its arena flat across calls instead of growing for the process's")
  lines.push("   * whole life. */")
  lines.push("  uint64_t nish_mark = nish_arena_mark();")
  const call = `${callee}(${args.join(", ")})`
  if (isUnpacked) {
    const ret = cType(table, sig.returnType, POS_RETURN, false)
    lines.push(`  ${ret}${spaceAfter(ret)}nish_r = ${call};`)
    lines.push("  nish_w->result.ok = nish_r->ok;")
    if (p.box.okBox !== null) {
      lines.push(`  if (nish_r->ok) nish_w->result.value = ${napiHeapCopy(p.box.okBox, "nish_r->value")};`)
    }
    lines.push(`  if (!nish_r->ok) nish_w->result.error = ${napiHeapCopy(p.box.errBox, "nish_r->error")};`)
  } else {
    lines.push(`  ${isVoid ? "" : "nish_w->result = "}${napiHeapCopy(p.box, call)};`)
  }
  lines.push("  nish_arena_release(nish_mark);")
  lines.push("}")
  lines.push("")

  lines.push(`static void nish_shim_done_${name}(napi_env env, napi_status status, void *nish_data) {`)
  lines.push(`  ${work} *nish_w = (${work} *)nish_data;`)
  lines.push("  napi_value out;")
  if (isResult) {
    lines.push("  napi_value payload;")
  }
  lines.push("  if (status != napi_ok)")
  lines.push(`    nish_napi_reject_at(env, nish_w->deferred, "${jsName}: the call did not run");`)
  const missing = napiMissingCopy(p.box)
  if (missing.length > 0) {
    lines.push(`  else if (${missing})`)
    lines.push(`    nish_napi_reject_at(env, nish_w->deferred, "${jsName}: out of memory");`)
  }
  let at = "nish_w->result"
  if (isResult) {
    at = "nish_w->result."
  } else if (isVoid) {
    at = "0"
  }
  const boxed = napiBoxerCall(p.box, at, "&out", table.json)
  if (isResult) {
    lines.push(`  else if (${napiPayloadCall(p.box, at, table.json)} != napi_ok ||`)
    lines.push(`           ${boxed} != napi_ok)`)
  } else {
    lines.push(`  else if (${boxed} != napi_ok)`)
  }
  lines.push(`    nish_napi_reject_at(env, nish_w->deferred, "${jsName}: cannot create the result");`)
  lines.push("  else")
  lines.push("    napi_resolve_deferred(env, nish_w->deferred, out);")
  lines.push("  napi_delete_async_work(env, nish_w->work);")
  lines.push(`  ${drop}`)
  lines.push("}")
  lines.push("")

  lines.push(`static napi_value nish_shim_async_${name}(napi_env env, napi_callback_info info) {`)
  lines.push("  napi_value nish_promise;")
  lines.push("  napi_deferred nish_deferred;")
  lines.push("  if (napi_create_promise(env, &nish_deferred, &nish_promise) != napi_ok)")
  lines.push(`    return nish_napi_fail(env, "${jsName}: cannot create the promise");`)
  if (n === 0) {
    lines.push("  (void)info;")
  } else {
    lines.push(`  size_t argc = ${n};`)
    lines.push(`  napi_value argv[${n}];`)
    lines.push("  if (napi_get_cb_info(env, info, &argc, argv, NULL, NULL) != napi_ok)")
    lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName}: cannot read arguments`)};`)
    lines.push(`  if (argc < ${n})`)
    const plural = n === 1 ? "" : "s"
    lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName} expects ${n} argument${plural}`)};`)
    let usesTypeof = false
    for (const r of p.readers) {
      if (r.usesTypeof) {
        usesTypeof = true
      }
    }
    if (usesTypeof) {
      lines.push("  napi_valuetype type;")
    }
    let usesLossless = false
    i = 0
    while (i < sig.paramTypes.length) {
      const sc = napiScalarReader(table, sig.paramTypes[i])
      if (sc !== null && sc.lossless) {
        usesLossless = true
      }
      i = i + 1
    }
    if (usesLossless) {
      lines.push("  bool nish_lossless;")
    }
  }
  pushReaders(lines, p, params, jsName, FAIL_REJECT, p.runsGetter, false, table.json)
  if (p.runsGetter) {
    pushReaders(lines, p, params, jsName, FAIL_REJECT, true, true, table.json)
  }
  const allocation = isOwner ? "calloc(1, sizeof *nish_w)" : "malloc(sizeof *nish_w)"
  lines.push(`  ${work} *nish_w = (${work} *)${allocation};`)
  lines.push("  if (nish_w == NULL)")
  lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName}: out of memory`)};`)
  lines.push("  nish_w->deferred = nish_deferred;")
  i = 0
  const uncopied: string[] = []
  while (i < n && i < params.length) {
    const v = params[i]
    lines.push(`  nish_w->${v} = ${napiArgumentCopy(p.readers[i], v, i)};`)
    if (p.readers[i].arena) {
      uncopied.push(`nish_w->${v} == NULL`)
    }
    i = i + 1
  }
  if (uncopied.length > 0) {
    lines.push(`  if (${uncopied.join(" || ")}) {`)
    lines.push(`    ${drop}`)
    lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName}: cannot copy the arguments`)};`)
    lines.push("  }")
  }
  lines.push("  napi_value nish_name;")
  lines.push(`  if (napi_create_string_utf8(env, "${jsName}", NAPI_AUTO_LENGTH, &nish_name) != napi_ok ||`)
  lines.push(
    `      napi_create_async_work(env, NULL, nish_name, nish_shim_exec_${name}, nish_shim_done_${name}, nish_w, &nish_w->work) != napi_ok) {`
  )
  lines.push(`    ${drop}`)
  lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName}: cannot create the async work`)};`)
  lines.push("  }")
  lines.push("  if (napi_queue_async_work(env, nish_w->work) != napi_ok) {")
  lines.push("    napi_delete_async_work(env, nish_w->work);")
  lines.push(`    ${drop}`)
  lines.push(`    return ${napiFailCall(FAIL_REJECT, `${jsName}: cannot queue the async work`)};`)
  lines.push("  }")
  lines.push("  return nish_promise;")
  lines.push("}")
  lines.push("")
  return lines
}

const napiWrapper = (table: TypeTable, p: Plan): string[] => {
  const sig = p.fn.sig
  const name = jsExportName(sig)
  const n = sig.paramNames.length
  const callee = cFunctionName(sig.name).ident
  const params = napiParamNames(sig.paramNames, name, callee)
  const scoped = p.scoped
  const isResult = p.box.kind === BOX_RESULT
  const mode = scoped ? FAIL_RELEASE : FAIL_THROW
  const lines: string[] = []
  lines.push(`static napi_value nish_shim_sync_${name}(napi_env env, napi_callback_info info) {`)
  if (n === 0) {
    lines.push("  (void)info;")
  } else {
    lines.push(`  size_t argc = ${n};`)
    lines.push(`  napi_value argv[${n}];`)
    lines.push("  if (napi_get_cb_info(env, info, &argc, argv, NULL, NULL) != napi_ok)")
    lines.push(`    return nish_napi_fail(env, "${name}: cannot read arguments");`)
    lines.push(`  if (argc < ${n})`)
    lines.push(`    return nish_napi_fail(env, "${name} expects ${n} argument${n === 1 ? "" : "s"}");`)
    let usesTypeof = false
    for (const r of p.readers) {
      if (r.usesTypeof) {
        usesTypeof = true
      }
    }
    if (usesTypeof) {
      lines.push("  napi_valuetype type;")
    }
    let usesLossless = false
    let i = 0
    while (i < sig.paramTypes.length) {
      const s = napiScalarReader(table, sig.paramTypes[i])
      if (s !== null && s.lossless) {
        usesLossless = true
      }
      i = i + 1
    }
    if (usesLossless) {
      lines.push("  bool nish_lossless;")
    }
  }
  const isSplit = scoped && p.runsGetter
  if (isSplit) {
    pushReaders(lines, p, params, name, FAIL_THROW, true, false, table.json)
  }
  if (scoped) {
    lines.push(
      "  uint64_t mark = nish_arena_mark(); /* arena strings/arrays made for this call are released on return */"
    )
  }
  pushReaders(lines, p, params, name, mode, isSplit, true, table.json)

  const args: string[] = []
  let i = 0
  while (i < sig.paramNames.length && i < params.length) {
    args.push(params[i])
    i = i + 1
  }
  const call = `${callee}(${args.join(", ")})`
  lines.push("  napi_value out;")
  if (table.kindOf(sig.returnType) === T_VOID) {
    lines.push(`  ${call};`)
  } else {
    const ret = cType(table, sig.returnType, POS_RETURN, false)
    lines.push(`  ${ret}${spaceAfter(ret)}result = ${call};`)
  }
  let at = "result"
  if (isResult) {
    at = p.box.arena ? "result->" : "result."
    lines.push("  napi_value payload;")
    lines.push(`  if (${napiPayloadCall(p.box, at, table.json)} != napi_ok)`)
    lines.push(`    return ${napiFailCall(mode, `${name}: cannot create the result`)};`)
  }
  lines.push(`  if (${napiBoxerCall(p.box, at, "&out", table.json)} != napi_ok)`)
  lines.push(`    return ${napiFailCall(mode, `${name}: cannot create the result`)};`)
  if (scoped) {
    lines.push("  nish_arena_release(mark);")
  }
  lines.push("  return out;")
  lines.push("}")
  lines.push("")
  return lines
}

export const generateNapiShim = (
  compilation: Compilation,
  external: ExternalFunction[],
  asyncExports: boolean
): string => {
  const fns = withoutHandles(external)
  const table = compilation.table
  const plans: Plan[] = []
  const skipped: string[] = []
  for (const fn of fns) {
    if (fn.sig.name === "main") {
      skipped.push(
        tsSignatureLine(
          table,
          fn.sig,
          `${fn.unit.name}: `,
          " -- not bridged: `main` is reserved for a process entry"
        )
      )
      continue
    }
    const p = napiPlan(table, fn)
    if (p !== null) {
      plans.push(p)
    } else {
      skipped.push(
        tsSignatureLine(table, fn.sig, `${fn.unit.name}: `, ` -- not bridged: ${napiSkipReason(table, fn)}`)
      )
    }
  }
  // WP24 A1: `--emit-napi-async` adds a promise-returning `<name>Async` beside
  // every synchronous export. It is additive
  // on purpose -- the synchronous wrapper is what the WP8 batching benchmark
  // calls, and a host that wants the answer now still wants it -- so a host
  // chooses per call site rather than per build, and the two can be measured
  // against each other inside one addon.
  const asyncPlans: Plan[] = []
  const asyncSkipped: string[] = []
  if (asyncExports) {
    for (const p of plans) {
      const jsName = `${jsExportName(p.fn.sig)}Async`
      // `<name>Async` is a name in the same export namespace, so a program that
      // already exports it wins: an export the program asked for is not
      // shadowed by one this flag invented.
      let taken = false
      for (const other of plans) {
        if (jsExportName(other.fn.sig) === jsName) {
          taken = true
        }
      }
      if (!taken) {
        asyncPlans.push(p)
      } else {
        asyncSkipped.push(
          tsSignatureLine(
            table,
            p.fn.sig,
            `${p.fn.unit.name}: `,
            ` -- no \`${jsName}\`: this module already exports that name`
          )
        )
      }
    }
  }
  const needsAsync = asyncPlans.length > 0
  const planned: ExternalFunction[] = []
  let needsString = false
  let needsArrayArg = false
  let needsArrayResult = false
  let needsScoped = false
  let needsResult = false
  let needsF32 = false
  let needsRange = false
  let needsRangeScoped = false
  for (const p of plans) {
    planned.push(p.fn)
    needsRange = needsRange || p.takesRange
    needsRangeScoped = needsRangeScoped || (p.takesRange && p.scoped && !p.runsGetter)
    for (const r of p.readers) {
      if (r.jsType === "string") {
        needsString = true
      }
      if (r.jsType.endsWith("Array")) {
        needsArrayArg = true
      }
      if (r.usesF32) {
        needsF32 = true
      }
    }
    if (napiBoxesKind(p.box, BOX_VIEW)) {
      needsArrayResult = true
    }
    if (p.scoped) {
      needsScoped = true
    }
    if (p.box.kind === BOX_RESULT) {
      needsResult = true
    }
  }

  let needsRangeAsync = false
  let needsStringOwn = false
  let needsStringCopy = false
  let needsArrayCopy = false
  for (const p of asyncPlans) {
    needsRangeAsync = needsRangeAsync || p.takesRange
    for (const r of p.readers) {
      needsStringOwn = needsStringOwn || r.kind === READ_STRING
      needsArrayCopy = needsArrayCopy || r.kind === READ_VIEW
    }
    needsStringCopy = needsStringCopy || napiBoxesKind(p.box, BOX_STRING)
    needsArrayCopy = needsArrayCopy || napiBoxesKind(p.box, BOX_VIEW)
  }

  const lines: string[] = []
  lines.push(banner(compilation, asyncExports ? "--emit-napi-async" : "--emit-napi", "/* "))
  lines.push(" *")
  lines.push(" * Build it into an addon together with the compiled module(s) and the runtime:")
  lines.push(" *   scripts/build.sh <modules.ll> runtime/runtime.c <this file> -o <name>.node --profile napi")
  lines.push(' * Then `require("./<name>.node")` (or createRequire in ESM) and call the')
  lines.push(" * functions below. Numbers convert with ToInt32 (`x | 0`) in i32 mode; typed")
  lines.push(" * arrays are borrowed for the call (writes through them are visible to JS);")
  lines.push(" * strings and array results are copied, and the arena is released per call.")
  if (needsAsync) {
    lines.push(" *")
    lines.push(" * A function below also has a `<name>Async` twin unless it is named further")
    lines.push(" * down with the reason: the same call on libuv's thread pool, answering")
    lines.push(" * a promise, so a long call does not block Node's event loop. The compiled")
    lines.push(" * function is unchanged and still exported synchronously under its own name;")
    lines.push(" * `<name>Async` rejects rather than throws, a bad argument included. It")
    lines.push(" * copies each string and typed array when it is called and frees the copy when")
    lines.push(" * it settles, so a write on either side is not seen on the other.")
  }
  lines.push(" */")
  if (needsAsync) {
    lines.push("")
    lines.push("/* An asynchronous export allocates on a libuv thread while the JS thread runs,")
    lines.push(" * so the arena has to be the thread-local one. Without -DNISH_THREADS it is a")
    lines.push(" * single process-wide bump allocator and the two threads would race it -- a")
    lines.push(" * silent heap corruption rather than a visible failure, so it is a build error")
    lines.push(" * instead. `scripts/build.sh --threads` (from `nish --threads`) sets the macro")
    lines.push(" * on every input, which is what keeps this file and runtime.c in step. */")
    lines.push("#if !defined(NISH_THREADS)")
    lines.push(
      '#error "--emit-napi-async needs the thread-local arena: build with scripts/build.sh --threads"'
    )
    lines.push("#endif")
    lines.push("")
  }
  const runsTasks = plans.some((p) => p.fn.sig.suspends())
  if (runsTasks) {
    lines.push("#ifdef NISH_THREADS")
    lines.push("#ifndef _GNU_SOURCE")
    lines.push("#define _GNU_SOURCE /* glibc and musl declare dladdr under it */")
    lines.push("#endif")
    lines.push("#include <dlfcn.h>")
    lines.push("#endif")
  }
  lines.push("#include <node_api.h>")
  if (needsF32) {
    lines.push("#include <math.h>")
  }
  lines.push("#include <stdbool.h>")
  lines.push("#include <stddef.h>")
  lines.push("#include <stdint.h>")
  if (needsAsync) {
    lines.push("#include <stdlib.h>")
  }
  if (needsArrayResult || needsStringCopy || needsArrayCopy) {
    lines.push("#include <string.h>")
  }
  lines.push(`#include "${RUNTIME_HEADER}" /* runtime/; the napi profile adds it to the include path */`)
  // WP17: the `Result` types the bridged signatures mention, spelled exactly
  // as --emit-header spells them, since this file declares its own prototypes.
  const noStructs: StructInfo[] = []
  pushAll(lines, resultDefinitions(table, planned, noStructs))
  lines.push("")
  lines.push(`/* C ABI of the bridged ${LANGUAGE} functions (identical to --emit-header). */`)
  for (const p of plans) {
    lines.push(`${cPrototype(table, p.fn)};`)
  }
  lines.push("")
  // Every external function is either wrapped below or named here with the
  // reason. A function that simply vanished from the addon would be a bug a
  // host could only find by calling it.
  if (skipped.length > 0) {
    lines.push("/* Not bridged, and why. This shim carries numbers (i32, u8, u16, u32, f32,")
    lines.push(" * f64), booleans, i64 and u64 as bigints, strings, Int32Array /")
    lines.push(" * Float32Array / Float64Array / BigInt64Array, a `Result` passed by value")
    lines.push(" * and a returned `Result` over those; anything else needs a host that can")
    lines.push(" * follow an arena pointer, which JavaScript is not. */")
    for (const s of skipped) {
      lines.push(`/* ${s} */`)
    }
    lines.push("")
  }

  if (plans.length > 0) {
    lines.push(
      "/* Throw a TypeError; returning NULL hands `undefined` back while the exception is pending. */"
    )
    lines.push("static napi_value nish_napi_fail(napi_env env, const char *message) {")
    lines.push("  napi_throw_type_error(env, NULL, message);")
    lines.push("  return NULL;")
    lines.push("}")
    lines.push("")
  }
  if (needsScoped) {
    lines.push("/* The same, from a call that already marked the arena: release first. */")
    lines.push("static napi_value nish_napi_fail_at(napi_env env, uint64_t mark, const char *message) {")
    lines.push("  nish_arena_release(mark);")
    lines.push("  return nish_napi_fail(env, message);")
    lines.push("}")
    lines.push("")
  }
  // WP31 §9: each helper is written only when a wrapper calls it, because an
  // unused `static` function is a warning and the shim compiles under -Werror.
  if (needsRange) {
    lines.push("/* An argument outside its parameter's range: a RangeError, which is what")
    lines.push(" * JavaScript throws for `new Uint8Array(-1)`, rather than the panic the")
    lines.push(" * function's own check on entry would end the process with. */")
    lines.push("static napi_value nish_napi_range_fail(napi_env env, const char *message) {")
    lines.push("  napi_throw_range_error(env, NULL, message);")
    lines.push("  return NULL;")
    lines.push("}")
    lines.push("")
  }
  if (needsRangeScoped) {
    lines.push("/* The same, from a call that already marked the arena: release first. */")
    lines.push(
      "static napi_value nish_napi_range_fail_at(napi_env env, uint64_t mark, const char *message) {"
    )
    lines.push("  nish_arena_release(mark);")
    lines.push("  return nish_napi_range_fail(env, message);")
    lines.push("}")
    lines.push("")
  }
  if (needsF32) {
    lines.push("/* A JS number as an f32, rounded to nearest as `toF32` rounds it.")
    lines.push(" * C leaves a double-to-float conversion undefined when the value is out of")
    lines.push(" * the float range, so the two overflow cases are decided here rather than")
    lines.push(" * left to the compiler: 0x1.ffffffp127 is the midpoint between FLT_MAX and")
    lines.push(" * 2^128, and round-to-nearest-even sends everything from there upwards to")
    lines.push(" * an infinity. NaN and the infinities themselves convert directly. */")
    lines.push(`static float ${F32_HELPER}(double value) {`)
    lines.push("  if (value >= 0x1.ffffffp127) return INFINITY;")
    lines.push("  if (value <= -0x1.ffffffp127) return -INFINITY;")
    lines.push("  return (float)value;")
    lines.push("}")
    lines.push("")
  }
  if (needsString) {
    lines.push(
      "/* A JS string as an arena string: the first call measures, the second copies (NUL included). */"
    )
    lines.push("static nish_str *nish_napi_string_arg(napi_env env, napi_value value) {")
    lines.push("  size_t len;")
    lines.push("  if (napi_get_value_string_utf8(env, value, NULL, 0, &len) != napi_ok) return NULL;")
    lines.push("  nish_str *s = (nish_str *)nish_alloc_struct(sizeof(uint64_t) + len + 1);")
    lines.push(
      "  if (napi_get_value_string_utf8(env, value, s->data, len + 1, &len) != napi_ok) return NULL;"
    )
    lines.push("  s->len = len;")
    lines.push("  return s;")
    lines.push("}")
    lines.push("")
  }
  if (needsArrayArg) {
    lines.push("/*")
    lines.push(" * A typed array of the expected kind as a borrowed nish_array header over its")
    lines.push(" * own bytes: 1, or 0 for another value, or -1 for one longer than an array")
    lines.push(" * may be, whose `.length` the program would read as negative")
    lines.push(" * (docs/security/bytes.md, BYTES-1).")
    lines.push(" */")
    lines.push(
      "static int nish_napi_array_arg(napi_env env, napi_value value, napi_typedarray_type want, nish_array *out) {"
    )
    lines.push("  bool is_typedarray;")
    lines.push("  napi_typedarray_type type;")
    lines.push("  size_t len;")
    lines.push("  void *data;")
    lines.push("  if (napi_is_typedarray(env, value, &is_typedarray) != napi_ok || !is_typedarray) return 0;")
    lines.push(
      "  if (napi_get_typedarray_info(env, value, &type, &len, &data, NULL, NULL) != napi_ok || type != want) return 0;"
    )
    lines.push("  if (len > INT32_MAX) return -1;")
    lines.push("  out->len = out->cap = len;")
    lines.push("  out->data = (char *)data;")
    lines.push("  return 1;")
    lines.push("}")
    lines.push("")
  }
  if (needsArrayResult) {
    lines.push(
      "/* An arena array as a fresh typed array: copied, because the arena is released when the call returns. */"
    )
    lines.push(
      "static napi_status nish_napi_array_result(napi_env env, const nish_array *a, napi_typedarray_type type, size_t elem_size, napi_value *out) {"
    )
    lines.push("  void *data;")
    lines.push("  napi_value buffer;")
    lines.push("  napi_status status = napi_create_arraybuffer(env, a->len * elem_size, &data, &buffer);")
    lines.push("  if (status != napi_ok) return status;")
    lines.push("  if (a->len) memcpy(data, a->data, a->len * elem_size);")
    lines.push("  return napi_create_typedarray(env, type, a->len, buffer, 0, out);")
    lines.push("}")
    lines.push("")
  }
  if (needsResult) {
    lines.push("/* A `Result` as the object JS models it with — `{ ok, value }` or")
    lines.push(" * `{ ok, error }`. The dead arm is never written, so it is never read. */")
    lines.push(
      "static napi_status nish_napi_result(napi_env env, bool ok, napi_value payload, napi_value *out) {"
    )
    lines.push("  napi_value obj, flag;")
    lines.push("  napi_status status = napi_create_object(env, &obj);")
    lines.push("  if (status != napi_ok) return status;")
    lines.push("  status = napi_get_boolean(env, ok, &flag);")
    lines.push("  if (status != napi_ok) return status;")
    lines.push('  status = napi_set_named_property(env, obj, "ok", flag);')
    lines.push("  if (status != napi_ok) return status;")
    lines.push('  status = napi_set_named_property(env, obj, ok ? "value" : "error", payload);')
    lines.push("  if (status != napi_ok) return status;")
    lines.push("  *out = obj;")
    lines.push("  return napi_ok;")
    lines.push("}")
    lines.push("")
  }
  lines.push("static napi_value nish_napi_undefined(napi_env env) {")
  lines.push("  napi_value out;")
  lines.push("  return napi_get_undefined(env, &out) == napi_ok ? out : NULL;")
  lines.push("}")
  lines.push("")
  lines.push(
    "/* nish_reset_arena(): recycle every string/object the module allocated since the last reset. */"
  )
  lines.push("static napi_value nish_napi_reset_arena(napi_env env, napi_callback_info info) {")
  lines.push("  (void)info;")
  lines.push("  nish_reset_arena();")
  lines.push("  return nish_napi_undefined(env);")
  lines.push("}")
  lines.push("")
  lines.push("/* nish_free_arena(): release every arena chunk back to the OS. */")
  lines.push("static napi_value nish_napi_free_arena(napi_env env, napi_callback_info info) {")
  lines.push("  (void)info;")
  lines.push("  nish_free_arena();")
  lines.push("  return nish_napi_undefined(env);")
  lines.push("}")
  lines.push("")
  if (needsAsync) {
    lines.push("/* Settle a promise the call already committed to answering: reject it rather than")
    lines.push(" * throw, because the caller is holding it by then. JavaScript that threw while an")
    lines.push(" * argument was read or a result was built left its exception pending, and leaving")
    lines.push(" * it there would throw it a second time: the promise rejects with it, which is what")
    lines.push(" * the synchronous wrapper throws. Anything else is a TypeError. */")
    lines.push("static void nish_napi_reject_at(napi_env env, napi_deferred deferred, const char *message) {")
    lines.push("  bool pending = false;")
    lines.push("  napi_value text, error;")
    lines.push("  if (napi_is_exception_pending(env, &pending) == napi_ok && pending &&")
    lines.push("      napi_get_and_clear_last_exception(env, &error) == napi_ok)")
    lines.push("    napi_reject_deferred(env, deferred, error);")
    lines.push("  else if (napi_create_string_utf8(env, message, NAPI_AUTO_LENGTH, &text) == napi_ok &&")
    lines.push("           napi_create_type_error(env, NULL, text, &error) == napi_ok)")
    lines.push("    napi_reject_deferred(env, deferred, error);")
    lines.push("  else")
    lines.push("    /* The engine cannot even build the error. Settle it anyway: an unsettled")
    lines.push("     * promise is an `await` that never comes back. */")
    lines.push("    napi_reject_deferred(env, deferred, nish_napi_undefined(env));")
    lines.push("}")
    lines.push("")
    lines.push("/* The same, as the failing `return` of a wrapper that has a promise to answer. */")
    lines.push(
      "static napi_value nish_napi_reject(napi_env env, napi_deferred deferred, napi_value promise, const char *message) {"
    )
    lines.push("  nish_napi_reject_at(env, deferred, message);")
    lines.push("  return promise;")
    lines.push("}")
    lines.push("")
  }
  if (needsStringOwn) {
    lines.push("/* A JS string as a string in memory of its own, for a call that runs on another")
    lines.push(" * thread: `nish_napi_string_arg` without the arena, which is this thread's.")
    lines.push(" * NULL when it cannot be made. */")
    lines.push("static nish_str *nish_napi_string_own(napi_env env, napi_value value) {")
    lines.push("  size_t len;")
    lines.push("  if (napi_get_value_string_utf8(env, value, NULL, 0, &len) != napi_ok) return NULL;")
    lines.push("  nish_str *s = (nish_str *)malloc(sizeof(uint64_t) + len + 1);")
    lines.push("  if (s == NULL) return NULL;")
    lines.push("  if (napi_get_value_string_utf8(env, value, s->data, len + 1, &len) != napi_ok) {")
    lines.push("    free(s);")
    lines.push("    return NULL;")
    lines.push("  }")
    lines.push("  s->len = len;")
    lines.push("  return s;")
    lines.push("}")
    lines.push("")
  }
  if (needsStringCopy) {
    lines.push("/* A string out of the arena that is about to be released; NULL when it cannot be made. */")
    lines.push("static nish_str *nish_napi_string_copy(const nish_str *from) {")
    lines.push("  nish_str *s = (nish_str *)malloc(sizeof(uint64_t) + from->len + 1);")
    lines.push("  if (s == NULL) return NULL;")
    lines.push("  s->len = from->len;")
    lines.push("  memcpy(s->data, from->data, from->len);")
    lines.push("  s->data[from->len] = 0;")
    lines.push("  return s;")
    lines.push("}")
    lines.push("")
  }
  if (needsArrayCopy) {
    lines.push("/* An array as one block, its elements straight after its header, so freeing the")
    lines.push(" * header frees both whatever the function did to `data`; NULL when it cannot be")
    lines.push(" * made. The header is 24 bytes, which leaves every element type aligned. */")
    lines.push("static nish_array *nish_napi_array_copy(const nish_array *from, size_t elem_size) {")
    lines.push("  nish_array *a = (nish_array *)malloc(sizeof *a + from->len * elem_size);")
    lines.push("  if (a == NULL) return NULL;")
    lines.push("  a->len = a->cap = from->len;")
    lines.push("  a->data = (char *)(a + 1);")
    lines.push("  if (from->len) memcpy(a->data, from->data, from->len * elem_size);")
    lines.push("  return a;")
    lines.push("}")
    lines.push("")
  }
  if (needsRangeAsync) {
    lines.push("/* An argument outside its parameter's range, to a wrapper with a promise to")
    lines.push(" * answer: reject it with a RangeError, as the synchronous wrapper throws one. */")
    lines.push(
      "static napi_value nish_napi_range_reject(napi_env env, napi_deferred deferred, napi_value promise, const char *message) {"
    )
    lines.push("  napi_value text, error;")
    lines.push("  if (napi_create_string_utf8(env, message, NAPI_AUTO_LENGTH, &text) == napi_ok &&")
    lines.push("      napi_create_range_error(env, NULL, text, &error) == napi_ok)")
    lines.push("    napi_reject_deferred(env, deferred, error);")
    lines.push("  else")
    lines.push("    napi_reject_deferred(env, deferred, nish_napi_undefined(env));")
    lines.push("  return promise;")
    lines.push("}")
    lines.push("")
  }
  for (const p of plans) {
    lines.push(tsSignatureLine(table, p.fn.sig, `/* ${p.fn.unit.name}: `, " */"))
    pushAll(lines, napiWrapper(table, p))
  }
  // Every function that asked for an asynchronous export and did not get one is
  // named with the reason, for the reason the unbridged ones are: a host
  // reaching for `<name>Async` and finding `undefined` should be able to read
  // why in the file that did not write it.
  if (asyncExports && asyncSkipped.length > 0) {
    lines.push("/* Not bridged asynchronously, and why. Each of these is still exported")
    lines.push(" * synchronously under its own name. */")
    for (const skip of asyncSkipped) {
      lines.push(`/* ${skip} */`)
    }
    lines.push("")
  }
  for (const p of asyncPlans) {
    lines.push(
      tsSignatureLine(
        table,
        p.fn.sig,
        `/* ${p.fn.unit.name}: `,
        ` -- asynchronously, as \`${jsExportName(p.fn.sig)}Async\`${napiCopyNote(p)} */`
      )
    )
    pushAll(lines, napiAsyncWrapper(table, p))
  }

  lines.push("static const struct {")
  lines.push("  const char *name;")
  lines.push("  napi_callback callback;")
  lines.push("} nish_napi_exports[] = {")
  for (const p of plans) {
    const js = jsExportName(p.fn.sig)
    lines.push(`  {"${js}", nish_shim_sync_${js}},`)
  }
  for (const p of asyncPlans) {
    const js = jsExportName(p.fn.sig)
    lines.push(`  {"${js}Async", nish_shim_async_${js}},`)
  }
  lines.push('  {"nish_reset_arena", nish_napi_reset_arena},')
  lines.push('  {"nish_free_arena", nish_napi_free_arena},')
  lines.push("};")
  lines.push("")
  // Node runs the hook on the environment's own thread and before it unloads
  // the addon, which a destructor of the thread's would be too late for. A second
  // `require` in one environment, after its cache entry went, runs the init again,
  // and Node aborts on a hook it already has: hence the flag.
  //
  // A pool thread has no hook. It keeps its executor for its next call, and must still
  // find it then, so the addon stays loaded: Node unloads one when the last environment
  // that loaded it ends, and the pool's threads outlive their thread-locals. One more
  // `dlopen` that nothing closes is enough. Where it cannot be had nothing is refused:
  // an addon linked into the host has no file to open and is never unloaded.
  if (runsTasks) {
    lines.push("#ifdef NISH_THREADS")
    lines.push("static NISH_TLS int nish_napi_ends_async;")
    lines.push("/* This thread is done with the addon, as when a worker ends: give back the tasks,")
    lines.push(" * tables and poller its calls of an `async` export left for the next one. */")
    lines.push("static void nish_napi_end_async(void *arg) {")
    lines.push("  (void)arg;")
    lines.push("  nish_napi_ends_async = 0;")
    lines.push("  nish_async_end();")
    lines.push("}")
    lines.push("/* Keep the addon loaded after Node has closed it: the pool's threads live on, and")
    lines.push(" * each finds the tasks, tables and poller it keeps through this object's own")
    lines.push(" * thread-locals. */")
    lines.push("static void nish_napi_stay_loaded(void) {")
    lines.push("  Dl_info self;")
    lines.push("  if (dladdr(nish_napi_exports, &self) != 0) {")
    lines.push("    (void)dlopen(self.dli_fname, RTLD_LAZY | RTLD_NOLOAD);")
    lines.push("  }")
    lines.push("}")
    lines.push("#endif")
    lines.push("")
  }
  lines.push("NAPI_MODULE_INIT() {")
  if (runsTasks) {
    lines.push("#ifdef NISH_THREADS")
    lines.push("  if (!nish_napi_ends_async &&")
    lines.push("      napi_add_env_cleanup_hook(env, nish_napi_end_async, NULL) != napi_ok) {")
    lines.push(`    napi_throw_error(env, NULL, "${CLI}: cannot register the addon's cleanup hook");`)
    lines.push("    return NULL;")
    lines.push("  }")
    lines.push("  nish_napi_ends_async = 1;")
    lines.push("  nish_napi_stay_loaded();")
    lines.push("#endif")
  }
  lines.push("  for (size_t i = 0; i < sizeof nish_napi_exports / sizeof nish_napi_exports[0]; i++) {")
  lines.push("    napi_value fn;")
  lines.push(
    "    if (napi_create_function(env, nish_napi_exports[i].name, NAPI_AUTO_LENGTH, nish_napi_exports[i].callback, NULL, &fn) != napi_ok ||"
  )
  lines.push("        napi_set_named_property(env, exports, nish_napi_exports[i].name, fn) != napi_ok) {")
  lines.push(`      napi_throw_error(env, NULL, "${CLI}: cannot register the addon exports");`)
  lines.push("      return NULL;")
  lines.push("    }")
  lines.push("  }")
  lines.push("  return exports;")
  lines.push("}")
  lines.push("")
  return lines.join("\n")
}
