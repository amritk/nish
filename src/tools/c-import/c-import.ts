// `nish c-import`: a C header becomes a checked-in Nish module of
// `declare function`s, `declare class`es, `declare const` and `declare let`
// variables, out classes and `export const`s, with a report of what it could
// not bind (WP66 S2, docs/wp66-c-headers.md §5–§7; variables, WP99 S8).
//
// Nothing here parses C. clang reads the header and this file reads clang's
// answers: `-ast-dump=json` for the declarations, `-E -dD` for the list of
// macros, and a second `-ast-dump=json` over a probe file that asks clang to
// evaluate each object-like macro as an enumerator (§4.3). clang is run with an
// argument vector through `spawnSyncTo`, never through a shell, so a header path
// is one argument whatever it holds; the probe and clang's output are files in a
// scratch directory beside the module, since the compiler also links as one
// WASI module, where `spawnPiped` is refused.
//
// `-I`, `-D` and `--std` reach every one of those runs through
// `Importer.clangArgs`, `--include` widens which files' declarations are bound,
// and `--max-ast-bytes` moves the limit on what is read. Every one given is in
// the module's `Regenerate:` line, so running that line gives the same module.
//
// A result the header marks `ownership_returns` is a handle class
// (`./handles.ts`, `./ownership.ts`), and a static function or a macro the
// overrides give a C signature is called through a companion C file written
// beside the module (`./companion.ts`), which clang compiles before either is
// written.
//
// `--lang c++` reads a C++ header with the same runs of clang, and
// `./cpp-import.ts` walks its declarations and writes a `.cpp` companion of
// `extern "C"` wrappers for them (WP99 S19).
//
// The output uses only what the language already has (§2.1). What it cannot
// say — a function pointer it returns, a `va_list`, a union's pointer — is
// left out and listed in the `Not bound` block at the end, with the reason,
// so the file says what the library offers that the binding does not. The
// target's data model is written in the header comment, and
// `src/driver/compilation.ts` refuses the module in a build for the other model (D3,
// `src/tools/c-import/model.ts`). A module that binds a plain `char` records
// the signedness it took it for the same way.
// The security record is `docs/security/c-import.md`.

import { builtinTypeName } from "../../checker/annotations"
import { ALIGN_MAX, OFFSET_MAX, isLayoutMarker } from "../../checker/c-layout"
import { roundUpTo } from "../../checker/structs"
import { realPath, writeTextFile } from "../../driver/files"
import { CLI } from "../../driver/branding"
import { StringMap, StringSet } from "../../support/map"
import { basename, dirname, relativePath } from "../../support/paths"
import { StringBuilder, hexOfI64, splitByte } from "../../support/strings"
import { resolveTarget } from "../../codegen/target"
import { FORMAT_NONE, FORMAT_SCANF, variadicFixed } from "../../capabilities/c-symbols"
import { isCFunctionName } from "../../features/module-storage/c-global-rules"
import { AST_BAD, AST_BIG, AST_ITEM, AstStream } from "./ast-stream"
import { CJ_ARRAY, CJ_BOOLEAN, CJ_NUMBER, CJ_OBJECT, CJ_STRING, CJson } from "./cjson"
import { WordNote, annotationTexts, tagNote, wordNote } from "./annotations"
import {
  COMPANION_MARKER,
  WRAPPER_LINES,
  closingParen,
  companionHead,
  companionPath,
  holdsWord,
  isCSpelling,
  prototypeOf,
  wrapperText,
} from "./companion"
import {
  HANDLE_BUFFER,
  HANDLE_COUNT,
  HANDLE_LENT,
  HANDLE_NULL_STRING,
  HANDLE_SELF,
  HANDLE_STRING,
  HandleCall,
  HandleClass,
  HandleParam,
  handleText,
  indented,
  isHandleMember,
  isHandleScalar,
  needsMisuse,
  underscored,
} from "./handles"
import { cppPrefix, shimHead } from "./cpp"
import { CppImporter } from "./cpp-import"
import { C_IMPORT_MARKER, CHAR_SIGN_LINE, DATA_MODEL_LINE, charSignOf, dataModelOf } from "./model"
import {
  LAYOUT_PROBE,
  LaidField,
  LayoutForm,
  LayoutNode,
  RecordLayouts,
  fillsBytes,
  holdsAligned,
  layoutForm,
  readRecordLayouts,
} from "./layout"
import { formatMarks } from "./format"
import { Ownership, ownershipMarks } from "./ownership"

/** How many macros one probe run evaluates. */
const PROBE_BATCH: i32 = 64

/** How many probe passes may drop macros clang refuses before the rest are given up. */
const PROBE_PASSES: i32 = 8

/** Why a signature with a nullability mark or an attribute is refused. */
const CLAIMS_MEMORY: string = "says more than C types: a fact about memory belongs in the header"

/** Whether a C type's `spelling` holds a nullability mark or an attribute of its own, not one behind a typedef. */
const claimsMemory = (spelling: string): boolean =>
  spelling.indexOf("_Null") >= 0 || spelling.indexOf("_Nonnull") >= 0 || spelling.indexOf("__attribute") >= 0

/** How a header states the fact about memory an overrides file once gave as `key`, or empty for any other key. */
const memoryFix = (key: string): string => {
  if (key === "buffer" || key === "readonly") {
    return "annotate the parameter with `nish:count(n)` or `nish:size(n)`"
  }
  if (key === "nullable") {
    return "mark the pointer `_Nullable`"
  }
  if (key === "nonnull") {
    return "mark the pointer `_Nonnull`"
  }
  return key === "owned"
    ? "put `ownership_returns(T)` on the function and `ownership_takes(T, 1)` on the one that frees it"
    : ""
}

/** What the signature probe calls a macro, whose own name would expand. */
const MACRO_PROTOTYPE: string = "nish_macro_"

/** The usage line. */
const USAGE: string =
  "c-import <header> [--lang <c|c++>] [--overrides <file>] [--target <triple>] [-I <dir>]... [-D <name[=value]>]... [--std <standard>] [--include <path>]... [--max-ast-bytes <count>] -o <file>"

/** The usage line of the form `sync.ts` runs, which \`--help\` prints after the other. */
export const SYNC_USAGE: string = "c-import --sync"

// What a C type's innermost, unpointed-to part is.
const BASE_VOID: i32 = 0
const BASE_SCALAR: i32 = 1
const BASE_CHAR: i32 = 2
const BASE_RECORD: i32 = 3
const BASE_FNPTR: i32 = 4
const BASE_FUNC: i32 = 5
const BASE_ARRAY: i32 = 6
const BASE_REFUSED: i32 = 7

// A `char`'s signedness as spelled.
const CHAR_PLAIN: i32 = 0
const CHAR_SIGNED: i32 = 1
const CHAR_UNSIGNED: i32 = 2

/** Why a declaration with an asm label or an alias is refused. */
const RENAMED_SYMBOL: string = "declared with an asm label or alias, so its symbol is not its name"

/** Why a declaration that names half of a WebAssembly host import is refused. */
const HALF_HOST_IMPORT: string =
  "declared with one of `import_module` and `import_name`, and a WebAssembly host import needs both"

// A struct's `fits` state while it is being decided.
const FIT_UNKNOWN: i32 = 0
const FIT_DECIDING: i32 = 1
const FIT_YES: i32 = 2
const FIT_NO: i32 = 3

/** The words a parameter may not be named; each gets a trailing `_`. */
const isCReservedWord = (name: string): boolean =>
  name === "in" ||
  name === "of" ||
  name === "new" ||
  name === "var" ||
  name === "let" ||
  name === "for" ||
  name === "try" ||
  name === "case" ||
  name === "this" ||
  name === "void" ||
  name === "null" ||
  name === "true" ||
  name === "type" ||
  name === "with" ||
  name === "enum" ||
  name === "false" ||
  name === "class" ||
  name === "const" ||
  name === "super" ||
  name === "throw" ||
  name === "yield" ||
  name === "await" ||
  name === "string" ||
  name === "number" ||
  name === "delete" ||
  name === "export" ||
  name === "import" ||
  name === "public" ||
  name === "static" ||
  name === "switch" ||
  name === "typeof" ||
  name === "default" ||
  name === "extends" ||
  name === "finally" ||
  name === "package" ||
  name === "private" ||
  name === "boolean" ||
  name === "function" ||
  name === "continue" ||
  name === "debugger" ||
  name === "interface" ||
  name === "protected" ||
  name === "implements" ||
  name === "instanceof"

/** The words Nish refuses as a field name (checked against the compiler). */
const isFieldReserved = (name: string): boolean =>
  name === "if" ||
  name === "do" ||
  name === "new" ||
  name === "let" ||
  name === "for" ||
  name === "else" ||
  name === "case" ||
  name === "this" ||
  name === "null" ||
  name === "true" ||
  name === "while" ||
  name === "break" ||
  name === "false" ||
  name === "class" ||
  name === "const" ||
  name === "super" ||
  name === "throw" ||
  name === "return" ||
  name === "export" ||
  name === "import" ||
  name === "switch" ||
  name === "default" ||
  name === "extends" ||
  name === "function" ||
  name === "continue" ||
  name === "debugger" ||
  name === "undefined" ||
  name === "interface" ||
  name === "prototype" ||
  name === "implements" ||
  name === "eval" ||
  name === "arguments" ||
  name === "globalThis"

/** The names a function, constant or parameter may not have. */
const isNameReserved = (name: string): boolean =>
  isCReservedWord(name) ||
  isFieldReserved(name) ||
  name === "var" ||
  name === "catch" ||
  name === "Symbol" ||
  name === "Function" ||
  name === "Proxy" ||
  name === "Reflect"

/** The out classes a module may declare, whose names nothing else may take. */
const isOutName = (name: string): boolean =>
  name === "OutPtr" ||
  name === "OutI32" ||
  name === "OutU32" ||
  name === "OutI64" ||
  name === "OutU64" ||
  name === "OutU8" ||
  name === "OutU16" ||
  name === "OutI16" ||
  name === "OutF32" ||
  name === "OutF64"

/**
 * The names a function, constant or variable may not have at the top of a
 * module: every module already has Nish's failure types, and `Error`.
 */
const isTopReserved = (name: string): boolean =>
  isNameReserved(name) ||
  isOutName(name) ||
  name === "Error" ||
  name === "FailureCode" ||
  name === "FailureField" ||
  name === "PublicFailure"

/** The names a `declare class` may not have: reserved words, Nish's own types and the runtime's prefix. */
export const isClassReserved = (name: string): boolean =>
  isNameReserved(name) ||
  isOutName(name) ||
  builtinTypeName(name) ||
  name.startsWith("nish_") ||
  name === "object" ||
  name === "symbol" ||
  name === "bigint" ||
  name === "readonly" ||
  name === "isize" ||
  name === "usize" ||
  name === "Map" ||
  name === "Set" ||
  name === "Promise" ||
  name === "Error" ||
  name === "Record" ||
  name === "CountedBy" ||
  name === "ByValue" ||
  name === "CVarArg" ||
  name === "CFormat" ||
  isLayoutMarker(name)

/** A C parameter name as a Nish identifier: a reserved word gets a trailing `_`. */
export const nishName = (name: string): string => (isNameReserved(name) ? `${name}_` : name)

/**
 * `path` as one shell word for the `Regenerate:` line: as it is when every
 * character is one a shell leaves alone, else in single quotes (a path with a
 * quote never gets here: `unsafePath` refuses it).
 */
const shellWord = (path: string): string => {
  for (let i = 0; i < path.length; i++) {
    const c = path.charCodeAt(i)
    const plain =
      (c >= 48 && c <= 57) ||
      (c >= 65 && c <= 90) ||
      (c >= 97 && c <= 122) ||
      c === 43 ||
      c === 44 ||
      c === 45 ||
      c === 46 ||
      c === 47 ||
      c === 58 ||
      c === 61 ||
      c === 64 ||
      c === 95
    if (!plain) {
      return `'${path}'`
    }
  }
  return path.length > 0 ? path : "''"
}

/** Sorts `report` by `lines`, keeping the order of entries on one line (an insertion sort). */
const sortReport = (report: string[], lines: i64[]): void => {
  for (let i = 1; i < report.length && i < lines.length; i++) {
    const entry = report[i]
    const line = lines[i]
    let j = i - 1
    while (j >= 0 && j < lines.length && j < report.length && lines[j] > line) {
      const k = j + 1
      if (k < lines.length && k < report.length) {
        report[k] = report[j]
        lines[k] = lines[j]
      }
      j--
    }
    const k = j + 1
    if (k >= 0 && k < lines.length && k < report.length) {
      report[k] = entry
      lines[k] = line
    }
  }
}

/** `s` without the spaces and tabs at either end. */
export const trimSpaces = (s: string): string => {
  let start = 0
  let end = s.length
  while (start < end && (s.charCodeAt(start) === 32 || s.charCodeAt(start) === 9)) {
    start++
  }
  while (end > start && (s.charCodeAt(end - 1) === 32 || s.charCodeAt(end - 1) === 9)) {
    end--
  }
  return s.slice(start, end)
}

/** Where `sub` last starts in `s`, or -1. */
const lastIndexOf = (s: string, sub: string): i32 => {
  let last = -1
  let at = s.indexOf(sub, 0)
  while (at >= 0) {
    last = at
    at = s.indexOf(sub, at + 1)
  }
  return last
}

/** The most of a header a doc comment may span, a cap on the text one is read from. */
const DOC_MAX: i32 = 65536

/** A blank, newline or `*`: what lies between a doc comment's opening and its first word. */
const isDocMargin = (c: i32): boolean => c === 32 || c === 9 || c === 10 || c === 13 || c === 42

/**
 * The text of the doc comment (`/**` to its close) `s` starts with, one line per line of
 * the comment with its margin (spaces, a leading `*` and the space after it)
 * removed, joined by `\n`; empty when `s` does not start with one, when it is
 * a trailing `/**<` comment, or when any line is not one the module's own
 * comment could hold. A header's doc comment lands on its binding whole or
 * not at all, so no line of it is dropped or rewritten.
 */
const docText = (s: string): string => {
  if (!s.startsWith("/**") || s.startsWith("/**<") || s.startsWith("/**/")) {
    return ""
  }
  const end = s.indexOf("*/", 3)
  if (end < 0) {
    return ""
  }
  const raw = splitByte(s.slice(3, end), 10)
  const lines: string[] = []
  for (const x of raw) {
    let line = x
    if (line.endsWith("\r")) {
      line = line.slice(0, line.length - 1)
    }
    line = trimSpaces(line)
    if (line.startsWith("*")) {
      line = line.slice(1)
      line = line.startsWith(" ") ? line.slice(1) : line
      line = trimSpaces(line)
    }
    lines.push(line)
  }
  let first = 0
  let last = lines.length
  while (first < last && lines[first].length === 0) {
    first++
  }
  while (last > first && lines[last - 1].length === 0) {
    last--
  }
  if (first === last) {
    return ""
  }
  let kept = ""
  for (let i = first; i < last; i++) {
    if (!emittable(lines[i], WordKind.Comment)) {
      return ""
    }
    kept = i === first ? lines[i] : `${kept}\n${lines[i]}`
  }
  return kept
}

/** Whether `c` may continue a C identifier. */
const isIdentByte = (c: i32): boolean =>
  (c >= 97 && c <= 122) || (c >= 65 && c <= 90) || (c >= 48 && c <= 57) || c === 95

/** What a piece of text the module emits has to be. */
export enum WordKind {
  /** An emitted word that is an ASCII C identifier. */
  Ident = 1,
  /** An emitted word that is a decimal integer. */
  Integer = 2,
  /** An emitted word that is a string literal of printable ASCII. */
  String = 3,
  /** An emitted line inside the module's closing comment. */
  Comment = 4,
}

/** Whether `c` is printable ASCII, a space through `~`. */
const isPrintable = (c: i32): boolean => c >= 32 && c <= 126

/**
 * The one check every piece of text the module copies from the header, the
 * overrides or the command line passes before it is written: an ASCII C
 * identifier (no `$`, no byte above 127), a decimal integer, a string
 * literal of printable ASCII holding no `"` or `\`, or a comment line of
 * printable ASCII holding neither comment delimiter. Nothing else reaches
 * the module, so no header can put a bidi control, a line break or a
 * comment's end into it.
 */
const emittable = (s: string, as: WordKind): boolean => {
  if (as === WordKind.Ident) {
    if (s.length === 0 || (s.charCodeAt(0) >= 48 && s.charCodeAt(0) <= 57)) {
      return false
    }
    for (let i = 0; i < s.length; i++) {
      if (!isIdentByte(s.charCodeAt(i))) {
        return false
      }
    }
    return true
  }
  if (as === WordKind.Integer) {
    const signed = s.length > 1 && s.charCodeAt(0) === 45
    if (s.length === 0) {
      return false
    }
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i)
      if ((c < 48 || c > 57) && !(i === 0 && signed)) {
        return false
      }
    }
    return true
  }
  if (as === WordKind.String) {
    if (s.length < 2 || s.charCodeAt(0) !== 34 || s.charCodeAt(s.length - 1) !== 34) {
      return false
    }
    for (let i = 1; i < s.length - 1; i++) {
      const c = s.charCodeAt(i)
      if (!isPrintable(c) || c === 34 || c === 92) {
        return false
      }
    }
    return true
  }
  if (as === WordKind.Comment) {
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i)
      if (!isPrintable(c)) {
        return false
      }
      const next = i + 1 < s.length ? s.charCodeAt(i + 1) : 0
      if ((c === 42 && next === 47) || (c === 47 && next === 42)) {
        return false
      }
    }
    return true
  }
  return false
}

/** Whether `s` is an ASCII C identifier, the only name the module copies. */
export const isIdent = (s: string): boolean => emittable(s, WordKind.Ident)

/** A type spelling as words, with each `*` a word of its own. */
const typeWords = (spelling: string): string[] => {
  const words: string[] = []
  let start = 0
  for (let i = 0; i <= spelling.length; i++) {
    const c = i < spelling.length ? spelling.charCodeAt(i) : 32
    if (c === 32 || c === 42) {
      if (i > start) {
        words.push(spelling.slice(start, i))
      }
      if (c === 42) {
        words.push("*")
      }
      start = i + 1
    }
  }
  return words
}

/** The digits `s[from, to)` read as a number, negated, which holds -2^63. */
const negatedDigits = (s: string, from: i32, to: i32): i64 => {
  let value: i64 = 0
  for (let i = from; i >= 0 && i < to && i < s.length; i++) {
    value = value * 10 - toI64(s.charCodeAt(i) - 48)
  }
  return value
}

/** Whether the digits `s[from, to)` are no greater than `limit`'s, both without leading zeros. */
const digitsAtMost = (s: string, from: i32, to: i32, limit: string): boolean => {
  if (to - from !== limit.length) {
    return to - from < limit.length
  }
  for (let i = 0; i < limit.length; i++) {
    const c = s.charCodeAt(from + i)
    const l = limit.charCodeAt(i)
    if (c !== l) {
      return c < l
    }
  }
  return true
}

/**
 * A decimal integer clang printed, with an optional sign. A value past an
 * i64's range, which clang prints for an unsigned 64-bit one above 2^63,
 * reads as -2^63: below zero, as a two's-complement read of it would be.
 */
const parseI64 = (s: string): i64 => {
  let negative = false
  let i = 0
  if (s.length > 0 && s.charCodeAt(0) === 45) {
    negative = true
    i = 1
  }
  let end = i
  while (end < s.length && s.charCodeAt(end) >= 48 && s.charCodeAt(end) <= 57) {
    end++
  }
  const min = "9223372036854775808"
  if (!digitsAtMost(s, i, end, negative ? min : "9223372036854775807")) {
    return negatedDigits(min, 0, min.length)
  }
  const value = negatedDigits(s, i, end)
  return negative ? value : -value
}

/** Whether `name` matches `glob`, where `*` is any run of bytes and `?` is one. */
const globMatches = (glob: string, name: string): boolean => {
  let g = 0
  let n = 0
  let star = -1
  let mark = 0
  while (n < name.length) {
    const gc = g >= 0 && g < glob.length ? glob.charCodeAt(g) : -1
    const nc = n >= 0 ? name.charCodeAt(n) : -1
    if (gc === 63 || (gc >= 0 && gc !== 42 && gc === nc)) {
      g++
      n++
    } else if (gc === 42) {
      star = g
      mark = n
      g++
    } else if (star >= 0) {
      g = star + 1
      mark++
      n = mark
    } else {
      return false
    }
  }
  while (g >= 0 && g < glob.length && glob.charCodeAt(g) === 42) {
    g++
  }
  return g === glob.length
}

/**
 * Whether `path` holds what its place in the output cannot carry: the probe
 * names the header in an `#include "..."` line, and the module names every
 * path in a comment, which `emittable` lets hold printable ASCII only.
 */
export const unsafePath = (path: string): boolean => {
  for (let i = 0; i < path.length; i++) {
    const c = path.charCodeAt(i)
    if (!isPrintable(c) || c === 34 || c === 39 || c === 92) {
      return true
    }
  }
  return !emittable(path, WordKind.Comment)
}

/** The text of `bytes`. */
export const clangText = (bytes: u8[]): string => String.fromBytes(bytes, 0, bytes.length)

/** One run of clang: its status and what it wrote. */
class ClangRun {
  status: i32 = 0
  out: u8[]
  err: u8[]

  constructor() {
    this.out = []
    this.err = []
  }
}

/** The C compiler `nish build` uses: `$CC`, else `clang`. */
export const importCompiler = (): string => {
  const cc = getenv("CC")
  return cc === null || cc.length === 0 ? "clang" : cc
}

/** `--max-ast-bytes` for a C header when it is not given: 16 MiB. */
const AST_BYTES_DEFAULT: i64 = 16777216

/**
 * `--max-ast-bytes` for a C++ header when it is not given: 64 MiB. One there
 * holds all of `std` in a few namespace blocks: with clang 18, one block of
 * `<functional>` is 19 MB, which a header that binds one function includes.
 */
const AST_BYTES_CXX: i64 = 67108864

/** The most `--max-ast-bytes` takes, 1 GiB: a declaration's offsets are `i32`. */
const AST_BYTES_MAX: i64 = 1073741824

/** What a file's index is multiplied by in a `place`: more than any file has lines. */
const PLACE_LINES: i64 = 4294967296

/**
 * How many times its limit on one declaration a whole dump may hold. The
 * declarations of files the module does not bind are read past, not kept, so
 * they get more room than the bound ones, but not without end.
 */
const AST_DUMP_FACTOR: i64 = 16

/** `n` bytes as a message names them. */
const byteCount = (n: i64): string => (n % 1048576 === 0 ? `${n / 1048576} MiB` : `${n} bytes`)

/** The size of the file at `path`, or -1 when it cannot be opened. */
const fileBytes = (path: string): i64 => {
  const opened = fileOpen(path)
  if (opened.isErr()) {
    return -1
  }
  const fd = opened.value
  const size = fileSize(fd)
  fileClose(fd).isOk()
  return size.isOk() ? size.value : -1
}

/** The bytes of `path`, or null when it cannot be read or holds more than `max`. */
const readCapped = (path: string, max: i64): u8[] | null => {
  const size = fileBytes(path)
  if (size < 0 || size > max) {
    return null
  }
  const read = readBytesSync(path)
  return read.isOk() ? read.value : null
}

/**
 * Runs `argv` with its two output streams sent to files in `scratch`: -1 when
 * it cannot start, -2 when a stream it reads is past `max`. `streamed` leaves
 * the output in its file, for `AstStream`.
 */
export const runClang = (argv: string[], scratch: string, max: i64, streamed: boolean): ClangRun => {
  const run = new ClangRun()
  run.status = toI32(spawnSyncTo(argv, `${scratch}/out`, `${scratch}/err`))
  if (run.status === -1) {
    return run
  }
  const none: u8[] = []
  const out = streamed ? none : readCapped(`${scratch}/out`, max)
  const err = readCapped(`${scratch}/err`, max)
  if (out === null || err === null) {
    run.status = -2
    return run
  }
  run.out = out
  run.err = err
  return run
}

/**
 * A new directory beside `out`, mode 0700, for the probe and clang's output,
 * or "" when none can be made. `mkdir` refuses a name already taken, so a
 * symbolic link planted there is never followed.
 */
export const scratchBeside = (out: string): string => {
  for (let attempt = 0; attempt < 8; attempt++) {
    const dir = `${dirname(out)}/.nish-c-import-${hexOfI64(monotonicNanos(), 16)}`
    if (mkdirSyncMode(dir, 448).isOk()) {
      return dir
    }
  }
  return ""
}

/** A C type read from clang's spelling of it. */
class CType {
  /** The Nish scalar for `BASE_SCALAR`. */
  scalar: string = ""
  /** `struct x` or `union x` for `BASE_RECORD`. */
  tag: string = ""
  /** Why it has no Nish type, for `BASE_REFUSED`. */
  reason: string = ""
  /** For a function pointer C calls or `BASE_FUNC`: the spelling of its result, or empty when `reason` says why no callback is one. */
  result: string = ""
  /** And of its parameter list, without the parentheses. */
  params: string = ""
  base: i32
  /** `CHAR_*` for `BASE_CHAR`. */
  sign: i32
  pointers: i32 = 0
  /** Whether the innermost pointed-to type is `const`. */
  constBase: boolean = false
  /** Whether what the outermost pointer points to is `const` (`T *const *` has it, `T **` not). */
  constPointee: boolean = false
  /** Whether the type itself, the outermost pointer or the value, is `const`. */
  constTop: boolean = false
  /** The outermost pointer's nullability qualifier, as spelled or through a typedef. */
  nullable: boolean = false
  nonnull: boolean = false
  /** A typedef with its own `aligned` attribute, held by value: not the scalar's natural layout. */
  aligned: boolean = false
  /** The innermost pointed-to type is a typedef with its own `aligned` attribute (kept when `aligned` is cleared for a pointer). */
  alignedBase: boolean = false
  /** The scalar is an enum's: its size is the C compiler's choice (`-fshort-enums`), so it is no buffer element. */
  enumBase: boolean = false
  /** For an enum, the scalar a bitfield of it reads as, which can differ from `scalar`. */
  bitScalar: string = ""
  /** Every word of the spelling was understood, so a refused type is still known not to be `volatile`. */
  known: boolean = false
  /** For `BASE_ARRAY`: the element count of `T [N]`, or -1 when it is not one plain length. */
  length: i32 = -1
  /** For `BASE_ARRAY` with a `length`: the element's spelling, `T`. */
  element: string = ""

  constructor() {
    this.base = BASE_REFUSED
    this.sign = CHAR_PLAIN
  }
}

/**
 * `T [N]`, clang's spelling of an array, split into its element and length.
 * Any other shape (`T []`, `T [2][3]`, a length that is not a plain decimal)
 * keeps `length` at -1 and says why in `reason`, which `fieldType` gives.
 */
const arrayType = (spelling: string, open: i32): CType => {
  const array = new CType()
  array.base = BASE_ARRAY
  const close = spelling.indexOf("]", open)
  if (close < 0 || spelling.indexOf("[", open + 1) >= 0 || close !== spelling.length - 1) {
    array.reason = "an array of arrays"
    return array
  }
  const digits = trimSpaces(spelling.slice(open + 1, close))
  if (digits.length === 0) {
    array.reason = "a flexible array member, whose length C does not fix"
    return array
  }
  let length: i32 = 0
  for (let i = 0; i < digits.length; i++) {
    const c = digits.charCodeAt(i)
    if (c < 48 || c > 57) {
      array.reason = "an array whose length is not a plain number"
      return array
    }
    // Past the limit the digits are still read, so the reason stays true.
    length = length > 16777216 ? length : length * 10 + (c - 48)
  }
  if (length === 0) {
    array.reason = "a zero-length array"
    return array
  }
  if (length > 16777216) {
    array.reason = "an array of more than 16777216 elements, the most an array field holds"
    return array
  }
  array.length = length
  array.element = trimSpaces(spelling.slice(0, open))
  return array
}

/** Where the first `(*` or `(^` group of a spelling opens, or -1. */
const firstDeclarator = (spelling: string): i32 => {
  const star = spelling.indexOf("(*")
  const caret = spelling.indexOf("(^")
  if (star < 0) {
    return caret
  }
  return caret >= 0 && caret < star ? caret : star
}

/**
 * Where the group that holds the declared name opens, given the first group at
 * `star`: `(*[3])` in `void (*(*[3])(int))(int)`. What follows its stars and
 * what follows its parenthesis are the outermost parts of the type. A `(` with
 * no star behind it opens a parameter list, which is no part of the declarator.
 */
const nameGroup = (spelling: string, star: i32): i32 => {
  let at = star
  let opened = -1
  for (let i = star + 2; i < spelling.length; i++) {
    const c = spelling.charCodeAt(i)
    if (opened >= 0) {
      if (c !== 42 && c !== 94) {
        return at // `(` with neither `*` nor `^` behind it
      }
      at = opened
      opened = -1
    } else if (c === 40) {
      opened = i // `(`
    } else if (c === 91 || c === 41) {
      return at // `[` or `)`
    }
  }
  return at
}

/** Whether the group at `at` declares an array, `(*const [3])`, not a pointer. */
const isArrayGroup = (spelling: string, at: i32): boolean => {
  const bracket = spelling.indexOf("[", at)
  const list = spelling.indexOf("(", at + 1)
  return bracket >= 0 && bracket < spelling.indexOf(")", at) && (list < 0 || bracket < list)
}

/** A refused type with its reason. */
const refusedType = (reason: string): CType => {
  const t = new CType()
  t.reason = reason
  return t
}

/** A pointer to an array or a function returning one: no Nish type, but known not to be `volatile`. */
const refusedPointer = (reason: string): CType => {
  const t = refusedType(reason)
  t.known = true
  return t
}

/** A function pointer no callback is passed as, with its reason. */
const refusedCallback = (reason: string): CType => {
  const t = refusedType(reason)
  t.base = BASE_FNPTR
  return t
}

/**
 * The type of a function with parameters `list` and result `result`, both as
 * clang spells them, or of a pointer to one.
 */
const functionType = (base: i32, result: string, list: string): CType => {
  const fn = new CType()
  fn.base = base
  if (!list.startsWith("(") || closingParen(list, 0) !== list.length - 1) {
    fn.reason = "a function pointer"
    return fn
  }
  fn.result = trimSpaces(result)
  fn.params = trimSpaces(list.slice(1, list.length - 1))
  return fn
}

/**
 * The pointer to a function whose `(*` or `(^` is at `star`, closed at
 * `close`. Only qualifiers of the pointer itself leave it one a callback is
 * passed as: anything else in the group is a type around the pointer.
 */
const functionPointer = (spelling: string, star: i32, close: i32): CType => {
  const group = spelling.slice(star + 2, close)
  if (spelling.indexOf("(^") === star) {
    return refusedCallback("a block")
  }
  if (group.indexOf("(") >= 0) {
    return refusedCallback("a pointer to a function that returns a function pointer")
  }
  if (group.indexOf("*") >= 0) {
    return refusedCallback("a pointer to a function pointer")
  }
  const fn = functionType(BASE_FNPTR, spelling.slice(0, star), trimSpaces(spelling.slice(close + 1)))
  fn.nullable = hasWord(group, "_Nullable")
  fn.nonnull = hasWord(group, "_Nonnull")
  return fn
}

/**
 * The parameters of `list`, a C parameter list without its parentheses, split
 * at every comma. One inside a parameter is in the list of a function type,
 * whose first piece is then no type a callback takes.
 */
const splitParams = (list: string): string[] => {
  const out: string[] = []
  let rest = list
  let comma = rest.indexOf(",")
  while (comma >= 0) {
    out.push(trimSpaces(rest.slice(0, comma)))
    rest = rest.slice(comma + 1)
    comma = rest.indexOf(",")
  }
  out.push(trimSpaces(rest))
  return out
}

