// What a server keeps of the bodies it has sent, on `HttpServer` over
// HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Seven clients take one large file each, one after another. After each,
//      another client's request is left unanswered, so the next file goes
//      out on a request that has sent nothing yet. The memory the first body
//      waited in serves the other six.
//   2. The same with a body the program writes piece by piece from one array.
//   3. Items 1 and 2 at sixty megabytes a body, each case in a process of its
//      own, which has less than 100 MiB in memory after the seventh.
//   4. Twenty-one clients leave before reading anything, twenty-one more after
//      a quarter of the body, and twenty stop taking it until `idleTimeout`
//      ends them, every second one after a quarter. The program has not ended
//      their responses and never will: what waited for them is given back when
//      they go.
//   5. Twenty-one clients leave a response the program has ended, before reading
//      any of it, and the next client gets every byte of its own answer and
//      none of what was left. The `HttpHandler` also refuses no piece of theirs.
//   6. One client asks for a small file over and over, and for the errors
//      and ranges of it. `serve` and `serveHandler` leave nothing in the
//      arena for any of them, and `tryServeHandler` only its own `Result`.
//   7. Two clients ask for two files at the same time, and each gets its own.
//   8. One client asks for the two files in turn, and gets each one's own.
import { appendFileSync, mkdirSync, unlinkSync, writeFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { answers, apart, inTurn } from "./answers"
import { RoundClient, WAIT_NANOS } from "./client"
import { FULL_SIZE, fullSize, ranCase, ROUNDS, takeRounds } from "./full"
import { FILE_BLOCK, fileByte, LONG_MS, RoundRig, SIZE, WWW } from "./rig"

/**
 * How many clients leave their responses unread in each case of items 4 and 5.
 * Odd, because an `HttpHandler` that leaves bytes on a request refuses the
 * next response on it and gives them back then: after an even number of
 * clients the last request would be clean again.
 */
const REPEATS: i32 = 21

/**
 * How many the server ends for taking nothing more. This is most of what the
 * program takes: each waits on a sweep that comes once a second, and over h2c
 * on about three of them. Even is enough here, because the program never ends
 * these responses, so no request is used again and each would keep its bytes.
 */
const STALLS: i32 = 20

/** How much a client reads that stops part-way: a quarter of the body. */
const PART: i64 = toI64(SIZE) / 4

/** What a client does before it leaves or stalls: reads nothing, reads `PART`, or every second one reads `PART`. */
const READS_NOTHING: i32 = 0
const READS_PART: i32 = 1
const READS_BY_TURNS: i32 = 2

/** The most the program may grow, in KiB, after the first body: less than one more of them. */
const CEILING_KIB: i64 = toI64(SIZE) / 1024

/** The most one `tryServeHandler` may leave: its own `Result`. */
const RESULT_KEEPS: i64 = 16

/** `idleTimeout` where it must end a case. */
const SHORT_MS: i32 = 200

/** Writes a file of `size` bytes: false when a write fails. */
const writeBig = (path: string, size: i32): boolean => {
  const bytes: u8[] = new Array<u8>(FILE_BLOCK)
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    bytes[k] = toU8(fileByte(k))
  }
  const text: string = String.fromBytes(bytes, 0, FILE_BLOCK)
  let ok: boolean = writeFileSync(path, "").isOk()
  for (let at: i32 = 0; at < size && ok; at += FILE_BLOCK) {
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
  const rss: i64[] = []
  const whole: i32 = takeRounds(rig, port, path, holders, rss)
  const grown: i64 = rss[ROUNDS - 1] - rss[0]
  t.eqI32(`${label}: every body arrives`, whole, ROUNDS)
  bounded(t, `${label}: and the first one's memory serves the rest`, grown, ROUNDS - 1)
  for (const holder of holders) {
    holder.close()
  }
}

/** Items 4 and 5: `count` clients that read what `reads` says of the response at `path`, and leave or are ended for the rest. */
const unread = (
  t: Suite,
  label: string,
  rig: RoundRig,
  port: i32,
  path: string,
  leave: boolean,
  count: i32,
  reads: i32
): void => {
  let first: i64 = 0
  let ended: i32 = 0
  let partial: i32 = 0
  let wanted: i32 = 0
  for (let k: i32 = 0; k < count; k++) {
    const client = new RoundClient(rig, port, path)
    if (reads === READS_PART || (reads === READS_BY_TURNS && k % 2 !== 0)) {
      wanted += 1
      partial += client.readSome(PART) ? 1 : 0
    }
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
  if (reads !== READS_NOTHING) {
    t.eqI32(`${label}: a quarter of the body arrives`, partial, wanted)
  }
  t.eqI32(`${label}: every response ends`, ended, count)
  bounded(t, `${label}: and what waited on it is given back`, grown, count - 1)
}

export const main = (): i32 => {
  if (ranCase(process.argv)) {
    return 0
  }
  const t = new Suite("net static memory rounds")
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_memory_rounds").isOk()
  mkdirSync(WWW).isOk()
  const file: string = `${WWW}/big.txt`
  const full: string = `${WWW}/full.txt`
  const small: string = `${WWW}/small.txt`
  const packed: string = `${WWW}/packed.txt`
  const sibling: string = `${packed}.br`
  t.ok("the fixture is written", writeBig(file, SIZE) && writeFileSync(small, "a small file\n").isOk())
  t.ok("the file with a coded sibling is written", writeFileSync(packed, "the file as it is\n").isOk() && writeFileSync(sibling, "the br bytes\n").isOk())
  t.ok("the full-size file is written", writeBig(full, FULL_SIZE))
  const carriers: string[] = ["HTTP/1.1", "h2c", "HttpHandler"]
  for (let c: i32 = 0; c < toI32(carriers.length); c++) {
    const name: string = carriers[c]
    for (const path of ["/static/big.txt", "/made"]) {
      const rig = new RoundRig(LONG_MS, SIZE)
      const port: i32 = rig.port(c)
      rounds(t, `${name} ${path}`, rig, port, path)
      rig.unlisten()
    }
    for (const path of ["/static/full.txt", "/made"]) {
      fullSize(t, `${name} ${path} at 60 MB`, c, path)
    }
    for (const reads of [READS_NOTHING, READS_PART]) {
      const rig = new RoundRig(LONG_MS, SIZE)
      const gone: string = reads === READS_PART ? "client gone part-way" : "client gone"
      unread(t, `${name} ${gone}`, rig, rig.port(c), "/open", true, REPEATS, reads)
      rig.unlisten()
    }
    const idle = new RoundRig(SHORT_MS, SIZE)
    unread(t, `${name} idle timeout`, idle, idle.port(c), "/open", false, STALLS, READS_BY_TURNS)
    idle.unlisten()
    const rig = new RoundRig(LONG_MS, SIZE)
    const port: i32 = rig.port(c)
    unread(t, `${name} client gone after the end`, rig, port, "/made", true, REPEATS, READS_NOTHING)
    const next = new RoundClient(rig, port, "/static/big.txt")
    if (port === rig.handlerPort) {
      t.eqI32(`${name} client gone after the end: and no piece of any body is refused`, rig.refused, 0)
    }
    t.ok(`${name} client gone after the end: and the next client gets its own answer`, next.readsFile())
    next.close()
    rig.unlisten()
    const many = new RoundRig(LONG_MS, SIZE)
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
  unlinkSync(full).isOk()
  unlinkSync(small).isOk()
  unlinkSync(packed).isOk()
  unlinkSync(sibling).isOk()
  return t.done()
}
