// WP68 S9 (docs/wp68-shared-libraries.md §17): the two std/ methods that hash
// a byte a step, called through their own classes. `home` is
// `TlsTicketStrikes.home` of std/net/tls/ticket.ts over a 12-byte ticket id,
// and `addText` is `PgBatcher.addText` of std/net/postgres.ts over a 64-byte
// key, which the queue accepts every time: a full queue is replaced by a new
// one outside the clock. bench/wp68-fnv.ts times the step alone.
//
// One binary times the std/ it was built from, so a change is two binaries,
// each built in its own checkout, run in turn:
//
//   build/nish bench/wp68-fnv-callers.ts --link build/wp68-fnv-callers --profile speed --allow-panics
//   taskset -c 2 build/wp68-fnv-callers addText 1024000
//
// It prints the nanoseconds a call and a checksum. For the instructions a call,
// take the difference of two counts and divide by the difference in calls, which
// leaves the start of the program out (the queues `addText` fills are in it):
//
//   valgrind --tool=callgrind build/wp68-fnv-callers addText 204800
//   valgrind --tool=callgrind build/wp68-fnv-callers addText 409600
import { argv, monotonicNanos } from "nish:process"
import { PG_BATCH_TEXT, PgBatchConfig, PgBatcher } from "nish/net/postgres"
import { TLS_TICKET_NONCE_SIZE, TlsTicketStrikes } from "nish/net/tls/ticket"

/** The bytes of a key, and the keys a queue holds: `PgBatchConfig`'s own defaults hold no more of them. */
const KEY_BYTES: i32 = 64
const QUEUE: i32 = 1024

/** What `calls` calls took, and a number that depends on every answer. */
class Timed {
  nanos: i64 = 0
  sum: u32 = 0
}

const letters = (length: i32): u8[] => {
  const bytes: u8[] = []
  for (let i: i32 = 0; i < length; i++) {
    bytes.push(toU8(97 + (i % 26)))
  }
  return bytes
}

const timeHome = (calls: i32): Timed => {
  const out = new Timed()
  const strikes = new TlsTicketStrikes(65536)
  const id: u8[] = letters(TLS_TICKET_NONCE_SIZE)
  const t0 = monotonicNanos()
  for (let n: i32 = 0; n < calls; n++) {
    id[n % TLS_TICKET_NONCE_SIZE] = toU8(n & 255)
    out.sum = out.sum + toU32(strikes.home(id))
  }
  out.nanos = monotonicNanos() - t0
  return out
}

const timeAddText = (calls: i32): Timed => {
  const out = new Timed()
  const config = new PgBatchConfig()
  config.name = "bySlug"
  config.select = "select title from articles where slug = q.key"
  config.keyType = PG_BATCH_TEXT
  config.queueSize = QUEUE
  config.queueBytes = QUEUE * KEY_BYTES
  const key: u8[] = letters(KEY_BYTES)
  for (let done: i32 = 0; done < calls; done += QUEUE) {
    const batcher = new PgBatcher(config)
    const t0 = monotonicNanos()
    for (let n: i32 = 0; n < QUEUE; n++) {
      key[n % KEY_BYTES] = toU8(97 + (n % 26))
      if (batcher.addText(key, 0, KEY_BYTES, n)) {
        out.sum = out.sum + 1
      }
    }
    out.nanos += monotonicNanos() - t0
  }
  return out
}

export const main = (): i32 => {
  const which: string = argv.length > 1 ? argv[1] : ""
  const calls: i32 = argv.length > 2 ? toI32(Number(argv[2])) : 0
  if ((which !== "home" && which !== "addText") || calls < QUEUE || calls % QUEUE !== 0) {
    console.error(`usage: wp68-fnv-callers home|addText <calls, a multiple of ${QUEUE}>`)
    return 2
  }
  const timed: Timed = which === "home" ? timeHome(calls) : timeAddText(calls)
  console.log(`${which}: ${toF64(timed.nanos) / toF64(calls)} ns a call, checksum ${timed.sum}`)
  return 0
}
