// bcrypt (std/crypto/bcrypt.ts) under an instruction count, with the shapes
// of bench/crypto/bcrypt/login.ts, its one program caller: `n` rounds that
// each hash the login's three-byte password, sent as a fresh Secret and
// wiped after, with a sixteen-byte salt at BCRYPT_MIN_COST (4; the login
// hashes at 10, whose 64-fold cost would dwarf every other row), then verify
// it once with the right password and once with a wrong one. It prints a sum
// over the hashes' bytes and the verdicts.
import { BCRYPT_MIN_COST, bcryptHash, bcryptVerify } from "nish/crypto/bcrypt"
import { Secret, secret, wipe } from "nish:secret"

/** The password a login sends, as a fresh `Secret`. */
const sent = (wrong: boolean): Secret<u8[]> => {
  const raw: u8[] = wrong ? [85, 42, 86] : [85, 42, 85]
  return secret(raw)
}

export const main = (): i32 => {
  const n: i32 = 20 // bench:n
  const salt: u8[] = new Array<u8>(16)
  let sum: u64 = 0
  for (let round: i32 = 0; round < n; round++) {
    salt[0] = toU8(round & 255)
    const pw: Secret<u8[]> = sent(false)
    const made: Result<string, string> = bcryptHash(pw, salt, BCRYPT_MIN_COST)
    wipe(pw)
    if (!made.isOk()) {
      return 1
    }
    const hash: string = made.value
    for (let i: i32 = 0; i < toI32(hash.length); i++) {
      sum += toU64(toI64(hash.charCodeAt(i)))
    }
    const good: Secret<u8[]> = sent(false)
    const right: Result<boolean, string> = bcryptVerify(good, hash)
    wipe(good)
    const bad: Secret<u8[]> = sent(true)
    const wrong: Result<boolean, string> = bcryptVerify(bad, hash)
    wipe(bad)
    sum += right.isOk() && right.value ? 1 : 0
    sum += wrong.isOk() && !wrong.value ? 1 : 0
  }
  console.log(`${sum}`)
  return 0
}
