// A JSON feed under an instruction count: twenty post objects a feed, written
// the way a server that answers with a feed writes them, from pre-encoded
// pieces rather than through a writer. The fixed bytes of each object (`{"id":`,
// `,"username":`, `,"body":`, `,"created_at":`, `}`) are module-constant
// arrays copied with `copyBytes`; the three strings go through
// `jsonPutString`, natively the runtime's `nish_json_put_string`; the id goes
// through `putDecimalI32`. The bodies are 10 to 120 bytes, and one in four
// holds a byte that needs an escape (`"`, `\`, a newline, a tab or a control
// byte). Before the loop, one feed is held to `JSON.stringify` of the same
// objects, byte for byte; the program fails if it differs. It prints the sum
// of the feeds' lengths and a byte of each.
import { copyBytes, putDecimalI32 } from "nish/bytes"
import { JsonWriter, jsonPutString } from "nish/json"
import { jsonEncode } from "nish/json-typed"

/** `{"id":` */
const OPEN_ID: readonly u8[] = [123, 34, 105, 100, 34, 58]
/** `,"username":` */
const KEY_USERNAME: readonly u8[] = [44, 34, 117, 115, 101, 114, 110, 97, 109, 101, 34, 58]
/** `,"body":` */
const KEY_BODY: readonly u8[] = [44, 34, 98, 111, 100, 121, 34, 58]
/** `,"created_at":` */
const KEY_CREATED: readonly u8[] = [44, 34, 99, 114, 101, 97, 116, 101, 100, 95, 97, 116, 34, 58]

const CLOSE: i32 = 125
const COMMA: i32 = 44
/** `{"posts":[` */
const OPEN_FEED: readonly u8[] = [123, 34, 112, 111, 115, 116, 115, 34, 58, 91]
/** `]}` */
const CLOSE_FEED: readonly u8[] = [93, 125]

const POOL: i32 = 64
const PER_FEED: i32 = 20
/** Room for one feed: twenty objects of at most about 260 bytes each. */
const ROOM: i32 = 8192

const TEXT: string =
  "the quick brown fox jumps over the lazy dog while seven wizards box quietly and a jovial sphinx judges every vow of the quartz"

/** The five kinds of byte a body may need escaped: a quote, a backslash, a newline, a tab and a control byte. */
const ESCAPED: string = '"\\\n\t\u0001'

class Feed {
  posts: Post[] = []
}

class Post {
  id: i32 = 0
  username: string = ""
  body: string = ""
  // biome-ignore lint/style/useNamingConvention: the JSON key the feed writes
  created_at: string = ""
}

/** The bytes of an ASCII `text`. */
const bytesOf = (text: string): u8[] => {
  const out = new Array<u8>(toI32(text.length))
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(text.length); i += 1) {
    out[i] = toU8(text.charCodeAt(i))
  }
  return out
}

/** Post `i`'s body: 10 to 120 bytes of `TEXT`, one in four with a byte that needs an escape in its middle. */
const bodyOf = (i: i32): string => {
  const len: i32 = 10 + ((i * 53) % 111)
  const mid: i32 = len / 2
  if (i % 4 !== 1) {
    return TEXT.substring(0, len)
  }
  const kind: i32 = (i / 4) % 5
  return TEXT.substring(0, mid) + ESCAPED.substring(kind, kind + 1) + TEXT.substring(mid, len - 1)
}

/** Post `i` of the pool, as an object; its id is set per feed. */
const postOf = (i: i32): Post => {
  const p = new Post()
  p.username = `user_${(i * 7919) % 100000}`
  p.body = bodyOf(i)
  const day: i32 = 1 + (i % 28)
  p.created_at = `2026-11-${day < 10 ? "0" : ""}${day}T${10 + (i % 12)}:${10 + (i % 50)}:${10 + ((i * 3) % 50)}Z`
  return p
}

/** The id of the `k`th post of feed `f`. */
const idOf = (f: i32, k: i32): i32 => (f * PER_FEED + k) * 37 - 1000

/** The pool index of the `k`th post of feed `f`. */
const pickOf = (f: i32, k: i32): i32 => (f * 7 + k * 3) % POOL

