// Choosing what a QUIC packet carries (std/net/quic-stream.ts) under an
// instruction count, with many streams open and one sending: `n` rounds that
// each write a small body to one of 100 open streams, build a packet as
// std/net/quic.ts does (`beginPacket`, then `putNextChunk` until nothing is
// written), and acknowledge what it carried. The body is small and nothing is
// protected, so the count is that of finding the stream to send: a search of
// every slot shows here as a count that grows with the streams open. It
// prints a sum over what the packets carried.
import { QuicStreams } from "nish/net/quic-stream"

export const main = (): i32 => {
  const n: i32 = 150000 // bench:n
  const count: i32 = 100
  const streams = new QuicStreams(100, 0, 0, 4096, 65536)
  streams.setPeerLimits(4611686018427387903, 1073741824, 1073741824, 1073741824, 100, 0)
  streams.prime(1200)
  const body: u8[] = new Array<u8>(64)
  // A frame for the last stream opens every lower one (RFC 9000 §3.2).
  streams.onStream(toI64(4 * (count - 1)), 0, body, 0, 0, false)
  const packet: u8[] = new Array<u8>(1200)
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const id: i64 = toI64(4 * (round % count))
    streams.write(id, body, 0, 32, false)
    streams.beginPacket()
    let at: i32 = 0
    while (true) {
      const next: i32 = streams.putNextChunk(packet, at, 1200)
      if (next <= at) {
        break
      }
      at = next
      sum += streams.lastId + toI64(streams.lastLength)
      streams.chunkAcked(streams.lastId, streams.lastOffset, streams.lastLength, streams.lastFin)
    }
  }
  console.log(sum)
  return 0
}
