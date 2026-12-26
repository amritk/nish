/**
 * `nish/net/tls/prf12` — the TLS 1.2 key schedule of the opt-in client
 * profile (`docs/wp75-tls-client-reach.md`): the PRF of RFC 5246 §5, the
 * extended master secret of RFC 7627 §4, the key expansion of RFC 5246 §6.3
 * and the Finished verify_data of RFC 5246 §7.4.9, for the six AEAD suites the
 * profile offers.
 *
 * One function, the PRF, derives everything. It is an HMAC chain over the
 * suite's hash, SHA-384 for the two AES-256 suites and SHA-256 for the others:
 *
 *     A(0) = label + seed          A(i) = HMAC(secret, A(i-1))
 *     PRF(secret, label, seed) = HMAC(secret, A(1) + label + seed)
 *                              + HMAC(secret, A(2) + label + seed) + ...
 *
 *     master     = PRF(pre-master, "extended master secret", session_hash)[0..47]
 *     key block  = PRF(master, "key expansion", server_random + client_random)
 *     verify     = PRF(master, "client finished" / "server finished", handshake hash)[0..11]
 *
 * **There is no other master secret here.** RFC 5246 §8.1 derives one from the
 * two randoms alone, which does not bind it to the handshake it came from: a
 * man in the middle can make two connections share it, the triple handshake
 * attack RFC 7627 §1 describes. The profile refuses a server without the
 * extended master secret, so no function derives the older one, and a caller
 * cannot fall back to it by mistake.
 *
 * **Secrets.** The pre-master and master secrets arrive and leave as
 * `Secret<u8[]>`, which stays the caller's to wipe. The chain's A(i), its
 * blocks and the key block are wiped before a function returns. The traffic
 * keys and IVs are written into plain arrays the caller owns, because the
 * cipher reads them there.
 *
 * Every refusal is `null` or `false`, with nothing derived: a hash length, a
 * suite or an array length outside what the profile runs is a caller's mistake
 * that must not become a key.
 *
 * Written from RFC 5246, RFC 7627, RFC 5289 and RFC 7905, not ported from
 * another implementation.
 */
import { Secret, expose, secret, wipe } from "nish:secret"
import { hmacSha256Secret, hmacSha384Secret } from "nish/crypto/hmac"
import { SHA256_SIZE } from "nish/crypto/sha256"
import { SHA384_SIZE } from "nish/crypto/sha512"

/** `TLS_ECDHE_ECDSA_WITH_AES_128_GCM_SHA256` (RFC 5289 §3.2). */
export const TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256: i32 = 0xc02b
/** `TLS_ECDHE_ECDSA_WITH_AES_256_GCM_SHA384` (RFC 5289 §3.2). */
export const TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384: i32 = 0xc02c
/** `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` (RFC 5289 §3.2). */
export const TLS12_ECDHE_RSA_AES_128_GCM_SHA256: i32 = 0xc02f
/** `TLS_ECDHE_RSA_WITH_AES_256_GCM_SHA384` (RFC 5289 §3.2). */
export const TLS12_ECDHE_RSA_AES_256_GCM_SHA384: i32 = 0xc030
/** `TLS_ECDHE_RSA_WITH_CHACHA20_POLY1305_SHA256` (RFC 7905 §2). */
export const TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256: i32 = 0xcca8
/** `TLS_ECDHE_ECDSA_WITH_CHACHA20_POLY1305_SHA256` (RFC 7905 §2). */
export const TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256: i32 = 0xcca9

/** The length of a TLS 1.2 master secret, whatever the hash (RFC 5246 §8.1). */
export const TLS12_MASTER_SECRET_SIZE: i32 = 48
/** The length of the `client_random` and `server_random` the key expansion reads (RFC 5246 §7.4.1.2). */
export const TLS12_RANDOM_SIZE: i32 = 32
/** The length of a Finished message's verify_data (RFC 5246 §7.4.9). */
export const TLS12_VERIFY_DATA_SIZE: i32 = 12
/** The IV the key block gives an AES-GCM direction: the salt, the 4 bytes of the nonce no record carries (RFC 5288 §3). */
export const TLS12_GCM_IV_SIZE: i32 = 4
/** The IV the key block gives a ChaCha20-Poly1305 direction: a whole nonce (RFC 7905 §2). */
export const TLS12_CHACHA20_IV_SIZE: i32 = 12

