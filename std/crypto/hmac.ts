/**
 * `nish/crypto/hmac` — HMAC as RFC 2104 defines it, over SHA-256, SHA-384 and
 * SHA-512.
 *
 *     H(K XOR opad, H(K XOR ipad, text))
 *
 * `K` is the key zero-padded to the hash's block size, or first hashed when it
 * is longer than a block (RFC 2104 §2); `ipad` is the byte 0x36 and `opad` the
 * byte 0x5c, repeated a block long. The key is absorbed into both hashers in
 * the constructor, so a `HmacSha256` is a keyed inner hash waiting for the
 * message and a keyed outer hash waiting for the inner digest.
 *
 *     import { HmacSha256, hmacSha256, hmacSha256Verify } from "nish/crypto/hmac";
 *
 *     const tag: u8[] = hmacSha256(key, message);
 *     const ok: boolean = hmacSha256Verify(key, message, received);
 *
 *     const mac = new HmacSha256(key);
 *     mac.update(record, off, len);
 *     const tag2: u8[] = mac.digest();
 *
 * A `digest` ends the computation. For `HmacSha256`, a later `update` answers
 * `false` and absorbs nothing, a second `digest` answers an empty array, a
 * second `digestInto` answers `false`, and a window outside its buffer answers
 * `false` with nothing absorbed or written. `HmacSha384` and `HmacSha512`
 * answer the same way, `digest` an empty array once the tag is taken, and so
 * do the scratch classes' `begin`, `update` and `finishInto`: each answers
 * `false` where it once panicked, and its `try` twin is the same answer. The
 * only branch on the key is on its length, which HMAC does not keep secret; a
 * received tag is compared with `timingSafeEqual`, never `===`.
 *
 * **What the key reaches is wiped** (CLAUDE.md, "Security"). The key block
 * is wiped once both hashers have absorbed it, and so is the hash
 * of a key longer than a block and the hasher that made it. `digest` wipes
 * the inner digest and both keyed hashers (chaining value, pending block and
 * message schedule) before it answers, so a finished `HmacSha256` holds
 * nothing of the key. The wipes are `wipe`'s volatile stores, which `-O2`
 * keeps (`tests/wipes/crypto.js`, "crypto_hmac crypto_hkdf: the wipes survive -O2").
 * What no wipe here reaches is the caller's own key array, and an
 * `HmacSha256` that is keyed and then dropped without a `digest` keeps its
 * keyed hashers (docs/security/crypto-k1.md, K1-7).
 *
 * A caller that holds its key as a `Secret<u8[]>` (`nish:secret`) MACs with
 * `hmacSha256Secret`, `hmacSha384Secret` or `hmacSha512Secret`, which read the
 * key only inside `exposeWith`; the tag they answer is public and plain.
 *
 * `HmacSha256Scratch` and `HmacSha384Scratch` are the same computation in
 * hashers the caller allocates once: `begin` keys them again in place and
 * `finishInto` writes the tag into the caller's array, so a loop of them
 * stores nothing of its own and an arena scope around it releases all it
 * allocated (see "Caller-owned scratch" below).
 *
 * `HmacKey` keys a `Secret<u8[]>` once, for a key MACed with many times (a
 * JWT verifier's HS key): it keeps the inner and outer midstates (RFC 2104
 * §4) as a `Secret<u64[]>`, and `hmacKeyedVerify` / `hmacKeyedInto` copy them
 * into the key's own hashers per message instead of absorbing the key again.
 * Each call wipes the copy, the hashers and the inner digest before it
 * answers; `HmacKey.wipe()` zeroes the pads (see "A key held keyed" below).
 *
 * `pbkdf2HmacSha256` is PBKDF2 with HMAC-SHA-256 (RFC 8018 §5.2), the key
 * derivation SCRAM-SHA-256 runs over a password: the password goes in as a
 * `Secret<u8[]>` and the derived key comes out as one, and every U_j and T_i
 * is wiped before it answers (see "PBKDF2" below).
 *
 * Written from RFC 2104 and RFC 8018, not ported from another implementation.
 */
import { SHA256_BLOCK, SHA256_SIZE, Sha256 } from "nish/crypto/sha256"
import { SHA384_SIZE, SHA512_BLOCK, SHA512_SIZE, Sha384, Sha512 } from "nish/crypto/sha512"
import { ditEnter, ditLeave, timingSafeEqual, timingSafeEqualAt } from "nish/crypto/ct"
import { Secret, expose, exposeWith, secret, wipe } from "nish:secret"

/** RFC 2104 §2's `ipad`, the byte XORed into the key for the inner hash. */
const HMAC_IPAD: i32 = 0x36

/** RFC 2104 §2's `opad`, the byte XORed into the key for the outer hash. */
const HMAC_OPAD: i32 = 0x5c

/** A typed zero for the offsets below: a bare literal is an `f64` under `--number-mode f64`. */
const HMAC_FROM: i32 = 0

/**
 * `key[off .. off + len) XOR pad` over a whole block, `out`, with the key
 * already no longer than the block: the key's bytes XOR `pad`, then `pad`
 * alone where the zero padding of RFC 2104 §2 step (1) would be.
 */
const hmacPadInto = (out: u8[], key: u8[], off: i32, len: i32, pad: i32): void => {
  const padByte: u8 = toU8(pad)
  const outLength: i32 = toI32(out.length)
  const keyLength: i32 = toI32(key.length)
  // Bounded by both lengths, so both indices are proved in range.
  let i: i32 = 0
  let p: i32 = off
  while (i < len && i < outLength && p >= 0 && p < keyLength) {
    out[i] = key[p] ^ padByte
    i += 1
    p += 1
  }
  while (i < outLength) {
    out[i] = padByte
    i += 1
  }
}

/**
 * Zeroes everything `h` holds of the key and the message it was fed: its hash
 * value, its pending block and its message schedule, with `wipe`'s volatile
 * stores, which no optimiser removes however dead the hasher is about to be.
 * The hasher is left finished, so that feeding it before it is started again
 * answers `false` and absorbs nothing, as feeding a spent one always has.
 */
const hmacWipeSha256 = (h: Sha256): void => {
  wipe(h.state)
  wipe(h.block)
  wipe(h.schedule)
  h.fill = 0
  h.total = 0
  h.finished = true
}

/** `hmacWipeSha256` for SHA-384. */
const hmacWipeSha384 = (h: Sha384): void => {
  wipe(h.engine.state)
  wipe(h.engine.block)
  wipe(h.engine.schedule)
  h.engine.filled = 0
  h.engine.count = toU64(0)
  h.engine.finished = true
}

/** `hmacWipeSha256` for SHA-512. */
const hmacWipeSha512 = (h: Sha512): void => {
  wipe(h.engine.state)
  wipe(h.engine.block)
  wipe(h.engine.schedule)
  h.engine.filled = 0
  h.engine.count = toU64(0)
  h.engine.finished = true
}

/** Whether `[off, off + len)` is a window inside an array of `length` elements. */
const hmacWindowFits = (length: i32, off: i32, len: i32): boolean =>
  off >= 0 && len >= 0 && length >= 0 && off <= length - len

/**
 * Keys `inner` with `k XOR ipad` and `outer` with `k XOR opad`, `k` no longer
 * than SHA-256's block, in one block that is rewritten between the two and
 * wiped once both have absorbed it.
 */
const hmacPadsSha256 = (inner: Sha256, outer: Sha256, k: u8[]): void => {
  const pad: u8[] = new Array<u8>(SHA256_BLOCK)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_IPAD)
  inner.absorbWhole(pad)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_OPAD)
  outer.absorbWhole(pad)
  wipe(pad)
}

/**
 * Keys `inner` and `outer` with `key` as RFC 2104 §2 says: a key longer than
 * the block is replaced by its hash, in a hasher of its own, and that hash
 * and that hasher are wiped once the key blocks are absorbed.
 */
const hmacKeySha256 = (inner: Sha256, outer: Sha256, key: u8[]): void => {
  if (toI32(key.length) <= SHA256_BLOCK) {
    hmacPadsSha256(inner, outer, key)
    return
  }
  const hasher = new Sha256()
  hasher.absorbWhole(key)
  const hashed: u8[] = hasher.digest()
  hmacWipeSha256(hasher)
  hmacPadsSha256(inner, outer, hashed)
  wipe(hashed)
}