/** Whether `word` qualifies a C type rather than naming one. */
const isQualifier = (word: string): boolean =>
  word === "const" ||
  word === "volatile" ||
  word === "restrict" ||
  word === "__restrict" ||
  word === "_Nonnull" ||
  word === "_Nullable" ||
  word === "_Nullable_result" ||
  word === "_Null_unspecified"

/**
 * The typedef that `spelling` may be a use of, without the qualifiers clang
 * writes on either side (`const restrict hook _Nonnull`), or `spelling` itself
 * when it has a declarator. A tag's first word is a keyword, which names no
 * typedef.
 */
const typedefWord = (spelling: string): string => {
  if (spelling.indexOf("*") >= 0 || spelling.indexOf("(") >= 0 || spelling.indexOf("[") >= 0) {
    return spelling
  }
  for (const word of typeWords(spelling)) {
    if (!isQualifier(word)) {
      return word
    }
  }
  return spelling
}

/** What the array `spelling` holds, or `spelling` itself when it has no brackets. */
const elementSpelling = (spelling: string): string => {
  const open = spelling.indexOf("[")
  return trimSpaces(open >= 0 ? spelling.slice(0, open) : spelling)
}

/** Whether clang spells `spelling` with a struct, union or enum the header gives no name. */
const isUnnamed = (spelling: string): boolean =>
  spelling.indexOf("(unnamed") >= 0 || spelling.indexOf("(anonymous") >= 0

/** Whether `spelling`, which `isUnnamed`, holds an enum: `enum (unnamed enum at <path>:3:1)`. */
const isUnnamedEnum = (spelling: string): boolean => hasWord(spelling.slice(0, spelling.indexOf("(")), "enum")

/** Whether `t` is one pointer to a function, spelled or through a typedef of either. */
const isFunctionPointer = (t: CType): boolean =>
  (t.base === BASE_FNPTR && t.pointers === 0) || (t.base === BASE_FUNC && t.pointers === 1)

/**
 * The element of the Nish buffer a C pointer `t` is bound as under a
 * `nish:count` or `nish:size` annotation, or "" when it cannot be one: `u8` for a `void *` or a
 * `char *` of any sign (WP53 B1.1), and since WP89 S2 the scalar a single
 * pointer to `uint16_t`, `uint32_t`, `int32_t` or `float` names, the elements
 * `isForeignBuffer` in `src/checker/types.ts` lends. A typedef with its own `aligned`
 * attribute is not the scalar's layout, and an enum's size is the C
 * compiler's choice, so neither is a buffer.
 */
const bufferElement = (t: CType): string => {
  if (t.pointers !== 1) {
    return ""
  }
  if (t.base === BASE_VOID || t.base === BASE_CHAR) {
    return "u8"
  }
  const s = t.scalar
  const lent = s === "u16" || s === "u32" || s === "i32" || s === "f32"
  return t.base === BASE_SCALAR && !t.aligned && !t.alignedBase && !t.enumBase && lent ? s : ""
}

/** What the importer says of a `nish:` annotation `text` whose word it does not know, or does not read where it is. */
const noteMisplaced = (text: string): string => {
  const note = wordNote(text)
  const word = note === null ? "" : note.word
  if (word === "count" || word === "size" || word === "out") {
    return "is not on a parameter of a function, or does not have the form `nish:count(n)`, `nish:size(n)` or `nish:out`"
  }
  if (word === "string") {
    return "is not `nish:string` on a function or `nish:string(n)` on a parameter"
  }
  if (word === "tag") {
    return "is not `nish:tag(field, VALUE)` on a member of a union"
  }
  return "is not one this version of nish reads: it reads `nish:count(n)`, `nish:size(n)`, `nish:string(n)` and `nish:out` on a parameter, `nish:string` on a function and `nish:tag(field, VALUE)` on a member of a union"
}

/**
 * Why a single pointer to a scalar is still no buffer, as a clause the
 * refusal appends: an enum's or an aligned typedef's. "" for any other type.
 */
const bufferWhy = (t: CType): string => {
  if (t.pointers !== 1 || t.base !== BASE_SCALAR) {
    return ""
  }
  if (t.enumBase) {
    return "; an enum's size is the C compiler's choice, so it is no buffer element"
  }
  if (t.aligned || t.alignedBase) {
    return "; a typedef with its own `aligned` attribute is not its scalar's layout"
  }
  return ""
}

/**
 * What to do about a parameter whose type clang printed with a macro's name in
 * it, as a clause the refusal appends, or "". clang 18 prints
 * `void *_Nonnull p SIZE(n)`, where the macro is a whole attribute, as
 * `SIZE(n) void *` and leaves the nullability out, so the type is refused
 * rather than guessed.
 */
const macroHides = (spelling: string): string => {
  const words = typeWords(spelling)
  if (words.length === 0 || !spelling.endsWith("*")) {
    return ""
  }
  const open = words[0].indexOf("(")
  return open > 0 && isIdent(words[0].slice(0, open))
    ? `: clang reports its type as \`${spelling}\`, without its \`_Nonnull\` or \`_Nullable\`, because a macro follows that, so write the macro before the type`
    : ""
}

/** The bytes of a value of the Nish scalar `type`, which are its alignment too, or 0 for a pointer. */
const scalarBytes = (type: string): i32 => {
  if (type === "i8" || type === "u8") {
    return 1
  }
  if (type === "i16" || type === "u16") {
    return 2
  }
  if (type === "i32" || type === "u32" || type === "f32") {
    return 4
  }
  return type === "i64" || type === "u64" || type === "f64" ? 8 : 0
}

/** How the nullable refusal names a buffer: its own array type when it has one. */
const nonNullBuffer = (element: string): string => (element.length > 0 ? `a \`${element}[]\`` : "an array")

/** What `Importer.noteRecords` holds for an annotation that is not on a field. */
const NOTE_LOOSE: i32 = -1
const NOTE_COPY: i32 = -2
/** And for one on a function or its parameter, whose place `noteFuncs` and `noteFields` hold. */
const NOTE_FUNC: i32 = -3

// What `CFunc.counts` holds for a parameter that is no buffer with a count.
const COUNT_NONE: i32 = -1
/** The function writes one element through it (`nish:out`). */
const COUNT_OUT: i32 = -2

/** Whether the integer type `type`, of at most 32 bits, holds `value`. */
const holdsInteger = (type: string, value: i32): boolean => {
  if (type === "i32") {
    return true
  }
  if (type === "i8") {
    return value >= -128 && value <= 127
  }
  if (type === "i16") {
    return value >= -32768 && value <= 32767
  }
  if (value < 0) {
    return false
  }
  if (type === "u8") {
    return value <= 255
  }
  return type === "u32" || value <= 65535
}

/** What `text`, an annotation the header wrote, is called in a message. */
const shownNote = (text: string): string => {
  if (text.length > 80) {
    return "a `nish:` annotation"
  }
  for (let i = 0; i < text.length; i++) {
    if (!isPrintable(text.charCodeAt(i))) {
      return "a `nish:` annotation"
    }
  }
  return `the annotation \`${text}\``
}

/**
 * A member of a struct or union as C reaches it: one of a C11 anonymous member
 * is the outer struct's own, at its offset from the start of that struct.
 */
class CMember {
  name: string
  /** Its C type's spelling, for `resolve`. */
  type: string
  offset: i32 = 0
  /** For a bitfield, its first bit in the byte at `offset`. */
  bit: i32 = 0
  /** The bits of a bitfield, or -1. */
  bits: i32 = -1
  /** Whether it is in a union, so another member can write its bytes. */
  shared: boolean
  /** Why the class leaves it out, or empty. */
  left: string = ""
  /** The union it is, as an index into `Importer.records`, when the header tags that union, or -1. */
  union: i32 = -1
  /** What the module writes for that union, once `Importer.taggedType` has read it. */
  tagged: CTagged | null = null

  constructor(name: string, type: string, shared: boolean) {
    this.name = name
    this.type = type
    this.shared = shared
  }
}

/** The value of an enumerator that fits an `i32`. */
class CInteger {
  value: i32

  constructor(value: i32) {
    this.value = value
  }
}

/** One member of a tagged union, for one value of its tag. */
class CVariant {
  /** The member, at the offset of the union. */
  member: CMember
  /** The enumerator the tag has while the member is there. */
  value: string
  /** The member's Nish type. */
  type: string
  /** The value of the enumerator. */
  code: i32
  /** Whether the class holds a `CPtr` in the member. */
  pointer: boolean

  constructor(member: CMember, value: string, code: i32, type: string, pointer: boolean) {
    this.member = member
    this.value = value
    this.code = code
    this.type = type
    this.pointer = pointer
  }
}

/** A union whose header says, member by member, which value of a field beside it means that member. */
class CTagged {
  /** The field beside the union that holds the tag. */
  field: string
  variants: CVariant[]
  /** The members no variant stands for, and why, for the report. */
  lostNames: string[]
  lostWhys: string[]

  constructor(field: string) {
    this.field = field
    this.variants = []
    this.lostNames = []
    this.lostWhys = []
  }
}

/**
 * A struct or union that is no field of the class it is in: the class has the
 * members of a C11 anonymous one, and the variants of a tagged union. clang
 * passes the outer record by what it knows of this one too.
 */
class CDrop {
  /** The index in `Importer.records`, which has its size and alignment. */
  record: i32
  offset: i32
  /** Its members in the `members` of the outer record: from `from` up to `to`. */
  from: i32
  to: i32

  constructor(record: i32, offset: i32, from: i32, to: i32) {
    this.record = record
    this.offset = offset
    this.from = from
    this.to = to
  }
}

/** A struct or union declared in the header or one it includes. */
class CRecord {
  key: string = ""
  className: string = ""
  fieldNames: string[]
  fieldTypes: string[]
  /** The nameless structs and unions it holds by value, which no field's spelling can look up. */
  unnamed: i32[]
  /** Per field, the nameless struct or union it holds by value, as an index into `Importer.records`, or -1. */
  fieldRecords: i32[]
  fieldBitfields: boolean[]
  /** The C expression `readLayouts` measures it by, or empty when it has none. */
  lvalue: string = ""
  /** What the header reaches it as, `outer.field` for a nameless one. */
  scope: string = ""
  members: CMember[]
  /** The records in it that its class does not show. */
  drops: CDrop[]
  /** How its class spells the layout, once `fit` is `FIT_YES`. */
  form: LayoutForm | null = null
  /** Why it does not cross by value though it has a class, or empty. */
  byValueWhy: string = ""
  /** Why it is not a `declare class`, once `fit` is `FIT_NO`. */
  why: string = ""
  /** The attribute that gives it other than natural layout, or empty. */
  layout: string = ""
  /** Why its name cannot be a class in the module, or empty. */
  nameClash: string = ""
  /** Where it is declared, as `Importer.place` gives it, for the order of the report. */
  line: i64 = 0
  /** Where its first declaration in the header's own file is, for the report. */
  headerLine: i64 = 0
  /** For an incomplete struct a bound declaration names: why it stays a `CPtr`, or empty. */
  opaqueWhy: string = ""
  /** The header's doc comment on a declaration of it, as `docText` gives it, or empty. */
  doc: string = ""
  /** For a union, the field its header says holds the tag, or empty. */
  tagField: string = ""
  /** `f32` or `f64` when its class holds that and nothing else, or empty. */
  floatLeaf: string = ""
  /** Per `nish:tag` on a member of it, the member's index and the enumerator that means it. */
  tagMembers: i32[]
  tagValues: string[]
  /** The value of each of `tagValues`. */
  tagCodes: i32[]
  size: i32 = 0
  align: i32 = 0
  fit: i32
  /** `members`, `size` and `align` are clang's own layout of it. */
  laid: boolean = false
  /** A field of it carries its own `aligned` attribute. */
  fieldAligned: boolean = false
  /** `packed` or `#pragma pack` is on it or a field of it. */
  packs: boolean = false
  /** An unnamed bitfield is in it, whose type can raise its alignment. */
  unnamedBits: boolean = false
  /** An unnamed bitfield with bits is a member of a union in it, or of itself when it is one. */
  unionBits: boolean = false
  /** A `transparent_union`, which C passes as its first member. */
  transparent: boolean = false
  /** Its name comes from a field it is the type of, so a name the header wrote goes first. */
  nameless: boolean = false
  /** Its class holds a pointer, its own or one of a struct inside it. */
  holdsPointer: boolean = false
  /** A union none of whose members a class can hold: a struct leaves its field of one out. */
  hollow: boolean = false
  isUnion: boolean = false
  complete: boolean = false
  /** Whether a field of its own is `volatile` or, once `volatileKnown`, one of a struct inside it. */
  volatileField: boolean = false
  /** `Importer.holdsVolatile` has asked the structs inside it. */
  volatileKnown: boolean = false
  /** A typedef and a tag share its name, so a use of the name may mean the other struct. */
  twinned: boolean = false
  inHeader: boolean = false
  /** Named by a `typedef struct { ... } name;`, not by a tag of its own. */
  typedefNamed: boolean = false
  /** Some declaration of it, complete or not, is in the header's own file. */
  declaredInHeader: boolean = false
  /** An incomplete struct the module writes as an opaque `declare class`. */
  opaque: boolean = false
  /** The handle class that owns a pointer to it, as an index into `Importer.handles`, or -1. */
  handle: i32 = -1

  constructor() {
    this.tagMembers = []
    this.tagValues = []
    this.tagCodes = []
    this.fieldNames = []
    this.fieldTypes = []
    this.unnamed = []
    this.fieldRecords = []
    this.members = []
    this.drops = []
    this.fieldBitfields = []
    this.fit = FIT_UNKNOWN
  }
}

/** How many members of `r` are called `name`. */
const membersNamed = (r: CRecord, name: string): i32 => {
  let count: i32 = 0
  for (const member of r.members) {
    if (member.name === name) {
      count++
    }
  }
  return count
}

/** The class of the nameless struct at `scope`: `outer_field` for `outer.field`. */
const scopeClass = (scope: string): string => splitByte(scope, 46).join("_")

/** An enum: its underlying type's spelling and its enumerators. */
export class CEnum {
  name: string = ""
  underlying: string = ""
  inHeader: boolean = false
  /** Packed (`__attribute__((packed))`): as narrow as its values allow, not an `int`. */
  packed: boolean = false
  /** Its own `aligned` attribute, which a value of it keeps in a struct. */
  aligned: boolean = false
  constNames: string[]
  constValues: i64[]
  constLines: i64[]
  /** Why the enumerator has no constant, or empty: a value the generator cannot read, or one above 2^63. */
  constWhys: string[]
  /** The header's doc comment on each enumerator, as `docText` gives it, or empty. */
  constDocs: string[]

  constructor() {
    this.constNames = []
    this.constValues = []
    this.constLines = []
    this.constWhys = []
    this.constDocs = []
  }
}

/** Why C23's `f(...)` is not bound: a call has no argument to say what follows. */
const NO_FIXED: string = "variadic with no parameter before the `...`"

/**
 * Why the checker would refuse `f` for being, or not being, variadic, or the
 * empty string. A header's own function under a C library name the checker
 * holds to be variadic, such as `void warn(const char *)`, has no declaration
 * it accepts, and neither does `syscall` whatever the header says.
 */
const variadicWhy = (f: CFunc): string => {
  if (f.variadic && f.paramTypes.length === 0) {
    return NO_FIXED
  }
  if (f.symbol === "syscall") {
    return "bypasses the C library: bind the function that wraps the system call instead"
  }
  const fixed = variadicFixed(f.symbol)
  return fixed < 0 || (f.variadic && f.paramTypes.length === fixed)
    ? ""
    : "a C library function has its name and other parameters before a `...`"
}

/**
 * The type of `f`'s parameter `at`, which is `type` unless it is the format
 * string. `CFormat` is a `string`, so a format C lets be NULL loses that and
 * keeps its check.
 */
const formatType = (f: CFunc, at: i32, type: string): string => {
  if (at !== f.formatParam || (type !== "string" && type !== "string | null")) {
    return type
  }
  return f.formatKind === FORMAT_SCANF ? `CFormat<"scanf">` : `CFormat<"printf">`
}

/** The name a variadic's rest parameter takes: `args`, or `args1`, ... when a parameter has it. */
const restName = (taken: string[]): string => {
  let k = 0
  let name = "args"
  while (taken.indexOf(name) >= 0) {
    k += 1
    name = `args${k}`
  }
  return name
}

/** A function declaration, the first one clang saw for the name. */
class CFunc {
  name: string = ""
  qualType: string = ""
  /** Why the header's declaration says more than a `declare function` can, or empty. */
  why: string = ""
  paramNames: string[]
  paramTypes: string[]
  /** For each parameter, the parameter that counts its elements, or `COUNT_NONE` or `COUNT_OUT`. */
  counts: i32[]
  line: i64 = 0
  /** The symbol the module declares: `name`, or that of a companion's wrapper. */
  symbol: string = ""
  /** The header's doc comment on it, as `docText` gives it, or empty. */
  doc: string = ""
  /** What the header says of who frees its result and its parameters. */
  own: Ownership
  /** The file of each declaration of it, as clang names them. */
  files: string[]
  /** Why ownership keeps it from being bound, or empty. */
  handleWhy: string = ""
  /** For an owned result with no handle class, what the module says of freeing it. */
  ownedNote: string = ""
  variadic: boolean = false
  /** For a variadic, what its `format` attribute says it reads: `FORMAT_PRINTF`, `FORMAT_SCANF` or `FORMAT_NONE`. */
  formatKind: i32 = 0
  /** The parameter that is its format string, or -1. */
  formatParam: i32 = -1
  noSymbol: boolean = false
  isStatic: boolean = false
  /** Whether it is `static` with its body in the header, so a companion can call it. */
  isStaticBody: boolean = false
  /** Whether it is a macro the overrides file types. */
  isMacro: boolean = false
  /** Whether the header gives the WebAssembly module, and the name in it, that the host answers it from. */
  importsModule: boolean = false
  importsName: boolean = false
  /** Whether the module calls it through a companion's wrapper. */
  wrapped: boolean = false
  inHeader: boolean = false
  returnsNonNull: boolean = false
  /** Whether the header says its `char *` result ends in a NUL (`nish:string`). */
  stringResult: boolean = false
  /** Whether a handle class makes the calls of it, so the module keeps it to itself. */
  handled: boolean = false

  constructor() {
    this.own = new Ownership()
    this.files = []
    this.paramNames = []
    this.paramTypes = []
    this.counts = []
  }
}

/** A variable the headers declare at file scope, its redeclarations merged. */
class CVar {
  name: string = ""
  qualType: string = ""
  /** `qualType` with every typedef resolved, where a typedef's `const` or `volatile` shows. */
  desugared: string = ""
  /** Why a declaration of it keeps it from being bound, or `""`. */
  why: string = ""
  /** Whether a bound header declares it: the header itself, or one `--include` covers. */
  inHeader: boolean = false
  line: i64 = 0
  doc: string = ""
}

/** Whether `word` is one of the space-separated words of `text`. */
const hasWord = (text: string, word: string): boolean => ` ${text} `.indexOf(` ${word} `) >= 0

/**
 * The qualifiers a variable of type `spelling` has itself, not those of what
 * it points to: what follows the last `*`, inside the `(*...)` declarator for
 * a function pointer.
 */
const ownQualifiers = (spelling: string): string => {
  const open = spelling.indexOf("(*")
  let own = spelling
  if (open >= 0) {
    const close = spelling.indexOf(")", open)
    own = close > open ? spelling.substring(open, close) : spelling.slice(open)
  }
  let star = own.indexOf("*")
  while (star >= 0) {
    own = own.slice(star + 1)
    star = own.indexOf("*")
  }
  // `int *volatile[3]`: the brackets touch the last word.
  const bracket = own.indexOf("[")
  return bracket >= 0 ? own.slice(0, bracket) : own
}

/**
 * A report line as the module's closing comment can hold it: `name` only
 * when it is printable ASCII, and the reason only when the whole line is.
 * Every reason is this file's own wording, but one that came to hold the
 * header's text and with it a comment's end or a byte the comment cannot
 * carry is never copied.
 */
export const reportLine = (name: string, why: string): string => {
  const shown =
    name.length > 0 && emittable(name, WordKind.Comment)
      ? name
      : "a declaration whose name is not printable ASCII"
  const line = `${shown}: ${why}`
  return emittable(line, WordKind.Comment) ? line : `${shown}: a reason the module cannot carry in a comment`
}

/** An object-like macro in the header's own file. */
class CMacro {
  name: string = ""
  body: string = ""
  /** Why it is not a constant; empty while it still may be. */
  why: string = ""
  value: i64 = 0
  type: string = ""
  line: i64 = 0
  /** Whether the overrides file types it, so it is reported as a function. */
  typed: boolean = false
  /** Whether it takes arguments, so that only a signature in the overrides file binds it. */
  functionLike: boolean = false
  /** Whether the value depends on the sign of a plain `char`. */
  plainChar: boolean = false
}

/** A file whose declarations the module binds: the header, or one under an `--include`. */
class BoundFile {
  path: string
  /** Its text, for the doc comments clang points into it. */
  text: string
  /** Where each line of `text` starts, the first line's at 0: `docAbove` looks a macro's line up here. */
  lineStarts: i32[]

  constructor(path: string, text: string) {
    this.path = path
    this.text = text
    this.lineStarts = [0]
    let nl = text.indexOf("\n", 0)
    while (nl >= 0) {
      this.lineStarts.push(nl + 1)
      nl = text.indexOf("\n", nl + 1)
    }
  }
}

/** An error clang places in the file c-import wrote for it. */
class ProbeError {
  line: i32
  text: string

  constructor(line: i32, text: string) {
    this.line = line
    this.text = text
  }
}

/** The parsed command line: `status` is the exit status when it is already answered, else -1. */
export class CImportArgs {
  header: string = ""
  overrides: string = ""
  target: string = "host"
  out: string = ""
  /** The `-I` directories, in order, as given. */
  includeDirs: string[]
  /** The `-D` values, in order. */
  defines: string[]
  /** The `--std` value, or empty for clang's own default. */
  std: string = ""
  /** The `--include` paths, as given. */
  bindPaths: string[]
  maxAstBytes: i64 = 0
  /** The flags above as the `Regenerate:` line repeats them, each with a space before it. */
  repeated: string = ""
  status: i32 = -1
  /** Whether `--lang c++` was given: the header is C++, and the module calls it through a shim. */
  cxx: boolean = false

  constructor() {
    this.includeDirs = []
    this.defines = []
    this.bindPaths = []
  }
}

/** Whether `s` is a standard's name as clang takes it (`c11`, `gnu17`, `iso9899:2011`, `c++20`). */
const isStdName = (s: string): boolean => {
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    if (!((c >= 48 && c <= 58) || (c >= 97 && c <= 122) || c === 43)) {
      return false
    }
  }
  return s.length > 0
}

/** `s` as a byte count from 1 to `AST_BYTES_MAX`, or -1 when it is not one. */
const byteLimit = (s: string): i64 => {
  if (s.length === 0) {
    return -1
  }
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i)
    if (c < 48 || c > 57) {
      return -1
    }
  }
  const n = parseI64(s)
  return n >= 1 && n <= AST_BYTES_MAX ? n : -1
}

/** Stores the flag `arg`'s `value` in `args`: why it cannot be taken, or empty. */
export const takeFlag = (args: CImportArgs, arg: string, value: string): string => {
  if (arg === "-o") {
    args.out = value
    return ""
  }
  if (arg === "--overrides") {
    args.overrides = value
    return ""
  }
  if (arg === "--target") {
    args.target = value
    return ""
  }
  if (arg === "-I") {
    args.includeDirs.push(value)
  } else if (arg === "--include") {
    args.bindPaths.push(value)
  } else if (arg === "-D") {
    const eq = value.indexOf("=")
    if (!isIdent(eq < 0 ? value : value.slice(0, eq))) {
      return `-D ${value} does not start with a macro name`
    }
    if (unsafePath(value)) {
      return `-D ${value} holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII, which the module cannot carry`
    }
    args.defines.push(value)
  } else if (arg === "--std") {
    if (!isStdName(value)) {
      return `--std ${value} is not the name of a C or C++ standard`
    }
    args.std = value
  } else if (arg === "--lang") {
    if (value !== "c" && value !== "c++") {
      return `--lang ${value} is not c or c++`
    }
    args.cxx = value === "c++"
  } else {
    const limit = byteLimit(value)
    if (limit < 0) {
      return `--max-ast-bytes ${value} is not a byte count from 1 to ${AST_BYTES_MAX}`
    }
    args.maxAstBytes = limit
  }
  args.repeated = `${args.repeated} ${arg} ${shellWord(value)}`
  return ""
}

/** Whether `arg` is a flag that takes a value. */
const takesValue = (arg: string): boolean =>
  arg === "-o" ||
  arg === "--overrides" ||
  arg === "--target" ||
  arg === "-I" ||
  arg === "-D" ||
  arg === "--std" ||
  arg === "--lang" ||
  arg === "--include" ||
  arg === "--max-ast-bytes"

/**
 * Whether a flag's `value` was left out: nothing, or the next flag in its
 * place. A path that starts with `-` is written `./-x`.
 */
const lacksValue = (value: string): boolean => value.length === 0 || value.startsWith("-")

/** A usage error: the message and the usage line, status 2. */
const usageError = (args: CImportArgs, message: string): CImportArgs => {
  console.error(`c-import: ${message}`)
  console.error(`usage: ${CLI} ${USAGE}`)
  args.status = 2
  return args
}

/** Reads `nish c-import`'s arguments, which follow `c-import` in `argv`. */
const parseArgs = (argv: string[]): CImportArgs => {
  const args = new CImportArgs()
  let i = 2
  while (i < argv.length) {
    const arg = argv[i]
    const value = i + 1 < argv.length ? argv[i + 1] : ""
    if (arg === "--help" || arg === "-h") {
      console.log(`usage: ${CLI} ${USAGE}`)
      console.log("  writes a Nish module of declare functions, classes and consts from a C or C++ header,")
      console.log("  with the functions it cannot bind listed at its end")
      console.log(
        "  --lang <c|c++>      the header's language (default: c); c++ also writes a .cpp shim beside the module"
      )
      console.log(
        "  --overrides <file>  the JSON that says which functions to bind and what C types a macro has"
      )
      console.log("  --target <triple>   the target whose ABI the module is for (default: host)")
      console.log("  -I <dir>            a directory clang looks for included headers in; may repeat")
      console.log("  -D <name[=value]>   a macro clang defines before it reads the header; may repeat")
      console.log("  --std <standard>    the standard clang reads the header as (c11, gnu17, c++20)")
      console.log(
        "  --include <path>    also bind what included headers at or under this path declare; may repeat"
      )
      console.log(
        "  --max-ast-bytes <count>  the most of clang's AST the bound declarations together, or any one, may take (default: 16777216, or 67108864 with --lang c++)"
      )
      console.log("  -o <file>           the module to write; it may not be the header itself")
      console.log(`usage: ${CLI} ${SYNC_USAGE}`)
      console.log("  writes the module of every `c:` import package.json names into .nish/c/host,")
      console.log("  and the tsconfig.json `paths` entry that lets tsc and an editor find them")
      args.status = 0
      return args
    }
    if (takesValue(arg)) {
      if (lacksValue(value)) {
        return usageError(args, `${arg} needs a value`)
      }
      const why = takeFlag(args, arg, value)
      if (why.length > 0) {
        return usageError(args, why)
      }
      i += 2
    } else if (arg.startsWith("-")) {
      return usageError(args, `unknown flag ${arg}`)
    } else if (args.header.length > 0) {
      return usageError(args, "one header at most")
    } else {
      args.header = arg
      i++
    }
  }
  if (args.header.length === 0) {
    return usageError(args, "no header given")
  }
  if (args.out.length === 0) {
    return usageError(args, "no output file given (-o)")
  }
  if (args.cxx && args.overrides.length > 0) {
    return usageError(args, "--overrides names what a C header cannot say, and does not apply to --lang c++")
  }
  return args
}

/** How many buffers name parameter `at` as their count. */
const timesCounted = (counters: readonly i32[], at: i32): i32 => {
  let times = 0
  for (const counter of counters) {
    times += counter === at ? 1 : 0
  }
  return times
}

/** The whole import: clang's answers, the tables built from them, and the module. */
export class Importer {
  doc: CJson
  triple: string
  headerAbs: string
  cc: string
  /** The directory `scratchBeside` made for this import. */
  scratch: string = ""
  failure: string = ""
  curFile: string = ""
  typedefs: StringMap
  typedefTypes: string[]
  /** Per typedef, the header's doc comment on it, or empty: an opaque struct's lands there. */
  typedefDocs: string[]
  /** The files the module binds, the header first and the others in the order clang met them. */
  files: BoundFile[]
  /** Per file name clang wrote, its index in `files`, or -1 for one that is not bound. */
  fileIds: StringMap
  /** The `-I` directories every clang run searches, as real paths. */
  includeDirs: string[]
  /** The `-D` macros every clang run defines. */
  defines: string[]
  /** The C standard every clang run reads by, or empty for clang's own default. */
  std: string = ""
  /** The real paths whose files are bound besides the header. */
  bindPaths: string[]
  maxAstBytes: i64 = 0
  /** The bytes of text the files in `files` hold together. */
  boundText: i64 = 0
  /** Per typedef, whether it carries its own `aligned` attribute. */
  typedefAligned: boolean[]
  tags: StringMap
  recordIds: StringMap
  enumIds: StringMap
  enumTags: StringMap
  records: CRecord[]
  enums: CEnum[]
  funcs: CFunc[]
  funcIndex: StringMap
  macros: CMacro[]
  macroIndex: StringMap
  allow: string[]
  /** Every variable the headers declare, in order, by name through `varIndex`. */
  vars: CVar[]
  varIndex: StringMap
  usedOut: StringSet
  /** The out classes the function being declared needs, kept only if it is bound. */
  pendingOut: string[]
  /** The class names `decideNames` gave out, which an opaque class may not take. */
  classNames: StringSet
  /** The functions that may claim their name in the module. */
  fnNames: StringSet
  /** The enumerators whose value depends on the sign of a plain `char`, for a constant spelled with one. */
  charConsts: StringSet
  /** The bound file the declaration being read is in, or -1. */
  file: i32 = -1
  /** The status `failure` exits with. */
  failureStatus: i32 = 1
  curLine: i32 = 0
  /** Where the annotations of the declaration being read start in `noteRecords` and `noteFields`. */
  noteBase: i32 = 0
  /** The header is C++ (`--lang c++`), and so is every file clang reads. */
  cxx: boolean = false
  /**
   * Whether the function being declared names a class with fields, whose
   * layout stays in this module (NL2756), so the function is not exported.
   */
  pendingLayout: boolean
  /** clang listed the layouts of the header's structs, as `readLayouts` asked. */
  measured: boolean = false
  lp64: boolean
  charUnsigned: boolean
  /** Whether `valueType` read a plain `char` since this was last cleared. */
  sawPlainChar: boolean = false
  hasAllow: boolean = false
  /** Whether `decideNames` has run: every struct's name is settled before any `fits`. */
  namesDecided: boolean = false
  /** Whether `decideOpaque` has run, after the annotations it reads. */
  opaqueDecided: boolean = false
  /** Set when `word` met text the module cannot hold: `cImport` then writes nothing. */
  refusedEmit: boolean = false

