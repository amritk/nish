/**
 * `nish/credential` — a small store for the secrets a program keeps between
 * runs: an API token, a refresh token, a password, each named by a service and
 * an account.
 *
 *     import { expose, secret, Secret, wipe } from "nish:secret"
 *     import { CRED_BACKEND_FILE, CRED_OK, CredentialStore } from "nish/credential"
 *
 *     const store = new CredentialStore("my-tool", CRED_BACKEND_FILE)
 *     const token: Secret<u8[]> = secret(readToken())
 *     if (store.set("alice", token) !== CRED_OK) {
 *       console.error(store.detail())
 *     }
 *     wipe(token)
 *
 * The file backend keeps one directory for a service: `$XDG_CONFIG_HOME/<service>`
 * when that variable is an absolute path, else `$HOME/.config/<service>`, and
 * `$HOME/Library/Application Support/<service>` on macOS. The directory is
 * mode 0700 and every file in it 0600:
 *
 * - `<hex of the account>` — the secret's bytes, as they are.
 * - `credentials.index` — the accounts and the backend that holds each, ending
 *   in a count line. It holds no secret.
 * - `credentials.lock` — there while a writer works.
 *
 * A directory or file that is a link, that another user owns, or that has any
 * group or other permission bit is refused with `CRED_E_STORE`.
 *
 * **The secret is not encrypted.** Anything that runs as this user can read it,
 * and so can a backup of the directory. What is not covered is listed in
 * docs/security/credential.md.
 *
 * **The lock.** `set` and `delete` hold it, and a second writer is answered
 * `CRED_E_LOCKED` at once, to try again. A lock whose holder was killed is
 * never removed on a guess about its age: `detail()` says how old it is, and
 * `breakLock()` removes it once the caller, or its user, knows the holder is
 * gone.
 *
 * No failure here ends the program: every call answers a code, and `code()`
 * and `detail()` tell of the last one.
 */
import {
  createFileSync,
  fileClose,
  fileOpen,
  fileReadAt,
  fileSize,
  mkdirSyncMode,
  readdirSync,
  renameSync,
  statMtimeSync,
  unlinkSync,
  writeFileSync,
} from "nish:fs"
import { expose, Secret, secret } from "nish:secret"
import { split } from "nish/text"

/** The call did what it was asked. */
export const CRED_OK: i32 = 0

/** The store holds nothing for that account. */
export const CRED_E_NOT_FOUND: i32 = -1

/** Another writer holds the lock; `detail()` gives the lock's age. */
export const CRED_E_LOCKED: i32 = -2

/** The store is damaged, unsafe to use, or could not be read or written; see `detail()`. */
export const CRED_E_STORE: i32 = -3

/** No usable directory: no absolute base in the environment, or a service name that is no directory name. */
export const CRED_E_LOCATION: i32 = -4

/** The account name is empty or longer than `CRED_MAX_ACCOUNT` bytes. */
export const CRED_E_ACCOUNT: i32 = -5

/** Keep secrets in files only this user can read. */
export const CRED_BACKEND_FILE: i32 = 1

/** The longest account name, in bytes: its hex and a temporary suffix fit one 255-byte file name. */
export const CRED_MAX_ACCOUNT: i32 = 100

/** The largest secret, in bytes. */
export const CRED_MAX_SECRET: i32 = 65536

/** The largest index read or written, in bytes: some five thousand of the longest names. */
const MAX_INDEX: i32 = 1048576

/** The most of a lock file that is read; a real one is under 64 bytes. */
const MAX_LOCK: i32 = 256

/** The latest mtime believed, in milliseconds. */
const MAX_MTIME: f64 = 9000000000000

const NANOS_PER_SECOND: i64 = 1000000000

/** Random bytes in a lock's token. */
const TOKEN_BYTES: i32 = 16

/** The length of what `replaceFile` adds to a name: a dot, a token in hex, `.tmp`. */
const TEMP_SUFFIX: i32 = 37

const INDEX_NAME: string = "credentials.index"
const LOCK_NAME: string = "credentials.lock"
const INDEX_HEADER: string = "nish-credential 1"

/** How the index names the file backend, with the space that ends it. */
const FILE_PREFIX: string = "file "

const KIND_DIRECTORY: i64 = 0x4000
const KIND_FILE: i64 = 0x8000

/** What `inspect` answers. */
const PATH_MISSING: i32 = 0
const PATH_PRIVATE: i32 = 1
const PATH_REFUSED: i32 = 2

