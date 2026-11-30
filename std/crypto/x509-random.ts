/**
 * `nish/crypto/x509-random` — the private key and the serial number
 * `nish/crypto/x509`'s `x509MintSelfSigned` needs, drawn from the operating
 * system's CSPRNG, and the mint that draws its own serial.
 *
 *     import { Secret, wipe } from "nish:secret";
 *     import { x509DrawP256Key, x509MintSelfSignedDrawn } from "nish/crypto/x509-random";
 *
 *     const priv: Secret<u8[]> | null = x509DrawP256Key();  // null: the source failed
 *     if (priv !== null) {
 *       const der: u8[] | null = x509MintSelfSignedDrawn(priv, "localhost", toI64(Date.now()), 14);
 *       // ... present `der` and sign the handshake with `priv` ...
 *       wipe(priv);
 *     }
 *
 * **Native only.** Every function here reaches `crypto.getRandomValues`, so a
 * program that imports this module does not compile for wasm32, which has no
 * entropy to reach. A source that fails is answered, never exited on: each
 * function answers `null` and substitutes nothing weaker. That is why it is a module of its own: `nish/crypto/x509`
 * takes the key and the serial as arguments and imports nothing from here, so
 * a wasm32 program can still parse, verify and mint with bytes it was handed
 * (X509-6, docs/security/crypto-x509.md).
 */
import { Secret, secret, wipe } from "nish:secret"
import { P256_SCALAR_SIZE, p256PublicKey } from "nish/crypto/p256"
import { X509_MAX_SERIAL, x509MintSelfSigned } from "nish/crypto/x509"

/**
 * A fresh P-256 private key: `P256_SCALAR_SIZE` bytes from
 * `crypto.getRandomValues`, drawn again until they hold a scalar in [1, n),
 * which `p256PublicKey` is the test of. Rejection rather than reduction mod n,
 * so every key is equally likely; a draw is refused with odds below 2^-32. A
 * refused draw is wiped before the next, and the caller wipes the one
 * returned. A source that fails answers `null`; the partial draw is wiped
 * first, and no weaker key is made in its place.
 *
 * @returns The 32-byte scalar, big-endian, in a new `Secret` the caller owns and wipes,
 *   or `null` when the operating system gave no randomness.
 */
export const x509DrawP256Key = (): Secret<u8[]> | null => {
  while (true) {
    const drawn: u8[] = new Array<u8>(P256_SCALAR_SIZE)
    if (!crypto.tryGetRandomValues(drawn)) {
      secureZero(drawn)
      return null
    }
    const key: Secret<u8[]> = secret(drawn)
    if (p256PublicKey(key) !== null) {
      return key
    }
    wipe(key)
  }
}

/**
 * A fresh serial number for `x509MintSelfSigned`: `X509_MAX_SERIAL` (20) bytes
 * from `crypto.getRandomValues` with the first one's top two bits set to `01`,
 * so the INTEGER is positive, never zero, and always twenty octets long — 158
 * random bits, past the 64 the CA/Browser Forum asks of a serial. A serial is
 * public, written into the certificate, so it is a plain array.
 *
 * @returns The 20 serial octets, big-endian, in a fresh array, or `null` when
 *   the operating system gave no randomness.
 */
export const x509DrawSerial = (): u8[] | null => {
  const drawn: u8[] = new Array<u8>(X509_MAX_SERIAL)
  if (!crypto.tryGetRandomValues(drawn)) {
    return null
  }
  // Copied rather than indexed: a call forgets the length the bounds proof
  // knew, and a for-of reads each drawn octet without an index to prove, so
  // every octet of the serial is one the CSPRNG drew.
  const serial: u8[] = []
  for (const b of drawn) {
    serial.push(serial.length === 0 ? (b & toU8(0x3f)) | toU8(0x40) : b)
  }
  return serial
}

/**
 * `x509MintSelfSigned(priv, commonName, notBeforeMs, days, x509DrawSerial())`:
 * the self-signed certificate with a serial drawn here, `null` for everything
 * the mint answers `null` for, and `null` when the serial cannot be drawn. The key stays the caller's, since the server
 * that presents the certificate signs its handshakes with it; draw one with
 * `x509DrawP256Key`.
 *
 * @param priv The 32-byte P-256 private scalar; read, and left for the caller to wipe.
 * @param commonName The subject's and issuer's common name, 1 to 64 bytes of UTF-8 without a NUL.
 * @param notBeforeMs When validity starts, in milliseconds since 1970-01-01 UTC.
 * @param days How long it is valid, 1 to `X509_MAX_DAYS`.
 * @returns The certificate's DER, a fresh array, or `null`.
 */
export const x509MintSelfSignedDrawn = (
  priv: Secret<u8[]>,
  commonName: string,
  notBeforeMs: i64,
  days: i32
): u8[] | null => {
  const serial: u8[] | null = x509DrawSerial()
  return serial === null ? null : x509MintSelfSigned(priv, commonName, notBeforeMs, days, serial)
}