  /** Per `OwnershipAttr` of the JSON dump, in order, the function it is on. */
  ownMarks: i32[]
  /** Per `FormatAttr` of the JSON dump, in order, the function it is on, or -1 for one clang declared itself. */
  formatOwners: i32[]
  /** What `textDump` read, or empty before it runs. */
  textDumped: string = ""
  /** The `AnnotateAttr` nodes of the declaration being read, in order. */
  itemNotes: i32[]
  /**
   * Per `AnnotateAttr` of the JSON dump, in order, the record and the field it
   * is on: `NOTE_LOOSE` for one on anything else, `NOTE_COPY` for one clang
   * copied from a member of an anonymous union.
   */
  noteRecords: i32[]
  noteFields: i32[]
  /** For a `NOTE_FUNC`, the function it is on; `noteFields` then holds its parameter, or -1 for the function itself. */
  noteFuncs: i32[]
  /** For a `NOTE_FUNC`, the parameter names the declaration it stands in spells, which a redeclaration may change. */
  noteNames: string[][]
  /** The names the header gives something, which a class named after a field may not take. */
  takenNames: StringSet
  /** The handle classes `decideHandles` makes. */
  handles: HandleClass[]
  /** The names, types and result `functionDecl` last wrote. */
  lastNames: string[]
  lastTypes: string[]
  /** Per parameter `functionDecl` last wrote, the index of the count it names, or -1. */
  lastCounts: i32[]
  /** Per parameter `functionDecl` last wrote, a buffer's array type, or empty. */
  lastElements: string[]
  lastReturn: string = ""
  /** The companion's functions, one for each wrapped function the module declares. */
  wrappers: StringBuilder

  constructor(triple: string, headerAbs: string) {
    this.ownMarks = []
    this.formatOwners = []
    this.itemNotes = []
    this.noteRecords = []
    this.noteFields = []
    this.noteFuncs = []
    this.noteNames = []
    this.takenNames = new StringSet()
    this.wrappers = new StringBuilder()
    this.handles = []
    this.lastNames = []
    this.lastTypes = []
    this.lastCounts = []
    this.lastElements = []
    this.typedefs = new StringMap()
    this.typedefTypes = []
    this.typedefDocs = []
    this.files = []
    this.fileIds = new StringMap()
    this.includeDirs = []
    this.defines = []
    this.bindPaths = []
    this.typedefAligned = []
    this.tags = new StringMap()
    this.recordIds = new StringMap()
    this.enumIds = new StringMap()
    this.enumTags = new StringMap()
    this.records = []
    this.enums = []
    this.funcs = []
    this.funcIndex = new StringMap()
    this.macros = []
    this.macroIndex = new StringMap()
    this.allow = []
    this.vars = []
    this.varIndex = new StringMap()
    this.usedOut = new StringSet()
    this.classNames = new StringSet()
    this.fnNames = new StringSet()
    this.charConsts = new StringSet()
    this.pendingOut = []
    this.pendingLayout = false
    this.doc = new CJson()
    this.triple = triple
    this.lp64 = dataModelOf(triple) === "LP64"
    this.charUnsigned = charSignOf(triple) === "unsigned"
    this.headerAbs = headerAbs
    this.cc = importCompiler()
  }

  /** Records the first failure; the import stops at it. */
  fail(message: string, status: i32): void {
    if (this.failure.length === 0) {
      this.failure = message
      this.failureStatus = status
    }
  }

  /** Runs clang, recording a failure when it cannot start or answers too much. */
  clang(argv: string[], input: string, streamed: boolean): ClangRun {
    if (input.length > 0 && writeFileSync(this.probePath(), input, 384).isErr()) {
      this.fail(`cannot write the macro probe in ${this.scratch}`, 1)
      return new ClangRun()
    }
    const cap = this.textCap()
    const run = runClang(argv, this.scratch, cap, streamed)
    if (run.status === -1) {
      this.fail(`cannot run ${this.cc}; install clang or set CC`, 3)
    } else if (run.status === -2) {
      this.tooMuch(cap, "")
    }
    return run
  }

  /**
   * The limit on the bound headers' text together, on what clang writes
   * besides a dump, and on one declaration of the macro probe's: a
   * `--max-ast-bytes` below its default must not cost a warning, a macro or a
   * comment, so it only raises this.
   */
  textCap(): i64 {
    const least = this.cxx ? AST_BYTES_CXX : AST_BYTES_DEFAULT
    return this.maxAstBytes > least ? this.maxAstBytes : least
  }

  /** Records that clang wrote more than `limit` bytes; `note` says where a limit nobody gave comes from. */
  tooMuch(limit: i64, note: string): void {
    this.fail(
      `${this.cc} wrote more than ${byteCount(limit)}${note} for ${this.headerAbs}; --max-ast-bytes raises the limit`,
      1
    )
  }

  /**
   * The argv every clang run starts from: the compiler, the target and the
   * caller's `-I`, `-D` and `-std`. One run without them would read another
   * header than the rest.
   */
  clangArgs(): string[] {
    const argv = this.plainArgs()
    for (const define of this.defines) {
      argv.push("-D")
      argv.push(define)
    }
    return argv
  }

  /** `clangArgs` without the `-D`s, for a companion, which defines them itself. */
  plainArgs(): string[] {
    const argv = [this.cc, `--target=${this.triple}`]
    for (const dir of this.includeDirs) {
      argv.push("-I")
      argv.push(dir)
    }
    if (this.std.length > 0) {
      argv.push(`-std=${this.std}`)
    }
    return argv
  }

  /** Ends `argv` with `source`, read as C whatever its name ends in. */
  addSource(argv: string[], source: string): void {
    argv.push("-x")
    argv.push(this.cxx ? "c++" : "c")
    argv.push("--")
    argv.push(source)
  }

  // ---- The files the module binds ----

  /**
   * Takes the flags of `args` that say how clang reads the header and which
   * files are bound: the first path that is not there, or empty. clang passes
   * over a missing `-I` directory in silence, so it is refused here.
   */
  takeSource(args: CImportArgs): string {
    for (const given of args.includeDirs) {
      const dir = realPath(given)
      if (dir === null) {
        return given
      }
      this.includeDirs.push(dir)
    }
    for (const given of args.bindPaths) {
      const path = realPath(given)
      if (path === null) {
        return given
      }
      this.bindPaths.push(path)
    }
    this.defines = args.defines
    this.std = args.std
    // Which default it is waits for `--lang`, which may come after the flag.
    const byLanguage = args.cxx ? AST_BYTES_CXX : AST_BYTES_DEFAULT
    this.maxAstBytes = args.maxAstBytes > 0 ? args.maxAstBytes : byLanguage
    this.cxx = args.cxx
    return ""
  }

  /** Whether `path`, a real path, is an `--include` path or under one. */
  covers(path: string): boolean {
    return this.bindPaths.some(
      (root) => path === root || path.startsWith(root.endsWith("/") ? root : `${root}/`)
    )
  }

  /**
   * Whether writing the module to `path`, a real path that is there, could lose
   * a header: `--include` covers it, whether or not this header reaches it, and
   * it does not start as a module does. A module kept among the headers is
   * written again.
   */
  losesHeader(path: string): boolean {
    if (!this.covers(path)) {
      return false
    }
    const bytes = readCapped(path, this.textCap())
    return bytes === null || !clangText(bytes).startsWith(C_IMPORT_MARKER)
  }

  /**
   * Adds `path` to the bound files; its index. A file whose text cannot be
   * read, or does not fit beside the others', is a failure. clang gives a file
   * one name however it is included, so no file is added twice.
   */
  bindFile(path: string): i32 {
    const cap = this.textCap()
    const bytes = readCapped(path, cap - this.boundText)
    if (bytes === null) {
      this.fail(
        `${path} cannot be read, or takes the bound headers past ${byteCount(cap)}; --max-ast-bytes raises the limit`,
        1
      )
    } else {
      this.boundText += toI64(bytes.length)
    }
    this.files.push(new BoundFile(path, bytes === null ? "" : clangText(bytes)))
    return toI32(this.files.length) - 1
  }

  /** The index in `files` of the file clang calls `name`, or -1 when it is not bound. */
  boundFile(name: string): i32 {
    if (name === this.headerAbs) {
      return 0
    }
    const seen = this.fileIds.get(name, -2)
    if (seen !== -2) {
      return seen
    }
    const index = this.bindIncluded(name)
    this.fileIds.set(name, index)
    return index
  }

  /** `boundFile` for a name not met before: by its real path, so a link out of a bound directory is not in it. */
  bindIncluded(name: string): i32 {
    const real = realPath(name)
    return real !== null && this.covers(real) ? this.bindFile(real) : -1
  }

  /**
   * Line `line` of the bound file `file` as one number that sorts by file, then
   * by line; a file that is not bound counts as the header.
   */
  place(file: i32, line: i32): i64 {
    return toI64(Math.max(file, 0)) * PLACE_LINES + toI64(line)
  }

  /** The place of the declaration being read. */
  here(): i64 {
    return this.place(this.file, this.curLine)
  }

  // ---- JSON access ----

  member(v: i32, key: string): i32 {
    if (v < 0 || this.doc.kind(v) !== CJ_OBJECT) {
      return -1
    }
    return this.doc.get(v, key)
  }

  text(v: i32, key: string): string {
    const x = this.member(v, key)
    return x >= 0 && this.doc.kind(x) === CJ_STRING ? this.doc.string(x) : ""
  }

  /**
   * `s` as the module may hold it: itself when `emittable` passes it as
   * `as`, else nothing, and the module is not written. Every piece of the
   * header's, the overrides' or the command line's text the module holds is
   * written through here; the checks before it list a declaration whose
   * text would fail, so a failure here is this file's own mistake.
   */
  word(s: string, as: WordKind): string {
    if (emittable(s, as)) {
      return s
    }
    this.refusedEmit = true
    return ""
  }

  /** Whether `v`'s member `key` is the string `s`. Allocates nothing. */
  textIs(v: i32, key: string, s: string): boolean {
    return this.doc.stringEquals(this.member(v, key), s)
  }

  /** Whether node `v`'s `kind` is `s`. Allocates nothing. */
  kindIs(v: i32, s: string): boolean {
    return this.textIs(v, "kind", s)
  }

  /** Whether node `v`'s `kind` ends with `s`. Allocates nothing. */
  kindEndsWith(v: i32, s: string): boolean {
    return this.doc.stringEndsWith(this.member(v, "kind"), s)
  }

  /** Whether `v` is an attribute naming a calling convention other than C's. */
  isCallingConvention(v: i32): boolean {
    return (
      this.kindIs(v, "MSABIAttr") ||
      this.kindIs(v, "SysVABIAttr") ||
      this.kindIs(v, "StdCallAttr") ||
      this.kindIs(v, "FastCallAttr") ||
      this.kindIs(v, "VectorCallAttr") ||
      this.kindIs(v, "RegCallAttr") ||
      this.kindIs(v, "PreserveMostAttr") ||
      this.kindIs(v, "PreserveAllAttr")
    )
  }

  flag(v: i32, key: string): boolean {
    const x = this.member(v, key)
    return x >= 0 && this.doc.kind(x) === CJ_BOOLEAN && this.doc.boolean(x)
  }

  /** The children of `v`'s `inner`, or -1 when it has none. */
  inner(v: i32): i32 {
    const x = this.member(v, "inner")
    return x >= 0 && this.doc.kind(x) === CJ_ARRAY ? x : -1
  }

  count(array: i32): i32 {
    return array < 0 ? 0 : this.doc.length(array)
  }

  qualType(v: i32): string {
    return this.text(this.member(v, "type"), "qualType")
  }

  /** The type of `node` with every typedef resolved, where a typedef's `const` or `volatile` shows. */
  desugaredType(node: i32): string {
    const desugared = this.text(this.member(node, "type"), "desugaredQualType")
    return desugared.length > 0 ? desugared : this.qualType(node)
  }

  // ---- The file each declaration is in ----
  //
  // clang writes a location's `file` only when it differs from the last one it
  // wrote, in document order, so the current file is a state carried through
  // every location of every node, in the order the JSON holds them.

  trackLoc(loc: i32): void {
    if (loc < 0) {
      return
    }
    this.trackLoc(this.member(loc, "spellingLoc"))
    this.trackLoc(this.member(loc, "expansionLoc"))
    const file = this.text(loc, "file")
    if (file.length > 0) {
      this.curFile = file
    }
    const line = this.member(loc, "line")
    if (line >= 0 && this.doc.kind(line) === CJ_NUMBER) {
      this.curLine = parseInt(this.doc.numberText(line))
    }
  }

  /** Carries the state through `node`'s own range, not its children. */
  trackRange(node: i32): void {
    const range = this.member(node, "range")
    this.trackLoc(this.member(range, "begin"))
    this.trackLoc(this.member(range, "end"))
  }

