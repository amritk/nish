// What the client halves of `net_fetch_async_h2_pool` share: fetches made
// together, and the reading of the servers' log.
import { awaitAll } from "nish:async"
import { readdirSync } from "nish:fs"
import { FetchPool, HTTP_E_NONE, HTTP_E_POOL_FULL, HttpOptions, RequestInit, fetch } from "nish/net/fetch"

/** Fetches of `${url}${i}` made together, and what each was answered. */
export class Batch {
  url: string
  options: HttpOptions
  pool: FetchPool | null
  method: string = "GET"
  body: u8[] | null = null
  codes: i32[] = []
  conns: string[] = []
  texts: string[] = []
  /** Asked for, unpooled, once `releaseAt` of them were refused; empty for never. */
  release: string = ""
  releaseAt: i32 = 0
  refused: i32 = 0
  /** How many the batch has: a lane past it does nothing. */
  count: i32 = 1

  constructor(url: string, options: HttpOptions, pool: FetchPool | null) {
    this.url = url
    this.options = options
    this.pool = pool
  }

  /** Makes room for the answers of `count` fetches. */
  clear(count: i32): void {
    this.codes = []
    this.conns = []
    this.texts = []
    this.refused = 0
    for (let i: i32 = 0; i < count; i += 1) {
      this.codes.push(toI32(-1))
      this.conns.push("")
      this.texts.push("")
    }
    this.count = count
  }

  /** How many ended with `code`. */
  ended(code: i32): i32 {
    let n: i32 = 0
    for (const c of this.codes) {
      n += c === code ? 1 : 0
    }
    return n
  }

  /** How many different connections answered. */
  links(): i32 {
    const seen: string[] = []
    for (const c of this.conns) {
      if (c !== "" && seen.indexOf(c) < 0) {
        seen.push(c)
      }
    }
    return toI32(seen.length)
  }
}

/** The body a GET of `url` on a connection of its own is answered. */
export const ask = async (url: string, options: HttpOptions): Promise<string> => {
  const init: RequestInit = new RequestInit()
  init.options = options
  const r = await fetch(url, init)
  if (r.isErr()) {
    return `error ${r.error.code}: ${r.error.text}`
  }
  return r.value.text()
};

export const one = async (b: Batch, i: i32): Promise<i32> => {
  if (i >= b.count) {
    return 0
  }
  const init: RequestInit = new RequestInit()
  init.options = b.options
  init.pool = b.pool
  init.method = b.method
  init.body = b.body
  const r = await fetch(`${b.url}${i}`, init)
  if (r.isErr()) {
    b.codes[i] = r.error.code
    b.texts[i] = r.error.text
    if (r.error.code === HTTP_E_POOL_FULL) {
      b.refused += 1
      if (b.refused === b.releaseAt) {
        await ask(b.release, b.options)
      }
    }
    return 0
  }
  const id: string | null = r.value.header("x-conn")
  b.codes[i] = HTTP_E_NONE
  b.conns[i] = id !== null ? id : "none"
  b.texts[i] = r.value.text()
  return 1
};

/** Fetches `from` to `from + 7` of `b` at once, less those from `b.count` on. */
const eight = async (b: Batch, from: i32): Promise<i32> => {
  const [p, q, r, s, t, u, v, w] = await awaitAll(
    one(b, from), one(b, from + 1), one(b, from + 2), one(b, from + 3),
    one(b, from + 4), one(b, from + 5), one(b, from + 6), one(b, from + 7),
  )
  return p + q + r + s + t + u + v + w
};

/** Makes `count` fetches of `b` at once, 64 at most; how many were answered. */
export const together = async (b: Batch, count: i32): Promise<i32> => {
  b.clear(count)
  const [p, q, r, s, t, u, v, w] = await awaitAll(
    eight(b, 0), eight(b, 8), eight(b, 16), eight(b, 24),
    eight(b, 32), eight(b, 40), eight(b, 48), eight(b, 56),
  )
  return p + q + r + s + t + u + v + w
};

/** Whether `text` is `c` over and over. */
export const only = (text: string, c: i32): boolean => {
  for (let i: i32 = 0; i < toI32(text.length); i += 1) {
    if (text.charCodeAt(i) !== c) {
      return false
    }
  }
  return true
}

export const small = (): u8[] => {
  const b: u8[] = [toU8(1), toU8(2), toU8(3)]
  return b
}

/** How many lines of `log` are exactly `line`. */
export const timesIn = (log: string, line: string): i32 => {
  const row: string = `${line}\n`
  let n: i32 = 0
  let rest: string = log
  let at: i32 = rest.indexOf(row)
  while (at >= 0) {
    n += at === 0 || rest.charCodeAt(at - 1) === 10 ? 1 : 0
    rest = rest.slice(at + toI32(row.length) - 1)
    at = rest.indexOf(row)
  }
  return n
}

/** How often `log` has each of `count` requests of `b`: `twos` of them twice, the rest once. */
export const arrived = (log: string, b: Batch, path: string, count: i32, twos: i32): boolean => {
  let once: i32 = 0
  let twice: i32 = 0
  for (let i: i32 = 0; i < count; i += 1) {
    const n: i32 = timesIn(log, `${b.method} ${path}${i}`)
    once += n === 1 ? 1 : 0
    twice += n === 2 ? 1 : 0
  }
  const ok: boolean = once === count - twos && twice === twos
  if (!ok) {
    console.log(`  ${once} arrived once and ${twice} twice, of ${count}`)
  }
  return ok
}

export const said = (what: string, ok: boolean): boolean => {
  if (!ok) {
    console.log(`  ${what}`)
  }
  return ok
}

/** How many descriptors this process has open. */
export const descriptors = (): i32 => {
  const all = readdirSync("/proc/self/fd")
  return all.ok ? toI32(all.value.length) : -1
}
