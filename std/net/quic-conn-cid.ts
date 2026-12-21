/**
 * `nish/net/quic-conn-cid` — a QUIC connection's connection-ID table (RFC 9000
 * §5.1): the IDs this endpoint issued, which a datagram is routed by, and the
 * ones the peer issued, which this endpoint sends to.
 *
 *     import { QuicCidTable } from "nish/net/quic-conn-cid";
 *
 *     const ids = new QuicCidTable(4, 4)               // the limit advertised; local slots
 *     ids.addLocal(serverScid, [])                     // sequence 0, sent in the SCID, so no token
 *     ids.addLocal(nextCid, resetToken)                // sequence 1, for a NEW_CONNECTION_ID frame
 *     ids.addPeer(0, 0, clientScid, [])                // the client's first SCID, sequence 0
 *     const dcid: u8[] = ids.currentPeer()             // the ID this side sends to
 *     const error: i64 = ids.retireLocal(sequence, packet, dcidAt, dcidLength)
 *     // error is QUIC_ERROR_NO_ERROR, or QUIC_ERROR_PROTOCOL_VIOLATION to close with
 *
 * **Local IDs.** They are the ones this side handed out: sequence 0 is the Source
 * Connection ID of its first packet, and each later one goes out in a
 * NEW_CONNECTION_ID frame (`nextUnannounced` answers the next one still to). The peer
 * retires one with RETIRE_CONNECTION_ID: a sequence number never issued, or
 * the one the retiring packet was itself sent to, is a PROTOCOL_VIOLATION
 * (§19.16).
 *
 * **Peer IDs.** They come from the peer's first packet and its NEW_CONNECTION_ID
 * frames (§19.15). A sequence number seen before must carry the same ID and
 * token, or it is a PROTOCOL_VIOLATION; an ID already given another sequence
 * number is one too. More active IDs than the limit this side advertised is
 * a CONNECTION_ID_LIMIT_ERROR (§5.1.1). Retire Prior To retires every older ID
 * at once: each is queued for this side to send RETIRE_CONNECTION_ID for,
 * and the ID this side sends to moves to the oldest still active.
 * Queued retirements past twice the limit are a CONNECTION_ID_LIMIT_ERROR too
 * (§5.1.2), which bounds what a peer can make this side owe it.
 *
 * **Fixed slots.** The table is sized when it is made — `limit` slots for the
 * peer's IDs, each with room for a 20-byte ID and its token, `localCapacity`
 * for this side's, and a ring of twice the limit for owed retirements — and
 * every ID is copied into a slot, so nothing a peer sends allocates: a frame
 * reads straight from the packet through `addPeerAt`, `ownsLocalAt` and
 * `retireLocal`, and `reset` empties the table for a connection slot reused
 * for another peer. Connection IDs are compared in constant time.
 *
 * Written from RFC 9000 §5.1, §19.15 and §19.16, not ported from another
 * implementation. Private names carry the `quicCid` prefix
 * (`docs/wp26-stdlib.md` §3e).
 */
import { timingSafeEqualAt } from "nish/crypto/ct"
import {
  QUIC_ERROR_CONNECTION_ID_LIMIT,
  QUIC_ERROR_NO_ERROR,
  QUIC_ERROR_PROTOCOL_VIOLATION,
  QUIC_RESET_TOKEN_SIZE,
} from "nish/net/quic-frame"
import { QUIC_MAX_CID_LENGTH, QUIC_MAX_VARINT } from "nish/net/quic-packet"

/** A typed zero: a bare literal is an `f64` under `--number-mode f64`. */
const QUIC_CID_ZERO: i32 = 0

/**
 * One slot of the table: a connection ID and what came with it. `cid` has
 * room for the longest ID, and its first `length` bytes are this one; `used`
 * says whether the slot holds an ID at all.
 */
export class QuicCidEntry {
  /** The ID's sequence number, as issued in NEW_CONNECTION_ID; 0 for the ID of the handshake. */
  sequence: i64 = 0
  /** @internal Read by `net/quic.ts` and `net/http3-server.ts`. */
  cid: u8[]
  /** The stateless reset token issued with it (RFC 9000 §10.3); `hasToken` is false for a peer's sequence 0. */
  resetToken: u8[]
  /** How many bytes of `cid` the ID takes, 0 to 20. */
  length: i32 = 0
  /** @internal Read by `net/quic.ts` and `net/http3-server.ts`. */
  used: boolean = false
  /** @internal Read only by this module's table. */
  hasToken: boolean = false
  /** For a local ID: whether a NEW_CONNECTION_ID frame announced it yet. Sequence 0 needs none. */
  announced: boolean = false

