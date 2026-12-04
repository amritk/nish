// A ring listener that reserves its rings at startup (NET_RING_RESERVE,
// NURING-61). tests/run.js's `net_ring` section starts this program under a
// descriptor limit of 1,024, so each ring has 1,024 slots, and
// `client.mjs` opens 3,000 connections in `echo` mode to the port it prints.
// Before the first accept the program asks for -1 connections (-22, which
// runtime-uring.c answers as well; a plain listener's -22 below is
// runtime-net.c's alone), for more
// than 64 rings hold (-28, and /proc/self/fd must not grow), and then for
// 3,000, which makes the two rings past the first: each ring holds its
// io_uring descriptor and an eventfd, so /proc/self/fd grows by four. A plain
// listener and a closed descriptor answer -95, a plain listener asked for -1
// answers -22, a live slot handle -95 whatever the count, and a closed one -9. The 3,000 connections are then echoed with
// /proc/self/fd no larger than before the first accept: no ring is made in the
// burst. Exit 0 is a pass, 2 says the kernel refused rings (the section's
// skip), and 1 is a failure, with its line.
import { readdirSync } from "nish:fs"
import {
  NET_LISTEN_RING,
  NET_RING_RESERVE,
  netClose,
  netLocalPort,
  netRead,
  netRingState,
  netSetOption,
  netWrite,
  pollAdd,
  pollCreate,
  pollWait,
  tcpAccept,
  tcpListen,
  tcpListenFlags,
} from "nish:net"

/** The connections the client opens, and the program reserves. */
const CLIENTS: i32 = 3000
/** The bytes each one sends, and is sent back. */
const EACH: i32 = 5
/** The token the listener is reported under; a slot handle is never negative. */
const LISTENER: i32 = -1
/** Descriptors a ring holds: its io_uring and the eventfd it signals. */
const PER_RING: i32 = 2

/** The entries in /proc/self/fd, or -1 when it cannot be read. */
const descriptors = (): i32 => {
  const fds: string[] | null = readdirSync("/proc/self/fd")
  return fds === null ? -1 : toI32(fds.length)
}

export const main = (): i32 => {
  const listener: i32 = tcpListenFlags("127.0.0.1", 0, 4096, NET_LISTEN_RING)
  if (listener < 0) {
    console.log(`tcpListenFlags failed with ${listener}`)
    return 1
  }
  const state: i32 = netRingState()
  if (state !== 1) {
    console.log(`rings refused: ${state}`)
    return 2
  }
  const before: i32 = descriptors()
  const negative: i32 = netSetOption(listener, NET_RING_RESERVE, -1)
  const huge: i32 = netSetOption(listener, NET_RING_RESERVE, 2147483647)
  const refused: i32 = descriptors()
  if (negative !== -22 || huge !== -28 || refused !== before) {
    console.log(`a reserve of -1 answered ${negative}, of 2147483647 ${huge}; /proc/self/fd went from ${before} to ${refused}`)
    return 1
  }
  const reserved: i32 = netSetOption(listener, NET_RING_RESERVE, CLIENTS)
  const after: i32 = descriptors()
  if (reserved !== 0 || after - before !== 2 * PER_RING) {
    console.log(`a reserve of ${CLIENTS} answered ${reserved}; /proc/self/fd went from ${before} to ${after}`)
    return 1
  }
  const plain: i32 = tcpListen("127.0.0.1", 0, 16)
  const onPlain: i32 = netSetOption(plain, NET_RING_RESERVE, 16)
  // A negative count on a plain listener reaches only runtime-net.c's own
  // test, which runs before the not-a-ring-listener answer.
  const plainNegative: i32 = netSetOption(plain, NET_RING_RESERVE, -1)
  netClose(plain)
  const onClosed: i32 = netSetOption(plain, NET_RING_RESERVE, 16)
  if (plain < 0 || onPlain !== -95 || plainNegative !== -22 || onClosed !== -95) {
    console.log(`a plain listener (${plain}) answered ${onPlain}, ${plainNegative} for -1, and once closed ${onClosed}`)
    return 1
  }
  console.log(`port ${netLocalPort(listener)}`)
  const loop: i32 = pollCreate()
  pollAdd(loop, listener, 1, LISTENER)
  const serving: i32 = descriptors()
  const ready: i32[] = new Array<i32>(128)
  const peer: u8[] = new Array<u8>(18)
  const buf: u8[] = new Array<u8>(64)
  let accepted: i32 = 0
  let echoed: i32 = 0
  let closed: i32 = 0
  let burst: i32 = -1
  let first: i32 = -1
  while (closed < CLIENTS) {
    const n: i32 = pollWait(loop, ready, 10000)
    if (n <= 0) {
      console.log(`pollWait answered ${n} with ${accepted} accepted, ${echoed} bytes echoed, ${closed} closed`)
      return 1
    }
    for (let k: i32 = 0; k < n; k++) {
      const token: i32 = ready[2 * k]
      if (token === LISTENER) {
        let h: i32 = tcpAccept(listener, peer)
        while (h >= 0) {
          accepted += 1
          if (first < 0) {
            first = h
            const onSlot: i32 = netSetOption(h, NET_RING_RESERVE, 16)
            // A slot handle is answered before the count is read.
            const onSlotNegative: i32 = netSetOption(h, NET_RING_RESERVE, -1)
            if (onSlot !== -95 || onSlotNegative !== -95) {
              console.log(`a live slot handle answered ${onSlot}, and ${onSlotNegative} for -1`)
              return 1
            }
          }
          const added: i32 = pollAdd(loop, h, 1, h)
          if (added !== 0) {
            console.log(`pollAdd of slot handle ${h} answered ${added}`)
            return 1
          }
          h = tcpAccept(listener, peer)
        }
        if (h !== -11) {
          console.log(`tcpAccept answered ${h} after ${accepted}`)
          return 1
        }
        continue
      }
      const got: i32 = netRead(token, buf, 0, toI32(buf.length))
      if (got > 0) {
        const sent: i32 = netWrite(token, buf, 0, got)
        if (sent !== got) {
          console.log(`netWrite of ${got} answered ${sent}`)
          return 1
        }
        echoed += got
        if (echoed === CLIENTS * EACH) {
          burst = descriptors()
        }
      } else if (got === 0) {
        netClose(token)
        closed += 1
      } else if (got !== -11) {
        console.log(`netRead answered ${got}`)
        return 1
      }
    }
  }
  const onDead: i32 = netSetOption(first, NET_RING_RESERVE, 16)
  netClose(loop)
  netClose(listener)
  if (onDead !== -9) {
    console.log(`a closed slot handle answered ${onDead}`)
    return 1
  }
  if (burst < 0 || burst > serving) {
    console.log(`${burst} entries in /proc/self/fd with ${CLIENTS} connections open, ${serving} before the first`)
    return 1
  }
  console.log(`reserved ${CLIENTS} connections in 3 rings and served them with no ring made`)
  return 0
}