/** The longest PRF output answered. RFC 5246 sets no limit; the longest the profile derives is an 88-byte key block. */
export const TLS12_PRF_MAX_OUTPUT: i32 = 1024
/** The longest PRF label or seed taken. RFC 5246 sets no limit; the profile's are 22 and 64 bytes. */
export const TLS12_PRF_MAX_SEED: i32 = 1024

/** A typed zero for offsets: a bare literal is an `f64` under `--number-mode f64`. */
const TLS12_FROM: i32 = 0

/**
 * The hash length of `suite`, which picks the PRF's hash and the transcript's:
 * 48 for the two AES-256 suites (SHA-384), 32 for the other four (SHA-256),
 * and 0 for a suite outside the profile.
 *
 * @param suite A cipher suite code point, such as `TLS12_ECDHE_RSA_AES_128_GCM_SHA256`.
 * @returns 48, 32, or 0 for a suite the profile does not offer.
 */
export const tls12SuiteHashLength = (suite: i32): i32 => {
  switch (suite) {
    case TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256:
    case TLS12_ECDHE_RSA_AES_128_GCM_SHA256:
    case TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256:
    case TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256:
      return SHA256_SIZE
    case TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384:
    case TLS12_ECDHE_RSA_AES_256_GCM_SHA384:
      return SHA384_SIZE
    default:
      return 0
  }
}

/**
 * The AEAD key length of `suite`: 16 for the two AES-128 suites, 32 for the
 * other four, and 0 for a suite outside the profile.
 *
 * @param suite A cipher suite code point, such as `TLS12_ECDHE_RSA_AES_128_GCM_SHA256`.
 * @returns 16, 32, or 0 for a suite the profile does not offer.
 */
export const tls12SuiteKeyLength = (suite: i32): i32 => {
  switch (suite) {
    case TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256:
    case TLS12_ECDHE_RSA_AES_128_GCM_SHA256:
      return 16
    case TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384:
    case TLS12_ECDHE_RSA_AES_256_GCM_SHA384:
    case TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256:
    case TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256:
      return 32
    default:
      return 0
  }
}

/**
 * How many IV bytes the key block gives each direction of `suite`: 4 for
 * AES-GCM, whose records carry the other 8 bytes of the nonce, 12 for
 * ChaCha20-Poly1305, whose records carry none, and 0 for a suite outside the
 * profile.
 *
 * @param suite A cipher suite code point, such as `TLS12_ECDHE_RSA_AES_128_GCM_SHA256`.
 * @returns 4, 12, or 0 for a suite the profile does not offer.
 */
export const tls12SuiteIvLength = (suite: i32): i32 => {
  switch (suite) {
    case TLS12_ECDHE_ECDSA_AES_128_GCM_SHA256:
    case TLS12_ECDHE_RSA_AES_128_GCM_SHA256:
    case TLS12_ECDHE_ECDSA_AES_256_GCM_SHA384:
    case TLS12_ECDHE_RSA_AES_256_GCM_SHA384:
      return TLS12_GCM_IV_SIZE
    case TLS12_ECDHE_RSA_CHACHA20_POLY1305_SHA256:
    case TLS12_ECDHE_ECDSA_CHACHA20_POLY1305_SHA256:
      return TLS12_CHACHA20_IV_SIZE
    default:
      return 0
  }
}

/** The length of the bytes a `Secret` holds, which is public, for `expose` to read. */
const heldLength = (bytes: u8[]): i32 => toI32(bytes.length)

/** Whether every code unit of `label` is ASCII: a wider one would be cut to its low byte, and two labels would derive one key. */
const labelAscii = (label: string): boolean => {
  for (let k: i32 = 0; k < toI32(label.length); k += 1) {
    if (toI32(label.charCodeAt(k)) > 0x7f) {
      return false
    }
  }
  return true
}

/** Copies `from[off ..]` over `to`, as many bytes as both have. */
const copyFrom = (from: u8[], off: i32, to: u8[]): void => {
  let j: i32 = off
  for (let k: i32 = 0; k < toI32(to.length) && j >= 0 && j < toI32(from.length); k += 1) {
    to[k] = from[j]
    j += 1
  }
}

/** Copies all of `from` into `to[at ..]`, as many bytes as fit. */
const copyAt = (from: u8[], to: u8[], at: i32): void => {
  let j: i32 = at
  for (let k: i32 = 0; k < toI32(from.length) && j >= 0 && j < toI32(to.length); k += 1) {
    to[j] = from[k]
    j += 1
  }
}