  /**
   * Makes an unused slot, with room for the longest connection ID and its
   * reset token.
   */
  constructor() {
    this.cid = new Array<u8>(QUIC_MAX_CID_LENGTH)
    this.resetToken = new Array<u8>(QUIC_RESET_TOKEN_SIZE)
  }
}

/**
 * Copies `length` bytes of `from` at `at` into the start of `to`, and zeroes the rest of `to`.
 *
 * @param to The destination; every one of its bytes is written, so it is fully overwritten.
 * @param from The source; bytes it does not have (an index before 0 or past its end) are copied as zero.
 * @param at The offset in `from` of the first byte to copy.
 * @param length How many bytes to copy; past `to.length` the extra bytes are dropped.
 */
export const quicCidCopy = (to: u8[], from: u8[], at: i32, length: i32): void => {
  for (let k: i32 = 0; k < toI32(to.length); k += 1) {
    // Widened, so a sum past 2^31 - 1 lands outside `from` and reads as a missing byte.
    const j: i64 = toI64(at) + toI64(k)
    const i: i32 = j >= 0 && j < 2147483648 ? toI32(j) : -1
    to[k] = k < length && i >= 0 && i < toI32(from.length) ? from[i] : toU8(0)
  }
}

/** The index of the used entry with the smallest sequence number above `after`, only unannounced ones when `unannounced`, or -1. */
const quicCidOldest = (entries: QuicCidEntry[], after: i64, unannounced: boolean): i32 => {
  let best: i32 = -1
  let bestSequence: i64 = -1
  for (let k: i32 = 0; k < toI32(entries.length); k += 1) {
    const entry: QuicCidEntry = entries[k]
    if (
      entry.used &&
      entry.sequence > after &&
      (!unannounced || !entry.announced) &&
      (bestSequence < 0 || entry.sequence < bestSequence)
    ) {
      best = k
      bestSequence = entry.sequence
    }
  }
  return best
}

/** The index of the first unused entry, or -1 when every one is taken. */
const quicCidFree = (entries: QuicCidEntry[]): i32 => {
  for (let k: i32 = 0; k < toI32(entries.length); k += 1) {
    if (!entries[k].used) {
      return k
    }
  }
  return -1
}

/** Empties one slot: its sequence and flags reset and its bytes zeroed, the token among them. */
const quicCidClear = (entry: QuicCidEntry): void => {
  entry.used = false
  entry.hasToken = false
  entry.announced = false
  entry.sequence = 0
  entry.length = 0
  secureZero(entry.cid)
  secureZero(entry.resetToken)
}

/** `count` zeroed sequence numbers, none when `count` is below 1; `count` is below 2^32. */
const quicCidSequences = (count: i64): i64[] => {
  if (count >= 0 && count <= 65535) {
    return new Array<i64>(toU16(count))
  }
  const out: i64[] = []
  // `count` is twice an i32 at most, below 2^32, so the unsigned counter reaches it before it wraps.
  for (let k: u32 = 0; toI64(k) < count; k += 1) {
    out.push(0)
  }
  return out
}

/** `count` empty slots. */
const quicCidSlots = (count: i32): QuicCidEntry[] => {
  const out: QuicCidEntry[] = []
  for (let k: i32 = 0; k < count; k += 1) {
    out.push(new QuicCidEntry())
  }
  return out
}

/**
 * Both sides of one connection's IDs. `limit` is the
 * `active_connection_id_limit` this side advertised, which bounds the peer's.
 */
export class QuicCidTable {
  /** The slots for the IDs this side issued, so a caller can walk them, used or not. */
  local: QuicCidEntry[]
  /**
   * The slots for the IDs the peer issued, used or not, as `limit` bounds them; a caller walks
   * them to see each ID and its reset token.
   */
  peer: QuicCidEntry[]
  /** Peer sequence numbers this side must send RETIRE_CONNECTION_ID for, oldest first, as a ring of `retireCount` from `retireHead`. */
  private retirePending: i64[]
  /** The next local sequence number to issue. */
  nextLocal: i64 = 0
  /** The peer's highest Retire Prior To so far. */
  private peerRetirePriorTo: i64 = 0
  private limit: i64 = 2
  /** The index in `peer` of the ID this side sends to, or -1 before the peer gave one. */
  private current: i32 = -1
  private retireHead: i32 = 0
  /** How many RETIRE_CONNECTION_ID frames this side still owes the peer, at most twice `limit`. */
  retireCount: i32 = 0

