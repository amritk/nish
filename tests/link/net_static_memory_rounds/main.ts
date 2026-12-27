// What a server keeps of the bodies it has sent, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Seven clients take one large file each, one after another. After each,
//      another client's request is left unanswered, so the next file goes
//      out on a request that has sent nothing yet. The memory the first body
//      waited in serves the other six.
//   2. The same with a body the program writes piece by piece from one array.
//   3. Twenty clients leave, and three more take nothing until `idleTimeout`
//      ends them, while the program has not ended their responses and never
//      will: what waited for them is given back when they go.
//   4. Twenty clients leave a response the program has ended, before reading
//      any of it, and the next client gets its own answer, not what was left.
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { RoundClient, WAIT_NANOS } from "./client"
import { RoundRig, SIZE, WWW } from "./rig"

/** How many bodies are taken in items 1 and 2. */
const ROUNDS: i32 = 7

/** How many clients leave their responses unread in each case of items 3 and 4. */
const REPEATS: i32 = 20

/**
 * How many the server ends for taking nothing: each waits on a sweep that comes
 * once a second, and over h2c on about three of them.
 */
const STALLS: i32 = 3

/** The most the program may grow, in KiB, after the first body: less than one more of them. */
const CEILING_KIB: i64 = toI64(SIZE) / 1024

/** `idleTimeout` where it must not end a case, and where it must. */
const LONG_MS: i32 = 60000
const SHORT_MS: i32 = 200

/** One write of the file. */
const BLOCK: i32 = 1000000

/** The last byte of the file. */
const LAST_LETTER: i32 = 97 + ((BLOCK - 1) % 26)

/** Writes the file: false when a write fails. */
const writeBig = (path: string): boolean => {
  const bytes: u8[] = new Array<u8>(BLOCK)
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    bytes[k] = toU8(97 + (k % 26))
  }
  const text: string = String.fromBytes(bytes, 0, BLOCK)
  let ok: boolean = writeFileSync(path, "").isOk()
  for (let at: i32 = 0; at < SIZE && ok; at += BLOCK) {
    ok = appendFileSync(path, text).isOk()
  }
  return ok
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
  t.ok(`${label}: and the first one's memory serves the rest`, grown < CEILING_KIB)
  if (grown >= CEILING_KIB) {
    console.log(`      grew ${grown} KiB over ${ROUNDS - 1} bodies of ${SIZE / 1024} KiB`)
  }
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
  t.ok(`${label}: and what waited on it is given back`, grown < CEILING_KIB)
  if (grown >= CEILING_KIB) {
    console.log(`      grew ${grown} KiB over ${count - 1} bodies of ${SIZE / 1024} KiB`)
  }
}

export const main = (): i32 => {
  const t = new Suite("net static memory rounds")
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_memory_rounds").isOk()
  mkdirSync(WWW).isOk()
  const file: string = `${WWW}/big.txt`
  t.ok("the fixture is written", writeBig(file))
  const carriers: string[] = ["HTTP/1.1", "h2c", "HttpHandler"]
  for (let c: i32 = 0; c < toI32(carriers.length); c++) {
    const name: string = carriers[c]
    for (const path of ["/static/big.txt", "/made"]) {
      const rig = new RoundRig(LONG_MS)
      const port: i32 = c === 0 ? rig.h1Port : c === 1 ? rig.h2cPort : rig.handlerPort
      rounds(t, `${name} ${path}`, rig, port, path)
      rig.unlisten()
    }
    for (const leave of [true, false]) {
      const rig = new RoundRig(leave ? LONG_MS : SHORT_MS)
      const port: i32 = c === 0 ? rig.h1Port : c === 1 ? rig.h2cPort : rig.handlerPort
      unread(t, `${name} ${leave ? "client gone" : "idle timeout"}`, rig, port, "/open", leave, leave ? REPEATS : STALLS)
      rig.unlisten()
    }
    const rig = new RoundRig(LONG_MS)
    const port: i32 = c === 0 ? rig.h1Port : c === 1 ? rig.h2cPort : rig.handlerPort
    unread(t, `${name} client gone after the end`, rig, port, "/made", true, REPEATS)
    const next = new RoundClient(rig, port, "/static/big.txt")
    t.eqI32(`${name} client gone after the end: and no piece of any body is refused`, rig.refused, 0)
    // The file ends in a letter and the bodies left behind are all zero bytes.
    const own: boolean = next.readAll(toI64(SIZE)) && next.final === LAST_LETTER
    t.ok(`${name} client gone after the end: and the next client gets its own answer`, own)
    next.close()
    rig.unlisten()
  }
  unlinkSync(file).isOk()
  return t.done()
}
