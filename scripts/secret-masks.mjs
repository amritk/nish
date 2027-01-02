#!/usr/bin/env node
// No hand-made mask on a value in std/crypto or std/net/tls: `(0 - b) >> 31`,
// `0 - bit` and `(x >>> 63) - 1` are all ones or all zeros by arithmetic the
// optimizer can read, and a mask it can read is one it may turn back into the
// branch the mask was written to avoid. `ctSelect` and `ctEq` give a mask it
// cannot read (docs/LANGUAGE.md has both), so a mask is made by one of them.
//
//   node scripts/secret-masks.mjs            check the tree (npm run lint)
//   node scripts/secret-masks.mjs --root D   check the copy at D, its files found by walking D
//                                            (tests/run.js plants a mask in one and expects exit 1)
//
// Five shapes are a mask, over any spacing and line breaks, with comments
// blanked first. A number may be written in hex or binary, inside a cast, and
// as the name of a `const` of the same file that is that number:
//
//   sign    `… >> 31`, `… >> 63`, `s >>= 31`: the sign bit, smeared
//   borrow  `… >> k`, `k` any other literal, where what is shifted holds a
//           subtraction: `(26 - b) >> 8` is all ones when `b` is over 26
//   minus   zero minus something: `0 -`, `toU32(0) -` (and the other casts),
//           `zero -`, `f25519Sub64(toI64(0), …)`, `wrappingSub(0, …)`, and a
//           unary minus on a parenthesis or a name that is not in capitals
//   less1   `(… >> k) - 1`, `(… >>> k) - 1`, `(… & 1) - 1`: a bit, less one
//   not1    `~… + 1`, `1 + ~…`: a negation, spelled out
//
// A shape passes when `ctSelect` or `ctEq` is the first thing to see it: it is
// the value, give or take a cast, a negation or the shift by 31 or 63 that
// smears it, of a `ctSelect`'s first argument or an argument of a `ctEq`, or
// of a `const` whose every later use in that function is. One that anything
// else is applied to there (`ctSelect(x & (0 - b), 1, 0)`, `ctSelect((0 - b) + x,
// 1, 0)`, `ctSelect((0 - b) >> 5, 1, 0)`) was readable when it was applied, so
// it is refused. Everything else is refused too, unless `known` below lists it
// under its function, with how many times it is there and why it is not a mask
// on a secret. An entry that matches another number of sites is refused, so the
// list cannot outlive its sites and a second copy of a listed line is a new one.
//
// It reads shapes, not types or values, so a pass is not a proof. It does not
// find:
//
//   - a secret bit that is multiplied (`bit * 1665`), or a comparison or an
//     `if` on a secret;
//   - a mask whose parts are in two statements: `b = x & 1` then `b - 1`,
//     `d = 26 - b` then `d >> 8`, or `m = 0` then `m -= b`;
//   - a shift by an expression (`>> (32 - 1)`), a parameter, a `let` or a name
//     from another file, or a zero that is one;
//   - a helper in another directory.
//
// The `ct_asm` fixtures read the machine code.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const args = process.argv.slice(2)
if (args.length > 0 && (args.length !== 2 || args[0] !== "--root" || args[1].startsWith("--"))) {
  console.error("secret-masks: the only flag is --root D")
  process.exit(2)
}
const root = path.resolve(args[1] ?? path.join(import.meta.dirname, ".."))
const scanned = ["std/crypto", "std/net/tls"]

