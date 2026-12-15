// The sqlite-feed's field mix, written without the database: twenty post
// objects a feed, `{"posts":[{"id":…,"body":"…","created_at":"…","author":"…",
// "like_count":…},…]}`, from pre-encoded pieces as bench/sqlite-feed/main.ts's
// `before` writes them. The fixed keys are module-constant arrays copied with
// `copyBytes`; `body`, `created_at` and `author` go through `jsonPutString`
// (natively the runtime's `nish_json_put_string`); the two integers through
// `putDecimalI32`. The 64 posts of the pool are drawn as bench/sqlite/twin.c's
// seed draws them: a body of one to three sentences of four to fourteen words
// (24 to 265 bytes in this pool, median 119: 62 take the long walk, two of 32
// bytes or fewer the short one), a 24-byte timestamp
// and an `adjective_noun_n` author (both the short walk). Four bodies in 64
// hold a byte that needs an escape: two a quote, two a newline.
//
// `process.argv[1]` is the number of feeds (default 20000). They are written
// sixteen at a time, each into its own 16 KB slot, and only the writes are
// timed; then every byte of the sixteen is folded into an FNV-1a checksum,
// untimed, so the optimiser can drop no write and the fold costs the clock
// nothing. `bench/json-fields/run.mjs` builds, times and checks it.
import { copyBytes, putDecimalI32 } from "nish/bytes"
import { jsonPutString } from "nish/json"

/** `{"posts":[` */
const OPEN_FEED: readonly u8[] = [123, 34, 112, 111, 115, 116, 115, 34, 58, 91]
/** `{"id":` */
const OPEN_ID: readonly u8[] = [123, 34, 105, 100, 34, 58]
/** `,"body":` */
const KEY_BODY: readonly u8[] = [44, 34, 98, 111, 100, 121, 34, 58]
/** `,"created_at":` */
const KEY_CREATED: readonly u8[] = [44, 34, 99, 114, 101, 97, 116, 101, 100, 95, 97, 116, 34, 58]
/** `,"author":` */
const KEY_AUTHOR: readonly u8[] = [44, 34, 97, 117, 116, 104, 111, 114, 34, 58]
/** `,"like_count":` */
const KEY_LIKES: readonly u8[] = [44, 34, 108, 105, 107, 101, 95, 99, 111, 117, 110, 116, 34, 58]
/** `]}` */
const CLOSE_FEED: readonly u8[] = [93, 125]

const POOL: i32 = 64
const PER_FEED: i32 = 20
const SLOTS: i32 = 16
/** Room for one feed: twenty objects of at most about 620 bytes each. */
const ROOM: i32 = 16384

/** twin.c's word list, its first 32. */
const wordsOf = (): string[] => [
  "server",
  "database",
  "request",
  "latency",
  "cache",
  "index",
  "query",
  "benchmark",
  "cpu",
  "memory",
  "disk",
  "network",
  "users",
  "coffee",
  "deploy",
  "release",
  "bug",
  "feature",
  "rewrite",
  "refactor",
  "commit",
  "review",
  "shipping",
  "measuring",
  "fast",
  "slow",
  "cheap",
  "simple",
  "boring",
  "weird",
  "honest",
  "tired",
]
/** The author names' first parts. */
const adjectivesOf = (): string[] => ["quiet", "rapid", "brave", "lucky", "sleepy", "bold", "calm", "eager"]
/** The author names' second parts. */
const nounsOf = (): string[] => ["otter", "falcon", "badger", "heron", "lynx", "panda", "raven", "walrus"]

/** A u32 linear congruential generator; it wraps by its type, and run.mjs's twin draws the same numbers. */
class Draw {
  s: u32 = 42

  /** A number in `[0, n)`. */
  pick(n: i32): i32 {
    const a: u32 = 1664525
    const c: u32 = 1013904223
    this.s = this.s * a + c
    return toI32((this.s >> 8) % toU32(n))
  }
}

/** `v`, below 1000, in two digits (`width` 2, `v` below 100) or three, zero-padded. */
const padded = (v: i32, width: i32): string => `${(width === 3 ? 1000 : 100) + v}`.substring(1)

/** The bytes of an ASCII `text`. */
const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return out
}

/** Post `i`'s body, drawn as twin.c's `body` draws one: one to three sentences of four to fourteen words. */
const bodyOf = (d: Draw, words: string[], i: i32): u8[] => {
  const pieces: string[] = []
  const sentences: i32 = 1 + d.pick(3)
  for (let s: i32 = 0; s < sentences; s += 1) {
    const many: i32 = 4 + d.pick(11)
    for (let w: i32 = 0; w < many; w += 1) {
      const k: i32 = d.pick(toI32(words.length))
      pieces.push(k >= 0 && k < toI32(words.length) ? words[k] : "")
    }
    const e: i32 = d.pick(3)
    const last: i32 = toI32(pieces.length) - 1
    if (last >= 0 && last < toI32(pieces.length)) {
      pieces[last] = `${pieces[last]}${".!?".substring(e, e + 1)}`
    }
  }
  const t: string = pieces.join(" ")
  const b: u8[] = bytesOf(t)
  if (toI32(b.length) > 0 && b[0] >= 97 && b[0] <= 122) {
    b[0] = b[0] - 32
  }
  const mid: i32 = toI32(b.length) / 2
  if (i % 32 === 7 && mid < toI32(b.length)) {
    b[mid] = 34
  } else if (i % 32 === 23 && mid < toI32(b.length)) {
    b[mid] = 10
  }
  return b
}

