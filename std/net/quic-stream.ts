/**
 * `nish/net/quic-stream` — the streams of one QUIC version 1 connection
 * (RFC 9000 §2-§4): stream IDs and their four types, the sending and
 * receiving state machines, reassembly, flow control per stream and for the
 * connection, and the stream limits. Sans-IO, like the rest of `nish/net`:
 * `nish/net/quic`'s `QuicConnection` hands it every stream frame it reads,
 * asks it for the frames to send, and reports which of them a packet that
 * was acknowledged or lost carried. An application reaches it through the
 * connection's stream calls (`openStream`, `streamWrite`, `streamRead`,
 * `nextStreamEvent` and the rest), not directly.
 *
 *     const pools = new QuicStreamPools(65536, 111, 64)         // 64 connections of 100 + 3 + 8 slots
 *     const streams = new QuicStreams(100, 3, 8, 65536, 1048576) // client bidi, client uni, own; bytes
 *     streams.share(pools)                                       // before any stream has borrowed; false on a size mismatch
 *     streams.setPeerLimits(maxData, bidiLocal, bidiRemote, uni, maxStreamsBidi, maxStreamsUni)
 *     streams.prime(packetLength)                                // per packet, before its frames: fills the reserve
 *     const error: i64 = streams.onStream(frame.streamId, frame.offset, payload, frame.dataStart,
 *       frame.dataLength, frame.fin)                             // 0, or the transport error to close with
 *     const id: i64 = frame.streamId                             // the stream the frame was for
 *     const got: i32 = streams.read(id, into, 0, 4096)           // bytes, 0, QUIC_STREAM_END or an error
 *     const taken: i32 = streams.write(id, reply, 0, toI32(reply.length), true)
 *     streams.beginPacket()
 *     const next: i32 = streams.putNextChunk(out, at, end)       // `at` when no frame fits
 *
 * **IDs** (§2.1). The low bit says who opened a stream (0 the client, 1 the
 * server) and the next one whether it carries data both ways (0) or only from
 * its opener (1).
 *
 *  This side is a server: it opens IDs 1 and 3 modulo 4, and the client 0 and 2.
 *  A frame for a stream of the client's that is past the limit this side
 *  advertised is STREAM_LIMIT_ERROR; for one of the server's that it has not
 *  opened, STREAM_STATE_ERROR; and a frame that only makes sense on a side the
 *  stream does not have (STREAM, RESET_STREAM or STREAM_DATA_BLOCKED on the
 *  server's unidirectional stream; MAX_STREAM_DATA or STOP_SENDING on the
 *  client's) is STREAM_STATE_ERROR (§19.4-§19.13). A client's stream opens every
 *  lower one of its type with it (§3.2).
 *
 * **Fixed slots.** The table is sized once, from the configuration: one slot
 * per stream that may be open at once — as many client-opened bidirectional
 * and unidirectional streams as this side lets the client have, and
 * `localStreams` of its own. A stream lives in its slot from the frame (or
 * `open`) that starts it until both of its sides are done, and then the slot
 * is free for the next. A stream is found by its ID through a hash index,
 * never by a scan.
 *
 * **Lent buffers.** A slot holds no buffers of its own. A side borrows a
 * `bufferSize`-byte buffer, and a bit per byte beside it, from the table's
 * `QuicStreamPools` when it first needs one: the receive side on the first byte
 * that lands, the send side on the first byte written.
 *
 *  Each goes back, its used extent zeroed, once it is done with: the receive
 *  side once the application has read to the final size or the stream is reset,
 *  the send side once every byte up to the final size is acknowledged or the
 *  stream is reset, never before, since a lost byte is resent from the send
 *  buffer.
 *
 *  The pools hold two buffers per slot at most, the reserve's included, so a
 *  borrow never fails, and a server shares one pool across all its connections
 *  (`share`), so what it holds follows the streams moving bytes, not the slots
 *  it was sized for. Once the pools are warm, nothing a peer sends and nothing
 *  the application writes allocates.
 *
 * **Receiving** (§3.2, §2.2). Data lands in the receive buffer at its offset
 * modulo the buffer's size, in any order and overlapping. While it comes in
 * order a count says what arrived; from the first byte past a missing one, a
 * bit per byte does. What continues the stream from the last byte read is what
 * `read` hands out. The credit this side gives a stream (MAX_STREAM_DATA) is never more than
 * what the buffer can hold past the last byte read, so a byte beyond it is
 * FLOW_CONTROL_ERROR and the buffer cannot overflow; it is raised by a whole
 * buffer once the application has read half of one.
 *
 *  The connection's credit (MAX_DATA) is raised the same way, by `windowData`
 *  once half of it is read. A FIN or RESET_STREAM fixes the final size, and a
 *  frame that disagrees with it, or a size below what already arrived, is
 *  FINAL_SIZE_ERROR (§4.5). A reset stream's bytes count as read for the
 *  connection's credit.
 *
 * **Sending** (§3.1). The application writes into the send buffer as far as
 * it has room, a chunk at a time: what `write` takes is its back-pressure,
 * and the stream's event fires again once acknowledgements free room. Bytes
 * stay in the buffer until acknowledged: what is acknowledged without a gap
 * moves the buffer's start, a bit per byte marks what is past a gap, and a
 * range a lost packet carried is sent again from the buffer.
 *
 * New bytes go out only within both the stream's credit and the
 * connection's; at either limit the stream owes STREAM_DATA_BLOCKED or the
 * connection DATA_BLOCKED, once per limit. A STOP_SENDING from the peer is
 * answered with RESET_STREAM (§3.5), and RESET_STREAM from the application
 * gives up what was not sent; either is sent until acknowledged.
 *
 * **Limits** (§4.6). The client may open as many streams of each type as
 * the configuration allows at once; MAX_STREAMS raises its limit as its
 * streams finish, once half of the configured number have. The server opens
 * streams within the client's limits and its own `localStreams`; past the
 * client's limit it owes STREAMS_BLOCKED.
 *
 * Written from RFC 9000 §2-§4 and §19, in this module's own structure;
 * nothing here is ported from another implementation. Private names carry
 * the `quicStream` prefix (`docs/wp26-stdlib.md` §3e).
 */
import {
  QUIC_ERROR_FINAL_SIZE,
  QUIC_ERROR_FLOW_CONTROL,
  QUIC_ERROR_INTERNAL,
  QUIC_ERROR_NO_ERROR,
  QUIC_ERROR_STREAM_LIMIT,
  QUIC_ERROR_STREAM_STATE,
  QUIC_FRAME_DATA_BLOCKED,
  QUIC_FRAME_MAX_DATA,
  QUIC_FRAME_MAX_STREAM_DATA,
  QUIC_FRAME_MAX_STREAMS_BIDI,
  QUIC_FRAME_MAX_STREAMS_UNI,
  QUIC_FRAME_STREAM_DATA_BLOCKED,
  QUIC_FRAME_STREAMS_BLOCKED_BIDI,
  QUIC_FRAME_STREAMS_BLOCKED_UNI,
  quicPutStream,
  quicPutStreamError,
  quicPutStreamValue,
  quicPutValue,
  quicStreamOverhead,
} from "nish/net/quic-frame"
import { BufferPool } from "nish/net/buffer-pool"
import { tryCopyBytes } from "nish/bytes"
import { wrappingAdd, wrappingSub } from "nish:unsafe"

// ---- What the stream calls answer -----------------------------------------------

/** Done: the data was taken, or the frame queued. */
export const QUIC_STREAM_OK: i32 = 0
/** No such stream: never opened, or already finished both ways and gone. */
export const QUIC_STREAM_ERR_UNKNOWN: i32 = -1
/** The stream's sending side is finished: a FIN was written, or the stream was reset. */
export const QUIC_STREAM_ERR_FINISHED: i32 = -2
/** The data would pass the credit the peer gave, or the room in the send buffer (all-or-nothing `writeStream`). */
export const QUIC_STREAM_ERR_FLOW: i32 = -3
/** The connection is not connected. */
export const QUIC_STREAM_ERR_STATE: i32 = -4
/** The stream has no such side: a write to a stream only the peer sends on, or a read of one only this side sends on. */
export const QUIC_STREAM_ERR_DIRECTION: i32 = -5
/** No stream can be opened now: the peer's MAX_STREAMS is reached (STREAMS_BLOCKED is sent), or every local slot is taken. */
export const QUIC_STREAM_ERR_LIMIT: i32 = -6
/** A read past the end: every byte up to the FIN has been read. */
export const QUIC_STREAM_END: i32 = -7
/** The peer reset the stream (RESET_STREAM): `resetCode` holds its error code. */
export const QUIC_STREAM_ERR_RESET: i32 = -8
/** The peer asked this side to stop sending (STOP_SENDING), which reset the stream: `stopCode` holds its code. */
export const QUIC_STREAM_ERR_STOPPED: i32 = -9

// ---- The states of RFC 9000 §3 --------------------------------------------------

/** A sending side with nothing written yet (§3.1 "Ready"). */
export const QUIC_SEND_READY: i32 = 0
/** Data written, not all of it sent with the FIN (§3.1 "Send"). */
export const QUIC_SEND_SEND: i32 = 1
/** Every byte and the FIN sent, not all acknowledged (§3.1 "Data Sent"). */
export const QUIC_SEND_DATA_SENT: i32 = 2
/** Every byte and the FIN acknowledged: the side is done (§3.1 "Data Recvd"). */
export const QUIC_SEND_DATA_RECVD: i32 = 3
/** RESET_STREAM sent, not yet acknowledged (§3.1 "Reset Sent"). */
export const QUIC_SEND_RESET_SENT: i32 = 4
/** RESET_STREAM acknowledged: the side is done (§3.1 "Reset Recvd"). */
export const QUIC_SEND_RESET_RECVD: i32 = 5
/** The stream has no sending side here: a unidirectional stream the peer opened. */
export const QUIC_SEND_NONE: i32 = 6

/** Receiving, the final size not known yet (§3.2 "Recv"). */
export const QUIC_RECV_RECV: i32 = 0
/** The FIN fixed the final size; bytes are still missing (§3.2 "Size Known"). */
export const QUIC_RECV_SIZE_KNOWN: i32 = 1
/** Every byte up to the final size arrived (§3.2 "Data Recvd"). */
export const QUIC_RECV_DATA_RECVD: i32 = 2
/** Every byte was read: the side is done (§3.2 "Data Read"). */
export const QUIC_RECV_DATA_READ: i32 = 3
/** The peer reset the stream (§3.2 "Reset Recvd"). */
export const QUIC_RECV_RESET_RECVD: i32 = 4
/** The application saw the reset: the side is done (§3.2 "Reset Read"). */
export const QUIC_RECV_RESET_READ: i32 = 5
/** The stream has no receiving side here: a unidirectional stream this side opened. */
export const QUIC_RECV_NONE: i32 = 6

// ---- The control frames a packet's record names ---------------------------------

/** MAX_DATA, the connection's credit. */
export const QUIC_STREAM_CONTROL_MAX_DATA: i32 = 3
/** MAX_STREAM_DATA for the stream the record's value names. */
export const QUIC_STREAM_CONTROL_MAX_STREAM_DATA: i32 = 4
/** MAX_STREAMS for bidirectional streams. */
export const QUIC_STREAM_CONTROL_MAX_STREAMS_BIDI: i32 = 5
/** MAX_STREAMS for unidirectional streams. */
export const QUIC_STREAM_CONTROL_MAX_STREAMS_UNI: i32 = 6
/** DATA_BLOCKED. */
export const QUIC_STREAM_CONTROL_DATA_BLOCKED: i32 = 7
/** STREAM_DATA_BLOCKED for the stream the value names. */
export const QUIC_STREAM_CONTROL_STREAM_DATA_BLOCKED: i32 = 8
/** STREAMS_BLOCKED for bidirectional streams. */
export const QUIC_STREAM_CONTROL_STREAMS_BLOCKED_BIDI: i32 = 9
/** STREAMS_BLOCKED for unidirectional streams. */
export const QUIC_STREAM_CONTROL_STREAMS_BLOCKED_UNI: i32 = 10
/** RESET_STREAM for the stream the value names. */
export const QUIC_STREAM_CONTROL_RESET: i32 = 11
/** STOP_SENDING for the stream the value names. */
export const QUIC_STREAM_CONTROL_STOP_SENDING: i32 = 12

/** The ceiling of a stream count, 2^60 (§4.6), spelled as the product 2^30 × 2^30. */
const QUIC_STREAM_MAX_COUNT: i64 = 1073741824 * 1073741824

/** A typed zero and one, since a bare literal is an `f64` under `--number-mode f64`. */
const QUIC_STREAM_ZERO: i64 = 0
const QUIC_STREAM_ONE: i32 = 1
const QUIC_STREAM_NO_BYTES: i32 = 0

/**
 * Whether `id` is a stream this side, the server, opens: its low bit is 1.
 *
 * @param id A stream ID (§2.1).
 * @returns True for a server-opened stream, false for a client-opened one.
 */
export const quicStreamIsLocal = (id: i64): boolean => (id & 1) !== 0

/**
 * Whether `id` is a unidirectional stream: its second bit is 1.
 *
 * @param id A stream ID (§2.1).
 * @returns True when only the opener sends on it, false for a bidirectional stream.
 */
export const quicStreamIsUni = (id: i64): boolean => (id & 2) !== 0

/**
 * Whether bit `k` of `bits` is set; false outside the array.
 *
 * @param bits A bitmap, bit `k` in byte `k >> 3` at bit `k & 7`.
 * @param k The bit's index, from 0.
 * @returns True when the bit is set; false when it is clear or `k` is outside the array.
 */
export const quicStreamBit = (bits: u8[], k: i32): boolean => {
  const at: i32 = k >> 3
  return at >= 0 && at < toI32(bits.length) && (toI32(bits[at]) & (QUIC_STREAM_ONE << (k & 7))) !== 0
}

/**
 * Sets or clears bit `k` of `bits`.
 *
 * @param bits A bitmap, bit `k` in byte `k >> 3` at bit `k & 7`; changed in place.
 * @param k The bit's index, from 0. An index outside the array changes nothing.
 * @param on True to set the bit, false to clear it.
 */
export const quicStreamSetBit = (bits: u8[], k: i32, on: boolean): void => {
  const at: i32 = k >> 3
  if (at < 0 || at >= toI32(bits.length)) {
    return
  }
  const mask: i32 = QUIC_STREAM_ONE << (k & 7)
  const old: i32 = toI32(bits[at])
  bits[at] = toU8(on ? old | mask : old & ~mask)
}

/**
 * Sets or clears bits `[from, to)` of `bits`: the ragged ends a bit at a
 * time, the whole bytes between with one `fill`. Bits outside the array are
 * left alone.
 */
const quicStreamSetBits = (bits: u8[], from: i32, to: i32, on: boolean): void => {
  // Compared a byte at a time, so a bitmap of 2^28 bytes or more cannot wrap `bits.length << 3`
  // negative: the shift runs only when `to` is past the array, so the bit count fits below `to`.
  const bytes: i32 = toI32(bits.length)
  let k: i32 = from < 0 ? 0 : from
  const top: i32 = to >> 3 < bytes ? to : bytes << 3
  while (k < top && (k & 7) !== 0) {
    quicStreamSetBit(bits, k, on)
    k = k + 1
  }
  const whole: i32 = top & ~7
  if (k < whole) {
    bits.fill(on ? 255 : 0, k >> 3, whole >> 3)
    k = whole
  }
  while (k < top) {
    quicStreamSetBit(bits, k, on)
    k = k + 1
  }
}