/** The value of a lowercase hex digit, or -1. */
const hexValue = (c: i32): i32 => {
  if (c >= 48 && c <= 57) {
    return c - 48
  }
  return c >= 97 && c <= 102 ? c - 87 : -1
}

/** The lowercase hex digit for 0 to 15. */
const hexDigit = (v: i32): u8 => (v < 10 ? toU8(toI32(48) + (v & 15)) : toU8(toI32(87) + (v & 15)))

/** Two lowercase hex digits for each byte. */
const hexOf = (bytes: readonly u8[]): string => {
  const out: u8[] = []
  for (const b of bytes) {
    const v: i32 = toI32(b)
    out.push(hexDigit((v >> 4) & 15))
    out.push(hexDigit(v & 15))
  }
  return String.fromBytes(out, 0, out.length)
}

/** The bytes of a string. */
const bytesOf = (text: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i = i + 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
  return out
}

/** Whether `hex` is a name `hexOf` writes for an account that is allowed. */
const validName = (hex: string): boolean => {
  const length: i32 = toI32(hex.length)
  if (length === 0 || length > CRED_MAX_ACCOUNT * 2 || length % 2 !== 0) {
    return false
  }
  for (let i: i32 = 0; i < toI32(hex.length); i = i + 1) {
    if (hexValue(toI32(hex.charCodeAt(i))) < 0) {
      return false
    }
  }
  return true
}

/** The account a `validName` stands for. */
const accountOf = (hex: string): string => {
  const out: u8[] = []
  let high: i32 = -1
  for (let i: i32 = 0; i < toI32(hex.length); i = i + 1) {
    const digit: i32 = hexValue(toI32(hex.charCodeAt(i)))
    if (high < 0) {
      high = digit
    } else {
      out.push(toU8(((high & 15) << 4) | (digit & 15)))
      high = -1
    }
  }
  return String.fromBytes(out, 0, out.length)
}

/** Whether `service` names one directory below the base and nothing else. */
const validService = (service: string): boolean => {
  if (service === "" || service === "." || toI32(service.indexOf("..")) >= 0) {
    return false
  }
  for (let i: i32 = 0; i < toI32(service.length); i = i + 1) {
    const c: i32 = toI32(service.charCodeAt(i))
    if (c < 32 || c === 47 || c === 127) {
      return false
    }
  }
  return true
}

/** The directory services live in, or "" when the environment names no absolute one. */
const baseDirectory = (): string => {
  if (process.platform !== "darwin") {
    const xdg: string | null = getenv("XDG_CONFIG_HOME")
    if (xdg !== null && xdg.startsWith("/")) {
      return xdg
    }
  }
  const home: string | null = getenv("HOME")
  if (home === null || !home.startsWith("/")) {
    return ""
  }
  return process.platform === "darwin" ? `${home}/Library/Application Support` : `${home}/.config`
}

/**
 * Whether `path` is missing, is of `kind` with this user its owner and no
 * permission for anyone else, or is anything else. It is looked at, not
 * followed, so a link is refused.
 */
const inspect = (path: string, kind: i64): i32 => {
  const looked = lstatOwnerModeSync(path)
  if (looked.isErr()) {
    return looked.error === 2 ? PATH_MISSING : PATH_REFUSED
  }
  const om: i64 = looked.value
  const owner: i64 = (om >> 32) & 0xffffffff
  if (owner !== geteuid() || (om & 0xf000) !== kind || (om & 0o077) !== 0) {
    return PATH_REFUSED
  }
  return PATH_PRIVATE
}

/**
 * The whole of a file of at most `max` bytes in a fresh array, or null. Bytes
 * of a read that failed are zeroed before they are dropped, because the file
 * may be a secret.
 */
const readWhole = (path: string, max: i32): u8[] | null => {
  const opened = fileOpen(path)
  if (opened.isErr()) {
    return null
  }
  const fd: i32 = opened.value
  const size: i64 = fileSize(fd).unwrapOr(toI64(-1))
  if (size < 0 || size > toI64(max)) {
    fileClose(fd).isOk()
    return null
  }
  const n: i32 = toI32(size)
  if (n < 0) {
    fileClose(fd).isOk()
    return null
  }
  const bytes: u8[] = new Array<u8>(n)
  let got: i32 = 0
  if (n > 0 && n <= toI32(bytes.length)) {
    got = fileReadAt(fd, bytes, 0, n, toI64(0)).unwrapOr(toI32(-1))
  }
  fileClose(fd).isOk()
  if (got !== n) {
    secureZero(bytes)
    return null
  }
  return bytes
}