  /** Carries the file state through `node`'s range and its children. */
  trackRest(node: i32): void {
    this.trackRange(node)
    const children = this.inner(node)
    const n = this.count(children)
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      this.trackLoc(this.member(child, "loc"))
      this.trackRest(child)
    }
  }

  // ---- Reading the AST ----

  /** Records that clang's AST of `what` could not be read. */
  unreadable(what: string): void {
    this.fail(
      `cannot read clang's AST of ${what}: not JSON, or deeper than 64 or more than 4194304 values`,
      1
    )
  }

  /**
   * Opens the dump clang just wrote as `ast`, whose declarations may each take
   * `cap` bytes; false, with the failure recorded, when it is too large.
   */
  openDump(ast: AstStream, what: string, cap: i64): boolean {
    const path = `${this.scratch}/out`
    const most = cap * AST_DUMP_FACTOR
    if (fileBytes(path) > most) {
      this.tooMuch(most, ` (${AST_DUMP_FACTOR} times the limit)`)
      return false
    }
    if (!ast.open(path, cap)) {
      this.unreadable(what)
      return false
    }
    return true
  }

  /** Parses `ast`'s current declaration into `doc`; its handle, or -1 with the failure recorded. */
  parseItem(ast: AstStream, what: string): i32 {
    this.doc.clear()
    const node = this.doc.parsePart(ast.element, ast.size)
    if (node < 0) {
      this.unreadable(what)
    }
    return node
  }

  /** Records why `ast` stopped with `answer`, unless it reached its end. */
  endDump(ast: AstStream, answer: i32, what: string): void {
    ast.close()
    if (answer === AST_BIG) {
      this.tooMuch(ast.limit, "")
    } else if (answer === AST_BAD) {
      this.unreadable(what)
    }
  }

  /** Runs clang for the AST of the header at `source`, left in the scratch directory. */
  dumpAst(source: string): ClangRun {
    const argv = this.clangArgs()
    argv.push("-Xclang")
    argv.push("-ast-dump=json")
    argv.push("-fsyntax-only")
    argv.push("-fno-caret-diagnostics")
    this.addSource(argv, source)
    return this.clang(argv, "", true)
  }

  readHeader(): void {
    const run = this.dumpAst(this.headerAbs)
    if (this.failure.length > 0) {
      return
    }
    if (run.status !== 0) {
      this.fail(`clang refused ${this.headerAbs}:\n${clangText(run.err)}`, 1)
      return
    }
    const ast = new AstStream()
    if (!this.openDump(ast, this.headerAbs, this.maxAstBytes)) {
      return
    }
    this.bindFile(this.headerAbs)
    // What the declarations of the bound files take. The others are read for
    // the types they name and the file and line state, then forgotten.
    let bound: i64 = 0
    let answer = ast.next()
    while (answer === AST_ITEM) {
      const node = this.parseItem(ast, this.headerAbs)
      if (node < 0) {
        break
      }
      this.noteAnnotations()
      this.trackLoc(this.member(node, "loc"))
      this.file = this.boundFile(this.curFile)
      if (this.file >= 0) {
        bound += toI64(ast.size)
        if (bound > this.maxAstBytes) {
          this.tooMuch(this.maxAstBytes, "")
          break
        }
      }
      this.readDecl(node)
      answer = ast.next()
    }
    this.endDump(ast, answer, this.headerAbs)
    this.readOwnership()
    this.nameNameless()
    this.readLayouts()
  }

  /**
   * Lists the `AnnotateAttr` nodes of the declaration just parsed. The parser
   * numbers a value once it has read all of it, and no annotation holds
   * another, so the numbers rise in the order clang lists them.
   */
  noteAnnotations(): void {
    this.noteBase = toI32(this.noteRecords.length)
    this.itemNotes = []
    const values = toI32(this.doc.kinds.length)
    let any = false
    for (let v = 0; v < values && !any; v++) {
      any = this.doc.kind(v) === CJ_STRING && this.doc.stringEquals(v, "AnnotateAttr")
    }
    if (!any) {
      return
    }
    for (let v = 0; v < values; v++) {
      if (this.doc.kind(v) === CJ_OBJECT && this.kindIs(v, "AnnotateAttr")) {
        this.itemNotes.push(v)
        this.noteRecords.push(NOTE_LOOSE)
        this.noteFields.push(0)
        this.noteFuncs.push(0)
        this.noteNames.push([])
      }
    }
  }

  /** Says that the annotation at node `at` is on field `field` of record `record`. */
  claimNote(at: i32, record: i32, field: i32): void {
    const note = this.itemNotes.indexOf(at)
    if (note < 0) {
      return
    }
    const i = this.noteBase + note
    if (i >= 0 && i < this.noteRecords.length && i < this.noteFields.length) {
      this.noteRecords[i] = record
      this.noteFields[i] = field
    }
  }

  /**
   * Says that the annotation at node `at` is on parameter `param` of function
   * `func`, or on the function for -1, in a declaration that spells its
   * parameters `names`.
   */
  claimFunctionNote(at: i32, func: i32, param: i32, names: string[]): void {
    this.claimNote(at, NOTE_FUNC, param)
    const note = this.itemNotes.indexOf(at)
    const i = this.noteBase + note
    if (note >= 0 && i >= 0 && i < this.noteFuncs.length && i < this.noteNames.length) {
      this.noteFuncs[i] = func
      this.noteNames[i] = names
    }
  }

  /**
   * Claims each annotation of `child`, which declares the next parameter of
   * function `func`, and adds what that declaration calls it to `names`. Every
   * annotation of the declaration holds the same `names`, so each sees them all.
   */
  claimParamNotes(child: i32, func: i32, names: string[]): void {
    const param = toI32(names.length)
    names.push(this.text(child, "name"))
    const inner = this.inner(child)
    for (let i = 0; i < this.count(inner); i++) {
      const at = this.doc.at(inner, i)
      if (this.kindIs(at, "AnnotateAttr")) {
        this.claimFunctionNote(at, func, param, names)
      }
    }
  }

  /**
   * Reads what each `OwnershipAttr` and each `AnnotateAttr` the JSON dump
   * counted says, which only clang's text dump spells. The two dumps list the
   * same declarations in the same order, so the marks pair by position; a count
   * that differs would pair a mark with another declaration, and stops the
   * import.
   */
  readOwnership(): void {
    if (this.failure.length > 0 || (this.ownMarks.length === 0 && this.noteRecords.length === 0)) {
      return
    }
    const dump = this.textDump()
    if (this.failure.length > 0) {
      return
    }
    this.applyNotes(dump)
    if (this.failure.length === 0 && this.ownMarks.length > 0) {
      this.pairOwnership(dump)
    }
    if (this.failure.length === 0 && this.noteRecords.length > 0) {
      this.checkFunctionNotes()
    }
  }

  /** Gives each ownership mark of the text dump to the function the JSON dump has it on. */
  pairOwnership(dump: string): void {
    const marks = ownershipMarks(dump)
    if (marks === null || marks.length !== this.ownMarks.length) {
      this.fail(`cannot read the ownership attributes clang lists for ${this.headerAbs}`, 1)
      return
    }
    for (let i = 0; i < marks.length && i < this.ownMarks.length; i++) {
      const at = this.ownMarks[i]
      if (at >= 0 && at < this.funcs.length) {
        this.funcs[at].own.add(marks[i])
      }
    }
  }

  /** clang's text dump of the header, run once, or empty with a failure set. */
  textDump(): string {
    if (this.textDumped.length > 0) {
      return this.textDumped
    }
    const argv = this.clangArgs()
    argv.push("-fsyntax-only")
    argv.push("-fno-color-diagnostics")
    argv.push("-Xclang")
    argv.push("-ast-dump")
    this.addSource(argv, this.headerAbs)
    const run = this.clang(argv, "", false)
    if (this.failure.length > 0) {
      return ""
    }
    if (run.status !== 0) {
      this.fail(`clang refused ${this.headerAbs}:\n${clangText(run.err)}`, 1)
      return ""
    }
    this.textDumped = clangText(run.out)
    return this.textDumped
  }

  /** Whether the module binds a variadic function whose format string it can name. */
  needsFormats(): boolean {
    for (const at of this.formatOwners) {
      const f: CFunc | null = at >= 0 && at < this.funcs.length ? this.funcs[at] : null
      if (f !== null && f.variadic && this.whyUnbound(f).length === 0) {
        return true
      }
    }
    return false
  }

  /**
   * Gives each variadic function its format string's parameter. The text dump
   * costs a second run of clang, so it is made only for a module that binds one.
   * It comes after `allow` and before the annotations, which are held to
   * what the module binds.
   */
  readFormats(): void {
    if (this.failure.length > 0 || !this.needsFormats()) {
      return
    }
    const dump = this.textDump()
    if (this.failure.length > 0) {
      return
    }
    const marks = formatMarks(dump)
    if (marks === null || marks.length !== this.formatOwners.length) {
      this.fail(`cannot read the format attributes clang lists for ${this.headerAbs}`, 1)
      return
    }
    for (let i = 0; i < marks.length && i < this.formatOwners.length; i++) {
      const at = this.formatOwners[i]
      const mark = marks[i]
      if (at >= 0 && at < this.funcs.length && mark.kind !== FORMAT_NONE) {
        const f = this.funcs[at]
        // One call has one format to be checked against, so a function that
        // marks two would have its other one read unchecked.
        const again =
          f.formatKind !== FORMAT_NONE && (f.formatKind !== mark.kind || f.formatParam !== mark.at)
        if (again && f.variadic && f.why.length === 0) {
          f.why = "has two format strings, and a call is checked against one"
        }
        f.formatKind = mark.kind
        f.formatParam = mark.at
      }
    }
  }

  /** Gives each union its tag, from the text dump `dump` spells the annotations in. */
  applyNotes(dump: string): void {
    if (this.noteRecords.length === 0) {
      return
    }
    const texts = annotationTexts(dump)
    if (texts === null || texts.length !== this.noteRecords.length) {
      this.fail(`cannot read the annotations clang lists for ${this.headerAbs}`, 1)
      return
    }
    let refused = ""
    let why = ""
    for (let i = 0; i < texts.length && i < this.noteRecords.length && i < this.noteFields.length; i++) {
      const record = this.noteRecords[i]
      const text = texts[i].text
      const onFunction = record === NOTE_FUNC && i < this.noteFuncs.length && i < this.noteNames.length
      // The declaration that spelled an inherited one has been read, and with
      // its own parameter names, which this one may give to other parameters.
      const copied = record === NOTE_COPY || (onFunction && texts[i].inherited)
      if (!copied && text.startsWith("nish:")) {
        why = onFunction
          ? this.applyFunctionNote(text, this.noteFuncs[i], this.noteFields[i], this.noteNames[i])
          : this.applyNote(text, record, this.noteFields[i])
        if (why.length > 0) {
          refused = text
          break
        }
      }
    }
    if (why.length > 0) {
      this.fail(`${shownNote(refused)} in ${this.headerAbs} ${why}`, 1)
    }
  }

  /** Reads the annotation `text` on field `field` of record `record`, and answers why it cannot, or empty. */
  applyNote(text: string, record: i32, field: i32): string {
    const note = tagNote(text)
    if (note === null) {
      return noteMisplaced(text)
    }
    if (record < 0 || record >= this.records.length || !this.records[record].isUnion) {
      return "is not on a member of a union"
    }
    const code = this.enumerator(note.value)
    if (code === null) {
      return "names a value that is no enumerator of an enum the header declares outside a struct, or one that does not fit an `i32`"
    }
    const r = this.records[record]
    if (r.tagField.length > 0 && r.tagField !== note.field) {
      return `names another tag than \`${r.tagField}\`, which a member before it names`
    }
    const taken = toI32(r.tagCodes.indexOf(code.value))
    if (taken >= 0 && taken < r.tagValues.length) {
      return `names the value of \`${r.tagValues[taken]}\`, which another annotation of the union has`
    }
    r.tagField = note.field
    r.tagMembers.push(field)
    r.tagValues.push(note.value)
    r.tagCodes.push(code.value)
    return ""
  }

  /**
   * Reads the annotation `text` on parameter `param` of function `func`, or on
   * the function itself for -1, and answers why it cannot, or empty. `names`
   * are the parameters as the declaration that spells it calls them. A
   * redeclaration may say the same again.
   */
  applyFunctionNote(text: string, func: i32, param: i32, names: string[]): string {
    const note = wordNote(text)
    if (note === null || func < 0 || func >= this.funcs.length) {
      return noteMisplaced(text)
    }
    const f = this.funcs[func]
    if (param < 0) {
      if (note.word !== "string" || note.argument.length > 0) {
        return noteMisplaced(text)
      }
      const spelling = this.returnSpelling(f)
      const t = spelling.indexOf("(") >= 0 ? new CType() : this.resolve(spelling)
      if (t.pointers !== 1 || t.base !== BASE_CHAR || t.sign !== CHAR_PLAIN) {
        return `is on \`${f.name}\`, whose result is no \`char *\``
      }
      f.stringResult = true
      return ""
    }
    if (param >= f.paramTypes.length || param >= f.paramNames.length || param >= f.counts.length) {
      return noteMisplaced(text)
    }
    const t = this.resolve(f.paramTypes[param])
    const spelled = param < names.length && names[param].length > 0
    const where = `is on \`${f.name}\` parameter \`${spelled ? names[param] : f.paramNames[param]}\``
    let said = COUNT_OUT
    let why = ""
    if (note.word === "out" && note.argument.length === 0) {
      why = this.writesOne(t) ? "" : ", which is no pointer the function writes one number or pointer through"
    } else if (
      note.argument.length > 0 &&
      (note.word === "count" || note.word === "size" || note.word === "string")
    ) {
      said = toI32(names.indexOf(note.argument))
      const hidden = macroHides(f.paramTypes[param])
      why = hidden.length > 0 ? hidden : this.countWhy(f, t, note, said)
    } else {
      return noteMisplaced(text)
    }
    if (why.length > 0) {
      return `${where}${why}`
    }
    if (f.counts[param] !== COUNT_NONE && f.counts[param] !== said) {
      return `${where}, which another annotation says something else of`
    }
    f.counts[param] = said
    return ""
  }

  /** Whether `t` points to one number or pointer that an out class holds. */
  writesOne(t: CType): boolean {
    if (t.constPointee || t.pointers < 1 || t.pointers > 2) {
      return false
    }
    return (
      t.pointers === 2 ||
      t.base === BASE_FNPTR ||
      (t.base === BASE_SCALAR && t.scalar !== "boolean") ||
      (t.base === BASE_CHAR && this.valueType(t) === "u8")
    )
  }

  /** Why parameter `count` of `f` does not count what a parameter of type `t` points to, as `note` says, or empty. */
  countWhy(f: CFunc, t: CType, note: WordNote, count: i32): string {
    const word = note.word
    const element = bufferElement(t)
    if (element.length === 0) {
      return `, and a buffer is a \`void *\` or \`char *\`, or a pointer to \`uint16_t\`, \`uint32_t\`, \`int32_t\` or \`float\`${bufferWhy(t)}`
    }
    if (word === "string" && (t.base !== BASE_CHAR || t.sign !== CHAR_PLAIN || !t.constBase)) {
      return ", and a string passed with its length is a `const char *`"
    }
    if (word === "size" && element !== "u8") {
      return ", whose elements are wider than a byte: count them with `nish:count`"
    }
    if (t.nullable) {
      return `, which is \`_Nullable\`, but a buffer is ${nonNullBuffer(element)} that cannot be null`
    }
    if (count < 0 || count >= f.paramTypes.length) {
      return ", and names no parameter of it"
    }
    return this.isCountType(this.resolve(f.paramTypes[count]))
      ? ""
      : `, and its count \`${note.argument}\` must be a \`u8\`, \`u16\`, \`u32\` or \`u64\`, passed by value or through a pointer the function writes`
  }

  /** Refuses what two facts of one function say that cannot both hold, once each is known. */
  checkFunctionNotes(): void {
    for (const f of this.funcs) {
      if (f.stringResult && f.own.returns.length > 0) {
        this.fail(
          `\`${f.name}\` in ${this.headerAbs} returns an owned pointer, which is a \`CPtr\`, so \`nish:string\` cannot be on it`,
          1
        )
      }
      for (let i = 0; i < f.counts.length && i < f.paramNames.length; i++) {
        const count = f.counts[i]
        if (count >= 0 && f.own.moves(i)) {
          this.fail(
            `\`${f.name}\` parameter \`${f.paramNames[i]}\` in ${this.headerAbs} is a pointer the function takes or keeps, which is a \`CPtr\`, so it cannot also be a buffer with a count`,
            1
          )
        }
        if (count >= 0 && count < f.counts.length && count < f.paramNames.length && f.counts[count] >= 0) {
          this.fail(
            `\`${f.name}\` parameter \`${f.paramNames[i]}\` in ${this.headerAbs}: its count \`${f.paramNames[count]}\` is a buffer itself, not a count`,
            1
          )
        }
      }
    }
  }

  /** The value of the enumerator `name`, or `null` when the header has none an `i32` holds. */
  enumerator(name: string): CInteger | null {
    for (const e of this.enums) {
      const i = toI32(e.constNames.indexOf(name))
      if (i >= 0 && i < e.constValues.length && i < e.constWhys.length && e.constWhys[i].length === 0) {
        const value = e.constValues[i]
        return value >= -2147483648 && value <= 2147483647 ? new CInteger(toI32(value)) : null
      }
    }
    return null
  }

  /** Reads the top-level declaration `node`, carrying the file and line state through it. */
  readDecl(node: i32): void {
    const inHeader = this.file >= 0
    if (this.kindIs(node, "TypedefDecl")) {
      this.readTypedef(node)
    } else if (this.kindIs(node, "RecordDecl")) {
      this.readRecord(node, inHeader)
    } else if (this.kindIs(node, "EnumDecl")) {
      // Reads its enumerators' lines in document order, carrying the state.
      this.readEnum(node, inHeader)
      return
    } else if (this.kindIs(node, "FunctionDecl")) {
      // clang declares a builtin where the header first calls it. The header
      // does not, and `__builtin_…` has no symbol to link.
      if (!this.flag(node, "isImplicit")) {
        this.readFunction(node, inHeader)
      } else {
        this.skipFormats(node)
      }
    } else if (this.kindIs(node, "VarDecl")) {
      this.readVariable(node, inHeader)
    }
    this.trackRest(node)
  }

  /**
   * The doc comment clang attached to `node` (its `FullComment` child), read
   * from the text of the bound file it is in: clang's offset is the comment's first word,
   * so the margin before it is walked back to the opening slash. Empty when it has none, or one `docText` refuses.
   */
  docOf(node: i32): string {
    if (this.file < 0 || this.file >= this.files.length) {
      return ""
    }
    const text = this.files[this.file].text
    const children = this.inner(node)
    const n = this.count(children)
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      if (this.kindIs(child, "FullComment")) {
        const offset = this.member(this.member(this.member(child, "range"), "begin"), "offset")
        if (offset < 0 || this.doc.kind(offset) !== CJ_NUMBER) {
          return ""
        }
        const at = parseInt(this.doc.numberText(offset))
        if (at < 0 || at > text.length) {
          return ""
        }
        // Back over the margin (blanks, newlines and `*`) to the `/` that opens it.
        let start = at - 1
        while (start >= 0 && at - start < DOC_MAX && isDocMargin(text.charCodeAt(start))) {
          start--
        }
        if (start < 0 || text.substring(start, start + 3) !== "/**") {
          return ""
        }
        return docText(text.slice(start, Math.min(text.length, start + DOC_MAX)))
      }
    }
    return ""
  }

  /**
   * The doc comment that ends on the line just above `place` and
   * starts a line of its own, for a macro, which clang's AST does not hold.
   */
  docAbove(place: i64): string {
    const file = toI32(place / PLACE_LINES)
    const line = toI32(place % PLACE_LINES)
    if (file < 0 || file >= this.files.length) {
      return ""
    }
    const bound = this.files[file]
    const text = bound.text
    const starts = bound.lineStarts
    // Line 1 has nothing above it; a line past the file's last has no start.
    if (line <= 1 || line > starts.length) {
      return ""
    }
    const start = starts[line - 1]
    const lo = Math.max(0, start - DOC_MAX)
    let above = text.slice(lo, start - 1)
    if (above.endsWith("\r")) {
      above = above.slice(0, above.length - 1)
    }
    while (above.length > 0 && (above.endsWith(" ") || above.endsWith("\t"))) {
      above = above.slice(0, above.length - 1)
    }
    if (!above.endsWith("*/")) {
      return ""
    }
    const open = lastIndexOf(above, "/**")
    if (open < 0 || trimSpaces(above.slice(lastIndexOf(above.slice(0, open), "\n") + 1, open)).length > 0) {
      return ""
    }
    const doc = docText(above.slice(open))
    // The comment has to end where `above` does: a `*/` before it is another comment's.
    return doc.length > 0 && above.indexOf("*/", open + 3) === above.length - 2 ? doc : ""
  }

  /** A struct's doc comment: its own, else the one on the typedef that names it (`typedef struct x x;`). */
  recordDoc(r: CRecord): string {
    if (r.doc.length > 0) {
      return r.doc
    }
    const t = this.typedefs.get(r.className, -1)
    return t >= 0 && t < this.typedefDocs.length ? this.typedefDocs[t] : ""
  }

  /** `doc` as the module writes it above a binding: a doc comment of one line or several. */
  docComment(doc: string): string {
    if (doc.length === 0) {
      return ""
    }
    const lines = splitByte(doc, 10)
    if (lines.length === 1) {
      return `/** ${this.word(lines[0], WordKind.Comment)} */\n`
    }
    const out = new StringBuilder()
    out.add("/**\n")
    for (const line of lines) {
      out.add(line.length > 0 ? ` * ${this.word(line, WordKind.Comment)}\n` : " *\n")
    }
    out.add(" */\n")
    return out.toText()
  }

  /** Reads a variable's declaration: `extern int x; int x = 3;` is one variable, read twice. */
  readVariable(node: i32, inHeader: boolean): void {
    const name = this.text(node, "name")
    const seen = this.varIndex.get(name, -1)
    const v = seen >= 0 && seen < this.vars.length ? this.vars[seen] : new CVar()
    if (seen < 0) {
      v.name = name
      this.varIndex.set(name, this.vars.length)
      this.vars.push(v)
    }
    if (inHeader && !v.inHeader) {
      v.inHeader = true
      v.line = this.here()
    }
    if (inHeader && v.doc.length === 0) {
      v.doc = this.docOf(node)
    }
    // The first declaration with a type to say wins: a composite type only
    // completes an array, whose address is the same whatever its length.
    if (v.qualType.length === 0) {
      v.qualType = this.qualType(node)
      v.desugared = this.desugaredType(node)
    }
    if (v.why.length === 0) {
      v.why = this.variableAttrWhy(node)
    }
  }

  /** Whether attribute `child` gives the declaration a symbol other than its name. */
  renamesSymbol(child: i32): boolean {
    return this.kindIs(child, "AsmLabelAttr") || this.kindIs(child, "AliasAttr")
  }

  /**
   * Why a variable's declaration keeps it from being bound, whatever its
   * type, or `""`. Read on every declaration, as `attrWhy` is.
   */
  variableAttrWhy(node: i32): string {
    if (this.textIs(node, "storageClass", "static")) {
      return "has no symbol to link (static)"
    }
    if (this.text(node, "tls").length > 0) {
      return "a thread-local variable"
    }
    const children = this.inner(node)
    for (let i = 0; i < this.count(children); i++) {
      const child = this.doc.at(children, i)
      if (this.renamesSymbol(child)) {
        return RENAMED_SYMBOL
      }
      if (this.kindIs(child, "AlignedAttr")) {
        return "declared with its own alignment"
      }
      if (this.kindIs(child, "WeakAttr") || this.kindIs(child, "WeakImportAttr")) {
        return "declared weak, so it may have no address"
      }
      if (this.kindIs(child, "DLLImportAttr")) {
        return "declared `dllimport`, so it is reached through an import table"
      }
    }
    return ""
  }

  /**
   * The record a variable of type `t` is a value of, when the module declares
   * it as a class with fields, or -1.
   */
  variableRecord(t: CType): i32 {
    if (t.base !== BASE_RECORD || t.pointers !== 0 || t.aligned) {
      return -1
    }
    const index = this.recordOf(t.tag)
    if (index < 0 || index >= this.records.length) {
      return -1
    }
    const r = this.records[index]
    return r.inHeader && r.complete && r.className.length > 0 && this.fits(index) ? index : -1
  }

  /**
   * Whether record `index` has a `volatile` field: its own, one of a struct or
   * an array of structs inside it, or one of a struct it gives no name. A
   * `twinned` one may, as its name may mean the other struct, and so may one
   * not read, such as a struct defined inside that other one. An array global
   * asks this of any element, not only of a record that `fits`. Each record is
   * asked once: a chain of structs with two fields each doubles at every step.
   */
  holdsVolatile(index: i32): boolean {
    if (index < 0 || index >= this.records.length) {
      return true
    }
    const r = this.records[index]
    if (r.volatileKnown || r.volatileField || r.twinned) {
      return r.volatileField || r.twinned
    }
    r.volatileKnown = true
    for (const inner of r.unnamed) {
      r.volatileField = r.volatileField || this.holdsVolatile(inner)
    }
    for (const spelling of r.fieldTypes) {
      // A field of a type without a name is in `r.unnamed`, or is an enum or a pointer.
      r.volatileField = r.volatileField || (!isUnnamed(spelling) && this.volatileElements(spelling))
    }
    return r.volatileField
  }

  /** The Nish type of the variable of type `t`, or `!` and the reason it has none. */
  variableType(t: CType): string {
    // A `char *` variable is a `CPtr`, never a `string`: a `string` would be a
    // copy, and C may point the variable elsewhere.
    const pointer = t.nonnull ? "CPtr" : "CPtr | null"
    if (t.base === BASE_FNPTR) {
      return pointer
    }
    if (t.pointers > 0) {
      if (t.base === BASE_REFUSED) {
        return `!a pointer to ${t.reason}`
      }
      const at = t.pointers === 1 && t.base === BASE_RECORD ? this.recordOf(t.tag) : -1
      if (at >= 0 && at < this.records.length && this.records[at].opaque) {
        return `${this.word(this.records[at].className, WordKind.Ident)}${t.nonnull ? "" : " | null"}`
      }
      return pointer
    }
    if (t.aligned) {
      return "!a typedef with its own `aligned` attribute"
    }
    if (t.base === BASE_RECORD) {
      const index = this.variableRecord(t)
      return index >= 0 && index < this.records.length
        ? this.word(this.records[index].className, WordKind.Ident)
        : `!a ${t.tag.startsWith("union") ? "union" : "struct"} that is not a declare class (\`${t.tag}\`)`
    }
    return this.valueType(t)
  }

  /** The declaration of `v`, or `!` and the reason it is not bound. */
  variableDecl(v: CVar): string {
    if (!isIdent(v.name)) {
      return "!its name is not an ASCII identifier"
    }
    if (this.triple.startsWith("wasm32")) {
      return "!a variable, and a wasm32 module links no C variable"
    }
    if (v.why.length > 0) {
      return `!${v.why}`
    }
    if (v.name === "errno") {
      return "!`errno`, which `cErrno()` from `nish:unsafe` reads"
    }
    if (v.name === "Error" || v.name === "Function" || v.name === "globalThis") {
      return `!\`${v.name}\`, which no Nish module may declare`
    }
    if (v.name.startsWith("nish_") || isCFunctionName(v.name)) {
      return "!its name is one the runtime, the C library or the program's start-up defines"
    }
    const own = ownQualifiers(v.desugared)
    if (hasWord(own, "volatile")) {
      return "!a `volatile` variable, which a load the optimizer may merge cannot read"
    }
    const t = this.resolve(v.qualType)
    if (t.base === BASE_ARRAY && t.pointers === 0) {
      // C assigns no array, so its name is a `const` whatever C says of the elements.
      return this.volatileElements(v.qualType)
        ? "!an array of elements that are or may be `volatile`, which a load the optimizer may merge cannot read"
        : `export declare const ${this.word(v.name, WordKind.Ident)}: CAddress`
    }
    const type = this.variableType(t)
    if (type.startsWith("!")) {
      return type
    }
    const record = this.variableRecord(t)
    if (record >= 0) {
      if (this.holdsVolatile(record)) {
        return "!a struct with a `volatile` field, which `readStruct` copies with loads the optimizer may merge"
      }
      // A struct's name is its address, so it is a `const` whatever C says, and
      // it stays here with its class, which the module does not export.
      return `declare const ${this.word(v.name, WordKind.Ident)}: ${type} & CPtr`
    }
    return `export declare ${hasWord(own, "const") ? "const" : "let"} ${this.word(v.name, WordKind.Ident)}: ${type}`
  }

  /** Whether `glob` matches a variable the headers declare. */
  namesVariable(glob: string): boolean {
    for (const v of this.vars) {
      if (globMatches(glob, v.name)) {
        return true
      }
    }
    return false
  }

  readTypedef(node: i32): void {
    const name = this.text(node, "name")
    const children = this.inner(node)
    let aligned = false
    for (let i = 0; i < this.count(children); i++) {
      if (this.textIs(this.doc.at(children, i), "kind", "AlignedAttr")) {
        aligned = true
      }
    }
    // C11 lets a typedef be declared again (`typedef T T;`), always as the
    // type it already names: the first type is kept, so a typedef's type
    // names only typedefs declared before it and following them ends. clang
    // puts an `aligned` on the declaration that spells it, so any one of
    // them marks the typedef.
    const seen = this.typedefs.get(name, -1)
    if (seen >= 0) {
      if (aligned && seen < this.typedefAligned.length) {
        this.typedefAligned[seen] = true
      }
      return
    }
    this.typedefs.set(name, this.typedefTypes.length)
    this.typedefTypes.push(this.qualType(node))
    this.typedefAligned.push(aligned)
    this.typedefDocs.push(this.file >= 0 ? this.docOf(node) : "")
    // `typedef struct { ... } name;`: the tag has no name of its own, and
    // clang spells it `struct name` from here on.
    const owned = this.member(this.doc.at(children, 0), "ownedTagDecl")
    if (owned < 0 || this.text(owned, "name").length > 0) {
      return
    }
    const id = this.text(owned, "id")
    const record = this.recordIds.get(id, -1)
    if (record >= 0 && record < this.records.length) {
      const r = this.records[record]
      const key = `${r.isUnion ? "union" : "struct"} ${name}`
      const other = this.tags.get(key, -1)
      if (other >= 0 && other < this.records.length) {
        // A struct tagged `name` exists too, and clang spells both `struct
        // name`: which one a use means cannot be told, so neither is bound.
        const clash = `a struct tag and a typedef both name \`${name}\``
        this.records[other].nameClash = clash
        this.records[other].twinned = true
        r.nameClash = clash
        r.key = `typedef ${name}`
        r.className = name
        return
      }
      r.key = key
      r.className = name
      r.typedefNamed = true
      this.tags.set(r.key, record)
    }
    const e = this.enumIds.get(id, -1)
    if (e >= 0) {
      this.enumTags.set(`enum ${name}`, e)
    }
  }

  /** Whether the declaration itself is `volatile`, not only what it points at. */
  volatileDecl(node: i32): boolean {
    return this.isVolatile(this.desugaredType(node))
  }

  /**
   * What the typedef `spelling` names, as the header spells it, or "" when it is
   * no typedef. Only a whole typedef name is one, never a tag: following
   * `typedef struct in in;` by its tag would not end.
   */
  typedefTarget(spelling: string): string {
    const index = this.typedefs.get(typedefWord(spelling), -1)
    return index >= 0 && index < this.typedefTypes.length ? this.typedefTypes[index] : ""
  }

  /**
   * Whether a value of type `spelling` is `volatile`. clang resolves no typedef
   * under an array, so `vi32[2]` is followed to what `vi32` names here.
   */
  isVolatile(spelling: string): boolean {
    if (hasWord(ownQualifiers(spelling), "volatile")) {
      return true
    }
    const target = this.typedefTarget(elementSpelling(spelling))
    return target.length > 0 && this.isVolatile(target)
  }

  /**
   * Whether `spelling` is `volatile`, or a struct that holds a field that is, or
   * an array of either. A type `resolve` cannot read, such as a `typeof`, may
   * be, so it is taken as one.
   */
  volatileElements(spelling: string): boolean {
    if (this.isVolatile(spelling)) {
      return true
    }
    const element = elementSpelling(spelling)
    const target = this.typedefTarget(element)
    if (target.length > 0) {
      return this.volatileElements(target)
    }
    let t = this.resolve(spelling)
    if (t.base === BASE_ARRAY && firstDeclarator(spelling) < 0) {
      t = this.resolve(element)
    }
    if (t.pointers > 0) {
      return false
    }
    return t.base === BASE_RECORD
      ? this.holdsVolatile(this.recordOf(t.tag))
      : t.base === BASE_REFUSED && !t.known
  }

  /** The record that the struct or union `node` declares when it has no name, else `before`. */
  namelessRecord(node: i32, before: i32): i32 {
    return this.text(node, "name").length > 0 ? before : this.recordIds.get(this.text(node, "id"), -1)
  }

  readRecord(node: i32, inHeader: boolean): void {
    const name = this.text(node, "name")
    const isUnion = this.textIs(node, "tagUsed", "union")
    const key = name.length > 0 ? `${isUnion ? "union" : "struct"} ${name}` : ""
    const complete = this.flag(node, "completeDefinition")
    let index = key.length > 0 ? this.tags.get(key, -1) : -1
    if (index >= 0 && index < this.records.length && this.records[index].typedefNamed) {
      // `typedef struct { ... } name;` came first and took `struct name`.
      const clash = `a struct tag and a typedef both name \`${name}\``
      this.records[index].nameClash = clash
      this.records[index].twinned = true
      this.records[index].key = `typedef ${name}`
      const twin = new CRecord()
      twin.key = key
      twin.className = name
      twin.isUnion = isUnion
      twin.nameClash = clash
      twin.line = this.here()
      this.recordIds.set(this.text(node, "id"), this.records.length)
      this.records.push(twin)
      return
    }
    if (index < 0 || index >= this.records.length) {
      index = this.records.length
      const fresh = new CRecord()
      fresh.key = key
      fresh.className = name
      fresh.isUnion = isUnion
      fresh.line = this.here()
      this.records.push(fresh)
      if (key.length > 0) {
        this.tags.set(key, index)
      }
    }
    this.recordIds.set(this.text(node, "id"), index)
    const r = this.records[index]
    // Every redeclaration counts: `struct x;` in the header after an included
    // header's makes `struct x` the header's to name.
    if (inHeader && !r.declaredInHeader) {
      r.declaredInHeader = true
      r.headerLine = this.here()
    }
    if (inHeader && r.doc.length === 0) {
      r.doc = this.docOf(node)
    }
    if (!complete || r.complete) {
      return
    }
    r.complete = true
    r.inHeader = inHeader
    r.line = this.here()
    const children = this.inner(node)
    const n = this.count(children)
    // The nameless struct defined last, which the fields after it are of.
    let nameless = -1
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      if (this.kindIs(child, "FieldDecl")) {
        const type = this.qualType(child)
        if (isUnnamed(type) && !isUnnamedEnum(type) && type.indexOf("*", lastIndexOf(type, ")") + 1) < 0) {
          r.unnamed.push(nameless)
          r.fieldRecords.push(nameless)
        } else {
          r.fieldRecords.push(-1)
        }
        r.fieldNames.push(this.text(child, "name"))
        r.fieldTypes.push(type)
        r.fieldBitfields.push(this.flag(child, "isBitfield"))
        r.volatileField = r.volatileField || this.volatileDecl(child)
        const attrs = this.inner(child)
        for (let j = 0; j < this.count(attrs); j++) {
          const at = this.doc.at(attrs, j)
          if (this.kindIs(at, "AnnotateAttr")) {
            this.claimNote(at, index, toI32(r.fieldNames.length) - 1)
          }
          r.fieldAligned = r.fieldAligned || this.kindIs(at, "AlignedAttr")
          r.packs = r.packs || this.kindIs(at, "PackedAttr")
          if (r.layout.length === 0 && (this.kindIs(at, "AlignedAttr") || this.kindIs(at, "PackedAttr"))) {
            r.layout = `${this.kindIs(at, "AlignedAttr") ? "AlignedAttr" : "PackedAttr"} on field \`${r.fieldNames[r.fieldNames.length - 1]}\``
          }
        }
      } else if (this.kindIs(child, "IndirectFieldDecl")) {
        // clang repeats here what the member of the anonymous union carries.
        const attrs = this.inner(child)
        for (let j = 0; j < this.count(attrs); j++) {
          this.claimNote(this.doc.at(attrs, j), NOTE_COPY, 0)
        }
      } else if (this.kindIs(child, "RecordDecl")) {
        this.readRecord(child, inHeader)
        nameless = this.namelessRecord(child, nameless)
      } else if (this.kindIs(child, "EnumDecl")) {
        this.noteCharConsts(child)
      } else if (
        this.kindIs(child, "PackedAttr") ||
        this.kindIs(child, "AlignedAttr") ||
        this.kindIs(child, "MaxFieldAlignmentAttr")
      ) {
        r.packs = r.packs || !this.kindIs(child, "AlignedAttr")
        r.layout = r.layout.length > 0 ? r.layout : this.text(child, "kind")
      } else if (this.kindIs(child, "TransparentUnionAttr")) {
        r.transparent = true
      }
    }
  }

  readEnum(node: i32, inHeader: boolean): void {
    const name = this.text(node, "name")
    const seen = name.length > 0 ? this.enumTags.get(`enum ${name}`, -1) : -1
    if (seen >= 0 && seen < this.enums.length && !this.hasEnumerators(node)) {
      // `enum e;` after the definition names the same enum: its values
      // stay the definition's, so its width does too. Whether its
      // enumerators are exported stays the definition's as well: a bare
      // `enum e;` in the header after an included definition does not
      // bring the other file's values (or their line numbers) in.
      this.enumIds.set(this.text(node, "id"), seen)
      this.trackRest(node)
      return
    }
    const e = new CEnum()
    e.name = name
    e.underlying = this.text(this.member(node, "fixedUnderlyingType"), "qualType")
    e.inHeader = inHeader
    const index = this.enums.length
    this.enums.push(e)
    this.enumIds.set(this.text(node, "id"), index)
    if (e.name.length > 0) {
      this.enumTags.set(`enum ${e.name}`, index)
    }
    let next: i64 = 0
    // Once one value cannot be read, the implicit ones after it count from it.
    let nextWhy = ""
    this.noteCharConsts(node)
    this.trackRange(node)
    const children = this.inner(node)
    const n = this.count(children)
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      this.trackLoc(this.member(child, "loc"))
      if (this.kindIs(child, "PackedAttr")) {
        e.packed = true
      } else if (this.kindIs(child, "AlignedAttr")) {
        e.aligned = true
      } else if (this.kindIs(child, "EnumConstantDecl")) {
        let v = next
        let why = nextWhy
        if (this.hasInitializer(child)) {
          const value = this.constantValue(child)
          why = value.length > 0 ? "" : "an enumerator whose value the generator cannot read"
          v = value.length > 0 ? parseI64(value) : 0
          if (value.length > 0 && value.charCodeAt(0) !== 45 && v < 0) {
            why = "an unsigned value above 2^63, which a Nish literal does not hold"
          }
        }
        e.constNames.push(this.text(child, "name"))
        e.constValues.push(v)
        e.constLines.push(this.here())
        e.constWhys.push(why)
        e.constDocs.push(inHeader ? this.docOf(child) : "")
        nextWhy = why
        // The implicit value after 2^63 - 1 is 2^63, which an i64 does not hold.
        const i64Max: i64 = parseI64("9223372036854775807")
        if (v === i64Max) {
          nextWhy = "an unsigned value above 2^63, which a Nish literal does not hold"
          next = 0
        } else {
          next = v + 1
        }
      }
      this.trackRest(child)
    }
  }

  /**
   * Adds each enumerator of enum declaration `node` whose value depends on the
   * sign of a plain `char` to `charConsts`; one with no value of its own takes
   * the answer of the one before it. An enum inside a struct is read for this
   * alone: C sees its enumerators outside, so a macro may name one.
   */
  noteCharConsts(node: i32): void {
    let plainChar = false
    const children = this.inner(node)
    const n = this.count(children)
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      if (this.kindIs(child, "EnumConstantDecl")) {
        if (this.hasInitializer(child)) {
          plainChar = this.readsPlainChar(child)
        }
        if (plainChar) {
          this.charConsts.add(this.text(child, "name"))
        }
      }
    }
  }

  /** Whether enum declaration `node` lists any enumerator. */
  hasEnumerators(node: i32): boolean {
    const children = this.inner(node)
    for (let i = 0; i < this.count(children); i++) {
      if (this.kindIs(this.doc.at(children, i), "EnumConstantDecl")) {
        return true
      }
    }
    return false
  }

  /**
   * Whether an enumerator spells its value: a child that is neither an
   * attribute nor a doc comment (`FullComment`). Any other child counts, so
   * one the generator does not know is read as a value and, unreadable, listed.
   */
  hasInitializer(decl: i32): boolean {
    const inner = this.inner(decl)
    for (let i = 0; i < this.count(inner); i++) {
      const child = this.doc.at(inner, i)
      if (!this.kindEndsWith(child, "Attr") && !this.kindEndsWith(child, "Comment")) {
        return true
      }
    }
    return false
  }

  /**
   * Whether an expression under `node` depends on the sign of a plain `char`:
   * a character constant above 127, a plain `char` conversion, or an
   * enumerator that depends on it. A constant with a prefix (`L'\377'`) or a
   * cast of a small value counts too, which asks for a line the module could do
   * without, never the reverse.
   */
  readsPlainChar(node: i32): boolean {
    if (this.kindIs(node, "CharacterLiteral")) {
      // The value is clang's `unsigned`: '\377' is 4294967295 where `char` is
      // signed. One from 256 up otherwise holds two characters or a wide one.
      const value = parseI64(this.doc.numberText(this.member(node, "value")))
      const signed: i64 = parseI64("4294967168")
      return (value >= 128 && value < 256) || value >= signed
    }
    if (
      this.kindIs(node, "DeclRefExpr") &&
      this.charConsts.has(this.text(this.member(node, "referencedDecl"), "name"))
    ) {
      return true
    }
    const type = this.member(node, "type")
    const desugared = this.text(type, "desugaredQualType")
    const spelled = desugared.length > 0 ? desugared : this.text(type, "qualType")
    if (spelled === "char" || spelled === "const char") {
      return true
    }
    const children = this.inner(node)
    const n = this.count(children)
    for (let i = 0; i < n; i++) {
      if (this.readsPlainChar(this.doc.at(children, i))) {
        return true
      }
    }
    return false
  }

  /**
   * Names each unnamed parameter `argN`, or `argN_K` while another
   * parameter already holds that name, so `int f(int, int arg0)` stays two.
   */
  uniqueArgNames(f: CFunc): void {
    for (let i = 0; i < f.paramNames.length; i++) {
      if (f.paramNames[i].length === 0) {
        let name = `arg${i}`
        let k = 0
        while (f.paramNames.indexOf(name) >= 0) {
          k += 1
          name = `arg${i}_${k}`
        }
        f.paramNames[i] = name
      }
    }
  }

  /**
   * Counts `child` when it is an attribute the text dump is read for, on the
   * function at `owner`, and answers whether it was one. Every such mark is
   * counted, because the dump's are matched to these by order.
   */
  noteMark(child: i32, owner: i32): boolean {
    if (this.kindIs(child, "OwnershipAttr")) {
      this.ownMarks.push(owner)
      return true
    }
    if (this.kindIs(child, "FormatAttr")) {
      this.formatOwners.push(owner)
      return true
    }
    if (this.kindIs(child, "AnnotateAttr")) {
      this.claimFunctionNote(child, owner, -1, [])
      return true
    }
    return false
  }

  /**
   * Notes on `f` that `child` names the WebAssembly host import it is, and
   * answers whether it does. clang drops both attributes for any other target.
   */
  noteHostImport(child: i32, f: CFunc): boolean {
    const isModule = this.kindIs(child, "WebAssemblyImportModuleAttr")
    const isName = this.kindIs(child, "WebAssemblyImportNameAttr")
    f.importsModule = f.importsModule || isModule
    f.importsName = f.importsName || isName
    return isModule || isName
  }

  /** Counts the `FormatAttr`s of a builtin clang declared itself, which its text dump lists too. */
  skipFormats(node: i32): void {
    const children = this.inner(node)
    for (let i = 0; i < this.count(children); i++) {
      if (this.kindIs(this.doc.at(children, i), "FormatAttr")) {
        this.formatOwners.push(-1)
      }
    }
  }

  readFunction(node: i32, inHeader: boolean): void {
    const name = this.text(node, "name")
    if (this.funcIndex.has(name)) {
      // A redeclaration in the header itself makes an included function the
      // header's, and an attribute it spells (`int f(int) __asm__("g");`
      // after `int f(int);`) refuses the function as on a first declaration.
      const seen = this.funcIndex.get(name, -1)
      if (seen >= 0 && seen < this.funcs.length) {
        const first = this.funcs[seen]
        first.files.push(this.curFile)
        if (inHeader) {
          first.inHeader = true
          first.doc = first.doc.length > 0 ? first.doc : this.docOf(node)
        }
        const again = this.inner(node)
        const names: string[] = []
        for (let i = 0; i < this.count(again); i++) {
          const child = this.doc.at(again, i)
          if (this.kindIs(child, "ParmVarDecl")) {
            this.claimParamNotes(child, seen, names)
          } else if (this.kindIs(child, "ReturnsNonNullAttr")) {
            // clang puts `returns_nonnull` on the declaration that spells it.
            first.returnsNonNull = true
          } else if (this.kindIs(child, "CompoundStmt")) {
            first.isStaticBody = first.isStatic
          } else if (
            !this.noteMark(child, seen) &&
            !this.noteHostImport(child, first) &&
            first.why.length === 0
          ) {
            first.why = this.attrWhy(child)
          }
        }
        if (first.why.length === 0) {
          // -1 skips the prototype check: a later `int f();` keeps the earlier prototype.
          first.why = this.typeWhy(this.qualType(node), -1)
        }
      }
      return
    }
    const f = new CFunc()
    f.name = name
    f.files.push(this.curFile)
    f.qualType = this.qualType(node)
    f.variadic = this.flag(node, "variadic")
    f.symbol = name
    f.isStatic = this.textIs(node, "storageClass", "static")
    f.noSymbol = f.isStatic || this.flag(node, "inline")
    f.inHeader = inHeader
    f.line = this.here()
    f.doc = inHeader ? this.docOf(node) : ""
    const children = this.inner(node)
    const n = this.count(children)
    // Apart from `paramNames`, which gives a name to a parameter that has none.
    const names: string[] = []
    for (let i = 0; i < n; i++) {
      const child = this.doc.at(children, i)
      if (this.kindIs(child, "ParmVarDecl")) {
        f.paramNames.push(this.text(child, "name"))
        f.paramTypes.push(this.qualType(child))
        f.counts.push(COUNT_NONE)
        this.claimParamNotes(child, toI32(this.funcs.length), names)
      } else if (this.kindIs(child, "CompoundStmt")) {
        f.noSymbol = true
        f.isStaticBody = f.isStatic
      } else if (this.kindIs(child, "ReturnsNonNullAttr")) {
        f.returnsNonNull = true
      } else if (
        !this.noteMark(child, this.funcs.length) &&
        !this.noteHostImport(child, f) &&
        f.why.length === 0
      ) {
        f.why = this.attrWhy(child)
      }
    }
    this.uniqueArgNames(f)
    if (f.why.length === 0) {
      f.why = this.typeWhy(f.qualType, f.paramTypes.length)
    }
    this.funcIndex.set(name, this.funcs.length)
    this.funcs.push(f)
  }

  /**
   * Why a function attribute keeps it from being bound, or `""`: noreturn,
   * a calling convention, an asm label or alias (its symbol is not its name)
   * or `overloadable` (clang mangles its symbol). Read on every declaration
   * of a function, since clang puts an attribute on the declaration that
   * spells it.
   */
  attrWhy(child: i32): string {
    if (
      this.kindIs(child, "C11NoReturnAttr") ||
      this.kindIs(child, "NoReturnAttr") ||
      this.kindIs(child, "CXX11NoReturnAttr")
    ) {
      return "declared noreturn, which a `declare function` cannot say"
    }
    if (this.isCallingConvention(child)) {
      return "declared with a calling convention other than the C default"
    }
    if (this.renamesSymbol(child)) {
      return RENAMED_SYMBOL
    }
    if (this.kindIs(child, "OverloadableAttr")) {
      return "declared overloadable, so clang mangles its symbol"
    }
    return ""
  }

  /**
   * Why a function's type keeps it from being bound, or `""`. The type
   * carries what its attributes change: the words are matched, never copied,
   * since an attribute's text is the header's.
   */
  typeWhy(fnType: string, paramCount: i32): string {
    if (fnType.indexOf("typeof") >= 0) {
      return "declared with a `typeof` type"
    }
    if (isUnnamed(fnType)) {
      return "declared with an unnamed struct, union or enum"
    }
    if (fnType.indexOf("noreturn") >= 0) {
      return "declared noreturn, which a `declare function` cannot say"
    }
    if (
      fnType.indexOf("ms_abi") >= 0 ||
      fnType.indexOf("sysv_abi") >= 0 ||
      fnType.indexOf("stdcall") >= 0 ||
      fnType.indexOf("fastcall") >= 0 ||
      fnType.indexOf("vectorcall") >= 0 ||
      fnType.indexOf("regcall") >= 0 ||
      fnType.indexOf("preserve_") >= 0
    ) {
      return "declared with a calling convention other than the C default"
    }
    if (fnType.indexOf("__attribute__") >= 0) {
      return "declared with an attribute the generator cannot read"
    }
    if (fnType.endsWith("()") && paramCount === 0) {
      // C17 reads `int f()` as a function of unknown parameters, not none.
      return "declared without a prototype, so its parameters are unknown"
    }
    return ""
  }

  // ---- Types ----

  /** The C type clang spells `spelling`, following typedefs. */
  resolve(spelling: string): CType {
    // Words whose type this file cannot read in any position: refused before
    // the parenthesis checks, since `_Atomic(int)` and `_BitInt(8)` hold one.
    if (spelling.indexOf("_Atomic") >= 0) {
      return refusedType("an `_Atomic` type")
    }
    if (spelling.indexOf("_BitInt") >= 0) {
      return refusedType("a `_BitInt`")
    }
    // The attribute's own text is the header's, never copied: a string in it
    // could close the module's comment.
    if (spelling.indexOf("__attribute__") >= 0) {
      return refusedType("a type with an attribute the generator cannot read")
    }
    if (spelling.indexOf("typeof") >= 0) {
      return refusedType("a `typeof` type")
    }
    // Clang spells a struct, union or enum without a name by where it is,
    // `struct (unnamed struct at <path>:3:1)`: a path, not a type.
    if (isUnnamed(spelling)) {
      return refusedType("an unnamed struct, union or enum")
    }
    const star = firstDeclarator(spelling)
    const paren = spelling.indexOf("(")
    if (paren >= 0 && paren !== star) {
      // `void (int (*)(int))`: a function, whose parameter's declarator is no
      // part of its own.
      return functionType(BASE_FUNC, spelling.slice(0, paren), spelling.slice(paren))
    }
    if (star >= 0) {
      // Clang writes the declarator inside the first `(*` group, and what
      // follows the group says what the pointer is to: `void (*[4])(int)` is
      // an array of function pointers, `int (*)[4]` a pointer to an array.
      // Either read as one function pointer would get the layout wrong.
      const close = closingParen(spelling, star)
      if (close < 0) {
        return refusedType("a type whose parentheses do not match")
      }
      const after = trimSpaces(spelling.slice(close + 1))
      // `void (*(*)[3])(int)` has the brackets of an array and is a pointer to
      // one, and `int (*(*)(int (*)[3]))(int)` has a parameter's: only the
      // group that holds the name says which the type is.
      const inner = nameGroup(spelling, star)
      if (isArrayGroup(spelling, inner)) {
        const array = new CType()
        array.base = BASE_ARRAY
        array.reason = after.startsWith("(") ? "an array of function pointers" : "an array of pointers"
        return array
      }
      if (inner > star && trimSpaces(spelling.slice(closingParen(spelling, inner) + 1)).startsWith("[")) {
        return refusedPointer("a pointer to an array")
      }
      if (after.startsWith("[")) {
        // `int (*(*)(void))[4]`: a group inside the first is a function
        // pointer whose result is the pointer to an array.
        if (spelling.slice(star + 2, close).indexOf("(") >= 0) {
          return refusedPointer("a function pointer whose result is a pointer to an array")
        }
        return refusedPointer("a pointer to an array")
      }
      return functionPointer(spelling, star, close)
    }
    const open = spelling.indexOf("[")
    if (open >= 0) {
      return arrayType(spelling, open)
    }
    const words = typeWords(spelling)
    let pointers = 0
    let constBase = false
    // Whether a `const` qualifies the level the last `*` starts, and the one
    // before it: the second is what the outermost pointer points to.
    let levelConst = false
    let pointeeConst = false
    // A nullability qualifier follows the `*` it qualifies, so each `*` starts
    // the next pointer's state afresh and what is left is the outermost one's.
    let nullable = false
    let nonnull = false
    let tagWord = ""
    let tagName = ""
    let named = ""
    let longs = 0
    let isShort = false
    let isUnsigned = false
    let isSigned = false
    let builtin = ""
    let refusedWord = ""
    for (const w of words) {
      if (
        w.length === 0 ||
        w === "volatile" ||
        w === "restrict" ||
        w === "__restrict" ||
        w === "_Null_unspecified"
      ) {
        continue
      }
      if (tagWord.length > 0 && tagName.length === 0) {
        tagName = w
      } else if (w === "*") {
        pointers++
        pointeeConst = levelConst
        levelConst = false
        nullable = false
        nonnull = false
      } else if (w === "const") {
        constBase = constBase || pointers === 0
        levelConst = true
      } else if (w === "_Nullable" || w === "_Nullable_result") {
        nullable = true
      } else if (w === "_Nonnull") {
        nonnull = true
      } else if (w === "struct" || w === "union" || w === "enum") {
        tagWord = w
      } else if (w === "long") {
        longs++
      } else if (w === "short") {
        isShort = true
      } else if (w === "unsigned") {
        isUnsigned = true
      } else if (w === "signed") {
        isSigned = true
      } else if (
        w === "_Complex" ||
        w === "_Imaginary" ||
        w === "__int128" ||
        w === "_Float16" ||
        w === "__fp16" ||
        w === "__bf16" ||
        w === "_Float128" ||
        w === "__float128" ||
        w === "__ibm128"
      ) {
        refusedWord = w
      } else if (w === "int") {
        builtin = builtin.length === 0 ? w : builtin
      } else if (w === "char" || w === "float" || w === "double" || w === "void" || w === "_Bool") {
        builtin = w
      } else if (w === "bool" && this.typedefs.get(w, -1) < 0) {
        // clang prints `_Bool` as `bool` wherever `<stdbool.h>` names it.
        builtin = "_Bool"
      } else {
        named = w
      }
    }
    let t = new CType()
    if (refusedWord.length > 0) {
      t = refusedType(`\`${refusedWord}\`, which has no Nish type`)
    } else if (
      (tagWord.length > 0 && !isIdent(tagName) && !this.isNameless(`${tagWord} ${tagName}`)) ||
      (named.length > 0 && !isIdent(named))
    ) {
      t = refusedType("a type the generator cannot read")
    } else if (tagWord === "enum") {
      t = this.enumType(tagName)
      t.enumBase = true
      t.aligned = t.aligned && pointers === 0
    } else if (tagWord.length > 0 && tagName.startsWith("__va_list")) {
      // A `va_list` parameter decays to a pointer to clang's own tag: the
      // pointer is the decay, not the C type the header wrote.
      return refusedType("a `va_list`")
    } else if (tagWord.length > 0) {
      t.base = BASE_RECORD
      t.tag = `${tagWord} ${tagName}`
    } else if (named.length > 0) {
      if (named.indexOf("va_list") >= 0) {
        t = refusedType("a `va_list`")
        t.pointers = pointers
        return t
      }
      const index = this.typedefs.get(named, -1)
      if (index < 0 || index >= this.typedefTypes.length || index >= this.typedefAligned.length) {
        t = refusedType(`the unknown type \`${named}\``)
        t.pointers = pointers
        return t
      }
      t = this.resolve(this.typedefTypes[index])
      if (t.pointers === 0) {
        t.constBase = t.constBase || constBase
      }
      // `const` before the typedef's name qualifies the typedef's own type.
      const typedefConst = t.constTop || constBase
      if (pointers === 1) {
        t.constPointee = typedefConst
      } else if (pointers > 1) {
        t.constPointee = pointeeConst
      }
      t.constTop = pointers > 0 ? levelConst : typedefConst
      if (pointers > 0) {
        // The outermost pointer is spelled here, so its qualifier is the one
        // spelled here; the typedef's own qualifies a pointer further in.
        t.nullable = nullable
        t.nonnull = nonnull
        t.alignedBase = t.alignedBase || t.aligned || (t.pointers === 0 && this.typedefAligned[index])
        t.aligned = false
      } else {
        if (nullable || nonnull) {
          t.nullable = nullable
          t.nonnull = nonnull
        }
        t.aligned = t.aligned || this.typedefAligned[index]
      }
      t.pointers += pointers
      return t
    } else {
      t = this.builtinType(isShort ? "short" : builtin, longs, isUnsigned, isSigned)
    }
    t.known =
      named.length === 0 &&
      (tagWord.length === 0 || isIdent(tagName) || this.isNameless(`${tagWord} ${tagName}`))
    t.pointers = pointers
    t.constBase = constBase
    t.constPointee = pointers > 0 && pointeeConst
    t.constTop = levelConst
    t.nullable = nullable
    t.nonnull = nonnull
    return t
  }

  /**
   * The scalar an enum's values have: its fixed underlying type, else the
   * one clang picks from its values, `int` or `unsigned int` (4 bytes on
   * every target). A packed enum, or one whose values need 8 bytes, is
   * refused rather than given a width the header does not have.
   */
  enumType(name: string): CType {
    const index = this.enumTags.get(`enum ${name}`, -1)
    if (index < 0 || index >= this.enums.length) {
      const t = new CType()
      t.base = BASE_SCALAR
      t.scalar = "i32"
      return t
    }
    const t = this.enumScalar(this.enums[index])
    t.aligned = t.aligned || this.enums[index].aligned
    return t
  }

  /** `enumType` for an enum in hand: the one decision its type and its constants' types share. */
  enumScalar(e: CEnum): CType {
    const t = new CType()
    t.base = BASE_SCALAR
    t.scalar = "i32"
    if (e.underlying.length > 0) {
      return this.resolve(e.underlying)
    }
    if (e.packed) {
      return refusedType("a packed enum, narrower than an `int`")
    }
    let negative = false
    let aboveInt = false
    for (let i = 0; i < e.constValues.length && i < e.constWhys.length; i++) {
      const v = e.constValues[i]
      if (e.constWhys[i].length > 0 || v > 4294967295 || v < -2147483648) {
        return refusedType("an enum whose values need more than 4 bytes, or cannot be read")
      }
      negative = negative || v < 0
      aboveInt = aboveInt || v > 2147483647
    }
    if (aboveInt && negative) {
      return refusedType("an enum whose values need more than 4 bytes, or cannot be read")
    }
    t.scalar = aboveInt ? "u32" : "i32"
    // An enum of its own width is an `int` in an expression and `unsigned` in
    // a bitfield when no value is negative, on every target c-import knows.
    t.bitScalar = negative ? t.scalar : "u32"
    return t
  }

  builtinType(builtin: string, longs: i32, isUnsigned: boolean, isSigned: boolean): CType {
    const t = new CType()
    t.base = BASE_SCALAR
    if (builtin === "void") {
      t.base = BASE_VOID
    } else if (builtin === "_Bool") {
      t.scalar = "boolean"
    } else if (builtin === "char") {
      t.base = BASE_CHAR
      t.sign = CHAR_PLAIN
      if (isUnsigned) {
        t.sign = CHAR_UNSIGNED
      } else if (isSigned) {
        t.sign = CHAR_SIGNED
      }
    } else if (builtin === "short") {
      t.scalar = isUnsigned ? "u16" : "i16"
    } else if (builtin === "double") {
      if (longs > 0) {
        return refusedType("`long double`")
      }
      t.scalar = "f64"
    } else if (builtin === "float") {
      t.scalar = "f32"
    } else if (longs === 0 && builtin.length === 0 && !isUnsigned && !isSigned) {
      return refusedType("a type the generator cannot read")
    } else if (longs === 2 || (longs === 1 && this.lp64)) {
      t.scalar = isUnsigned ? "u64" : "i64"
    } else {
      t.scalar = isUnsigned ? "u32" : "i32"
    }
    return t
  }

  /** The record a `struct x` names, or -1. */
  recordOf(tag: string): i32 {
    const index = this.tags.get(tag, -1)
    return index >= 0 && index < this.records.length ? index : -1
  }

  /**
   * Whether a value of type `t` can be a buffer's count: a `u8`, `u16`, `u32`
   * or `u64` (an `unsigned char` included) by value, or through a pointer the
   * function writes (an out class). `CountedBy` takes no other type.
   */
  isCountType(t: CType): boolean {
    if (
      t.pointers > 1 ||
      (t.pointers === 1 && t.constPointee) ||
      (t.base !== BASE_SCALAR && t.base !== BASE_CHAR)
    ) {
      return false
    }
    const s = this.valueType(t)
    return s === "u8" || s === "u16" || s === "u32" || s === "u64"
  }

  /** The Nish type of a value of type `t` (no pointer), or `!` and the reason it has none. */
  valueType(t: CType): string {
    if (t.base === BASE_VOID) {
      return "void"
    }
    if (t.base === BASE_SCALAR) {
      return t.scalar
    }
    if (t.base === BASE_CHAR) {
      if (t.sign === CHAR_PLAIN) {
        this.sawPlainChar = true
        return this.charUnsigned ? "u8" : "i8"
      }
      return t.sign === CHAR_UNSIGNED ? "u8" : "i8"
    }
    if (t.base === BASE_RECORD) {
      return `!a ${t.tag.startsWith("union") ? "union" : "struct"} passed by value`
    }
    if (t.base === BASE_FNPTR || t.base === BASE_FUNC) {
      return "!a function pointer"
    }
    if (t.base === BASE_ARRAY) {
      return "!an array"
    }
    return `!${t.reason}`
  }

  /** Whether the struct `index` can be a `declare class`, deciding it once. */
  fits(index: i32): boolean {
    if (index < 0 || index >= this.records.length) {
      return false
    }
    const r = this.records[index]
    if (r.handle >= 0) {
      return false
    }
    if (r.fit === FIT_UNKNOWN) {
      r.fit = FIT_DECIDING
      // Decided once and kept, so whether a declaration read a plain `char` is
      // the reader's to learn from its own walk, never from the first `fits`.
      const saw = this.sawPlainChar
      r.why = this.whyNotClass(r)
      this.sawPlainChar = saw
      r.fit = r.why.length === 0 ? FIT_YES : FIT_NO
    }
    return r.fit === FIT_YES
  }

  /**
   * The Nish type of a parameter or result of type `t` (no pointer), or `!` and
   * the reason it has none. A struct crosses as `ByValue` of its class, so it
   * needs the class, and all of it: a class that leaves a member out would
   * pass zeros in its place, and lose it from a result.
   */
  crossingType(t: CType): string {
    const passed = this.valueType(t)
    if (t.base !== BASE_RECORD) {
      return passed
    }
    if (t.aligned) {
      return `${passed}, through a typedef with its own \`aligned\` attribute`
    }
    const index = this.recordOf(t.tag)
    if (index < 0 || index >= this.records.length) {
      return passed
    }
    const r = this.records[index]
    if (!this.fits(index)) {
      return r.why.length > 0 ? `${passed} that is not a declare class (${r.why})` : passed
    }
    if (r.transparent) {
      return `${passed} with the \`transparent_union\` attribute, which C passes as its first member`
    }
    if (r.byValueWhy.length > 0) {
      return `${passed}, and ${r.byValueWhy}`
    }
    this.pendingLayout = true
    return `ByValue<${this.word(r.className, WordKind.Ident)}>`
  }

  /** Why a struct cannot be a `declare class`, or the empty string when it can. */
  whyNotClass(r: CRecord): string {
    if (!r.complete || !r.inHeader) {
      return "not defined in the header"
    }
    if (r.nameClash.length > 0) {
      return r.nameClash
    }
    if (!r.laid && (this.measured || this.needsLayout(r))) {
      return "a layout clang did not list"
    }
    if (r.fieldNames.length === 0) {
      return "no fields"
    }
    if (!r.laid) {
      this.plainMembers(r)
    }
    if (r.align > ALIGN_MAX || r.size > OFFSET_MAX) {
      return `${r.size} bytes aligned to ${r.align}, more than a declare class can be`
    }
    const laid: LaidField[] = []
    let floatLeaf = ""
    let overlaid = false
    let bitfields = false
    for (let i = 0; i < r.members.length; i++) {
      const m = r.members[i]
      const type = m.union >= 0 ? this.taggedType(r, m) : this.memberType(m, i)
      if (type.startsWith("!")) {
        m.left = type.slice(1)
        if (!m.shared && m.union < 0 && !this.isHollow(m)) {
          return m.left
        }
        overlaid = true
        continue
      }
      overlaid = overlaid || m.shared
      bitfields = bitfields || m.bits >= 0
      r.holdsPointer = r.holdsPointer || this.carriesPointer(m)
      this.noteByValue(r, m)
      if (r.laid) {
        laid.push(this.laidField(m, type))
      }
      const leaf = this.floatLeafOf(m, type)
      floatLeaf = i === 0 || leaf === floatLeaf ? leaf : ""
    }
    r.floatLeaf = floatLeaf
    if (laid.length === 0 && r.laid) {
      r.hollow = r.isUnion
      return r.isUnion
        ? "a union with no member a declare class can hold"
        : "no field a declare class can hold"
    }
    for (const m of r.members) {
      if (m.left.length > 0) {
        this.keepByValueWhy(r, `its class leaves \`${m.name}\` out`)
      }
      const tagged = m.tagged
      if (tagged !== null && tagged.lostNames.length > 0) {
        this.keepByValueWhy(r, `its class leaves \`${m.name}.${tagged.lostNames[0]}\` out`)
      }
    }
    if (r.fieldAligned && r.align >= 16) {
      // AAPCS64 asks the attribute of the field, which the class does not say.
      this.keepByValueWhy(r, "a field of it has its own `aligned` attribute")
    }
    if (r.unnamedBits && r.align >= 16) {
      this.keepByValueWhy(r, "an unnamed bitfield can be what aligns it to 16")
    }
    if (r.packs && r.align >= 16 && holdsAligned(laid, 16)) {
      // AAPCS64 asks how the field was aligned once packed, and the class says its type's alignment.
      this.keepByValueWhy(r, "it packs a field whose type is aligned to 16")
    }
    if (r.laid && r.byValueWhy.length === 0) {
      this.keepByValueWhy(r, this.dropWhy(r, laid))
    }
    if (r.laid) {
      // Under `#pragma pack` the Microsoft rule packs bitfields as no marker
      // says, so a class for Windows gives each one its place.
      const windows = this.triple.indexOf("windows") >= 0
      r.form = layoutForm(laid, r.size, r.align, overlaid || (windows && bitfields))
    }
    return ""
  }

  /**
   * Why clang passes `r` by something its class does not say, or empty. `laid`
   * has a field for each of its members.
   *
   * The class has the members of an anonymous record and not the record, so
   * what clang asks of the record has to follow from the members:
   * - its alignment: x86-64 passes a record that is not on it in memory, and
   *   AAPCS64 gives an argument aligned to 16 an even register;
   * - for AAPCS64's records of up to four floats, that every record in it is
   *   filled by them, and that a union has no other member.
   *
   * The answer is the same for every target, as the class is.
   */
  dropWhy(r: CRecord, laid: LaidField[]): string {
    const floats =
      r.floatLeaf.length > 0 && r.size <= 32 && fillsBytes(laid, 0, toI32(laid.length), 0, r.size)
    if (floats && r.unionBits) {
      return "an unnamed bitfield is a member of a union in it"
    }
    for (const d of r.drops) {
      if (d.record < 0 || d.record >= this.records.length) {
        continue
      }
      const inner = this.records[d.record]
      let what = `an anonymous ${inner.isUnion ? "union" : "struct"} in it`
      // One without a member of its own can be past the last.
      if (inner.tagField.length > 0 && d.from >= 0 && d.from < r.members.length) {
        what = `its union \`${r.members[d.from].name}\``
      }
      if (inner.align <= 0) {
        return `clang's layouts do not tell ${what} from another`
      }
      let shown = false
      for (let i = d.from; i >= 0 && i < d.to && i < laid.length; i++) {
        const f = laid[i]
        shown =
          shown || (f.bits < 0 && f.align >= inner.align && ((f.offset - d.offset) & (inner.align - 1)) === 0)
      }
      const off = r.size <= 16 && ((d.offset & (inner.align - 1)) !== 0 || r.align < inner.align)
      if (!shown && (off || (r.align >= 16 && inner.align >= 16))) {
        return `${what} is aligned to ${inner.align}, which its class does not say`
      }
      if (floats && !fillsBytes(laid, d.from, d.to, d.offset, inner.size)) {
        return `${what} has padding, which its class does not say`
      }
    }
    return ""
  }

  /** `f32` or `f64` when member `m` of Nish type `type` holds that and nothing else, or empty. */
  floatLeafOf(m: CMember, type: string): string {
    if (m.tagged !== null || m.bits >= 0) {
      return ""
    }
    const t = this.resolve(m.type)
    const inner = this.heldRecord(t)
    if (inner !== null) {
      return inner.floatLeaf
    }
    const leaf = t.base === BASE_ARRAY ? this.valueType(this.resolve(t.element)) : type
    return leaf === "f32" || leaf === "f64" ? leaf : ""
  }

  /** Keeps `r` from crossing by value because of `why`. The first reason is the one reported. */
  keepByValueWhy(r: CRecord, why: string): void {
    if (r.byValueWhy.length === 0) {
      r.byValueWhy = why
    }
  }

  /** The members of a struct no layout was read for: its fields, which the natural rule places. */
  plainMembers(r: CRecord): void {
    r.members = []
    for (let i = 0; i < r.fieldNames.length && i < r.fieldTypes.length; i++) {
      r.members.push(new CMember(r.fieldNames[i], r.fieldTypes[i], false))
    }
  }

  /** Whether `m` is a union of which a class holds nothing, so the struct around it can do without. */
  isHollow(m: CMember): boolean {
    if (m.union >= 0) {
      return false
    }
    const inner = this.heldRecord(this.resolve(m.type))
    return inner !== null && inner.hollow
  }

  /** The struct or union a member declared with `t` embeds, or `null`. */
  heldRecord(t: CType): CRecord | null {
    const index = t.base === BASE_RECORD && t.pointers === 0 ? this.recordOf(t.tag) : -1
    return index >= 0 && index < this.records.length ? this.records[index] : null
  }

  /** Whether the class holds a `CPtr` in `m`, which has a Nish type. */
  carriesPointer(m: CMember): boolean {
    const tagged = m.tagged
    if (tagged !== null) {
      return tagged.variants.some((v) => v.pointer)
    }
    const t = this.resolve(m.type)
    if (t.pointers > 0 || t.base === BASE_FNPTR) {
      return true
    }
    const inner = this.heldRecord(t)
    return inner !== null && inner.holdsPointer
  }

  /** Keeps `r` from crossing by value when the class of its member `m` does not cross either. */
  noteByValue(r: CRecord, m: CMember): void {
    const tagged = m.tagged
    if (tagged !== null) {
      for (const v of tagged.variants) {
        this.noteByValue(r, v.member)
      }
      return
    }
    const inner = this.heldRecord(this.resolve(m.type))
    if (inner !== null && inner.byValueWhy.length > 0) {
      this.keepByValueWhy(r, `in its field \`${m.name}\`, ${inner.byValueWhy}`)
    }
  }

  /** The Nish type of member `m`, the one at `index`, or `!` and why the class cannot hold it. */
  memberType(m: CMember, index: i32): string {
    if (m.name.length === 0) {
      return "!an anonymous member"
    }
    if (!isIdent(m.name)) {
      return `!field ${index + 1}'s name is not an ASCII identifier`
    }
    const field = `!field \`${m.name}\` is `
    if (m.bits === 0) {
      return `${field}a bitfield`
    }
    if (isFieldReserved(m.name)) {
      return `${field}named with a word Nish reserves`
    }
    const t = this.resolve(m.type)
    const type = m.bits > 0 ? this.bitfieldType(t) : this.fieldType(t)
    if (type.startsWith("!")) {
      return `${field}${type.slice(1)}`
    }
    if (m.shared && this.carriesPointer(m)) {
      return `${field}a pointer in a union, which a write to another member would forge`
    }
    return type
  }

  /**
   * Fills `m.tagged` from what the header says of union `m` of struct `r`, and
   * answers `tagged`, or `!` and why no class can hold the union.
   */
  taggedType(r: CRecord, m: CMember): string {
    if (m.union < 0 || m.union >= this.records.length || !isIdent(m.name)) {
      return "!a tagged union whose name is not an ASCII identifier"
    }
    const u = this.records[m.union]
    // The name made up for an anonymous union gives way to a member that has it.
    while (m.type.length === 0 && membersNamed(r, m.name) > 1) {
      m.name = `${m.name}_`
    }
    const field = `!field \`${m.name}\` is `
    if (isFieldReserved(m.name)) {
      return `${field}named with a word Nish reserves`
    }
    if (m.type.length > 0 && this.resolve(m.type).aligned) {
      return `${field}a typedef with its own \`aligned\` attribute`
    }
    if (m.shared) {
      return `${field}a tagged union in another union`
    }
    const tag = this.tagTypeOf(r, m, u.tagField)
    if (tag.startsWith("!")) {
      return `${field}a tagged union, and ${tag.slice(1)}`
    }
    const tagged = new CTagged(u.tagField)
    for (let k = 0; k < u.fieldNames.length; k++) {
      if (u.tagMembers.indexOf(k) < 0) {
        tagged.lostNames.push(u.fieldNames[k].length > 0 ? u.fieldNames[k] : "(anonymous)")
        tagged.lostWhys.push("the header does not say which value of the tag means it")
      }
    }
    for (let i = 0; i < u.tagMembers.length && i < u.tagValues.length; i++) {
      this.addVariant(tagged, u, m, u.tagMembers[i], u.tagValues[i], tag)
    }
    if (tagged.variants.length < 2) {
      const lost =
        tagged.lostNames.length > 0 ? `: \`${tagged.lostNames[0]}\` has none, ${tagged.lostWhys[0]}` : ""
      return `${field}a tagged union with fewer than two members a declare class can hold${lost}`
    }
    m.tagged = tagged
    const width = this.laidField(m, "").width
    if (width > u.size) {
      // Nish would write the bytes past the union, which are another field's.
      m.tagged = null
      return `${field}a tagged union of ${u.size} bytes, which its members make ${width} in Nish`
    }
    return "tagged"
  }

  /** The Nish type of the field `name` of `r`, which tags union `m`, or `!` and why it cannot. */
  tagTypeOf(r: CRecord, m: CMember, name: string): string {
    let tag: CMember | null = null
    let at = 0
    for (let i = 0; i < r.members.length; i++) {
      const other = r.members[i]
      if (other.name === name && other.union < 0) {
        tag = other
        at = i
      }
      const tagged = other.tagged
      if (tagged !== null && tagged.field === name && other.name !== m.name) {
        return `!its tag \`${name}\` is the tag of \`${other.name}\` too`
      }
    }
    if (tag === null) {
      return `!the struct has no field \`${name}\` to hold its tag`
    }
    if (tag.shared || tag.bits >= 0) {
      return `!its tag \`${name}\` is ${tag.shared ? "in a union" : "a bitfield"}`
    }
    const type = this.memberType(tag, at)
    if (type.startsWith("!")) {
      return type
    }
    return ["i8", "i16", "i32", "u8", "u16", "u32"].indexOf(type) >= 0
      ? type
      : `!its tag \`${name}\` is a \`${type}\`, not an integer of at most 32 bits`
  }

  /**
   * Adds the member of `u` at `index` to `tagged`, for the value `name` of a
   * tag of type `tag`, or notes why the module does without it.
   */
  addVariant(tagged: CTagged, u: CRecord, m: CMember, index: i32, name: string, tag: string): void {
    if (
      index < 0 ||
      index >= u.fieldNames.length ||
      index >= u.fieldTypes.length ||
      index >= u.fieldBitfields.length
    ) {
      return
    }
    const member = new CMember(u.fieldNames[index], u.fieldTypes[index], false)
    member.offset = m.offset
    member.bits = u.fieldBitfields[index] ? 0 : -1
    const value = this.enumerator(name)
    const code = value === null ? 0 : value.value
    const type = this.memberType(member, index)
    let why = type.startsWith("!") ? type.slice(1) : ""
    if (why.length === 0 && member.name === tagged.field) {
      why = "it has the name of its tag"
    }
    if (why.length === 0 && isFieldReserved(name)) {
      why = `its value \`${name}\` is a word Nish reserves`
    }
    if (why.length === 0 && !holdsInteger(tag, code)) {
      why = `its value ${code} does not fit the tag, a \`${tag}\``
    }
    if (why.length > 0) {
      tagged.lostNames.push(member.name.length > 0 ? member.name : "(anonymous)")
      tagged.lostWhys.push(why)
      return
    }
    tagged.variants.push(new CVariant(member, name, code, type, this.carriesPointer(member)))
  }

  /** The type a bitfield declared with `t` reads as, or `!` and the reason it has none. */
  bitfieldType(t: CType): string {
    if (t.aligned) {
      return "!a typedef with its own `aligned` attribute"
    }
    if (t.bitScalar.length > 0) {
      return t.bitScalar
    }
    const value = this.valueType(t)
    return value === "boolean" ? "u8" : value
  }

  /** Member `m` of Nish type `type` with the width and alignment Nish gives that type. */
  laidField(m: CMember, type: string): LaidField {
    const tagged = m.tagged
    if (tagged !== null) {
      let width = 0
      let align = 1
      for (const v of tagged.variants) {
        const field = this.laidField(v.member, v.type)
        width = Math.max(width, field.width)
        align = Math.max(align, field.align)
      }
      // C ends a union on its own alignment, and Nish gives the field that size.
      return new LaidField(m.offset, 0, -1, roundUpTo(width, align), align)
    }
    const t = this.resolve(m.type)
    if (t.base === BASE_ARRAY) {
      const width = this.bytesOf(this.valueType(this.resolve(t.element)))
      return new LaidField(m.offset, m.bit, m.bits, width * t.length, width)
    }
    const inner = this.heldRecord(t)
    if (inner !== null) {
      return new LaidField(m.offset, m.bit, m.bits, inner.size, inner.align)
    }
    const bytes = this.bytesOf(type)
    return new LaidField(m.offset, m.bit, m.bits, bytes, bytes)
  }

  /** The bytes of the scalar or pointer `type`, which are its alignment too. */
  bytesOf(type: string): i32 {
    const bytes = scalarBytes(type)
    if (bytes > 0) {
      return bytes
    }
    return this.triple.startsWith("wasm32") ? 4 : 8
  }

  /**
   * Names each nameless struct and union after the field it is the type of,
   * `outer.field` in the report and `outer_field` as a class, and gives the
   * field that name to look it up by. A C11 anonymous one has no field, and
   * its members are the outer struct's.
   */
  nameNameless(): void {
    for (const r of this.records) {
      if (!r.complete) {
        continue
      }
      if (r.key.length > 0 && !r.nameless) {
        r.scope = r.className
        r.lvalue = r.nameClash.length > 0 ? "" : `(*(${r.typedefNamed ? r.className : r.key}*)0)`
      }
      if (r.lvalue.length === 0) {
        continue
      }
      for (let i = 0; i < r.fieldRecords.length && i < r.fieldNames.length && i < r.fieldTypes.length; i++) {
        const index = r.fieldRecords[i]
        if (index < 0 || index >= this.records.length || !r.fieldTypes[i].endsWith(")")) {
          continue
        }
        const inner = this.records[index]
        const name = r.fieldNames[i]
        inner.nameless = true
        inner.scope = name.length > 0 ? `${r.scope}.${name}` : r.scope
        inner.lvalue = name.length > 0 ? `${r.lvalue}.${name}` : r.lvalue
        if (name.length > 0) {
          inner.key = `${inner.isUnion ? "union" : "struct"} ${inner.scope}`
          inner.className = scopeClass(inner.scope)
          this.tags.set(inner.key, index)
          r.fieldTypes[i] = inner.key
        }
      }
    }
  }

  /** Whether `key` is a name `nameNameless` made up, which no C source can spell. */
  isNameless(key: string): boolean {
    const index = this.recordOf(key)
    return index >= 0 && index < this.records.length && this.records[index].nameless
  }

  /** Whether the natural rule may not place the fields of `r`, so clang has to say where they are. */
  needsLayout(r: CRecord): boolean {
    return (
      r.inHeader &&
      r.complete &&
      (r.isUnion ||
        r.layout.length > 0 ||
        r.fieldBitfields.some((bitfield) => bitfield) ||
        r.fieldRecords.some((index) => index >= 0))
    )
  }

  /**
   * Asks clang where it puts each member of the header's structs and unions,
   * when any of them needs asking. All of them are then measured, since a
   * struct's place in another needs its size, and so is a tagged union of an
   * included header, which a struct here can hold. One that clang does not
   * list stays without a class.
   */
  readLayouts(): void {
    let needed = false
    for (const r of this.records) {
      needed = needed || this.needsLayout(r)
    }
    if (this.failure.length > 0 || !needed) {
      return
    }
    const probe = new StringBuilder()
    probe.add(`#include "${this.headerAbs}"\n`)
    const undone = new StringSet()
    const structs = new StringBuilder()
    for (let i = 0; i < this.records.length; i++) {
      const r = this.records[i]
      const asked = r.inHeader || r.tagField.length > 0
      if (!asked || !r.complete || r.key.length === 0 || r.lvalue.length === 0) {
        continue
      }
      // A macro of the header may have the name of a tag or a field.
      for (const name of splitByte(r.scope, 46)) {
        if (isIdent(name) && !undone.has(name)) {
          undone.add(name)
          probe.add(`#undef ${name}\n`)
        }
      }
      structs.add(`${LAYOUT_PROBE}${i} { __typeof__(${r.lvalue}) m; };\n`)
      structs.add(`_Static_assert(sizeof(${LAYOUT_PROBE}${i}) >= 0, "");\n`)
    }
    probe.add(structs.toText())
    const argv = this.clangArgs()
    argv.push("-fsyntax-only")
    argv.push("-w")
    argv.push("-fno-color-diagnostics")
    argv.push("-Xclang")
    argv.push("-fdump-record-layouts")
    this.addSource(argv, this.probePath())
    const run = this.clang(argv, probe.toText(), false)
    if (run.status !== 0) {
      return
    }
    this.measured = true
    const layouts = readRecordLayouts(clangText(run.out))
    for (const layout of layouts.probed) {
      if (layout.id < 0 || layout.id >= this.records.length) {
        continue
      }
      const r = this.records[layout.id]
      if (this.collectMembers(r, r, layout.root, r.isUnion, layouts)) {
        r.size = layout.size
        r.align = layout.align
        r.laid = true
      }
    }
  }

  /**
   * Adds the members of `r` that `node` lists to `outer`, those of a C11
   * anonymous struct or union in its place, and answers whether the two agree
   * on every field.
   */
  collectMembers(
    outer: CRecord,
    r: CRecord,
    node: LayoutNode,
    shared: boolean,
    layouts: RecordLayouts
  ): boolean {
    if (node.children.length !== r.fieldNames.length) {
      return false
    }
    outer.fieldAligned = outer.fieldAligned || r.fieldAligned
    outer.packs = outer.packs || r.packs
    for (let i = 0; i < r.fieldNames.length && i < node.children.length; i++) {
      const child = node.children[i]
      const name = r.fieldNames[i]
      if (
        !child.isNamed(name) ||
        i >= r.fieldTypes.length ||
        i >= r.fieldRecords.length ||
        i >= r.fieldBitfields.length ||
        r.fieldBitfields[i] !== child.bits >= 0
      ) {
        return false
      }
      const index = r.fieldRecords[i]
      if (name.length === 0 && r.fieldBitfields[i]) {
        // `unsigned : 3;` is padding, which no name reaches. In a union clang
        // still counts it a member when it picks the registers.
        outer.unnamedBits = true
        outer.unionBits = outer.unionBits || (r.isUnion && child.bits > 0)
        continue
      }
      const from = toI32(outer.members.length)
      if (name.length === 0 && index >= 0 && index < this.records.length) {
        const inner = this.records[index]
        const own = layouts.anonymousAt(child)
        if (own !== null) {
          inner.size = own.size
          inner.align = own.align
        }
        // A union the header tags is one field of the class, not one per member.
        const tagged = inner.tagField.length > 0
        const into = tagged ? new CRecord() : outer
        if (!this.collectMembers(into, inner, child, shared || inner.isUnion, layouts)) {
          return false
        }
        if (tagged) {
          outer.fieldAligned = outer.fieldAligned || into.fieldAligned
          outer.packs = outer.packs || into.packs
          outer.unnamedBits = outer.unnamedBits || into.unnamedBits
          const m = new CMember(`by_${inner.tagField}`, "", shared)
          m.offset = child.offset
          m.union = index
          outer.members.push(m)
        }
        outer.drops.push(new CDrop(index, child.offset, from, toI32(outer.members.length)))
        continue
      }
      const m = new CMember(name, r.fieldTypes[i], shared)
      m.offset = child.offset
      m.bit = child.bit
      m.bits = child.bits
      const t = this.resolve(m.type)
      const union = t.base === BASE_RECORD && t.pointers === 0 ? this.recordOf(t.tag) : -1
      outer.members.push(m)
      if (union >= 0 && union < this.records.length && this.records[union].tagField.length > 0) {
        m.union = union
        outer.drops.push(new CDrop(union, child.offset, from, from + 1))
      }
    }
    return true
  }

  /** The Nish type of a struct field, or `!` and the reason it has none. */
  fieldType(t: CType): string {
    if (t.aligned) {
      return "!a typedef with its own `aligned` attribute"
    }
    if (t.base === BASE_FNPTR || (t.pointers > 0 && t.base !== BASE_REFUSED)) {
      return "CPtr | null"
    }
    if (t.base === BASE_RECORD) {
      const index = this.recordOf(t.tag)
      if (index >= 0 && this.records[index].fit === FIT_DECIDING) {
        return "!the struct itself"
      }
      if (this.fits(index)) {
        return this.word(this.records[index].className, WordKind.Ident)
      }
      return `!a struct that is not a declare class (\`${t.tag}\`)`
    }
    if (t.base === BASE_ARRAY) {
      return this.arrayField(t)
    }
    const value = this.valueType(t)
    if (value === "boolean") {
      return "!a `_Bool`, which a declare class cannot hold"
    }
    return value
  }

  /**
   * `T name[N]` as a field: `Record<integer<0, N - 1>, T>`, laid out inline
   * as C lays it out, for exactly the elements an array field holds.
   */
  arrayField(t: CType): string {
    if (t.length < 0) {
      return `!${t.reason}`
    }
    const e = this.resolve(t.element)
    if (e.pointers > 0 || e.base === BASE_FNPTR) {
      return "!an array of pointers"
    }
    if (e.aligned) {
      return "!an array of a typedef with its own `aligned` attribute"
    }
    if (e.base === BASE_RECORD) {
      return "!an array of structs"
    }
    if (e.base === BASE_ARRAY) {
      return "!an array of arrays"
    }
    const value = this.valueType(e)
    if (value.startsWith("!")) {
      return `!an array of ${value.slice(1)}`
    }
    if (
      value !== "i32" &&
      value !== "i64" &&
      value !== "i8" &&
      value !== "i16" &&
      value !== "u8" &&
      value !== "u16" &&
      value !== "u32" &&
      value !== "u64" &&
      value !== "f32" &&
      value !== "f64"
    ) {
      return `!an array of \`${value === "boolean" ? "_Bool" : value}\` (an array field holds only i32, i64, i8, i16, u8, u16, u32, u64, f32 and f64)`
    }
    return `Record<integer<0, ${this.word(`${t.length - 1}`, WordKind.Integer)}>, ${value}>`
  }

  /** The out class for a pointer to a scalar, noting that the module needs it. */
  outClass(scalar: string): string {
    const name =
      scalar === "ptr" ? "OutPtr" : `Out${String.fromCharCode(scalar.charCodeAt(0) - 32)}${scalar.slice(1)}`
    this.pendingOut.push(name)
    return name
  }

  /**
   * The Nish type of a parameter that is the function pointer `t`: the lent
   * callback (WP66 S6) of its signature, or `!` and the reason it has none.
   * `| null` is written only where the header says C takes
   * `NULL`. C does not say whether a pointer it passes may be null, so the
   * callback's own always may.
   */
  callbackType(t: CType, orNull: boolean): string {
    if (t.reason.length > 0) {
      return `!${t.reason}`
    }
    if (t.params.length === 0) {
      return "!a callback declared without a prototype, so its parameters are unknown"
    }
    const list = new StringBuilder()
    if (t.params !== "void") {
      let i = 0
      for (const spelling of splitParams(t.params)) {
        if (spelling === "...") {
          return "!a variadic callback"
        }
        const type = this.callbackValue(this.resolve(spelling))
        if (type.startsWith("!")) {
          return `!a callback that takes ${type.slice(1)}`
        }
        list.add(`${i > 0 ? ", " : ""}arg${i}: ${type}`)
        i++
      }
    }
    const result = this.resolve(t.result)
    const isVoid = result.base === BASE_VOID && result.pointers === 0
    const gives = isVoid ? "void" : this.callbackValue(result)
    if (gives.startsWith("!")) {
      return `!a callback that returns ${gives.slice(1)}`
    }
    if (result.pointers > 0) {
      return "!a callback that returns a pointer"
    }
    const signature = `(${list.toText()}) => ${gives}`
    return orNull ? `(${signature}) | null` : signature
  }

  /** The Nish type of a value of type `t` that a callback takes or returns, or `!` and the reason it has none. */
  callbackValue(t: CType): string {
    if (t.base === BASE_REFUSED) {
      return `!${t.pointers > 0 ? "a pointer to " : ""}${t.reason}`
    }
    if (t.pointers === 0 && t.base === BASE_RECORD) {
      return `!a ${t.tag.startsWith("union") ? "union" : "struct"} by value`
    }
    if (t.pointers === 1 && t.base === BASE_FUNC) {
      return "!a function pointer"
    }
    return t.pointers > 0 ? "CPtr | null" : this.valueType(t)
  }

  /**
   * The Nish type of a parameter of type `t`, or `!` and the reason it has
   * none. `written` says that the header states the function writes one element
   * through it, and only then is there an out class. Only `_Nullable` lets a
   * caller pass null.
   */
  paramType(t: CType, written: boolean): string {
    if (isFunctionPointer(t)) {
      return this.callbackType(t, t.nullable)
    }
    if (t.pointers === 0) {
      if (t.base === BASE_VOID) {
        return "!`void`"
      }
      return this.crossingType(t)
    }
    if (t.base === BASE_REFUSED) {
      return `!a pointer to ${t.reason}`
    }
    const orNull = t.nullable && !written ? " | null" : ""
    const opaque = `CPtr${orNull}`
    if (t.pointers >= 3) {
      return opaque
    }
    if (t.pointers === 2 || t.base === BASE_FNPTR) {
      // Without the fact, or with a `T *const *` it only reads, an out class would say what the header does not.
      return written && !t.constPointee ? this.outClass("ptr") : opaque
    }
    if (t.base === BASE_CHAR) {
      if (written && !t.constPointee && this.valueType(t) === "u8") {
        // A named count the function writes through an `unsigned char *`
        // (or a plain `char *` where `char` is unsigned): its out class.
        return this.outClass("u8")
      }
      if (t.sign === CHAR_PLAIN) {
        return t.constBase ? `string${orNull}` : opaque
      }
      return opaque
    }
    if (t.base === BASE_VOID) {
      return opaque
    }
    if (t.base === BASE_SCALAR) {
      if (t.scalar === "boolean") {
        return "!a pointer to `_Bool`"
      }
      // `float *v`, `int fds[2]`: C does not say how many elements cross, or which way.
      return written && !t.constPointee ? this.outClass(t.scalar) : opaque
    }
    if (t.base === BASE_RECORD) {
      const index = this.recordOf(t.tag)
      if (this.fits(index) || (index >= 0 && this.records[index].opaque)) {
        if (!this.records[index].opaque) {
          this.pendingLayout = true
        }
        return `${this.word(this.records[index].className, WordKind.Ident)}${orNull}`
      }
      return opaque
    }
    return "!a pointer to an array"
  }

  /** The Nish type of `f`'s result, which has type `t`, or `!` and the reason it has none. */
  returnType(t: CType, f: CFunc): string {
    if (t.pointers === 0) {
      return this.crossingType(t)
    }
    if (t.base === BASE_REFUSED) {
      return `!a pointer to ${t.reason}`
    }
    const nonnull = f.returnsNonNull || t.nonnull
    if (f.own.returns.length > 0) {
      // An owned result is freed by handle, so it is a `CPtr` even for `char *`.
      return nonnull ? "CPtr" : "CPtr | null"
    }
    // `const` does not say that the bytes end in a NUL: only the annotation does.
    if (t.pointers === 1 && t.base === BASE_CHAR && t.sign === CHAR_PLAIN && f.stringResult) {
      return nonnull ? "string" : "string | null"
    }
    const index = t.pointers === 1 && t.base === BASE_RECORD ? this.recordOf(t.tag) : -1
    if (index >= 0 && this.records[index].opaque) {
      return `${this.word(this.records[index].className, WordKind.Ident)}${nonnull ? "" : " | null"}`
    }
    return nonnull ? "CPtr" : "CPtr | null"
  }

  // ---- Macros ----

  /** The object-like macros the bound files define, from `clang -E -dD`. */
  readMacros(): void {
    const argv = this.clangArgs()
    argv.push("-E")
    argv.push("-dD")
    this.addSource(argv, this.headerAbs)
    const run = this.clang(argv, "", false)
    if (this.failure.length > 0) {
      return
    }
    if (run.status !== 0) {
      this.fail(`clang refused ${this.headerAbs}:\n${clangText(run.err)}`, 1)
      return
    }
    const lines = splitByte(clangText(run.out), 10)
    let file = -1
    // A line marker `# N "file"` says the next line is line N of `file`; every
    // other output line is the one after the last.
    let lineNo = 0
    for (const line of lines) {
      if (line.startsWith("# ")) {
        const open = line.indexOf('"')
        const close = line.indexOf('"', open + 1)
        if (open > 0 && close > open) {
          file = this.boundFile(line.slice(open + 1, close))
          lineNo = parseInt(line.slice(2, open))
        }
        continue
      }
      if (file >= 0 && line.startsWith("#define ")) {
        this.readDefine(line.slice(8), this.place(file, lineNo))
      } else if (file >= 0 && line.startsWith("#undef ")) {
        const index = this.macroIndex.get(trimSpaces(line.slice(7)), -1)
        if (index >= 0 && index < this.macros.length) {
          this.macros[index].why = "removed by a later `#undef`"
          this.macros[index].type = ""
        }
      }
      lineNo++
    }
  }

  readDefine(rest: string, line: i64): void {
    // The name runs to a space, a tab, `(` or the line's end, so a byte that
    // cannot continue an identifier (`$`, one above 127) is part of it and the
    // macro is listed, never read as the shorter name before that byte.
    let end = 0
    while (end < rest.length) {
      const c = rest.charCodeAt(end)
      if (c === 32 || c === 9 || c === 40) {
        break
      }
      end++
    }
    const name = rest.slice(0, end)
    if (name.length === 0) {
      return
    }
    let index = this.macroIndex.get(name, -1)
    if (index < 0 || index >= this.macros.length) {
      index = this.macros.length
      const fresh = new CMacro()
      fresh.name = name
      this.macros.push(fresh)
      this.macroIndex.set(name, index)
    }
    const m = this.macros[index]
    m.why = ""
    m.type = ""
    m.functionLike = false
    m.line = line
    m.body = trimSpaces(rest.slice(end))
    if (!isIdent(name)) {
      m.why = "its name is not an ASCII identifier"
    } else if (name.startsWith("_")) {
      m.why = "a name starting with `_`, which C reserves"
    } else if (end < rest.length && rest.charCodeAt(end) === 40) {
      m.why = "a function-like macro"
      m.functionLike = true
    } else if (m.body.length === 0) {
      m.why = "an empty macro"
    } else if (m.body.startsWith('"')) {
      m.type = "string"
      m.why = emittable(m.body, WordKind.String)
        ? ""
        : "a string the generator does not copy (escapes, pieces, or bytes that are not printable ASCII)"
    }
  }

  /** The probe source: the header, then one enum per macro still in the running. */
  probeText(lines: i32[], start: i32, end: i32): string {
    const out = new StringBuilder()
    out.add(`#include "${this.headerAbs}"\n`)
    for (let i = start; i < end && i < this.macros.length; i++) {
      const m = this.macros[i]
      if (m.why.length === 0 && m.type !== "string") {
        lines.push(i)
        const n = m.name
        out.add(
          `enum : long long { __nish_v_${n} = (long long)(${n}), __nish_c_${n} = __builtin_classify_type(${n}),`
        )
        out.add(` __nish_s_${n} = sizeof(${n}), __nish_u_${n} = ((__typeof__(${n}))-1 > 0) };\n`)
      }
    }
    return out.toText()
  }

  /** The probe's file, which clang reads and names in its diagnostics. */
  probePath(): string {
    return `${this.scratch}/probe.c`
  }

  probeArgs(dump: boolean): string[] {
    const argv = this.clangArgs()
    if (dump) {
      argv.push("-Xclang")
      argv.push("-ast-dump=json")
    }
    argv.push("-fsyntax-only")
    argv.push("-fno-caret-diagnostics")
    argv.push("-ferror-limit=0")
    argv.push("-w")
    this.addSource(argv, this.probePath())
    return argv
  }

  /**
   * Evaluates each remaining macro through clang. A pass that clang refuses
   * drops every macro its diagnostics name a probe line of and runs again.
   */
  probeMacros(): void {
    for (let start = 0; start < this.macros.length && this.failure.length === 0; start += PROBE_BATCH) {
      this.probeBatch(start, start + PROBE_BATCH)
    }
  }

  /**
   * Probes the macros in `[start, end)`. Batches keep each dump small: clang
   * writes about 37 KiB of AST per probed macro, and sqlite3.h has 510.
   */
  probeBatch(start: i32, end: i32): void {
    for (let pass = 0; pass < PROBE_PASSES; pass++) {
      const lines: i32[] = []
      const text = this.probeText(lines, start, end)
      if (lines.length === 0) {
        return
      }
      const run = this.clang(this.probeArgs(false), text, false)
      if (this.failure.length > 0) {
        return
      }
      if (run.status === 0) {
        this.readProbe(text, start, end)
        return
      }
      if (this.dropProbed(run.err, lines) === 0) {
        break
      }
    }
    for (let i = start; i < end && i < this.macros.length; i++) {
      const m = this.macros[i]
      if (m.why.length === 0 && m.type !== "string") {
        m.why = "not an integer constant"
      }
    }
  }

  /**
   * Drops every macro whose probe line clang's diagnostics `err` name, and
   * gives how many it dropped.
   */
  dropProbed(err: u8[], lines: i32[]): i32 {
    let dropped = 0
    const errors = splitByte(clangText(err), 10)
    const prefix = `${this.probePath()}:`
    for (const e of errors) {
      if (e.startsWith(prefix)) {
        const line = toI32(parseI64(e.slice(prefix.length))) - 2
        if (line >= 0 && line < lines.length) {
          const index = lines[line]
          if (index >= 0 && index < this.macros.length && this.macros[index].why.length === 0) {
            this.macros[index].why = "not an integer constant"
            dropped++
          }
        }
      }
    }
    return dropped
  }

  /** Reads the values clang gave the probe's enumerators for `[start, end)`. */
  readProbe(text: string, start: i32, end: i32): void {
    this.clang(this.probeArgs(true), text, true)
    const what = "the macro probe"
    const ast = new AstStream()
    if (this.failure.length > 0 || !this.openDump(ast, what, this.textCap())) {
      return
    }
    const values = new StringMap()
    const texts: string[] = []
    const chars = new StringSet()
    let answer = ast.next()
    while (answer === AST_ITEM) {
      // The probe holds the whole header again: only its enums are parsed.
      if (ast.startsNear("EnumDecl")) {
        const node = this.parseItem(ast, what)
        if (node < 0) {
          break
        }
        const children = this.inner(node)
        const m = this.count(children)
        for (let j = 0; j < m; j++) {
          const child = this.doc.at(children, j)
          const name = this.text(child, "name")
          if (name.startsWith("__nish_")) {
            values.set(name, texts.length)
            texts.push(this.constantValue(child))
            if (name.startsWith("__nish_v_") && this.readsPlainChar(child)) {
              chars.add(name)
            }
          }
        }
      }
      answer = ast.next()
    }
    this.endDump(ast, answer, what)
    if (this.failure.length > 0) {
      return
    }
    for (let i = start; i < end && i < this.macros.length; i++) {
      const m = this.macros[i]
      if (m.why.length === 0 && m.type !== "string") {
        this.typeMacro(m, values, texts)
        m.plainChar = chars.has(`__nish_v_${m.name}`)
      }
    }
  }

  /**
   * The value clang folded an enumerator to: on its ConstantExpr (or a bare
   * integer literal), which implicit casts to the enum's type can wrap. Only
   * those casts are looked through, so no operand of an expression is taken
   * for its value. Empty when there is none.
   */
  constantValue(decl: i32): string {
    const children = this.inner(decl)
    let node = -1
    for (let i = 0; i < this.count(children) && node < 0; i++) {
      const child = this.doc.at(children, i)
      if (!this.kindEndsWith(child, "Attr") && !this.kindEndsWith(child, "Comment")) {
        node = child
      }
    }
    for (let depth = 0; depth < 8 && node >= 0; depth++) {
      const kind = this.text(node, "kind")
      if (this.kindIs(node, "ConstantExpr") || this.kindIs(node, "IntegerLiteral")) {
        return this.text(node, "value")
      }
      if (kind !== "ImplicitCastExpr") {
        return ""
      }
      const inner = this.inner(node)
      node = this.count(inner) > 0 ? this.doc.at(inner, 0) : -1
    }
    return ""
  }

  /** A probed macro's value and type, from its four enumerators. */
  typeMacro(m: CMacro, values: StringMap, texts: string[]): void {
    const v = values.get(`__nish_v_${m.name}`, -1)
    const c = values.get(`__nish_c_${m.name}`, -1)
    const s = values.get(`__nish_s_${m.name}`, -1)
    const u = values.get(`__nish_u_${m.name}`, -1)
    if (
      v < 0 ||
      c < 0 ||
      s < 0 ||
      u < 0 ||
      v >= texts.length ||
      c >= texts.length ||
      s >= texts.length ||
      u >= texts.length
    ) {
      m.why = "not an integer constant"
      return
    }
    const kind = parseI64(texts[c])
    if (kind === 8) {
      m.why = "a floating-point constant"
      return
    }
    if (kind < 1 || kind > 4) {
      m.why = "not an integer constant"
      return
    }
    m.value = parseI64(texts[v])
    const size = parseI64(texts[s])
    const unsigned = parseI64(texts[u]) !== 0
    if (size === 8) {
      m.type = unsigned ? "u64" : "i64"
      if (unsigned && m.value < 0) {
        m.why = "an unsigned value above 2^63, which a Nish literal does not hold"
      }
    } else if (size === 1 || size === 2 || size === 4) {
      m.type = size === 4 && unsigned ? "u32" : "i32"
    } else {
      m.why = "an integer wider than 8 bytes, which no Nish scalar holds"
    }
  }

  // ---- Overrides (§7) ----

  /** Reads the override file; a mistake in it is a failure, never a no-op. */
  readOverrides(path: string, headerName: string): void {
    const read = readFileSync(path)
    if (read.isErr()) {
      this.fail(`cannot read ${path}`, 1)
      return
    }
    this.doc.clear()
    const root = this.doc.parseText(read.value)
    if (root < 0) {
      this.fail(`overrides: ${path} is not JSON, or holds one key twice in an object`, 1)
      return
    }
    if (this.doc.kind(root) !== CJ_OBJECT) {
      this.fail(`overrides: ${path} is not a JSON object`, 1)
      return
    }
    if (this.refuseDuplicate(root, "the file", false)) {
      return
    }
    // `allow` decides which functions are bound, so it is read, and the
    // struct names settled, before a macro's signature is checked
    // against the module, wherever the keys sit in the file.
    let functions = -1
    let macros = -1
    let unknown = -1
    for (let i = 0; i < this.doc.length(root); i++) {
      const value = this.doc.at(root, i)
      if (this.doc.keyIs(root, i, "header")) {
        if (this.doc.kind(value) !== CJ_STRING || !this.doc.stringEquals(value, headerName)) {
          this.fail(`overrides: "header" must be "${headerName}"`, 1)
        }
      } else if (this.doc.keyIs(root, i, "allow")) {
        this.readAllow(value)
      } else if (this.doc.keyIs(root, i, "functions")) {
        functions = value
      } else if (this.doc.keyIs(root, i, "macros")) {
        macros = value
      } else if (unknown < 0) {
        unknown = i
      }
    }
    if (unknown >= 0) {
      this.fail(`overrides: unknown key "${this.doc.keyAt(root, unknown)}"`, 1)
    }
    if (functions >= 0 && this.failure.length === 0) {
      this.refuseFunctions(functions)
    }
    if (this.failure.length === 0 && !this.hasAllow && macros < 0) {
      this.fail('overrides: the file holds neither "allow" nor "macros", so it changes nothing', 1)
    }
    if (macros >= 0 && this.failure.length === 0) {
      this.readMacroSignatures(macros)
    }
    for (let i = 0; i < this.allow.length && this.failure.length === 0; i++) {
      let matched = false
      for (let j = 0; j < this.funcs.length && !matched; j++) {
        matched = globMatches(this.allow[i], this.funcs[j].name)
      }
      if (!matched && !this.namesVariable(this.allow[i])) {
        this.fail(
          `overrides: "allow" glob "${this.allow[i]}" matches no function the header declares, and no variable`,
          1
        )
      }
    }
    this.decideWrappers()
    this.decideNames()
    for (let i = 0; i < this.funcs.length && this.failure.length === 0; i++) {
      const f = this.funcs[i]
      const why = f.isMacro ? this.whyNotDeclared(f) : ""
      if (why.length > 0) {
        this.fail(`overrides: the macro \`${f.name}\` cannot be bound (${why})`, 1)
      }
    }
    this.pendingOut = []
  }

  /**
   * Refuses `"functions"`, and says where what it holds belongs: a fact about
   * memory is the header's to state, beside the code it is about, and a type
   * is the header's already.
   */
  refuseFunctions(value: i32): void {
    const first = this.doc.kind(value) === CJ_OBJECT && this.doc.length(value) > 0
    const name = first ? this.doc.keyAt(value, 0) : ""
    const key = first ? this.memoryKey(this.doc.at(value, 0)) : ""
    const at = first ? this.funcIndex.get(name, -1) : -1
    if (key.length > 0) {
      this.fail(
        `overrides: "${key}" of \`${name}\` is a fact about memory, which only the header states: ${memoryFix(key)}`,
        1
      )
    } else if (at >= 0 && at < this.funcs.length) {
      this.fail(
        `overrides: \`${name}\` is what the header declares, \`${this.funcs[at].qualType}\`, and an overrides file cannot change it`,
        1
      )
    } else {
      this.fail(
        'overrides: "functions" is not read: what a function takes and gives is what the header declares',
        1
      )
    }
  }

  /** The first key in the override `body` of a function that states a fact about memory, or empty. */
  memoryKey(body: i32): string {
    if (this.doc.kind(body) !== CJ_OBJECT) {
      return ""
    }
    let found = -1
    for (let i = 0; found < 0 && i < this.doc.length(body); i++) {
      if (this.memoryKeyIn(this.doc.at(body, i)).length > 0) {
        found = i
      }
    }
    return found < 0 ? "" : this.memoryKeyIn(this.doc.at(body, found))
  }

  /** `value` when it is a memory key, or the first memory key of the object it is, or empty. */
  memoryKeyIn(value: i32): string {
    if (this.doc.kind(value) === CJ_STRING) {
      const word = this.doc.string(value)
      return memoryFix(word).length > 0 ? word : ""
    }
    if (this.doc.kind(value) !== CJ_OBJECT) {
      return ""
    }
    let found = -1
    for (let i = 0; found < 0 && i < this.doc.length(value); i++) {
      if (memoryFix(this.doc.keyAt(value, i)).length > 0) {
        found = i
      }
    }
    return found < 0 ? "" : this.doc.keyAt(value, found)
  }

  /** Why the module has no `declare function` for `f`, with the overrides read so far, or empty. */
  whyNotDeclared(f: CFunc): string {
    const unbound = this.whyUnbound(f)
    if (unbound.length > 0) {
      return unbound
    }
    if (isTopReserved(f.name)) {
      return "its name is a word or type Nish reserves"
    }
    const decl = this.functionDecl(f)
    this.pendingOut = []
    return decl.startsWith("!") ? decl.slice(1) : ""
  }

  /**
   * Reads `"macros"`: the C signature of each function-like macro the module
   * is to bind, whose types clang then reads in a second file.
   */
  readMacroSignatures(value: i32): void {
    if (this.doc.kind(value) !== CJ_OBJECT) {
      this.fail('overrides: "macros" must be an object', 1)
      return
    }
    if (this.doc.length(value) === 0) {
      this.fail('overrides: "macros" is an empty object, which changes nothing', 1)
      return
    }
    if (this.refuseDuplicate(value, '"macros"', false)) {
      return
    }
    const typed: i32[] = []
    const probe = new StringBuilder()
    probe.add(`#include "${this.headerAbs}"\n`)
    const count = this.doc.length(value)
    for (let i = 0; i < count; i++) {
      const name = this.doc.keyAt(value, i)
      const at = this.macroIndex.get(name, -1)
      if (at < 0 || at >= this.macros.length || !this.macros[at].functionLike) {
        this.fail(
          `overrides: "macros" names \`${name}\`, which is not a function-like macro the header defines`,
          1
        )
        return
      }
      if (this.funcIndex.has(name)) {
        this.fail(`overrides: "macros" names \`${name}\`, which the header also declares as a function`, 1)
        return
      }
      const given = this.doc.at(value, i)
      const prototype =
        this.doc.kind(given) === CJ_STRING
          ? prototypeOf(`${MACRO_PROTOTYPE}${name}`, this.doc.string(given))
          : ""
      if (prototype.length === 0) {
        this.fail(`overrides: the macro \`${name}\` needs a C signature such as "int(void *, int)"`, 1)
        return
      }
      if (claimsMemory(prototype)) {
        this.fail(`overrides: the signature of the macro \`${name}\` ${CLAIMS_MEMORY}`, 1)
        return
      }
      probe.add(prototype)
      probe.add("\n")
      typed.push(at)
    }
    // The dump of the signatures is read into the document the overrides are in.
    const kept = this.doc
    this.doc = new CJson()
    this.typeMacros(typed, probe.toText())
    this.doc = kept
  }

  /** Makes a function of each macro in `typed` from its prototype in `text`, one per line after the first. */
  typeMacros(typed: i32[], text: string): void {
    const run = this.clang(this.probeArgs(true), text, true)
    if (this.failure.length > 0) {
      return
    }
    if (run.status !== 0) {
      for (const error of this.probeErrors(run.err)) {
        const index = error.line - 2
        const m = index >= 0 && index < typed.length ? typed[index] : -1
        if (m >= 0 && m < this.macros.length && this.failure.length === 0) {
          this.fail(
            `overrides: clang refuses the signature of the macro \`${this.macros[m].name}\`: ${error.text}`,
            1
          )
        }
      }
      if (this.failure.length === 0) {
        this.fail(`overrides: clang refuses the signatures in "macros":\n${clangText(run.err)}`, 1)
      }
      return
    }
    const what = "the macro signatures"
    const ast = new AstStream()
    if (this.failure.length > 0 || !this.openDump(ast, what, this.textCap())) {
      return
    }
    let answer = ast.next()
    let claiming = -1
    while (answer === AST_ITEM) {
      if (ast.startsNear("FunctionDecl")) {
        const node = this.parseItem(ast, what)
        if (node < 0) {
          break
        }
        if (this.isMacroPrototype(node)) {
          if (!this.isBarePrototype(node)) {
            claiming = node
            break
          }
          this.readFunction(node, false)
        }
      }
      answer = ast.next()
    }
    if (claiming >= 0) {
      // A macro of the header can stand for an attribute, which the signature's own text does not show.
      const name = this.text(claiming, "name").slice(MACRO_PROTOTYPE.length)
      this.fail(`overrides: the signature of the macro \`${name}\` ${CLAIMS_MEMORY}`, 1)
      return
    }
    this.endDump(ast, answer, what)
    for (let i = 0; i < typed.length && this.failure.length === 0; i++) {
      const at = typed[i]
      if (at >= 0 && at < this.macros.length) {
        this.takeMacro(this.macros[at])
      }
    }
  }

  /** Whether the function `node` is one of the signature probe's own. */
  isMacroPrototype(node: i32): boolean {
    return this.text(node, "name").startsWith(MACRO_PROTOTYPE)
  }

  /** Whether the function `node` is its parameters and nothing more: no attribute on it or on one of them. */
  isBarePrototype(node: i32): boolean {
    const children = this.inner(node)
    for (let i = 0; i < this.count(children); i++) {
      const child = this.doc.at(children, i)
      if (!this.kindIs(child, "ParmVarDecl") || this.count(this.inner(child)) > 0) {
        return false
      }
    }
    return true
  }

  /** Gives the function the signature probe read for `m` the macro's name, place and comment. */
  takeMacro(m: CMacro): void {
    const at = this.funcIndex.get(`${MACRO_PROTOTYPE}${m.name}`, -1)
    if (at < 0 || at >= this.funcs.length || this.funcs[at].noSymbol) {
      this.fail(`overrides: the signature of the macro \`${m.name}\` declares no plain function`, 1)
      return
    }
    const f = this.funcs[at]
    // Who may be null is a fact about memory, which only the header states.
    // A typedef of the header can carry it too, where the spelling does not show it.
    let claims =
      claimsMemory(this.returnSpelling(f)) || f.paramTypes.some(claimsMemory) || this.returnNonnull(f)
    for (const type of f.paramTypes) {
      claims = claims || this.resolve(type).nonnull
    }
    if (claims) {
      this.fail(`overrides: the signature of the macro \`${m.name}\` ${CLAIMS_MEMORY}`, 1)
      return
    }
    f.name = m.name
    f.isMacro = true
    f.inHeader = true
    f.line = m.line
    f.doc = this.docAbove(m.line)
    m.typed = true
    this.funcIndex.set(m.name, at)
  }

  /** The errors clang's diagnostics `err` place in the probe file, in order. */
  probeErrors(err: u8[]): ProbeError[] {
    const prefix = `${this.probePath()}:`
    const errors: ProbeError[] = []
    for (const e of splitByte(clangText(err), 10)) {
      const at = e.indexOf(": error: ")
      if (at >= 0 && e.startsWith(prefix)) {
        errors.push(new ProbeError(toI32(parseI64(e.slice(prefix.length))), e.slice(at + 9)))
      }
    }
    return errors
  }

  // ---- The companion (WP99 S9) ----

  /**
   * Gives a wrapper to each typed macro, each static function and each
   * WebAssembly host import the module may bind, and compiles them all. A
   * function clang refuses the wrapper of is reported as not bound; for a macro
   * the overrides file is at fault. The format strings are read first, since
   * they too decide what the module binds.
   */
  decideWrappers(): void {
    this.readFormats()
    const taken = new StringSet()
    for (const v of this.vars) {
      taken.add(v.name)
    }
    for (const e of this.enums) {
      for (const name of e.constNames) {
        taken.add(name)
      }
    }
    for (const r of this.records) {
      taken.add(r.className)
    }
    for (const f of this.funcs) {
      const hosted = f.importsModule && f.importsName
      if (f.why.length === 0 && f.importsModule !== f.importsName) {
        f.why = HALF_HOST_IMPORT
      } else if (f.why.length === 0 && hosted && f.variadic) {
        // No C wrapper can pass a `...` on, and a plain declaration would lose the import's module.
        f.why = "a WebAssembly host import with a `...`"
      }
      const callable = f.isMacro || ((f.isStaticBody || hosted) && this.isSelected(f) && isIdent(f.name))
      if (callable && !f.variadic && f.why.length === 0) {
        this.wrap(f, taken)
      }
    }
    // A pass that fails drops at least one function, so there is at most one a function and a last.
    const most = this.funcs.length
    let refused = this.failure.length === 0
    for (let pass = 0; pass <= most && refused; pass++) {
      refused = this.dropsWrapper()
    }
  }

  /**
   * Has the module call `f` through a wrapper, or says why it has none.
   * `taken` holds the header's names that are no function, macro or typedef.
   */
  wrap(f: CFunc, taken: StringSet): void {
    const result = this.returnSpelling(f)
    const spelled = isCSpelling(result, true) && !f.paramTypes.some((type) => !isCSpelling(type, true))
    f.noSymbol = false
    if (!spelled) {
      f.why = "its type has a spelling c-import does not copy into a C wrapper"
      return
    }
    f.wrapped = true
    // A macro's own name can be a libc function's (`#define write(x) ...`),
    // whose symbol a wrapper of that name would take over in the whole program.
    let suffix = "_import"
    if (f.isMacro) {
      suffix = "_macro"
    } else if (f.isStaticBody) {
      suffix = "_inline"
    }
    const base = `${f.name}${suffix}`
    let count = 0
    while (this.isWrapperTaken(underscored(base, count), taken)) {
      count += 1
    }
    f.symbol = underscored(base, count)
  }

  /** Whether the header or `taken` holds the wrapper name `symbol` already. */
  isWrapperTaken(symbol: string, taken: StringSet): boolean {
    return (
      this.funcIndex.has(symbol) ||
      this.macroIndex.has(symbol) ||
      this.typedefs.has(symbol) ||
      taken.has(symbol)
    )
  }

  /** The wrapper of `f` as the companion's text needs it. */
  wrapperOf(f: CFunc): string {
    return wrapperText(f.symbol, f.name, this.returnSpelling(f), f.paramTypes, f.isMacro)
  }

  /**
   * Compiles the companion with the wrappers of the functions `wrapped` holds
   * from `from` to `to`, and gives clang's errors, or null when it takes them.
   */
  refusedWrappers(wrapped: CFunc[], from: i32, to: i32): u8[] | null {
    const text = new StringBuilder()
    text.add(companionHead(this.headerAbs, this.defines))
    for (let i = from; i < to; i++) {
      if (i >= 0 && i < wrapped.length) {
        text.add(this.wrapperOf(wrapped[i]))
      }
    }
    // Through code generation: clang checks a callee's target features only
    // there. Without `-w`, which would silence the companion's own pragmas.
    const argv = this.plainArgs()
    argv.push("-S")
    argv.push("-emit-llvm")
    argv.push("-o")
    argv.push("/dev/null")
    argv.push("-fno-caret-diagnostics")
    argv.push("-ferror-limit=0")
    this.addSource(argv, this.probePath())
    const run = this.clang(argv, text.toText(), false)
    return this.failure.length > 0 || run.status === 0 ? null : run.err
  }

  /** Drops the wrapper of `f`, which clang refused with `why`. For a macro the overrides file is at fault. */
  dropWrapper(f: CFunc, why: string): void {
    if (f.isMacro) {
      this.fail(`overrides: the macro \`${f.name}\` does not fit its signature: ${why}`, 1)
      return
    }
    f.wrapped = false
    f.why = `a ${f.isStaticBody ? "static function" : "host import"} whose C wrapper clang does not compile`
  }

  /**
   * Drops the wrappers from `from` to `to` that clang refuses compiled alone,
   * and gives whether there were any. For an error clang reports at another
   * line, such as one in the body of the header's own function.
   */
  dropsApart(wrapped: CFunc[], from: i32, to: i32): boolean {
    const err: u8[] | null = from < to ? this.refusedWrappers(wrapped, from, to) : null
    if (err === null) {
      return false
    }
    if (to - from > 1) {
      const middle = from + ((to - from) >> 1)
      const before = this.dropsApart(wrapped, from, middle)
      return this.dropsApart(wrapped, middle, to) || before
    }
    if (from < 0 || from >= wrapped.length) {
      return false
    }
    const refused = wrapped[from]
    let why = clangText(err)
    const error = why.indexOf(": error: ")
    if (error >= 0) {
      why = why.slice(error + 9)
    }
    const nl = why.indexOf("\n")
    this.dropWrapper(refused, nl < 0 ? why : why.slice(0, nl))
    return true
  }

  /** Compiles every wrapper, and gives whether clang refused some, which it drops. */
  dropsWrapper(): boolean {
    const wrapped = this.funcs.filter((f) => f.wrapped)
    const err: u8[] | null = wrapped.length === 0 ? null : this.refusedWrappers(wrapped, 0, wrapped.length)
    if (err === null) {
      return false
    }
    const first = splitByte(companionHead(this.headerAbs, this.defines), 10).length
    let dropped = false
    for (const error of this.probeErrors(err)) {
      let owner: CFunc | null = null
      let start = first
      for (const f of wrapped) {
        if (start <= error.line) {
          owner = f
        }
        start += WRAPPER_LINES
      }
      if (owner !== null) {
        this.dropWrapper(owner, error.text)
        if (this.failure.length > 0) {
          return false
        }
        dropped = true
      }
    }
    // What clang refuses without a wrapper is not a wrapper's fault.
    if (!dropped && this.refusedWrappers(wrapped, 0, 0) === null) {
      dropped = this.dropsApart(wrapped, 0, wrapped.length)
    }
    if (!dropped && this.failure.length === 0) {
      this.fail(`clang refused the C wrappers:\n${clangText(err)}`, 1)
    }
    return dropped && this.failure.length === 0
  }

  /** Refuses an object that holds one key twice, which JSON readers settle differently. */
  refuseDuplicate(object: i32, where: string, quoted: boolean): boolean {
    const seen = new StringSet()
    for (let i = 0; i < this.doc.length(object); i++) {
      const key = this.doc.keyAt(object, i)
      if (seen.has(key)) {
        this.fail(`overrides: ${quoted ? `\`${where}\`` : where} holds the key "${key}" twice`, 1)
        return true
      }
      seen.add(key)
    }
    return false
  }

  readAllow(value: i32): void {
    if (this.doc.kind(value) !== CJ_ARRAY) {
      this.fail('overrides: "allow" must be an array of name globs', 1)
      return
    }
    this.hasAllow = true
    for (let i = 0; i < this.doc.length(value); i++) {
      const glob = this.doc.at(value, i)
      if (this.doc.kind(glob) !== CJ_STRING) {
        this.fail('overrides: "allow" must be an array of name globs', 1)
        return
      }
      this.allow.push(this.doc.string(glob))
    }
  }

  /** Whether parameter `param` of `f` is the count of a buffer in `named`, one `CountedBy` names. */
  isNamedCount(f: CFunc, param: i32, named: StringSet): boolean {
    for (let i = 0; i < f.paramNames.length && i < f.counts.length; i++) {
      if (f.counts[i] === param && named.has(f.paramNames[i])) {
        return true
      }
    }
    return false
  }

  // ---- The module ----

  /**
   * Why a declared function gets no `declare function` whatever the override
   * file says, or the empty string when it may get one.
   */
  whyUnbound(f: CFunc): string {
    if (!this.isSelected(f)) {
      return this.hasAllow ? '"allow" does not name it' : "declared in another header"
    }
    if (!isIdent(f.name)) {
      return "its name is not an ASCII identifier"
    }
    if (f.noSymbol) {
      return "static or inline"
    }
    const variadic = variadicWhy(f)
    return variadic.length > 0 ? variadic : f.why
  }

  /** Whether the function is one the module binds or reports. A macro the overrides type is, whatever `allow` names. */
  isSelected(f: CFunc): boolean {
    return f.isMacro || this.selected(f.name, f.inHeader)
  }

  /** Whether the function or variable `name` is one the module binds or reports. */
  selected(name: string, inHeader: boolean): boolean {
    return this.hasAllow ? this.allowed(name) : inHeader
  }

  /** Whether an `"allow"` glob names `name`. */
  allowed(name: string): boolean {
    for (const glob of this.allow) {
      if (globMatches(glob, name)) {
        return true
      }
    }
    return false
  }

  /** The declaration of `f`, or `!` and the reason it is not bound. */
  functionDecl(f: CFunc): string {
    if (!isIdent(f.name)) {
      return "!its name is not an ASCII identifier"
    }
    if (f.noSymbol) {
      return "!has no symbol to link (static or inline)"
    }
    const variadic = variadicWhy(f)
    if (variadic.length > 0) {
      return `!${variadic}`
    }
    if (f.why.length > 0) {
      return `!${f.why}`
    }
    if (f.handleWhy.length > 0) {
      return `!${f.handleWhy}`
    }
    this.lastTypes = []
    this.lastCounts = []
    this.lastElements = []
    const params = new StringBuilder()
    const counts = new StringSet()
    // A reserved name gains `_`, then `_1`, `_2`, ... until it is no other
    // parameter's name, so `int f(int in, int in_)` stays two parameters.
    // Every name is settled first: a `CountedBy` names a later parameter.
    const outNames: string[] = []
    for (let i = 0; i < f.paramNames.length && i < f.paramTypes.length; i++) {
      const name = f.paramNames[i]
      if (!isIdent(name)) {
        return `!parameter ${i + 1}'s name is not an ASCII identifier`
      }
      const base = nishName(name)
      let out = base
      let k = 0
      while (outNames.indexOf(out) >= 0 || (out !== name && f.paramNames.indexOf(out) >= 0)) {
        k += 1
        out = `${base}${k}`
      }
      outNames.push(out)
    }
    // A `u64` straight after its buffer is WP53's positional pair; any other
    // count is named by its buffer and keeps its own type. A named count the
    // function reads through a pointer is that pointer's out class, never
    // `| null`: the call loads the count from it, as the header says.
    const named = new StringSet()
    for (let i = 0; i < f.paramNames.length && i < f.paramTypes.length; i++) {
      const countAt = i < f.counts.length ? f.counts[i] : COUNT_NONE
      if (countAt >= 0 && countAt < f.paramTypes.length) {
        const count = this.resolve(f.paramTypes[countAt])
        if (countAt === i + 1 && count.pointers === 0 && count.scalar === "u64") {
          counts.add(f.paramNames[countAt])
        } else {
          named.add(f.paramNames[i])
        }
      }
    }
    for (let i = 0; i < f.paramNames.length && i < f.paramTypes.length; i++) {
      const name = f.paramNames[i]
      const countAt = i < f.counts.length ? f.counts[i] : COUNT_NONE
      let type = ""
      let elements = ""
      if (countAt >= 0 && countAt < outNames.length) {
        const countName = outNames[countAt]
        const buffer = this.resolve(f.paramTypes[i])
        const element = bufferElement(buffer)
        elements = buffer.constBase ? `readonly ${element}[]` : `${element}[]`
        type = elements
        if (named.has(name)) {
          type = `CountedBy<${elements}, "${this.word(countName, WordKind.Ident)}">`
        }
      } else if (counts.has(name)) {
        type = "u64"
      } else {
        const written = countAt === COUNT_OUT || this.isNamedCount(f, i, named)
        type = this.paramType(this.resolve(f.paramTypes[i]), written)
      }
      if (type.startsWith("!")) {
        return `!parameter \`${name}\` is ${type.slice(1)}`
      }
      type = formatType(f, i, type)
      if (i > 0) {
        params.add(", ")
      }
      const shown = i >= 0 && i < outNames.length ? outNames[i] : name
      this.lastTypes.push(type)
      this.lastCounts.push(countAt)
      this.lastElements.push(elements)
      params.add(`${this.word(shown, WordKind.Ident)}: ${type}`)
    }
    if (f.variadic) {
      params.add(`, ...${restName(outNames)}: CVarArg[]`)
    }
    const ret = this.functionReturn(f)
    if (ret.startsWith("!")) {
      return `!returns ${ret.slice(1)}`
    }
    this.lastNames = outNames
    this.lastReturn = ret
    return `${f.ownedNote}declare function ${this.word(f.symbol, WordKind.Ident)}(${params.toText()}): ${ret}`
  }

  /**
   * Whether the header says more of `f`'s memory than the module assumes of an
   * unannotated function: who frees it, what it counts, a NUL it ends in, a
   * result that is never `NULL` or a parameter that may be. What only repeats
   * the default (`_Nullable` on a result, `_Nonnull` on a parameter) is no claim.
   */
  statesMemory(f: CFunc): boolean {
    return (
      f.own.returns.length > 0 ||
      f.own.takes.length > 0 ||
      f.stringResult ||
      f.returnsNonNull ||
      f.counts.some((count) => count !== COUNT_NONE) ||
      this.returnNonnull(f) ||
      this.takesNull(f) ||
      this.statesTag(f)
    )
  }

  /**
   * Whether a union whose tag the header names can be reached from `f`'s result
   * or a parameter. The module reads the member the tag says is live, so the
   * function that fills the union has to agree with the header about it.
   */
  statesTag(f: CFunc): boolean {
    const seen: boolean[] = this.records.map((_) => false)
    const self = this
    return (
      this.reachesTag(this.resolve(this.returnSpelling(f)), seen) ||
      f.paramTypes.some((spelling) => self.reachesTag(self.resolve(spelling), seen))
    )
  }

  /** Whether a value of type `t`, or what it points to, holds such a union. */
  reachesTag(t: CType, seen: boolean[]): boolean {
    return t.base === BASE_RECORD && this.recordHasTag(this.recordOf(t.tag), seen)
  }

  /** `reachesTag` of the record `index`, each asked once. */
  recordHasTag(index: i32, seen: boolean[]): boolean {
    if (index < 0 || index >= this.records.length || index >= seen.length || seen[index]) {
      return false
    }
    seen[index] = true
    const r = this.records[index]
    const self = this
    return (
      r.tagMembers.length > 0 ||
      r.tagField.length > 0 ||
      r.unnamed.some((inner) => self.recordHasTag(inner, seen)) ||
      r.fieldRecords.some((inner) => self.recordHasTag(inner, seen)) ||
      r.fieldTypes.some((spelling) => self.reachesTag(self.resolve(spelling), seen))
    )
  }

  /** Whether a parameter of `f` is marked `_Nullable`. */
  takesNull(f: CFunc): boolean {
    const self = this
    return f.paramTypes.some((spelling) => self.resolve(spelling).nullable)
  }

  /** The functions the module binds on the word of their headers. One whose body is in the header is its own evidence. */
  memoryClaims(): MemoryClaim[] {
    const claims: MemoryClaim[] = []
    for (const f of this.funcs) {
      const bound = f.wrapped || this.whyUnbound(f).length === 0
      if (bound && !f.isMacro && !f.isStaticBody && this.statesMemory(f)) {
        claims.push(new MemoryClaim(f.name, f.files))
      }
    }
    return claims
  }

  /** Whether `f`'s result type is marked `_Nonnull`, as spelled or through a typedef. */
  returnNonnull(f: CFunc): boolean {
    const spelling = this.returnSpelling(f)
    return spelling.indexOf("(") < 0 && this.resolve(spelling).nonnull
  }

  /** The Nish type of `f`'s result, read from the part of its type before its parameter list. */
  functionReturn(f: CFunc): string {
    // `int (*f(void))[4]` is spelled `int (*(void))[4]`: what precedes the
    // parameter list is not the whole result, which is a pointer to an array.
    if (trimSpaces(f.qualType).endsWith("]")) {
      return "!a pointer to an array"
    }
    const spelling = this.returnSpelling(f)
    if (spelling.indexOf("(") >= 0) {
      return "!a function pointer"
    }
    return this.returnType(this.resolve(spelling), f)
  }

  /** The spelling of `f`'s result type: its function type before the parameter list. */
  returnSpelling(f: CFunc): string {
    let depth = 0
    let open = -1
    for (let i = f.qualType.length - 1; i >= 0 && open < 0; i--) {
      const c = f.qualType.charCodeAt(i)
      if (c === 41) {
        depth++
      } else if (c === 40) {
        depth--
        if (depth === 0) {
          open = i
        }
      }
    }
    return trimSpaces(f.qualType.slice(0, open < 0 ? 0 : open))
  }

  /** Writes the `declare class` of record `index` after the classes it embeds. */
  emitClass(index: i32, out: StringBuilder, done: StringSet): void {
    if (index < 0 || index >= this.records.length) {
      return
    }
    const r = this.records[index]
    if (done.has(r.key) || !this.fits(index)) {
      return
    }
    done.add(r.key)
    const fields: string[] = []
    const form = r.form
    const placed = form !== null && form.placed
    for (const m of r.members) {
      if (m.left.length > 0) {
        continue
      }
      const tagged = m.tagged
      if (tagged !== null) {
        const type = this.emitTagged(r, m, tagged, out, done)
        fields.push(`  ${this.word(m.name, WordKind.Ident)}: ${this.atPlace(m, type, placed)}\n`)
        continue
      }
      const t = this.resolve(m.type)
      if (t.base === BASE_RECORD && t.pointers === 0) {
        this.emitClass(this.recordOf(t.tag), out, done)
      }
      fields.push(`  ${this.word(m.name, WordKind.Ident)}: ${this.placedType(m, t, placed)}\n`)
    }
    const markers = form === null || form.markers.length === 0 ? "" : ` implements ${form.markers.join(", ")}`
    out.add(
      `${this.docComment(this.recordDoc(r))}declare class ${this.word(r.className, WordKind.Ident)}${markers} {\n`
    )
    for (const fieldsItem of fields) {
      out.add(fieldsItem)
    }
    out.add("}\n\n")
  }

  /**
   * Writes what stands for the tagged union `m` of `r`, an enum of the values
   * its tag takes and an interface for each, and answers the union of them.
   */
  emitTagged(r: CRecord, m: CMember, tagged: CTagged, out: StringBuilder, done: StringSet): string {
    const tag = this.word(tagged.field, WordKind.Ident)
    const name = this.word(this.unusedClassName(`${r.className}_${m.name}_tag`), WordKind.Ident)
    const names: string[] = []
    const values = new StringBuilder()
    const variants = new StringBuilder()
    for (const v of tagged.variants) {
      const value = this.word(v.value, WordKind.Ident)
      const member = this.word(v.member.name, WordKind.Ident)
      const variant = this.word(this.unusedClassName(`${r.className}_${v.value}`), WordKind.Ident)
      const t = this.resolve(v.member.type)
      // Asked of every member, since it notes a plain `char` for the module's header.
      const plain = this.fieldType(t)
      let type = v.type
      if (t.pointers > 0 || t.base === BASE_FNPTR || t.base === BASE_ARRAY) {
        // An interface of the program holds no C pointer and no C array.
        type = this.word(this.unusedClassName(`${r.className}_${v.value}_${v.member.name}`), WordKind.Ident)
        out.add(`declare class ${type} {\n  value: ${plain}\n}\n\n`)
      } else if (t.base === BASE_RECORD) {
        this.emitClass(this.recordOf(t.tag), out, done)
      }
      names.push(variant)
      values.add(`  ${value} = ${this.word(`${v.code}`, WordKind.Integer)},\n`)
      variants.add(`interface ${variant} {\n  readonly ${tag}: ${name}.${value}\n  ${member}: ${type}\n}\n\n`)
    }
    out.add(`enum ${name} {\n${values.toText()}}\n\n`)
    out.add(variants.toText())
    return names.join(" | ")
  }

  /** The type of member `m`, declared with `t`, with its bits and, when `placed`, its offset. */
  placedType(m: CMember, t: CType, placed: boolean): string {
    if (m.bits > 0) {
      const bits = `CBits<${this.bitfieldType(t)}, ${this.word(`${m.bits}`, WordKind.Integer)}`
      return placed ? `${bits}, ${this.word(`${m.offset * 8 + m.bit}`, WordKind.Integer)}>` : `${bits}>`
    }
    return this.atPlace(m, this.fieldType(t), placed)
  }

  /** `type`, with the offset of the member `m` when `placed`. */
  atPlace(m: CMember, type: string, placed: boolean): string {
    return placed ? `CAt<${type}, ${this.word(`${m.offset}`, WordKind.Integer)}>` : type
  }

  /**
   * Why the constant or variable `name` cannot be declared: a reserved word, or
   * a name the module already gives to an earlier declaration. Empty when it
   * can, and then the name is claimed for `claimant`.
   */
  claimName(name: string, names: StringMap, owners: string[], claimant: string): string {
    if (isNameReserved(name)) {
      return "a word Nish reserves"
    }
    if (isOutName(name)) {
      return "the name of an out class the module may declare"
    }
    if (isTopReserved(name)) {
      return "the name of a type every Nish module has"
    }
    const owner = names.get(name, -1)
    if (owner >= 0 && owner < owners.length) {
      return `the module already gives \`${name}\` to ${owners[owner]}`
    }
    names.set(name, owners.length)
    owners.push(claimant)
    return ""
  }

  /**
   * The type of an enumerator: the enum's own scalar, from the same
   * decision as `enumType`, or empty when the enum has none.
   */
  enumConstType(e: CEnum): string {
    const t = this.enumScalar(e)
    if (t.pointers > 0 || (t.base !== BASE_SCALAR && t.base !== BASE_CHAR)) {
      return ""
    }
    const scalar = this.valueType(t)
    return scalar === "boolean" ? "" : scalar
  }

  /**
   * Settles which structs keep their names, before any `fits` decides a
   * class from them, so a pointer to a struct that loses its name is a
   * `CPtr` everywhere. Needs `allow` read, since the functions it selects
   * claim names first.
   */
  decideNames(): void {
    if (this.namesDecided) {
      return
    }
    this.namesDecided = true
    const candidates = this.fnNames
    for (const f of this.funcs) {
      if (this.isSelected(f) && !f.noSymbol && !isTopReserved(f.name)) {
        candidates.add(f.symbol)
      }
    }
    for (const r of this.records) {
      if (!r.inHeader || !r.complete || r.className.length === 0 || r.nameless || r.nameClash.length > 0) {
        continue
      }
      r.nameClash = this.classNameWhy(r)
      if (r.nameClash.length === 0) {
        this.classNames.add(r.className)
      }
    }
    this.decideNameless()
    // A class decided before now saw the old names: decide it again.
    for (const recordsItem of this.records) {
      recordsItem.fit = FIT_UNKNOWN
      recordsItem.why = ""
      recordsItem.byValueWhy = ""
      recordsItem.holdsPointer = false
      recordsItem.hollow = false
      for (const m of recordsItem.members) {
        m.left = ""
        m.tagged = null
      }
    }
  }

  /**
   * Gives each nameless struct a class name nothing else in the header has.
   * The generator made the name up, so it is the one to change.
   */
  decideNameless(): void {
    const taken = new StringSet()
    this.takenNames = taken
    for (const r of this.records) {
      if (!r.nameless) {
        taken.add(r.className)
      }
    }
    for (const e of this.enums) {
      for (const name of e.constNames) {
        taken.add(name)
      }
    }
    for (const m of this.macros) {
      taken.add(m.name)
    }
    for (const v of this.vars) {
      taken.add(v.name)
    }
    for (const r of this.records) {
      if (!r.nameless || !r.inHeader || r.className.length === 0) {
        continue
      }
      r.className = this.unusedClassName(r.className)
      r.nameClash = isIdent(r.className) ? "" : this.classNameWhy(r)
    }
  }

  /** Why no class can take struct `r`'s name, or empty. */
  classNameWhy(r: CRecord): string {
    return this.nameWhy(r.className)
  }

  /** Why no class can be called `name`, or empty. */
  nameWhy(name: string): string {
    if (!isIdent(name)) {
      return "its name is not an ASCII identifier"
    }
    if (isClassReserved(name)) {
      return `its name \`${name}\` is a word or type Nish reserves`
    }
    if (this.fnNames.has(name)) {
      return `the module gives \`${name}\` to the function \`${name}\``
    }
    return this.classNames.has(name) ? `the module already gives \`${name}\` to another struct` : ""
  }

  /**
   * `base`, made longer until nothing in the header or the module has it, and
   * then claimed. Every name that starts with `nish_` is the runtime's, however
   * long, so one made from a struct called that starts with `_` instead.
   */
  unusedClassName(base: string): string {
    const name = base.startsWith("nish_") ? `_${base}` : base
    if (isIdent(name) && (this.takenNames.has(name) || this.nameWhy(name).length > 0)) {
      return this.unusedClassName(`${name}_`)
    }
    this.classNames.add(name)
    return name
  }

  /** Notes that struct `index` stays a `CPtr`, with the first reason found. */
  keepCPtr(index: i32, why: string): void {
    if (index >= 0 && index < this.records.length && this.records[index].opaqueWhy.length === 0) {
      this.records[index].opaqueWhy = why
    }
  }

  /** The struct a pointer of type `t` points to, or -1. */
  pointee(t: CType): i32 {
    return t.base === BASE_RECORD && t.pointers > 0 ? this.recordOf(t.tag) : -1
  }

  /** Keeps what the field `m` of `r` points to a `CPtr`, and marks it in `named`. */
  keepFieldCPtr(named: boolean[], r: CRecord, m: CMember): void {
    const index = this.pointee(this.resolve(m.type))
    if (index >= 0 && index < named.length) {
      named[index] = true
    }
    this.keepCPtr(
      index,
      `the field \`${m.name}\` of \`${r.key}\` points to it, and a field holds only a \`CPtr\``
    )
  }

  /**
   * Decides which incomplete structs of the header become an opaque
   * `declare class`: one that a bound function returns by single pointer,
   * that no bound function reaches through a pointer to a pointer (an
   * `OutPtr` or `CPtr` holds that, and gives back a `CPtr`), that no owned
   * result returns (freed by handle, a `CPtr`), and that no class's field
   * points to (a field holds only a `CPtr`). Any of those would hand the
   * caller a `CPtr` where the class is wanted, so the struct stays a `CPtr`.
   */
  decideOpaque(): void {
    if (this.opaqueDecided) {
      return
    }
    this.opaqueDecided = true
    this.decideNames()
    this.decideHandles()
    const returned: boolean[] = []
    const named: boolean[] = []
    for (let i = 0; i < this.records.length; i++) {
      returned.push(false)
      named.push(false)
    }
    for (const f of this.funcs) {
      if (!this.isSelected(f) || isTopReserved(f.name)) {
        continue
      }
      const decl = this.functionDecl(f)
      this.pendingOut = []
      if (decl.startsWith("!")) {
        continue
      }
      for (let j = 0; j < f.paramNames.length && j < f.paramTypes.length; j++) {
        if (j < f.counts.length && f.counts[j] >= 0) {
          continue
        }
        const t = this.resolve(f.paramTypes[j])
        const at = this.pointee(t)
        if (at >= 0 && at < named.length) {
          named[at] = true
        }
        if (t.pointers >= 2) {
          this.keepCPtr(
            this.pointee(t),
            `\`${f.name}\` takes a pointer to a pointer to it, which only a \`CPtr\` can stand for`
          )
        }
      }
      const spelling = this.returnSpelling(f)
      const t = spelling.indexOf("(") >= 0 ? new CType() : this.resolve(spelling)
      const index = this.pointee(t)
      if (index >= 0 && index < named.length) {
        named[index] = true
      }
      if (t.pointers >= 2) {
        this.keepCPtr(
          index,
          `\`${f.name}\` returns a pointer to a pointer to it, which only a \`CPtr\` can stand for`
        )
      } else if (f.own.returns.length > 0) {
        this.keepCPtr(index, `\`${f.name}\` returns it owned, and an owned result is a \`CPtr\``)
      } else if (index >= 0 && index < returned.length) {
        returned[index] = true
      }
    }
    for (const v of this.vars) {
      if (
        !this.selected(v.name, v.inHeader) ||
        isTopReserved(v.name) ||
        this.variableDecl(v).startsWith("!")
      ) {
        continue
      }
      const t = this.resolve(v.qualType)
      const index = this.pointee(t)
      if (index >= 0 && index < this.records.length && this.records[index].className === v.name) {
        // A class of its own would take the variable's name.
        continue
      }
      if (t.pointers >= 2) {
        this.keepCPtr(
          index,
          `\`${v.name}\` is a pointer to a pointer to it, which only a \`CPtr\` can stand for`
        )
      } else if (index >= 0 && index < named.length && index < returned.length) {
        named[index] = true
        returned[index] = true
      }
    }
    for (let i = 0; i < this.records.length; i++) {
      const r = this.records[i]
      if (!r.inHeader || !r.complete || !this.fits(i)) {
        continue
      }
      for (const m of r.members) {
        const tagged = m.tagged
        if (m.left.length === 0) {
          this.keepFieldCPtr(named, r, m)
        }
        if (tagged !== null) {
          for (const v of tagged.variants) {
            this.keepFieldCPtr(named, r, v.member)
          }
        }
      }
    }
    for (let i = 0; i < this.records.length && i < named.length && i < returned.length; i++) {
      const r = this.records[i]
      if (
        !named[i] ||
        !r.declaredInHeader ||
        r.complete ||
        r.isUnion ||
        r.handle >= 0 ||
        r.className.length === 0 ||
        r.nameClash.length > 0
      ) {
        // Only an incomplete struct of the header that the module names is reported.
        r.opaqueWhy = ""
        continue
      }
      if (r.opaqueWhy.length > 0) {
        continue
      }
      if (!returned[i]) {
        r.opaqueWhy =
          "no function the module binds returns it, so the module could make no value of a class for it"
        continue
      }
      r.opaqueWhy = this.classNameWhy(r)
      if (r.opaqueWhy.length === 0) {
        this.classNames.add(r.className)
        r.opaque = true
      }
    }
  }

  // ---- Handle classes ----

  /** The struct `f`'s parameter `at` is a single pointer to, or -1. */
  paramRecord(f: CFunc, at: i32): i32 {
    if (at < 0 || at >= f.paramTypes.length) {
      return -1
    }
    const t = this.resolve(f.paramTypes[at])
    return t.pointers === 1 ? this.pointee(t) : -1
  }

  /** The handle class of the struct `f`'s parameter `at` points to, or -1. */
  paramHandle(f: CFunc, at: i32): i32 {
    const index = this.paramRecord(f, at)
    return index >= 0 && index < this.records.length ? this.records[index].handle : -1
  }

  /** The struct an owned result of `f` is a single pointer to, or -1. */
  ownedRecord(f: CFunc): i32 {
    const spelling = this.returnSpelling(f)
    if (spelling.indexOf("(") >= 0) {
      return -1
    }
    const t = this.resolve(spelling)
    return t.pointers === 1 ? this.pointee(t) : -1
  }

  /**
   * The functions the module binds that free a `resource` and do nothing else
   * with it: one parameter, marked `ownership_takes(resource, 1)`, and no owned
   * result, which a dispose would drop. `record` is the struct it must point to
   * (a `void *` points to any), or -1 for any type.
   */
  freersOf(resource: string, record: i32): CFunc[] {
    const found: CFunc[] = []
    for (const f of this.funcs) {
      const frees = f.own.frees(resource, 0) && f.own.returns.length === 0 && f.paramTypes.length === 1
      if (frees && this.whyNotDeclared(f).length === 0) {
        const t = this.resolve(f.paramTypes[0])
        if (record < 0 || this.paramRecord(f, 0) === record || (t.pointers === 1 && t.base === BASE_VOID)) {
          found.push(f)
        }
      }
    }
    return found
  }

  /**
   * Makes a handle class for each struct a bound function returns owned, as
   * the header's `ownership_returns` says, and gives it the bound functions
   * that take the struct as its methods. Runs once every name is settled and
   * before any type is written, since a struct with a handle class is a
   * `CPtr` in every declaration.
   */
  decideHandles(): void {
    if (this.ownMarks.length === 0) {
      return
    }
    for (const f of this.funcs) {
      if (f.own.returns.length > 0 && this.whyNotDeclared(f).length === 0) {
        const record = this.ownedRecord(f)
        if (record >= 0 && record < this.records.length) {
          f.handleWhy = this.makeHandle(f, record)
        }
      }
    }
    // Every handle is known now, and with it each function a class keeps.
    for (const f of this.funcs) {
      if (f.own.returns.length > 0 && !f.handled && this.whyNotDeclared(f).length === 0) {
        this.noteOwned(f)
      }
    }
    for (const f of this.funcs) {
      if (!f.handled && this.whyNotDeclared(f).length === 0) {
        f.handleWhy = this.handleUse(f)
      }
    }
    // A class decided before now saw the struct without its handle: decide it again.
    for (const r of this.records) {
      r.fit = FIT_UNKNOWN
      r.why = ""
    }
  }

  /**
   * Writes the comment on an owned result that no struct names a class for, or
   * says why it is not bound: the function that frees it belongs to a class.
   */
  noteOwned(f: CFunc): void {
    const free = new StringBuilder()
    let kept = ""
    let misfit = ""
    for (const freer of this.freersOf(f.own.returns, -1)) {
      if (this.isKept(freer)) {
        kept = this.keepsFreer(freer)
        continue
      }
      // The result is a `CPtr`, which a `string` or an out class does not take.
      const taken =
        freer.paramTypes.length > 0 ? this.paramType(this.resolve(freer.paramTypes[0]), false) : "CPtr"
      if (taken !== "CPtr" && taken !== "CPtr | null") {
        misfit = this.word(freer.symbol, WordKind.Ident)
        continue
      }
      free.add(`${free.isEmpty() ? "" : " or "}${this.word(freer.symbol, WordKind.Ident)}`)
    }
    if (free.isEmpty() && kept.length > 0) {
      f.handleWhy = kept
      return
    }
    if (free.isEmpty() && misfit.length > 0) {
      f.ownedNote = `// The result is owned: ${misfit} frees it and does not take a \`CPtr\`, so declare it again by hand.\n`
      return
    }
    f.ownedNote = free.isEmpty()
      ? "// The result is owned, and nothing the module binds is marked as freeing it.\n"
      : `// The result is owned: free it with ${free.toText()}.\n`
  }

  /** Whether a handle class keeps `f` from the module's callers: it calls `f` itself, or `f` could free what it holds. */
  isKept(f: CFunc): boolean {
    // A method is as far out of reach as a free, whichever is decided first.
    return f.handled || this.firstHandle(f) >= 0 || this.endsHandle(f) >= 0
  }

  keepsFreer(freer: CFunc): string {
    return `returns an owned pointer, and the module keeps \`${freer.name}\` for a handle class`
  }

  /**
   * The handle class whose pointer `f` could take away through a parameter of
   * no struct's type (a `void *`), or -1. The class would free it again.
   */
  endsHandle(f: CFunc): i32 {
    for (const take of f.own.takes) {
      if (this.paramRecord(f, take.at) < 0) {
        const ended = this.handles.findIndex((handle) => handle.resource === take.resource)
        if (ended >= 0) {
          return ended
        }
      }
    }
    return -1
  }

  /** Makes the handle class of struct `index` from its maker `f`, or says why it cannot. */
  makeHandle(f: CFunc, index: i32): string {
    if (index < 0 || index >= this.records.length) {
      return "returns a struct the header does not name"
    }
    const r = this.records[index]
    if (r.handle >= 0 && r.handle < this.handles.length) {
      const first = this.handles[r.handle]
      return `\`${first.maker.name}\` already makes the handle class \`${first.name}\`, which has one constructor`
    }
    const resource = f.own.returns
    const freers = this.freersOf(resource, index)
    if (freers.length === 0) {
      return `returns an owned pointer, and no function the module binds is marked \`ownership_takes(${resource}, 1)\` with that pointer alone`
    }
    if (freers.length > 1) {
      return `returns an owned pointer that \`${freers[0].name}\` and \`${freers[1].name}\` both free, and a handle has one; "allow" picks it`
    }
    const clash = this.handleNameWhy(r)
    if (clash.length > 0) {
      return `returns an owned pointer, which needs a handle class: ${clash}`
    }
    const maker = this.handleCall(f, -1)
    if (maker.why.length > 0) {
      return `makes a handle, but ${maker.why}`
    }
    this.classNames.add(r.className)
    const free = freers[0]
    const handle = new HandleClass(
      this.word(r.className, WordKind.Ident),
      maker,
      this.word(free.symbol, WordKind.Ident)
    )
    handle.resource = resource
    handle.freeName = free.name
    handle.doc = this.docComment(this.recordDoc(r))
    handle.nullable = maker.result !== "CPtr"
    r.handle = this.handles.length
    this.handles.push(handle)
    f.handled = true
    free.handled = true
    return ""
  }

  /** Why struct `r`'s name cannot be its handle class, or empty. */
  handleNameWhy(r: CRecord): string {
    if (r.nameClash.length > 0) {
      return r.nameClash
    }
    if (r.inHeader && r.complete && r.className.length > 0) {
      // `decideNames` gave it the name.
      return ""
    }
    return this.classNameWhy(r)
  }

  /**
   * Why the macro `f` is not bound: its text names a function that takes a
   * handle's pointer, whichever one the class calls and whatever resource its
   * mark names. Empty when it names none.
   */
  macroFreer(f: CFunc): string {
    const m = f.isMacro ? this.macroIndex.get(f.name, -1) : -1
    if (m < 0 || m >= this.macros.length) {
      return ""
    }
    const body = this.macros[m].body
    for (const taker of this.funcs) {
      const taken = taker.own.takes.length > 0 && holdsWord(body, taker.name) ? this.takenHandle(taker) : ""
      if (taken.length > 0) {
        return `its text names \`${taker.name}\`, which takes the pointer the handle class \`${taken}\` frees`
      }
    }
    return ""
  }

  /** The handle class whose pointer a mark of `taker` moves, by the mark's resource or its parameter's struct, or empty. */
  takenHandle(taker: CFunc): string {
    for (const handle of this.handles) {
      if (taker.own.takesA(handle.resource)) {
        return handle.name
      }
    }
    for (const take of taker.own.takes) {
      const at = this.paramHandle(taker, take.at)
      if (at >= 0 && at < this.handles.length) {
        return this.handles[at].name
      }
    }
    return ""
  }

  /**
   * Gives `f` to the handle class of the first handle it takes, as a method,
   * or says why it is not bound. Empty too for a function that takes none.
   */
  handleUse(f: CFunc): string {
    const named = this.macroFreer(f)
    if (named.length > 0) {
      return named
    }
    const self = this.firstHandle(f)
    const owner = this.paramHandle(f, self)
    if (owner < 0 || owner >= this.handles.length) {
      const ended = this.endsHandle(f)
      return ended >= 0 && ended < this.handles.length
        ? `takes the pointer the handle class \`${this.handles[ended].name}\` frees`
        : ""
    }
    const handle = this.handles[owner]
    if (isHandleMember(f.name)) {
      return `the handle class \`${handle.name}\` has a member \`${f.name}\` of its own`
    }
    const call = this.handleCall(f, self)
    if (call.why.length > 0) {
      return `takes the handle \`${handle.name}\`, but ${call.why}`
    }
    handle.methods.push(call)
    f.handled = true
    return ""
  }

  /** The first parameter of `f` that points to a struct with a handle class, or -1. */
  firstHandle(f: CFunc): i32 {
    let at = 0
    while (at < f.paramTypes.length && this.paramHandle(f, at) < 0) {
      at++
    }
    return at < f.paramTypes.length ? at : -1
  }

  /**
   * The call a handle class makes of `f`, or its `why` when no method or
   * constructor can make it. `self` is the parameter the class's own pointer
   * goes to, or -1 for the constructor.
   */
  handleCall(f: CFunc, self: i32): HandleCall {
    const call = new HandleCall()
    const decl = this.functionDecl(f)
    this.pendingOut = []
    this.pendingLayout = false
    if (decl.startsWith("!")) {
      call.why = decl.slice(1)
      return call
    }
    if (f.variadic) {
      call.why = "it is variadic, and a method cannot pass C's `...` on"
      return call
    }
    call.name = this.word(f.name, WordKind.Ident)
    call.symbol = this.word(f.symbol, WordKind.Ident)
    call.result = this.lastReturn
    call.doc = indented(this.docComment(f.doc))
    const { lastNames: names, lastTypes: types, lastElements: elements, lastCounts: counters } = this
    let nullables = 0
    if (self < 0 && types.indexOf("string | null") >= 0) {
      call.why = "one of its strings may be null, which a constructor cannot check for"
      return call
    }
    for (let i = 0; i < names.length && i < types.length; i++) {
      const param = new HandleParam()
      param.name = names[i]
      param.type = types[i]
      const shown = `its parameter \`${names[i]}\``
      const counted = counters.indexOf(i)
      const handle = this.paramHandle(f, i)
      if (f.own.moves(i)) {
        call.why = `${shown} is marked as taken, and only the \`[Symbol.dispose]\` of a handle gives its pointer away`
      } else if (i === self) {
        param.kind = HANDLE_SELF
        param.nullable = handle >= 0 && handle < this.handles.length && this.handles[handle].nullable
      } else if (handle >= 0 && self < 0) {
        call.why = `${shown} is a handle, which the new one could outlive`
      } else if (handle >= 0 && handle < this.handles.length) {
        param.kind = HANDLE_LENT
        param.type = this.handles[handle].name
        param.nullable = this.handles[handle].nullable
      } else if (timesCounted(counters, i) > 1) {
        call.why = `${shown} counts two buffers, and a method passes one's length`
      } else if (counted >= 0) {
        param.kind = HANDLE_COUNT
        param.buffer = counted
        if (param.type !== "u32" && param.type !== "u64") {
          call.why = `${shown} counts a buffer as a \`${param.type}\`, and a length is passed as a \`u32\` or \`u64\``
        }
      } else if (i < elements.length && elements[i].length > 0) {
        param.kind = HANDLE_BUFFER
        param.type = elements[i]
      } else if (param.type === "string") {
        param.kind = HANDLE_STRING
      } else if (param.type === "string | null") {
        param.kind = HANDLE_NULL_STRING
        nullables++
      } else if (!isHandleScalar(param.type)) {
        call.why = `${shown} is of type \`${param.type}\`, which no method of an exported class can take`
      }
      if (call.why.length > 0) {
        return call
      }
      call.params.push(param)
    }
    if (nullables > 1) {
      call.why = "two of its strings may be null, and a method can check for one"
    } else if (
      self >= 0 &&
      call.result !== "void" &&
      call.result !== "string" &&
      call.result !== "string | null" &&
      !isHandleScalar(call.result)
    ) {
      call.why = `its result is of type \`${call.result}\`, which no method can give back`
    }
    return call
  }

  /** Whether a function or a class of the module is called `name`. */
  isNameBound(name: string): boolean {
    return this.fnNames.has(name) || this.classNames.has(name)
  }

  /** Writes the handle classes to `out`, with the import their guards need, and claims their names. */
  emitHandles(out: StringBuilder, names: StringMap, owners: string[]): void {
    let count = 0
    while (this.isNameBound(underscored("misuse", count))) {
      count += 1
    }
    const misuse = underscored("misuse", count)
    const classes = new StringBuilder()
    let guarded = false
    for (const handle of this.handles) {
      classes.add(handleText(handle, misuse))
      guarded = guarded || needsMisuse(handle)
      names.set(handle.name, owners.length)
      owners.push(`the handle class \`${handle.name}\``)
    }
    if (guarded) {
      out.add(`import { ${misuse === "misuse" ? "" : "misuse as "}${misuse} } from "nish:panic"\n\n`)
      names.set(misuse, owners.length)
      owners.push("the import of `misuse`")
    }
    out.add(classes.toText())
  }

  /** The lines every generated module opens with: what it is from, and for which target. */
  headText(args: CImportArgs): string {
    const head = new StringBuilder()
    head.add(
      `${C_IMPORT_MARKER} from ${this.word(args.header, WordKind.Comment)}. Do not edit; regenerate it.\n`
    )
    head.add(`// Target: ${this.word(this.triple, WordKind.Comment)}\n`)
    head.add(`${DATA_MODEL_LINE}${dataModelOf(this.triple)}\n`)
    return head.toText()
  }

  /** The comment line that names the C or C++ file the module calls. */
  companionText(args: CImportArgs): string {
    const companion = this.word(basename(companionPath(args.out, args.cxx)), WordKind.Comment)
    return `// Companion: ${companion}, which defines functions this module declares. List it in nish.link.sources.\n`
  }

  /** The command that writes the module again, as a comment line. */
  regenerateText(args: CImportArgs): string {
    const regenerate = new StringBuilder()
    regenerate.add(`${CLI} c-import ${shellWord(args.header)}`)
    if (args.overrides.length > 0) {
      regenerate.add(` --overrides ${shellWord(args.overrides)}`)
    }
    regenerate.add(args.repeated)
    regenerate.add(` --target ${this.triple} -o ${shellWord(basename(args.out))}`)
    return `// Regenerate: ${this.word(regenerate.toText(), WordKind.Comment)}\n\n`
  }

  /**
   * Adds a constant to `consts` for each enumerator and macro that has one and
   * whose name is free in `names`, and the others to `report`. Gives whether
   * any took a plain `char` for this target's.
   */
  emitConsts(
    names: StringMap,
    owners: string[],
    consts: StringBuilder,
    report: string[],
    reportLines: i64[]
  ): boolean {
    let plainChar = false
    for (const e of this.enums) {
      this.sawPlainChar = false
      const type = e.inHeader ? this.enumConstType(e) : ""
      const charTyped = this.sawPlainChar
      for (
        let j = 0;
        e.inHeader && j < e.constNames.length && j < e.constValues.length && j < e.constLines.length;
        j++
      ) {
        const name = e.constNames[j]
        let why = j < e.constWhys.length ? e.constWhys[j] : ""
        if (why.length === 0 && !isIdent(name)) {
          why = "its name is not an ASCII identifier"
        }
        if (why.length === 0) {
          why =
            type.length > 0
              ? this.claimName(name, names, owners, "an earlier constant")
              : `an enumerator of ${this.enumScalar(e).reason.length > 0 ? this.enumScalar(e).reason : "a type that has no Nish scalar"}`
        }
        if (why.length > 0) {
          report.push(reportLine(name, why))
          reportLines.push(e.constLines[j])
        } else {
          plainChar = plainChar || charTyped || this.charConsts.has(name)
          consts.add(
            `${this.docComment(j < e.constDocs.length ? e.constDocs[j] : "")}export const ${this.word(name, WordKind.Ident)}: ${this.word(type, WordKind.Ident)} = ${this.word(`${e.constValues[j]}`, WordKind.Integer)}\n`
          )
        }
      }
    }
    for (const m of this.macros) {
      if (m.typed) {
        continue
      }
      if (m.why.length > 0 && m.body === m.name && names.get(m.name, -1) >= 0) {
        // `#define opterr opterr` beside `extern int opterr;` tells `#ifdef`
        // that the name is there; the module binds it.
        continue
      }
      const why = m.why.length > 0 ? m.why : this.claimName(m.name, names, owners, "an earlier constant")
      if (why.length > 0) {
        report.push(reportLine(m.name, why))
        reportLines.push(m.line)
      } else if (m.type === "string") {
        consts.add(
          `${this.docComment(this.docAbove(m.line))}export const ${this.word(m.name, WordKind.Ident)}: string = ${this.word(m.body, WordKind.String)}\n`
        )
      } else {
        plainChar = plainChar || m.plainChar
        consts.add(
          `${this.docComment(this.docAbove(m.line))}export const ${this.word(m.name, WordKind.Ident)}: ${this.word(m.type, WordKind.Ident)} = ${this.word(`${m.value}`, WordKind.Integer)}\n`
        )
      }
    }
    return plainChar
  }

  /** The module's closing comment, which names in header order what it does not bind, or nothing. */
  reportText(report: string[], reportLines: i64[]): string {
    const out = new StringBuilder()
    sortReport(report, reportLines)
    if (report.length > 0) {
      out.add("\n/* Not bound:\n")
      for (const el of report) {
        const line = this.word(el, WordKind.Comment)
        out.add(" *   ")
        out.add(line)
        out.add("\n")
      }
      out.add(" */\n")
    }
    return out.toText()
  }

  /** The whole generated module. */
  emit(args: CImportArgs): string {
    const head = new StringBuilder()
    const out = new StringBuilder()
    // Whether anything the module binds took a plain `char` for this target's.
    let plainChar = false
    head.add(this.headText(args))

    // The report lists what is not bound in header order: each entry carries
    // its declaration's line, and functions from other headers go last.
    const report: string[] = []
    const reportLines: i64[] = []

    // The names the module gives out, each to its first claimant: functions,
    // then classes, variables and constants, so a constant never shadows a declaration.
    const names = new StringMap()
    const owners: string[] = []
    this.decideOpaque()

    const functions = new StringBuilder()
    for (let i = 0; i < this.funcs.length; i++) {
      const f = this.funcs[i]
      if (this.isSelected(f)) {
        this.pendingOut = []
        this.pendingLayout = false
        this.sawPlainChar = false
        let decl = this.functionDecl(f)
        if (!decl.startsWith("!") && isTopReserved(f.name)) {
          decl = "!its name is a word or type Nish reserves"
        }
        if (decl.startsWith("!")) {
          report.push(reportLine(f.name, decl.slice(1)))
          reportLines.push(f.inHeader ? f.line : this.place(toI32(this.files.length), i))
        } else {
          // Another module may import a function whose types are all its
          // own to pass: an out class or a class with fields stays here.
          // One a handle class calls stays here too, or a caller could free
          // the object under the handle.
          const exported = this.pendingOut.length === 0 && !this.pendingLayout && !f.handled
          const at = decl.indexOf("declare function ")
          const shown =
            exported && at >= 0 && at <= decl.length
              ? `${decl.substring(0, at)}export ${decl.slice(at)}`
              : decl
          functions.add(`${f.handled ? "" : this.docComment(f.doc)}${shown}\n`)
          if (f.wrapped) {
            this.wrappers.add(this.wrapperOf(f))
          }
          names.set(f.symbol, owners.length)
          owners.push(`the function \`${f.name}\``)
          plainChar = plainChar || this.sawPlainChar
          for (const item of this.pendingOut) {
            this.usedOut.add(item)
          }
        }
      } else if (f.inHeader) {
        report.push(reportLine(f.name, '"allow" does not name it'))
        reportLines.push(f.line)
      }
    }
    if (!this.wrappers.isEmpty()) {
      out.add(this.companionText(args))
    }
    out.add(this.regenerateText(args))

    this.emitHandles(out, names, owners)

    const outs: string[] = [
      "OutPtr",
      "OutI32",
      "OutU32",
      "OutI64",
      "OutU64",
      "OutI16",
      "OutU8",
      "OutU16",
      "OutF32",
      "OutF64",
    ]
    for (const name of outs) {
      if (this.usedOut.has(name)) {
        const type =
          name === "OutPtr"
            ? "CPtr | null"
            : `${String.fromCharCode(name.charCodeAt(3) + 32)}${name.slice(4)}`
        out.add(`declare class ${name} {\n  value: ${type}\n}\n\n`)
      }
    }

    const done = new StringSet()
    for (let i = 0; i < this.records.length; i++) {
      const r = this.records[i]
      if (r.handle >= 0) {
        continue
      }
      if (r.nameless && r.tagField.length > 0) {
        // The struct around it has its members, as interfaces.
        continue
      }
      if (r.inHeader && r.complete && r.className.length > 0) {
        if (this.fits(i)) {
          this.sawPlainChar = false
          this.emitClass(i, out, done)
          plainChar = plainChar || this.sawPlainChar
          names.set(r.className, owners.length)
          owners.push(`the struct \`${r.key}\``)
          for (const m of r.members) {
            if (m.left.length > 0) {
              report.push(reportLine(`${r.key}.${m.name}`, `left out of the class: ${m.left}`))
              reportLines.push(r.line)
            }
            const tagged = m.tagged
            if (tagged !== null) {
              for (let k = 0; k < tagged.lostNames.length && k < tagged.lostWhys.length; k++) {
                const lost = `${r.key}.${m.name}.${tagged.lostNames[k]}`
                report.push(reportLine(lost, `left out of the class: ${tagged.lostWhys[k]}`))
                reportLines.push(r.line)
              }
            }
          }
        } else {
          report.push(reportLine(r.key, r.why))
          reportLines.push(r.line)
        }
      } else if (r.opaque) {
        out.add(
          `${this.docComment(this.recordDoc(r))}export declare class ${this.word(r.className, WordKind.Ident)} {}\n\n`
        )
        names.set(r.className, owners.length)
        owners.push(`the struct \`${r.key}\``)
      } else if (r.opaqueWhy.length > 0) {
        report.push(reportLine(r.key, `stays a \`CPtr\`: ${r.opaqueWhy}`))
        reportLines.push(r.headerLine)
      } else if (r.nameClash.length > 0 && r.className.length > 0) {
        report.push(reportLine(r.key.length > 0 ? r.key : r.className, r.nameClash))
        reportLines.push(r.line)
      }
    }

    const variables = new StringBuilder()
    for (let i = 0; i < this.vars.length; i++) {
      const v = this.vars[i]
      if (this.selected(v.name, v.inHeader)) {
        this.sawPlainChar = false
        const decl = this.variableDecl(v)
        const why = decl.startsWith("!")
          ? decl.slice(1)
          : this.claimName(v.name, names, owners, `the variable \`${v.name}\``)
        if (why.length > 0) {
          report.push(reportLine(v.name, why))
          reportLines.push(v.inHeader ? v.line : this.place(toI32(this.files.length), i))
        } else {
          variables.add(`${this.docComment(v.doc)}${decl}\n`)
          plainChar = plainChar || this.sawPlainChar
        }
      } else if (v.inHeader) {
        report.push(reportLine(v.name, '"allow" does not name it'))
        reportLines.push(v.line)
      }
    }

    const consts = new StringBuilder()
    plainChar = this.emitConsts(names, owners, consts, report, reportLines) || plainChar
    if (!consts.isEmpty()) {
      out.add(consts.toText())
      out.add("\n")
    }
    if (!variables.isEmpty()) {
      out.add(variables.toText())
      out.add("\n")
    }
    out.add(functions.toText())
    out.add(this.reportText(report, reportLines))
    if (plainChar) {
      head.add(`${CHAR_SIGN_LINE}${charSignOf(this.triple)}\n`)
    }
    head.add(out.toText())
    return head.toText()
  }
}