/**
 * The first bit in `[from, to)` of `bits` that is not `on`, or `to` when
 * they all are; a whole byte of them is passed over at once. A bit outside
 * the array reads as clear.
 */
const quicStreamScan = (bits: u8[], from: i32, to: i32, on: boolean): i32 => {
  const full: i32 = on ? 255 : 0
  let k: i32 = from
  while (k < to && (k & 7) !== 0) {
    if (quicStreamBit(bits, k) !== on) {
      return k
    }
    k = k + 1
  }
  const bytes: i32 = toI32(bits.length)
  // As in `quicStreamSetBits`, the shift runs only when `to` is past the array, so it cannot wrap.
  const whole: i32 = (to >> 3 < bytes ? to : bytes << 3) & ~7
  let at: i32 = k >> 3
  // `at` is `k >> 3` and `whole` is within the array, so the bounds on `at` hold whenever `k`'s do; they
  // are what the bounds pass reads to drop the check on `bits[at]`.
  // `k` is a multiple of 8 below `whole` here, so the loop steps `at` alone, a byte at a time, and
  // `k` follows it: `at` stays below `whole >> 3`, so neither can wrap.
  if (k < whole) {
    const wholeAt: i32 = whole >> 3
    while (at >= 0 && at < bytes && at < wholeAt && toI32(bits[at]) === full) {
      at = at + 1
    }
    k = at << 3
  }
  while (k < to) {
    if (quicStreamBit(bits, k) !== on) {
      return k
    }
    k = k + 1
  }
  return to
}

/**
 * The first of `count` bytes of a ring of `size` from index `slot`: they run
 * to the ring's end at most, and the rest wrap to index 0.
 */
const quicStreamFirstRun = (size: i32, slot: i32, count: i32): i32 => {
  // In `i64`, where `size - slot` cannot wrap; the result is `count` or a room no larger than it.
  const room: i64 = toI64(size) - toI64(slot)
  return toI64(count) < room ? count : toI32(room)
}

/**
 * `a + b` and `a - b` for ring offsets, summed in `i64`: every caller's operands are an index into a
 * ring or a source and a run inside it, so the true result fits an `i32` and the conversion back is
 * exact.
 */
const quicStreamAdd = (a: i32, b: i32): i32 => toI32(toI64(a) + toI64(b))
const quicStreamSub = (a: i32, b: i32): i32 => toI32(toI64(a) - toI64(b))

/** Sets or clears the bits of `count` ring indexes from `slot`, wrapping at `size`: at most two runs. */
const quicStreamMarkRing = (bits: u8[], size: i32, slot: i32, count: i32, on: boolean): void => {
  const first: i32 = quicStreamFirstRun(size, slot, count)
  quicStreamSetBits(bits, slot, quicStreamAdd(slot, first), on)
  if (count > first) {
    quicStreamSetBits(bits, 0, quicStreamSub(count, first), on)
  }
}

/** How many of `count` ring indexes from `slot`, wrapping at `size`, have their bit `on` before the first that does not. */
const quicStreamRingRun = (bits: u8[], size: i32, slot: i32, count: i32, on: boolean): i32 => {
  const first: i32 = quicStreamFirstRun(size, slot, count)
  const got: i32 = quicStreamSub(quicStreamScan(bits, slot, quicStreamAdd(slot, first), on), slot)
  if (got < first || count <= first) {
    return got
  }
  return quicStreamAdd(first, quicStreamScan(bits, 0, quicStreamSub(count, first), on))
}

/**
 * Where a side's done prefix ends once `[base, top)` is done too: at `top`, or past it over the bytes
 * marked in `bits` from there on, `bits` being the ring of `size` bits whose marks all lie in
 * `[base, marked)`. The bits it passes are cleared, so those left again lie past the new prefix.
 */
const passMarks = (bits: u8[], size: i32, base: i64, top: i64, marked: i64): i64 => {
  // Nothing is marked past `base`, which is all a stream in order ever sees, or a caller broke the
  // order the offsets keep: `0 <= base <= top`, never taken.
  if (base < 0 || top < 0 || top < base || marked <= base || size <= 0) {
    return top
  }
  const span: i64 = toI64(size)
  let end: i64 = top
  if (top < marked) {
    const count: i32 = toI32(quicStreamMin(marked - top, span))
    end = quicStreamSum(top, toI64(quicStreamRingRun(bits, size, toI32(top % span), count, true)))
  }
  const passed: i64 = end < marked ? end : marked
  if (passed > base) {
    quicStreamMarkRing(bits, size, toI32(base % span), toI32(quicStreamMin(passed - base, span)), false)
  }
  return end
}

/**
 * Copies `count` bytes of `src` from `from` into the ring `ring` at index `slot`, wrapping at its end: at most two slices.
 * Every caller passes `slot` from `QuicStream.at`, so below the ring's length, and a `count` of a ring at most:
 * `onStream` keeps a frame's last ring's worth, and `write` clamps to `room()`. So both slices are in range, and
 * the `false` a slice out of range answers marks a broken invariant, which each caller turns into its internal error.
 */
const quicStreamRingIn = (ring: u8[], slot: i32, src: u8[], from: i32, count: i32): boolean => {
  const first: i32 = quicStreamFirstRun(toI32(ring.length), slot, count)
  if (!tryCopyBytes(ring, slot, src, from, first)) {
    return false
  }
  return count <= first || tryCopyBytes(ring, 0, src, quicStreamAdd(from, first), quicStreamSub(count, first))
}

/**
 * Copies `count` bytes of the ring `ring` from index `slot`, wrapping at its end, into `dst` at `at`: at most two slices.
 * `read` passes a `count` of at most what is contiguous past `recvRead`, never more than a ring, so, as for
 * `quicStreamRingIn`, both slices are in range, and `false` marks a broken invariant.
 */
const quicStreamRingOut = (dst: u8[], at: i32, ring: u8[], slot: i32, count: i32): boolean => {
  const first: i32 = quicStreamFirstRun(toI32(ring.length), slot, count)
  if (!tryCopyBytes(dst, at, ring, slot, first)) {
    return false
  }
  return count <= first || tryCopyBytes(dst, quicStreamAdd(at, first), ring, 0, quicStreamSub(count, first))
}

/** The bytes of a bitmap holding a bit for each of `bytes` bytes: `bytes` over 8, rounded up. */
const quicStreamBitBytes = (bytes: i32): i32 => toI32((toI64(bytes) + 7) >> 3)

/**
 * Fills a new reserve list with `none`, three entries for each of `streams` streams: a packet that
 * lends nothing and takes back every buffer its connection held still fits.
 */
const quicStreamFillReserve = (list: u8[][], none: u8[], streams: i32): void => {
  for (let k: i32 = 0; k < streams; k += 1) {
    list.push(none)
    list.push(none)
    list.push(none)
  }
}

/**
 * A list of `count` zeros, pushed one at a time.
 *
 * @param count How many zeros; none when 0 or less.
 * @returns The list.
 */
const quicStreamZeros = (count: i32): i32[] => {
  const list: i32[] = []
  for (let k: i32 = 0; k < count; k += 1) {
    list.push(0)
  }
  return list
}

/** 2^63 − 1, the largest `i64`, which a sum past it is held at. */
const quicStreamTop = (): i64 => toI64(-1) >>> toI64(1)

/**
 * `a + b`, held at 2^63 − 1 when the true sum is past it and at −2^63 when it is below. Stream
 * offsets, counts and limits are varints, below 2^62, so a held sum is one no peer can send:
 * a limit that is never reached. The wrap is how the overflow is seen, not an answer:
 * `wrappingAdd` is the true sum whenever that fits, and its sign crosses only when it does
 * not, which is held instead.
 */
const quicStreamSum = (a: i64, b: i64): i64 => {
  const sum: i64 = wrappingAdd(a, b)
  if (a >= 0 && b >= 0 && sum < 0) {
    return quicStreamTop()
  }
  if (a < 0 && b < 0 && sum >= 0) {
    return toI64(toU64(1) << toU64(63))
  }
  return sum
}

/** `a − b`, held at 2^63 − 1 / −2^63 where the true difference passes either, as `quicStreamSum` holds a sum. */
const quicStreamLess = (a: i64, b: i64): i64 => {
  const diff: i64 = wrappingSub(a, b)
  if (a >= 0 && b < 0 && diff < 0) {
    return quicStreamTop()
  }
  if (a < 0 && b >= 0 && diff >= 0) {
    return toI64(toU64(1) << toU64(63))
  }
  return diff
}

/**
 * A pool's ceiling, two buffers for each of `streams` streams on each of `connections`
 * connections, held at 2^31 − 1 (an `i32`, as `BufferPool` counts): a ceiling no server's
 * memory reaches. 0 when either count is.
 */
const quicStreamCeiling = (streams: i32, connections: i32): i32 => {
  if (streams <= 0 || connections <= 0) {
    return 0
  }
  const want: u64 = toU64(streams) * toU64(connections) * toU64(2)
  return want >= toU64(2147483647) ? 2147483647 : toI32(want)
}

/** The smaller of two `i64`s. */
const quicStreamMin = (a: i64, b: i64): i64 => (a < b ? a : b)

/**
 * The buffers a connection's streams borrow: `data` lends the receive and send
 * buffers of `bufferSize` bytes, `bits` the bitmaps beside them, a bit per
 * byte. One table makes a private set for itself; a server makes one set for
 * every slot and hands it to each connection's table with `QuicStreams.share`,
 * so the memory follows the streams moving bytes rather than the slots the
 * server was sized for. Each pool's ceiling is two buffers for every stream it
 * serves, one a side, which is what holding every buffer at once costs.
 *
 * The reserve below counts against it too, so a send side that finds the pools
 * out takes the reserve's last buffer (`lendSend`): with that side holding
 * none, not every buffer is lent, and the one left over is in the reserve.
 *
 * Frames are handled inside the arena scope a packet is opened in, where
 * nothing may allocate, grow a list or push onto one. So the frames lend and
 * take back receive buffers through a reserve the pools keep beside their free
 * lists, by index alone: `lend` hands one out, `keep` takes one back zeroed.
 * Before each scope `prime` trims the reserve to `hold` buffers, giving the
 * rest to the pools, and tops it up to as many as the packet could start
 * receive sides, taking them.
 *
 * `hold` is one connection's stream count, and the reserve three times that
 * long, so a packet that lends nothing and takes back every buffer its
 * connection held still fits. Once warm, the reserve mostly circulates on its
 * own and `prime` costs a handful of comparisons, with no take or give. The
 * pools count the reserve's buffers as lent. `prime` and the `drain` before
 * each give-back outside a packet trim it to `hold` for the whole server, not
 * each connection, but `keep` inside a packet can raise it to three times
 * `hold`, and it stays there until the next `prime` or `drain`.
 */
export class QuicStreamPools {
  /** The pool of stream buffers, `bufferSize` bytes each, that the send and receive sides borrow. */
  data: BufferPool
  /** The pool of bitmaps beside them, a bit per buffer byte: which arrived, or were acknowledged, past a missing one. */
  bits: BufferPool
  /** The reserve: `ready` buffers and their bitmaps, taken from the pools and not lent to a stream; the rest of each list is `none`. */
  readyData: u8[][]
  /** The reserve's bitmaps, one beside each `readyData` buffer at the same index. */
  readyBits: u8[][]
  /** The empty array a free reserve entry holds. */
  private none: u8[]
  /** How many buffers the reserve holds. */
  ready: i32 = 0
  /**
   * The most the reserve keeps from one packet to the next: one connection's stream count.
   * @internal Read in quic-stream.ts outside the class.
   */
  hold: i32 = 0
  /** How many buffers each pool's free list has been grown to hold, by `fit`. */
  private room: i32 = 0

  /**
   * Pools for `connections` connections of `streams` stream slots each, `bufferSize` bytes each way.
   *
   * @param bufferSize The bytes of each stream buffer; each bitmap is a bit per byte of it.
   * @param streams The stream slots of one connection, its `QuicStreams` count.
   * @param connections How many connections share the pools. Each pool holds at most
   *   `streams * 2 * connections` buffers.
   */
  constructor(bufferSize: i32, streams: i32, connections: i32) {
    this.data = new BufferPool("QuicStreams.data", bufferSize, quicStreamCeiling(streams, connections))
    this.bits = new BufferPool(
      "QuicStreams.bits",
      quicStreamBitBytes(bufferSize),
      quicStreamCeiling(streams, connections)
    )
    this.none = []
    this.hold = streams
    this.readyData = []
    this.readyBits = []
    quicStreamFillReserve(this.readyData, this.none, streams)
    quicStreamFillReserve(this.readyBits, this.none, streams)
  }

  /**
   * Readies the reserve for a packet that could start `need` receive sides:
   * trims it to `hold` buffers, then tops it up to `need`. Takes and gives
   * only when it is outside that window. Never inside an arena scope.
   * Answers `false` when a pool refused a buffer it gave, or had none left to lend: the pools hold a
   * buffer for every side of every stream, so one runs short only after a buffer was lost.
   * @internal Read in quic-stream.ts outside the class.
   */
  prime(need: i32): boolean {
    let taken: boolean = this.drain(this.hold)
    const data: u8[][] = this.readyData
    const bits: u8[][] = this.readyBits
    // The two lists are made the same length and `ready` never leaves `0..length`, so the bounds
    // below stop the loop only where `need` or the list's length would.
    let ready: i32 = this.ready
    while (ready >= 0 && ready < need && ready < toI32(data.length) && ready < toI32(bits.length)) {
      // Taken first: the bounds above hold for the stores, which nothing between them can move.
      const buf: u8[] | null = this.data.tryTake()
      const have: u8[] | null = this.bits.tryTake()
      if (buf === null || have === null) {
        // One of a pair is no use alone, so it goes back; no pool is made to run short of these.
        this.unpair(buf, have)
        taken = false
        break
      }
      if (ready >= toI32(data.length) || ready >= toI32(bits.length)) {
        taken = this.data.give(buf, QUIC_STREAM_NO_BYTES) && taken
        taken = this.bits.give(have, QUIC_STREAM_NO_BYTES) && taken
        break
      }
      data[ready] = buf
      bits[ready] = have
      ready = ready + 1
      this.ready = ready
    }
    this.fit()
    return taken
  }

  /**
   * Gives the reserve's buffers past the first `most` back to the pools, each already zeroed by `keep`. Never inside an arena scope.
   * Answers `false` when a pool refused one: that buffer is dropped, and the rest still go back.
   * @internal Read in quic-stream.ts outside the class.
   */
  drain(most: i32): boolean {
    let taken: boolean = true
    const data: u8[][] = this.readyData
    const bits: u8[][] = this.readyBits
    // `ready` never leaves `1..length` while the reserve holds a buffer, so the bounds below stop
    // the loop only where `most` would.
    let ready: i32 = this.ready
    while (ready > most && ready > 0 && ready <= toI32(data.length) && ready <= toI32(bits.length)) {
      const at: i32 = ready - 1
      const buf: u8[] = data[at]
      const have: u8[] = bits[at]
      data[at] = this.none
      bits[at] = this.none
      taken = this.data.give(buf, QUIC_STREAM_NO_BYTES) && taken
      taken = this.bits.give(have, QUIC_STREAM_NO_BYTES) && taken
      ready = at
      this.ready = ready
    }
    return taken
  }