/** `readWhole` as text, for the index and the lock, which hold no secret. */
const readText = (path: string, max: i32): string | null => {
  const read: u8[] | null = readWhole(path, max)
  if (read === null) {
    return null
  }
  const bytes: u8[] = read
  return String.fromBytes(bytes, 0, bytes.length)
}

/**
 * Puts `bytes` at `path` whole or not at all: a new 0600 file beside it, then a
 * rename over it. The new file is made empty and exclusively first, so its
 * mode is set before a byte of the secret is in it.
 */
const replaceFile = (path: string, bytes: readonly u8[], token: string): boolean => {
  const temp: string = `${path}.${token}.tmp`
  if (createFileSync(temp, "", 0o600).isErr()) {
    return false
  }
  if (writeFileSync(temp, bytes).isErr() || renameSync(temp, path).isErr()) {
    unlinkSync(temp).isOk()
    return false
  }
  return true
}

/**
 * Whether `name` is one `replaceFile` gives a temporary file: the index's name
 * or an account's hex, two digits a byte, then a dot, a token and `.tmp`. A
 * program may keep files of its own in the directory, and its `.tmp` files are
 * not ours to remove.
 */
const isTemporary = (name: string): boolean => {
  const length: i32 = toI32(name.length)
  if (!name.endsWith(".tmp")) {
    return false
  }
  const dot: i32 = length - TEMP_SUFFIX
  const forIndex: boolean = dot === toI32(INDEX_NAME.length) && name.startsWith(INDEX_NAME)
  for (let i: i32 = 0; i < toI32(name.length) && i < length - 4; i = i + 1) {
    const c: i32 = toI32(name.charCodeAt(i))
    if (i === dot ? c !== 46 : (i > dot || !forIndex) && hexValue(c) < 0) {
      return false
    }
  }
  return forIndex || (dot > 0 && dot % 2 === 0 && dot <= CRED_MAX_ACCOUNT * 2)
}

/** Removes the temporary files a killed writer left, each of which may hold a secret. */
const sweep = (dir: string): void => {
  const listed = readdirSync(dir)
  if (listed.isErr()) {
    return
  }
  for (const name of listed.value) {
    if (isTemporary(name)) {
      unlinkSync(`${dir}/${name}`).isOk()
    }
  }
}

/** The hex names in an index, or null when it is not one `indexText` wrote. */
const parseIndex = (text: string): string[] | null => {
  const lines: string[] = split(text, "\n")
  const names: string[] = []
  const seen = new Set<string>()
  let ended: boolean = false
  for (let i: i32 = 0; i < toI32(lines.length); i = i + 1) {
    const line: string = lines[i]
    if (i === 0) {
      if (line !== INDEX_HEADER) {
        return null
      }
    } else if (ended) {
      // Only the empty piece after the last newline may follow the count line.
      return line === "" && i === toI32(lines.length) - 1 ? names : null
    } else if (line === `end ${names.length}`) {
      ended = true
    } else {
      if (toI32(line.length) < 5 || !line.startsWith(FILE_PREFIX)) {
        return null
      }
      const name: string = line.slice(5)
      if (!validName(name) || seen.has(name)) {
        return null
      }
      seen.add(name)
      names.push(name)
    }
  }
  return null
}

/** The index that lists `names`. */
const indexText = (names: readonly string[]): string => {
  const listed: string = names.length > 0 ? `${FILE_PREFIX}${names.join(`\n${FILE_PREFIX}`)}\n` : ""
  return `${INDEX_HEADER}\n${listed}end ${names.length}\n`
}

/** The decimal number `text` is, or -1. */
const parseSeconds = (text: string): i64 => {
  if (text === "") {
    return toI64(-1)
  }
  let value: i64 = 0
  for (let i: i32 = 0; i < toI32(text.length); i = i + 1) {
    const digit: i32 = toI32(text.charCodeAt(i)) - 48
    if (digit < 0 || digit > 9) {
      return toI64(-1)
    }
    if (value < 0 || value > 1000000000) {
      return toI64(-1)
    }
    value = value * 10 + toI64(digit)
  }
  return value
}

