// A file `nish/net/static` streams is read as its client takes it, on
// `HttpServer` over HTTP/1.1 and h2c and on `HttpHandler`:
//
//   1. Clients that read nothing hold a few buffers, not their files.
//   2. A client that starts late still gets the file whole, and the file is
//      closed once it is sent, with the connection kept.
//   3. The file is closed when the client goes away, when its HTTP/2 stream is
//      reset, when it takes nothing for the carrier's `idleTimeout`, and after
//      `drain`, which lets the response finish first.
//   4. A file cut short while it is sent is followed by zeros to the length
//      the head declared, and one replaced by a rename arrives as it was.
//   5. One connection asking for longer and longer parts of a file holds the
//      longest of them, not their sum.
//
// Descriptors are counted in this process, as the difference from a count of
// its own, so what the runner leaves open does not matter.
import { appendFileSync, mkdirSync, readdirSync, renameSync, unlinkSync, writeFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { PERIOD, SlowClient } from "./client"
import { SlowRig, WWW } from "./rig"

/** One write of the files, a whole number of patterns. */
const BLOCK: i32 = PERIOD * 40000

/** How many blocks a file has: far more than the socket buffers of a connection take. */
const BLOCKS: i32 = 32

/** The size of a file. */
const SIZE: i64 = toI64(BLOCK) * toI64(BLOCKS)

/** Clients that read nothing, on each way of serving. */
const UNREAD: i32 = 4

/** The most the program may grow, in KiB, while `UNREAD` files wait: half of one file. */
const CEILING_KIB: i64 = 16384

/** Item 5's parts: `PARTS` of them, each `PART_STEP` bytes longer than the last, up to one buffer and 32 MiB together. */
const PARTS: i32 = 1024
const PART_STEP: i32 = 64

/** A part that takes more than one buffer. */
const LONG_PART: i32 = 200000

/** `idleTimeout` where it must not end a case, and where it must. */
const LONG_MS: i32 = 60000
const SHORT_MS: i32 = 1000

/** How long a count of descriptors is waited for. */
const WAIT_NANOS: i64 = 10000000000

/** How many turns are given to a server that should do nothing more. */
const SETTLE: i32 = 100

/** How many descriptors this process holds, -1 when it cannot say. */
const openFds = (): i32 => {
  const names = readdirSync("/proc/self/fd")
  return names.isOk() ? toI32(names.value.length) : -1
}

/** Writes `name`: false when a write fails. */
const writeBig = (name: string): boolean => {
  const bytes: u8[] = new Array<u8>(BLOCK)
  for (let k: i32 = 0; k < toI32(bytes.length); k++) {
    bytes[k] = toU8(97 + (k % PERIOD))
  }
  const text: string = String.fromBytes(bytes, 0, BLOCK)
  let ok: boolean = writeFileSync(`${WWW}/${name}`, "").isOk()
  for (let k: i32 = 0; k < BLOCKS; k++) {
    ok = ok && appendFileSync(`${WWW}/${name}`, text).isOk()
  }
  return ok
}

/** Turns the servers until `count` more descriptors than `before` are open, or `WAIT_NANOS` pass; whether they are. */
const holds = (rig: SlowRig, before: i32, count: i32): boolean => {
  const until: i64 = monotonicNanos() + WAIT_NANOS
  while (openFds() - before !== count && monotonicNanos() < until) {
    rig.step()
  }
  return openFds() - before === count
}

/** Turns the servers until they have answered `count` requests. */
const served = (rig: SlowRig, count: i32): boolean => {
  const until: i64 = monotonicNanos() + WAIT_NANOS
  while (rig.served < count && monotonicNanos() < until) {
    rig.step()
  }
  return rig.served === count
}

/** Turns the servers `SETTLE` times: what they would still read, they have. */
const settle = (rig: SlowRig): void => {
  for (let k: i32 = 0; k < SETTLE; k++) {
    rig.step()
  }
}

/** Item 1 on `port`. */
const memory = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const fds: i32 = openFds()
  const before: i64 = rssKib()
  const already: i32 = rig.served
  const clients: SlowClient[] = []
  for (let k: i32 = 0; k < UNREAD; k++) {
    clients.push(new SlowClient(rig, port, "big.bin"))
  }
  t.ok(`${name}: every unread file is answered`, served(rig, already + UNREAD))
  settle(rig)
  const grown: i64 = rssKib() - before
  t.ok(`${name}: and they hold less than half of one`, grown < CEILING_KIB)
  for (const c of clients) {
    c.close()
  }
  t.ok(`${name}: and are closed with their clients`, holds(rig, fds, 0))
}