/** One HMAC of the chain: SHA-384 for a hash length of 48, SHA-256 for 32. */
const hmacOf = (hashLength: i32, key: Secret<u8[]>, data: u8[]): u8[] =>
  hashLength === SHA384_SIZE ? hmacSha384Secret(key, data) : hmacSha256Secret(key, data)

/**
 * The PRF with its output still plain, for the caller to hold or split: it is
 * the caller's to wipe. `null` where `tls12Prf` answers it.
 */
const prfPlain = (
  hashLength: i32,
  key: Secret<u8[]>,
  label: string,
  seed: u8[],
  length: i32
): u8[] | null => {
  const labelLength: i32 = toI32(label.length)
  const seedLength: i32 = toI32(seed.length)
  if (
    (hashLength !== SHA256_SIZE && hashLength !== SHA384_SIZE) ||
    hashLength < 0 ||
    hashLength > 48 ||
    length < 1 ||
    length > TLS12_PRF_MAX_OUTPUT ||
    labelLength > TLS12_PRF_MAX_SEED ||
    seedLength > TLS12_PRF_MAX_SEED ||
    !labelAscii(label)
  ) {
    return null
  }
  // `A(i) + label + seed`, whose first bytes each round overwrites. The tests
  // above keep the three lengths under 2^12, which `toU16` keeps exactly.
  const full: u8[] = new Array<u8>(toU16(hashLength + labelLength + seedLength))
  let j: i32 = hashLength
  for (let k: i32 = 0; k < labelLength && j >= 0 && j < toI32(full.length); k += 1) {
    full[j] = toU8(toI32(label.charCodeAt(k)))
    j += 1
  }
  copyAt(seed, full, j)

  const labelSeed: u8[] = new Array<u8>(toU16(labelLength + seedLength))
  copyFrom(full, hashLength, labelSeed)
  const chain: u8[] = hmacOf(hashLength, key, labelSeed)

  const out: u8[] = new Array<u8>(toU16(length))
  for (let at: i32 = 0; at < length && at <= TLS12_PRF_MAX_OUTPUT; at += hashLength) {
    copyAt(chain, full, TLS12_FROM)
    const block: u8[] = hmacOf(hashLength, key, full)
    copyAt(block, out, at)
    wipe(block)
    const next: u8[] = hmacOf(hashLength, key, chain)
    copyAt(next, chain, TLS12_FROM)
    wipe(next)
  }
  wipe(chain)
  wipe(full)
  return out
}

/**
 * The TLS 1.2 PRF (RFC 5246 §5): `length` bytes of
 * `P_hash(key, label + seed)`, held as a `Secret`.
 *
 * @param hashLength The hash to run, by its length: 32 for SHA-256, 48 for SHA-384.
 * @param key The PRF's secret. It stays the caller's: this function does not wipe it.
 * @param label The ASCII label, such as `"key expansion"`, at most `TLS12_PRF_MAX_SEED` characters.
 * @param seed The seed that follows the label, at most `TLS12_PRF_MAX_SEED` bytes.
 * @param length How many bytes to derive, from 1 to `TLS12_PRF_MAX_OUTPUT`.
 * @returns A fresh `Secret` of `length` bytes, which the caller owns and
 *     wipes; `null` for another hash length, a label that is not ASCII, or a
 *     label, seed or length outside its limit.
 */
export const tls12Prf = (
  hashLength: i32,
  key: Secret<u8[]>,
  label: string,
  seed: u8[],
  length: i32
): Secret<u8[]> | null => {
  const out: u8[] | null = prfPlain(hashLength, key, label, seed, length)
  if (out === null) {
    return null
  }
  return secret(out)
}

/**
 * The extended master secret (RFC 7627 §4): the 48 bytes the pre-master
 * secret and the hash of every handshake message up to and including the
 * ClientKeyExchange derive. There is no function for the master secret of
 * RFC 5246 §8.1, which that hash does not bind.
 *
 * @param hashLength The suite's hash length, 32 or 48.
 * @param preMaster The ECDHE shared secret. It stays the caller's to wipe.
 * @param sessionHash The transcript hash, ClientHello to ClientKeyExchange, of exactly `hashLength` bytes.
 * @returns A fresh `Secret` of 48 bytes, which the caller owns and wipes;
 *     `null` for another hash length, an empty pre-master secret, or a session
 *     hash that is not `hashLength` bytes.
 */