/** Seconds since the lock at `path` was taken: from the time in it, or its mtime when it holds none. */
const lockAge = (path: string): i64 => {
  const now: i64 = wallClockNanos() / NANOS_PER_SECOND
  const text: string | null = readText(path, MAX_LOCK)
  let since: i64 = toI64(-1)
  if (text !== null) {
    const parts: string[] = split(text, " ")
    if (parts.length === 2) {
      since = parseSeconds(parts[1])
    }
  }
  if (since < 0) {
    const mtime: f64 = statMtimeSync(path).unwrapOr(toF64(0))
    if (!(mtime > toF64(0)) || mtime > MAX_MTIME) {
      return 0
    }
    since = toI64(mtime) / 1000
  }
  if (since < 0 || now < since) {
    return 0
  }
  return now - since
}

/** A copy of a secret's bytes, which its caller zeroes. */
const plainCopy = (bytes: u8[]): u8[] => {
  const n: i32 = toI32(bytes.length)
  const out: u8[] = new Array<u8>(n)
  for (let i: i32 = 0; i < toI32(bytes.length) && i < toI32(out.length); i = i + 1) {
    out[i] = bytes[i]
  }
  return out
}

/** The secrets of one service. */
export class CredentialStore {
  private readonly dir: string
  private readonly base: string
  private readonly usable: boolean
  private lastCode: i32
  private lastDetail: string

  /**
   * Names a store; nothing is read or made until a call needs it. A service or
   * a backend that cannot be used is answered by every call, and by `code()`
   * at once.
   *
   * @param service The program the secrets belong to, which names a directory: no `/`, `..`, NUL or control character.
   * @param backend Where secrets are kept: `CRED_BACKEND_FILE`.
   */
  constructor(service: string, backend: i32) {
    const base: string = baseDirectory()
    const named: boolean = validService(service)
    this.base = base
    this.dir = `${base}/${service}`
    this.lastCode = CRED_OK
    this.lastDetail = ""
    if (!named) {
      this.lastCode = CRED_E_LOCATION
      this.lastDetail = "the service name cannot name a directory"
    } else if (base === "") {
      this.lastCode = CRED_E_LOCATION
      this.lastDetail = "neither XDG_CONFIG_HOME nor HOME gives an absolute path"
    } else if (backend !== CRED_BACKEND_FILE) {
      this.lastCode = CRED_E_STORE
      this.lastDetail = "this build has no such backend"
    }
    this.usable = this.lastCode === CRED_OK
  }

  /**
   * Reads a secret.
   *
   * @param account Whose secret.
   * @returns The secret, which the caller wipes, or null: `code()` is then `CRED_E_NOT_FOUND` or an error.
   */
  get(account: string): Secret<u8[]> | null {
    if (!this.ready(account)) {
      return null
    }
    const names: string[] | null = this.readNames()
    if (names === null) {
      return null
    }
    const name: string = hexOf(bytesOf(account))
    const path: string = `${this.dir}/${name}`
    if (toI32(names.indexOf(name)) < 0) {
      this.refuse(PATH_MISSING, path)
      return null
    }
    const state: i32 = inspect(path, KIND_FILE)
    if (state !== PATH_PRIVATE) {
      this.refuse(state, path)
      return null
    }
    const bytes: u8[] | null = readWhole(path, CRED_MAX_SECRET)
    if (bytes === null) {
      // A delete may have come between the look and the open.
      this.refuse(inspect(path, KIND_FILE), path)
      return null
    }
    this.finish(CRED_OK, "")
    return secret(bytes)
  }

  /**
   * Stores a secret, in place of the one the account had.
   *
   * @param account Whose secret: 1 to `CRED_MAX_ACCOUNT` bytes.
   * @param value The secret, of at most `CRED_MAX_SECRET` bytes. It is borrowed: the caller still wipes it.
   * @returns `CRED_OK` or an error code. After an error the account's old secret is still the one stored.
   */
  set(account: string, value: Secret<u8[]>): i32 {
    if (!this.ready(account)) {
      return this.lastCode
    }
    if (expose(value, (bytes: u8[]): i32 => toI32(bytes.length)) > CRED_MAX_SECRET) {
      return this.finish(CRED_E_STORE, `the secret is over ${CRED_MAX_SECRET} bytes`)
    }
    // The base is one level at most: XDG asks for 0700 when it has to be made.
    mkdirSyncMode(this.base, 0o700).isOk()
    mkdirSyncMode(this.dir, 0o700).isOk()
    const token: string = this.lock()
    if (token === "") {
      return this.lastCode
    }
    this.store(hexOf(bytesOf(account)), value, token)
    this.unlock(token)
    return this.lastCode
  }

