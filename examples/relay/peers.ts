/**
 * How many sessions each remote address holds: the per-peer half of the
 * relay's two caps (main.rs's `Limits.per_peer`).
 *
 * A table of `rows` addresses, open addressing with linear probing and
 * backward-shift deletion, so a row goes the moment its count reaches zero
 * and leaves no tombstone behind: the key is an address whoever connects
 * chooses, and a table that only grew would be memory reachable from outside.
 * The hash mixes the address's sixteen bytes with eight bytes of entropy drawn
 * at start-up, by multiplication, so a client cannot choose addresses that
 * collide without learning the salt; the relay sizes the table at twice the
 * slots that can hold a peer, so a probe run stays short. Nothing allocates
 * after the constructor.
 *
 * An address is the first 16 bytes of `nish:net`'s address form — IPv6, with
 * IPv4 mapped — and the port is not part of it: the cap is per host, as
 * main.rs keys it by `IpAddr`.
 */
import { quicPacketCopy } from "nish/net/quic-packet"

/** The bytes of an address the table keys on. */
export const RELAY_PEER_KEY: i32 = 16

/** A typed zero, since a bare literal handed to a function is an `f64` under `--number-mode f64` where its parameter is not typed. */
const RELAY_PEER_ZERO: i32 = 0

/** The most rows a table takes: a row number times `RELAY_PEER_KEY` stays inside i32. */
const RELAY_PEER_ROWS: i32 = 1048576

/** The odd 31-bit multiplier of the hash. */
const RELAY_PEER_MIX: i64 = 0x5bd1e995

/** Keeps the hash's products inside an i64. */
const RELAY_PEER_MASK: i64 = 0x7fffffff

/** Session counts per remote address. */
export class RelayPeers {
  /** Row `r`'s address is `keys[r * 16 .. r * 16 + 16)`; a count of 0 is an empty row. */
  keys: u8[]
  counts: i32[]
  /** A key's bytes, for rehashing a row while deleting. */
  scratch: u8[]
  salt: i64 = 0
  /** How many rows hold an address. */
  used: i32 = 0

  /**
   * A table of `rows` rows, keyed with `salt` (eight bytes of entropy, or
   * more). A `rows` outside 1 to 1,048,576 makes a table of no rows, which
   * counts no address: `openRelayPeers` refuses it instead.
   */
  constructor(rows: i32, salt: u8[]) {
    const bytes: i32 = rows >= 1 && rows <= RELAY_PEER_ROWS ? rows * RELAY_PEER_KEY : 0
    if (rows >= 1 && rows <= RELAY_PEER_ROWS && bytes >= 0) {
      this.keys = new Array<u8>(bytes)
      this.counts = new Array<i32>(rows)
    } else {
      this.keys = []
      this.counts = []
    }
    this.scratch = new Array<u8>(RELAY_PEER_KEY)
    let s: i64 = 0
    for (let k: i32 = 0; k < 8 && k < toI32(salt.length); k++) {
      s = ((s << 8) | toI64(salt[k])) & RELAY_PEER_MASK
    }
    this.salt = s
  }

  /** The row the address at `addr[0 ..]` hashes to. */
  home(addr: u8[]): i32 {
    let h: i64 = this.salt
    for (let k: i32 = 0; k < RELAY_PEER_KEY && k < toI32(addr.length); k++) {
      h = (((h ^ toI64(addr[k])) & RELAY_PEER_MASK) * RELAY_PEER_MIX) & RELAY_PEER_MASK
      h = h ^ (h >> 15)
    }
    const rows: i64 = toI64(toI32(this.counts.length))
    if (rows < 1) {
      return 0
    }
    return toI32(h % rows)
  }

  /** Whether row `r` holds the address at `addr[0 ..]`. */
  holds(r: i32, addr: u8[]): boolean {
    if (r < 0 || r >= RELAY_PEER_ROWS) {
      return false
    }
    const keys: u8[] = this.keys
    const at: i32 = r * RELAY_PEER_KEY
    for (let k: i32 = 0; k < RELAY_PEER_KEY; k++) {
      const i: i32 = at + k
      if (i >= toI32(keys.length) || k >= toI32(addr.length) || keys[i] !== addr[k]) {
        return false
      }
    }
    return true
  }

  /** The row holding the address, or -1. */
  find(addr: u8[]): i32 {
    const counts: i32[] = this.counts
    const rows: i32 = toI32(counts.length)
    let r: i32 = this.home(addr)
    for (let probe: i32 = 0; probe < rows; probe++) {
      if (r < 0 || r >= toI32(counts.length) || counts[r] === 0) {
        return -1
      }
      if (this.holds(r, addr)) {
        return r
      }
      r = relayPeerNext(r, rows)
    }
    return -1
  }

