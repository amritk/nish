// A downstream program, built by tests/run.js's `downstream-report` check under
// the default panic rule with `--emit-panics`: its report must hold no std/
// site that is unproven, not allowed and not `oom`.
//
// It uses std the way amritk/vector's `src/main.ts` does (`src/index.ts` and
// its `src/cli/*.ts` commands): a `Cli` tree with groups, commands, flags and
// an argument, parsed and finished; JSON parsed into a `JsonDocument`, read
// and written back; the `nish/text` splitters; bytes read and written through
// `nish/bytes`; `nish/array`'s helpers; and a `Sha256` stream beside the
// one-shot `sha256`. It then calls each export that NL2458 once refused
// directly (adler32, adler32Range, crc32, hkdfExtractSha256,
// hkdfExpandSha256, base64Encode, deflateCompress, deflateDecompress) and
// checks each answer, so a caller that handles every failure is what is built.
import { filter, map, slice } from "nish/array"
import { base64Encode } from "nish/base64"
import { getU32LE, setU32LE, tryGetU32LE, tryCopyBytes } from "nish/bytes"
import { Style } from "nish/cli"
import { Cli, PARSE_HELP, ParseResult, ROOT, finish } from "nish/cli-args"
import { adler32, adler32Range, crc32 } from "nish/compress/checksum"
import { deflateBound, deflateCompress, deflateDecompress, DEFLATE_DEFAULT } from "nish/compress/deflate"
import { hkdfExpandSha256, hkdfExtractSha256 } from "nish/crypto/hkdf"
import { Sha256, sha256 } from "nish/crypto/sha256"
import { jsonStringifyString } from "nish/json"
import { JsonLimits } from "nish/json-tokenizer"
import { JSON_VALUE_ARRAY, JSON_VALUE_OBJECT, JSON_VALUE_STRING, JsonDocument, JsonValue } from "nish/json-value"
import { codePointLength, indexOfAny, replaceAll, split, splitLines, splitWhitespace, trim, trimEnd } from "nish/text"

const CHECK_ID: i32 = 1
const RUN_ID: i32 = 2

/** `demo spec check`, declared on a `Cli` as vector's commands declare theirs. */
class CheckCommand {
  formatFlag: i32
  packageFlag: i32
  slowFlag: i32
  contractArg: i32

  constructor(cli: Cli, parent: i32) {
    const handle = cli.command(parent, "check", CHECK_ID, "Check a contract against its spec")
    this.formatFlag = cli.flag(handle, "--format <f>", "text (default) or json")
    cli.defaultValue(this.formatFlag, "text")
    this.packageFlag = cli.flag(handle, "--package <pkg>", "a package of your own (repeatable)")
    cli.repeatable(this.packageFlag)
    this.slowFlag = cli.flag(handle, "--slow", "run slow vectors too")
    this.contractArg = cli.argument(handle, "<contract.json>", "the contract")
  }

  run(r: ParseResult): i32 {
    const format = r.value(this.formatFlag)
    const packages = r.values(this.packageFlag)
    const contract = r.positional(this.contractArg)
    if (format === null || contract === null) {
      return 2
    }
    console.log(`${format} ${packages.length} ${r.flag(this.slowFlag)} ${contract}`)
    return 0
  }
}

/** Parses `text` into `doc`, as vector's `core/json` does. */
const parseJson = (doc: JsonDocument, text: string, source: string): Result<JsonValue, string> => {
  const root = doc.parseText(text)
  if (root < 0) {
    return Err(`${source}: invalid JSON at byte ${doc.errorAt} (code ${root})`)
  }
  return Ok(root)
}

/** Reads and rewrites a small document through `nish/json-value` and `nish/json`. */
const jsonRoundTrip = (): i32 => {
  const doc = new JsonDocument(new JsonLimits())
  const parsed = parseJson(doc, `{"name":"demo","tags":["a","b"],"n":3}`, "inline")
  if (!parsed.ok) {
    console.error(parsed.error)
    return 1
  }
  const root = parsed.value
  if (doc.kind(root) !== JSON_VALUE_OBJECT) {
    return 1
  }
  const name = doc.get(root, "name")
  const tags = doc.get(root, "tags")
  if (name < 0 || doc.kind(name) !== JSON_VALUE_STRING || tags < 0 || doc.kind(tags) !== JSON_VALUE_ARRAY) {
    return 1
  }
  const out = doc.newObject()
  if (doc.set(out, "name", doc.newString(doc.string(name))) < 0) {
    return 1
  }
  if (doc.set(out, "count", doc.newNumber(`${doc.length(tags)}`)) < 0) {
    return 1
  }
  console.log(doc.stringify(out))
  console.log(jsonStringifyString(`quoted "${doc.string(name)}"`))
  return 0
}

/** The `nish/text` helpers vector's commands call. */
const textHelpers = (): i32 => {
  const lines = splitLines("  one two \nthree\n")
  if (lines.length < 1) {
    return 1
  }
  const words = splitWhitespace(trim(lines[0]))
  const parts = split("a=b", "=")
  const fixed = replaceAll(trimEnd("x-y-z  "), "-", "+")
  console.log(`${lines.length} ${words.length} ${parts.length} ${fixed} ${codePointLength("héllo")} ${indexOfAny(fixed, "+", 0)}`)
  return 0
}