  /**
   * Grows each pool's free list until it can hold every buffer the pool has
   * made, by pushing `none` and popping it straight off again, so that a
   * give-back never grows it. A slot's `reset` gives back every buffer its
   * connection held at once, more than the free list ever held before, and
   * the arena must not move by it (QUIC-3). The room doubles, so the pushes
   * cost O(1) for each buffer made.
   */
  private fit(): void {
    const made: i32 = this.data.made
    if (made <= this.room) {
      return
    }
    const room: i32 = this.room
    // `room` is never above `made` (it is set to at most `made` or the ceiling), so doubling it
    // stays inside an `i32` while `made` does; in `i64` it cannot wrap regardless.
    let target: i32 = made
    const doubled: i64 = toI64(room) + toI64(room)
    if (doubled > toI64(made)) {
      target = toI32(doubled)
    }
    if (target < made) {
      target = made
    }
    if (target > this.data.ceiling) {
      target = this.data.ceiling
    }
    quicStreamGrowFree(this.data.free, target, this.none)
    quicStreamGrowFree(this.bits.free, target, this.none)
    this.room = target
  }

  /**
   * Lends the reserve's last buffer, into `stream`'s receive side. Answers false, lending nothing,
   * when the reserve is empty: a packet handled without `prime`, where a take would allocate inside
   * the arena scope.
   *
   * @param stream The stream whose receive side takes the buffer and its bitmap.
   * @returns Whether a buffer was lent.
   * @internal Read in quic-stream.ts outside the class.
   */
  lend(stream: QuicStream): boolean {
    const data: u8[][] = this.readyData
    const bits: u8[][] = this.readyBits
    const ready: i32 = this.ready
    if (ready <= 0 || ready > toI32(data.length) || ready > toI32(bits.length)) {
      return false
    }
    const at: i32 = ready - 1
    this.ready = at
    stream.recvBuf = data[at]
    stream.recvHave = bits[at]
    data[at] = this.none
    bits[at] = this.none
    return true
  }

  /**
   * Lends `stream` a send buffer and bitmap: taken from the pools while they
   * have one to give, else the reserve's last. The reserve counts against
   * the same ceiling, so once the pools have made every buffer and lent them
   * all, a send side wanting one means the reserve holds it. Never inside an
   * arena scope, where a take would allocate.
   *
   * @returns Whether `stream` holds the pair; `false`, with nothing lent, when a pool is at its ceiling
   *   and the reserve is empty, which only a lost buffer brings about.
   * @internal Read in quic-stream.ts outside the class.
   */
  lendSend(stream: QuicStream): boolean {
    const data: u8[][] = this.readyData
    const bits: u8[][] = this.readyBits
    const ready: i32 = this.ready
    // `ready` never leaves `0..length`, so the two length bounds are never what sends a side with the
    // reserve holding a buffer on to `tryTake`.
    if (
      this.data.free.length === 0 &&
      this.data.made >= this.data.ceiling &&
      ready > 0 &&
      ready <= toI32(data.length) &&
      ready <= toI32(bits.length)
    ) {
      const at: i32 = ready - 1
      this.ready = at
      stream.sendBuf = data[at]
      stream.sendAcked = bits[at]
      data[at] = this.none
      bits[at] = this.none
      return true
    }
    const buf: u8[] | null = this.data.tryTake()
    const have: u8[] | null = this.bits.tryTake()
    if (buf === null || have === null) {
      this.unpair(buf, have)
      return false
    }
    stream.sendBuf = buf
    stream.sendAcked = have
    this.fit()
    return true
  }

  /**
   * Gives back whichever of a buffer and its bitmap a pool did lend when the other had none left. The
   * caller fails its connection either way, so a refused give here adds nothing to report.
   */
  private unpair(buf: u8[] | null, have: u8[] | null): void {
    if (buf !== null) {
      this.data.give(buf, QUIC_STREAM_NO_BYTES)
    }
    if (have !== null) {
      this.bits.give(have, QUIC_STREAM_NO_BYTES)
    }
  }

  /**
   * Takes `buf` and its bitmap `have` back into the reserve, zeroing the
   * first `used` bytes of the buffer and, if `marked`, the bits of them. Safe
   * inside an arena scope. A reserve already full, more given back between two
   * `drain`s than three times one connection's streams, takes nothing and
   * answers false: the caller's stream keeps the pair, zeroed as a fresh
   * loan is, since storing it anywhere else could allocate inside the scope.
   *
   * @param buf The receive buffer given back.
   * @param have Its bitmap.
   * @param used How many bytes of `buf` a frame reached, the extent zeroed.
   * @param marked Whether a bit of `have` may be set; its bits are zeroed only then.
   * @returns Whether the reserve took the pair.
   * @internal Read in quic-stream.ts outside the class.
   */
  keep(buf: u8[], have: u8[], used: i32, marked: boolean): boolean {
    const data: u8[][] = this.readyData
    const bits: u8[][] = this.readyBits
    const ready: i32 = this.ready
    buf.fill(0, 0, used)
    if (marked) {
      have.fill(0, 0, quicStreamBitBytes(used))
    }
    if (ready < 0 || ready >= toI32(data.length) || ready >= toI32(bits.length)) {
      return false
    }
    data[ready] = buf
    bits[ready] = have
    this.ready = ready + 1
    return true
  }

  /**
   * How many buffers and bitmaps are lent to streams now, the reserve's left out: 0 once every stream
   * that borrowed has given back.
   *
   * @returns The buffers plus the bitmaps out on loan, so a side holding both counts 2.
   */
  lent(): i32 {
    // In `i64`, where four `i32`s cannot wrap; the count is between 0 and the two pools' ceilings.
    const data: i32 = this.data.lent()
    const bits: i32 = this.bits.lent()
    const ready: i32 = this.ready
    return toI32(toI64(data) + toI64(bits) - toI64(ready) - toI64(ready))
  }
}

/**
 * Pushes `none` onto `free` until it is `target` long, then pops each one off
 * again: the capacity stays, so giving back that many buffers to the pool the
 * list belongs to never grows the arena.
 *
 * @param free A pool's free list; its length is unchanged on return.
 * @param target The capacity, in entries, the list is grown to. No larger than its length does nothing.
 * @param none The placeholder pushed and popped, the table's empty array.
 */
export const quicStreamGrowFree = (free: u8[][], target: i32, none: u8[]): void => {
  const length: i32 = toI32(free.length)
  while (toI32(free.length) < target) {
    free.push(none)
  }
  // `length` is the list's own starting length, never below 0, so the second test never stops it.
  while (toI32(free.length) > length && free.length > 0) {
    free.pop()
  }
}

/**
 * One stream slot. `id` is -1 while the slot is free. The fields are
 * readable — the states, `resetCode` once the peer reset it, `stopCode` once
 * it asked this side to stop — and written only by `QuicStreams`.
 */
export class QuicStream {
  /** The stream ID (RFC 9000 §2.1), or -1 while the slot is free. */
  id: i64 = -1
  /**
   * The receive buffer: byte `o` of the stream at `o % size`. It and
   * `recvHave` are the table's empty array until the first byte arrives and
   * after the side is done, and borrowed in between.
   */
  recvBuf: u8[]
  /**
   * The bitmap beside `recvBuf`: a bit per buffer byte, set only for a byte that arrived past a
   * missing one, so only from `recvContiguous` to `recvHighest`. Each is cleared as `recvContiguous` passes it.
   */
  recvHave: u8[]
  /**
   * How far the application has read.
   * @internal Read by http3.ts, and in quic-stream.ts outside the class.
   */
  recvRead: i64 = 0
  /** Every byte below this has arrived. */
  recvContiguous: i64 = 0
  /** The highest offset any frame reached, which flow control counts. */
  recvHighest: i64 = 0
  /** The final size once a FIN or RESET_STREAM fixed it, or -1. */
  recvFinal: i64 = -1
  /** The credit this side gave: no byte at or past this offset may arrive. */
  recvLimit: i64 = 0
  /** The peer's RESET_STREAM error code, or -1. */
  resetCode: i64 = -1
  /**
   * The STOP_SENDING error code this side asked with, or -1.
   * @internal Read in quic-stream.ts outside the class.
   */
  stopSendingCode: i64 = -1
  /**
   * The send buffer: byte `o` at `o % size`. Borrowed by the first write, and
   * kept until every byte is acknowledged or the side is reset, since a lost
   * packet is sent again from it.
   */
  sendBuf: u8[]
  /**
   * The bitmap beside `sendBuf`: a bit per buffer byte, set only for a byte acknowledged past one
   * still owed, so only from `sendBase` to `ackedTop`. Each is cleared as `sendBase` passes it.
   */
  sendAcked: u8[]
  /** Every byte below this was acknowledged, and its room released. */
  sendBase: i64 = 0
  /**
   * One past the highest byte acknowledged past one still owed. No bit of `sendAcked` is set at or
   * past it, so none is while it is not above `sendBase`.
   * @internal Read in quic-stream.ts outside the class.
   */
  ackedTop: i64 = 0
  /** The next byte never sent: the stream's credit and the connection's count up to here. */
  sendNext: i64 = 0
  /** One past the last byte written. */
  sendEnd: i64 = 0
  /**
   * The credit the peer gave: no byte at or past this offset may be sent.
   * @internal Read by quic.ts, and in quic-stream.ts outside the class.
   */
  sendLimit: i64 = 0
  /** Bytes a lost packet carried, `[resendLow, resendHigh)`, or -1; `resendFin` when the FIN was among them. */
  resendLow: i64 = -1
  /** One past the last byte to send again, or -1 when nothing is owed; see `resendLow`. */
  resendHigh: i64 = -1
  /**
   * The error code of this side's RESET_STREAM, and its final size.
   * @internal Read in quic-stream.ts outside the class.
   */
  resetSentCode: i64 = 0
  /** @internal Read in quic-stream.ts outside the class. */
  resetFinal: i64 = 0
  /** The peer's STOP_SENDING error code, or -1. */
  stopCode: i64 = -1
  /**
   * The limit the last STREAM_DATA_BLOCKED named, or -1.
   * @internal Read in quic-stream.ts outside the class.
   */
  blockedAt: i64 = -1
  /**
   * The bytes of each buffer once borrowed, which the offsets wrap at whether or not one is.
   * @internal Read in quic-stream.ts outside the class.
   */
  size: i32 = 0
  /** The send side's state (RFC 9000 §3.1), a `QUIC_SEND_*` constant. */
  sendState: i32 = 0
  /** The receive side's state (RFC 9000 §3.2), a `QUIC_RECV_*` constant. */
  recvState: i32 = 0
  /**
   * Whether the application wrote the FIN, a frame carried it, and the peer acknowledged it.
   * @internal Read by quic.ts, and in quic-stream.ts outside the class.
   */
  finQueued: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  finSent: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  finAcked: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  resendFin: boolean = false
  /**
   * What this stream owes the peer: MAX_STREAM_DATA, STREAM_DATA_BLOCKED, RESET_STREAM, STOP_SENDING.
   * @internal Read in quic-stream.ts outside the class.
   */
  maxDataOwed: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  blockedOwed: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  resetOwed: boolean = false
  /** @internal Read in quic-stream.ts outside the class. */
  stopOwed: boolean = false
  /**
   * Whether a write was cut short for room, so freed room is an event.
   * @internal Read in quic-stream.ts outside the class.
   */
  wantsWrite: boolean = false
  /**
   * Whether the slot is in the event ring.
   * @internal Read in quic-stream.ts outside the class.
   */
  queued: boolean = false
  /**
   * Whether the slot is in the table's ring of streams with new bytes to
   * send. It belongs to the slot, not the stream, so `open` leaves it as it is.
   * @internal Read in quic-stream.ts outside the class.
   */
  sendQueued: boolean = false
  /**
   * The same for the ring of streams with something to send that needs no
   * credit. A slot may be in both.
   * @internal Read in quic-stream.ts outside the class.
   */
  freeQueued: boolean = false

  /**
   * A slot for buffers of `bufferSize` bytes, holding none: each side starts as `none`, the table's
   * empty array.
   *
   * @param bufferSize The bytes of the buffer each side borrows later.
   * @param none The table's empty array, which every side holds until it borrows; shared, never written.
   */
  constructor(bufferSize: i32, none: u8[]) {
    this.size = bufferSize
    this.recvBuf = none
    this.recvHave = none
    this.sendBuf = none
    this.sendAcked = none
  }

  /**
   * The buffer index of stream offset `offset`.
   *
   * @param offset A byte offset in the stream, 0 or more.
   * @returns `offset` modulo the buffer size, or 0 when the size is 0.
   */
  at(offset: i64): i32 {
    const size: i64 = toI64(this.size)
    return size > 0 ? toI32(offset % size) : 0
  }

  /**
   * How many bytes can be read now.
   * @internal Read by http3.ts and quic.ts, and in quic-stream.ts outside the class.
   */
  readable(): i64 {
    return quicStreamLess(this.recvContiguous, this.recvRead)
  }

  /**
   * How many more bytes the send buffer takes. The buffer is the stream's
   * `maxStreamData` and is the memory bound of its send side: bytes stay in
   * it until the peer acknowledges them, so one lost packet holds back
   * everything written after it until its resend is acknowledged (quic.ts
   * probes early meanwhile, so a peer whose address changes is still seen).
   *
   * @returns The buffer size less the bytes written and not yet acknowledged.
   */
  room(): i64 {
    return quicStreamLess(toI64(this.size), quicStreamLess(this.sendEnd, this.sendBase))
  }

  /**
   * Whether the sending side has a frame to go: lost bytes, new bytes, or a FIN not yet sent.
   * @internal Read in quic-stream.ts outside the class.
   */
  wantsToSend(): boolean {
    return this.hasUnsent() || this.sendsFree()
  }

  /** Whether the send side is open, neither reset nor all acknowledged. */
  private sends(): boolean {
    return this.id >= 0 && this.sendState !== QUIC_SEND_NONE && this.sendState < QUIC_SEND_DATA_RECVD
  }

  /**
   * Whether it has bytes never sent, which take credit.
   * @internal Read in quic-stream.ts outside the class.
   */
  hasUnsent(): boolean {
    return this.sends() && this.sendNext < this.sendEnd
  }

  /**
   * Whether it has something to send that needs no credit: lost bytes, a lost
   * FIN, or a FIN not sent yet with no bytes left before it.
   * @internal Read in quic-stream.ts outside the class.
   */
  sendsFree(): boolean {
    return (
      this.sends() &&
      (this.resendLow >= 0 ||
        this.resendFin ||
        (this.finQueued && !this.finSent && this.sendNext >= this.sendEnd))
    )
  }

  /**
   * Whether both sides are done, so the slot can be freed (§3.3).
   * @internal Read in quic-stream.ts outside the class.
   */
  finished(): boolean {
    const sendDone: boolean =
      this.sendState === QUIC_SEND_NONE ||
      this.sendState === QUIC_SEND_DATA_RECVD ||
      this.sendState === QUIC_SEND_RESET_RECVD
    const recvDone: boolean =
      this.recvState === QUIC_RECV_NONE ||
      this.recvState === QUIC_RECV_DATA_READ ||
      this.recvState === QUIC_RECV_RESET_READ
    return sendDone && recvDone
  }