  /** The sessions the address holds. */
  count(addr: u8[]): i32 {
    const counts: i32[] = this.counts
    const r: i32 = this.find(addr)
    return r >= 0 && r < toI32(counts.length) ? counts[r] : 0
  }

  /**
   * Counts one more session against the address, unless it already holds
   * `max`, or the table is full: answers whether it was counted.
   */
  claim(addr: u8[], max: i32): boolean {
    const counts: i32[] = this.counts
    const found: i32 = this.find(addr)
    if (found >= 0 && found < toI32(counts.length)) {
      const held: i32 = counts[found]
      // A count is at most `max`, an i32, so the second test never refuses.
      if (held >= max || held >= 0x7fffffff) {
        return false
      }
      counts[found] = held + 1
      return true
    }
    const rows: i32 = toI32(counts.length)
    const used: i32 = this.used
    if (max < 1 || used >= rows || used < 0 || used >= RELAY_PEER_ROWS) {
      return false
    }
    let r: i32 = this.home(addr)
    for (let probe: i32 = 0; probe < rows; probe++) {
      if (r >= 0 && r < toI32(counts.length) && r < RELAY_PEER_ROWS && counts[r] === 0) {
        quicPacketCopy(this.keys, r * RELAY_PEER_KEY, addr, RELAY_PEER_ZERO, RELAY_PEER_KEY)
        counts[r] = 1
        this.used = used + 1
        return true
      }
      r = relayPeerNext(r, rows)
    }
    return false
  }

  /**
   * Gives back one session of the address; its row goes with its last.
   * Keyed by the address, not a row number: a deletion moves the rows after
   * it, so a row number kept from `claim` can name another address by now.
   */
  release(addr: u8[]): void {
    const counts: i32[] = this.counts
    const rows: i32 = toI32(counts.length)
    const r: i32 = this.find(addr)
    // A row `find` answers holds a count of 1 or more.
    if (r < 0 || r >= toI32(counts.length)) {
      return
    }
    const held: i32 = counts[r]
    if (held < 1) {
      return
    }
    counts[r] = held - 1
    if (held > 1) {
      return
    }
    const used: i32 = this.used
    this.used = used > 0 ? used - 1 : 0
    // Backward-shift deletion: pull later rows of the run back over the hole.
    let hole: i32 = r
    let next: i32 = relayPeerNext(r, rows)
    for (
      let probe: i32 = 0;
      probe < rows && next >= 0 && next < toI32(counts.length) && counts[next] !== 0;
      probe++
    ) {
      const home: i32 = this.home(this.keyOf(next))
      // `next` may move into `hole` when its home is not cyclically within (hole, next].
      const between: boolean = hole <= next ? home > hole && home <= next : home > hole || home <= next
      if (!between) {
        this.move(next, hole)
        hole = next
      }
      next = relayPeerNext(next, rows)
    }
  }

  /** Row `r`'s address, copied into `scratch` for `home` to read. */
  keyOf(r: i32): u8[] {
    if (r >= 0 && r < RELAY_PEER_ROWS) {
      quicPacketCopy(this.scratch, RELAY_PEER_ZERO, this.keys, r * RELAY_PEER_KEY, RELAY_PEER_KEY)
    }
    return this.scratch
  }

  /** Moves row `from` into the empty row `to`. */
  move(from: i32, to: i32): void {
    const counts: i32[] = this.counts
    if (from < 0 || from >= toI32(counts.length) || from >= RELAY_PEER_ROWS) {
      return
    }
    if (to < 0 || to >= toI32(counts.length) || to >= RELAY_PEER_ROWS) {
      return
    }
    quicPacketCopy(this.keys, to * RELAY_PEER_KEY, this.keys, from * RELAY_PEER_KEY, RELAY_PEER_KEY)
    counts[to] = counts[from]
    counts[from] = 0
  }
}

/** The row after `r` in a table of `rows`, wrapping to 0 past the last. */
const relayPeerNext = (r: i32, rows: i32): i32 => (r >= 0 && r < RELAY_PEER_ROWS && r + 1 < rows ? r + 1 : 0)

/**
 * A table as `new RelayPeers(rows, salt)` makes one, with a `rows` outside
 * 1 to 1,048,576, which could hold no address, answered as an `Err`.
 * @param rows How many rows, 1 to 1,048,576.
 * @param salt Eight bytes of entropy, or more, keying the hash.
 * @returns `Ok` with the table, or `Err` naming the `rows` out of range.
 */
export const openRelayPeers = (rows: i32, salt: u8[]): Result<RelayPeers, string> => {
  if (rows < 1 || rows > RELAY_PEER_ROWS) {
    return Err(`RelayPeers: ${rows} rows, outside 1 to 1048576`)
  }
  return Ok(new RelayPeers(rows, salt))
}