/** Writes feed `f` into `out` from 0 and answers its length, or -1 when it does not fit. */
const writeFeed = (out: u8[], f: i32, users: u8[][], bodies: u8[][], times: u8[][]): i32 => {
  if (toI32(OPEN_FEED.length) > toI32(out.length)) {
    return -1
  }
  copyBytes(out, 0, OPEN_FEED, 0, toI32(OPEN_FEED.length))
  let at: i32 = toI32(OPEN_FEED.length)
  for (let k: i32 = 0; k < PER_FEED; k += 1) {
    const i: i32 = pickOf(f, k)
    if (i < 0 || i >= toI32(users.length) || i >= toI32(bodies.length) || i >= toI32(times.length)) {
      return -1
    }
    if (k > 0) {
      if (at < 0 || at >= toI32(out.length)) {
        return -1
      }
      out[at] = toU8(COMMA)
      at += 1
    }
    if (at < 0 || toI32(OPEN_ID.length) > toI32(out.length) - at) {
      return -1
    }
    copyBytes(out, at, OPEN_ID, 0, toI32(OPEN_ID.length))
    at = putDecimalI32(out, at + toI32(OPEN_ID.length), idOf(f, k))
    if (at < 0 || toI32(KEY_USERNAME.length) > toI32(out.length) - at) {
      return -1
    }
    copyBytes(out, at, KEY_USERNAME, 0, toI32(KEY_USERNAME.length))
    const user: u8[] = users[i]
    at = jsonPutString(out, at + toI32(KEY_USERNAME.length), user, 0, toI32(user.length))
    if (at < 0 || toI32(KEY_BODY.length) > toI32(out.length) - at) {
      return -1
    }
    copyBytes(out, at, KEY_BODY, 0, toI32(KEY_BODY.length))
    const body: u8[] = bodies[i]
    at = jsonPutString(out, at + toI32(KEY_BODY.length), body, 0, toI32(body.length))
    if (at < 0 || toI32(KEY_CREATED.length) > toI32(out.length) - at) {
      return -1
    }
    copyBytes(out, at, KEY_CREATED, 0, toI32(KEY_CREATED.length))
    const time: u8[] = times[i]
    at = jsonPutString(out, at + toI32(KEY_CREATED.length), time, 0, toI32(time.length))
    if (at < 0 || at >= toI32(out.length)) {
      return -1
    }
    out[at] = toU8(CLOSE)
    at += 1
  }
  if (at < 0 || toI32(CLOSE_FEED.length) > toI32(out.length) - at) {
    return -1
  }
  copyBytes(out, at, CLOSE_FEED, 0, toI32(CLOSE_FEED.length))
  return at + toI32(CLOSE_FEED.length)
}

export const main = (): i32 => {
  const n: i32 = 26500 // bench:n
  const posts: Post[] = []
  const users: u8[][] = []
  const bodies: u8[][] = []
  const times: u8[][] = []
  for (let i: i32 = 0; i < POOL; i += 1) {
    const p = postOf(i)
    posts.push(p)
    users.push(bytesOf(p.username))
    bodies.push(bytesOf(p.body))
    times.push(bytesOf(p.created_at))
  }
  const out = new Array<u8>(ROOM)

  // Feed 1 against `jsonEncode` of the same twenty objects, whose text is
  // `JSON.stringify`'s (docs/LANGUAGE.md, "Encoding is `JSON.stringify`'s
  // text"; `JSON.stringify` itself is not a native builtin).
  const check = new Feed()
  for (let k: i32 = 0; k < PER_FEED; k += 1) {
    const i: i32 = pickOf(1, k)
    if (i < 0 || i >= toI32(posts.length)) {
      return 1
    }
    const q = new Post()
    q.id = idOf(1, k)
    q.username = posts[i].username
    q.body = posts[i].body
    q.created_at = posts[i].created_at
    check.posts.push(q)
  }
  const want = new Array<u8>(ROOM)
  const w = new JsonWriter(want, 0)
  jsonEncode(w, check)
  const got: i32 = writeFeed(out, 1, users, bodies, times)
  if (w.failed !== 0 || got !== w.end) {
    console.log(`json-feed: wrote ${got} bytes, jsonEncode ${w.end} (failed ${w.failed})`)
    return 1
  }
  for (let j: i32 = 0; j < got && j < toI32(want.length) && j < toI32(out.length); j += 1) {
    if (out[j] !== want[j]) {
      console.log(`json-feed: byte ${j} differs from jsonEncode`)
      return 1
    }
  }

  let sum: u64 = 0
  for (let f: i32 = 0; f < n; f += 1) {
    const len: i32 = writeFeed(out, f, users, bodies, times)
    if (len < 1 || len > toI32(out.length)) {
      return 1
    }
    sum += toU64(len) + toU64(out[len / 2])
  }
  console.log(`${sum}`)
  return 0
}