/**
 * The companion of the module `args` asks for. Its `#include` is relative to
 * it unless the header was named by an absolute path, so a package can hold
 * both.
 */
const companionFile = (args: CImportArgs, importer: Importer): string => {
  const dir = realPath(dirname(args.out))
  const header =
    dir === null || args.header.startsWith("/") ? importer.headerAbs : relativePath(dir, importer.headerAbs)
  const banner = `${COMPANION_MARKER} from ${args.header}. Do not edit; regenerate it with ${basename(args.out)}. */\n`
  return `${banner}${args.cxx ? shimHead(header, importer.defines, cppPrefix(importer.headerAbs)) : companionHead(header, importer.defines)}${importer.wrappers.toText()}`
}

/** A function whose header says how its memory is to be used, and the files that declare it. */
export class MemoryClaim {
  name: string
  files: string[]

  constructor(name: string, files: string[]) {
    this.name = name
    this.files = files
  }
}

/** What `generateCModule` gives: the module and its companion, or why there are none. */
export class CModule {
  /** 0 generated, else the exit status `nish c-import` ends with. */
  status: i32 = 0
  failure: string = ""
  text: string = ""
  /** The companion's text, or empty when the module needs none. */
  companion: string = ""
  /** What the module takes on the word of a header, for the build to ask whose header it is. */
  claims: MemoryClaim[]