  /**
   * Empties the slot for stream `id`, with `recvLimit` and `sendLimit` its
   * first credits. It holds no buffers here, and a borrowed bitmap comes
   * back from its pool already zeroed.
   * @internal Read in quic-stream.ts outside the class.
   */
  open(id: i64, recvLimit: i64, sendLimit: i64): void {
    this.id = id
    this.recvRead = 0
    this.recvContiguous = 0
    this.recvHighest = 0
    this.recvFinal = -1
    this.recvLimit = recvLimit
    this.resetCode = -1
    this.stopSendingCode = -1
    this.sendBase = 0
    this.ackedTop = 0
    this.sendNext = 0
    this.sendEnd = 0
    this.sendLimit = sendLimit
    this.resendLow = -1
    this.resendHigh = -1
    this.resetSentCode = 0
    this.resetFinal = 0
    this.stopCode = -1
    this.blockedAt = -1
    // A unidirectional stream has one side (§2.1).
    const uni: boolean = quicStreamIsUni(id)
    const local: boolean = quicStreamIsLocal(id)
    this.sendState = uni && !local ? QUIC_SEND_NONE : QUIC_SEND_READY
    this.recvState = uni && local ? QUIC_RECV_NONE : QUIC_RECV_RECV
    this.finQueued = false
    this.finSent = false
    this.finAcked = false
    this.resendFin = false
    this.maxDataOwed = false
    this.blockedOwed = false
    this.resetOwed = false
    this.stopOwed = false
    this.wantsWrite = false
  }

  /**
   * Merges `[offset, offset + length)` into the range to send again, with the FIN when it was lost too.
   * @internal Read in quic-stream.ts outside the class.
   */
  resend(offset: i64, length: i32, fin: boolean): void {
    if (this.sendState === QUIC_SEND_NONE || this.sendState >= QUIC_SEND_DATA_RECVD) {
      return
    }
    // Bytes below the buffer's start were acknowledged and their room reused.
    const low: i64 = offset < this.sendBase ? this.sendBase : offset
    const high: i64 = quicStreamSum(offset, toI64(length))
    if (high > low) {
      if (this.resendLow < 0) {
        this.resendLow = low
        this.resendHigh = high
      } else {
        if (low < this.resendLow) {
          this.resendLow = low
        }
        if (high > this.resendHigh) {
          this.resendHigh = high
        }
      }
    }
    // A FIN the peer acknowledged through another copy needs no resend.
    this.resendFin = this.resendFin || (fin && !this.finAcked)
  }
}

/** A queue of stream slots, first in first out, in an array of a fixed size: it never allocates once built. */
class QuicSlotRing {
  private slots: i32[]
  private head: i32 = 0
  /** How many slots wait in it. */
  count: i32 = 0

  constructor(size: i32) {
    this.slots = quicStreamZeros(size > 0 ? size : QUIC_STREAM_ONE)
  }

  /** Empties it. */
  clear(): void {
    this.head = 0
    this.count = 0
  }

  /** Puts slot `k` at the back. The caller never puts in more than the size it was built with. */
  push(k: i32): void {
    const size: i32 = toI32(this.slots.length)
    const { head, count } = this
    // The head lies in `0..size` and the count in `0..size`, so neither bound is ever what returns.
    if (head < 0 || count < 0 || size <= 0 || count >= size) {
      return
    }
    const at: i32 = quicStreamAdd(head, count) % size
    if (at >= 0 && at < size) {
      this.slots[at] = k
      this.count = count + 1
    }
  }

  /** The slot at the front, or -1 when it is empty. */
  front(): i32 {
    const at: i32 = this.head
    // The head lies in `0..size`, so neither of its bounds is ever what answers -1.
    return this.count > 0 && at >= 0 && at < toI32(this.slots.length) ? this.slots[at] : -1
  }

  /** Drops the slot at the front, if there is one. */
  pop(): void {
    const size: i32 = toI32(this.slots.length)
    const { head, count } = this
    // As in `push`, only an empty ring returns here.
    if (count <= 0 || head < 0 || head >= size) {
      return
    }
    const next: i32 = head + 1
    this.head = next < size ? next : 0
    this.count = count - 1
  }
}

/**
 * The streams of one connection: their slots, the index by ID, the limits
 * both ways, the connection's flow control both ways, and the ring of
 * streams with something new for the application (`nextEvent`). The
 * counters are readable for a test or a log.
 */
export class QuicStreams {
  /** The stream slots, a fixed count set at construction; a free one has `id` -1. */
  slots: QuicStream[]
  /** Open addressing by ID: `index[h]` is a slot plus one, 0 for empty. */
  private index: i32[]
  /** Slots with news for the application, `eventCount` of them from `eventHead`. */
  private events: i32[]
  /**
   * The free slots, a stack of `freeCount`, so a stream opens without a
   * scan: a frame naming a high stream ID opens every lower one (§3.2), and
   * each of those costs one pop, not a pass over the table.
   */
  private free: i32[]
  /**
   * The streams with new bytes to send, in turn: a packet looks only at
   * these and at `lost`'s, however many streams are open and idle. A slot
   * joins at the back when it is written, and keeps the front for as long as
   * its turn lasts (`readyTurn`), from one packet into the next, also while
   * the connection has no credit. Its turn over, it leaves, or goes to the
   * back again while it has more. One that waits for its own credit goes to
   * the back too, and each packet looks at it.
   */
  private ready: QuicSlotRing
  /**
   * The streams with something to send that needs no credit, first in first
   * out: lost bytes, a lost FIN, or a FIN with no bytes left before it. They
   * go before `ready`, which would send a buffer's worth of new bytes from
   * each stream ahead before what the peer has waited for the longest. A
   * stream with new bytes as well keeps its place and its turn there.
   */
  private lost: QuicSlotRing
  /**
   * Where the streams borrow their buffers: the table's own pools, or the
   * set a server shares across its connections (`share`). `null` when the
   * streams have no buffers at all (`bufferSize` 0, or no slots).
   */
  pools: QuicStreamPools | null = null
  /** The empty array a side holds while it has no buffer borrowed. */
  private none: u8[]
  /**
   * The configured limits on the client's streams at once and this side's own.
   * @internal Read by http3.ts.
   */
  maxBidi: i64 = 0
  /** @internal Read by http3.ts. */
  maxUni: i64 = 0
  /** @internal Read by http3.ts. */
  localStreams: i64 = 0
  /** How many of each type the client opened, the limit advertised, and how many of them finished. */
  peerBidiOpened: i64 = 0
  /** How many unidirectional streams the client opened. */
  peerUniOpened: i64 = 0
  /** The bidirectional stream limit this side last advertised to the client (MAX_STREAMS). */
  peerBidiLimit: i64 = 0
  /** The unidirectional stream limit this side last advertised to the client (MAX_STREAMS). */
  peerUniLimit: i64 = 0
  /** How many of the client's bidirectional streams finished, which is what lets the limit rise. */
  peerBidiClosed: i64 = 0
  /** How many of the client's unidirectional streams finished, which is what lets the limit rise. */
  peerUniClosed: i64 = 0
  /** How many of each type this side opened, the client's limits, and how many of this side's are open. */
  private localBidiOpened: i64 = 0
  private localUniOpened: i64 = 0
  private localBidiLimit: i64 = 0
  private localUniLimit: i64 = 0
  private localOpen: i64 = 0
  /** The peer's credit for each stream type as it opens (its transport parameters). */
  private peerBidiLocalCredit: i64 = 0
  private peerBidiRemoteCredit: i64 = 0
  private peerUniCredit: i64 = 0
  /** The connection's receive credit: what was advertised, its window, what arrived, and what was read. */
  recvMaxData: i64 = 0
  /** The connection's receive window in bytes: how far past what was read the credit is raised. */
  windowData: i64 = 0
  /** Bytes the connection received, counted at each stream's highest offset, against `recvMaxData`. */
  recvTotal: i64 = 0
  private recvConsumed: i64 = 0
  /** The connection's send credit from the peer, what was sent against it, and what is written but not sent. */
  sendMaxData: i64 = 0
  private sendTotal: i64 = 0
  /** Bytes the application wrote to every stream, sent or not; a write may not take it past `sendMaxData`. */
  writtenTotal: i64 = 0
  /** The transport error `locate` answered -2 for. */
  private locateError: i64 = 0
  /** The limit the last DATA_BLOCKED named, or -1. */
  private dataBlockedAt: i64 = -1
  /** The limit each STREAMS_BLOCKED named, or -1. */
  private streamsBlockedBidiAt: i64 = -1
  private streamsBlockedUniAt: i64 = -1
  /** What the last `putNextChunk` or `putNextControl` wrote, for the packet's record. */
  lastId: i64 = 0
  /** The stream offset of the last chunk `putNextChunk` wrote. */
  lastOffset: i64 = 0
  /** The stream the last control frame `putNextControl` wrote names, or 0 for a connection-level one. */
  lastValue: i64 = 0
  /** The bytes of each stream's buffer, each way. */
  bufferSize: i32 = 0
  /** The bytes of the last chunk `putNextChunk` wrote. */
  lastLength: i32 = 0
  /** Which control frame `putNextControl` last wrote, a `QUIC_STREAM_CONTROL_*` constant. */
  lastKind: i32 = 0
  private eventHead: i32 = 0
  private eventCount: i32 = 0
  /** How many slots `free` holds. */
  freeCount: i32 = 0
  /** How many streams of `ready` this packet has not looked at yet. */
  private readyLeft: i32 = 0
  /** The new bytes the stream at the front of `ready` may still send before the others get their turn. */
  private readyTurn: i32 = 0
  /** How many receive sides hold a buffer now: the rest are what a packet could start. */
  private recvLent: i32 = 0
  /**
   * How many times `bufferBlocked` walked the table, for a test that checks a packet costs no walk.
   * @internal Counted by `bufferBlocked`.
   */
  blockedWalks: u32 = 0
  /** Whether the last `putNextChunk` carried the FIN, for the packet's record. */
  lastFin: boolean = false
  /** Whether some stream may owe a control frame, so `putNextControl` looks at the slots at all. */
  private streamOwes: boolean = false
  /** Whether a pool refused a buffer this table gave back or had none left to lend: `locate` fails every stream frame from then on. */
  private misgiven: boolean = false
  /** What the connection owes: MAX_DATA, DATA_BLOCKED, MAX_STREAMS and STREAMS_BLOCKED of each type. */
  private maxDataOwed: boolean = false
  private dataBlockedOwed: boolean = false
  private maxStreamsBidiOwed: boolean = false
  private maxStreamsUniOwed: boolean = false
  private streamsBlockedBidiOwed: boolean = false
  private streamsBlockedUniOwed: boolean = false

  /**
   * The table for a connection that lets the client open `maxBidi`
   * bidirectional and `maxUni` unidirectional streams at once and opens
   * `localStreams` of its own, each stream with `bufferSize` bytes each way,
   * and a connection receive window of `windowData` bytes.
   *
   * @param maxBidi The client-opened bidirectional streams that may be open at once.
   * @param maxUni The client-opened unidirectional streams that may be open at once.
   * @param localStreams The streams this side may have open at once, of both types.
   * @param bufferSize The bytes of each stream's buffer, each way: the most a stream's credit runs ahead
   *   of the application's reads.
   * @param windowData The connection's receive window in bytes, the MAX_DATA step.
   */
  constructor(maxBidi: i64, maxUni: i64, localStreams: i64, bufferSize: i32, windowData: i64) {
    const count: i32 = toI32(quicStreamSum(quicStreamSum(maxBidi, maxUni), localStreams))
    this.none = []
    this.slots = []
    for (let k: i32 = 0; k < count; k += 1) {
      this.slots.push(new QuicStream(bufferSize, this.none))
    }
    // The smallest power of two from 4 up that is at least twice `count`. The cap at 2^30 is never
    // what stops it: `count` above 2^29 would have made more than half a billion slots above.
    let size: i32 = 4
    while (size >> 1 < count && size < 1073741824) {
      size = size << 1
    }
    this.index = quicStreamZeros(size)
    this.events = quicStreamZeros(count > 0 ? count : QUIC_STREAM_ONE)
    this.free = quicStreamZeros(count > 0 ? count : QUIC_STREAM_ONE)
    this.ready = new QuicSlotRing(count)
    this.lost = new QuicSlotRing(count)
    this.bufferSize = bufferSize
    this.readyTurn = bufferSize
    this.maxBidi = maxBidi
    this.maxUni = maxUni
    this.localStreams = localStreams
    this.windowData = windowData
    this.reset()
  }

  /**
   * Borrows the stream buffers from `pools` from now on, in place of the
   * table's own: how a server's connections share one set. Call it before
   * any stream has borrowed, or after `reset`. Pools whose buffers are not
   * `bufferSize` bytes are refused: the table keeps the pools it had and
   * answers `false`.
   *
   * @param pools The pools to borrow from, kept by reference; usually shared with other connections.
   * @returns `true` when the table borrows from `pools` from now on, `false` when their buffer size differs.
   */
  share(pools: QuicStreamPools): boolean {
    if (pools.data.size !== this.bufferSize) {
      return false
    }
    this.giveBack()
    this.pools = pools
    return true
  }

  /**
   * The pools, made for this table alone on first use when nothing shared
   * one: a table that never moves a byte makes none. `null` when the
   * streams have no buffers at all. Pools of one connection make every
   * buffer the table could hold at once, there and then, the footprint the
   * table had when each slot owned its buffers: how many it holds turns on
   * when the peer acknowledges, so a lazily grown private pool would go on
   * allocating after any warm-up. A server's shared pools grow lazily.
   * @internal Read by quic.ts.
   */
  ownPools(): QuicStreamPools | null {
    const pools: QuicStreamPools | null = this.pools
    if (pools !== null) {
      return pools
    }
    const count: i32 = toI32(this.slots.length)
    if (this.bufferSize <= 0 || count <= 0) {
      return null
    }
    const made: QuicStreamPools = new QuicStreamPools(this.bufferSize, count, 1)
    this.noteGive(made.prime(made.data.ceiling))
    this.noteGive(made.drain(QUIC_STREAM_NO_BYTES))
    this.pools = made
    return made
  }

  /**
   * Readies the pools for a packet of `bytes` bytes, before the arena
   * scope its frames are handled in: one buffer for every receive side it
   * could start, which is no more than the sides holding none, nor than one
   * per three bytes (the smallest STREAM frame carrying a byte, but for a
   * last one without a length).
   *
   * The peer's remaining stream credit is no tighter bound: an ACK earlier
   * in the same packet can finish a stream, and `release` then raises the
   * limit before a later STREAM frame opens past the old one. A bound that
   * allows for every such release is one buffer per side holding none, which
   * `idle` already is. Once warm the buffers a packet gives back refill the
   * reserve for the next one, so this costs a handful of comparisons, not a
   * take per side.
   *
   * @param bytes The packet's length in bytes.
   */
  prime(bytes: i32): void {
    const pools: QuicStreamPools | null = this.ownPools()
    if (pools !== null) {
      // `recvLent` counts slots, so it lies in `0..slots.length` and the difference is exact.
      const idle: i32 = quicStreamSub(toI32(this.slots.length), this.recvLent)
      const most: i32 = (bytes > 0 ? bytes : QUIC_STREAM_NO_BYTES) / 3 + 1
      this.noteGive(pools.prime(idle < most ? idle : most))
    }
  }

  /** Keeps that a pool refused a give-back or had none left to lend (`taken` is `false`), for `locate` to fail the connection on. */
  private noteGive(taken: boolean): void {
    if (!taken) {
      this.misgiven = true
    }
  }

  /**
   * Gives every slot's borrowed buffers back, each with its used extent
   * zeroed. If a pool refuses one, the next frame for a stream fails the
   * connection with INTERNAL_ERROR.
   */
  giveBack(): void {
    const pools: QuicStreamPools | null = this.pools
    if (pools !== null) {
      this.noteGive(pools.drain(pools.hold))
    }
    for (const stream of this.slots) {
      this.giveRecv(stream)
      this.giveSend(stream)
    }
    if (pools !== null) {
      this.noteGive(pools.drain(QUIC_STREAM_NO_BYTES))
    }
  }

