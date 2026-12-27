// What a server keeps of the bodies it has sent, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Seven clients take one large file each, one after another. After each,
//      another client's request is left unanswered, so the next file goes
//      out on a request that has sent nothing yet. The memory the first body
//      waited in serves the other six.
//   2. The same with a body the program writes piece by piece from one array.
//   3. Twenty clients leave, and twenty more (five over h2c) take nothing until
//      `idleTimeout` ends them, while the program has not ended their responses and never
//      will: what waited for them is given back when they go.
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { RoundClient, WAIT_NANOS } from "./client"
import { RoundRig, SIZE, WWW } from "./rig"

/** How many bodies are taken in items 1 and 2. */
const ROUNDS: i32 = 7

/** How many responses are left unread each way in item 3. */
const REPEATS: i32 = 20

/**
 * The same over h2c where the server ends them: an HTTP/2 stall is timed from
 * one of the once-a-second sweeps to another, about three seconds a response.
 */
const H2_STALLS: i32 = 5

/** The most the program may grow, in KiB, after the first body: less than one more of them. */
const CEILING_KIB: i64 = toI64(SIZE) / 1024

/** `idleTimeout` where it must not end a case, and where it must. */
const LONG_MS: i32 = 60000
const SHORT_MS: i32 = 200

/** One write of the file. */
const BLOCK: i32 = 1000000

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

/** Item 3: `count` clients that read nothing of a response the program never ends, and leave or are ended for it. */
const unread = (t: Suite, label: string, rig: RoundRig, port: i32, leave: boolean, count: i32): void => {
  let first: i64 = 0
  let ended: i32 = 0
  for (let k: i32 = 0; k < count; k++) {
    const client = new RoundClient(rig, port, "/open")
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
      unread(t, `${name} ${leave ? "client gone" : "idle timeout"}`, rig, port, leave, c === 1 && !leave ? H2_STALLS : REPEATS)
      rig.unlisten()
    }
  }
  unlinkSync(file).isOk()
  return t.done()
}
