/**
 * `nish/crypto/pki-roots-records` — the records the runtime's two readers of a
 * system certificate store answer, cut into certificates: `nishpki_store_read`
 * on Windows and `nishpki_trust_read` on macOS. A record is one byte for what
 * the store says about the certificate, 0 trusted or 1 denied, its length in
 * three big-endian bytes, and its DER.
 *
 * It is a module of its own, apart from the two `nish/crypto/pki-roots-host`
 * twins that call it, so that its bounds are tested on every host.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */

/** The most bytes the records fill: `NISHPKI_STORE_MAX` and `NISHPKI_TRUST_MAX` in `runtime/`. */
const PKI_ROOTS_RECORDS_MAX_BYTES: i32 = 16777216

/**
 * What a system's certificate store says: the DER of each certificate it
 * trusts for TLS and of each it denies. One may be in both lists, and the
 * caller lets the deny win.
 *
 * @internal
 */
export class PkiRootsStore {
  /** @internal */
  trusted: u8[][]
  /** @internal */
  denied: u8[][]

  /** @internal */
  constructor() {
    this.trusted = []
    this.denied = []
  }
}

/**
 * Cuts `buf[0 .. n)` into its records and adds each certificate's DER to the
 * list its first byte names. A record that runs past `n`, or one whose first
 * byte is neither 0 nor 1, ends the list: what follows it cannot be found.
 *
 * @internal
 * @param store where each certificate's DER goes
 * @param buf the bytes the runtime wrote
 * @param n how many of them it wrote
 */
export const pkiRootsRecords = (store: PkiRootsStore, buf: u8[], n: i32): void => {
  const end: i32 = n < toI32(buf.length) ? n : toI32(buf.length)
  let at: i32 = 0
  while (true) {
    // `at` stays under 2^25 (each step adds at most 2^24 + 4 and the records
    // are under 16 MiB), so `at + 4` and `from + len` cannot overflow.
    if (at < 0 || at > PKI_ROOTS_RECORDS_MAX_BYTES || at + 4 > toI32(buf.length)) {
      return
    }
    // The last byte is read first: once it is in range the three below it are proved.
    const b3: i32 = toI32(buf[at + 3])
    const b2: i32 = toI32(buf[at + 2])
    const b1: i32 = toI32(buf[at + 1])
    const kind: i32 = toI32(buf[at])
    const len: i32 = (b1 << 16) | (b2 << 8) | b3
    const from: i32 = at + 4
    // `from` past `end` is caught here too, so a header cut short is never kept.
    if (kind > 1 || len < 0 || len > PKI_ROOTS_RECORDS_MAX_BYTES || from + len > end) {
      return
    }
    // A loop, not `nish/bytes`: importing it would put its variable-time scan
    // kernels in std/crypto's IR (BYTES-2, docs/security/bytes.md). `der[i]`
    // is bounded by `der.length` and `buf[j]` by its own guard (which also
    // keeps `j++` under `buf.length`), so the copy adds no panic site.
    const der: u8[] = new Array<u8>(len)
    let j: i32 = from
    for (let i: i32 = 0; i < toI32(der.length); i++) {
      if (j < 0 || j >= toI32(buf.length)) {
        return
      }
      der[i] = buf[j]
      j++
    }
    if (kind === 1) {
      store.denied.push(der)
    } else {
      store.trusted.push(der)
    }
    at = from + len
  }
}