/** Bytes written and read back through `nish/bytes`, with and without the checked forms. */
const bytesHelpers = (): i32 => {
  const b = new Array<u8>(16)
  if (b.length < 4) {
    return 1
  }
  setU32LE(b, 0, toU32(0x04030201))
  if (b.length < 4) {
    return 1
  }
  const first = getU32LE(b, 0)
  if (b.length < 8) {
    return 1
  }
  setU32LE(b, 4, first)
  const read = tryGetU32LE(b, 4)
  if (!read.ok || read.value !== toU32(0x04030201)) {
    return 1
  }
  if (tryGetU32LE(b, 14).ok) {
    return 1
  }
  if (!tryCopyBytes(b, 8, b, 0, 8)) {
    return 1
  }
  console.log(`${b[8]} ${b[15]}`)
  return 0
}

/** `nish/array`'s helpers over a small list. */
const arrayHelpers = (): i32 => {
  const xs: i32[] = [1, 2, 3, 4, 5]
  const doubled = map(xs, (x: i32): string => `${x}${x}`)
  const even = filter(xs, (x: i32): boolean => x % 2 === 0)
  if (xs.length < 4) {
    return 1
  }
  const middle = slice(xs, 1, 4)
  console.log(`${doubled.length} ${even.length} ${middle.length}`)
  return 0
}

/** A `Sha256` stream fed in pieces, against the one-shot `sha256`. */
const hashStream = (): i32 => {
  const data: u8[] = []
  for (let i: i32 = 0; i < 100; i += 1) {
    data.push(toU8(i))
  }
  const h = new Sha256()
  if (!h.update(data, 0, 40) || !h.update(data, 40, 60) || !h.updateAll(new Array<u8>(0))) {
    return 1
  }
  const streamed = h.digest()
  const whole = sha256(data)
  if (streamed.length !== whole.length) {
    return 1
  }
  for (let i: i32 = 0; i < toI32(whole.length) && i < toI32(streamed.length); i += 1) {
    if (streamed[i] !== whole[i]) {
      return 1
    }
  }
  // A window outside the array is refused, not a panic.
  if (h.update(data, 90, 20)) {
    return 1
  }
  return 0
}

/** The exports NL2458 once refused, each called directly and each answer checked. */
const directExports = (): i32 => {
  const data: u8[] = []
  for (let i: i32 = 0; i < 300; i += 1) {
    data.push(toU8(i % 7))
  }
  const n: i32 = toI32(data.length)
  if (adler32(data, 0, n) < 0 || adler32(data, 1, n) !== -1) {
    return 1
  }
  if (adler32Range(data, 0, n) < 0 || adler32Range(data, 10, 5) !== -1) {
    return 1
  }
  if (crc32(data, 0, n) < 0 || crc32(data, n, 1) !== -1) {
    return 1
  }
  const prk = hkdfExtractSha256([], data)
  const okm = hkdfExpandSha256(prk, [1, 2, 3], 42)
  if (okm === null || okm.length !== 42 || hkdfExpandSha256(prk, [], 255 * 32 + 1) !== null) {
    return 1
  }
  const encoded = base64Encode([104, 105])
  if (encoded === null || encoded !== "aGk=") {
    return 1
  }
  const bound = deflateBound(n)
  if (bound < 0) {
    return 1
  }
  const packed = new Array<u8>(bound)
  const end = deflateCompress(data, 0, n, packed, 0, DEFLATE_DEFAULT)
  if (end < 0) {
    return 1
  }
  if (deflateCompress(data, 0, n, packed, 0, 10) >= 0) {
    return 1
  }
  if (n < 0) {
    return 1
  }
  const unpacked = new Array<u8>(n)
  const got = deflateDecompress(packed, 0, end, unpacked, 0, n)
  if (got !== n || deflateDecompress(packed, 0, 1, unpacked, 0, n) >= 0) {
    return 1
  }
  console.log(`${end} ${got} ${encoded}`)
  return 0
}

/** The process's arguments after the program's name, copied one by one so no slice can fail. */
const mainArgs = (): string[] => {
  const out: string[] = []
  let first = true
  for (const arg of process.argv) {
    if (!first) {
      out.push(arg)
    }
    first = false
  }
  return out
}

export const main = (): i32 => {
  const cli = new Cli("demo", "0.1.0", "A downstream program over std")
  const verbose = cli.globalFlag("--loud", "say more")
  const spec = cli.group(ROOT, "spec", "Work with specs")
  const check = new CheckCommand(cli, spec)
  const run = cli.command(ROOT, "run", RUN_ID, "Run every helper")
  const plain = new Style(false, false)
  const args = mainArgs()
  const r = cli.parse(args.length === 0 ? ["run"] : args, 0)
  if (r.kind === PARSE_HELP && r.command === ROOT) {
    console.log(r.help(plain))
    process.exit(0)
  }
  finish(r, plain, plain)
  if (r.id === CHECK_ID) {
    return check.run(r)
  }
  if (r.id !== RUN_ID || run < 0) {
    console.error(r.help(plain))
    return 2
  }
  if (r.flag(verbose)) {
    console.log("verbose")
  }
  const failed =
    jsonRoundTrip() + textHelpers() + bytesHelpers() + arrayHelpers() + hashStream() + directExports()
  console.log(failed === 0 ? "ok" : `${failed} failed`)
  return failed === 0 ? 0 : 1
}