  /**
   * A table for an advertised `limit` (2 to 8 in practice) with `localCapacity` slots for this side's IDs.
   *
   * @param limit The `active_connection_id_limit` this side advertised: how many peer IDs may be active at
   *   once, and half the size of the retirement ring. Below 1 still gets one peer slot.
   * @param localCapacity How many of this side's IDs can be active at once; `addLocal` answers -1 past it.
   */
  constructor(limit: i64, localCapacity: i32) {
    const peerSlots: i32 = limit < 1 ? 1 : toI32(limit)
    this.local = quicCidSlots(localCapacity)
    this.peer = quicCidSlots(peerSlots)
    // Widened, so twice a large `limit` cannot wrap.
    this.retirePending = quicCidSequences(toI64(peerSlots) * 2)
    this.limit = limit
  }

  /** Empties the table, for a connection slot reused for another peer; the slots and their bytes are kept, zeroed. */
  reset(): void {
    for (const entry of this.local) {
      quicCidClear(entry)
    }
    for (const entry of this.peer) {
      quicCidClear(entry)
    }
    this.nextLocal = 0
    this.peerRetirePriorTo = 0
    this.current = -1
    this.retireHead = 0
    this.retireCount = 0
  }

  /**
   * Issues `cid`, up to its first 20 bytes, as the next local ID, with its
   * 16-byte reset token (or none, empty, for sequence 0), and answers its
   * sequence number; -1 when every local slot is taken or sequence
   * numbers reach 2^62 - 1, the largest a varint carries.
   *
   * @param cid The ID's bytes, copied into the slot; past 20 bytes (`QUIC_MAX_CID_LENGTH`) the rest is
   *   dropped.
   * @param resetToken The 16-byte stateless reset token, copied; any other length, empty included, means
   *   none.
   * @returns The ID's sequence number, counting up from 0, or -1 when every local slot is taken or the
   *   sequence numbers are used up.
   */
  addLocal(cid: u8[], resetToken: u8[]): i64 {
    const k: i32 = quicCidFree(this.local)
    const sequence: i64 = this.nextLocal
    if (k < 0 || k >= toI32(this.local.length) || sequence < 0 || sequence >= QUIC_MAX_VARINT) {
      return -1
    }
    const entry: QuicCidEntry = this.local[k]
    const length: i32 = toI32(cid.length) > QUIC_MAX_CID_LENGTH ? QUIC_MAX_CID_LENGTH : toI32(cid.length)
    quicCidCopy(entry.cid, cid, 0, length)
    entry.length = length
    entry.hasToken = toI32(resetToken.length) === QUIC_RESET_TOKEN_SIZE
    quicCidCopy(entry.resetToken, resetToken, 0, entry.hasToken ? QUIC_RESET_TOKEN_SIZE : 0)
    entry.sequence = sequence
    entry.used = true
    // Sequence 0 travels in the long header's SCID, never in a frame.
    entry.announced = sequence === 0
    // Counted down from `QUIC_MAX_VARINT`: `sequence` is below it, so one
    // more is a sum `src/analysis/bounds.ts` proves. The -1 at `QUIC_MAX_VARINT` is
    // never reached: `addLocal` issues at most `QUIC_CONN_MAX_ISSUED_CIDS`
    // IDs, far below it, so `retireLocal`'s `sequence >= nextLocal` keeps
    // its meaning.
    const left: i64 = QUIC_MAX_VARINT - sequence
    this.nextLocal = left < 1 ? -1 : QUIC_MAX_VARINT - (left - 1)
    return sequence
  }

  /**
   * How many local IDs are active: a retired one leaves its slot.
   *
   * @returns The count of issued, not yet retired local IDs, from 0 to `localCapacity`.
   */
  activeLocal(): i32 {
    // At most one per slot, so the unsigned count cannot wrap.
    let n: u32 = 0
    for (const entry of this.local) {
      if (entry.used) {
        n += 1
      }
    }
    return toI32(n)
  }

