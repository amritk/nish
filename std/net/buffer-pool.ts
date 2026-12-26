/**
 * `nish/net/buffer-pool` — fixed-size byte buffers a server's connections
 * borrow and give back, so the memory a server holds follows the connections
 * that are moving bytes, not the slots it was sized for.
 *
 *     const pool = new BufferPool("TlsTcpServer.output", 33290, slots);
 *     // when a connection first needs room:
 *     const out: u8[] = pool.take();
 *     // ... write out[0 .. used) and send it ...
 *     // or pool.give(out, used) for bytes that were never secret
 *     if (!pool.giveSecret(out, used)) {
 *       // not this pool's buffer: close the connection that held it
 *     }
 *
 * **The shape of `Http1OutputPool`.** It has the shape of
 * `nish/net/http1-server`'s `Http1OutputPool` (`take`, `give`, `made`, a
 * `u8[][]` free list), so the two read alike and can merge, with three things
 * added:
 *
 * - **A ceiling.** At most `ceiling` buffers ever exist. A server sizes it to
 *   what preallocating every slot would have cost, so a full server behaves as
 *   it did before and a `take` can never fail for want of memory. Reaching it
 *   therefore means some buffer was not given back, and `take` panics rather
 *   than allocating past it; `tryTake` answers `null` there, for a borrower
 *   that can refuse its own work.
 * - **Give-back zeroes what was used.** The borrower says how far into the
 *   buffer it wrote, and `give` zeroes `[0, used)` before the buffer goes on
 *   the free list, so nothing one connection wrote is readable by the next one
 *   to take it. The cost follows the bytes moved, not the buffer's size.
 * - **Misuse is refused.** A buffer of the wrong length, a `used` outside the
 *   buffer, or a give-back with nothing lent is a borrower's bug. `give` and
 *   `giveSecret` answer `false` for each and keep nothing, so the free list
 *   stays whole and the borrower reports its own mistake.
 *
 * **It never shrinks.** The pool grows to its high-water mark: after warm-up a
 * `take` pops the free list and a `give` pushes onto capacity it already has,
 * so a warmed take/give loop moves the arena by nothing.
 *
 * **Helper names.** Private helpers share the importing program's flat symbol
 * namespace (`docs/wp26-stdlib.md` §3e), which is why each one carries the
 * module's name.
 */

/**
 * A pool of `size`-byte `u8` buffers, at most `ceiling` of them, lent last
 * given first. Owned by a server and shared by its slots; a slot holds a
 * buffer only between the `take` that borrowed it and the `give` that brings
 * it back.
 */
export class BufferPool {
  // References, then 32-bit fields: the order the layout packs without padding.
  /**
   * The buffers given back and not yet taken again; the last one is lent next.
   * @internal Read by std/net/quic-stream.ts, and grown ahead of need by
   * std/net/http3.ts and std/net/http3-server.ts.
   */
  free: u8[][]
  /**
   * Names the pool in the panic `take` ends in, so a leak says whose it is.
   * @internal Read by `take` in this module to name the pool in its panic.
   */
  name: string
  /**
   * The length of every buffer the pool makes and takes back.
   * @internal Read by `bufferPoolTakesBack` here, and by std/net/http3-server.ts,
   * std/net/http3.ts and std/net/quic-stream.ts to know how much room a borrowed buffer has.
   */
  size: i32 = 0
  /**
   * The most buffers the pool will ever make.
   * @internal Read by `take` here, and by std/net/quic-stream.ts to cap what it primes and borrows.
   */
  ceiling: i32 = 0
  /** How many buffers the pool has made: its high-water mark, since it never frees one. */
  made: i32 = 0

  /**
   * An empty pool: it makes nothing until the first `take`. `name` is what
   * `take`'s panic prints (the owner's type and field reads best,
   * `"Http2TlsServer.output"`). A `size` of 0 lends empty buffers. A
   * `ceiling` at or below 0, or a `size` below 0, lends none: every
   * `tryTake` answers `null`, and `take` panics as it does at the ceiling.
   *
   * @param name the label `take`'s panic prints, to say whose buffer leaked
   * @param size how many bytes each buffer holds, the same for every buffer the pool lends
   * @param ceiling the most buffers the pool may ever make, sized to what every slot holding one at once would need
   */
  constructor(name: string, size: i32, ceiling: i32) {
    this.name = name
    this.size = size
    this.ceiling = ceiling
    this.free = []
  }

