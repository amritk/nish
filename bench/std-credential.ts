// A credential store (std/credential.ts) under an instruction count: the
// accounts of a file store are listed and each one's secret is read into a
// `Secret` and wiped, then one that is not there is asked for, `n` times. It
// reaches the checks of every directory and file and the index parser. It only
// reads, so two runs count the same, and bench/run.mjs plants the store and
// names it in the environment; run by hand where there is no store it prints
// 0. It prints the sum of the secrets' lengths and of the bytes it read.
import { CRED_BACKEND_FILE, CRED_E_NOT_FOUND, CRED_OK, CredentialStore } from "nish/credential"
import { expose, wipe } from "nish:secret"

const sumOf = (bytes: u8[]): i64 => {
  let sum: i64 = toI64(bytes.length)
  for (const byte of bytes) {
    sum += toI64(byte)
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 2000 // bench:n
  const store = new CredentialStore("credential-store", CRED_BACKEND_FILE)
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    const accounts = store.accounts()
    if (store.code() !== CRED_OK) {
      console.error(`accounts: ${store.code()} ${store.detail()}`)
      return 1
    }
    for (const account of accounts) {
      const found = store.get(account)
      if (found === null) {
        console.error(`get: ${store.code()} ${store.detail()}`)
        return 1
      }
      sum += expose(found, sumOf)
      wipe(found)
    }
    const missing = store.get("nobody")
    if (missing !== null) {
      wipe(missing)
      return 1
    }
    if (store.code() !== CRED_E_NOT_FOUND) {
      return 1
    }
  }
  console.log(`${sum}`)
  return 0
}
