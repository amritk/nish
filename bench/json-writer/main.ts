// WP34 N11: `JsonWriter` writing the TechEmpower `/json` body,
// `{"message":"…"}`, into one reused buffer, `count` times (default
// 2,000,000; `process.argv[1]` overrides it), minified or, with `pretty` as
// `process.argv[2]`, indented by two spaces. `bench/json-writer/run.mjs`
// builds and times it; this prints the checksum and the loop's own time.
//
// The message is one of 64 built before the clock starts, picked by the
// iteration (and the doubles eight of 64, of every spelling's shape: integral,
// short and 17-digit fractions, exponents both ways, negatives), so no two neighbouring writes are the same and none of them
// allocates; every byte each write leaves is folded into the checksum, so the
// optimiser cannot drop a write nor compute the loop once. The fold is inside
// the timed loop, and the ns/op it prints is a write and a fold.
//
// `string` and `bytes` as the mode time one value written from a `string`
// (`JsonWriter.string`) or from a window of a `u8[]` (`stringBytes`), of
// `process.argv[3]` bytes with one byte in `process.argv[4]` escaped, at random
// (WP68 S5). A fold would cost several times a long copy, so these write
// and fold every text once before the clock starts, and the timed loop folds
// the cursor and one byte whose place moves with the iteration.
import { JsonWriter } from "nish/json"

/** The bytes a random escaped byte is picked from: two of the seven short escapes' kinds and two control bytes. */
const ESCAPED: readonly u8[] = [34, 92, 10, 1]

/** `texts` texts of `length` lower-case letters, one byte in `every` (a power of two) one of `ESCAPED`. */
const randomTexts = (texts: i32, length: i32, every: i32): u8[][] => {
  const all: u8[][] = []
  let x: u32 = 2463534242
  const mask: u32 = toU32(every - 1)
  const letters: u32 = 26
  const three: u32 = 3
  for (let t: i32 = 0; t < texts; t += 1) {
    const text: u8[] = []
    for (let k: i32 = 0; k < length; k += 1) {
      x = x ^ (x << 13)
      x = x ^ (x >>> 17)
      x = x ^ (x << 5)
      const roll: u32 = x >>> 8
      if ((roll & mask) === 0) {
        text.push(ESCAPED[toI32((x >>> 3) & three)])
      } else {
        text.push(toU8(97 + toI32(roll % letters)))
      }
    }
    all.push(text)
  }
  return all
}

/** `bytes`, all of them ASCII, as a string. */
const asciiText = (bytes: u8[]): string => {
  const parts: string[] = []
  for (const b of bytes) {
    parts.push(String.fromCharCode(toI32(b)))
  }
  return parts.join("")
}

/** The `string` and `bytes` modes: `count` writes of a `length`-byte value, one byte in `every` escaped. */
const timeTexts = (count: i32, fromBytes: boolean, length: i32, every: i32): i32 => {
  // Enough short texts that a branch predictor cannot learn where their
  // escapes are, and few enough long ones that they stay in the cache.
  const texts: i32 = length > 64 ? 64 : 1024
  const bytes: u8[][] = randomTexts(texts, length, every)
  const strings: string[] = []
  for (const text of bytes) {
    strings.push(asciiText(text))
  }
  const out = new Array<u8>(length * 6 + 16)
  const w = new JsonWriter(out, 0)
  const factor: u32 = 31
  let sum: u32 = 0
  for (let t: i32 = 0; t < texts; t += 1) {
    w.reset(out, 0)
    if (fromBytes) {
      w.stringBytes(bytes[t], 0, length)
    } else {
      w.string(strings[t])
    }
    for (let k: i32 = 0; k < w.end && k < toI32(out.length); k += 1) {
      sum = sum * factor + toU32(out[k])
    }
  }
  const t0: i64 = monotonicNanos()
  for (let i: i32 = 0; i < count; i += 1) {
    const pick: i32 = i % texts
    w.reset(out, 0)
    if (fromBytes) {
      w.stringBytes(bytes[pick], 0, length)
    } else {
      w.string(strings[pick])
    }
    const end: i32 = w.end
    const at: i32 = end > 0 ? i % end : 0
    sum = sum * factor + toU32(end) + toU32(out[at])
  }
  const elapsed: i64 = monotonicNanos() - t0
  console.log(`checksum ${sum} failed ${w.failed} count ${count} ns ${elapsed}`)
  return 0
}

export const main = (): i32 => {
  const count: i32 = toI32(process.argv.length) > 1 ? toI32(parseInt(process.argv[1])) : 2000000
  const mode: string = toI32(process.argv.length) > 2 ? process.argv[2] : ""
  if ((mode === "string" || mode === "bytes") && toI32(process.argv.length) > 4) {
    return timeTexts(
      count,
      mode === "bytes",
      toI32(parseInt(process.argv[3])),
      toI32(parseInt(process.argv[4]))
    )
  }
  const messages: string[] = []
  for (let k: i32 = 0; k < 64; k += 1) {
    messages.push(`Hello, World! ${k}`)
  }
  const numbers: f64[] = []
  for (let k: i32 = 0; k < 64; k += 1) {
    const x: f64 = toF64(k)
    const shape: i32 = k % 8
    const sign: f64 = k % 3 === 0 ? -1.0 : 1.0
    if (shape === 0) {
      numbers.push(sign * x * 1000.0)
    } else if (shape === 1) {
      numbers.push(sign * (x + 0.5))
    } else if (shape === 2) {
      numbers.push((sign * (x + 1.0)) / 3.0)
    } else if (shape === 3) {
      numbers.push(sign * (x + 1.0) * 1.0e21)
    } else if (shape === 4) {
      numbers.push(sign * (x + 1.0) * 1.0e-9)
    } else if (shape === 5) {
      numbers.push(sign * Math.sqrt(x + 2.0))
    } else if (shape === 6) {
      numbers.push(sign * (x + 1.0) * 1.0e300)
    } else {
      numbers.push(sign * (x + 1.0) * 0.1)
    }
  }
  // The mode is chosen here, before the clock starts: the loop branches on a
  // boolean it never changes, not on a string compare. 256 bytes hold eight
  // doubles of up to 24 bytes each with their commas; the object modes use
  // under 40 of them.
  const doubles: boolean = mode === "f64"
  const out = new Array<u8>(256)
  const w = new JsonWriter(out, 0)
  if (mode === "pretty") {
    w.setIndent(2)
  }
  let sum: u32 = 0
  const factor: u32 = 31
  const t0: i64 = monotonicNanos()
  for (let i: i32 = 0; i < count; i += 1) {
    const pick: i32 = i % 64
    w.reset(out, 0)
    if (doubles) {
      w.beginArray()
      for (let j: i32 = 0; j < 8; j += 1) {
        const at: i32 = (pick + j * 9) % 64
        w.f64(at < toI32(numbers.length) ? numbers[at] : toF64(0))
      }
      w.endArray()
    } else {
      w.beginObject()
      w.key("message")
      w.string(pick < toI32(messages.length) ? messages[pick] : "")
      w.endObject()
    }
    const end: i32 = w.end
    for (let k: i32 = 0; k < end && k < toI32(out.length); k += 1) {
      sum = sum * factor + toU32(out[k])
    }
  }
  const elapsed: i64 = monotonicNanos() - t0
  console.log(`checksum ${sum} failed ${w.failed} count ${count} ns ${elapsed}`)
  return 0
}