  /**
   * A buffer of `size` bytes: the one given back last, or a new one, all
   * zeros, while fewer than `ceiling` exist. Every byte a previous borrower
   * reported as used reads 0; bytes past that extent are as it left them,
   * which is nothing when the borrower kept its promise.
   *
   * Panics when all `ceiling` buffers are lent: the ceiling is what every
   * slot holding a buffer at once would need, so one more means a buffer was
   * never given back. `tryTake` answers `null` there instead.
   *
   * @returns a buffer of `size` bytes the caller now borrows until it hands it back through `give` or `giveSecret`
   */
  take(): u8[] {
    const buf: u8[] | null = this.tryTake()
    if (buf === null) {
      panic(`BufferPool ${this.name}: all ${this.ceiling} buffers are lent, so one was never given back`)
    }
    return buf
  }

  /**
   * `take` for a borrower that can refuse its own work: a buffer as `take`
   * lends it, or `null` when all `ceiling` buffers are lent or `size` is
   * below 0, with nothing made.
   *
   * @returns a buffer of `size` bytes the caller now borrows, as from `take`, or `null` when the pool has none to lend
   */
  tryTake(): u8[] | null {
    const free: u8[][] = this.free
    const count: i32 = toI32(free.length)
    // The same test twice: the prover reads the first as covering the index
    // and the second as covering the `pop`.
    if (count > 0 && free.length > 0) {
      const buf: u8[] = free[count - 1]
      free.pop()
      return buf
    }
    // A local copy is what lets the prover see that `made + 1` stays below
    // the ceiling once the test has passed.
    const made: i32 = this.made
    const ceiling: i32 = this.ceiling
    const size: i32 = this.size
    if (made >= ceiling || size < 0) {
      return null
    }
    this.made = made + 1
    return new Array<u8>(size)
  }

  /**
   * Takes back a buffer `take` lent, after zeroing `buf[0 .. used)` with a
   * plain fill. `used` is how far the borrower wrote: the zeroing promises
   * nothing about bytes past it. For bytes that were never secret; a buffer
   * that held plaintext or keys under TLS goes back through `giveSecret`.
   *
   * Answers `false` when `buf` is not `size` bytes, when `used` is outside
   * `0 .. size`, or when nothing is lent. The pool then keeps nothing and
   * `buf` is as it was.
   *
   * @param buf the buffer `take` lent, which the pool owns again once this returns
   * @param used how many bytes from the start of `buf` the borrower wrote, the extent that gets zeroed
   * @returns `true` when the pool took `buf` back, `false` when it refused it: the borrower's bug, to report
   */
  give(buf: u8[], used: i32): boolean {
    if (!bufferPoolTakesBack(this, buf, used)) {
      return false
    }
    buf.fill(0, 0, used)
    this.free.push(buf)
    return true
  }

  /**
   * `give` for a buffer that held secret bytes: the zeroing is `secureZero`,
   * whose stores no optimisation removes, where `give`'s fill is an ordinary
   * store `-O2` may drop once nothing reads the buffer again. `secureZero`
   * clears a whole array, so this zeroes all `size` bytes whenever `used` is
   * above 0, and costs nothing for a buffer that was never written.
   *
   * Answers `false` as `give` does, and the pool keeps nothing. The buffer is
   * still wiped unless `used` is 0, because the borrower is done with it and
   * said that it holds secrets.
   *
   * @param buf the buffer `take` lent, which held secret bytes and which the pool owns again once this returns
   * @param used how many bytes from the start of `buf` the borrower wrote; unless it is 0, the whole buffer is wiped
   * @returns `true` when the pool took `buf` back, `false` when it refused it: the borrower's bug, to report
   */
  giveSecret(buf: u8[], used: i32): boolean {
    // Before the test, so a refused buffer is wiped too.
    if (used !== 0) {
      secureZero(buf)
    }
    if (!bufferPoolTakesBack(this, buf, used)) {
      return false
    }
    this.free.push(buf)
    return true
  }

  /**
   * How many buffers are lent now: made, less those waiting on the free list.
   * @returns the count of buffers borrowed and not yet given back, which is 0 when every borrower kept its promise
   */
  lent(): i32 {
    // Both counts are at least 0, so the difference fits; it is taken in
    // 64 bits because the prover cannot see that `made` is never negative.
    return toI32(toI64(this.made) - toI64(toI32(this.free.length)))
  }
}

/** Whether `buf` and `used` are a give-back `pool` can take: its own length, an extent inside it, and one lent. */
const bufferPoolTakesBack = (pool: BufferPool, buf: u8[], used: i32): boolean =>
  toI32(buf.length) === pool.size && used >= 0 && used <= pool.size && pool.lent() > 0
