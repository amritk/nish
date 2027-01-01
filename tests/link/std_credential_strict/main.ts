// The guide's example, compiled with no flag: a `strict` file beside this one
// keeps the harness from adding `--allow-panics`, so any panic site left in
// `std/credential.ts` refuses the build. `expected.caps.json` pins what a
// program that keeps a secret is reported to reach.
import { readBytesSync } from "nish:fs"
import { expose, Secret, secret, wipe } from "nish:secret"
import { CRED_BACKEND_FILE, CRED_E_NOT_FOUND, CRED_OK, CredentialStore } from "nish/credential"

// Ok with the store's code, or Err with the errno of a file it could not read.
const save = (store: CredentialStore, account: string, file: string): Result<i32, i32> => {
  const bytes: u8[] = readBytesSync(file).orReturn()
  const token: Secret<u8[]> = secret(bytes)
  const code: i32 = store.set(account, token)
  wipe(token)
  return Ok(code)
}

const login = (store: CredentialStore, account: string, file: string): i32 => {
  const saved: Result<i32, i32> = save(store, account, file)
  if (saved.isErr()) {
    console.error(`could not read ${file}`)
    return 1
  }
  if (saved.value !== CRED_OK) {
    console.error(`could not save the token: ${store.detail()}`)
    return 1
  }
  console.log(`saved the token for ${account}`)
  return 0
}

const show = (store: CredentialStore, account: string): i32 => {
  const token: Secret<u8[]> | null = store.get(account)
  if (token === null) {
    console.error(store.code() === CRED_E_NOT_FOUND ? `log in as ${account} first` : store.detail())
    return 1
  }
  // Only the length leaves `expose`; the token itself stays inside.
  const length: i32 = expose(token, (bytes: u8[]): i32 => toI32(bytes.length))
  wipe(token)
  console.log(`${account} has a token of ${length} bytes`)
  return 0
}

const logout = (store: CredentialStore, account: string): i32 => {
  if (store.delete(account) !== CRED_OK) {
    console.error(store.detail())
    return 1
  }
  console.log(`forgot the token for ${account}`)
  return 0
}

export const main = (): i32 => {
  const args: string[] = process.argv
  const store: CredentialStore = new CredentialStore("weather", CRED_BACKEND_FILE)
  if (args.length > 3 && args[1] === "login") {
    return login(store, args[2], args[3])
  }
  if (args.length > 2 && args[1] === "show") {
    return show(store, args[2])
  }
  if (args.length > 2 && args[1] === "logout") {
    return logout(store, args[2])
  }
  console.log("usage: weather login <account> <file> | show <account> | logout <account>")
  return 0
}