  /**
   * Lends `stream` a receive buffer and bitmap from the reserve `prime`
   * filled, unless it holds them already or the streams have none. Fails
   * when the reserve is empty: a packet handled without `prime`, where a
   * take would allocate inside the scope.
   *
   * @param stream The stream wanting a receive buffer.
   * @returns False when no buffer could be lent: no pools, an empty reserve,
   *   or a lent count out of step with the slots. None happens with `prime`
   *   called first; the caller closes the connection with an internal error.
   */
  private borrowRecv(stream: QuicStream): boolean {
    const pools: QuicStreamPools | null = this.pools
    if (stream.recvBuf.length > 0 || this.bufferSize <= 0) {
      return true
    }
    // `recvLent` counts the slots holding a receive buffer and `stream` holds none, so it is below
    // the slot count: the bound is never what fails.
    const lent: i32 = this.recvLent
    if (pools === null || lent < 0 || lent >= toI32(this.slots.length)) {
      return false
    }
    if (!pools.lend(stream)) {
      return false
    }
    this.recvLent = lent + 1
    return true
  }

  /**
   * Gives `stream`'s receive buffer and bitmap back to the pools, zeroing
   * every byte a frame reached: below `recvHighest`, which past a whole
   * buffer is all of it. Nothing when it holds none, or when the reserve is
   * full: then `stream` keeps them until the next give-back.
   */
  private giveRecv(stream: QuicStream): void {
    const pools: QuicStreamPools | null = this.pools
    if (pools !== null && stream.recvBuf.length > 0) {
      const used: i32 = toI32(quicStreamMin(stream.recvHighest, toI64(stream.size)))
      if (!pools.keep(stream.recvBuf, stream.recvHave, used, stream.recvContiguous < stream.recvHighest)) {
        return
      }
      stream.recvBuf = this.none
      stream.recvHave = this.none
      // `stream` held a buffer, so it is one of the `recvLent`: the count is at least 1.
      const lent: i32 = this.recvLent
      if (lent > 0) {
        this.recvLent = lent - 1
      }
    }
  }

  /**
   * Borrows `stream`'s send buffer and bitmap from the pools, unless it holds them already or the streams
   * have none. Answers `false` when the pools had none left to lend, which `noteGive` has then noted.
   */
  private borrowSend(stream: QuicStream): boolean {
    const pools: QuicStreamPools | null = this.ownPools()
    if (pools !== null && stream.sendBuf.length === 0 && !pools.lendSend(stream)) {
      this.noteGive(false)
      return false
    }
    return true
  }

  /**
   * Gives `stream`'s send buffer and bitmap back to the pools, zeroing
   * every byte a write reached: below `sendEnd`, which past a whole buffer is
   * all of it. Called only once nothing can be sent again from it — every
   * byte acknowledged, or the side reset — and before a reset moves
   * `sendEnd` back. Nothing when the reserve is full: then `stream` keeps
   * them, zeroed, until the next give-back.
   */
  private giveSend(stream: QuicStream): void {
    const pools: QuicStreamPools | null = this.pools
    if (pools !== null && stream.sendBuf.length > 0) {
      const used: i32 = toI32(quicStreamMin(stream.sendEnd, toI64(stream.size)))
      if (!pools.keep(stream.sendBuf, stream.sendAcked, used, stream.sendBase < stream.ackedTop)) {
        return
      }
      stream.sendBuf = this.none
      stream.sendAcked = this.none
    }
  }

  /**
   * Frees every slot and puts every counter back, for a connection slot
   * reused for another peer. Every buffer a stream still held goes back to
   * its pool first; a pool that refuses one fails the next connection, as
   * `giveBack` says.
   */
  reset(): void {
    this.misgiven = false
    this.giveBack()
    for (const stream of this.slots) {
      stream.id = -1
      stream.queued = false
      stream.sendQueued = false
      stream.freeQueued = false
    }
    // Slot 0 on top, so a fresh connection fills the table in order.
    const count: i32 = toI32(this.slots.length)
    this.freeCount = 0
    for (let k: i32 = count - 1; k >= 0; k -= 1) {
      this.pushFree(k)
    }
    this.index.fill(0)
    this.eventHead = 0
    this.eventCount = 0
    this.peerBidiOpened = 0
    this.peerUniOpened = 0
    this.peerBidiLimit = this.maxBidi
    this.peerUniLimit = this.maxUni
    this.peerBidiClosed = 0
    this.peerUniClosed = 0
    this.localBidiOpened = 0
    this.localUniOpened = 0
    this.localBidiLimit = 0
    this.localUniLimit = 0
    this.localOpen = 0
    this.peerBidiLocalCredit = 0
    this.peerBidiRemoteCredit = 0
    this.peerUniCredit = 0
    this.recvMaxData = this.windowData
    this.recvTotal = 0
    this.recvConsumed = 0
    this.sendMaxData = 0
    this.sendTotal = 0
    this.writtenTotal = 0
    this.dataBlockedAt = -1
    this.streamsBlockedBidiAt = -1
    this.streamsBlockedUniAt = -1
    this.ready.clear()
    this.lost.clear()
    this.readyTurn = this.bufferSize
    this.streamOwes = false
    this.maxDataOwed = false
    this.dataBlockedOwed = false
    this.maxStreamsBidiOwed = false
    this.maxStreamsUniOwed = false
    this.streamsBlockedBidiOwed = false
    this.streamsBlockedUniOwed = false
  }

  /**
   * Whether a stream's send buffer is full behind bytes the peer has not
   * acknowledged, with nothing of it left to send: the application offered
   * more than `room` took, and every byte the buffer holds is in flight. The
   * stream then sends nothing new until an ACK frees room.
   * @internal Read by quic.ts, for its early probe.
   */
  bufferBlocked(): boolean {
    this.blockedWalks += toU32(1)
    for (const stream of this.slots) {
      if (stream.id >= 0 && stream.wantsWrite && stream.room() <= 0 && !stream.wantsToSend()) {
        return true
      }
    }
    return false
  }

  /**
   * Takes the peer's transport parameters (RFC 9000 §18.2): its limits on
   * the streams this side opens, the credit each kind of stream starts with,
   * and the connection's.
   *
   * @param maxData `initial_max_data`: the connection's send credit, in bytes.
   * @param bidiLocal `initial_max_stream_data_bidi_local`: the bytes this side may send on a
   *   client-opened bidirectional stream (local to the peer).
   * @param bidiRemote `initial_max_stream_data_bidi_remote`: the bytes this side may send on a
   *   bidirectional stream it opens.
   * @param uni `initial_max_stream_data_uni`: the bytes this side may send on a unidirectional stream it
   *   opens.
   * @param maxStreamsBidi `initial_max_streams_bidi`: how many bidirectional streams this side may open.
   * @param maxStreamsUni `initial_max_streams_uni`: how many unidirectional streams this side may open.
   */
  setPeerLimits(
    maxData: i64,
    bidiLocal: i64,
    bidiRemote: i64,
    uni: i64,
    maxStreamsBidi: i64,
    maxStreamsUni: i64
  ): void {
    this.sendMaxData = maxData
    this.peerBidiLocalCredit = bidiLocal
    this.peerBidiRemoteCredit = bidiRemote
    this.peerUniCredit = uni
    this.localBidiLimit = maxStreamsBidi
    this.localUniLimit = maxStreamsUni
  }

  /** The hash bucket `id` starts its probe at. */
  private bucket(id: i64): i32 {
    const mixed: i64 = (id >> 2) ^ (id << 3) ^ (id >> 13)
    return toI32(mixed & toI64(toI32(this.index.length) - 1))
  }

  /**
   * The slot of stream `id`, or -1 when it is not open.
   *
   * @param id A stream ID.
   * @returns The slot's index in the table, or -1 when no open stream has that ID.
   */
  slotOf(id: i64): i32 {
    const size: i32 = toI32(this.index.length)
    let h: i32 = this.bucket(id)
    for (let probe: i32 = 0; probe < size; probe += 1) {
      if (h < 0 || h >= size) {
        return -1
      }
      // The index holds 0 or a slot plus one.
      const stored: i32 = this.index[h]
      if (stored <= 0) {
        return -1
      }
      const entry: i32 = stored - 1
      if (entry < toI32(this.slots.length) && this.slots[entry].id === id) {
        return entry
      }
      h = (h + 1) & (size - 1)
    }
    return -1
  }

  /**
   * The stream `id`, or `null` when it is not open.
   *
   * @param id A stream ID.
   * @returns The stream's slot, owned by the table and reused once the stream is done; or `null`.
   */
  find(id: i64): QuicStream | null {
    const k: i32 = this.slotOf(id)
    return k >= 0 && k < toI32(this.slots.length) ? this.slots[k] : null
  }

  /** Puts slot `k` in the index under its stream's ID. */
  private indexInsert(k: i32, id: i64): void {
    const size: i32 = toI32(this.index.length)
    // `k` comes from the free stack, a slot index: never out of range.
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    let h: i32 = this.bucket(id)
    for (let probe: i32 = 0; probe < size; probe += 1) {
      if (h < 0 || h >= size) {
        return
      }
      if (this.index[h] === 0) {
        this.index[h] = k + 1
        return
      }
      h = (h + 1) & (size - 1)
    }
  }

  /** Takes slot `k`, holding `id`, out of the index, moving later entries of its probe run back so none is lost. */
  private indexRemove(k: i32, id: i64): void {
    const size: i32 = toI32(this.index.length)
    const mask: i32 = size - 1
    // `k` is the slot being released, checked by `release`: never out of range.
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    let h: i32 = this.bucket(id)
    let found: i32 = -1
    for (let probe: i32 = 0; probe < size && h >= 0 && h < size; probe += 1) {
      if (this.index[h] === 0) {
        return
      }
      if (this.index[h] === k + 1) {
        found = h
        break
      }
      h = (h + 1) & mask
    }
    if (found < 0 || found >= size) {
      return
    }
    let hole: i32 = found
    let next: i32 = (found + 1) & mask
    for (
      let probe: i32 = 0;
      probe < size && next >= 0 && next < size && hole >= 0 && hole < size;
      probe += 1
    ) {
      const stored: i32 = this.index[next]
      if (stored <= 0) {
        break
      }
      const entry: i32 = stored - 1
      const home: i32 = entry < toI32(this.slots.length) ? this.bucket(this.slots[entry].id) : next
      // The entry may move into the hole when its home is not between the hole and it. `next`,
      // `hole` and `home` all lie in `0..size`, so the differences are exact.
      const distanceNext: i32 = quicStreamSub(next, home) & mask
      const distanceHole: i32 = quicStreamSub(hole, home) & mask
      if (distanceHole < distanceNext) {
        this.index[hole] = this.index[next]
        hole = next
      }
      next = (next + 1) & mask
    }
    if (hole >= 0 && hole < size) {
      this.index[hole] = 0
    }
  }

  /** Puts slot `k` on the event ring, unless it is there already. */
  private queue(k: i32): void {
    const size: i32 = toI32(this.events.length)
    if (k < 0 || k >= toI32(this.slots.length) || this.slots[k].queued || this.eventCount >= size) {
      return
    }
    const head: i32 = this.eventHead
    const count: i32 = this.eventCount
    // The head lies in `0..size` and the count in `0..size`, so neither bound is ever what returns.
    if (head < 0 || count < 0 || size <= 0 || count >= size) {
      return
    }
    const at: i32 = quicStreamAdd(head, count) % size
    if (at >= 0 && at < size) {
      this.events[at] = k
      this.eventCount = count + 1
      this.slots[k].queued = true
    }
  }

  /**
   * The ID of the next stream with something new for the application — a
   * stream the peer opened, bytes or a FIN to read, a reset, a STOP_SENDING,
   * or room to write again after a short write — or -1 when there is none.
   * Each stream comes up once however much happened to it; read and write it
   * until it has nothing more to say.
   * @internal Read by quic.ts.
   */
  nextEvent(): i64 {
    const size: i32 = toI32(this.events.length)
    while (size > 0) {
      const count: i32 = this.eventCount
      if (count <= 0) {
        break
      }
      const at: i32 = this.eventHead
      let k: i32 = -1
      // The head lies in `0..size`; the reset to 0 is never taken.
      if (at >= 0 && at < size) {
        this.eventHead = (at + 1) % size
        k = this.events[at]
      } else {
        this.eventHead = 0
      }
      this.eventCount = count - 1
      if (k >= 0 && k < toI32(this.slots.length)) {
        const stream: QuicStream = this.slots[k]
        stream.queued = false
        if (stream.id >= 0) {
          return stream.id
        }
      }
    }
    return -1
  }

  /**
   * Puts slot `k` where what it has to send belongs: `ready` for new bytes,
   * `lost` for what needs no credit. A mark for each keeps the slot in either
   * at most once, so neither overflows.
   */
  private queueSend(k: i32): void {
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    const stream: QuicStream = this.slots[k]
    if (stream.hasUnsent() && !stream.sendQueued) {
      stream.sendQueued = true
      this.ready.push(k)
    }
    if (stream.sendsFree() && !stream.freeQueued) {
      stream.freeQueued = true
      this.lost.push(k)
    }
  }

  /** Puts slot `k` on the free stack. */
  private pushFree(k: i32): void {
    const at: i32 = this.freeCount
    if (at >= 0 && at < toI32(this.free.length)) {
      this.free[at] = k
      this.freeCount = at + 1
    }
  }

  /** Takes a free slot off the stack, or -1 when every slot is in use. */
  private takeFree(): i32 {
    const count: i32 = this.freeCount
    if (count <= 0 || count > toI32(this.free.length)) {
      return -1
    }
    const at: i32 = count - 1
    this.freeCount = at
    return this.free[at]
  }

  /** Opens `id` in a free slot with its first credits; answers the slot, or -1 when none is free. */
  private openSlot(id: i64): i32 {
    const k: i32 = this.takeFree()
    if (k < 0 || k >= toI32(this.slots.length)) {
      return -1
    }
    const local: boolean = quicStreamIsLocal(id)
    const uni: boolean = quicStreamIsUni(id)
    const buffer: i64 = toI64(this.bufferSize)
    // This side's credit: a whole buffer, for every stream it receives on,
    // and none on its own unidirectional streams, which it only sends on.
    const recvLimit: i64 = local && uni ? QUIC_STREAM_ZERO : buffer
    let sendLimit: i64 = this.peerBidiLocalCredit
    if (local) {
      sendLimit = uni ? this.peerUniCredit : this.peerBidiRemoteCredit
    }
    this.slots[k].open(id, recvLimit, sendLimit)
    this.indexInsert(k, id)
    return k
  }

