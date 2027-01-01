// `udpSendBatch` and `udpRecvBatch` in `nish:net`: one runtime call each, every
// range checked in the runtime before the first system call, and the `i32` it
// answers turned into a `Result<i32, i32>`: a count, or the negated errno.
import { udpRecvBatch, udpSendBatch } from "nish:net"

export const sendAll = (
  fd: i32,
  buf: readonly u8[],
  offs: readonly i32[],
  lens: readonly i32[],
  addrs: readonly u8[],
  addrOffs: readonly i32[],
  segs: readonly i32[],
  ecns: readonly i32[]
): i32 => {
  const r = udpSendBatch(fd, buf, offs, lens, addrs, addrOffs, segs, ecns, offs.length)
  return r.ok ? r.value : -1
}

export const takeWaiting = (fd: i32, buf: u8[], lens: i32[], from: u8[]): i32 => {
  const r = udpRecvBatch(fd, buf, 1500, lens.length, lens, from)
  return r.ok ? r.value : 0
}
