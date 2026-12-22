# Stored credentials

`nish/credential` keeps a program's tokens and passwords between runs. Each
one belongs to a service, which is your program, and an account, which is the
name it was stored under. They live in files that only the user running the
program can read, and go in and out as [`Secret`](standard-library.md#nishsecret)
values.

**The files are not encrypted.** Any program running as the same user can read
them, and so can a backup of the directory.

| You need | Reach for |
| --- | --- |
| a store for your program | [`new CredentialStore(service, CRED_BACKEND_FILE)`](#storing-a-token) |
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
the machine can read a running program's arguments. The module starts no other
program, so it puts no secret in one either.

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
| `CRED_E_STORE` | the store cannot be used: others can reach it, it is damaged, a file could not be read or written, or the secret is over 65,536 bytes |
| `CRED_E_LOCATION` | neither variable gives an absolute path, or the service's name cannot name a directory |
| `CRED_E_ACCOUNT` | the account's name is empty or over 100 bytes |

A `set` that fails leaves the account's old secret as it was. A `delete` that
answers `CRED_E_STORE` may already have removed the secret: it does that before it
updates its list of accounts. Call `delete` again once the disk can be written:
it finishes the work, and answers `CRED_E_NOT_FOUND` if the secret was already
gone.

## When the store is locked

`set` and `delete` take a lock, so two programs changing one store do not lose
each other's changes. `get` and `accounts` take none. A call that finds the
lock held answers `CRED_E_LOCKED` at once, without waiting. The lock is held
only while files are written, so trying again a moment later is usually enough.

A program killed in the middle of a write leaves its lock behind. The store
never decides by itself that a lock is too old. `detail()` says how long it has
been held, and `breakLock()` removes it. Call it only when you know that the
program holding it is gone, for example from a command its user runs: two
programs writing at once can lose a change.
