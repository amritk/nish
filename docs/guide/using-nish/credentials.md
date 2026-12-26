# Stored credentials

`nish/credential` keeps a program's tokens and passwords between runs. Each
one belongs to a service, which is your program, and an account, which is the
name it was stored under. They live in files that only the user running the
program can read, in [the macOS Keychain](#the-macos-keychain) or in
[the Linux Secret Service](#the-linux-secret-service), and go in and out as
[`Secret`](standard-library.md#nishsecret) values.

**The files are not encrypted.** Any program running as the same user can read
them, and so can a backup of the directory. The Keychain and the Secret Service
keep a secret for you, locked or unlocked as a whole, but a program running as the
same user can still read it there while they are unlocked.

| You need | Reach for |
| --- | --- |
| a store for your program | [`new CredentialStore(service, CRED_BACKEND_FILE)`](#storing-a-token) |
| the same in the macOS Keychain | [`new CredentialStore(service, CRED_BACKEND_KEYCHAIN)`](#the-macos-keychain) |
| the same in the Linux Secret Service | [`new CredentialStore(service, CRED_BACKEND_SECRET_SERVICE)`](#the-linux-secret-service) |
| the system's own store, and files where there is none | [`new CredentialStore(service, CRED_BACKEND_AUTO)`](#letting-the-store-choose) |
| to keep a secret | [`set(account, secret)`](#storing-a-token) |
| to read it back | [`get(account)`](#storing-a-token), and `wipe` it after use |
| to forget it | [`delete(account)`](#storing-a-token) |
| the names that have one | `accounts()` |
| where a secret is kept | [`backendOf(account)`](#letting-the-store-choose) |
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
one either: the program it starts for the Keychain or the Secret Service reads
the secret from its standard input.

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
  name with a control character. `set` on an account whose secret the other backend
  holds is `CRED_E_STORE`: `delete` it first, or [let the store
  choose](#letting-the-store-choose).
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

## The Linux Secret Service

On Linux, `CRED_BACKEND_SECRET_SERVICE` keeps the secrets in the desktop's own
store, which GNOME Keyring and KWallet provide:

<!-- nish:ok -->
```ts
import { CRED_BACKEND_SECRET_SERVICE, CRED_OK, CredentialStore } from "nish/credential"

export function main(): number {
  const store: CredentialStore = new CredentialStore("weather", CRED_BACKEND_SECRET_SERVICE)
  console.log(store.delete("alice") === CRED_OK ? "deleted" : store.detail())
  return 0
}
```

The store runs `secret-tool` for each `get`, `set` and `delete`, and keeps its
list of accounts in the directory above. `secret-tool` is a part of libsecret:
the package is `libsecret-tools` on Debian and Ubuntu, and `libsecret` on Fedora
and Arch.

- **`secret-tool` comes from `PATH`.** The store looks in the absolute directories
  there and skips the others, and runs the first `secret-tool` it finds. It gets
  your secrets, so a directory in `PATH` that others can write to is a risk. With no
  `secret-tool`, or no `PATH`, every call that needs it is `CRED_E_STORE`.
- **A server often has no Secret Service.** It needs a session bus and a program
  that answers on it, which a login over SSH or a container usually lacks. The
  calls are then `CRED_E_STORE`.
- **A secret is at most 6,129 bytes.** A longer one is `CRED_E_STORE`, and nothing
  is stored.
- **An account name has no control character**, as with the Keychain, and a service
  or account name that is not ASCII needs a UTF-8 locale.
- **A locked item is `CRED_E_STORE`**, not a missing secret. The store waits up to
  a minute for an answer.
- **Any program on the user's session bus can ask** for the secret while it is
  unlocked.
- **It may not be encrypted on the disk.** That depends on the service and on its
  keyring having a password: GNOME Keyring keeps a keyring whose password is empty
  in plain text.
- **An account stays where it was first stored**, the list of accounts is what
  counts, and `set` replaces what has the same name, all as with the Keychain. An
  item left behind can be removed with
  `secret-tool clear service weather account alice`.
- **Another program's item can match too.** `secret-tool` takes any item with this
  service and account, whatever else it has. That command and `delete` remove it as
  well, and while a newer one is there `get` is `CRED_E_STORE`. While any that matches
  is locked, so is `delete`, and the account stays listed even when your own item was
  removed: unlock the keyring and call it again. Choose a service name that is your
  program's own.

On any other system its calls answer `CRED_E_STORE`, or `CRED_E_LOCATION`, as the
Keychain's do away from macOS.

## Letting the store choose

`CRED_BACKEND_AUTO` tries the Keychain on macOS and the Secret Service on Linux.
When that store is not there or refuses the secret, for example one that is too
long for it, **the secret goes in a file, which is not encrypted**, and `set`
answers `CRED_OK`. An account whose old secret is already in that store is
different: when the old secret cannot be read or removed, `set` is `CRED_E_STORE`.
`backendOf` tells you which one holds an account, so a program can warn its user:

<!-- nish:ok -->
```ts
import { CRED_BACKEND_AUTO, CRED_BACKEND_FILE, CredentialStore } from "nish/credential"

export const main = (): i32 => {
  const store: CredentialStore = new CredentialStore("weather", CRED_BACKEND_AUTO)
  const where: i32 = store.backendOf("alice")
  if (where === CRED_BACKEND_FILE) {
    console.log("alice's token is in a file that is not encrypted")
  } else if (where < 0) {
    console.error(store.detail())
  }
  return 0
}
```

`backendOf` answers `CRED_BACKEND_FILE`, `CRED_BACKEND_KEYCHAIN` or
`CRED_BACKEND_SECRET_SERVICE`, or an error code, which is below 0. It reads the
store's list and does not ask the system.

- **`get` and `delete` go to the one that holds the account**, whichever it is.
- **`set` moves the secret** when the answer has changed. Once the Secret Service
  works, the next `set` stores there and removes the file. When it stops taking the
  secret, the new one goes in a file and the old item is removed. If the old item
  cannot be read, or refuses to be removed, `set` is `CRED_E_STORE` and the old secret
  stays. If a locked item with the same names is left once the old one may be gone,
  `set` is `CRED_E_STORE` too, but the new secret is the one kept.
- **A program that was stopped is not a refusal.** When `secret-tool` or `security`
  does not finish, for example because nobody answered a password prompt for a
  minute, the secret may have been stored. `set` is then `CRED_E_STORE`. The new
  secret may be the one kept, or the old one, and `detail()` says when an old copy may
  be left. A later `set` that has to use the file again answers `CRED_OK` and leaves
  that copy where it is. On Linux `delete` removes every copy, or says that it could
  not.
- **An account name has no control character**, as with the system's own store.

To keep secrets out of files altogether, name the backend instead.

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
| `CRED_E_STORE` | the store cannot be used: others can reach it, it is damaged, a file could not be read or written, the secret is too long, or the Keychain or the Secret Service is missing, is locked or refused |
| `CRED_E_LOCATION` | neither variable gives an absolute path, the service's name cannot name a directory, or the keychain's path is not absolute or has a control character |
| `CRED_E_ACCOUNT` | the account's name is empty or over 100 bytes, or has a control character and the store is not a file store |

A `set` that fails leaves the account's old secret as it was, unless `detail()`
says that `security` or `secret-tool` did not finish, when either secret may be the
one stored, or that an old copy may be left or could not be removed, when the new
one is. With either of them, a new account whose `set` failed may be listed with
no secret. A `delete` that answers `CRED_E_STORE` may already have removed the secret: it does that before it
updates its list of accounts. Call `delete` again once the disk can be written:
it finishes the work, and answers `CRED_E_NOT_FOUND` if the secret was already
gone.

## When the store is locked

`set` and `delete` take a lock, so two programs changing one store do not lose
each other's changes. `get` and `accounts` take none. A call that finds the
lock held answers `CRED_E_LOCKED` at once, without waiting. With files the lock is
held only while they are written, so trying again a moment later is usually
enough. With the Keychain or the Secret Service it is held until the system
answers, which can take a minute when it asks the user for a password.

A program killed in the middle of a write leaves its lock behind. The store
never decides by itself that a lock is too old. `detail()` says how long it has
been held, and `breakLock()` removes it. Call it only when you know that the
program holding it is gone, for example from a command its user runs: two
programs writing at once can lose a change.