/** Items 2 and 3 on `port`: a late read, and a client that goes away. */
const late = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const before: i32 = openFds()
  const c = new SlowClient(rig, port, "big.bin")
  t.ok(`${name}: a file waiting for its client is open`, holds(rig, before, 3))
  settle(rig)
  c.open()
  c.readBody(SIZE)
  t.ok(`${name}: read late, it arrives whole`, c.body === SIZE && c.whole && c.zeros === 0)
  t.ok(`${name}: and is closed, its connection kept`, holds(rig, before, 2) && !c.closed)
  c.close()
  t.ok(`${name}: and then the connection`, holds(rig, before, 0))

  const gone = new SlowClient(rig, port, "big.bin")
  t.ok(`${name}: a second file is open`, holds(rig, before, 3))
  gone.close()
  t.ok(`${name}: and closed when its client goes away`, holds(rig, before, 0))
}

/** Item 3 on an HTTP/2 stream the client resets. */
const cancelled = (t: Suite, rig: SlowRig): void => {
  const before: i32 = openFds()
  const c = new SlowClient(rig, rig.h2cPort, "big.bin")
  t.ok("h2c: the file of a stream is open", holds(rig, before, 3))
  c.cancel()
  t.ok("h2c: and closed when the client resets it", holds(rig, before, 2))
  c.close()
  t.ok("h2c: and then the connection", holds(rig, before, 0))
}

/** Item 3 for a client that takes nothing: `kept` descriptors are left of the three. */
const timeout = (t: Suite, rig: SlowRig, name: string, port: i32, kept: i32): void => {
  const before: i32 = openFds()
  const c = new SlowClient(rig, port, "big.bin")
  t.ok(`${name}: a file nobody reads is open`, holds(rig, before, 3))
  t.ok(`${name}: and closed after idleTimeout`, holds(rig, before, kept))
  c.close()
  t.ok(`${name}: with nothing left open`, holds(rig, before, 0))
}

/** Item 3 for `drain`, on a rig of its own. */
const drained = (t: Suite, name: string, pick: (rig: SlowRig) => i32): void => {
  const rig = new SlowRig(LONG_MS)
  const before: i32 = openFds()
  const c = new SlowClient(rig, pick(rig), "big.bin")
  t.ok(`${name}: a file is open when the server drains`, holds(rig, before, 3))
  rig.h.drain()
  rig.handler.drain()
  settle(rig)
  c.open()
  c.readBody(SIZE)
  t.ok(`${name}: it still arrives whole`, c.body === SIZE && c.whole && c.zeros === 0)
  t.ok(`${name}: and file and connection are closed`, holds(rig, before, 1))
  c.close()
  rig.unlisten()
}

/** Item 4 on `port`. */
const shortened = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  if (!writeBig("cut.bin")) {
    t.ok(`${name}: cut.bin is written`, false)
    return
  }
  const fds: i32 = openFds()
  const already: i32 = rig.served
  const c = new SlowClient(rig, port, "cut.bin")
  const answered: boolean = served(rig, already + 1)
  const cut: boolean = writeFileSync(`${WWW}/cut.bin`, "abc").isOk()
  c.open()
  c.readBody(SIZE)
  t.ok(`${name}: a file cut short is filled to its length with zeros`, answered && cut && c.body === SIZE && c.whole && c.zeros > 0 && c.zeros < SIZE)
  c.close()
  t.ok(`${name}: and closed`, holds(rig, fds, 0))
}