  constructor() {
    this.claims = []
  }
}

/** `out` as a failure of `status`, which says `why`. */
const failedModule = (out: CModule, status: i32, why: string): CModule => {
  out.status = status
  out.failure = why
  return out
}

/** Whether a path in `paths` holds what the module cannot carry. */
const anyUnsafe = (paths: string[]): boolean => paths.some((path) => unsafePath(path))

/**
 * Generates the module `args` asks for and writes nothing but a scratch
 * directory beside `args.out`, which it removes. The build's `c:` imports and
 * `nish c-import` both come through here.
 *
 * @param args - the import, its paths already as the module is to spell them.
 * @param triple - the target whose ABI the module is for.
 */
export const generateCModule = (args: CImportArgs, triple: string): CModule => {
  const out = new CModule()
  const headerAbs = realPath(args.header)
  if (headerAbs === null) {
    return failedModule(out, 1, `cannot read ${args.header}`)
  }
  if (
    unsafePath(headerAbs) ||
    unsafePath(args.header) ||
    unsafePath(args.overrides) ||
    unsafePath(args.out) ||
    anyUnsafe(args.includeDirs) ||
    anyUnsafe(args.bindPaths)
  ) {
    return failedModule(
      out,
      1,
      "a path holds a quote, a backslash, a comment delimiter or a byte that is not printable ASCII, which the module cannot carry"
    )
  }
  const outAbs = realPath(args.out)
  if (outAbs !== null && outAbs === headerAbs) {
    return failedModule(out, 1, `-o ${args.out} is the header itself, which the module would overwrite`)
  }
  const overridesAbs: string | null = args.overrides.length > 0 ? realPath(args.overrides) : null
  if (outAbs !== null && overridesAbs !== null && outAbs === overridesAbs) {
    return failedModule(out, 1, `-o ${args.out} is the overrides file, which the module would overwrite`)
  }
  const importer = new Importer(triple, headerAbs)
  const missing = importer.takeSource(args)
  if (missing.length > 0) {
    return failedModule(out, 1, `cannot read ${missing}`)
  }
  if (outAbs !== null && importer.losesHeader(outAbs)) {
    return failedModule(
      out,
      1,
      `-o ${args.out} is a file --include covers that c-import did not write, which the module would overwrite`
    )
  }
  const scratch = scratchBeside(args.out)
  if (scratch.length === 0) {
    return failedModule(out, 1, `cannot create a scratch directory beside ${args.out}`)
  }
  importer.scratch = scratch
  const cpp = new CppImporter(importer)
  if (args.cxx) {
    cpp.readHeader()
  } else {
    importer.readHeader()
  }
  if (importer.failure.length === 0) {
    importer.readMacros()
  }
  if (importer.failure.length === 0) {
    importer.probeMacros()
  }
  if (importer.failure.length === 0) {
    if (args.cxx) {
      cpp.bind()
    } else if (args.overrides.length > 0) {
      importer.readOverrides(args.overrides, basename(args.header))
    } else {
      importer.decideWrappers()
    }
  }
  spawnSync(["rm", "-rf", "--", scratch])
  if (importer.failure.length > 0) {
    return failedModule(out, importer.failureStatus, importer.failure)
  }
  const text = args.cxx ? cpp.emit(args) : importer.emit(args)
  if (importer.refusedEmit) {
    return failedModule(out, 1, "a name or value the module would hold is not plain ASCII; nothing written")
  }
  out.text = text
  out.claims = args.cxx ? [] : importer.memoryClaims()
  out.companion = importer.wrappers.isEmpty() ? "" : companionFile(args, importer)
  return out
}