/** `hmacPadsSha256` for SHA-384's 128-byte block. */
const hmacPadsSha384 = (inner: Sha384, outer: Sha384, k: u8[]): void => {
  const pad: u8[] = new Array<u8>(SHA512_BLOCK)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_IPAD)
  inner.engine.absorbWhole(pad)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_OPAD)
  outer.engine.absorbWhole(pad)
  wipe(pad)
}

/**
 * Keys `inner` and `outer` with `key` as RFC 2104 §2 says: a key longer than
 * the block is replaced by its hash, in a hasher of its own, and that hash
 * and that hasher are wiped once the key blocks are absorbed.
 */
const hmacKeySha384 = (inner: Sha384, outer: Sha384, key: u8[]): void => {
  if (toI32(key.length) <= SHA512_BLOCK) {
    hmacPadsSha384(inner, outer, key)
    return
  }
  const hasher = new Sha384()
  hasher.engine.absorbWhole(key)
  const hashed: u8[] = hasher.digest()
  hmacWipeSha384(hasher)
  hmacPadsSha384(inner, outer, hashed)
  wipe(hashed)
}

/** `hmacPadsSha256` for SHA-512's 128-byte block. */
const hmacPadsSha512 = (inner: Sha512, outer: Sha512, k: u8[]): void => {
  const pad: u8[] = new Array<u8>(SHA512_BLOCK)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_IPAD)
  inner.engine.absorbWhole(pad)
  hmacPadInto(pad, k, HMAC_FROM, toI32(k.length), HMAC_OPAD)
  outer.engine.absorbWhole(pad)
  wipe(pad)
}

/**
 * Keys `inner` and `outer` with `key` as RFC 2104 §2 says: a key longer than
 * the block is replaced by its hash, in a hasher of its own, and that hash
 * and that hasher are wiped once the key blocks are absorbed.
 */
const hmacKeySha512 = (inner: Sha512, outer: Sha512, key: u8[]): void => {
  if (toI32(key.length) <= SHA512_BLOCK) {
    hmacPadsSha512(inner, outer, key)
    return
  }
  const hasher = new Sha512()
  hasher.engine.absorbWhole(key)
  const hashed: u8[] = hasher.digest()
  hmacWipeSha512(hasher)
  hmacPadsSha512(inner, outer, hashed)
  wipe(hashed)
}

/**
 * HMAC-SHA-256 in progress (RFC 2104 with RFC 4231's SHA-256): feed the
 * message with `update`, as many windows as it takes, and take the 32-byte
 * tag with `digest`.
 */
export class HmacSha256 {
  /** H(K XOR ipad, …), fed the key block in the constructor and the message after. */
  inner: Sha256
  /** H(K XOR opad, …), fed the key block in the constructor and the inner digest last. */
  outer: Sha256
  /**
   * Where `digestInto` puts the inner digest on its way into `outer`, so that
   * it allocates nothing; zero except during that call, which wipes it.
   */
  innerDigest: u8[]

  /**
   * Keys the computation. A key longer than 64 bytes is replaced by its
   * SHA-256 (RFC 2104 §2), which is wiped once used (`hmacKeySha256`).
   *
   * Besides the two hashers it allocates the 32-byte `innerDigest` buffer
   * that every `digest` and `digestInto` reuses.
   *
   * @param key The secret key; it is read, not kept, and the caller still
   *   wipes it.
   */
  constructor(key: u8[]) {
    this.inner = new Sha256()
    this.outer = new Sha256()
    this.innerDigest = new Array<u8>(SHA256_SIZE)
    const entered: boolean = ditEnter()
    hmacKeySha256(this.inner, this.outer, key)
    ditLeave(entered)
  }

  /**
   * Absorbs `data[off .. off + len)`. A window outside `data`, or any window
   * once the tag is taken, absorbs nothing and answers `false`, as
   * `Sha256.update` does: check it, since a tag over the wrong bytes looks
   * exactly like a tag over the right ones.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  update(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.update(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * The same answer as `update`, kept for the callers written when `update`
   * had none: a window outside `data`, or any window once the tag is taken,
   * absorbs nothing and answers `false`.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  tryUpdate(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.tryUpdate(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * `update` of all of `data`, past the tag test, for a caller that made this
   * computation itself and has not taken its tag (the HKDF expansion). The
   * whole array is the window, so there is no window to get wrong.
   *
   * @internal Called by `nish/crypto/hkdf`.
   */
  absorbWhole(data: u8[]): void {
    const entered: boolean = ditEnter()
    this.inner.absorbWhole(data)
    ditLeave(entered)
  }

  /**
   * Ends the computation and wipes both hashers and the inner digest. The tag
   * is the one allocation. A second `digest` or `digestInto` answers no tag:
   * the hashers are wiped, and what they would answer matches nothing.
   *
   * @returns A fresh 32-byte tag, which the caller owns; an empty array once
   *   the tag is taken.
   */
  digest(): u8[] {
    const tag: u8[] = new Array<u8>(SHA256_SIZE)
    if (!this.checkedTagInto(tag, HMAC_FROM)) {
      return new Array<u8>(0)
    }
    return tag
  }

  /**
   * Writes the 32-byte tag at `out[at .. at + 32)`, ends the computation and
   * wipes both hashers and the inner digest, with nothing allocated. A window
   * outside `out` answers `false` with nothing written and the computation
   * left as it was, rather than writing the part of the tag that fits. A
   * second `digest` or `digestInto` writes nothing and answers `false`.
   *
   * @param out The caller's array the tag is written into.
   * @param at Where the 32 tag bytes start in `out`.
   * @returns `true` once the tag is written; `false`, with `out` untouched,
   *   for a window outside `out` or once the tag is taken.
   */
  digestInto(out: u8[], at: i32): boolean {
    if (!hmacWindowFits(toI32(out.length), at, SHA256_SIZE)) {
      return false
    }
    return this.checkedTagInto(out, at)
  }

  /**
   * `tagInto` with the inner digest absorbed by the outer hasher's `update`,
   * which answers `false` on a computation whose tag is already taken: then
   * nothing is written to `out`.
   *
   * @param out The array the tag is written into, with 32 bytes free at `at`.
   * @param at Where the 32 tag bytes start in `out`.
   * @returns Whether the tag was written: `false` once it is taken.
   */
  private checkedTagInto(out: u8[], at: i32): boolean {
    const entered: boolean = ditEnter()
    const written: boolean = this.checkedTagBody(out, at)
    ditLeave(entered)
    return written
  }

  /** `checkedTagInto`, for it to run with data-independent timing on. */
  private checkedTagBody(out: u8[], at: i32): boolean {
    this.inner.digestInto(this.innerDigest, HMAC_FROM)
    const fresh: boolean = this.outer.update(this.innerDigest, HMAC_FROM, SHA256_SIZE)
    wipe(this.innerDigest)
    if (!fresh) {
      return false
    }
    this.outer.digestInto(out, at)
    hmacWipeSha256(this.inner)
    hmacWipeSha256(this.outer)
    return true
  }

  /**
   * @internal `digestInto` past its tests, for `digest`, `hmacSha256` and
   * `hkdfExpandSha256`, each on a computation whose tag it has not taken and
   * with 32 bytes free at `at`. The hashers' `digestInto` re-test the window
   * and write nothing outside it.
   *
   * @param out The array the tag is written into, with 32 bytes free at `at`.
   * @param at Where the 32 tag bytes start in `out`.
   */
  tagInto(out: u8[], at: i32): void {
    const entered: boolean = ditEnter()
    this.inner.digestInto(this.innerDigest, HMAC_FROM)
    // The whole buffer is the window, so no window can fall outside it and be
    // absorbed as nothing. LTO folds `absorbWhole`'s long-array branch away:
    // crypto-sha256, -hmac-sha256 and -hkdf-sha256 counted the same as the
    // windowed absorb this replaced.
    this.outer.absorbWhole(this.innerDigest)
    wipe(this.innerDigest)
    this.outer.digestInto(out, at)
    hmacWipeSha256(this.inner)
    hmacWipeSha256(this.outer)
    ditLeave(entered)
  }
}

/**
 * HMAC-SHA-384 in progress (RFC 2104 with RFC 4231's SHA-384), with
 * `HmacSha256`'s methods. The block is SHA-384's 128 bytes and the tag 48.
 */
export class HmacSha384 {
  /** H(K XOR ipad, …), fed the key block in the constructor and the message after. */
  inner: Sha384
  /** H(K XOR opad, …), fed the key block in the constructor and the inner digest last. */
  outer: Sha384