/** Item 4 on `port`, for a file another takes the name of while it is sent. */
const renamed = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  if (!writeBig("cut.bin")) {
    t.ok(`${name}: cut.bin is written again`, false)
    return
  }
  const fds: i32 = openFds()
  const already: i32 = rig.served
  const c = new SlowClient(rig, port, "cut.bin")
  const answered: boolean = served(rig, already + 1)
  const swapped: boolean = writeFileSync(`${WWW}/new.bin`, "abc").isOk() && renameSync(`${WWW}/new.bin`, `${WWW}/cut.bin`).isOk()
  c.open()
  c.readBody(SIZE)
  t.ok(`${name}: a file replaced by a rename arrives as it was`, answered && swapped && c.body === SIZE && c.whole && c.zeros === 0)
  c.close()
  t.ok(`${name}: and is closed too`, holds(rig, fds, 0))
}

/** Item 5 on `port`, an HTTP/1.1 one: `small.bin` comes first, so the connection has no buffer of its own yet. */
const parts = (t: Suite, rig: SlowRig, name: string, port: i32): void => {
  const fds: i32 = openFds()
  const c = new SlowClient(rig, port, "small.bin")
  c.readBody(toI64(PERIOD))
  let whole: boolean = c.body === toI64(PERIOD)
  const before: i64 = rssKib()
  for (let k: i32 = 1; k <= PARTS && whole; k++) {
    const size: i64 = toI64(k) * toI64(PART_STEP)
    c.range("big.bin", k * PART_STEP)
    c.readBody(size)
    whole = c.body === size && c.whole
  }
  t.ok(`${name}: growing parts of a file arrive whole`, whole)
  t.ok(`${name}: and hold less than their sum`, rssKib() - before < CEILING_KIB)
  c.range("big.bin", LONG_PART)
  c.readBody(toI64(LONG_PART))
  settle(rig)
  c.read()
  t.ok(`${name}: a part of several buffers is that part and no more`, c.body === toI64(LONG_PART) && c.whole && c.zeros === 0)
  c.close()
  t.ok(`${name}: and nothing is left open`, holds(rig, fds, 0))
}

export const main = (): i32 => {
  const t = new Suite("net static slow reader")
  mkdirSync("build").isOk()
  mkdirSync("build/link").isOk()
  mkdirSync("build/link/net_static_slow_reader").isOk()
  mkdirSync(WWW).isOk()
  t.ok("the fixtures are written", writeBig("big.bin") && writeFileSync(`${WWW}/small.bin`, "abcdefghijklmnopqrstuvwxyz").isOk())
  const rig = new SlowRig(LONG_MS)
  const names: string[] = ["HTTP/1.1", "h2c", "handler"]
  const ports: i32[] = [rig.h1Port, rig.h2cPort, rig.handlerPort]
  // h2c comes before anything else that grows buffers: a larger array the
  // process already has would hide what its unread files hold.
  memory(t, rig, names[1], ports[1])
  parts(t, rig, names[0], ports[0])
  parts(t, rig, names[2], ports[2])
  memory(t, rig, names[0], ports[0])
  memory(t, rig, names[2], ports[2])
  for (let k: i32 = 0; k < toI32(names.length); k++) {
    late(t, rig, names[k], ports[k])
    shortened(t, rig, names[k], ports[k])
    renamed(t, rig, names[k], ports[k])
  }
  cancelled(t, rig)
  rig.unlisten()

  const quick = new SlowRig(SHORT_MS)
  timeout(t, quick, "HTTP/1.1", quick.h1Port, 1)
  timeout(t, quick, "h2c", quick.h2cPort, 2)
  timeout(t, quick, "handler", quick.handlerPort, 1)
  quick.unlisten()

  drained(t, "HTTP/1.1", (r: SlowRig): i32 => r.h1Port)
  drained(t, "h2c", (r: SlowRig): i32 => r.h2cPort)
  drained(t, "handler", (r: SlowRig): i32 => r.handlerPort)

  unlinkSync(`${WWW}/big.bin`).isOk()
  unlinkSync(`${WWW}/small.bin`).isOk()
  unlinkSync(`${WWW}/cut.bin`).isOk()
  return t.done()
}