  /**
   * Frees slot `k` once both of its stream's sides are done (§3.3). A stream
   * the peer opened counts toward raising its limit: MAX_STREAMS is owed
   * once half the configured number have finished since the last one.
   */
  private release(k: i32): void {
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    const stream: QuicStream = this.slots[k]
    if (stream.id < 0 || !stream.finished()) {
      return
    }
    const id: i64 = stream.id
    this.giveRecv(stream)
    this.giveSend(stream)
    this.indexRemove(k, id)
    stream.id = -1
    this.pushFree(k)
    if (quicStreamIsLocal(id)) {
      // `stream` was one of the `localOpen`, so the count is at least 1.
      const open: i64 = this.localOpen
      if (open > 0) {
        this.localOpen = open - 1
      }
      return
    }
    if (quicStreamIsUni(id)) {
      this.peerUniClosed = quicStreamSum(this.peerUniClosed, 1)
      const raised: i64 = quicStreamSum(this.peerUniClosed, this.maxUni)
      if (quicStreamLess(raised, this.peerUniLimit) >= quicStreamSum(this.maxUni, 1) / 2) {
        this.peerUniLimit = raised
        this.maxStreamsUniOwed = true
      }
      return
    }
    this.peerBidiClosed = quicStreamSum(this.peerBidiClosed, 1)
    const raised: i64 = quicStreamSum(this.peerBidiClosed, this.maxBidi)
    if (quicStreamLess(raised, this.peerBidiLimit) >= quicStreamSum(this.maxBidi, 1) / 2) {
      this.peerBidiLimit = raised
      this.maxStreamsBidiOwed = true
    }
  }

  /**
   * The slot a frame for stream `id` refers to (§3.2, §4.6, §19.8): opening
   * it, and every lower stream of its type, when it is the peer's and new.
   * `receiving` says whether the frame is about the stream's receiving half
   * (STREAM, RESET_STREAM, STREAM_DATA_BLOCKED) or its sending half
   * (STOP_SENDING, MAX_STREAM_DATA). Answers the slot; -1 for a stream that
   * finished and is gone, whose frames are ignored; or -2 with `locateError`
   * holding STREAM_LIMIT_ERROR for the peer's stream past the limit, or
   * STREAM_STATE_ERROR for one of this side's that it has not opened or a
   * unidirectional stream without the half the frame is about (§19.4-§19.13),
   * or INTERNAL_ERROR once a pool has refused a buffer this table gave back or
   * had none left to lend it.
   */
  private locate(id: i64, receiving: boolean): i32 {
    if (this.misgiven) {
      this.locateError = QUIC_ERROR_INTERNAL
      return -2
    }
    if (quicStreamIsUni(id) && quicStreamIsLocal(id) === receiving) {
      this.locateError = QUIC_ERROR_STREAM_STATE
      return -2
    }
    const sequence: i64 = id >> 2
    const uni: boolean = quicStreamIsUni(id)
    if (quicStreamIsLocal(id)) {
      const opened: i64 = uni ? this.localUniOpened : this.localBidiOpened
      if (sequence >= opened) {
        this.locateError = QUIC_ERROR_STREAM_STATE
        return -2
      }
      return this.slotOf(id)
    }
    const limit: i64 = uni ? this.peerUniLimit : this.peerBidiLimit
    if (sequence >= limit) {
      this.locateError = QUIC_ERROR_STREAM_LIMIT
      return -2
    }
    let opened: i64 = uni ? this.peerUniOpened : this.peerBidiOpened
    if (sequence < opened) {
      return this.slotOf(id)
    }
    // §3.2: a stream opens every lower one of its type with it.
    let found: i32 = -1
    while (opened <= sequence) {
      const next: i64 = (opened << 2) | (id & 3)
      const k: i32 = this.openSlot(next)
      opened = quicStreamSum(opened, 1)
      if (k >= 0) {
        this.queue(k)
        found = k
      }
    }
    if (uni) {
      this.peerUniOpened = opened
    } else {
      this.peerBidiOpened = opened
    }
    return found
  }