  /**
   * Keys the computation. A key longer than 128 bytes is replaced by its
   * SHA-384 (RFC 2104 §2).
   *
   * @param key The secret key; it is read, not kept, and the caller still
   *   wipes it.
   */
  constructor(key: u8[]) {
    this.inner = new Sha384()
    this.outer = new Sha384()
    const entered: boolean = ditEnter()
    hmacKeySha384(this.inner, this.outer, key)
    ditLeave(entered)
  }

  /**
   * Absorbs `data[off .. off + len)`. A window outside `data`, or any window
   * once the tag is taken, absorbs nothing and answers `false`, as
   * `Sha384.update` does: check it, since a tag over the wrong bytes looks
   * exactly like a tag over the right ones.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  update(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.update(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * The same answer as `update`, kept for the callers written when `update`
   * had none: a window outside `data`, or any window once the tag is taken,
   * absorbs nothing and answers `false`.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  tryUpdate(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.tryUpdate(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * `update` of all of `data`, past the tag test, for a caller that made this
   * computation itself and has not taken its tag (the HKDF expansion). The
   * whole array is the window, so there is no window to get wrong.
   *
   * @internal Called by `nish/crypto/hkdf`.
   */
  absorbWhole(data: u8[]): void {
    const entered: boolean = ditEnter()
    this.inner.engine.absorbWhole(data)
    ditLeave(entered)
  }

  /**
   * Ends the computation and wipes both hashers. A second `digest` answers no
   * tag: the hashers are wiped, and what they would answer matches nothing.
   *
   * @returns A fresh 48-byte tag, which the caller owns; an empty array once
   *   the tag is taken.
   */
  digest(): u8[] {
    const entered: boolean = ditEnter()
    const out: u8[] = this.digestBody()
    ditLeave(entered)
    return out
  }

  /** `digest`, for it to run with data-independent timing on. */
  private digestBody(): u8[] {
    const innerDigest: u8[] = this.inner.digest()
    // `false` once the tag is taken: the wiped outer hasher is finished.
    const fresh: boolean = this.outer.update(innerDigest, HMAC_FROM, SHA384_SIZE)
    wipe(innerDigest)
    if (!fresh) {
      return new Array<u8>(0)
    }
    const tag: u8[] = this.outer.digest()
    hmacWipeSha384(this.inner)
    hmacWipeSha384(this.outer)
    return tag
  }

  /**
   * @internal `digest` past its test, for `digest`, `hmacSha384` and the HKDF
   * expansion, each on a computation whose tag it has not taken.
   *
   * @returns A fresh 48-byte tag, which the caller owns.
   */
  tag(): u8[] {
    const entered: boolean = ditEnter()
    const innerDigest: u8[] = this.inner.digest()
    this.outer.engine.absorbWhole(innerDigest)
    wipe(innerDigest)
    const tag: u8[] = this.outer.digest()
    hmacWipeSha384(this.inner)
    hmacWipeSha384(this.outer)
    ditLeave(entered)
    return tag
  }
}

/**
 * HMAC-SHA-512 in progress (RFC 2104 with RFC 4231's SHA-512), with
 * `HmacSha256`'s methods. The block is SHA-512's 128 bytes and the tag 64.
 */
export class HmacSha512 {
  /** H(K XOR ipad, …), fed the key block in the constructor and the message after. */
  inner: Sha512
  /** H(K XOR opad, …), fed the key block in the constructor and the inner digest last. */
  outer: Sha512

  /**
   * Keys the computation. A key longer than 128 bytes is replaced by its
   * SHA-512 (RFC 2104 §2).
   *
   * @param key The secret key; it is read, not kept, and the caller still
   *   wipes it.
   */
  constructor(key: u8[]) {
    this.inner = new Sha512()
    this.outer = new Sha512()
    const entered: boolean = ditEnter()
    hmacKeySha512(this.inner, this.outer, key)
    ditLeave(entered)
  }