  /**
   * Removes an account's secret.
   *
   * The secret goes first, then the list, so `CRED_E_STORE` can mean only the list
   * was not written. `get` tells which. Once the disk can be written, a second
   * `delete` finishes the work: `CRED_E_NOT_FOUND` if the secret was already gone.
   *
   * @param account Whose secret.
   * @returns `CRED_OK`, `CRED_E_NOT_FOUND` when there was none, or an error code.
   */
  delete(account: string): i32 {
    if (!this.ready(account)) {
      return this.lastCode
    }
    if (inspect(this.dir, KIND_DIRECTORY) === PATH_MISSING) {
      return this.refuse(PATH_MISSING, this.dir)
    }
    const token: string = this.lock()
    if (token === "") {
      return this.lastCode
    }
    this.remove(hexOf(bytesOf(account)), token)
    this.unlock(token)
    return this.lastCode
  }

  /**
   * The accounts that have a secret, in the order they were first stored.
   *
   * @returns Their names; empty after an error, which `code()` tells from a store that is empty.
   */
  accounts(): string[] {
    const out: string[] = []
    if (!this.usable) {
      return out
    }
    const names: string[] | null = this.readNames()
    if (names === null) {
      return out
    }
    // An index is written before a new secret and after a removed one, so a
    // writer that is killed, or whose second write fails, can leave a name
    // with no file, and never the reverse.
    for (const name of names) {
      const path: string = `${this.dir}/${name}`
      if (inspect(path, KIND_FILE) !== PATH_MISSING) {
        out.push(accountOf(name))
      }
    }
    this.finish(CRED_OK, "")
    return out
  }

  /**
   * Removes the lock, whoever holds it, and the temporary files its holder
   * left. Call it only when the holder is known to be gone: two writers at
   * once can lose one of their changes.
   *
   * @returns `CRED_OK`, also when there was no lock, or an error code.
   */
  breakLock(): i32 {
    if (!this.usable) {
      return this.lastCode
    }
    const state: i32 = inspect(this.dir, KIND_DIRECTORY)
    if (state === PATH_MISSING) {
      return this.finish(CRED_OK, "")
    }
    if (state === PATH_REFUSED) {
      return this.finish(CRED_E_STORE, `${this.dir} is not a directory only this user can reach`)
    }
    const removed = unlinkSync(`${this.dir}/${LOCK_NAME}`)
    if (removed.isErr() && removed.error !== 2) {
      return this.finish(CRED_E_STORE, `${this.dir}/${LOCK_NAME} could not be removed`)
    }
    const token: string = this.lock()
    if (token !== "") {
      this.unlock(token)
    } else if (this.lastCode !== CRED_E_LOCKED) {
      return this.lastCode
    }
    // A writer that took the lock in between removes the leftovers itself.
    return this.finish(CRED_OK, "")
  }

  /**
   * What the last call answered.
   *
   * @returns `CRED_OK` or a `CRED_E` code.
   */
  code(): i32 {
    return this.lastCode
  }

  /**
   * Why the last call failed, for a person to read. It never holds a secret.
   *
   * @returns One line, or "" after a call that worked.
   */
  detail(): string {
    return this.lastDetail
  }

  /** Records what a call answers. */
  private finish(code: i32, detail: string): i32 {
    this.lastCode = code
    this.lastDetail = detail
    return code
  }

  /** The answer for an account file that `inspect` did not pass, or that would not read. */
  private refuse(state: i32, path: string): i32 {
    if (state === PATH_MISSING) {
      return this.finish(CRED_E_NOT_FOUND, "no secret for that account")
    }
    const why: string =
      state === PATH_REFUSED ? "is not a file only this user can reach" : "could not be read"
    return this.finish(CRED_E_STORE, `${path} ${why}`)
  }

  /** Whether the store and the account name can be used; no file is touched. */
  private ready(account: string): boolean {
    if (!this.usable) {
      return false
    }
    const length: i32 = toI32(account.length)
    if (length === 0 || length > CRED_MAX_ACCOUNT) {
      this.finish(CRED_E_ACCOUNT, `an account name is 1 to ${CRED_MAX_ACCOUNT} bytes`)
      return false
    }
    return true
  }

  /** The index's names, empty when nothing was stored yet, or null with the code set. */
  private readNames(): string[] | null {
    const none: string[] = []
    const home: i32 = inspect(this.dir, KIND_DIRECTORY)
    if (home === PATH_MISSING) {
      return none
    }
    if (home === PATH_REFUSED) {
      this.finish(CRED_E_STORE, `${this.dir} is not a directory only this user can reach`)
      return null
    }
    const path: string = `${this.dir}/${INDEX_NAME}`
    const state: i32 = inspect(path, KIND_FILE)
    if (state === PATH_MISSING) {
      return none
    }
    if (state === PATH_REFUSED) {
      this.refuse(PATH_REFUSED, path)
      return null
    }
    const text: string | null = readText(path, MAX_INDEX)
    const names: string[] | null = text === null ? null : parseIndex(text)
    if (names === null) {
      this.finish(CRED_E_STORE, `${path} is damaged`)
    }
    return names
  }

