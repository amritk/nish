// The routes a failing entropy source takes through `nish/crypto/x509-random`,
// for the check in `tests/run.js` that runs this program twice: as it is, and
// under a helper that makes `getrandom` answer EPERM. It draws a key, draws a
// serial and mints with a fixed key, and prints `<key> <serial> <mint>`, each
// whether a value came back. With the source answering that is
// `true true true`; with it failing each draw answers `null`, the mint with
// them, and the program exits 0: `false false false`. A route that went back
// to `crypto.getRandomValues` would exit 1 instead.
import { Secret, secret, wipe } from "nish:secret"
import { x509DrawP256Key, x509DrawSerial, x509MintSelfSignedDrawn } from "nish/crypto/x509-random"

/** 2026-01-01T00:00:00Z, in milliseconds. */
const NOT_BEFORE: i64 = 1767225600000

export const main = (): i32 => {
  const drawn: Secret<u8[]> | null = x509DrawP256Key()
  const keyed = drawn !== null
  if (drawn !== null) {
    wipe(drawn)
  }
  const serial: u8[] | null = x509DrawSerial()
  // A fixed scalar, 0x01 repeated, below the group order: the mint's draw is the one in question.
  const fixed: u8[] = new Array<u8>(32)
  fixed.fill(toU8(1))
  const priv: Secret<u8[]> = secret(fixed)
  const minted: u8[] | null = x509MintSelfSignedDrawn(priv, "localhost", NOT_BEFORE, 14)
  wipe(priv)
  console.log(`${keyed} ${serial !== null} ${minted !== null}`)
  return 0
}