  /**
   * Absorbs `data[off .. off + len)`. A window outside `data`, or any window
   * once the tag is taken, absorbs nothing and answers `false`, as
   * `Sha512.update` does: check it, since a tag over the wrong bytes looks
   * exactly like a tag over the right ones.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  update(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.update(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * The same answer as `update`, kept for the callers written when `update`
   * had none: a window outside `data`, or any window once the tag is taken,
   * absorbs nothing and answers `false`.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation whose tag is
   *   taken.
   */
  tryUpdate(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.tryUpdate(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * Ends the computation and wipes both hashers. A second `digest` answers no
   * tag: the hashers are wiped, and what they would answer matches nothing.
   *
   * @returns A fresh 64-byte tag, which the caller owns; an empty array once
   *   the tag is taken.
   */
  digest(): u8[] {
    const entered: boolean = ditEnter()
    const out: u8[] = this.digestBody()
    ditLeave(entered)
    return out
  }

  /** `digest`, for it to run with data-independent timing on. */
  private digestBody(): u8[] {
    const innerDigest: u8[] = this.inner.digest()
    // `false` once the tag is taken: the wiped outer hasher is finished.
    const fresh: boolean = this.outer.update(innerDigest, HMAC_FROM, SHA512_SIZE)
    wipe(innerDigest)
    if (!fresh) {
      return new Array<u8>(0)
    }
    const tag: u8[] = this.outer.digest()
    hmacWipeSha512(this.inner)
    hmacWipeSha512(this.outer)
    return tag
  }

  /**
   * @internal `digest` past its test, for `digest`, `hmacSha512` and the HKDF
   * expansion, each on a computation whose tag it has not taken.
   *
   * @returns A fresh 64-byte tag, which the caller owns.
   */
  tag(): u8[] {
    const entered: boolean = ditEnter()
    const innerDigest: u8[] = this.inner.digest()
    this.outer.engine.absorbWhole(innerDigest)
    wipe(innerDigest)
    const tag: u8[] = this.outer.digest()
    hmacWipeSha512(this.inner)
    hmacWipeSha512(this.outer)
    ditLeave(entered)
    return tag
  }
}

/**
 * The HMAC-SHA-256 of all of `data` under `key`, as a fresh 32-byte array.
 *
 * `data` longer than 2^31 - 1 bytes (possible under `--number-mode f64`) is
 * MACed whole, as `sha256` hashes it, never cut to a prefix: a tag that
 * verified every message sharing a prefix would be a forgery. A key that long
 * is hashed whole in the constructor for the same reason.
 *
 * @param key The secret key; it is read, not kept.
 * @param data The whole message.
 * @returns A fresh 32-byte tag, which the caller owns.
 */
export const hmacSha256 = (key: u8[], data: u8[]): u8[] => {
  const entered: boolean = ditEnter()
  const mac = new HmacSha256(key)
  mac.inner.absorbWhole(data)
  const tag: u8[] = new Array<u8>(SHA256_SIZE)
  mac.tagInto(tag, HMAC_FROM)
  ditLeave(entered)
  return tag
}

/**
 * The HMAC-SHA-384 of all of `data` under `key`, as a fresh 48-byte array.
 * `data` longer than 2^31 - 1 bytes is MACed whole, as in `hmacSha256`.
 *
 * @param key The secret key; it is read, not kept.
 * @param data The whole message.
 * @returns A fresh 48-byte tag, which the caller owns.
 */
export const hmacSha384 = (key: u8[], data: u8[]): u8[] => {
  const entered: boolean = ditEnter()
  const mac = new HmacSha384(key)
  mac.inner.engine.absorbWhole(data)
  const tag: u8[] = mac.tag()
  ditLeave(entered)
  return tag
}

/**
 * The HMAC-SHA-512 of all of `data` under `key`, as a fresh 64-byte array.
 * `data` longer than 2^31 - 1 bytes is MACed whole, as in `hmacSha256`.
 *
 * @param key The secret key; it is read, not kept.
 * @param data The whole message.
 * @returns A fresh 64-byte tag, which the caller owns.
 */
export const hmacSha512 = (key: u8[], data: u8[]): u8[] => {
  const entered: boolean = ditEnter()
  const mac = new HmacSha512(key)
  mac.inner.engine.absorbWhole(data)
  const tag: u8[] = mac.tag()
  ditLeave(entered)
  return tag
}

/**
 * `hmacSha256` under a key held as a `Secret`, read only inside `exposeWith`.
 * The tag is public, so it is answered plain; the caller still wipes the key.
 *
 * @param key The secret key; the caller still owns and wipes it.
 * @param data The whole message.
 * @returns A fresh 32-byte tag, plain because a tag is public.
 */
export const hmacSha256Secret = (key: Secret<u8[]>, data: u8[]): u8[] => exposeWith(key, data, hmacSha256)

/**
 * `hmacSha384` under a key held as a `Secret`, as `hmacSha256Secret` is.
 *
 * @param key The secret key; the caller still owns and wipes it.
 * @param data The whole message.
 * @returns A fresh 48-byte tag, plain because a tag is public.
 */
export const hmacSha384Secret = (key: Secret<u8[]>, data: u8[]): u8[] => exposeWith(key, data, hmacSha384)

/**
 * `hmacSha512` under a key held as a `Secret`, as `hmacSha256Secret` is.
 *
 * @param key The secret key; the caller still owns and wipes it.
 * @param data The whole message.
 * @returns A fresh 64-byte tag, plain because a tag is public.
 */
export const hmacSha512Secret = (key: Secret<u8[]>, data: u8[]): u8[] => exposeWith(key, data, hmacSha512)

/**
 * Whether `tag` is the HMAC-SHA-256 of `data` under `key`, compared by
 * `timingSafeEqual`. A tag that is not 32 bytes answers `false` without a
 * byte compare, since its length is public; one that is is compared in full,
 * so the time taken does not say how many leading bytes were right.
 *
 * @param key The secret key.
 * @param data The whole message the tag claims to cover.
 * @param tag The tag to check, as received.
 * @returns `true` only if `tag` is the full, correct tag.
 */
export const hmacSha256Verify = (key: u8[], data: u8[], tag: u8[]): boolean =>
  timingSafeEqual(hmacSha256(key, data), tag)

/**
 * Whether `tag` is the HMAC-SHA-384 of `data` under `key`, compared as
 * `hmacSha256Verify` does.
 *
 * @param key The secret key.
 * @param data The whole message the tag claims to cover.
 * @param tag The tag to check, as received.
 * @returns `true` only if `tag` is the full, correct tag.
 */
export const hmacSha384Verify = (key: u8[], data: u8[], tag: u8[]): boolean =>
  timingSafeEqual(hmacSha384(key, data), tag)

/**
 * Whether `tag` is the HMAC-SHA-512 of `data` under `key`, compared as
 * `hmacSha256Verify` does.
 *
 * @param key The secret key.
 * @param data The whole message the tag claims to cover.
 * @param tag The tag to check, as received.
 * @returns `true` only if `tag` is the full, correct tag.
 */
export const hmacSha512Verify = (key: u8[], data: u8[], tag: u8[]): boolean =>
  timingSafeEqual(hmacSha512(key, data), tag)

// ---- Caller-owned scratch --------------------------------------------------
//
// `HmacSha256` makes its two hashers in its constructor, and the one-shot
// functions above make an `HmacSha256` and a fresh tag on every call, so all
// of them store allocations of their own: memory no automatic arena scope and
// no `using a = arena()` block may release around them (docs/LANGUAGE.md,
// "`using a = arena()`", NL2424). The scratch below is the same computation in
// hashers the caller allocates once and keeps: `begin` keys it again by
// rewriting their state in place, and `finishInto` writes the tag into the
// caller's array. What it allocates on the way — the two digests a hasher
// answers — dies with the call that made it, so a caller may run it a
// thousand times inside one arena scope and leave the arena where it was.

/**
 * Makes `to` the hasher `from` is — the same point in the same message, as
 * `Sha256.copy` makes it — in a hasher the caller already holds, so that
 * nothing is allocated. Copying from a hasher nothing has been fed starts `to`
 * again. It is here rather than beside `Sha256` because the scratch below and
 * the TLS transcript are what need it, and HMAC is the module both sit on.
 *
 * @param from The hasher to copy; it is not changed.
 * @param to The hasher overwritten with `from`'s position.
 */
export const hmacCopySha256 = (from: Sha256, to: Sha256): void => {
  const fromState: u32[] = from.state
  const toState: u32[] = to.state
  for (let i: i32 = 0; i < toI32(fromState.length) && i < toI32(toState.length); i += 1) {
    toState[i] = fromState[i]
  }
  const fromBlock: u8[] = from.block
  const toBlock: u8[] = to.block
  for (let i: i32 = 0; i < from.fill && i < toI32(fromBlock.length) && i < toI32(toBlock.length); i += 1) {
    toBlock[i] = fromBlock[i]
  }
  to.fill = from.fill
  to.total = from.total
  to.finished = from.finished
}

/**
 * `hmacCopySha256` for SHA-384: `to` made the hasher `from` is, in place.
 *
 * @param from The hasher to copy; it is not changed.
 * @param to The hasher overwritten with `from`'s position.
 */
export const hmacCopySha384 = (from: Sha384, to: Sha384): void => {
  const fromState: u64[] = from.engine.state
  const toState: u64[] = to.engine.state
  for (let i: i32 = 0; i < toI32(fromState.length) && i < toI32(toState.length); i += 1) {
    toState[i] = fromState[i]
  }
  const fromBlock: u8[] = from.engine.block
  const toBlock: u8[] = to.engine.block
  for (
    let i: i32 = 0;
    i < from.engine.filled && i < toI32(fromBlock.length) && i < toI32(toBlock.length);
    i += 1
  ) {
    toBlock[i] = fromBlock[i]
  }
  to.engine.filled = from.engine.filled
  to.engine.count = from.engine.count
  to.engine.finished = from.engine.finished
}

/**
 * HMAC-SHA-256 over hashers the caller owns: allocate one, then for each tag
 * `begin` with the key, `update` with the message, and `finishInto` the
 * caller's array. The tag is the one `hmacSha256` answers.
 *
 *     const mac = new HmacSha256Scratch();          // once, outside the loop
 *     mac.begin(key, 0, key.length);
 *     mac.update(message, 0, message.length);
 *     mac.finishInto(tag, 0);                       // 32 bytes at tag[0]
 *
 * The key block is wiped with `secureZero` once both hashers have absorbed
 * it, and so is every digest on the way; `wipe` zeroes the hashers too, for a
 * caller done with the key. A key, message or tag window outside its array
 * does nothing and answers `false`, and after a key window that does not fit,
 * `finishInto` answers `false` until a `begin` succeeds. `tryBegin`,
 * `tryUpdate` and `tryFinishInto` are the same answers under older names.
 */
export class HmacSha256Scratch {
  /** H(K XOR ipad, …): keyed by `begin`, fed the message by `update`. */
  inner: Sha256
  /** H(K XOR opad, …): keyed by `begin`, fed the inner digest by `finishInto`. */
  outer: Sha256
  /** A hasher nothing is ever fed: the initial hash value `begin` copies from. */
  private fresh: Sha256
  /** One key block XOR a pad, wiped as soon as it is absorbed. */
  private pad: u8[]
  /** The SHA-256 of a key longer than a block, which RFC 2104 §2 keys with instead; wiped once used. */
  private keyHash: u8[]

  /**
   * Allocates the hashers and buffers every tag reuses; `begin` keys them.
   */
  constructor() {
    this.inner = new Sha256()
    this.outer = new Sha256()
    this.fresh = new Sha256()
    this.pad = new Array<u8>(SHA256_BLOCK)
    this.keyHash = new Array<u8>(SHA256_SIZE)
    // Unkeyed until `begin`: `finishInto` refuses a finished outer hasher.
    this.outer.finished = true
  }

  /**
   * Keys a new computation with `key[off .. off + len)`, a key longer than 64
   * bytes by its SHA-256 (RFC 2104 §2). A key window outside `key` keys
   * nothing and answers `false`, after which `finishInto` writes no tag until
   * a `begin` succeeds.
   *
   * @param key The buffer holding the key; it is read, not kept.
   * @param off Where the key starts in `key`.
   * @param len The key's length in bytes.
   * @returns `true` once the hashers are keyed; `false` for a key window
   *   outside `key`.
   */
  begin(key: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const out: boolean = this.beginBody(key, off, len)
    ditLeave(entered)
    return out
  }

  /** `begin`, for it to run with data-independent timing on. */
  private beginBody(key: u8[], off: i32, len: i32): boolean {
    if (!hmacWindowFits(toI32(key.length), off, len)) {
      // A finished outer hasher is what `finishInto` refuses: no tag until a
      // `begin` succeeds.
      this.outer.finished = true
      return false
    }
    if (len <= SHA256_BLOCK) {
      if (!this.keyBlocks(key, off, len)) {
        this.outer.finished = true
        return false
      }
      return true
    }
    hmacCopySha256(this.fresh, this.inner)
    if (!this.inner.tryUpdate(key, off, len)) {
      this.outer.finished = true
      return false
    }
    const digest: u8[] = this.inner.digest()
    for (let i: i32 = 0; i < toI32(digest.length) && i < toI32(this.keyHash.length); i += 1) {
      this.keyHash[i] = digest[i]
    }
    secureZero(digest)
    const keyed: boolean = this.keyBlocks(this.keyHash, HMAC_FROM, SHA256_SIZE)
    secureZero(this.keyHash)
    if (!keyed) {
      this.outer.finished = true
      return false
    }
    return true
  }

  /**
   * The same answer as `begin`, kept for callers written against it: a key
   * window outside `key` keys nothing and answers `false`.
   *
   * @param key The buffer holding the key; it is read, not kept.
   * @param off Where the key starts in `key`.
   * @param len The key's length in bytes.
   * @returns `true` once the hashers are keyed; `false` for a key window
   *   outside `key`.
   */
  tryBegin(key: u8[], off: i32, len: i32): boolean {
    return this.begin(key, off, len)
  }

  /**
   * Absorbs `key[off .. off + len)`, no longer than a block, XOR ipad into the
   * inner hasher and XOR opad into the outer one, each started again, and
   * wipes the block. A method of its own so that `begin` never keeps the
   * caller's key in a local it reassigns, which would make the key look
   * stored to the arena analysis. Answers whether both hashers took their
   * block, which a fresh hasher and a whole pad always do.
   */
  private keyBlocks(key: u8[], off: i32, len: i32): boolean {
    // Starting a hasher again copies only the live part of `fresh`, so the
    // last computation's block and schedule are wiped first (K1-7).
    hmacWipeSha256(this.inner)
    hmacWipeSha256(this.outer)
    hmacPadInto(this.pad, key, off, len, HMAC_IPAD)
    hmacCopySha256(this.fresh, this.inner)
    const inner: boolean = this.inner.tryUpdate(this.pad, HMAC_FROM, SHA256_BLOCK)
    hmacPadInto(this.pad, key, off, len, HMAC_OPAD)
    hmacCopySha256(this.fresh, this.outer)
    const outer: boolean = this.outer.tryUpdate(this.pad, HMAC_FROM, SHA256_BLOCK)
    secureZero(this.pad)
    return inner && outer
  }

  /**
   * Absorbs `data[off .. off + len)`; a window outside `data` absorbs
   * nothing and answers `false`, as `Sha256.update` does.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a finished computation.
   */
  update(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.update(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * `update` for a caller that handles a bad window, as `Sha256.tryUpdate`
   * does.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation already
   *   finished.
   */
  tryUpdate(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.tryUpdate(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * Writes the 32-byte tag at `out[at]` and ends the computation. It writes
   * nothing and answers `false` for a window outside `out`, or until a
   * `begin` keys the
   * hashers again after a tag, a `wipe` or a refused key window.
   *
   * @param out The caller's array the tag is written into.
   * @param at Where the 32 tag bytes start in `out`.
   * @returns `true` once the tag is written; `false`, with `out` untouched,
   *   when it is refused.
   */
  finishInto(out: u8[], at: i32): boolean {
    const entered: boolean = ditEnter()
    const written: boolean = this.finishBody(out, at)
    ditLeave(entered)
    return written
  }

  /** `finishInto`, for it to run with data-independent timing on. */
  private finishBody(out: u8[], at: i32): boolean {
    if (this.outer.finished || !hmacWindowFits(toI32(out.length), at, SHA256_SIZE)) {
      return false
    }
    const innerDigest: u8[] = this.inner.digest()
    const fed: boolean = this.outer.tryUpdate(innerDigest, HMAC_FROM, SHA256_SIZE)
    secureZero(innerDigest)
    if (!fed) {
      hmacWipeSha256(this.inner)
      hmacWipeSha256(this.outer)
      this.outer.finished = true
      return false
    }
    const tag: u8[] = this.outer.digest()
    let p: i32 = at
    for (
      let i: i32 = 0;
      i < SHA256_SIZE && i < toI32(tag.length) && p >= 0 && p < toI32(out.length);
      i += 1
    ) {
      out[p] = tag[i]
      p += 1
    }
    secureZero(tag)
    return true
  }

  /**
   * The same answer as `finishInto`, kept for callers written against it.
   *
   * @param out The caller's array the tag is written into.
   * @param at Where the tag bytes start in `out`.
   * @returns `true` once the tag is written; `false`, with `out` untouched,
   *   when it is refused.
   */
  tryFinishInto(out: u8[], at: i32): boolean {
    return this.finishInto(out, at)
  }

  /** Zeroes both keyed hashers, for a caller done with the key; `begin` starts again. */
  wipe(): void {
    hmacWipeSha256(this.inner)
    hmacWipeSha256(this.outer)
  }
}

/**
 * HMAC-SHA-384 over hashers the caller owns, with `HmacSha256Scratch`'s
 * methods. The block is 128 bytes and the tag 48.
 */
export class HmacSha384Scratch {
  /** H(K XOR ipad, …): keyed by `begin`, fed the message by `update`. */
  inner: Sha384
  /** H(K XOR opad, …): keyed by `begin`, fed the inner digest by `finishInto`. */
  outer: Sha384
  /** A hasher nothing is ever fed: the initial hash value `begin` copies from. */
  private fresh: Sha384
  /** One key block XOR a pad, wiped as soon as it is absorbed. */
  private pad: u8[]
  /** The SHA-384 of a key longer than a block; wiped once used. */
  private keyHash: u8[]

  /**
   * Allocates the hashers and buffers every tag reuses; `begin` keys them.
   */
  constructor() {
    this.inner = new Sha384()
    this.outer = new Sha384()
    this.fresh = new Sha384()
    this.pad = new Array<u8>(SHA512_BLOCK)
    this.keyHash = new Array<u8>(SHA384_SIZE)
    // Unkeyed until `begin`: `finishInto` refuses a finished outer hasher.
    this.outer.engine.finished = true
  }

  /**
   * Keys a new computation with `key[off .. off + len)`, a key longer than 128
   * bytes by its SHA-384 (RFC 2104 §2). A key window outside `key` keys
   * nothing and answers `false`, after which `finishInto` writes no tag until
   * a `begin` succeeds.
   *
   * @param key The buffer holding the key; it is read, not kept.
   * @param off Where the key starts in `key`.
   * @param len The key's length in bytes.
   * @returns `true` once the hashers are keyed; `false` for a key window
   *   outside `key`.
   */
  begin(key: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const out: boolean = this.beginBody(key, off, len)
    ditLeave(entered)
    return out
  }

  /** `begin`, for it to run with data-independent timing on. */
  private beginBody(key: u8[], off: i32, len: i32): boolean {
    if (!hmacWindowFits(toI32(key.length), off, len)) {
      // A finished outer hasher is what `finishInto` refuses: no tag until a
      // `begin` succeeds.
      this.outer.engine.finished = true
      return false
    }
    if (len <= SHA512_BLOCK) {
      if (!this.keyBlocks(key, off, len)) {
        this.outer.engine.finished = true
        return false
      }
      return true
    }
    hmacCopySha384(this.fresh, this.inner)
    if (!this.inner.tryUpdate(key, off, len)) {
      this.outer.engine.finished = true
      return false
    }
    const digest: u8[] = this.inner.digest()
    for (let i: i32 = 0; i < toI32(digest.length) && i < toI32(this.keyHash.length); i += 1) {
      this.keyHash[i] = digest[i]
    }
    secureZero(digest)
    const keyed: boolean = this.keyBlocks(this.keyHash, HMAC_FROM, SHA384_SIZE)
    secureZero(this.keyHash)
    if (!keyed) {
      this.outer.engine.finished = true
      return false
    }
    return true
  }

  /**
   * The same answer as `begin`, kept for callers written against it: a key
   * window outside `key` keys nothing and answers `false`.
   *
   * @param key The buffer holding the key; it is read, not kept.
   * @param off Where the key starts in `key`.
   * @param len The key's length in bytes.
   * @returns `true` once the hashers are keyed; `false` for a key window
   *   outside `key`.
   */
  tryBegin(key: u8[], off: i32, len: i32): boolean {
    return this.begin(key, off, len)
  }

  /**
   * Absorbs `key[off .. off + len)`, no longer than a block, XOR ipad into the
   * inner hasher and XOR opad into the outer one, each started again, and
   * wipes the block. A method of its own so that `begin` never keeps the
   * caller's key in a local it reassigns, which would make the key look
   * stored to the arena analysis. Answers whether both hashers took their
   * block, which a fresh hasher and a whole pad always do.
   */
  private keyBlocks(key: u8[], off: i32, len: i32): boolean {
    // Starting a hasher again copies only the live part of `fresh`, so the
    // last computation's block and schedule are wiped first (K1-7).
    hmacWipeSha384(this.inner)
    hmacWipeSha384(this.outer)
    hmacPadInto(this.pad, key, off, len, HMAC_IPAD)
    hmacCopySha384(this.fresh, this.inner)
    const inner: boolean = this.inner.tryUpdate(this.pad, HMAC_FROM, SHA512_BLOCK)
    hmacPadInto(this.pad, key, off, len, HMAC_OPAD)
    hmacCopySha384(this.fresh, this.outer)
    const outer: boolean = this.outer.tryUpdate(this.pad, HMAC_FROM, SHA512_BLOCK)
    secureZero(this.pad)
    return inner && outer
  }

  /**
   * Absorbs `data[off .. off + len)`; a window outside `data` absorbs
   * nothing and answers `false`, as `Sha384.update` does.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a finished computation.
   */
  update(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.update(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * `update` for a caller that handles a bad window, as `Sha384.tryUpdate`
   * does.
   *
   * @param data The buffer holding the window; it is read, not kept.
   * @param off Where the window starts in `data`.
   * @param len How many bytes to absorb; 0 absorbs nothing.
   * @returns `true` once the window is absorbed; `false`, with nothing
   *   absorbed, for a window outside `data` or a computation already
   *   finished.
   */
  tryUpdate(data: u8[], off: i32, len: i32): boolean {
    const entered: boolean = ditEnter()
    const fed: boolean = this.inner.tryUpdate(data, off, len)
    ditLeave(entered)
    return fed
  }

  /**
   * Writes the 48-byte tag at `out[at]` and ends the computation. It writes
   * nothing and answers `false` for a window outside `out`, or until a
   * `begin` keys the
   * hashers again after a tag, a `wipe` or a refused key window.
   *
   * @param out The caller's array the tag is written into.
   * @param at Where the 48 tag bytes start in `out`.
   * @returns `true` once the tag is written; `false`, with `out` untouched,
   *   when it is refused.
   */
  finishInto(out: u8[], at: i32): boolean {
    const entered: boolean = ditEnter()
    const written: boolean = this.finishBody(out, at)
    ditLeave(entered)
    return written
  }

  /** `finishInto`, for it to run with data-independent timing on. */
  private finishBody(out: u8[], at: i32): boolean {
    if (this.outer.engine.finished || !hmacWindowFits(toI32(out.length), at, SHA384_SIZE)) {
      return false
    }
    const innerDigest: u8[] = this.inner.digest()
    const fed: boolean = this.outer.tryUpdate(innerDigest, HMAC_FROM, SHA384_SIZE)
    secureZero(innerDigest)
    if (!fed) {
      hmacWipeSha384(this.inner)
      hmacWipeSha384(this.outer)
      this.outer.engine.finished = true
      return false
    }
    const tag: u8[] = this.outer.digest()
    let p: i32 = at
    for (
      let i: i32 = 0;
      i < SHA384_SIZE && i < toI32(tag.length) && p >= 0 && p < toI32(out.length);
      i += 1
    ) {
      out[p] = tag[i]
      p += 1
    }
    secureZero(tag)
    return true
  }

  /**
   * The same answer as `finishInto`, kept for callers written against it.
   *
   * @param out The caller's array the tag is written into.
   * @param at Where the tag bytes start in `out`.
   * @returns `true` once the tag is written; `false`, with `out` untouched,
   *   when it is refused.
   */
  tryFinishInto(out: u8[], at: i32): boolean {
    return this.finishInto(out, at)
  }

  /** Zeroes both keyed hashers, for a caller done with the key; `begin` starts again. */
  wipe(): void {
    hmacWipeSha384(this.inner)
    hmacWipeSha384(this.outer)
  }
}

// ---- PBKDF2 ----------------------------------------------------------------
//
// PBKDF2 with HMAC-SHA-256 as its PRF (RFC 8018 §5.2), the key derivation
// SCRAM-SHA-256 (RFC 7677, RFC 5802 §3 "Hi") runs over a password. The
// password keys an inner and an outer hasher once; every U_j after that is
// two compressions in a working hasher copied from them, so a count of 4096
// costs 4096 HMACs and never keys one again.

/** What `pbkdf2HmacSha256` passes through `exposeWith`, which carries one argument. */
interface Pbkdf2Request {
  /** The salt, public: SCRAM's server sends it. */
  salt: u8[]
  /** The iteration count `c`, at least 1. */
  iterations: i32
  /** The derived key's length `dkLen` in bytes, at least 1. */
  length: i32
}

/** The length of INT(i), the big-endian block index after the salt; typed, as `HMAC_FROM` is. */
const PBKDF2_INDEX: i32 = 4

/**
 * Ends the HMAC `work` holds, keyed as `keyedOuter` is on the outer side, and
 * writes its 32-byte tag into `out`. Both digests `work` answers are wiped
 * here, so they die with this call and its arena scope.
 */
const pbkdf2Finish = (keyedOuter: Sha256, work: Sha256, out: u8[]): void => {
  const innerDigest: u8[] = work.digest()
  hmacCopySha256(keyedOuter, work)
  work.update(innerDigest, HMAC_FROM, SHA256_SIZE)
  wipe(innerDigest)
  const tag: u8[] = work.digest()
  for (let i: i32 = 0; i < SHA256_SIZE && i < toI32(tag.length) && i < toI32(out.length); i += 1) {
    out[i] = tag[i]
  }
  wipe(tag)
}

/** `pbkdf2HmacSha256` on the exposed password. */
const pbkdf2HmacSha256Exposed = (password: u8[], request: Pbkdf2Request): u8[] | null => {
  const salt: u8[] = request.salt
  const iterations: i32 = request.iterations
  const length: i32 = request.length
  // Before any `toI32`, which would saturate under `--number-mode f64`.
  if (password.length > 2147483647 || salt.length > 2147483647) {
    return null
  }
  if (iterations < 1 || length < 1) {
    return null
  }
  const keyedInner = new Sha256()
  const keyedOuter = new Sha256()
  hmacKeySha256(keyedInner, keyedOuter, password)
  const work = new Sha256()
  const u: u8[] = new Array<u8>(SHA256_SIZE)
  const t: u8[] = new Array<u8>(SHA256_SIZE)
  const index: u8[] = new Array<u8>(PBKDF2_INDEX)
  const dk: u8[] = new Array<u8>(length)
  // dkLen is an i32, so it never reaches RFC 8018's (2^32 - 1) * hLen bound,
  // and the block index below never passes 2^26.
  let block: u32 = 1
  let done: i32 = 0
  while (done >= 0 && done < length) {
    // U_1 = PRF(P, S || INT(i)), INT(i) four bytes, most significant first.
    let shift: u32 = 24
    for (let b: i32 = 0; b < PBKDF2_INDEX && b < toI32(index.length); b += 1) {
      index[b] = toU8(block >>> shift)
      shift -= 8
    }
    hmacCopySha256(keyedInner, work)
    work.update(salt, HMAC_FROM, toI32(salt.length))
    work.update(index, HMAC_FROM, PBKDF2_INDEX)
    pbkdf2Finish(keyedOuter, work, u)
    for (let j: i32 = 0; j < SHA256_SIZE && j < toI32(t.length) && j < toI32(u.length); j += 1) {
      t[j] = u[j]
    }
    // U_c = PRF(P, U_{c-1}); T_i = U_1 XOR ... XOR U_c.
    for (let c: i32 = 1; c < iterations; c += 1) {
      hmacCopySha256(keyedInner, work)
      work.update(u, HMAC_FROM, SHA256_SIZE)
      pbkdf2Finish(keyedOuter, work, u)
      for (let j: i32 = 0; j < SHA256_SIZE && j < toI32(t.length) && j < toI32(u.length); j += 1) {
        t[j] = t[j] ^ u[j]
      }
    }
    // T_i fills the next 32 bytes of DK, or what is left of it.
    for (
      let j: i32 = 0;
      j < SHA256_SIZE && j < toI32(t.length) && done >= 0 && done < toI32(dk.length);
      j += 1
    ) {
      dk[done] = t[j]
      done += 1
    }
    block += 1
  }
  wipe(u)
  wipe(t)
  hmacWipeSha256(work)
  hmacWipeSha256(keyedInner)
  hmacWipeSha256(keyedOuter)
  return dk
}

/**
 * PBKDF2-HMAC-SHA256(P, S, c, dkLen) as RFC 8018 §5.2 defines it: the
 * `dkLen`-byte key derived from the password `password` and the salt `salt`
 * over `iterations` rounds, as a `Secret`.
 *
 *     const salted: Secret<u8[]> | null = pbkdf2HmacSha256(password, salt, 4096, 32);
 *
 * Bad input answers `null` and never panics: an iteration count or a length
 * below 1, or a password or salt longer than 2^31 - 1 bytes. The password is
 * read only inside `exposeWith`, and every U_j, every T_i, both keyed hashers
 * and the working one are wiped before the key is answered; the digests on the
 * way are wiped in the call that made them. The time taken depends on
 * `iterations`, `dkLen` and the password's length past a block, all of which
 * RFC 8018 treats as public, and on nothing of the password's bytes.
 *
 * The time is linear in `iterations` and nothing here bounds it, so a caller
 * that takes the count from an untrusted peer (a SCRAM server's `i=`) must cap
 * it first: 2^31 - 1 rounds is about 2^32 compressions.
 *
 * @param password The password P, read only inside `exposeWith`; the caller
 *   still owns and wipes it.
 * @param salt The salt S, public.
 * @param iterations The round count `c`; below 1 answers `null`.
 * @param length The derived key's length `dkLen` in bytes; below 1 answers
 *   `null`.
 * @returns The derived key, which the caller wipes, or `null` for bad input.
 */
export const pbkdf2HmacSha256 = (
  password: Secret<u8[]>,
  salt: u8[],
  iterations: i32,
  length: i32
): Secret<u8[]> | null => {
  const request: Pbkdf2Request = { salt: salt, iterations: iterations, length: length }
  const entered: boolean = ditEnter()
  const dk: u8[] | null = exposeWith(password, request, pbkdf2HmacSha256Exposed)
  ditLeave(entered)
  if (dk === null) {
    return null
  }
  return secret(dk)
}

// ---- A key held keyed: the pads absorbed once, as a Secret --------------------
//
// A verifier that checks many tags under one key — a JWT's HS256 signature on
// every request — pays for the key's two pad blocks once, not once per tag.
// RFC 2104 §4 notes the two keyed chaining values can be kept and the
// computation started from them; `HmacKey` keeps exactly those, and keeps them
// as a `Secret`, because they are key material: either one, with the hash's
// length padding, MACs any message under the key without the key itself.
//
// A function `exposeWith` runs may not write through the argument it is
// handed (NL2450), and a hasher made per tag stores its arrays in its fields,
// which no arena block may release around (NL2424). So each tag copies the
// midstates out with `expose`, resumes the two hashers the key owns from the
// copy, wipes the copy, feeds and finishes them and wipes them; what it
// allocates — the copy and the two digests — dies inside the arena block of
// `hmacKeyedInto` and `hmacKeyedVerify`. That is the shape
// `p256SignSha256Into` has (`std/crypto/p256.ts`): a plain copy of a secret
// step's answer, used in caller-owned scratch and wiped before return.

/**
 * `HmacKey`'s hash. An enum, not an `i32`, so a hash `HmacKey` cannot key is
 * a compile error rather than a value it must refuse.
 */
export enum HmacHash {
  /** HMAC-SHA-256: 32-byte tags. */
  Sha256 = 1,
  /** HMAC-SHA-384: 48-byte tags. */
  Sha384 = 2,
  /** HMAC-SHA-512: 64-byte tags. */
  Sha512 = 3,
}

/** Words of one chaining value: eight, for SHA-256's `u32` and SHA-512's `u64` alike. */
const HMAC_WORDS: i32 = 8

/** Both midstates, inner then outer: twice `HMAC_WORDS`. */
const HMAC_MIDSTATE_WORDS: i32 = 16

/** The tag length of `hash` in bytes. */
const hmacTagSize = (hash: HmacHash): i32 => {
  if (hash === HmacHash.Sha256) {
    return SHA256_SIZE
  }
  if (hash === HmacHash.Sha384) {
    return SHA384_SIZE
  }
  return SHA512_SIZE
}

/**
 * The inner and outer chaining values after the key's pad blocks, for
 * `exposeWith` to run on the plain key: words 0 to 7 the inner, 8 to 15 the
 * outer, SHA-256's `u32` words widened to `u64`. The two keying hashers are
 * wiped before it answers.
 */
const hmacMidstates = (key: u8[], hash: HmacHash): u64[] => {
  const out: u64[] = new Array<u64>(HMAC_MIDSTATE_WORDS)
  if (hash === HmacHash.Sha256) {
    const inner = new Sha256()
    const outer = new Sha256()
    hmacKeySha256(inner, outer, key)
    const from: u32[] = inner.state
    const to: u32[] = outer.state
    const size: i32 = toI32(out.length)
    let j: i32 = HMAC_WORDS
    for (
      let i: i32 = 0;
      i < HMAC_WORDS && i < toI32(from.length) && i < toI32(to.length) && i < size && j >= 0 && j < size;
      i += 1
    ) {
      out[i] = toU64(from[i])
      out[j] = toU64(to[i])
      j += 1
    }
    hmacWipeSha256(inner)
    hmacWipeSha256(outer)
  } else if (hash === HmacHash.Sha384) {
    const inner = new Sha384()
    const outer = new Sha384()
    hmacKeySha384(inner, outer, key)
    hmacMidstates512(out, inner.engine.state, outer.engine.state)
    hmacWipeSha384(inner)
    hmacWipeSha384(outer)
  } else {
    const inner = new Sha512()
    const outer = new Sha512()
    hmacKeySha512(inner, outer, key)
    hmacMidstates512(out, inner.engine.state, outer.engine.state)
    hmacWipeSha512(inner)
    hmacWipeSha512(outer)
  }
  return out
}

/** `out[0 .. 8) = inner`, `out[8 .. 16) = outer`, for the SHA-512 family. */
const hmacMidstates512 = (out: u64[], inner: u64[], outer: u64[]): void => {
  const size: i32 = toI32(out.length)
  let j: i32 = HMAC_WORDS
  for (
    let i: i32 = 0;
    i < HMAC_WORDS && i < toI32(inner.length) && i < toI32(outer.length) && i < size && j >= 0 && j < size;
    i += 1
  ) {
    out[i] = inner[i]
    out[j] = outer[i]
    j += 1
  }
}

/**
 * An HMAC key absorbed once: the inner and outer chaining values after the
 * key's pad blocks (RFC 2104 §4), held as a `Secret<u64[]>`. Every tag it
 * makes or checks starts from them, so a tag costs the message's blocks and
 * two finishing blocks, and never the key's two again.
 *
 *     const key = new HmacKey(HmacHash.Sha256, secretKey); // once
 *     hmacKeyedInto(key, data, 0, data.length, tag, 0);  // per message
 *     const ok: boolean = hmacKeyedVerify(key, data, 0, data.length, tag, 0);
 *     key.wipe();                                        // when done
 *
 * The tags are `hmacSha256`'s, `hmacSha384`'s and `hmacSha512`'s for the same
 * key. The key itself is read only inside `exposeWith`, and the hashers that
 * keyed it are wiped; the caller still owns and wipes the `Secret` it passed.
 *
 * The key also owns two hashers of its family, made once, that each tag is
 * computed in and that are wiped before the tag call returns. One key is
 * therefore used by one computation at a time, as a `Sha256` is.
 */
export class HmacKey {
  /**
   * Words 0 to 7: the keyed inner chaining value; 8 to 15: the keyed outer one.
   *
   * @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers.
   */
  readonly pads: Secret<u64[]>
  /**
   * SHA-256's work hashers; idle and wiped between tags.
   *
   * @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers.
   */
  readonly inner256: Sha256
  /** @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers. */
  readonly outer256: Sha256
  /**
   * SHA-384's and SHA-512's work hashers: SHA-384 is SHA-512's compression
   * from another start, cut to 48 bytes, so resumed from a chaining value the
   * two are one hasher and differ only in the digest length taken.
   *
   * @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers.
   */
  readonly inner512: Sha512
  /** @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers. */
  readonly outer512: Sha512
  /**
   * Which HMAC the key computes.
   *
   * @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers.
   */
  readonly hash: HmacHash
  /**
   * Whether the key still MACs: `wipe()` clears it. A wiped key's chaining
   * values are zeros anyone can resume from, so a tag under them proves
   * nothing and none is computed.
   *
   * @internal Read by `hmacKeyedInto`, `hmacKeyedVerify` and their helpers.
   */
  live: boolean

  /**
   * Absorbs `key`'s two pad blocks for `hash` and keeps the chaining values.
   *
   * @param hash Which HMAC: `HmacHash.Sha256`, `Sha384` or `Sha512`.
   * @param key The key, read only inside `exposeWith`; the caller still owns
   *   and wipes it.
   */
  constructor(hash: HmacHash, key: Secret<u8[]>) {
    this.hash = hash
    const entered: boolean = ditEnter()
    this.pads = secret(exposeWith(key, hash, hmacMidstates))
    this.inner256 = new Sha256()
    this.outer256 = new Sha256()
    this.inner512 = new Sha512()
    this.outer512 = new Sha512()
    hmacWipeSha256(this.inner256)
    hmacWipeSha256(this.outer256)
    hmacWipeSha512(this.inner512)
    hmacWipeSha512(this.outer512)
    this.live = true
    ditLeave(entered)
  }

  /**
   * The tag length in bytes.
   *
   * @returns 32 for `HmacHash.Sha256`, 48 for `Sha384`, 64 for `Sha512`.
   */
  size(): i32 {
    return hmacTagSize(this.hash)
  }

  /** Zero both keyed chaining values and the work hashers; the key MACs nothing after. */
  wipe(): void {
    this.live = false
    wipe(this.pads)
    hmacWipeSha256(this.inner256)
    hmacWipeSha256(this.outer256)
    hmacWipeSha512(this.inner512)
    hmacWipeSha512(this.outer512)
  }
}

/** A plain copy of the 16 midstate words, for `expose` to run; the caller wipes it. */
const hmacCopyWords = (pads: u64[]): u64[] => {
  const out: u64[] = new Array<u64>(HMAC_MIDSTATE_WORDS)
  for (let i: i32 = 0; i < toI32(out.length) && i < toI32(pads.length); i += 1) {
    out[i] = pads[i]
  }
  return out
}

/** `h` started again at the point after one keyed block, chaining value `mid[at .. at + 8)`. */
const hmacResume256 = (h: Sha256, mid: u64[], at: i32): void => {
  hmacWipeSha256(h)
  const state: u32[] = h.state
  let p: i32 = at
  for (let i: i32 = 0; i < HMAC_WORDS && i < toI32(state.length) && p >= 0 && p < toI32(mid.length); i += 1) {
    state[i] = toU32(mid[p])
    p += 1
  }
  h.total = toU64(SHA256_BLOCK)
  h.finished = false
}

/** `hmacResume256` for the SHA-512 family's hasher. */
const hmacResume512 = (h: Sha512, mid: u64[], at: i32): void => {
  hmacWipeSha512(h)
  const state: u64[] = h.engine.state
  let p: i32 = at
  for (let i: i32 = 0; i < HMAC_WORDS && i < toI32(state.length) && p >= 0 && p < toI32(mid.length); i += 1) {
    state[i] = mid[p]
    p += 1
  }
  h.engine.count = toU64(SHA512_BLOCK)
  h.engine.finished = false
}

/**
 * The tag of `data[off .. off + len)`, a window both callers check first (so
 * no `update` here answers `false`), under `key`, as a fresh array the caller
 * wipes: the midstates copied out of their `Secret`, both hashers resumed, fed
 * and finished, and the copy, the inner digest and both hashers wiped after.
 */
const hmacKeyedTag = (key: HmacKey, data: u8[], off: i32, len: i32): u8[] => {
  const mid: u64[] = expose(key.pads, hmacCopyWords)
  if (key.hash === HmacHash.Sha256) {
    const inner: Sha256 = key.inner256
    const outer: Sha256 = key.outer256
    hmacResume256(inner, mid, 0)
    hmacResume256(outer, mid, HMAC_WORDS)
    wipe(mid)
    inner.update(data, off, len)
    const digest: u8[] = inner.digest()
    outer.update(digest, HMAC_FROM, SHA256_SIZE)
    const tag: u8[] = outer.digest()
    wipe(digest)
    hmacWipeSha256(inner)
    hmacWipeSha256(outer)
    return tag
  }
  const size: i32 = key.hash === HmacHash.Sha384 ? SHA384_SIZE : SHA512_SIZE
  const inner: Sha512 = key.inner512
  const outer: Sha512 = key.outer512
  hmacResume512(inner, mid, 0)
  hmacResume512(outer, mid, HMAC_WORDS)
  wipe(mid)
  inner.update(data, off, len)
  const digest: u8[] = inner.digest()
  outer.update(digest, HMAC_FROM, size)
  const tag: u8[] = outer.digest()
  wipe(digest)
  hmacWipeSha512(inner)
  hmacWipeSha512(outer)
  return tag
}

/**
 * The tag of `data[off .. off + len)` under `key`, written at
 * `out[at .. at + key.size())`. A wiped key, or a window outside its array,
 * writes nothing and answers `false` before anything is read. It runs in an
 * arena block of its own and stores nothing, so a tag leaves the arena where
 * it was.
 *
 * @param key The absorbed key; a wiped one writes no tag.
 * @param data The buffer holding the message.
 * @param off Where the message starts in `data`.
 * @param len The message's length in bytes.
 * @param out The caller's array the tag is written into.
 * @param at Where the tag starts in `out`.
 * @returns `true` once the tag is written; `false`, with `out` untouched, for
 *   a wiped key or a message or tag window outside its array.
 */
export const hmacKeyedInto = (key: HmacKey, data: u8[], off: i32, len: i32, out: u8[], at: i32): boolean => {
  const size: i32 = key.size()
  if (
    !key.live ||
    !hmacWindowFits(toI32(data.length), off, len) ||
    !hmacWindowFits(toI32(out.length), at, size)
  ) {
    return false
  }
  using _scope = arena()
  const entered: boolean = ditEnter()
  const tag: u8[] = hmacKeyedTag(key, data, off, len)
  let p: i32 = at
  for (let i: i32 = 0; i < size && i < toI32(tag.length) && p >= 0 && p < toI32(out.length); i += 1) {
    out[p] = tag[i]
    p += 1
  }
  wipe(tag)
  ditLeave(entered)
  return true
}

/**
 * Whether `tag[tagAt .. tagAt + key.size())` is the tag of
 * `data[off .. off + len)` under `key`, compared in constant time and the
 * computed tag wiped, since it is the one tag a forger needs. A message or
 * tag window that does not fit answers `false`. It runs in an arena block of
 * its own and stores nothing.
 *
 * @param key The absorbed key; a wiped one answers `false`.
 * @param data The buffer holding the message.
 * @param off Where the message starts in `data`.
 * @param len The message's length in bytes.
 * @param tag The buffer holding the tag to check.
 * @param tagAt Where the tag starts in `tag`.
 * @returns `true` only if the tag window holds the correct tag.
 */
export const hmacKeyedVerify = (
  key: HmacKey,
  data: u8[],
  off: i32,
  len: i32,
  tag: u8[],
  tagAt: i32
): boolean => {
  const size: i32 = key.size()
  if (
    !key.live ||
    !hmacWindowFits(toI32(data.length), off, len) ||
    !hmacWindowFits(toI32(tag.length), tagAt, size)
  ) {
    return false
  }
  using _scope = arena()
  const entered: boolean = ditEnter()
  const mine: u8[] = hmacKeyedTag(key, data, off, len)
  const ok: boolean = timingSafeEqualAt(mine, HMAC_FROM, tag, tagAt, size)
  wipe(mine)
  ditLeave(entered)
  return ok
}