  /**
   * Whether `dcid` is an active local ID: whether a packet sent to it is this connection's.
   *
   * @param dcid A packet's whole Destination Connection ID.
   * @returns True when it matches one of this side's active IDs byte for byte.
   */
  ownsLocal(dcid: u8[]): boolean {
    return this.ownsLocalAt(dcid, QUIC_CID_ZERO, toI32(dcid.length))
  }

  /**
   * Whether `buf[at .. at + length)` is an active local ID. Each active slot
   * of that length is compared in constant time, and the loop does not stop
   * at a match; unused slots and slots of another length are skipped.
   *
   * @param buf The bytes holding the ID, such as a received datagram; only read.
   * @param at The offset of the ID's first byte in `buf`.
   * @param length The ID's length in bytes.
   * @returns True when the bytes match one of this side's active IDs of that length.
   */
  ownsLocalAt(buf: u8[], at: i32, length: i32): boolean {
    let owned: boolean = false
    for (const entry of this.local) {
      if (entry.used && entry.length === length && timingSafeEqualAt(entry.cid, 0, buf, at, length)) {
        owned = true
      }
    }
    return owned
  }

  /**
   * The peer retires local ID `sequence` (RETIRE_CONNECTION_ID), in a packet
   * sent to `buf[at .. at + length)`. Answers `QUIC_ERROR_NO_ERROR`, or
   * `QUIC_ERROR_PROTOCOL_VIOLATION` for a sequence number never issued or the
   * ID the packet itself was sent to (§19.16). Retiring one twice is fine. A
   * retired ID leaves its slot, so a peer that retires one ID after another
   * cannot grow the table.
   *
   * @param sequence The Sequence Number field of the RETIRE_CONNECTION_ID frame.
   * @param buf The bytes holding the Destination Connection ID of the packet the frame came in.
   * @param at The offset of that ID's first byte in `buf`.
   * @param length That ID's length in bytes.
   * @returns `QUIC_ERROR_NO_ERROR`, or `QUIC_ERROR_PROTOCOL_VIOLATION` to close the connection with.
   */
  retireLocal(sequence: i64, buf: u8[], at: i32, length: i32): i64 {
    if (sequence < 0 || sequence >= this.nextLocal) {
      return QUIC_ERROR_PROTOCOL_VIOLATION
    }
    for (const entry of this.local) {
      if (entry.used && entry.sequence === sequence) {
        if (entry.length === length && timingSafeEqualAt(entry.cid, 0, buf, at, length)) {
          return QUIC_ERROR_PROTOCOL_VIOLATION
        }
        quicCidClear(entry)
      }
    }
    return QUIC_ERROR_NO_ERROR
  }

  /**
   * How many peer IDs are active: retired ones leave their slots.
   *
   * @returns The count of the peer's IDs not yet retired, from 0 to `limit`.
   */
  activePeer(): i32 {
    // At most one per slot, so the unsigned count cannot wrap.
    let n: u32 = 0
    for (const entry of this.peer) {
      if (entry.used) {
        n += 1
      }
    }
    return toI32(n)
  }

  /**
   * `addPeerAt` of whole arrays: `resetToken` empty for none.
   *
   * @param sequence The ID's sequence number: 0 for the SCID of the peer's first packet.
   * @param retirePriorTo The frame's Retire Prior To field, 0 for the first packet's SCID.
   * @param cid The whole ID, copied into a slot.
   * @param resetToken The 16-byte stateless reset token; any other length, empty included, means none.
   * @returns `QUIC_ERROR_NO_ERROR`, or the error to close the connection with, as `addPeerAt` answers.
   */
  addPeer(sequence: i64, retirePriorTo: i64, cid: u8[], resetToken: u8[]): i64 {
    return this.addPeerAt(
      sequence,
      retirePriorTo,
      cid,
      QUIC_CID_ZERO,
      toI32(cid.length),
      resetToken,
      QUIC_CID_ZERO,
      toI32(resetToken.length) === QUIC_RESET_TOKEN_SIZE
    )
  }