  /**
   * Counts the peer's bytes on `stream` up to `end` against the credit this
   * side gave, for the stream and for the connection (§4.1): past either it
   * is FLOW_CONTROL_ERROR. Answers 0 or that.
   */
  private creditReceived(stream: QuicStream, end: i64): i64 {
    if (end > stream.recvLimit) {
      return QUIC_ERROR_FLOW_CONTROL
    }
    const highest: i64 = stream.recvHighest
    // Both are stream offsets (callers pass a varint or a checked frame's end), never negative: never taken.
    if (end < 0 || highest < 0) {
      return QUIC_ERROR_INTERNAL
    }
    if (end > highest) {
      this.recvTotal = quicStreamSum(this.recvTotal, quicStreamLess(end, highest))
      stream.recvHighest = end
      if (this.recvTotal > this.recvMaxData) {
        return QUIC_ERROR_FLOW_CONTROL
      }
    }
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * A STREAM frame: `length` bytes of `buf` from `from`, at stream offset
   * `offset`, and the FIN when `fin`. Answers 0, or the transport error that
   * closes the connection: the stream's ID (see `locate`), a stream only this
   * side sends on, the final size, or the credit.
   *
   * @param id The frame's stream ID.
   * @param offset The stream offset of the frame's first byte.
   * @param buf The packet holding the frame's data; copied from, not kept.
   * @param from The index in `buf` of the first byte.
   * @param length How many bytes the frame carries.
   * @param fin Whether the frame carries the FIN, fixing the final size at `offset + length`.
   * @returns `QUIC_ERROR_NO_ERROR` (0), or `QUIC_ERROR_STREAM_LIMIT`, `QUIC_ERROR_STREAM_STATE`,
   *   `QUIC_ERROR_FINAL_SIZE` or `QUIC_ERROR_FLOW_CONTROL` to close the connection with;
   *   `QUIC_ERROR_INTERNAL` for a negative argument or a `length` past the end of `buf`.
   */
  onStream(id: i64, offset: i64, buf: u8[], from: i32, length: i32, fin: boolean): i64 {
    // The frame parser hands a frame that lies inside its packet, at a varint offset: never taken.
    if (offset < 0 || from < 0 || length < 0 || length > toI32(buf.length) - from) {
      return QUIC_ERROR_INTERNAL
    }
    const k: i32 = this.locate(id, true)
    if (k === -2) {
      return this.locateError
    }
    if (k < 0 || k >= toI32(this.slots.length)) {
      return QUIC_ERROR_NO_ERROR
    }
    const stream: QuicStream = this.slots[k]
    const end: i64 = quicStreamSum(offset, toI64(length))
    if (stream.recvFinal >= 0 && (end > stream.recvFinal || (fin && end !== stream.recvFinal))) {
      return QUIC_ERROR_FINAL_SIZE
    }
    if (fin && end < stream.recvHighest) {
      return QUIC_ERROR_FINAL_SIZE
    }
    // One past the highest byte any earlier frame reached: no bit of `recvHave` is set at or past it.
    const seen: i64 = stream.recvHighest
    const credit: i64 = this.creditReceived(stream, end)
    if (credit !== QUIC_ERROR_NO_ERROR) {
      return credit
    }
    if (stream.recvState >= QUIC_RECV_DATA_RECVD) {
      // Everything arrived already, or the stream was reset: nothing new.
      return QUIC_ERROR_NO_ERROR
    }
    if (fin) {
      stream.recvFinal = end
      stream.recvState = QUIC_RECV_SIZE_KNOWN
    }
    const before: i64 = stream.recvContiguous
    if (length > 0 && end > stream.recvContiguous && !this.borrowRecv(stream)) {
      // Never taken with `prime` called before the packet: see `borrowRecv`.
      return QUIC_ERROR_INTERNAL
    }
    const size: i32 = toI32(stream.recvBuf.length)
    // A side holds either no buffer (length 0) or one from the pools, whose buffers are the table's
    // `bufferSize` (`share` refuses pools of another size), so the size test fails only with no buffer.
    if (size > 0 && size === stream.size) {
      // The contiguous prefix is never negative nor past the highest byte seen: never taken.
      const contiguous: i64 = stream.recvContiguous
      if (contiguous < 0 || seen < 0) {
        return QUIC_ERROR_INTERNAL
      }
      // The frame's bytes from the first not yet contiguous, inside `buf` (the
      // check on entry keeps `from + length` inside it); of more than a
      // buffer, the last buffer's worth, which a byte-wise copy would have
      // left there. That clamp is defensive: the credit check above caps a
      // frame's end at `recvRead` plus a ring, so no peer frame reaches it.
      const ahead: i64 = contiguous - offset
      let low: i32 = 0
      if (ahead >= toI64(length)) {
        low = length
      } else if (ahead > 0) {
        low = toI32(ahead)
      }
      // `ahead` lies in `1..length` on the second branch, so `low` is in `0..length`: never taken.
      if (low < 0 || low > length) {
        return QUIC_ERROR_INTERNAL
      }
      const high: i32 = length
      if (high - low > size) {
        low = high - size
      }
      // The clamp leaves `low` at `high - size`, above zero, so `low >= 0` always holds here.
      if (low >= 0 && low < high) {
        const start: i64 = quicStreamSum(offset, toI64(low))
        const slot: i32 = stream.at(start)
        // `from + low` is at most `from + length`, inside `buf`: exact.
        if (!quicStreamRingIn(stream.recvBuf, slot, buf, quicStreamAdd(from, low), high - low)) {
          return QUIC_ERROR_INTERNAL
        }
        if (start > contiguous) {
          // Bytes before it are still missing: remembered until the contiguous end reaches it.
          quicStreamMarkRing(stream.recvHave, size, slot, high - low, true)
        } else {
          // The contiguous end moves over the frame, then over what arrived past it.
          stream.recvContiguous = passMarks(
            stream.recvHave,
            size,
            contiguous,
            quicStreamSum(contiguous, toI64(high - low)),
            seen
          )
        }
      }
    }
    if (stream.recvFinal >= 0 && stream.recvContiguous === stream.recvFinal) {
      stream.recvState = QUIC_RECV_DATA_RECVD
    }
    if (stream.recvContiguous > before || fin) {
      this.queue(k)
    }
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * RESET_STREAM (§19.4): the peer abandons the stream at `finalSize` with `code`. Answers 0 or the
   * transport error.
   *
   * @param id The frame's stream ID.
   * @param code The application's error code, kept for the reader.
   * @param finalSize The stream's final size in bytes.
   * @returns `QUIC_ERROR_NO_ERROR` (0), or `QUIC_ERROR_STREAM_LIMIT`, `QUIC_ERROR_STREAM_STATE`,
   *   `QUIC_ERROR_FINAL_SIZE` or `QUIC_ERROR_FLOW_CONTROL` to close the connection with.
   */
  onReset(id: i64, code: i64, finalSize: i64): i64 {
    const k: i32 = this.locate(id, true)
    if (k === -2) {
      return this.locateError
    }
    if (k < 0 || k >= toI32(this.slots.length)) {
      return QUIC_ERROR_NO_ERROR
    }
    const stream: QuicStream = this.slots[k]
    if ((stream.recvFinal >= 0 && stream.recvFinal !== finalSize) || finalSize < stream.recvHighest) {
      return QUIC_ERROR_FINAL_SIZE
    }
    const credit: i64 = this.creditReceived(stream, finalSize)
    if (credit !== QUIC_ERROR_NO_ERROR) {
      return credit
    }
    stream.recvFinal = finalSize
    if (stream.recvState === QUIC_RECV_DATA_READ || stream.recvState >= QUIC_RECV_RESET_RECVD) {
      return QUIC_ERROR_NO_ERROR
    }
    // §4.5: a reset stream's bytes count as consumed for the connection.
    // The final size is a varint and the read offset a count, never negative: never taken.
    const read: i64 = stream.recvRead
    if (finalSize < 0 || read < 0) {
      return QUIC_ERROR_INTERNAL
    }
    this.consume(finalSize - read)
    // Nothing of a reset stream is read again (§3.2 "Reset Recvd"), and which bits are set is said by
    // how far its bytes are contiguous, so the buffer goes back before that moves.
    this.giveRecv(stream)
    stream.recvRead = finalSize
    stream.recvContiguous = finalSize
    stream.recvState = QUIC_RECV_RESET_RECVD
    stream.resetCode = code
    stream.maxDataOwed = false
    stream.stopOwed = false
    this.queue(k)
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * STOP_SENDING (§19.5): the peer wants no more of the stream, which this
   * side answers with RESET_STREAM carrying the same code (§3.5). Answers 0
   * or the transport error.
   *
   * @param id The frame's stream ID.
   * @param code The application's error code, sent back in the RESET_STREAM.
   * @returns `QUIC_ERROR_NO_ERROR` (0), or `QUIC_ERROR_STREAM_LIMIT` or `QUIC_ERROR_STREAM_STATE` to
   *   close the connection with.
   */
  onStopSending(id: i64, code: i64): i64 {
    const k: i32 = this.locate(id, false)
    if (k === -2) {
      return this.locateError
    }
    if (k < 0 || k >= toI32(this.slots.length)) {
      return QUIC_ERROR_NO_ERROR
    }
    const stream: QuicStream = this.slots[k]
    if (stream.stopCode < 0) {
      stream.stopCode = code
      this.resetSlot(k, code)
      this.queue(k)
    }
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * MAX_STREAM_DATA (§19.10): more credit for the stream. Answers 0 or the transport error.
   *
   * @param id The frame's stream ID.
   * @param limit The new send limit, a stream offset in bytes; a lower one than held changes nothing.
   * @returns `QUIC_ERROR_NO_ERROR` (0), or `QUIC_ERROR_STREAM_LIMIT` or `QUIC_ERROR_STREAM_STATE` to
   *   close the connection with.
   */
  onMaxStreamData(id: i64, limit: i64): i64 {
    const k: i32 = this.locate(id, false)
    if (k === -2) {
      return this.locateError
    }
    if (k >= 0 && k < toI32(this.slots.length)) {
      const stream: QuicStream = this.slots[k]
      if (limit > stream.sendLimit) {
        stream.sendLimit = limit
        stream.blockedOwed = false
        if (stream.wantsWrite || stream.sendNext < stream.sendEnd) {
          this.queue(k)
        }
      }
    }
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * STREAM_DATA_BLOCKED (§19.13): only the ID is checked; credit follows reading, not asking.
   * @internal Read by quic.ts.
   */
  onStreamDataBlocked(id: i64): i64 {
    const k: i32 = this.locate(id, true)
    return k === -2 ? this.locateError : QUIC_ERROR_NO_ERROR
  }

  /**
   * MAX_DATA (§19.9): more credit for the connection.
   * @internal Read by quic.ts.
   */
  onMaxData(limit: i64): void {
    if (limit > this.sendMaxData) {
      this.sendMaxData = limit
      this.dataBlockedOwed = false
    }
  }

  /**
   * MAX_STREAMS (§19.11): the peer lets this side open more streams of a type.
   * @internal Read by quic.ts.
   */
  onMaxStreams(uni: boolean, limit: i64): void {
    if (uni && limit > this.localUniLimit) {
      this.localUniLimit = limit
      this.streamsBlockedUniOwed = false
    } else if (!uni && limit > this.localBidiLimit) {
      this.localBidiLimit = limit
      this.streamsBlockedBidiOwed = false
    }
  }

  /** Counts `bytes` read (or abandoned by a reset) toward the connection's credit, raising it once half the window is used. */
  private consume(bytes: i64): void {
    this.recvConsumed = quicStreamSum(this.recvConsumed, bytes)
    if (
      quicStreamLess(quicStreamSum(this.recvConsumed, this.windowData), this.recvMaxData) >=
        this.windowData / 2 &&
      this.windowData > 0
    ) {
      this.recvMaxData = quicStreamSum(this.recvConsumed, this.windowData)
      this.maxDataOwed = true
    }
  }

  /**
   * Opens a stream of this side's (§2.1): bidirectional when `bidi`, else
   * unidirectional. Answers its ID, or `QUIC_STREAM_ERR_LIMIT` when the
   * peer's limit is reached (STREAMS_BLOCKED is then owed) or every slot for
   * this side's streams is taken.
   * @internal Read by quic.ts.
   */
  open(bidi: boolean): i64 {
    const opened: i64 = bidi ? this.localBidiOpened : this.localUniOpened
    const limit: i64 = bidi ? this.localBidiLimit : this.localUniLimit
    if (opened >= limit) {
      if (bidi && this.streamsBlockedBidiAt !== limit) {
        this.streamsBlockedBidiOwed = true
      } else if (!bidi && this.streamsBlockedUniAt !== limit) {
        this.streamsBlockedUniOwed = true
      }
      return toI64(QUIC_STREAM_ERR_LIMIT)
    }
    if (this.localOpen >= this.localStreams || opened >= QUIC_STREAM_MAX_COUNT) {
      return toI64(QUIC_STREAM_ERR_LIMIT)
    }
    const id: i64 = (opened << 2) | (bidi ? 1 : 3)
    if (this.openSlot(id) < 0) {
      return toI64(QUIC_STREAM_ERR_LIMIT)
    }
    if (bidi) {
      this.localBidiOpened = quicStreamSum(opened, 1)
    } else {
      this.localUniOpened = quicStreamSum(opened, 1)
    }
    this.localOpen = quicStreamSum(this.localOpen, 1)
    return id
  }

  /**
   * Writes up to `length` bytes of `buf` from `from` to stream `id`, and its
   * FIN when `fin` and every byte fit. Answers how many bytes it took — fewer
   * than `length` when the send buffer is full, and the stream's event fires
   * once acknowledgements free room — or a `QUIC_STREAM_ERR_*`.
   *
   * @param id The stream ID.
   * @param buf The bytes to send; copied, not kept.
   * @param from The index in `buf` of the first byte.
   * @param length How many bytes to write, 0 or more; a `from + length` past `buf` answers `QUIC_STREAM_ERR_UNKNOWN`.
   * @param fin Whether this write ends the stream; queued only when all `length` bytes were taken.
   * @returns The bytes taken, 0 to `length`; or `QUIC_STREAM_ERR_UNKNOWN` (no such stream, a window
   *   outside `buf`, or no send buffer left in the pools, which also fails the connection's next stream
   *   frame), `QUIC_STREAM_ERR_DIRECTION` (a stream this side only receives on),
   *   `QUIC_STREAM_ERR_STOPPED` (the peer sent STOP_SENDING) or `QUIC_STREAM_ERR_FINISHED` (the FIN is
   *   queued or the side was reset).
   */
  write(id: i64, buf: u8[], from: i32, length: i32, fin: boolean): i32 {
    const k: i32 = this.slotOf(id)
    if (
      k < 0 ||
      k >= toI32(this.slots.length) ||
      from < 0 ||
      length < 0 ||
      from > toI32(buf.length) - length
    ) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    const stream: QuicStream = this.slots[k]
    if (stream.sendState === QUIC_SEND_NONE) {
      return QUIC_STREAM_ERR_DIRECTION
    }
    if (stream.stopCode >= 0) {
      return QUIC_STREAM_ERR_STOPPED
    }
    if (stream.finQueued || stream.sendState >= QUIC_SEND_RESET_SENT) {
      return QUIC_STREAM_ERR_FINISHED
    }
    const room: i64 = stream.room()
    const n: i32 = toI64(length) < room ? length : toI32(room)
    // Before anything counts the bytes: a stream with no buffer to put them in took none.
    if (n > 0 && !this.borrowSend(stream)) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    // No buffer (length 0) is the one way this fails: a pool buffer is always `bufferSize` bytes.
    if (n > 0 && toI32(stream.sendBuf.length) === stream.size) {
      if (!quicStreamRingIn(stream.sendBuf, stream.at(stream.sendEnd), buf, from, n)) {
        return QUIC_STREAM_ERR_UNKNOWN
      }
    }
    stream.sendEnd = quicStreamSum(stream.sendEnd, toI64(n))
    this.writtenTotal = quicStreamSum(this.writtenTotal, toI64(n))
    stream.wantsWrite = n < length
    if (fin && n === length) {
      stream.finQueued = true
    }
    if (n > 0 || stream.finQueued) {
      stream.sendState = QUIC_SEND_SEND
      this.queueSend(k)
    }
    return n
  }

  /**
   * Reads up to `length` bytes of stream `id` into `buf` from `at`. Answers
   * how many it read; 0 when nothing is there yet; `QUIC_STREAM_END` once
   * every byte up to the FIN was read; `QUIC_STREAM_ERR_RESET` once the peer
   * reset it; or another `QUIC_STREAM_ERR_*`. Reading half a buffer gives the
   * peer more credit. A stream's receiving side is done when a read answers
   * `QUIC_STREAM_END` or `QUIC_STREAM_ERR_RESET`, so read until one does.
   * After `QuicConnection.release`, a stream that still owed bytes answers
   * `QUIC_STREAM_END` and copies nothing: its buffer went back to the pool.
   *
   * @param id The stream ID.
   * @param buf Where the bytes go.
   * @param at The index in `buf` of the first byte written.
   * @param length The most bytes to read, 0 or more; an `at + length` past `buf` answers `QUIC_STREAM_ERR_UNKNOWN`.
   * @returns The bytes read, 0 or more; `QUIC_STREAM_END`; `QUIC_STREAM_ERR_RESET`;
   *   `QUIC_STREAM_ERR_UNKNOWN` (no such stream, or a window outside `buf`); or
   *   `QUIC_STREAM_ERR_DIRECTION` (a stream this side only sends on).
   */
  read(id: i64, buf: u8[], at: i32, length: i32): i32 {
    const k: i32 = this.slotOf(id)
    if (k < 0 || k >= toI32(this.slots.length) || at < 0 || length < 0 || at > toI32(buf.length) - length) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    const stream: QuicStream = this.slots[k]
    if (stream.recvState === QUIC_RECV_NONE) {
      return QUIC_STREAM_ERR_DIRECTION
    }
    if (stream.recvState >= QUIC_RECV_RESET_RECVD) {
      stream.recvState = QUIC_RECV_RESET_READ
      this.release(k)
      return QUIC_STREAM_ERR_RESET
    }
    const available: i64 = stream.readable()
    // Bytes owed with no buffer left to hold them: the table was released
    // under the reader, and nothing more will arrive, so the side is over.
    if (available > 0 && stream.recvBuf.length === 0) {
      return QUIC_STREAM_END
    }
    const n: i32 = toI64(length) < available ? length : toI32(available)
    const size: i32 = toI32(stream.recvBuf.length)
    // With bytes owed, the buffer is held (the test above), and a held buffer is `bufferSize` bytes.
    if (n > 0 && size === stream.size) {
      const slot: i32 = stream.at(stream.recvRead)
      if (!quicStreamRingOut(buf, at, stream.recvBuf, slot, n)) {
        return QUIC_STREAM_ERR_UNKNOWN
      }
    }
    stream.recvRead = quicStreamSum(stream.recvRead, toI64(n))
    if (n > 0) {
      this.consume(toI64(n))
    }
    // The credit follows the buffer a stream borrows, not the one it holds now.
    const window: i32 = stream.size
    if (
      stream.recvState === QUIC_RECV_RECV &&
      quicStreamLess(quicStreamSum(stream.recvRead, toI64(window)), stream.recvLimit) >= toI64(window / 2)
    ) {
      stream.recvLimit = quicStreamSum(stream.recvRead, toI64(window))
      stream.maxDataOwed = true
      this.streamOwes = true
    }
    // The read that finds nothing left past the FIN is the one that answers
    // the end, and only then is the side done: a slot is never freed under a
    // reader that has not seen the end yet.
    if (n === 0 && stream.recvState === QUIC_RECV_DATA_RECVD && stream.recvRead === stream.recvFinal) {
      stream.recvState = QUIC_RECV_DATA_READ
      // Outside any packet's scope, so the reserve is trimmed first and the
      // buffer always has room in it.
      const pools: QuicStreamPools | null = this.pools
      if (pools !== null) {
        this.noteGive(pools.drain(pools.hold))
      }
      this.giveRecv(stream)
      this.release(k)
      return QUIC_STREAM_END
    }
    return n
  }

  /** Abandons the sending side of slot `k` with `code` (§3.1, §19.4): what was not sent is dropped and RESET_STREAM is owed. */
  private resetSlot(k: i32, code: i64): void {
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    const stream: QuicStream = this.slots[k]
    if (stream.sendState === QUIC_SEND_NONE || stream.sendState >= QUIC_SEND_DATA_RECVD) {
      return
    }
    // Nothing is sent again once reset (§3.1), and the used extent is the
    // one written, so the buffer goes back before `sendEnd` moves.
    this.giveSend(stream)
    this.writtenTotal = quicStreamLess(this.writtenTotal, quicStreamLess(stream.sendEnd, stream.sendNext))
    stream.sendEnd = stream.sendNext
    stream.sendState = QUIC_SEND_RESET_SENT
    stream.resetSentCode = code
    stream.resetFinal = stream.sendNext
    stream.resetOwed = true
    this.streamOwes = true
    stream.resendLow = -1
    stream.resendHigh = -1
    stream.resendFin = false
    stream.blockedOwed = false
  }

  /**
   * Resets stream `id`'s sending side with `code`. Answers `QUIC_STREAM_OK` or a `QUIC_STREAM_ERR_*`.
   *
   * @param id The stream ID.
   * @param code The application's error code for the RESET_STREAM.
   * @returns `QUIC_STREAM_OK`; `QUIC_STREAM_ERR_UNKNOWN` (no such stream); `QUIC_STREAM_ERR_DIRECTION`
   *   (a stream this side only receives on); or `QUIC_STREAM_ERR_FINISHED` (every byte was already
   *   acknowledged, or the side was already reset).
   */
  resetStream(id: i64, code: i64): i32 {
    const k: i32 = this.slotOf(id)
    if (k < 0 || k >= toI32(this.slots.length)) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    const stream: QuicStream = this.slots[k]
    if (stream.sendState === QUIC_SEND_NONE) {
      return QUIC_STREAM_ERR_DIRECTION
    }
    if (stream.sendState >= QUIC_SEND_DATA_RECVD) {
      return QUIC_STREAM_ERR_FINISHED
    }
    this.resetSlot(k, code)
    return QUIC_STREAM_OK
  }

  /**
   * Asks the peer to stop sending on stream `id`, with `code` (STOP_SENDING, §3.5). Answers
   * `QUIC_STREAM_OK` or a `QUIC_STREAM_ERR_*`.
   *
   * @param id The stream ID.
   * @param code The application's error code; only the first call's is sent.
   * @returns `QUIC_STREAM_OK`; `QUIC_STREAM_ERR_UNKNOWN` (no such stream); `QUIC_STREAM_ERR_DIRECTION`
   *   (a stream this side only sends on); or `QUIC_STREAM_ERR_FINISHED` (every byte already arrived,
   *   or the stream was reset).
   */
  stopSending(id: i64, code: i64): i32 {
    const k: i32 = this.slotOf(id)
    if (k < 0 || k >= toI32(this.slots.length)) {
      return QUIC_STREAM_ERR_UNKNOWN
    }
    const stream: QuicStream = this.slots[k]
    if (stream.recvState === QUIC_RECV_NONE) {
      return QUIC_STREAM_ERR_DIRECTION
    }
    if (stream.recvState >= QUIC_RECV_DATA_RECVD) {
      return QUIC_STREAM_ERR_FINISHED
    }
    if (stream.stopSendingCode < 0) {
      stream.stopSendingCode = code
      stream.stopOwed = true
      this.streamOwes = true
    }
    return QUIC_STREAM_OK
  }

  /** Starts a packet: the next `putNextChunk` calls look at each stream's new bytes at most once. */
  beginPacket(): void {
    this.readyLeft = this.ready.count
  }

  /**
   * Writes one STREAM frame into `buf[at .. end)` for the next stream, in
   * turn, that has one to send: its lost bytes first, else as many new ones
   * as fit and both credits allow, with the FIN when the rest fits. Answers
   * the offset past it, with `lastId`, `lastOffset`, `lastLength` and
   * `lastFin` describing it for the packet's record; or `at` when the next
   * stream's frame does not fit, or none has one.
   *
   * @param buf The packet being built.
   * @param at The index in `buf` where the frame starts.
   * @param end The index in `buf` past the room the frame may use.
   * @returns The index past the frame written, or `at` when none was.
   */
  putNextChunk(buf: u8[], at: i32, end: i32): i32 {
    // Each turn of this loop takes a slot out of `lost` or answers, and nothing joins it meanwhile.
    while (true) {
      const k: i32 = this.lost.front()
      if (k < 0 || k >= toI32(this.slots.length)) {
        break
      }
      const stream: QuicStream = this.slots[k]
      let next: i32 = at
      if (stream.sendsFree()) {
        next = this.putResend(stream, buf, at, end)
        // Nothing lost is left, or it was all acknowledged since: a FIN not sent yet, alone.
        if (next === at && stream.sendsFree() && stream.resendLow < 0 && !stream.resendFin) {
          next = this.putNew(stream, k, buf, at, end)
        }
      }
      if (!stream.sendsFree()) {
        // Any new bytes it has are in `ready`, and may still go in this
        // packet, which would else go empty when all it lost was
        // acknowledged since (H3-7).
        this.lost.pop()
        stream.freeQueued = false
      } else if (next === at) {
        return at // the packet is full
      }
      if (next > at) {
        return next
      }
    }
    while (this.readyLeft > 0) {
      const k: i32 = this.ready.front()
      if (k < 0 || k >= toI32(this.slots.length)) {
        break
      }
      const stream: QuicStream = this.slots[k]
      let next: i32 = at
      if (stream.hasUnsent()) {
        next = this.putNew(stream, k, buf, at, end)
        // The packet is full, or the connection's credit is spent, which
        // holds back every stream here. The stream keeps the front and what
        // is left of its turn: sent to the back, it could wait behind a long
        // stream that fills every packet, and that one, given credit a
        // little at a time, would start a whole turn with each.
        if (next === at && stream.sendNext < stream.sendLimit) {
          this.readyLeft = 0
          break
        }
      }
      if (next > at) {
        this.readyTurn = quicStreamSub(this.readyTurn, this.lastLength)
      }
      // One stream at a time, not a packet from each in turn: that would
      // finish them all late, and cut their last bytes into packets that
      // are not full, which cannot leave in one segmented send. A turn is
      // a buffer's worth of new bytes, so a stream refilled as it sends
      // cannot hold the others back. One that waits for its own credit gives
      // its turn up, and one done, reset or closed since it was queued only
      // leaves the ring.
      if (this.readyTurn <= 0 || !stream.hasUnsent() || stream.sendNext >= stream.sendLimit) {
        this.ready.pop()
        stream.sendQueued = false
        this.queueSend(k)
        this.readyLeft = quicStreamSub(this.readyLeft, 1)
        this.readyTurn = this.bufferSize
      }
      if (next > at) {
        return next
      }
    }
    return at
  }

  /**
   * One STREAM frame of what `stream` lost: its lost bytes, skipping those
   * acknowledged since, with the FIN only when they run to the final size
   * (§4.5); or, with no bytes left to send again, a lost FIN alone, as a
   * frame of no bytes at the final size.
   */
  private putResend(stream: QuicStream, buf: u8[], at: i32, end: i32): i32 {
    if (stream.resendLow >= 0) {
      const high: i64 = stream.resendHigh
      let low: i64 = stream.resendLow < stream.sendBase ? stream.sendBase : stream.resendLow
      // Stream offsets and the frame's bounds in `buf` are never negative: never taken.
      if (low < 0 || high < 0 || at < 0 || end < 0 || end < at) {
        return at
      }
      const marked: i64 = stream.ackedTop
      if (low < high && low < marked && stream.size > 0) {
        const span: i64 = high - low
        const count: i32 = toI32(quicStreamMin(span, toI64(stream.size)))
        low = quicStreamSum(
          low,
          toI64(quicStreamRingRun(stream.sendAcked, stream.size, stream.at(low), count, true))
        )
      }
      // A run of acknowledged bytes is never negative, so `low` stays above zero: never taken.
      if (low < 0) {
        return at
      }
      const want: i32 = toI32(high - low)
      if (want <= 0) {
        stream.resendLow = -1
        stream.resendHigh = -1
      } else {
        const space: i32 = end - at
        const over: i32 = quicStreamOverhead(stream.id, low, want)
        // No room past the frame's header: `over` and `space` are never negative.
        if (over < 0 || space < 0 || space <= over) {
          return at
        }
        const room: i32 = space - over
        const n: i32 = room < want ? room : want
        const fin: boolean = stream.resendFin && n === want && quicStreamSum(low, toI64(n)) === stream.sendEnd
        const next: i32 = quicPutStream(buf, at, end, stream.id, low, stream.sendBuf, stream.at(low), n, fin)
        if (next < 0) {
          return at
        }
        this.noteChunk(stream.id, low, n, fin)
        if (n === want) {
          stream.resendLow = -1
          stream.resendHigh = -1
        } else {
          stream.resendLow = quicStreamSum(low, toI64(n))
        }
        if (fin) {
          stream.resendFin = false
        }
        return next
      }
    }
    if (!stream.resendFin) {
      return at
    }
    const next: i32 = quicPutStream(
      buf,
      at,
      end,
      stream.id,
      stream.sendEnd,
      stream.sendBuf,
      QUIC_STREAM_NO_BYTES,
      QUIC_STREAM_NO_BYTES,
      true
    )
    if (next < 0) {
      return at
    }
    this.noteChunk(stream.id, stream.sendEnd, QUIC_STREAM_NO_BYTES, true)
    stream.resendFin = false
    return next
  }

  /** Describes the STREAM frame just written, for the packet's record. */
  private noteChunk(id: i64, offset: i64, length: i32, fin: boolean): void {
    this.lastId = id
    this.lastOffset = offset
    this.lastLength = length
    this.lastFin = fin
  }

  /**
   * One STREAM frame of `stream`'s new bytes within both credits. A stream
   * held back by a credit owes the matching BLOCKED frame, once per limit.
   */
  private putNew(stream: QuicStream, k: i32, buf: u8[], at: i32, end: i32): i32 {
    const sendEnd: i64 = stream.sendEnd
    const sendNext: i64 = stream.sendNext
    const sendLimit: i64 = stream.sendLimit
    const maxData: i64 = this.sendMaxData
    const total: i64 = this.sendTotal
    // Offsets, limits and the frame's bounds in `buf` are never negative: never taken.
    if (
      sendEnd < 0 ||
      sendNext < 0 ||
      sendLimit < 0 ||
      maxData < 0 ||
      total < 0 ||
      at < 0 ||
      end < 0 ||
      end < at
    ) {
      return at
    }
    const unsent: i64 = sendEnd - sendNext
    const streamCredit: i64 = sendLimit - sendNext
    const connectionCredit: i64 = maxData - total
    let allowed: i64 = quicStreamMin(unsent, quicStreamMin(streamCredit, connectionCredit))
    if (allowed < 0) {
      allowed = 0
    }
    if (allowed < unsent) {
      if (streamCredit < unsent && stream.blockedAt !== stream.sendLimit) {
        stream.blockedOwed = true
        this.streamOwes = true
      }
      if (connectionCredit < unsent && this.dataBlockedAt !== this.sendMaxData) {
        this.dataBlockedOwed = true
      }
    }
    const want: i32 = toI32(allowed)
    const finNow: boolean = stream.finQueued && !stream.finSent && allowed === unsent
    if (want === 0 && !finNow) {
      return at
    }
    const space: i32 = end - at
    const over: i32 = quicStreamOverhead(stream.id, sendNext, want)
    // No room past the frame's header, or none for a byte it must carry: `over` and `space` are never negative.
    if (over < 0 || space < 0 || space < over || (over === space && want > 0)) {
      return at
    }
    const room: i32 = space - over
    const n: i32 = room < want ? room : want
    const fin: boolean = finNow && n === want
    const next: i32 = quicPutStream(
      buf,
      at,
      end,
      stream.id,
      stream.sendNext,
      stream.sendBuf,
      stream.at(stream.sendNext),
      n,
      fin
    )
    if (next < 0) {
      return at
    }
    this.noteChunk(stream.id, stream.sendNext, n, fin)
    stream.sendNext = quicStreamSum(stream.sendNext, toI64(n))
    this.sendTotal = quicStreamSum(this.sendTotal, toI64(n))
    if (fin) {
      stream.finSent = true
      stream.sendState = QUIC_SEND_DATA_SENT
    }
    if (k >= 0 && stream.wantsWrite && stream.room() > 0) {
      this.queue(k)
    }
    return next
  }

  /**
   * Writes the next control frame owed, if it fits in `buf[at .. end)`:
   * MAX_DATA, the MAX_STREAMS and BLOCKED frames, then each stream's
   * MAX_STREAM_DATA, STREAM_DATA_BLOCKED, RESET_STREAM and STOP_SENDING.
   * Answers the offset past it, with `lastKind` (a
   * `QUIC_STREAM_CONTROL_*`) and `lastValue` (the stream it names, or 0)
   * for the packet's record; or `at` when nothing owed fits.
   * @internal Read by quic.ts.
   */
  putNextControl(buf: u8[], at: i32, end: i32): i32 {
    this.lastValue = 0
    if (this.maxDataOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_MAX_DATA, this.recvMaxData)
      if (next > at) {
        this.maxDataOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_MAX_DATA
        return next
      }
    }
    if (this.maxStreamsBidiOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_MAX_STREAMS_BIDI, this.peerBidiLimit)
      if (next > at) {
        this.maxStreamsBidiOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_MAX_STREAMS_BIDI
        return next
      }
    }
    if (this.maxStreamsUniOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_MAX_STREAMS_UNI, this.peerUniLimit)
      if (next > at) {
        this.maxStreamsUniOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_MAX_STREAMS_UNI
        return next
      }
    }
    if (this.dataBlockedOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_DATA_BLOCKED, this.sendMaxData)
      if (next > at) {
        this.dataBlockedOwed = false
        this.dataBlockedAt = this.sendMaxData
        this.lastKind = QUIC_STREAM_CONTROL_DATA_BLOCKED
        return next
      }
    }
    if (this.streamsBlockedBidiOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_STREAMS_BLOCKED_BIDI, this.localBidiLimit)
      if (next > at) {
        this.streamsBlockedBidiOwed = false
        this.streamsBlockedBidiAt = this.localBidiLimit
        this.lastKind = QUIC_STREAM_CONTROL_STREAMS_BLOCKED_BIDI
        return next
      }
    }
    if (this.streamsBlockedUniOwed) {
      const next: i32 = quicPutValue(buf, at, end, QUIC_FRAME_STREAMS_BLOCKED_UNI, this.localUniLimit)
      if (next > at) {
        this.streamsBlockedUniOwed = false
        this.streamsBlockedUniAt = this.localUniLimit
        this.lastKind = QUIC_STREAM_CONTROL_STREAMS_BLOCKED_UNI
        return next
      }
    }
    if (!this.streamOwes) {
      return at
    }
    let fits: boolean = true
    for (const stream of this.slots) {
      if (
        stream.id >= 0 &&
        (stream.maxDataOwed || stream.blockedOwed || stream.resetOwed || stream.stopOwed)
      ) {
        const next: i32 = this.putStreamControl(stream, buf, at, end)
        if (next > at) {
          this.lastValue = stream.id
          return next
        }
        fits = false
      }
    }
    // Only a look that found nothing owed at all clears the hint; one that
    // found frames too large for the room leaves it for the next packet.
    this.streamOwes = !fits
    return at
  }

