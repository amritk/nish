// Items 4 and 5 of `net_static_memory_rounds`: clients that do not take all of
// a response. The server ends the idle ones on a sweep that comes once a
// second, and over h2c on about the third, so those twenty are most of a
// minute for the three carriers together. Each carrier's twenty are therefore
// a run of this program of their own, which starts before the other items and
// is waited for after them.
import { readFileSync, unlinkSync, writeFileSync } from "nish:fs"
import { netClose, pollCreate, pollWait } from "nish:net"
import { kill, spawn, waitPid } from "nish:process"
import { Suite } from "nish/testing"
import { rssKib } from "../net_http_server_h2c_lazy_mixed/peers"
import { RoundClient, WAIT_NANOS } from "./client"
import { selfPath } from "./full"
import { RoundRig, SIZE } from "./rig"

/**
 * How many clients leave their responses unread in each case of items 4 and 5.
 * Odd, because an `HttpHandler` that leaves bytes on a request refuses the
 * next response on it and gives them back then: after an even number of
 * clients the last request would be clean again.
 */
const REPEATS: i32 = 21

/**
 * How many the server ends for taking nothing more. Even is enough here,
 * because the program never ends these responses, so no request is used again
 * and each would keep its bytes.
 */
const STALLS: i32 = 20

/** How much a client reads that stops part-way: a quarter of the body. */
const PART: i64 = toI64(SIZE) / 4

/** What a client does before it leaves or stalls: reads nothing, reads `PART`, or every second one reads `PART`. */
export const READS_NOTHING: i32 = 0
export const READS_PART: i32 = 1
const READS_BY_TURNS: i32 = 2

/** The most the program may grow, in KiB, after the first body: less than one more of them. */
const CEILING_KIB: i64 = toI64(SIZE) / 1024

/** `idleTimeout` where it must end a case. */
const SHORT_MS: i32 = 200

/** The longest the three idle runs may still take once the other items are done; one that takes longer is killed. */
const IDLE_NANOS: i64 = 60000000000

/**
 * After this long a case takes no more clients. An idle run holds the suite's
 * output open, so one that outlived a killed parent would keep the suite
 * waiting for it.
 */
const CLIENTS_NANOS: i64 = 90000000000

/** The first argument that makes this program run the idle clients of one carrier. */
const CASE: string = "idle"

/** Checks that `bodies` more bodies grew the process by less than one. */
export const bounded = (t: Suite, label: string, grown: i64, bodies: i32): void => {
  t.ok(label, grown < CEILING_KIB)
  if (grown >= CEILING_KIB) {
    console.log(`      ${bodies} more bodies grew the process by ${grown} KiB`)
  }
}

/** What became of the clients of one case. */
class Unread {
  /** How many responses ended. */
  ended: i32 = 0
  /** How many clients were to read a quarter, and how many got it. */
  wanted: i32 = 0
  partial: i32 = 0
  /** How many KiB the process grew after the first client. */
  grown: i64 = 0
}

/**
 * `count` clients that read what `reads` says of the response at `path`, and
 * leave or are ended for the rest. The first that does not get its part, or
 * whose response does not end, is the last one: each after it would wait as long.
 */
const takeUnread = (rig: RoundRig, port: i32, path: string, leave: boolean, count: i32, reads: i32): Unread => {
  const seen = new Unread()
  const stop: i64 = monotonicNanos() + CLIENTS_NANOS
  let first: i64 = 0
  let well: boolean = true
  for (let k: i32 = 0; k < count && well && monotonicNanos() < stop; k++) {
    const client = new RoundClient(rig, port, path)
    if (reads === READS_PART || (reads === READS_BY_TURNS && k % 2 !== 0)) {
      seen.wanted += 1
      well = client.readSome(PART)
      seen.partial += well ? 1 : 0
    }
    if (leave) {
      client.close()
    }
    const until: i64 = monotonicNanos() + WAIT_NANOS
    while (!rig.over(port) && monotonicNanos() < until) {
      rig.step()
    }
    if (rig.over(port)) {
      seen.ended += 1
    } else {
      well = false
    }
    if (!leave) {
      client.close()
    }
    if (k === 0) {
      first = rssKib()
    }
  }
  seen.grown = rssKib() - first
  return seen
}