  /**
   * Takes a peer ID, `cid[cidAt .. cidAt + cidLength)`, with the 16-byte token
   * at `token[tokenAt]` when `hasToken` (its first packet's SCID is sequence
   * 0, with none; a NEW_CONNECTION_ID frame's has one). Answers
   * `QUIC_ERROR_NO_ERROR`, `QUIC_ERROR_PROTOCOL_VIOLATION` for a sequence
   * number reused with another ID or token or an ID reused under another
   * sequence number, or `QUIC_ERROR_CONNECTION_ID_LIMIT` when the active IDs
   * or the queued retirements would pass what §5.1 allows, in which case the
   * table is left as it was. The tokens are compared in constant time, since
   * a token is what a stateless reset is checked against.
   *
   * @param sequence The ID's sequence number from the NEW_CONNECTION_ID frame, or 0 for the first packet's
   *   SCID.
   * @param retirePriorTo The frame's Retire Prior To field; a value below an earlier one changes nothing.
   * @param cid The bytes holding the ID, such as the received packet; only read, and the ID is copied out.
   * @param cidAt The offset of the ID's first byte in `cid`.
   * @param cidLength The ID's length in bytes, 0 to 20; longer is a PROTOCOL_VIOLATION.
   * @param token The bytes holding the reset token; read only when `hasToken`.
   * @param tokenAt The offset of the token's first byte in `token`.
   * @param hasToken Whether a 16-byte token comes with the ID: false only for the first packet's SCID.
   * @returns `QUIC_ERROR_NO_ERROR`, `QUIC_ERROR_PROTOCOL_VIOLATION` or `QUIC_ERROR_CONNECTION_ID_LIMIT`.
   */
  addPeerAt(
    sequence: i64,
    retirePriorTo: i64,
    cid: u8[],
    cidAt: i32,
    cidLength: i32,
    token: u8[],
    tokenAt: i32,
    hasToken: boolean
  ): i64 {
    if (cidLength < 0 || cidLength > QUIC_MAX_CID_LENGTH) {
      return QUIC_ERROR_PROTOCOL_VIOLATION
    }
    for (const entry of this.peer) {
      if (!entry.used) {
        continue
      }
      const sameId: boolean =
        entry.length === cidLength && timingSafeEqualAt(entry.cid, 0, cid, cidAt, cidLength)
      if (entry.sequence === sequence) {
        const sameToken: boolean =
          entry.hasToken === hasToken &&
          (!hasToken || timingSafeEqualAt(entry.resetToken, 0, token, tokenAt, QUIC_RESET_TOKEN_SIZE))
        return sameId && sameToken ? QUIC_ERROR_NO_ERROR : QUIC_ERROR_PROTOCOL_VIOLATION
      }
      if (sameId) {
        return QUIC_ERROR_PROTOCOL_VIOLATION
      }
    }
    // Count what the frame would leave before changing anything, so a frame
    // refused for a limit leaves the table as it was.
    const priorTo: i64 = retirePriorTo > this.peerRetirePriorTo ? retirePriorTo : this.peerRetirePriorTo
    // Each count is at most one per peer slot and queued retirement plus this frame's ID, far below
    // 2^32, so the unsigned sums cannot wrap.
    let active: u32 = sequence < priorTo ? 0 : 1
    let pending: u32 = toU32(this.retireCount) + (sequence < priorTo ? 1 : 0)
    for (const old of this.peer) {
      if (!old.used) {
        continue
      }
      if (old.sequence < priorTo) {
        pending += 1
      } else {
        active += 1
      }
    }
    if (
      toI64(active) > this.limit ||
      // `pending > limit * 2` for whole numbers, without doubling `limit`.
      toI64((pending + 1) >>> 1) > this.limit ||
      toI64(pending) > toI64(toI32(this.retirePending.length))
    ) {
      return QUIC_ERROR_CONNECTION_ID_LIMIT
    }
    this.peerRetirePriorTo = priorTo
    // §19.15: every ID below Retire Prior To is retired, oldest first, and
    // one that arrives already below it is retired as it arrives.
    let k: i32 = quicCidOldest(this.peer, -1, false)
    while (k >= 0 && k < toI32(this.peer.length) && this.peer[k].sequence < priorTo) {
      const old: QuicCidEntry = this.peer[k]
      this.queueRetire(old.sequence)
      const after: i64 = old.sequence
      quicCidClear(old)
      k = quicCidOldest(this.peer, after, false)
    }
    if (sequence < priorTo) {
      this.queueRetire(sequence)
    } else {
      const free: i32 = quicCidFree(this.peer)
      if (free >= 0 && free < toI32(this.peer.length)) {
        const entry: QuicCidEntry = this.peer[free]
        quicCidCopy(entry.cid, cid, cidAt, cidLength)
        entry.length = cidLength
        entry.hasToken = hasToken
        quicCidCopy(entry.resetToken, token, tokenAt, hasToken ? QUIC_RESET_TOKEN_SIZE : 0)
        entry.sequence = sequence
        entry.used = true
      }
    }
    this.prune()
    return QUIC_ERROR_NO_ERROR
  }