/** Sites that have a mask's shape and are not a mask on a secret: the file, the function, the line's text, how many (1 when not said), and why. */
const known = [
  {
    file: "std/crypto/aes.ts",
    fn: "aesScheduleInto",
    text: "rcon = ((rcon << toU32(1)) ^ (toU32(0x1b) & (toU32(0) - (rcon >> toU32(7))))) & toU32(0xff)",
    why: "the round constants are public: they depend on the round alone",
  },
  {
    file: "std/crypto/aes.ts",
    fn: "ghashMultiply",
    text: "const p3: u64 = (r3 << one) | (r2 >> top)",
    why: "the top bit of a 64-bit word, carried into the next word by a shift of the 128-bit pair, and no mask",
  },
  {
    file: "std/crypto/aes.ts",
    fn: "ghashMultiply",
    text: "const p2: u64 = (r2 << one) | (r1 >> top)",
    why: "as above",
  },
  {
    file: "std/crypto/aes.ts",
    fn: "ghashMultiply",
    text: "const p1: u64 = (r1 << one) | (r0 >> top)",
    why: "as above",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64urlDecode",
    text: "bad = bad | ((s0 | s1 | s2 | s3) >> 31)",
    why: "set only by a byte outside the alphabet, and the decoder answers that the text is bad",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64urlDecode",
    text: "bad = bad | ((s0 | s1 | s2) >> 31)",
    why: "as above",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64StdPadDecodedLength",
    text: "bad = bad | (v >> 31)",
    why: "as above",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64StdPadDecode",
    text: "bad = bad | (v >> 31)",
    why: "as above",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64StdPadDecodeRange",
    text: "bad = bad | (v >> 31)",
    why: "as above",
  },
  {
    file: "std/crypto/base64url.ts",
    fn: "base64StdPadDecode",
    text: "const whole: i32 = ((n >> 2) - 1) * 3",
    why: "a length, which is public",
  },
  {
    file: "std/crypto/ed25519.ts",
    fn: "ed25519Select",
    text: "const hit: i64 = f25519Sub64(magnitude ^ toI64(i + 1), toI64(1)) >> toI64(63)",
    why: "read only by ed25519Blend, which hides it with ctSelect",
  },
  {
    file: "std/crypto/ed25519.ts",
    fn: "ed25519Select",
    text: "s.a[j] = f25519Sub64(toI64(0), out.t2d[j])",
    why: "the negation of a field element, not a mask",
  },
  {
    file: "std/crypto/ed25519.ts",
    fn: "ed25519Reduce",
    text: "borrow = v >> toU64(63)",
    why: "a u64 shift: one borrow bit, 0 or 1",
  },
  {
    file: "std/crypto/jwt.ts",
    fn: "JwtJson.numberI64",
    text: "return -less - 1",
    why: "a number read from a claim",
  },
  {
    file: "std/crypto/p256.ts",
    fn: "p256FiatAddcarryxU64Out2",
    text: "((arg2 & arg3) | ((arg2 | arg3) & ~out1)) >> 63",
    why: "a u64 shift: one carry bit, 0 or 1",
  },
  {
    file: "std/crypto/p256.ts",
    fn: "p256FiatSubborrowxU64Out2",
    text: "((~arg2 & arg3) | (~(arg2 ^ arg3) & out1)) >> 63",
    why: "a u64 shift: one borrow bit, 0 or 1",
  },
  {
    file: "std/crypto/p256.ts",
    fn: "p256BaseDigit",
    text: "const word: u32 = m[at] & ((limb >> 3) - 1)",
    why: "the limb's number comes from loop positions, which are public",
  },
  {
    file: "std/crypto/p256.ts",
    fn: "p256WnafAdd",
    text: "const at: i32 = (digit ^ (digit >> 31)) >> 1",
    why: "p256WnafAdd is variable time by its contract: it serves verification, over public values",
  },
  {
    file: "std/crypto/rsa-sign.ts",
    fn: "columnCarry",
    text: "const high: u64 = highs + ((sum - (highs << 32)) >> 32)",
    why: "the count that a column of a product carries, a value and not a mask",
  },
  {
    file: "std/crypto/rsa-sign.ts",
    fn: "rsaSignMontInverse",
    text: "return toU32(0 - toU64(x))",
    why: "the negated inverse of the modulus, a value and not a mask",
  },
  {
    file: "std/crypto/rsa-sign.ts",
    fn: "rsaSignR2",
    text: "carry = v >> 31",
    why: "one carry bit of a u64",
  },
  {
    file: "std/crypto/rsa.ts",
    fn: "rsaMontInverse",
    text: "return toU32(0 - toU64(x))",
    why: "the negated inverse of the modulus, which is public",
  },
  {
    file: "std/crypto/rsa.ts",
    fn: "rsaDoubleMod",
    text: "carry = v >> 31",
    why: "one carry bit, over public values",
  },
  {
    file: "std/net/tls/record-client.ts",
    fn: "tlsClientAlertOf",
    text: "const tlsClientAlertOf = (code: i32): i32 => toI32(0 - toI64(code))",
    why: "an alert code, which is sent",
  },
  {
    file: "std/net/tls/record-server.ts",
    fn: "tlsAlertOf",
    text: "const tlsAlertOf = (code: i32): i32 => toI32(0 - toI64(code))",
    why: "an alert code, which is sent",
  },
]