export const tls12ExtendedMasterSecret = (
  hashLength: i32,
  preMaster: Secret<u8[]>,
  sessionHash: u8[]
): Secret<u8[]> | null => {
  if (toI32(sessionHash.length) !== hashLength || expose(preMaster, heldLength) === 0) {
    return null
  }
  return tls12Prf(hashLength, preMaster, "extended master secret", sessionHash, TLS12_MASTER_SECRET_SIZE)
}

/**
 * The key expansion (RFC 5246 §6.3): both directions' AEAD key and IV for
 * `suite`, written into arrays the caller owns. An AEAD suite has no MAC keys,
 * so the key block is the client's key, the server's key, the client's IV and
 * the server's IV. The seed is the server's random and then the client's, the
 * other way round from the master secret's.
 *
 * @param suite The negotiated suite, such as `TLS12_ECDHE_RSA_AES_128_GCM_SHA256`.
 * @param master The 48-byte master secret. It stays the caller's to wipe.
 * @param clientRandom The ClientHello's 32-byte random.
 * @param serverRandom The ServerHello's 32-byte random.
 * @param clientKey Where the client's key is written: exactly `tls12SuiteKeyLength(suite)` bytes.
 * @param serverKey Where the server's key is written: exactly `tls12SuiteKeyLength(suite)` bytes.
 * @param clientIv Where the client's IV is written: exactly `tls12SuiteIvLength(suite)` bytes.
 * @param serverIv Where the server's IV is written: exactly `tls12SuiteIvLength(suite)` bytes.
 * @returns `true` once all four are written; `false`, with nothing written,
 *     for a suite outside the profile or an array of another length.
 */
export const tls12KeysInto = (
  suite: i32,
  master: Secret<u8[]>,
  clientRandom: u8[],
  serverRandom: u8[],
  clientKey: u8[],
  serverKey: u8[],
  clientIv: u8[],
  serverIv: u8[]
): boolean => {
  const keyLength: i32 = tls12SuiteKeyLength(suite)
  const ivLength: i32 = tls12SuiteIvLength(suite)
  if (
    keyLength < 16 ||
    keyLength > 32 ||
    ivLength < 4 ||
    ivLength > 12 ||
    expose(master, heldLength) !== TLS12_MASTER_SECRET_SIZE ||
    toI32(clientRandom.length) !== TLS12_RANDOM_SIZE ||
    toI32(serverRandom.length) !== TLS12_RANDOM_SIZE ||
    toI32(clientKey.length) !== keyLength ||
    toI32(serverKey.length) !== keyLength ||
    toI32(clientIv.length) !== ivLength ||
    toI32(serverIv.length) !== ivLength
  ) {
    return false
  }
  const seed: u8[] = new Array<u8>(64)
  copyAt(serverRandom, seed, TLS12_FROM)
  copyAt(clientRandom, seed, TLS12_RANDOM_SIZE)
  const block: u8[] | null = prfPlain(
    tls12SuiteHashLength(suite),
    master,
    "key expansion",
    seed,
    keyLength + keyLength + ivLength + ivLength
  )
  if (block === null) {
    return false
  }
  copyFrom(block, TLS12_FROM, clientKey)
  copyFrom(block, keyLength, serverKey)
  copyFrom(block, 2 * keyLength, clientIv)
  copyFrom(block, 2 * keyLength + ivLength, serverIv)
  wipe(block)
  return true
}

/**
 * The verify_data of a Finished message (RFC 5246 §7.4.9): 12 bytes over the
 * transcript hash of every handshake message before it. It is plain, since the
 * message carries it; compare a received one with `timingSafeEqual`.
 *
 * @param hashLength The suite's hash length, 32 or 48.
 * @param master The 48-byte master secret. It stays the caller's to wipe.
 * @param fromClient `true` for the client's Finished, `false` for the server's: each has its own label.
 * @param transcriptHash The transcript hash, of exactly `hashLength` bytes.
 * @returns The 12 bytes in a fresh array; `null` for another hash length, a
 *     master secret that is not 48 bytes, or a transcript hash that is not
 *     `hashLength` bytes.
 */
export const tls12VerifyData = (
  hashLength: i32,
  master: Secret<u8[]>,
  fromClient: boolean,
  transcriptHash: u8[]
): u8[] | null => {
  if (
    toI32(transcriptHash.length) !== hashLength ||
    expose(master, heldLength) !== TLS12_MASTER_SECRET_SIZE
  ) {
    return null
  }
  return prfPlain(
    hashLength,
    master,
    fromClient ? "client finished" : "server finished",
    transcriptHash,
    TLS12_VERIFY_DATA_SIZE
  )
}
