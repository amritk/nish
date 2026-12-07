// The Nish half of bench/udp-batch (run.mjs): one process sends `count`
// datagrams of `size` bytes to a loopback receiver of its own and reads every
// one back, in rounds of 64.
//
//     udp <batch|single> <count> <size>
//
//   batch   each round is one udpSendBatch of 64 messages and udpRecvBatch
//           calls of up to 64 until the 64 are in
//   single  each round is 64 udpSendTo calls and 64 udpRecvFrom calls
//
// Both sides send the same bytes from the same buffer to the same address;
// the rounds, the retries and the timing around them are loops this bench
// wrote. A loopback send queues the datagram on the receiver before it
// returns, so a round's receive finds its 64 waiting; the receiver's buffer
// holds one round, which is why the rounds alternate. A short send count is
// resent from where it stopped, and an Err(11) (-11) or an Ok(0) on either
// side is retried at most MISSES times in a row, after which the round's
// missing datagrams count as lost: a dropped datagram ends the round, never hangs it.
// Prints one line: the datagrams sent and read, the nanoseconds spent in the
// sends and in the receives, and the builtin calls each side made.
import {
  netAddress,
  netClose,
  netLocalPort,
  udpBind,
  udpRecvBatch,
  udpRecvFrom,
  udpSendBatch,
  udpSendTo,
} from "nish:net"
import { monotonicNanos } from "nish:process"

const ROUND: i32 = 64
const RECORD: i32 = 18
const MISSES: i32 = 1000

/** What one run measured. */
class Tally {
  sent: i32 = 0
  got: i32 = 0
  bad: i32 = 0
  sendNs: i64 = 0
  recvNs: i64 = 0
  sendCalls: i32 = 0
  recvCalls: i32 = 0
}

/** One round of `ROUND` datagrams as one udpSendBatch, the rest resent after a short count. */
const sendBatch = (
  fd: i32,
  out: readonly u8[],
  offs: i32[],
  lens: readonly i32[],
  to: readonly u8[],
  zeros: readonly i32[],
  size: i32,
  t: Tally
): void => {
  let done = 0
  let misses = 0
  while (done < ROUND && misses < MISSES) {
    const r = udpSendBatch(fd, out, offs, lens, to, zeros, zeros, ROUND - done)
    t.sendCalls += 1
    if (r.isOk() && r.value > 0) {
      done += r.value
      misses = 0
      for (let i = 0; i < ROUND - done && i < offs.length; i++) {
        offs[i] = (done + i) * size
      }
    } else if (r.isOk() || r.error === 11) {
      misses++
    } else {
      misses = MISSES
    }
  }
  if (done < ROUND) {
    for (let i = 0; i < ROUND && i < offs.length; i++) {
      offs[i] = i * size
    }
  }
  t.sent += done
}

/** One round of `ROUND` datagrams as one udpSendTo each. */
const sendSingle = (fd: i32, out: readonly u8[], to: readonly u8[], size: i32, t: Tally): void => {
  for (let i = 0; i < ROUND; i++) {
    let n = udpSendTo(fd, out, i * size, size, to, 0, 0)
    t.sendCalls += 1
    let misses = 0
    while (n === -11 && misses < MISSES) {
      n = udpSendTo(fd, out, i * size, size, to, 0, 0)
      t.sendCalls += 1
      misses++
    }
    if (n === size) {
      t.sent += 1
    }
  }
}

/** Reads up to `want` datagrams with udpRecvBatch, `want - got` a call. */
const recvBatch = (fd: i32, buf: u8[], size: i32, lens: i32[], from: u8[], want: i32, t: Tally): void => {
  let got = 0
  let misses = 0
  while (got < want && misses < MISSES) {
    const r = udpRecvBatch(fd, buf, size, want - got, lens, from)
    t.recvCalls += 1
    if (r.isOk() && r.value > 0) {
      for (let k = 0; k < r.value && k < lens.length; k++) {
        if (lens[k] !== size) {
          t.bad += 1
        }
      }
      got += r.value
      misses = 0
    } else if (r.isOk() || r.error === 11) {
      misses++
    } else {
      misses = MISSES
    }
  }
  t.got += got
}

/** Reads up to `want` datagrams with one udpRecvFrom each. */
const recvSingle = (fd: i32, buf: u8[], size: i32, from: u8[], meta: i32[], want: i32, t: Tally): void => {
  let got = 0
  let misses = 0
  while (got < want && misses < MISSES) {
    const n = udpRecvFrom(fd, buf, 0, size, from, meta)
    t.recvCalls += 1
    if (n >= 0) {
      if (n !== size) {
        t.bad += 1
      }
      got++
      misses = 0
    } else if (n === -11) {
      misses++
    } else {
      misses = MISSES
    }
  }
  t.got += got
}

export const main = (): i32 => {
  const args = process.argv
  if (args.length < 4 || (args[1] !== "batch" && args[1] !== "single")) {
    console.log("usage: udp <batch|single> <count> <size>")
    return 2
  }
  const batch = args[1] === "batch"
  const rounds: i32 = toI32(Number(args[2])) / ROUND
  const size: i32 = toI32(Number(args[3]))
  if (rounds < 1 || size < 1 || size > 1400) {
    console.log("count is at least 64 and size 1 to 1400")
    return 2
  }
  const tx = udpBind("127.0.0.1", 0, 0)
  const rx = udpBind("127.0.0.1", 0, 0)
  if (tx < 0 || rx < 0) {
    console.log(`udpBind failed: ${tx} ${rx}`)
    return 1
  }
  const to: u8[] = new Array<u8>(RECORD)
  netAddress(to, "127.0.0.1", netLocalPort(rx))

  const out: u8[] = new Array<u8>(ROUND * size)
  for (let i = 0; i < out.length; i++) {
    out[i] = toU8(i % 251)
  }
  const offs: i32[] = new Array<i32>(ROUND)
  const lens: i32[] = new Array<i32>(ROUND)
  const zeros: i32[] = new Array<i32>(ROUND)
  for (let i = 0; i < ROUND && i < offs.length && i < lens.length; i++) {
    offs[i] = i * size
    lens[i] = size
  }
  const buf: u8[] = new Array<u8>(ROUND * size)
  const got: i32[] = new Array<i32>(ROUND)
  const from: u8[] = new Array<u8>(ROUND * RECORD)
  const meta: i32[] = [0, 0]

  const t = new Tally()
  for (let r = 0; r < rounds; r++) {
    const before = t.sent
    const t0 = monotonicNanos()
    if (batch) {
      sendBatch(tx, out, offs, lens, to, zeros, size, t)
    } else {
      sendSingle(tx, out, to, size, t)
    }
    const t1 = monotonicNanos()
    if (batch) {
      recvBatch(rx, buf, size, got, from, t.sent - before, t)
    } else {
      recvSingle(rx, buf, size, from, meta, t.sent - before, t)
    }
    const t2 = monotonicNanos()
    t.sendNs = t.sendNs + (t1 - t0)
    t.recvNs = t.recvNs + (t2 - t1)
  }
  netClose(tx)
  netClose(rx)
  console.log(
    `mode ${args[1]} size ${size} sent ${t.sent} got ${t.got} bad ${t.bad} send_ns ${t.sendNs} recv_ns ${t.recvNs} send_calls ${t.sendCalls} recv_calls ${t.recvCalls}`
  )
  return 0
}