  /** Writes the index, setting the code when it cannot. */
  private writeNames(names: readonly string[], token: string): boolean {
    const path: string = `${this.dir}/${INDEX_NAME}`
    const text: string = indexText(names)
    if (toI32(text.length) > MAX_INDEX) {
      this.finish(CRED_E_STORE, "the store is full")
      return false
    }
    if (!replaceFile(path, bytesOf(text), token)) {
      this.finish(CRED_E_STORE, `${path} could not be written`)
      return false
    }
    return true
  }

  /** `set` with the lock held. */
  private store(name: string, value: Secret<u8[]>, token: string): i32 {
    const names: string[] | null = this.readNames()
    if (names === null) {
      return this.lastCode
    }
    const path: string = `${this.dir}/${name}`
    if (inspect(path, KIND_FILE) === PATH_REFUSED) {
      return this.refuse(PATH_REFUSED, path)
    }
    if (toI32(names.indexOf(name)) < 0) {
      names.push(name)
      if (!this.writeNames(names, token)) {
        return this.lastCode
      }
    }
    const plain: u8[] = expose(value, plainCopy)
    const written: boolean = replaceFile(path, plain, token)
    secureZero(plain)
    return written ? this.finish(CRED_OK, "") : this.finish(CRED_E_STORE, `${path} could not be written`)
  }

  /** `delete` with the lock held. */
  private remove(name: string, token: string): i32 {
    const names: string[] | null = this.readNames()
    if (names === null) {
      return this.lastCode
    }
    const path: string = `${this.dir}/${name}`
    const state: i32 = inspect(path, KIND_FILE)
    if (state === PATH_REFUSED) {
      return this.refuse(PATH_REFUSED, path)
    }
    if (state === PATH_PRIVATE && unlinkSync(path).isErr()) {
      return this.finish(CRED_E_STORE, `${path} could not be removed`)
    }
    // A loop, because `filter` has an index site that a caller compiled
    // under `--number-mode f64` cannot prove, and this module may not panic.
    const kept: string[] = []
    for (const other of names) {
      if (other === name) {
        continue
      }
      kept.push(other)
    }
    if (kept.length !== names.length && !this.writeNames(kept, token)) {
      return this.lastCode
    }
    return state === PATH_PRIVATE ? this.finish(CRED_OK, "") : this.refuse(PATH_MISSING, path)
  }

  /** Takes the lock and removes what a killed writer left: the token it is stamped with, or "" with the code set. */
  private lock(): string {
    const state: i32 = inspect(this.dir, KIND_DIRECTORY)
    if (state !== PATH_PRIVATE) {
      const why: string =
        state === PATH_MISSING ? "could not be made" : "is not a directory only this user can reach"
      this.finish(CRED_E_STORE, `${this.dir} ${why}`)
      return ""
    }
    const drawn: u8[] = new Array<u8>(TOKEN_BYTES)
    if (crypto.getRandomValues(drawn).isErr()) {
      this.finish(CRED_E_STORE, "the operating system gave no randomness")
      return ""
    }
    const token: string = hexOf(drawn)
    const path: string = `${this.dir}/${LOCK_NAME}`
    const made = createFileSync(path, `${token} ${wallClockNanos() / NANOS_PER_SECOND}`, 0o600)
    if (made.isOk()) {
      sweep(this.dir)
      return token
    }
    if (made.error !== 17) {
      this.finish(CRED_E_STORE, `${path} could not be made`)
    } else if (inspect(path, KIND_FILE) === PATH_REFUSED) {
      this.refuse(PATH_REFUSED, path)
    } else {
      this.finish(CRED_E_LOCKED, `the lock has been held for ${lockAge(path)} s`)
    }
    return ""
  }

  /** Gives the lock back, unless `breakLock` gave it to someone else meanwhile. */
  private unlock(token: string): void {
    const path: string = `${this.dir}/${LOCK_NAME}`
    const text: string | null = readText(path, MAX_LOCK)
    if (text !== null && text.startsWith(token)) {
      unlinkSync(path).isOk()
    }
  }
}
