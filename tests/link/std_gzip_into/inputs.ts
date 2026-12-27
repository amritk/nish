// The inputs `std_gzip_into` and `std_gzip_small` compress: the edges of the
// 32 KB window, a feed of small JSON objects, and seeded inputs of every
// shape. Shared, so the two encoders are tested on the same bytes.

const HEX: string = "0123456789abcdef"

/** `b[0 .. n)` as lower-case hex. */
export const hex = (b: u8[], n: i32): string => {
  const parts: string[] = []
  for (let i: i32 = 0; i < n && i < toI32(b.length); i++) {
    const v: i32 = toI32(b[i])
    parts.push(HEX.substring(v >> 4, (v >> 4) + 1))
    parts.push(HEX.substring(v & 15, (v & 15) + 1))
  }
  return parts.join("")
}

/** The generator: x' = (x * 1103515245 + 12345) mod 2^31, answering x' >> 16. */
export class Lcg {
  x: i64

  constructor(seed: i64) {
    this.x = seed
  }

  next(): i32 {
    this.x = (this.x * 1103515245 + 12345) % 2147483648
    return toI32(this.x >> 16)
  }
}

/** The bytes of an ASCII string, appended to `out`. */
export const put = (out: u8[], text: string): void => {
  for (let i: i32 = 0; i < toI32(text.length); i++) {
    out.push(toU8(text.charCodeAt(i)))
  }
}

/** `n` bytes of seeded noise. */
export const noise = (n: i32, seed: i64): u8[] => {
  const next = new Lcg(seed)
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(next.next() & 255))
  }
  return out
}

/** `n` copies of the byte `b`. */
export const run = (n: i32, b: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < n; i++) {
    out.push(toU8(b))
  }
  return out
}

/**
 * 258 noise bytes, zeros, then the same 258 bytes again `d` bytes after the
 * first: at `d` 32,768 the repeat is in the window, at 32,769 it is not.
 */
export const farOf = (d: i32): u8[] => {
  const out: u8[] = noise(258, 5)
  while (toI32(out.length) < d) {
    out.push(0)
  }
  for (let i: i32 = 0; i < 258; i++) {
    out.push(out[i])
  }
  return out
}

const ADJ: string = "quiet brave lucky swift calm bright eager gentle"
const NOUN: string = "river falcon maple comet harbor meadow ember willow"
const WORDS: string = "the a new post about today with and is my great day for code coffee just shipped this week love"

/** The space-separated words of `text`. */
const words = (text: string): string[] => {
  const out: string[] = []
  let from: i32 = 0
  while (from <= toI32(text.length)) {
    let space: i32 = text.indexOf(" ", from)
    if (space < 0) {
      space = toI32(text.length)
    }
    out.push(text.substring(from, space))
    from = space + 1
  }
  return out
}

/** Two decimal digits of `n`. */
export const two = (n: i32): string => (n < 10 ? `0${n}` : `${n}`)

/** The seeded feed: a JSON array of 20 small posts, about 3.6 KB. */
export const feed = (): u8[] => {
  const next = new Lcg(2026)
  const adj: string[] = words(ADJ)
  const noun: string[] = words(NOUN)
  const said: string[] = words(WORDS)
  const out: u8[] = []
  put(out, "[")
  for (let k: i32 = 0; k < 20; k++) {
    if (k > 0) {
      put(out, ",")
    }
    const author: string = `${adj[next.next() % 8]}_${noun[next.next() % 8]}_${100 + next.next() % 900}`
    const text: string[] = []
    for (let w: i32 = 0; w < 10; w++) {
      text.push(said[next.next() % 20])
    }
    const when: string = `2026-${two(1 + next.next() % 12)}-${two(1 + next.next() % 28)}T${two(next.next() % 24)}:${two(next.next() % 60)}:${two(next.next() % 60)}Z`
    put(
      out,
      `{"id":${100000 + next.next()},"author":"${author}","text":"${text.join(" ")}","created_at":"${when}","like_count":${next.next() % 10},"reply_count":${next.next() % 10},"reposted":${next.next() % 2 === 0 ? "true" : "false"},"lang":"en","source":"web"}`
    )
  }
  put(out, "]")
  return out
}

/** Seeded input `k`: noise, a small alphabet, byte runs, or copies from up to 40,000 back. */
export const prop = (k: i32): u8[] => {
  const next = new Lcg(toI64(k) * 7919 + 17)
  const n: i32 = next.next() % 8 === 0 ? next.next() % 70001 : next.next() % 4097
  const kind: i32 = next.next() % 4
  const out: u8[] = []
  let d: i32 = 1
  let b: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    if (kind === 0) {
      out.push(toU8(next.next() & 255))
    } else if (kind === 1) {
      out.push(toU8(97 + next.next() % 4))
    } else if (kind === 2) {
      if (next.next() % 32 === 0) {
        b = next.next() & 255
      }
      out.push(toU8(b))
    } else {
      if (i % 64 === 0) {
        d = 1 + next.next() % 40000
      }
      const back: i32 = i - d
      out.push(back >= 0 && back < toI32(out.length) && next.next() % 16 !== 0 ? out[back] : toU8(next.next() & 255))
    }
  }
  return out
}
