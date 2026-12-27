# Stored credentials

`nish/credential` keeps a program's tokens and passwords between runs. Each
one belongs to a service, which is your program, and an account, which is the
name it was stored under. They live in files that only the user running the
program can read, or in [the macOS Keychain](#the-macos-keychain), and go in and
out as [`Secret`](standard-library.md#nishsecret) values.

**The files are not encrypted.** Any program running as the same user can read
them, and so can a backup of the directory. The Keychain is encrypted, but a
program running as the same user can still read a secret there while it is
unlocked.

| You need | Reach for |
| --- | --- |
| a store for your program | [`new CredentialStore(service, CRED_BACKEND_FILE)`](#storing-a-token) |
| the same in the macOS Keychain | [`new CredentialStore(service, CRED_BACKEND_KEYCHAIN)`](#the-macos-keychain) |
| to keep a secret | [`set(account, secret)`](#storing-a-token) |
| to read it back | [`get(account)`](#storing-a-token), and `wipe` it after use |
| to forget it | [`delete(account)`](#storing-a-token) |
| the names that have one | `accounts()` |
| what went wrong | [`code()` and `detail()`](#errors) |
| to clear up after a killed program | [`breakLock()`](#when-the-store-is-locked) |

The reference is [`nish/credential`](../../reference/credential.md).

## Storing a token

This is a whole program, which compiles with no flag. `weather login alice
token.txt` stores the bytes of `token.txt`, `weather show alice` reads them
back, and `weather logout alice` removes them.

<!-- nish:ok -->
```ts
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
```

The token comes from a file and not from an argument on purpose: every user of
the machine can read a running program's arguments. The store puts no secret in
one either: the program it starts for the Keychain reads the secret from its
standard input.

`set` borrows the secret it is given and `get` hands over a new one, so your
program wipes both. An account's name is 1 to 100 bytes, of any kind, and a
secret is at most 64 KiB, stored exactly as given: a newline at the end of
`token.txt` is part of the token.

## Where the files are

| System | Directory |
| --- | --- |
| Linux, `XDG_CONFIG_HOME` an absolute path | `$XDG_CONFIG_HOME/<service>` |
| Linux otherwise | `$HOME/.config/<service>` |
| macOS | `$HOME/Library/Application Support/<service>` |

The first `set` makes the directory. It has mode 0700, and each file in it 0600.
The store answers `CRED_E_STORE`, and reads no secret, when the directory or a
file it needs is a symbolic link, belongs to another user, or lets a group or
other users in. `chmod 700` on the directory, or `chmod 600` on the file that
`detail()` names, puts back a mode something else changed.

## The macOS Keychain

On macOS, `CRED_BACKEND_KEYCHAIN` in place of `CRED_BACKEND_FILE` keeps the
secrets in the user's own keychain:

<!-- nish:ok -->
```ts
import { CRED_BACKEND_KEYCHAIN, CRED_OK, CredentialStore } from "nish/credential"

export function main(): number {
  const store: CredentialStore = new CredentialStore("weather", CRED_BACKEND_KEYCHAIN)
  console.log(store.delete("alice") === CRED_OK ? "deleted" : store.detail())
  return 0
}
```

The calls are the same. The store runs `/usr/bin/security`, a part of macOS, for
each `get`, `set` and `delete`, and keeps its list of accounts in the directory
above.

- **A secret is shorter.** `security` reads short lines, so a secret is at most
  about 2,900 bytes, and less with a long service or account name. A longer one
  is `CRED_E_STORE`, and nothing is stored.
- **An account name has no control character**, such as a newline or a tab. One
  that does is `CRED_E_ACCOUNT`.
- **A locked keychain is `CRED_E_STORE`**, not a missing secret, so do not ask the
  user to log in again for it. In a desktop session macOS may ask for the
  keychain's password first. The store waits up to a minute for an answer.
- **Any program can ask.** Whatever runs `security` as this user can read the
  secret while the keychain is unlocked.
- **An account stays where it was first stored.** On macOS a store with either
  backend reads and deletes accounts of both, except that a Keychain store takes no
  name with a control character. `set` on an account the other backend holds is
  `CRED_E_STORE`. `delete` it first.
- **The list of accounts is what counts.** If the directory above is removed, the
  secrets stay in the keychain, and `get` and `delete` answer `CRED_E_NOT_FOUND`.
  Remove them in the Keychain Access app.
- **`set` replaces what has the same name.** An item another program stored under the
  same service and account is overwritten, so choose a service name that is your
  program's own.
- **Another keychain** is the constructor's third argument, the absolute path of its
  file. Give a service the same one every time: the list does not say which keychain
  holds an account.

On any other system a store made with `CRED_BACKEND_KEYCHAIN` keeps and reads
nothing: its calls answer `CRED_E_STORE`, or `CRED_E_LOCATION` when its directory
cannot be named either.

## Errors

No call ends the program. `set`, `delete` and `breakLock` answer a code. After
`get`, which answers null when it has no secret to give, and `accounts`, ask
`code()`. `detail()` is one line about the last failure, and never holds a
secret.

| Code | It means |
| --- | --- |
| `CRED_OK` | it worked |
| `CRED_E_NOT_FOUND` | that account has no secret |
| `CRED_E_LOCKED` | another program is changing the store: [try again](#when-the-store-is-locked) |
| `CRED_E_STORE` | the store cannot be used: others can reach it, it is damaged, a file could not be read or written, the secret is over 65,536 bytes, or the Keychain is locked or refused |
| `CRED_E_LOCATION` | neither variable gives an absolute path, the service's name cannot name a directory, or the keychain's path is not absolute or has a control character |
| `CRED_E_ACCOUNT` | the account's name is empty or over 100 bytes, or has a control character and the store uses the Keychain |

A `set` that fails leaves the account's old secret as it was, unless `detail()`
says that `/usr/bin/security` did not finish: then either secret may be the one
stored. With the Keychain, a new account whose `set` failed may be listed with no
secret. A `delete` that
answers `CRED_E_STORE` may already have removed the secret: it does that before it
updates its list of accounts. Call `delete` again once the disk can be written:
it finishes the work, and answers `CRED_E_NOT_FOUND` if the secret was already
gone.

## When the store is locked

`set` and `delete` take a lock, so two programs changing one store do not lose
each other's changes. `get` and `accounts` take none. A call that finds the
lock held answers `CRED_E_LOCKED` at once, without waiting. With files the lock is
held only while they are written, so trying again a moment later is usually
enough. With the Keychain it is held until macOS answers, which can take a minute
when it asks the user for a password.

A program killed in the middle of a write leaves its lock behind. The store
never decides by itself that a lock is too old. `detail()` says how long it has
been held, and `breakLock()` removes it. Call it only when you know that the
program holding it is gone, for example from a command its user runs: two
programs writing at once can lose a change.