/**
 * `nish c-import <header> [flags] -o <file>`: writes the Nish module for a C
 * header (`USAGE` lists the flags).
 *
 * @param argv - the process arguments, `c-import` at index 1.
 * @returns the exit status: 0 written, 1 refused, 2 a usage error, 3 no clang.
 */
export const cImport = (argv: string[]): i32 => {
  const args = parseArgs(argv)
  if (args.status >= 0) {
    return args.status
  }
  const target = resolveTarget(args.target)
  if (target === null) {
    usageError(args, `unknown target ${args.target}`)
    return 2
  }
  const made = generateCModule(args, target.triple)
  if (made.status !== 0) {
    console.error(`c-import: ${made.failure}`)
    return made.status
  }
  const companion = companionPath(args.out, args.cxx)
  if (made.companion.length > 0) {
    const there = readFileSync(companion)
    if (there.isErr() ? realPath(companion) !== null : !there.value.startsWith(COMPANION_MARKER)) {
      console.error(
        `c-import: ${companion} is not a companion c-import wrote, and the module needs one there`
      )
      return 1
    }
    writeTextFile(companion, made.companion)
  }
  writeTextFile(args.out, made.text)
  if (made.companion.length === 0) {
    // A package can still list the companion of an earlier import, so it is
    // named and not removed.
    if (readFileSync(companion).unwrapOr("").startsWith(COMPANION_MARKER)) {
      console.error(
        `c-import: note: the module needs no companion now, and ${companion} is left from an earlier import`
      )
    }
  }
  return 0
}
