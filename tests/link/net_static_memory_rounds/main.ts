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
//      they go. The twenty have a process of their own for each server, and
//      those three run beside everything else here.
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
import { answers, apart, inTurn } from "./answers"
import { RoundClient } from "./client"
import { FULL_SIZE, fullSize, ranCase, ROUNDS, takeRounds } from "./full"
import { FILE_BLOCK, fileByte, LONG_MS, RoundRig, SIZE, WWW } from "./rig"
import { bounded, gone, IdleRuns, ranIdle, READS_NOTHING, READS_PART } from "./unread"

/** The most one `tryServeHandler` may leave: its own `Result`. */
const RESULT_KEEPS: i64 = 16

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

export const main = (): i32 => {
  if (ranCase(process.argv) || ranIdle(process.argv)) {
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
  const idle = new IdleRuns(toI32(carriers.length))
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
      const how: string = reads === READS_PART ? "client gone part-way" : "client gone"
      gone(t, `${name} ${how}`, rig, rig.port(c), "/open", reads)
      rig.unlisten()
    }
    const rig = new RoundRig(LONG_MS, SIZE)
    const port: i32 = rig.port(c)
    gone(t, `${name} client gone after the end`, rig, port, "/made", READS_NOTHING)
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
  idle.check(t, carriers)
  unlinkSync(file).isOk()
  unlinkSync(full).isOk()
  unlinkSync(small).isOk()
  unlinkSync(packed).isOk()
  unlinkSync(sibling).isOk()
  return t.done()
}