/** The index of the `)` that closes the `(` at `open` in `src`, or -1. */
const closingParen = (src, open) => {
  let depth = 0
  for (let i = open; i < src.length; i += 1) {
    if (src[i] === "(") {
      depth += 1
    } else if (src[i] === ")") {
      depth -= 1
      if (depth === 0) {
        return i
      }
    }
  }
  return -1
}

/** `source` with its comments and string literals replaced by spaces, line breaks kept, so offsets hold. */
const blank = (source) =>
  source.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\\n])*"/g, (c) => c.replace(/[^\n]/g, " "))

/** The `[from, to)` ranges of `src` whose value only an opaque mask builtin sees. */
const hiddenRanges = (src) => {
  const ranges = []
  for (const m of src.matchAll(/(?<![\w$.])(ctSelect|ctEq)\(/g)) {
    const open = m.index + m[0].length - 1
    const close = closingParen(src, open)
    let to = close
    if (m[1] === "ctSelect") {
      let depth = 0
      for (let i = open + 1; i < close; i += 1) {
        if ("([{".includes(src[i])) {
          depth += 1
        } else if (")]}".includes(src[i])) {
          depth -= 1
        } else if (src[i] === "," && depth === 0) {
          to = i
          break
        }
      }
    }
    ranges.push([open + 1, to])
  }
  return ranges
}

/** A number in a source line, as any of its spellings, with or without a cast. */
const num = (...values) => `(?:to[UI](?:8|16|32|64)\\(\\s*)?(?:${values.join("|")})\\b`
const zeros = ["0", "0x0+", "0b0+"]
const one = num("1", "0x0*1", "0b0*1")
const signBits = ["31", "63", "0x0*1f", "0x0*3f", "0b0*11111", "0b0*111111"]

/** The names `src` gives to one of `values`: `const none: u32 = toU32(0)`, at any depth. */
const namesOf = (src, values) =>
  [...src.matchAll(new RegExp(`\\bconst (\\w+)(?:: \\w+)? = ${num(...values)}\\)?[ \\t]*$`, "gim"))].map(
    (m) => m[1]
  )

/** Zero as `src` may write it: a literal, a cast of one, or a name for one. */
const zeroIn = (src) => `(?:${num(...zeros)}\\s*\\)?|(?:${["zero", ...namesOf(src, zeros)].join("|")})\\b)`

/** Whether the line break at `i` ends a statement: no operator is beside it. */
const isBreak = (src, i) =>
  src[i] === "\n" &&
  !/[-+*&|^<>=?:,(]\s*$/.test(src.slice(Math.max(0, i - 40), i)) &&
  !/^\s*[-+*&|^<>?:,)]/.test(src.slice(i))

/** What a shift at `at` shifts: the text back to an operator that binds looser, a comma, an open bracket or the statement's start. */
const operandBefore = (src, at) => {
  let depth = 0
  for (let i = at - 1; i >= 0; i -= 1) {
    if (")]}".includes(src[i])) {
      depth += 1
    } else if ("([{".includes(src[i])) {
      if (depth === 0) {
        return src.slice(i + 1, at)
      }
      depth -= 1
    } else if (depth === 0 && ("=&|^?:,<>;".includes(src[i]) || isBreak(src, i))) {
      return src.slice(i + 1, at)
    }
  }
  return src.slice(0, at)
}

/**
 * Every mask shape in `src`: its kind, the offset `at` that names its line, and
 * `end`, the offset past its own operator, from where anything else applied to
 * it is an operation on the mask.
 */
const shapesIn = (src) => {
  const zero = zeroIn(src)
  const sign = num(...signBits, ...namesOf(src, signBits))
  const sites = []
  const find = (kind, pattern, place) => {
    for (const m of src.matchAll(new RegExp(pattern, "gi"))) {
      const [at, end] = place(m)
      sites.push({ kind, at: m.index + at, end: m.index + end })
    }
  }
  const whole = (m) => [0, m[0].length]
  const minusOf = (m) => [m[0].lastIndexOf("-"), m[0].length]
  find("sign", `(?<!>)>>=?\\s*${sign}`, whole)
  find("minus", `(?<![\\w$.])${zero}\\s*-(?!-)`, minusOf)
  // The name is the site, so that its arguments are inside a parenthesis beside it.
  find("minus", `(?<![\\w$.])(?:f25519Sub64|wrappingSub)(?=\\(\\s*${zero}\\s*,)`, whole)
  for (const m of src.matchAll(/(?:[=([,?:|&^*+]|=>|\breturn)\s*-\s*(?=[A-Za-z_$(])(?![A-Z][A-Z0-9_]*\b)/g)) {
    const at = m.index + m[0].lastIndexOf("-")
    sites.push({ kind: "minus", at, end: at + 1 })
  }
  find("less1", `(?:>>>?\\s*(?:\\w+|\\w+\\(\\w+\\))|&\\s*${one}\\)?)\\s*\\)+\\s*-\\s*${one}`, minusOf)
  find("not1", `(?<![\\w$.])${one}\\s*\\+\\s*~`, whole)
  for (const m of src.matchAll(/~\s*[\w$.]*/g)) {
    // The operand is a name, a call or a parenthesis.
    let end = m.index + m[0].length
    if (src[end] === "(" || src[end] === "[") {
      end = src[end] === "(" ? closingParen(src, end) + 1 : src.indexOf("]", end) + 1
    }
    const plus = end > 0 ? new RegExp(`^\\s*\\)*\\s*\\+\\s*${one}`).exec(src.slice(end)) : null
    if (plus !== null) {
      sites.push({ kind: "not1", at: m.index, end: end + plus[0].length })
    }
  }
  const signs = new Set(sites.filter((s) => s.kind === "sign").map((s) => s.at))
  for (const m of src.matchAll(/(?<!>)>>=?\s*(?:to[UI](?:8|16|32|64)\(\s*)?\d\w*/g)) {
    if (!signs.has(m.index) && /-/.test(operandBefore(src, m.index).replace(/\[[^[\]]*\]/g, ""))) {
      sites.push({ kind: "borrow", at: m.index, end: m.index + m[0].length })
    }
  }
  return sites
}

/**
 * Whether the mask at `[at, end)` is still whole where the range `[from, to)`
 * ends: nothing is applied to it, or to a parenthesis or cast it is in, but the
 * shift by 31 or 63 that smears it and the `0 -` or `-` that negates it, which
 * leave it a mask. What is inside a parenthesis beside it does not count, and
 * neither does what it is made from.
 */
const isWhole = (src, { at, end }, from, to) => {
  const cast = /\bto[UI](?:8|16|32|64)$/
  const smear = new RegExp(`^>>\\s*${num(...signBits, ...namesOf(src, signBits))}\\)?`, "i")
  const negated = new RegExp(`(?:(?<![\\w$.])${zeroIn(src)}|[=(,?:>]|\\breturn|^)\\s*$`, "i")
  let depth = 0
  let outside = false
  for (let i = at - 1; i >= from; i -= 1) {
    const before = src.slice(Math.max(0, i - 40), i)
    if (")]}".includes(src[i])) {
      depth += 1
    } else if ("([{".includes(src[i])) {
      if (depth > 0) {
        depth -= 1
      } else if (/[\w$]$/.test(before) && !cast.test(before)) {
        return false
      } else {
        outside = true
      }
    } else if (depth === 0 && ("&|^*?".includes(src[i]) || (outside && "+-/%<>=".includes(src[i])))) {
      if (src[i] !== "-" || !negated.test(src.slice(from, i))) {
        return false
      }
    }
  }
  depth = 0
  for (let i = end; i < to; i += 1) {
    const smeared = depth === 0 ? smear.exec(src.slice(i, i + 40)) : null
    if ("([{".includes(src[i])) {
      depth += 1
    } else if (")]}".includes(src[i])) {
      depth -= depth > 0 ? 1 : 0
    } else if (smeared !== null) {
      i += smeared[0].length - 1
    } else if (depth === 0 && "&|^*?+-/%<>=".includes(src[i])) {
      return false
    }
  }
  return true
}

/** Where the statement that holds `at` ends: a line break no bracket is open across, with no operator beside it. */
const statementEnd = (src, at) => {
  let depth = 0
  for (let i = at; i < src.length; i += 1) {
    if ("([{".includes(src[i])) {
      depth += 1
    } else if (")]}".includes(src[i])) {
      depth -= 1
    } else if (depth <= 0 && isBreak(src, i)) {
      return i
    }
  }
  return src.length
}

/** The function `at` is in: the top-level declaration, and the method when that is a class. */
const functionAt = (src, at) => {
  const top = [...src.slice(0, at + 1).matchAll(/^(?:export )?(?:const|let|function|class) (\w+)/gm)].at(-1)
  if (top === undefined) {
    return ""
  }
  const method = / class |^class /.test(top[0])
    ? [...src.slice(top.index, at + 1).matchAll(/^ {2}(?:(?:private|public|static|get|set) )*(\w+)\(/gm)].at(
        -1
      )
    : undefined
  return method === undefined ? top[1] : `${top[1]}.${method[1]}`
}

/** The mask shapes in `source`: `{ line, kind, fn, text }`, `text` the site's line with its spacing collapsed. */
const masks = (source) => {
  const src = blank(source)
  const hidden = hiddenRanges(src)
  const isHidden = (site) =>
    hidden.some(([from, to]) => site.at >= from && site.at < to && isWhole(src, site, from, to))
  const lines = src.split("\n")
  const found = []
  for (const site of shapesIn(src)) {
    const { kind, at } = site
    if (isHidden(site)) {
      continue
    }
    // The value of a const that only ctSelect's first argument and ctEq read.
    const start = src.lastIndexOf("\n", src.lastIndexOf("const ", at)) + 1
    const decl = /^\s+const (\w+)(?:: \w+)? =/.exec(src.slice(start, at + 1))
    const end = src.indexOf("\n}", at)
    if (decl !== null && end >= 0) {
      const from = start + decl[0].length
      const to = statementEnd(src, from)
      if (at < to && isWhole(src, site, from, to)) {
        const uses = [...src.slice(to, end).matchAll(new RegExp(`(?<![\\w$.])${decl[1]}(?![\\w$])`, "g"))]
        if (
          uses.length > 0 &&
          uses.every((u) => isHidden({ at: to + u.index, end: to + u.index + u[0].length }))
        ) {
          continue
        }
      }
    }
    const line = src.slice(0, at).split("\n").length
    found.push({ line, kind, fn: functionAt(src, at), text: lines[line - 1].trim().replace(/\s+/g, " ") })
  }
  return found.sort((a, b) => a.line - b.line)
}

// The scan itself, on every run: each shape is found, over a line break too,
// and a comment, a shape that is all of ctSelect's first argument or of ctEq's,
// a const that only those read, and a plain subtraction are not.
const planted = [
  "const f = (b: i32, x: u32): void => {",
  "  const keep: i32 = (0 - b) >>",
  "    31",
  "  const all: u32 = toU32(0) - x",
  "  const less: u32 = ((x | y) >>> 31) - 1",
  "  // const c = (0 - b) >> 31",
  "  const one: u32 = ctSelect(toU32(0 - b), 1, 0)",
  "  const two: u32 = ctSelect(x, toU32(0) - y, 0)",
  "  const late: u32 = zero - x",
  "  const three: u32 = ctSelect(late, 1, 0)",
  "  const both: u32 = zero - x",
  "  const four: u32 = ctSelect(both, 1, 0) ^ both",
  "  const five: u32 = ctEq(x >> 31, 1)",
  "  const six: i32 = b - 10 - b",
  "  let s: i32 = b",
  "  s >>= 31",
  "  const hex: i32 = b >> 0x1f",
  "  const low: u32 = (toU32(b) & 1) - 1",
  "  const not: u32 = ~(toU32(b) & 1) + 1",
  "  const byte: u8 = toU8(0) - toU8(b)",
  "  const seven: u32 = ctSelect(x & toU32((0 - b) >> 31), 1, 0)",
  "  const eight: u32 = ctEq(x & toU32(0 - b), 0)",
  "  const part: u32 = x & (zero - x)",
  "  const nine: u32 = ctSelect(part, 1, 0)",
  "  const full: u32 = zero - x",
  "  const ten: u32 = ctSelect(x | full, 1, 0)",
  "  const eleven: u32 = ctSelect(toU32((0 - (b | 4)) >> 31), x & 2, x | 2)",
  "  const twelve: u32 = ctSelect(",
  "    ~(x & 1) +",
  "      1,",
  "    1,",
  "    0",
  "  )",
  "  return -b",
  "}",
  "const nil: u32 = toU32(0)",
  "const g = (b: i32, x: u32): void => {",
  "  const last: u32 = toU32(31)",
  "  const a1: u32 = x & wrappingSub(toU32(0), toU32(b))",
  "  const a2 = (v: i32): i32 => -v",
  "  const a3 = (v: u32): i32 => -toI32(v)",
  "  const a4: i32 = (26 - b) >> 8",
  "  const a5: u32 = x & (nil - toU32(b))",
  "  const a6: i32 = b >> 0b11111",
  "  const a7: u32 = x & (1 + ~x)",
  "  const a8: i32 = b & - b",
  "  const a9: u32 = x >> last",
  "  const b1: u32 = ctSelect((toU32(0) - x) >> 5, 1, 0)",
  "  const b2: u32 = ctSelect((toU32(0) - x) + x, 1, 0)",
  "  const b3: u32 = ctSelect(x - (zero - x), 1, 0)",
  "  const b4: u32 = ctSelect(pick(zero - x), 1, 0)",
  "  const c1: u32 = ctSelect(wrappingSub(toU32(0), x), 1, 0)",
  "  const c2: u32 = ctSelect(toU32(0) - (x >> 31), 1, 0)",
  "  const c3: u32 = ctSelect(toU32(-(b >> last)), 1, 0)",
  "  const c4: i32 = lanes[b - 1] >> 8",
  "}",
].join("\n")
const plantedFound = masks(planted).map((s) => `${s.line} ${s.kind}`)
const plantedWant = [
  "2 minus",
  "2 sign",
  "4 minus",
  "5 less1",
  "8 minus",
  "11 minus",
  "16 sign",
  "17 sign",
  "18 less1",
  "19 not1",
  "20 minus",
  "21 minus",
  "21 sign",
  "22 minus",
  "23 minus",
  "25 minus",
  "34 minus",
  "39 minus",
  "40 minus",
  "41 minus",
  "42 borrow",
  "43 minus",
  "44 sign",
  "45 not1",
  "46 minus",
  "47 sign",
  "48 minus",
  "49 minus",
  "50 minus",
  "51 minus",
]
if (plantedFound.sort().join("\n") !== plantedWant.sort().join("\n")) {
  console.error(
    `secret-masks: the scan's self-test found\n${plantedFound.join("\n")}\nnot\n${plantedWant.join("\n")}`
  )
  process.exit(1)
}

/** The `.ts` files under `dir` of `root`, as `/`-separated paths from `root`. */
const walk = (dir) =>
  fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
    if (e.isDirectory()) {
      return walk(`${dir}/${e.name}`)
    }
    return e.name.endsWith(".ts") ? [`${dir}/${e.name}`] : []
  })
const files =
  args.length === 0
    ? execFileSync("git", ["ls-files", "--", ...scanned.map((d) => `${d}/*.ts`)], {
        cwd: root,
        encoding: "utf8",
      })
        .split("\n")
        .filter((f) => f !== "")
    : scanned.flatMap(walk)
const sites = files.flatMap((file) =>
  masks(fs.readFileSync(path.join(root, file), "utf8")).map((m) => ({ file, ...m }))
)
const keyOf = (s) => `${s.file}\n${s.fn}\n${s.text}`
const allowed = new Map(known.map((k) => [keyOf(k), k.count ?? 1]))
const present = new Map()
for (const s of sites) {
  // A line with two shapes on it is one site.
  const lines = present.get(keyOf(s)) ?? new Set()
  present.set(keyOf(s), lines.add(s.line))
}
const refused = sites.filter((s) => present.get(keyOf(s)).size > (allowed.get(keyOf(s)) ?? 0))
// A --root copy may hold part of the tree, so only an entry whose file is there can be stale.
const stale = known.filter(
  (k) => files.includes(k.file) && (present.get(keyOf(k))?.size ?? 0) < allowed.get(keyOf(k))
)
if (refused.length > 0) {
  console.error(
    `secret-masks: a mask made by hand; make it with ctSelect or ctEq, or list it in scripts/secret-masks.mjs with why it is no mask on a secret:\n${refused.map((s) => `  ${s.file}:${s.line}: ${s.fn}: ${s.text}`).join("\n")}`
  )
}
if (stale.length > 0) {
  console.error(
    `secret-masks: listed in scripts/secret-masks.mjs and no longer in the source as often as it says; drop the entry or lower its count:\n${stale.map((k) => `  ${k.file}: ${k.fn}: ${k.text}`).join("\n")}`
  )
}
if (refused.length > 0 || stale.length > 0) {
  process.exit(1)
}
// The count per directory lets tests/run.js see that the listing found the files it should.
const counts = scanned.map((d) => `${files.filter((f) => f.startsWith(`${d}/`)).length} ${d}/`)
console.log(`secret-masks: no hand-made mask in ${counts.join(", ")} files, ${known.length} listed lines`)