  /** Makes the oldest active peer ID the current one, or none when no peer ID is active. */
  prune(): void {
    this.current = quicCidOldest(this.peer, -1, false)
  }

  /**
   * The peer ID this side sends to: its slot, or `null` before the peer gave any.
   *
   * @returns The table's own entry, not a copy, so it changes when the peer's IDs do; `null` when no
   *   peer ID is active.
   */
  currentPeerEntry(): QuicCidEntry | null {
    const at: i32 = this.current
    return at >= 0 && at < toI32(this.peer.length) ? this.peer[at] : null
  }

  /**
   * A copy of the peer ID this side sends to, or empty before the peer gave any.
   *
   * @returns A new array of the ID's bytes, the caller's to keep; empty when no peer ID is active, and
   *   also when the active one is zero-length (use `currentPeerEntry` to tell the two apart).
   */
  currentPeer(): u8[] {
    const entry: QuicCidEntry | null = this.currentPeerEntry()
    const length: i32 = entry !== null ? entry.length : 0
    // An entry's length is 0 to 20 (`QUIC_MAX_CID_LENGTH`), so it fits a u16.
    const out: u8[] = new Array<u8>(toU16(length))
    if (entry !== null) {
      quicCidCopy(out, entry.cid, 0, length)
    }
    return out
  }

  /**
   * Queues a RETIRE_CONNECTION_ID for peer sequence `sequence`, unless it is queued already or the
   * ring is full.
   *
   * @param sequence The sequence number of the peer ID to retire; `takeRetire` hands it back.
   */
  queueRetire(sequence: i64): void {
    const size: i32 = toI32(this.retirePending.length)
    const count: i32 = this.retireCount
    for (let k: i32 = 0; k < count; k += 1) {
      const at: i32 = this.retireSlot(k)
      if (at >= 0 && at < size && this.retirePending[at] === sequence) {
        return
      }
    }
    if (count < 0 || count >= size) {
      return
    }
    const at: i32 = this.retireSlot(count)
    if (at >= 0 && at < size) {
      this.retirePending[at] = sequence
      this.retireCount = count + 1
    }
  }

  /**
   * The ring slot `k` places after `retireHead`, or 0 for an empty ring or a negative head or `k`.
   * Summed in i64, where two i32 values cannot overflow.
   */
  private retireSlot(k: i32): i32 {
    const size: i64 = toI64(this.retirePending.length)
    const head: i32 = this.retireHead
    if (size <= 0 || head < 0 || k < 0) {
      return 0
    }
    return toI32((toI64(head) + toI64(k)) % size)
  }

  /**
   * The oldest queued retirement, or -1 when none is queued. Taking it removes it.
   *
   * @returns The peer sequence number to send RETIRE_CONNECTION_ID for, or -1 when none is queued.
   */
  takeRetire(): i64 {
    const size: i32 = toI32(this.retirePending.length)
    const count: i32 = this.retireCount
    if (count <= 0 || size === 0) {
      return -1
    }
    const at: i32 = this.retireHead
    const first: i64 = at >= 0 && at < size ? this.retirePending[at] : -1
    this.retireHead = this.retireSlot(toI32(1))
    this.retireCount = count - 1
    return first
  }

  /**
   * The first local ID still to be announced in a NEW_CONNECTION_ID frame, oldest first, or `null`.
   *
   * @returns The table's own entry, whose `announced` the caller sets once the frame is sent; `null` when
   *   every active local ID was announced.
   */
  nextUnannounced(): QuicCidEntry | null {
    const k: i32 = quicCidOldest(this.local, -1, true)
    return k >= 0 && k < toI32(this.local.length) ? this.local[k] : null
  }
}