  /** The next control frame `stream` owes, if it fits; sets `lastKind`. */
  private putStreamControl(stream: QuicStream, buf: u8[], at: i32, end: i32): i32 {
    if (stream.maxDataOwed) {
      const next: i32 = quicPutStreamValue(
        buf,
        at,
        end,
        QUIC_FRAME_MAX_STREAM_DATA,
        stream.id,
        stream.recvLimit
      )
      if (next > at) {
        stream.maxDataOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_MAX_STREAM_DATA
        return next
      }
    }
    if (stream.blockedOwed) {
      const next: i32 = quicPutStreamValue(
        buf,
        at,
        end,
        QUIC_FRAME_STREAM_DATA_BLOCKED,
        stream.id,
        stream.sendLimit
      )
      if (next > at) {
        stream.blockedOwed = false
        stream.blockedAt = stream.sendLimit
        this.lastKind = QUIC_STREAM_CONTROL_STREAM_DATA_BLOCKED
        return next
      }
    }
    if (stream.resetOwed) {
      const next: i32 = quicPutStreamError(buf, at, end, stream.id, stream.resetSentCode, stream.resetFinal)
      if (next > at) {
        stream.resetOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_RESET
        return next
      }
    }
    if (stream.stopOwed) {
      const next: i32 = quicPutStreamError(buf, at, end, stream.id, stream.stopSendingCode, -1)
      if (next > at) {
        stream.stopOwed = false
        this.lastKind = QUIC_STREAM_CONTROL_STOP_SENDING
        return next
      }
    }
    return at
  }

  /**
   * A packet that carried bytes `[offset, offset + length)` of stream `id`,
   * and its FIN when `fin`, was acknowledged: the buffer's start moves past
   * every byte acknowledged without a gap, bytes past a gap are marked, and once
   * all of them and the FIN are, the sending side is done (§3.1 "Data Recvd").
   *
   * @param id The stream ID the packet's record names.
   * @param offset The stream offset of the chunk's first byte.
   * @param length The chunk's bytes.
   * @param fin Whether the chunk carried the FIN.
   */
  chunkAcked(id: i64, offset: i64, length: i32, fin: boolean): void {
    const k: i32 = this.slotOf(id)
    if (k < 0 || k >= toI32(this.slots.length)) {
      return
    }
    const stream: QuicStream = this.slots[k]
    if (stream.sendState >= QUIC_SEND_DATA_RECVD) {
      // Done or reset: its buffer may be back in the pool, and nothing is owed.
      return
    }
    const before: i64 = stream.sendBase
    const size: i32 = stream.size
    if (size > 0) {
      const reach: i64 = quicStreamSum(offset, toI64(length))
      const top: i64 = reach < stream.sendEnd ? reach : stream.sendEnd
      const low: i64 = offset < stream.sendBase ? stream.sendBase : offset
      const base: i64 = stream.sendBase
      // Stream offsets are never negative, so the first three tests always hold.
      if (low >= 0 && top >= 0 && base >= 0 && low < top) {
        if (low > base) {
          // Bytes before it are still owed: remembered until the base reaches it.
          const count: i32 = toI32(quicStreamMin(top - low, toI64(size)))
          quicStreamMarkRing(stream.sendAcked, size, stream.at(low), count, true)
          if (top > stream.ackedTop) {
            stream.ackedTop = top
          }
        } else {
          // The base moves over the chunk, then over what was acknowledged past it.
          stream.sendBase = passMarks(stream.sendAcked, size, base, top, stream.ackedTop)
        }
      }
    }
    if (fin) {
      stream.finAcked = true
    }
    if (stream.sendState === QUIC_SEND_DATA_SENT && stream.finAcked && stream.sendBase === stream.sendEnd) {
      // Every byte up to the final size is acknowledged: no frame reads the
      // buffer again, so only now does it go back.
      stream.sendState = QUIC_SEND_DATA_RECVD
      this.giveSend(stream)
      this.release(k)
      return
    }
    if (stream.sendBase > before && stream.wantsWrite) {
      this.queue(k)
    }
  }

  /**
   * A packet that carried those bytes was lost: they are queued to go again, unless the side is done
   * or reset.
   *
   * @param id The stream ID the packet's record names; a stream no longer open is ignored.
   * @param offset The stream offset of the chunk's first byte.
   * @param length The chunk's bytes.
   * @param fin Whether the chunk carried the FIN.
   */
  chunkLost(id: i64, offset: i64, length: i32, fin: boolean): void {
    const k: i32 = this.slotOf(id)
    if (k >= 0 && k < toI32(this.slots.length)) {
      const stream: QuicStream = this.slots[k]
      stream.resend(offset, length, fin)
      this.queueSend(k)
    }
  }

  /**
   * A packet that carried control frame `kind` (for stream `value`, or 0)
   * was acknowledged: a RESET_STREAM acknowledged ends its sending side
   * (§3.1 "Reset Recvd").
   * @internal Read by quic.ts.
   */
  controlAcked(kind: i32, value: i64): void {
    if (kind !== QUIC_STREAM_CONTROL_RESET) {
      return
    }
    const k: i32 = this.slotOf(value)
    if (k >= 0 && k < toI32(this.slots.length) && this.slots[k].sendState === QUIC_SEND_RESET_SENT) {
      this.slots[k].sendState = QUIC_SEND_RESET_RECVD
      this.release(k)
    }
  }

  /**
   * A packet that carried control frame `kind` was lost: it is owed again
   * with the current value, while it still says something (§13.3) — a
   * BLOCKED frame only while the limit it named still holds.
   * @internal Read by quic.ts.
   */
  controlLost(kind: i32, value: i64): void {
    if (kind === QUIC_STREAM_CONTROL_MAX_DATA) {
      this.maxDataOwed = true
    } else if (kind === QUIC_STREAM_CONTROL_MAX_STREAMS_BIDI) {
      this.maxStreamsBidiOwed = true
    } else if (kind === QUIC_STREAM_CONTROL_MAX_STREAMS_UNI) {
      this.maxStreamsUniOwed = true
    } else if (kind === QUIC_STREAM_CONTROL_DATA_BLOCKED) {
      this.dataBlockedOwed = this.dataBlockedAt === this.sendMaxData && this.sendTotal >= this.sendMaxData
    } else if (kind === QUIC_STREAM_CONTROL_STREAMS_BLOCKED_BIDI) {
      this.streamsBlockedBidiOwed = this.streamsBlockedBidiAt === this.localBidiLimit
    } else if (kind === QUIC_STREAM_CONTROL_STREAMS_BLOCKED_UNI) {
      this.streamsBlockedUniOwed = this.streamsBlockedUniAt === this.localUniLimit
    } else {
      this.streamControlLost(kind, value)
    }
  }

  /** A lost control frame of stream `id`. */
  private streamControlLost(kind: i32, id: i64): void {
    const stream: QuicStream | null = this.find(id)
    if (stream === null) {
      return
    }
    this.streamOwes = true
    if (kind === QUIC_STREAM_CONTROL_MAX_STREAM_DATA) {
      stream.maxDataOwed = stream.recvState === QUIC_RECV_RECV
    } else if (kind === QUIC_STREAM_CONTROL_STREAM_DATA_BLOCKED) {
      stream.blockedOwed = stream.blockedAt === stream.sendLimit && stream.sendNext >= stream.sendLimit
    } else if (kind === QUIC_STREAM_CONTROL_RESET) {
      stream.resetOwed = stream.sendState === QUIC_SEND_RESET_SENT
    } else if (kind === QUIC_STREAM_CONTROL_STOP_SENDING) {
      stream.stopOwed = stream.recvState < QUIC_RECV_DATA_RECVD
    }
  }
}
