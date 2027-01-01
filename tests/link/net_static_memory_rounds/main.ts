// What a server keeps of the bodies it has sent, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Seven clients take one large file each, one after another. After each,
//      another client's request is left unanswered, so the next file goes
//      out on a request that has sent nothing yet. The memory the first body
//      waited in serves the other six.
//   2. The same with a body the program writes piece by piece from one array.
//   3. Twenty-one clients leave, and three more take nothing until `idleTimeout`
//      ends them, while the program has not ended their responses and never
//      will: what waited for them is given back when they go.
//   4. Twenty-one clients leave a response the program has ended, before reading
//      any of it, and the next client gets every byte of its own answer and
//      none of what was left. The `HttpHandler` also refuses no piece of theirs.
//   5. One client asks for a small file over and over, and for the errors
//      and ranges of it. `serve` and `serveHandler` leave nothing in the
//      arena for any of them, and `tryServeHandler` only its own `Result`.
//   6. Two clients ask for two files at the same time, and each gets its own.
//   7. One client asks for the two files in turn, and gets each one's own.
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { answers, apart, inTurn } from "./answers"
import { RoundClient, WAIT_NANOS } from "./client"
import { FILE_BLOCK, fileByte, RoundRig, SIZE, WWW } from "./rig"

/** How many bodies are taken in items 1 and 2. */
const ROUNDS: i32 = 7

/**
 * How many clients leave their responses unread in each case of items 3 and 4.
 * Odd, because an `HttpHandler` that leaves bytes on a request refuses the
 * next response on it and gives them back then: after an even number of
 * clients the last request would be clean again.
 */
const REPEATS: i32 = 21

/**
 * How many the server ends for taking nothing: each waits on a sweep that comes
 * once a second, and over h2c on about three of them.
 */
const STALLS: i32 = 3

/** The most the program may grow, in KiB, after the first body: less than one more of them. */
const CEILING_KIB: i64 = toI64(SIZE) / 1024

/** The most one `tryServeHandler` may leave: its own `Result`. */
const RESULT_KEEPS: i64 = 16

/** `idleTimeout` where it must not end a case, and where it must. */
const LONG_MS: i32 = 60000
const SHORT_MS: i32 = 200

/** Writes the file: false when a write fails. */
const writeBig = (path: string): boolean => {
  const bytes: u8[] = new Array<u8>(FILE_BLOCK)
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    bytes[k] = toU8(fileByte(k))
  }
  const text: string = String.fromBytes(bytes, 0, FILE_BLOCK)
  let ok: boolean = writeFileSync(path, "").isOk()
  for (let at: i32 = 0; at < SIZE && ok; at += FILE_BLOCK) {
    ok = appendFileSync(path, text).isOk()
  }
  return ok
}

/** Checks the `grown` KiB that `bodies` more bodies cost against the ceiling, and prints them when they pass it. */
const bounded = (t: Suite, label: string, grown: i64, bodies: i32): void => {
  t.ok(label, grown < CEILING_KIB)
  if (grown >= CEILING_KIB) {
    console.log(`      grew ${grown} KiB over ${bodies} bodies of ${SIZE / 1024} KiB`)
  }
}

/** Items 1 and 2: `ROUNDS` bodies of `path`, each on a request of its own. */
const rounds = (t: Suite, label: string, rig: RoundRig, port: i32, path: string): void => {
  const holders: RoundClient[] = []
  let first: i64 = 0
  let whole: i32 = 0
  for (let k: i32 = 0; k < ROUNDS; k++) {
    const reader = new RoundClient(rig, port, path)
    if (reader.readAll(toI64(SIZE))) {
      whole += 1
    }
    reader.close()
    holders.push(new RoundClient(rig, port, "/hold"))
    if (k === 0) {
      first = rssKib()
    }
  }
  const grown: i64 = rssKib() - first
  t.eqI32(`${label}: every body arrives`, whole, ROUNDS)
  bounded(t, `${label}: and the first one's memory serves the rest`, grown, ROUNDS - 1)
  for (const holder of holders) {
    holder.close()
  }
}

/** Items 3 and 4: `count` clients that read nothing of the response at `path`, and leave or are ended for it. */
const unread = (t: Suite, label: string, rig: RoundRig, port: i32, path: string, leave: boolean, count: i32): void => {
  let first: i64 = 0
  let ended: i32 = 0
  for (let k: i32 = 0; k < count; k++) {
    const client = new RoundClient(rig, port, path)
    if (leave) {
      client.close()
    }
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (!rig.over(port) && monotonicNanos() < until) {
      rig.step()
    }
    if (rig.over(port)) {
      ended += 1
    }
    if (!leave) {
      client.close()
    }
    if (k === 0) {
      first = rssKib()
    }
  }
  const grown: i64 = rssKib() - first
  t.eqI32(`${label}: every response ends`, ended, count)
  bounded(t, `${label}: and what waited on it is given back`, grown, count - 1)
}

export const main = (): i32 => {
  const t = new Suite("net static memory rounds")
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_memory_rounds").isOk()
  mkdirSync(WWW).isOk()
  const file: string = `${WWW}/big.txt`
  const small: string = `${WWW}/small.txt`
  const packed: string = `${WWW}/packed.txt`
  const sibling: string = `${packed}.br`
  t.ok("the fixture is written", writeBig(file) && writeFileSync(small, "a small file\n").isOk())
  t.ok("the file with a coded sibling is written", writeFileSync(packed, "the file as it is\n").isOk() && writeFileSync(sibling, "the br bytes\n").isOk())
  const carriers: string[] = ["HTTP/1.1", "h2c", "HttpHandler"]
  for (let c: i32 = 0; c < toI32(carriers.length); c++) {
    const name: string = carriers[c]
    for (const path of ["/static/big.txt", "/made"]) {
      const rig = new RoundRig(LONG_MS)
      const port: i32 = rig.port(c)
      rounds(t, `${name} ${path}`, rig, port, path)
      rig.unlisten()
    }
    for (const leave of [true, false]) {
      const rig = new RoundRig(leave ? LONG_MS : SHORT_MS)
      const port: i32 = rig.port(c)
      unread(t, `${name} ${leave ? "client gone" : "idle timeout"}`, rig, port, "/open", leave, leave ? REPEATS : STALLS)
      rig.unlisten()
    }
    const rig = new RoundRig(LONG_MS)
    const port: i32 = rig.port(c)
    unread(t, `${name} client gone after the end`, rig, port, "/made", true, REPEATS)
    const next = new RoundClient(rig, port, "/static/big.txt")
    if (port === rig.handlerPort) {
      t.eqI32(`${name} client gone after the end: and no piece of any body is refused`, rig.refused, 0)
    }
    t.ok(`${name} client gone after the end: and the next client gets its own answer`, next.readsFile())
    next.close()
    rig.unlisten()
    const many = new RoundRig(LONG_MS)
    many.trying = false
    answers(t, name, many, many.port(c), 0)
    if (c === 2) {
      many.trying = true
      answers(t, `${name} tryServeHandler`, many, many.port(c), RESULT_KEEPS)
    }
    apart(t, name, many, many.port(c))
    inTurn(t, name, many, many.port(c))
    many.unlisten()
  }
  unlinkSync(file).isOk()
  unlinkSync(small).isOk()
  unlinkSync(packed).isOk()
  unlinkSync(sibling).isOk()
  return t.done()
}