/** The pool index of the `k`th post of feed `f`. */
const pickOf = (f: i32, k: i32): i32 => (f * 7 + k * 3) % POOL

/** Writes `bytes` at `at`, answering the end, or -1 when they do not fit. */
const put = (out: u8[], at: i32, bytes: readonly u8[]): i32 => {
  const n: i32 = toI32(bytes.length)
  if (at < 0 || n > toI32(out.length) - at) {
    return -1
  }
  copyBytes(out, at, bytes, 0, n)
  return at + n
}

/** Writes feed `f` into `out` from `at` and answers its end, or -1 when it does not fit. */
const writeFeed = (
  out: u8[],
  at0: i32,
  f: i32,
  bodies: u8[][],
  times: u8[][],
  authors: u8[][],
  likes: i32[]
): i32 => {
  let at: i32 = put(out, at0, OPEN_FEED)
  for (let k: i32 = 0; k < PER_FEED; k += 1) {
    const i: i32 = pickOf(f, k)
    if (
      i < 0 ||
      i >= toI32(bodies.length) ||
      i >= toI32(times.length) ||
      i >= toI32(authors.length) ||
      i >= toI32(likes.length)
    ) {
      return -1
    }
    if (k > 0) {
      if (at < 0 || at >= toI32(out.length)) {
        return -1
      }
      out[at] = 44
      at += 1
    }
    at = put(out, at, OPEN_ID)
    if (at < 0) {
      return -1
    }
    at = putDecimalI32(out, at, 500000 - f * PER_FEED - k)
    at = put(out, at, KEY_BODY)
    if (at < 0) {
      return -1
    }
    const body: u8[] = bodies[i]
    at = jsonPutString(out, at, body, 0, toI32(body.length))
    at = put(out, at, KEY_CREATED)
    if (at < 0) {
      return -1
    }
    const time: u8[] = times[i]
    at = jsonPutString(out, at, time, 0, toI32(time.length))
    at = put(out, at, KEY_AUTHOR)
    if (at < 0) {
      return -1
    }
    const author: u8[] = authors[i]
    at = jsonPutString(out, at, author, 0, toI32(author.length))
    at = put(out, at, KEY_LIKES)
    if (at < 0) {
      return -1
    }
    at = putDecimalI32(out, at, likes[i])
    if (at < 0 || at >= toI32(out.length)) {
      return -1
    }
    out[at] = 125
    at += 1
  }
  return put(out, at, CLOSE_FEED)
}

export const main = (): i32 => {
  const asked: i32 = toI32(process.argv.length) > 1 ? toI32(parseInt(process.argv[1])) : 20000
  const batches: i32 = (asked + SLOTS - 1) / SLOTS
  const d = new Draw()
  const words: string[] = wordsOf()
  const adjectives: string[] = adjectivesOf()
  const nouns: string[] = nounsOf()
  const bodies: u8[][] = []
  const times: u8[][] = []
  const authors: u8[][] = []
  const likes: i32[] = []
  for (let i: i32 = 0; i < POOL; i += 1) {
    bodies.push(bodyOf(d, words, i))
    const month: i32 = 1 + d.pick(12)
    const day: i32 = 1 + d.pick(28)
    const hour: i32 = d.pick(24)
    const minute: i32 = d.pick(60)
    const second: i32 = d.pick(60)
    const milli: i32 = d.pick(1000)
    times.push(
      bytesOf(
        `2025-${padded(month, 2)}-${padded(day, 2)}T${padded(hour, 2)}:${padded(minute, 2)}:${padded(second, 2)}.${padded(milli, 3)}Z`
      )
    )
    const a: i32 = d.pick(toI32(adjectives.length))
    const n: i32 = d.pick(toI32(nouns.length))
    const id: i32 = 1 + d.pick(50000)
    authors.push(
      bytesOf(
        `${a >= 0 && a < toI32(adjectives.length) ? adjectives[a] : ""}_${n >= 0 && n < toI32(nouns.length) ? nouns[n] : ""}_${id}`
      )
    )
    likes.push(d.pick(1000))
  }

  const out = new Array<u8>(SLOTS * ROOM)
  const ends: i32[] = new Array<i32>(SLOTS)
  ends.fill(0)
  let sum: u32 = 2166136261
  const prime: u32 = 16777619
  let bytes: i64 = 0
  let elapsed: i64 = 0
  for (let b: i32 = 0; b < batches; b += 1) {
    const t0: i64 = monotonicNanos()
    for (let s: i32 = 0; s < SLOTS; s += 1) {
      const end: i32 = writeFeed(out, s * ROOM, b * SLOTS + s, bodies, times, authors, likes)
      if (s < toI32(ends.length)) {
        ends[s] = end
      }
    }
    elapsed += monotonicNanos() - t0
    for (let s: i32 = 0; s < SLOTS && s < toI32(ends.length); s += 1) {
      const end: i32 = ends[s]
      if (end < 0) {
        console.log(`json-fields: feed ${b * SLOTS + s} did not fit`)
        return 1
      }
      for (let j: i32 = s * ROOM; j < end && j < toI32(out.length); j += 1) {
        sum = (sum ^ toU32(out[j])) * prime
      }
      bytes += toI64(end - s * ROOM)
    }
  }
  console.log(
    `checksum ${sum} feeds ${batches * SLOTS} objects ${batches * SLOTS * PER_FEED} bytes ${bytes} ns ${elapsed}`
  )
  return 0
}