/** Items 4 and 5: `REPEATS` clients that read what `reads` says of the response at `path`, and leave. */
export const gone = (t: Suite, label: string, rig: RoundRig, port: i32, path: string, reads: i32): void => {
  const seen: Unread = takeUnread(rig, port, path, true, REPEATS, reads)
  if (reads !== READS_NOTHING) {
    t.eqI32(`${label}: a quarter of the body arrives`, seen.partial, seen.wanted)
  }
  t.eqI32(`${label}: every response ends`, seen.ended, REPEATS)
  bounded(t, `${label}: and what waited on it is given back`, seen.grown, REPEATS - 1)
}

/** Where the idle run of carrier `c` leaves what it saw. */
const answerFile = (c: i32): string => `build/link/net_static_memory_rounds/idle-${c}.txt`

/** Runs the idle clients of the carrier the arguments name, and writes what it saw to its file: false when they name none. */
export const ranIdle = (argv: readonly string[]): boolean => {
  if (argv.length !== 3 || argv[1] !== CASE) {
    return false
  }
  const c: i32 = toI32(parseInt(argv[2]))
  const rig = new RoundRig(SHORT_MS, SIZE)
  const seen: Unread = takeUnread(rig, rig.port(c), "/open", false, STALLS, READS_BY_TURNS)
  writeFileSync(answerFile(c), `${seen.partial} ${seen.ended} ${seen.grown}`).isOk()
  return true
}

/** The idle runs, one to a carrier. */
export class IdleRuns {
  private pids: i32[] = []
  /** A poll set with nothing in it, which is how a wait for a child sleeps. */
  private nothing: i32 = pollCreate()
  private ready: i32[] = new Array<i32>(2)

  /** Starts a run for each of `carriers` carriers. */
  constructor(carriers: i32) {
    const self: string = selfPath()
    for (let c: i32 = 0; c < carriers; c++) {
      // An answer an earlier run of the suite left would pass for this one's.
      unlinkSync(answerFile(c)).isOk()
      this.pids.push(spawn([self, CASE, `${c}`]))
    }
  }

  /** Waits for the run of carrier `c` until `until`, and then kills it: its status, which is not 0 for one that was killed, or -1. */
  private reap(c: i32, until: i64): i32 {
    const pid: i32 = this.pids[c]
    if (pid <= 0) {
      return -1
    }
    while (monotonicNanos() < until) {
      const got: i32[] = waitPid(pid, 1)
      if (got[0] !== 0) {
        return got[0] === pid ? got[1] : -1
      }
      pollWait(this.nothing, this.ready, 10)
    }
    // A run that ended while another was waited for keeps its own status.
    kill(pid, 9)
    const last: i32[] = waitPid(pid, 0)
    return last[0] === pid ? last[1] : -1
  }

  /** Checks what each run saw. */
  check(t: Suite, carriers: readonly string[]): void {
    const until: i64 = monotonicNanos() + IDLE_NANOS
    for (let c: i32 = 0; c < toI32(this.pids.length); c++) {
      const status: i32 = this.reap(c, until)
      const said: string = readFileSync(answerFile(c)).unwrapOr("")
      const one: i32 = said.indexOf(" ")
      const two: i32 = one + 1 + said.substring(one + 1, toI32(said.length)).indexOf(" ")
      const answered: boolean = status === 0 && one > 0 && two > one
      const label: string = `${carriers[c]} idle timeout`
      t.eqI32(`${label}: a quarter of the body arrives`, answered ? toI32(parseInt(said.substring(0, one))) : -1, STALLS / 2)
      t.eqI32(`${label}: every response ends`, answered ? toI32(parseInt(said.substring(one + 1, two))) : -1, STALLS)
      bounded(t, `${label}: and what waited on it is given back`, answered ? toI64(parseInt(said.substring(two + 1, toI32(said.length)))) : CEILING_KIB, STALLS - 1)
      if (!answered) {
        console.log(`      the idle run did not answer: status ${status}`)
      }
      unlinkSync(answerFile(c)).isOk()
    }
    netClose(this.nothing)
  }
}
