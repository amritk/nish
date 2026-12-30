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
 * Three backends keep the secrets: files (`CRED_BACKEND_FILE`), the macOS
 * Keychain (`CRED_BACKEND_KEYCHAIN`) and the Linux Secret Service
 * (`CRED_BACKEND_SECRET_SERVICE`). `CRED_BACKEND_AUTO` picks one for each
 * account. All keep one directory for a service:
 * `$XDG_CONFIG_HOME/<service>` when that variable is an absolute path, else
 * `$HOME/.config/<service>`, and `$HOME/Library/Application Support/<service>`
 * on macOS. The directory is mode 0700 and every file in it 0600:
 *
 * - `<hex of the account>` — the secret's bytes, as they are. The file backend
 *   writes these; the other two do not.
 * - `credentials.index` — the accounts and the backend that holds each, ending
 *   in a count line. It holds no secret. A line that starts with `file+` is an
 *   account whose secret is in a file and who may still have an item in the
 *   store the line names, which `delete` removes too.
 * - `credentials.lock` — there while a writer works.
 *
 * A directory or file that is a link, that another user owns, or that has any
 * group or other permission bit is refused with `CRED_E_STORE`.
 *
 * **A secret in a file is not encrypted.** Anything that runs as this user can
 * read it, and so can a backup of the directory. What is not covered is listed
 * in docs/security/credential.md.
 *
 * **The Keychain backend** runs `/usr/bin/security -i`, macOS's own tool, and
 * sends it one command on its standard input, so a secret is never in an
 * argument list, which every process can read. The Keychain item has the
 * service and the account as its own, and holds the secret in base64 after
 * `nish-credential:`. The tool reads short lines, so a secret there is at most
 * about 2,900 bytes, less for a long service or account. An item made by
 * `security` can be read by whatever runs `security` as this user while the
 * Keychain is unlocked.
 *
 * **The Secret Service backend** runs `secret-tool`, from libsecret, and sends
 * it the secret on its standard input, in the same form. The program is looked
 * for in the absolute entries of `PATH` only. Its item has the attributes
 * `service` and `account`. The tool keeps 8,192 bytes of what it is sent and
 * drops the rest, so a secret there is at most 6,129 bytes. It reads its
 * arguments in the locale's encoding, so a service or account that is not ASCII
 * needs a UTF-8 locale. Any program on this user's session bus can read the item
 * while its collection is unlocked.
 *
 * **The auto backend** tries the system's own store, the Keychain on macOS and
 * the Secret Service on Linux, and **keeps the secret in a file, unencrypted,**
 * when that store cannot be reached or refuses it. The exception is an account
 * whose secret that store already holds: when the old secret cannot be read or
 * removed, `set` answers `CRED_E_STORE`. `backendOf` says where an account's
 * secret is. A later `set` tries the system's store again, and removes the file
 * once the secret is there.
 *
 * On Android there is no such store for a program to ask, so the auto backend is
 * files there, and a store made for the Keychain or the Secret Service answers
 * `CRED_E_STORE`.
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
  realpathSync,
  renameSync,
  statMtimeSync,
  unlinkSync,
  writeFileSync,
} from "nish:fs"
import { expose, exposeWith, Secret, secret, wipe } from "nish:secret"
import { base64StdPadDecodeRange, base64StdPadEncodeRange } from "nish/crypto/base64url"
import { timingSafeEqual } from "nish/crypto/ct"
import { split, splitLimit } from "nish/text"

/** The call did what it was asked. */
export const CRED_OK: i32 = 0

/** The store holds nothing for that account. */
export const CRED_E_NOT_FOUND: i32 = -1

/** Another writer holds the lock; `detail()` gives the lock's age. */
export const CRED_E_LOCKED: i32 = -2

/** The store is damaged, unsafe to use, or could not be read or written; see `detail()`. */
export const CRED_E_STORE: i32 = -3

/** No usable directory: no absolute base in the environment, a service name that is no directory name, or a keychain path that is refused. */
export const CRED_E_LOCATION: i32 = -4

/** The account name is empty, longer than `CRED_MAX_ACCOUNT` bytes, or has a control character, which only the file backend takes. */
export const CRED_E_ACCOUNT: i32 = -5

/** Keep secrets in files only this user can read. */
export const CRED_BACKEND_FILE: i32 = 1

/** Keep secrets in the macOS Keychain. A store made with it on another system cannot be used. */
export const CRED_BACKEND_KEYCHAIN: i32 = 2

/** Keep secrets in the Linux Secret Service, through `secret-tool`. A store made with it on another system cannot be used. */
export const CRED_BACKEND_SECRET_SERVICE: i32 = 3

/** Keep secrets in the system's own store, and in a file, unencrypted, when that store cannot be reached or refuses one. */
export const CRED_BACKEND_AUTO: i32 = 4

/** The longest account name, in bytes: its hex and a temporary suffix fit one 255-byte file name. */
export const CRED_MAX_ACCOUNT: i32 = 100

/** The largest secret, in bytes. What the Keychain and Secret Service backends take is smaller: see the module's comment. */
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

/** What an index line starts with: the backend that holds the account, and a space. */
const FILE_PREFIX: string = "file "
/** Before the line of an item that may be there too, for an account whose secret is in a file. */
const MARK: string = "file+"
/** What every line starts with whose secret is in a file. */
const IN_FILE: string = "file"
const KEYCHAIN_PREFIX: string = "keychain "
const SERVICE_PREFIX: string = "secret-service "

/** macOS's Keychain tool, by its whole path: a bare name would run whatever `PATH` finds first. */
const SECURITY: string = "/usr/bin/security"

/** `errSecItemNotFound`, -25300, as an exit status: its low byte. */
const SECURITY_NOT_FOUND: i32 = 44

/** `errSecInteractionNotAllowed`, -25308, as an exit status: a locked Keychain that cannot ask. */
const SECURITY_LOCKED: i32 = 36

/** libsecret's tool, which is looked for in the absolute entries of `PATH`. */
const SECRET_TOOL: string = "secret-tool"
const NO_SECRET: string = "no secret for that account"

/** Why nothing can be asked of the Secret Service. */
const NO_SECRET_TOOL: string = "no absolute PATH entry has secret-tool"

/** Why an account name that a tool could not be given is refused. */
const CONTROL_IN_ACCOUNT: string = "only the file backend takes a control character in an account name"

/** How long one command may take, in milliseconds. The system may be asking the user to unlock its store. */
const COMMAND_TIMEOUT: i32 = 60000

/**
 * The longest command line, in bytes, with its newline. `security` reads a line
 * into 4096 bytes and runs what is left over as the next command.
 */
const MAX_COMMAND: i32 = 4000

/**
 * The longest value `secret-tool` is sent, in bytes. It keeps the first 8192 of
 * a longer one, says so, and exits 0.
 */
const MAX_VALUE: i32 = 8191

/**
 * What an item's value starts with, before the base64. With it the value
 * is always printable, so `security` never prints it as hex, and a value the
 * store did not write is told apart.
 */
const VALUE_PREFIX: string = "nish-credential:"

const KIND_DIRECTORY: i64 = 0x4000
const KIND_FILE: i64 = 0x8000

/** What `inspect` answers. */
enum PathState {
  Missing = 0,
  Private = 1,
  Refused = 2,
}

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

/** Whether `text` has a control character, one of which would end a command line early. */
const hasControl = (text: string): boolean => {
  for (let i: i32 = 0; i < toI32(text.length); i = i + 1) {
    const c: i32 = toI32(text.charCodeAt(i))
    if (c < 32 || c === 127) {
      return true
    }
  }
  return false
}

/** Whether `service` names one directory below the base and nothing else. */
const validService = (service: string): boolean => {
  if (service === "" || service === "." || toI32(service.indexOf("..")) >= 0) {
    return false
  }
  return toI32(service.indexOf("/")) < 0 && !hasControl(service)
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
const inspect = (path: string, kind: i64): PathState => {
  const looked = lstatOwnerModeSync(path)
  if (looked.isErr()) {
    return looked.error === 2 ? PathState.Missing : PathState.Refused
  }
  const om: i64 = looked.value
  const owner: i64 = (om >> 32) & 0xffffffff
  if (owner !== geteuid() || (om & 0xf000) !== kind || (om & 0o077) !== 0) {
    return PathState.Refused
  }
  return PathState.Private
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

/** The line that names the item an account may have in a system's store, or "" when it has only a file. */
const itemOf = (entry: string): string => {
  if (toI32(entry.length) >= 5 && entry.startsWith(MARK)) {
    return entry.slice(5)
  }
  return entry.startsWith(FILE_PREFIX) ? "" : entry
}

/** The hex name in an index line, or "" when the line names no backend. */
const nameOf = (entry: string): string => {
  if (toI32(entry.length) >= 5 && entry.startsWith(FILE_PREFIX)) {
    return entry.slice(5)
  }
  if (toI32(entry.length) >= 9 && entry.startsWith(KEYCHAIN_PREFIX)) {
    return entry.slice(9)
  }
  if (toI32(entry.length) >= 15 && entry.startsWith(SERVICE_PREFIX)) {
    return entry.slice(15)
  }
  const item: string = itemOf(entry)
  return item === "" || item === entry || item.startsWith(IN_FILE) ? "" : nameOf(item)
}

/** The line of `entries` that names `name`, or "". */
const entryOf = (entries: readonly string[], name: string): string => {
  // An entry is a backend, a space and a hex name, so its end tells.
  const end: string = ` ${name}`
  for (const entry of entries) {
    if (entry.endsWith(end)) {
      return entry
    }
  }
  return ""
}

/** The lines of an index that name an account, or null when it is not one `indexText` wrote. */
const parseIndex = (text: string): string[] | null => {
  const lines: string[] = split(text, "\n")
  const entries: string[] = []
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
      return line === "" && i === toI32(lines.length) - 1 ? entries : null
    } else if (line.startsWith("end ") && line === `end ${entries.length}`) {
      ended = true
    } else {
      const name: string = nameOf(line)
      if (!validName(name) || seen.has(name)) {
        return null
      }
      seen.add(name)
      entries.push(line)
    }
  }
  return null
}

/** The index file that lists `entries` with the line `had` made `line`: "" for `had` adds it, "" for `line` drops it. */
const indexText = (entries: readonly string[], had: string, line: string): string => {
  // Not `filter`: it has an index site that a caller compiled under
  // `--number-mode f64` cannot prove, and this module may not panic.
  const lines: string[] = [INDEX_HEADER]
  for (const entry of entries) {
    if (entry !== had) {
      lines.push(entry)
    } else if (line !== "") {
      lines.push(line)
    }
  }
  if (had === "" && line !== "") {
    lines.push(line)
  }
  lines.push(`end ${lines.length - 1}`)
  return `${lines.join("\n")}\n`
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

/**
 * `text` as one argument for `security -i`: inside double quotes only a
 * backslash escapes, so a backslash and a double quote each get one before
 * them. Its caller has refused control characters, which nothing escapes.
 */
const quoted = (text: string): string => {
  const out: u8[] = [34]
  for (let i: i32 = 0; i < toI32(text.length); i = i + 1) {
    const c: i32 = toI32(text.charCodeAt(i))
    if (c === 34 || c === 92) {
      out.push(92)
    }
    out.push(toU8(c))
  }
  out.push(34)
  return String.fromBytes(out, 0, out.length)
}

/** What goes before and after the secret's base64 in what a tool is sent, and the most bytes it takes. */
class InputEnds {
  readonly head: string
  readonly tail: string
  readonly most: i32

  constructor(head: string, tail: string, most: i32) {
    this.head = head
    this.tail = tail
    this.most = most
  }
}

/** Writes `text` into `out` from `at`, and answers the index past it. */
const putText = (out: u8[], at: i32, text: string): i32 => {
  let j: i32 = at
  for (let i: i32 = 0; i < toI32(text.length) && j >= 0 && j < toI32(out.length); i = i + 1) {
    out[j] = toU8(text.charCodeAt(i))
    j = j + 1
  }
  return j
}

/**
 * What a tool is sent to store `bytes`, or an empty array when it would pass
 * `ends.most`. It is made once, at its size, so the secret is in no array but
 * this one, which the caller zeroes.
 */
const toolInput = (bytes: u8[], ends: InputEnds): u8[] => {
  const empty: u8[] = []
  const count: i32 = toI32(bytes.length)
  const before: i32 = toI32(ends.head.length)
  const after: i32 = toI32(ends.tail.length)
  if (count > MAX_VALUE || before > MAX_VALUE || after > MAX_VALUE) {
    return empty
  }
  const size: i32 = before + ((count + 2) / 3) * 4 + after
  if (size < 0 || size > MAX_VALUE || size > ends.most) {
    return empty
  }
  const line: u8[] = new Array<u8>(size)
  const from: i32 = putText(line, 0, ends.head)
  const to: i32 = base64StdPadEncodeRange(bytes, 0, count, line, from)
  putText(line, to, ends.tail)
  return line
}

/**
 * The secret in the value a tool printed, or null when it is not one
 * `toolInput` made. `security` ends the value with a newline, and `secret-tool`
 * adds nothing: `after` is how many bytes follow it.
 */
const decodeAnswer = (answer: u8[], after: integer<0, 1>): u8[] | null => {
  const count: i32 = toI32(answer.length)
  const prefix: string = VALUE_PREFIX
  // The prefix's length, as a constant the bounds prover can read.
  const from: i32 = 16
  if (count > MAX_VALUE + 1 || toI32(prefix.length) !== from) {
    return null
  }
  const chars: i32 = count - from - after
  if (chars < 0 || chars > MAX_VALUE || chars % 4 !== 0) {
    return null
  }
  let same: boolean = true
  for (let i: i32 = 0; i < toI32(prefix.length) && i < toI32(answer.length); i = i + 1) {
    same = same && toI32(answer[i]) === toI32(prefix.charCodeAt(i))
  }
  const end: i32 = from + chars
  if (end >= 0 && end < toI32(answer.length)) {
    same = same && answer[end] === 10
  }
  if (!same) {
    return null
  }
  let pad: integer<0, 2> = 0
  const last: i32 = end - 1
  if (last >= 1 && last < toI32(answer.length) && answer[last] === 61) {
    pad = answer[last - 1] === 61 ? 2 : 1
  }
  const size: i32 = (chars >> 2) * 3 - pad
  if (size < 0) {
    return null
  }
  const bytes: u8[] = new Array<u8>(size)
  if (base64StdPadDecodeRange(answer, from, chars, bytes, 0) < 0) {
    secureZero(bytes)
    return null
  }
  return bytes
}

/**
 * Runs `security -i` with one command line on its standard input, adding what
 * it prints to `answer`, and answers its exit status, or below 0 when it could not
 * be started or waited for, or was stopped. The argument list never changes: a secret goes in
 * `line`, which the caller zeroes with `answer`.
 */
const security = (line: readonly u8[], answer: u8[]): i32 => {
  const errors: u8[] = []
  const status: i32 = spawnPipedWithin([SECURITY, "-i"], line, answer, errors, COMMAND_TIMEOUT)
  secureZero(errors)
  return status
}

/**
 * The path of the first `secret-tool` that is a file this user may run in an
 * absolute entry of `PATH`, or "". An empty or relative entry is skipped: it
 * names whatever the working directory holds.
 */
const secretTool = (): string => {
  // Every entry, as `split` gives them. One more call of `split` keeps LLVM from
  // inlining it into `parseIndex`, which every read runs, and costs a read 2%.
  for (const dir of splitLimit(getenv("PATH") ?? "", ":", -1)) {
    if (!dir.startsWith("/")) {
      continue
    }
    const path: string = `${dir}/${SECRET_TOOL}`
    // The entry may be a link, so what it leads to is looked at.
    const mode: i64 = lstatOwnerModeSync(realpathSync(path).unwrapOr(path)).unwrapOr(toI64(0))
    if ((mode & 0xf000) === KIND_FILE && isExecutableSync(path)) {
      return path
    }
  }
  return ""
}

/**
 * Whether a status leaves open what a tool did. Below 0 it was stopped, or
 * could not be started or waited for, which the runtime does not tell apart.
 * Above 128 it was ended by a signal, or gave an error with such a low byte.
 */
const unfinished = (status: i32): boolean => status < 0 || status > 128

/** The secrets of one service. */
export class CredentialStore {
  private readonly dir: string
  private readonly base: string
  private readonly service: string
  private readonly keychain: string
  private lastDetail: string
  private lastCode: i32
  /** Where a secret is put first: never `CRED_BACKEND_AUTO`, but what that means on this system. */
  private readonly backend: i32
  /** Whether a file takes what `backend` does not. */
  private readonly auto: boolean
  private readonly usable: boolean

  /**
   * Names a store; nothing is read or made until a call needs it. A service or
   * a backend that cannot be used is answered by every call, and by `code()`
   * at once.
   *
   * @param service The program the secrets belong to, which names a directory: no `/`, `..`, NUL or control character.
   * @param backend Where `set` keeps a secret: `CRED_BACKEND_FILE`, `CRED_BACKEND_KEYCHAIN`, `CRED_BACKEND_SECRET_SERVICE` or `CRED_BACKEND_AUTO`. `get` and `delete` ask the one that holds the account.
   * @param keychain The absolute path of the Keychain file to use, for a test that must not touch the user's own; "" is the user's. The list of accounts does not say which file holds one, so give a service the same path every time.
   */
  constructor(service: string, backend: i32, keychain: string = "") {
    const base: string = baseDirectory()
    const named: boolean = validService(service)
    this.base = base
    this.dir = `${base}/${service}`
    this.service = service
    // The system's own store, or files where there is none this module runs.
    let own: i32 = CRED_BACKEND_FILE
    if (process.platform === "darwin") {
      own = CRED_BACKEND_KEYCHAIN
    } else if (process.platform === "linux") {
      own = CRED_BACKEND_SECRET_SERVICE
    }
    this.auto = backend === CRED_BACKEND_AUTO
    this.backend = backend === CRED_BACKEND_AUTO ? own : backend
    this.keychain = keychain
    this.lastCode = CRED_OK
    this.lastDetail = ""
    if (!named) {
      this.lastCode = CRED_E_LOCATION
      this.lastDetail = "the service name cannot name a directory"
    } else if (base === "") {
      this.lastCode = CRED_E_LOCATION
      this.lastDetail = "neither XDG_CONFIG_HOME nor HOME gives an absolute path"
    } else if (backend !== CRED_BACKEND_FILE && backend !== CRED_BACKEND_AUTO && backend !== own) {
      this.lastCode = CRED_E_STORE
      this.lastDetail = "this build has no such backend"
    } else if (keychain !== "" && (!keychain.startsWith("/") || hasControl(keychain))) {
      this.lastCode = CRED_E_LOCATION
      this.lastDetail = "the keychain's path is not absolute or has a control character"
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
    const name: string = hexOf(bytesOf(account))
    let entry: string | null = this.lineOf(name)
    while (entry !== null) {
      const found: Secret<u8[]> | null = this.read(entry, name, account)
      if (found !== null) {
        return found
      }
      if (entry === "" || this.lastCode !== CRED_E_NOT_FOUND) {
        return null
      }
      // A `set` may have moved the secret since the list was read, which then
      // names another place.
      const now: string | null = this.lineOf(name)
      if (now === null) {
        return null
      }
      if (now === entry) {
        this.finish(CRED_E_NOT_FOUND, NO_SECRET)
        return null
      }
      entry = now
    }
    return null
  }

  /**
   * Stores a secret, in place of the one the account had. When another backend
   * than this store's holds one, or cannot be asked, the answer is
   * `CRED_E_STORE`: `delete` it first. With `CRED_BACKEND_AUTO` the secret
   * moves between the system's store and a file, and the old copy is removed.
   *
   * @param account Whose secret: 1 to `CRED_MAX_ACCOUNT` bytes, with no control character for any backend but the file's.
   * @param value The secret, of at most `CRED_MAX_SECRET` bytes. It is borrowed: the caller still wipes it.
   * @returns `CRED_OK` or an error code. After an error the account's old secret is still the one stored, unless `detail()` says that a tool did not finish, when either may be, or that there may be an old copy, when the new one is.
   */
  set(account: string, value: Secret<u8[]>): i32 {
    if (!this.ready(account)) {
      return this.lastCode
    }
    if (expose(value, (bytes: u8[]): i32 => toI32(bytes.length)) > CRED_MAX_SECRET) {
      return this.finish(CRED_E_STORE, `the secret is over ${CRED_MAX_SECRET} bytes`)
    }
    const input: u8[] = this.itemInput(account, value)
    if (this.backend !== CRED_BACKEND_FILE && !this.auto && input.length === 0) {
      return this.lastCode
    }
    // The base is one level at most: XDG asks for 0700 when it has to be made.
    mkdirSyncMode(this.base, 0o700).isOk()
    mkdirSyncMode(this.dir, 0o700).isOk()
    const token: string = this.lock()
    if (token !== "") {
      this.store(account, value, input, token)
      this.unlock(token)
    }
    secureZero(input)
    return this.lastCode
  }

  /**
   * Removes an account's secret.
   *
   * An item in the system's store goes first, then the file, then the line in
   * the list. An account that may have an item there is not deleted while that
   * store cannot be asked: the answer is an error and nothing is removed. After
   * another `CRED_E_STORE` some of it may be gone, and `get` may be an error too. A
   * second `delete` finishes the work once what `detail()` names is put right:
   * `CRED_E_NOT_FOUND` if the secret was already gone.
   *
   * @param account Whose secret.
   * @returns `CRED_OK`, `CRED_E_NOT_FOUND` when there was none, or an error code.
   */
  delete(account: string): i32 {
    if (!this.ready(account)) {
      return this.lastCode
    }
    if (inspect(this.dir, KIND_DIRECTORY) === PathState.Missing) {
      return this.refuse(PathState.Missing, this.dir)
    }
    const token: string = this.lock()
    if (token === "") {
      return this.lastCode
    }
    this.remove(account, token)
    this.unlock(token)
    return this.lastCode
  }

  /**
   * Which backend holds an account's secret: with `CRED_BACKEND_AUTO`, whether
   * it is in a file. The Keychain and the Secret Service are not asked, as for
   * `accounts`.
   *
   * @param account Whose secret.
   * @returns `CRED_BACKEND_FILE`, `CRED_BACKEND_KEYCHAIN` or `CRED_BACKEND_SECRET_SERVICE`, or a `CRED_E` code, which is below 0.
   */
  backendOf(account: string): i32 {
    if (!this.ready(account)) {
      return this.lastCode
    }
    const name: string = hexOf(bytesOf(account))
    const listed: string | null = this.lineOf(name)
    const entry: string | null = listed === null ? null : this.settled(listed, name)
    if (entry === null) {
      return this.lastCode
    }
    if (entry === "") {
      return this.finish(CRED_E_NOT_FOUND, NO_SECRET)
    }
    this.finish(CRED_OK, "")
    if (entry.startsWith(IN_FILE)) {
      return CRED_BACKEND_FILE
    }
    return entry.startsWith(KEYCHAIN_PREFIX) ? CRED_BACKEND_KEYCHAIN : CRED_BACKEND_SECRET_SERVICE
  }

  /**
   * The accounts that have a secret, in the order they were first stored. The
   * Keychain and the Secret Service are not asked: an account is listed though
   * its item was removed by another program, and `get` then answers
   * `CRED_E_NOT_FOUND`.
   *
   * @returns Their names; empty after an error, which `code()` tells from a store that is empty.
   */
  accounts(): string[] {
    const out: string[] = []
    if (!this.usable) {
      return out
    }
    const entries: string[] | null = this.readEntries()
    if (entries === null) {
      return out
    }
    // An index is written before a new secret and after a removed one, so a
    // writer that is killed, or whose second write fails, can leave a name
    // with no file, and never the reverse.
    for (const entry of entries) {
      const name: string = nameOf(entry)
      const now: string | null = this.settled(entry, name)
      if (now === null) {
        return []
      }
      if (now !== "") {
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
    const state: PathState = inspect(this.dir, KIND_DIRECTORY)
    if (state === PathState.Missing) {
      return this.finish(CRED_OK, "")
    }
    if (state === PathState.Refused) {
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

  /** An account's index line, "" when it has none, or null with the code set. */
  private lineOf(name: string): string | null {
    const entries: string[] | null = this.readEntries()
    return entries === null ? null : entryOf(entries, name)
  }

  /**
   * The index line `entry`, or "" when it names a file that is not there. A
   * `set` may have moved the secret since the list was read, so it is then read
   * again. Null, with the code set, when it cannot be.
   */
  private settled(entry: string, name: string): string | null {
    const path: string = `${this.dir}/${name}`
    let line: string = entry
    while (line.startsWith(IN_FILE) && inspect(path, KIND_FILE) === PathState.Missing) {
      const now: string | null = this.lineOf(name)
      if (now === null) {
        return null
      }
      if (now === line) {
        return ""
      }
      line = now
    }
    return line
  }

  /** The secret that the index line `entry` names, or null with the code set. */
  private read(entry: string, name: string, account: string): Secret<u8[]> | null {
    const path: string = `${this.dir}/${name}`
    if (entry === "") {
      this.refuse(PathState.Missing, path)
      return null
    }
    if (!entry.startsWith(IN_FILE)) {
      return this.findItem(entry, account)
    }
    const state: PathState = inspect(path, KIND_FILE)
    if (state !== PathState.Private) {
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

  /** The answer for an account file that `inspect` did not pass, or that would not read. */
  private refuse(state: PathState, path: string): i32 {
    if (state === PathState.Missing) {
      return this.finish(CRED_E_NOT_FOUND, NO_SECRET)
    }
    const why: string =
      state === PathState.Refused ? "is not a file only this user can reach" : "could not be read"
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
    if (this.backend !== CRED_BACKEND_FILE && hasControl(account)) {
      this.finish(CRED_E_ACCOUNT, CONTROL_IN_ACCOUNT)
      return false
    }
    return true
  }

  /** The options that name an account's Keychain item. */
  private item(account: string): string {
    return ` -s ${quoted(this.service)} -a ${quoted(account)}`
  }

  /** What ends every command: the Keychain, when it is not the user's own, and the newline. */
  private commandEnd(): string {
    return this.keychain === "" ? "\n" : ` ${quoted(this.keychain)}\n`
  }

  /** What this store's tool is sent to store `value`, or an empty array: for a file, or with why in the code. */
  private itemInput(account: string, value: Secret<u8[]>): u8[] {
    const none: u8[] = []
    if (this.backend === CRED_BACKEND_FILE) {
      return none
    }
    const mac: boolean = this.backend === CRED_BACKEND_KEYCHAIN
    if (!mac && secretTool() === "") {
      this.finish(CRED_E_STORE, NO_SECRET_TOOL)
      return none
    }
    const ends = mac
      ? new InputEnds(
          `add-generic-password -U${this.item(account)} -w ${VALUE_PREFIX}`,
          this.commandEnd(),
          MAX_COMMAND
        )
      : new InputEnds(VALUE_PREFIX, "", MAX_VALUE)
    const input: u8[] = exposeWith(value, ends, toolInput)
    if (input.length === 0) {
      this.finish(
        CRED_E_STORE,
        `the secret is too long for the ${mac ? "Keychain" : "Secret Service"} backend`
      )
    }
    return input
  }

  /**
   * Whether an item that `holder` keeps can be asked for: `here` is whether this
   * is its system. An index line names a holder whatever backend this store was
   * made with, so the account is checked again.
   */
  private askable(here: boolean, holder: string, account: string): boolean {
    if (!here) {
      this.finish(CRED_E_STORE, `${holder} holds that account`)
    } else if (hasControl(account)) {
      this.finish(CRED_E_ACCOUNT, CONTROL_IN_ACCOUNT)
    } else {
      return true
    }
    return false
  }

  /**
   * Runs the `command` that finds or deletes an account's Keychain item, and
   * answers the exit status.
   */
  private runItem(command: string, account: string, answer: u8[]): i32 {
    if (!this.askable(process.platform === "darwin", "a macOS Keychain", account)) {
      return -1
    }
    const line: string = `${command}${this.item(account)}${this.commandEnd()}`
    if (toI32(line.length) > MAX_COMMAND) {
      this.finish(CRED_E_STORE, "the command is too long for the Keychain backend")
      return -1
    }
    const status: i32 = security(bytesOf(line), answer)
    if (status === SECURITY_NOT_FOUND) {
      this.finish(CRED_E_NOT_FOUND, NO_SECRET)
      return status
    }
    return this.answered(SECURITY, status)
  }

  /**
   * Runs one `secret-tool` command on an account's item, with `input` on its
   * standard input, and answers the exit status. The attributes go after `--`,
   * or an account that starts with `-` would be read as an option.
   */
  private runTool(command: string, account: string, input: readonly u8[], answer: u8[]): i32 {
    if (!this.askable(process.platform === "linux", "a Linux Secret Service", account)) {
      return -1
    }
    const tool: string = secretTool()
    if (tool === "") {
      this.finish(CRED_E_STORE, NO_SECRET_TOOL)
      return -1
    }
    const { service } = this
    const args: string[] =
      command === "store"
        ? [tool, command, `--label=${service}`, "--", "service", service, "account", account]
        : [tool, command, "--", "service", service, "account", account]
    const errors: u8[] = []
    const status: i32 = spawnPipedWithin(args, input, answer, errors, COMMAND_TIMEOUT)
    // `search` prints a secret too, and may print it to either stream.
    secureZero(errors)
    return this.answered(tool, status)
  }

  /** Records what a tool's exit status means, and answers it. */
  private answered(tool: string, status: i32): i32 {
    if (status === 0) {
      this.finish(CRED_OK, "")
    } else if (status === SECURITY_LOCKED && tool === SECURITY) {
      this.finish(CRED_E_STORE, "the Keychain is locked")
    } else if (unfinished(status)) {
      this.finish(CRED_E_STORE, `${tool} did not finish: status ${status}`)
    } else {
      this.finish(CRED_E_STORE, `${tool} ended with status ${status}`)
    }
    return status
  }

  /** Whether the item that the index line `entry` names is there: `CRED_OK`, `CRED_E_NOT_FOUND`, or why there is no telling. */
  private lookFor(entry: string, account: string): i32 {
    const answer: u8[] = []
    if (entry.startsWith(KEYCHAIN_PREFIX)) {
      this.runItem("find-generic-password", account, answer)
    } else {
      // `lookup` and `clear` end with 1 for an item that is not there, one that
      // is locked and no service at all. `search` tells them apart.
      const status: i32 = this.runTool("search", account, [], answer)
      if (status === 0 && answer.length === 0) {
        this.finish(CRED_E_NOT_FOUND, NO_SECRET)
      }
    }
    secureZero(answer)
    return this.lastCode
  }

  /** `get` for an account whose index line names an item. */
  private findItem(entry: string, account: string): Secret<u8[]> | null {
    const answer: u8[] = []
    const mac: boolean = entry.startsWith(KEYCHAIN_PREFIX)
    const status: i32 = mac
      ? this.runItem("find-generic-password -w", account, answer)
      : this.runTool("lookup", account, [], answer)
    const bytes: u8[] | null = status === 0 ? decodeAnswer(answer, mac ? 1 : 0) : null
    secureZero(answer)
    if (bytes !== null) {
      return secret(bytes)
    }
    if (status === 0) {
      this.finish(CRED_E_STORE, `the ${mac ? "Keychain" : "Secret Service"} item is not one this store wrote`)
    } else if (!mac && !unfinished(status) && this.lookFor(entry, account) === CRED_OK) {
      this.finish(CRED_E_STORE, "the Secret Service item is locked or could not be read")
    }
    return null
  }

  /** Removes the item that the index line `entry` names: `CRED_OK`, `CRED_E_NOT_FOUND` when there was none, or why it may still be there. */
  private clearItem(entry: string, account: string): i32 {
    const answer: u8[] = []
    if (entry.startsWith(KEYCHAIN_PREFIX)) {
      this.runItem("delete-generic-password", account, answer)
    } else {
      // `clear` removes the unlocked matches, and ends with 0 when a locked one
      // stays, so a `search` has the last word.
      const status: i32 = this.runTool("clear", account, [], answer)
      if (!unfinished(status)) {
        const left: i32 = this.lookFor(entry, account)
        if (left === CRED_OK) {
          this.finish(CRED_E_STORE, "the Secret Service item is locked or could not be removed")
        } else if (left === CRED_E_NOT_FOUND && status === 0) {
          this.finish(CRED_OK, "")
        }
      }
    }
    secureZero(answer)
    return this.lastCode
  }

  /** Stores an item in this store's own backend, and answers the tool's exit status. */
  private putItem(account: string, input: readonly u8[]): i32 {
    const answer: u8[] = []
    const status: i32 =
      this.backend === CRED_BACKEND_KEYCHAIN
        ? this.answered(SECURITY, security(input, answer))
        : this.runTool("store", account, input, answer)
    secureZero(answer)
    return status
  }

  /** The index's lines, empty when nothing was stored yet, or null with the code set. */
  private readEntries(): string[] | null {
    const none: string[] = []
    const home: PathState = inspect(this.dir, KIND_DIRECTORY)
    if (home === PathState.Missing) {
      return none
    }
    if (home === PathState.Refused) {
      this.finish(CRED_E_STORE, `${this.dir} is not a directory only this user can reach`)
      return null
    }
    const path: string = `${this.dir}/${INDEX_NAME}`
    const state: PathState = inspect(path, KIND_FILE)
    if (state === PathState.Missing) {
      return none
    }
    if (state === PathState.Refused) {
      this.refuse(PathState.Refused, path)
      return null
    }
    const text: string | null = readText(path, MAX_INDEX)
    const entries: string[] | null = text === null ? null : parseIndex(text)
    if (entries === null) {
      this.finish(CRED_E_STORE, `${path} is damaged`)
    }
    return entries
  }

  /** Writes the index with the line `had` made `line`, as `indexText` does, setting the code when it cannot. */
  private writeEntries(entries: readonly string[], had: string, line: string, token: string): boolean {
    const path: string = `${this.dir}/${INDEX_NAME}`
    const text: string = indexText(entries, had, line)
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

  /** `set` with the lock held. `input` is what this store's tool is sent; when it is empty, a file takes the secret. */
  private store(account: string, value: Secret<u8[]>, input: readonly u8[], token: string): i32 {
    const entries: string[] | null = this.readEntries()
    if (entries === null) {
      return this.lastCode
    }
    const name: string = hexOf(bytesOf(account))
    const path: string = `${this.dir}/${name}`
    if (inspect(path, KIND_FILE) === PathState.Refused) {
      return this.refuse(PathState.Refused, path)
    }
    const inFile: string = `${FILE_PREFIX}${name}`
    let own: string = inFile
    if (this.backend !== CRED_BACKEND_FILE) {
      own = `${this.backend === CRED_BACKEND_KEYCHAIN ? KEYCHAIN_PREFIX : SERVICE_PREFIX}${name}`
    }
    const had: string = entryOf(entries, name)
    const filed: boolean = had.startsWith(IN_FILE)
    const item: string = itemOf(had)
    // The line that names the old secret; "" when there is none to keep.
    let held: string = had
    const others: boolean = item !== "" && item !== own && !(filed && own === inFile)
    if (others || (filed && own !== inFile && !this.auto)) {
      const code: i32 = others ? this.lookFor(item, account) : this.refuse(inspect(path, KIND_FILE), path)
      if (code !== CRED_E_NOT_FOUND) {
        return this.finish(CRED_E_STORE, "another backend holds that account: delete it first")
      }
      held = ""
    }
    if (input.length > 0) {
      // From before the tool runs, the list names every place that may hold a
      // secret: a tool or a writer that is stopped then leaves none unnamed.
      let during: string = held === "" ? own : held
      if (held === inFile) {
        during = `${MARK}${own}`
      }
      if (during !== had && !this.writeEntries(entries, had, during, token)) {
        return this.lastCode
      }
      const status: i32 = this.putItem(account, input)
      const { lastCode, lastDetail } = this
      if (status === 0) {
        if (during !== own && !this.writeEntries(entries, had, own, token)) {
          // The file is still the copy the list names.
          const failed: string = this.lastDetail
          this.clearItem(own, account)
          return this.finish(CRED_E_STORE, failed)
        }
        return this.removeFile(path)
      }
      if (unfinished(status)) {
        // The item may have been stored. No file is written beside it, and over
        // an old file it is removed; the line names it until it is known gone.
        if (during !== own && this.clearItem(own, account) !== CRED_E_STORE) {
          this.writeEntries(entries, had, inFile, token)
        }
        return this.finish(lastCode, lastDetail)
      }
      // Nothing was stored, so the line is what it was. One that named nothing
      // goes, unless an item may be there from before.
      const after: string = held === "" && item !== own ? "" : had
      if (after !== during) {
        this.writeEntries(entries, had, after, token)
      }
      if (!this.auto) {
        return this.finish(lastCode, lastDetail)
      }
    }
    if (held === own && own !== inFile) {
      return this.moveToFile(entries, own, name, account, value, token)
    }
    if (held === "" && !this.writeEntries(entries, had, inFile, token)) {
      return this.lastCode
    }
    return this.putFile(path, value, token)
  }

  /** Writes the file that holds an account's secret. */
  private putFile(path: string, value: Secret<u8[]>, token: string): i32 {
    const plain: u8[] = expose(value, plainCopy)
    const written: boolean = replaceFile(path, plain, token)
    secureZero(plain)
    return written ? this.finish(CRED_OK, "") : this.finish(CRED_E_STORE, `${path} could not be written`)
  }

  /** Removes the file an account has, if it has one, once its secret is somewhere else. */
  private removeFile(path: string): i32 {
    const removed = unlinkSync(path)
    return removed.isErr() && removed.error !== 2
      ? this.finish(CRED_E_STORE, `${path}, an old copy, could not be removed`)
      : this.finish(CRED_OK, "")
  }

  /**
   * Stores in a file what the system's store refused, for an account whose old
   * secret is there. The old one is read first: when it cannot be, it could not
   * be removed either, so it stays and nothing is written. The item goes last,
   * and the line names it until it is known to be gone. The file is taken back
   * only while the old secret can still be read: it may have been removed while
   * another match stayed.
   */
  private moveToFile(
    entries: readonly string[],
    own: string,
    name: string,
    account: string,
    value: Secret<u8[]>,
    token: string
  ): i32 {
    const old: Secret<u8[]> | null = this.findItem(own, account)
    let before: u8[] = []
    if (old !== null) {
      before = expose(old, plainCopy)
      wipe(old)
    } else if (this.lastCode !== CRED_E_NOT_FOUND) {
      return this.lastCode
    }
    const code: i32 = this.moveOver(entries, own, name, account, value, before, token)
    secureZero(before)
    return code
  }

  /** `moveToFile` once the old secret, `before`, was read; it is empty when there was none. */
  private moveOver(
    entries: readonly string[],
    own: string,
    name: string,
    account: string,
    value: Secret<u8[]>,
    before: u8[],
    token: string
  ): i32 {
    const path: string = `${this.dir}/${name}`
    if (this.putFile(path, value, token) !== CRED_OK) {
      return this.lastCode
    }
    if (!this.writeEntries(entries, own, `${MARK}${own}`, token)) {
      const failed: string = this.lastDetail
      this.removeFile(path)
      return this.finish(CRED_E_STORE, failed)
    }
    const cleared: i32 = this.clearItem(own, account)
    const why: string = this.lastDetail
    const now: Secret<u8[]> | null = cleared === CRED_E_STORE ? this.findItem(own, account) : null
    let kept: boolean = false
    if (now !== null) {
      kept = exposeWith(now, before, timingSafeEqual)
      wipe(now)
    } else if (cleared !== CRED_E_STORE || this.lastCode === CRED_E_NOT_FOUND) {
      // When this write fails the line still names the item: `delete` looks for it.
      this.writeEntries(entries, own, `${FILE_PREFIX}${name}`, token)
      return this.finish(CRED_OK, "")
    }
    if (kept && this.writeEntries(entries, own, own, token)) {
      this.removeFile(path)
      return this.finish(CRED_E_STORE, why)
    }
    return this.finish(CRED_E_STORE, `the secret is in a file, and an old copy may be left: ${why}`)
  }

  /** `delete` with the lock held. */
  private remove(account: string, token: string): i32 {
    const entries: string[] | null = this.readEntries()
    if (entries === null) {
      return this.lastCode
    }
    const name: string = hexOf(bytesOf(account))
    const path: string = `${this.dir}/${name}`
    const entry: string = entryOf(entries, name)
    const item: string = itemOf(entry)
    let there: boolean = false
    // The item goes first: when it stays, so does the file, and the list is right.
    if (item !== "") {
      const code: i32 = this.clearItem(item, account)
      if (code !== CRED_OK && code !== CRED_E_NOT_FOUND) {
        return code
      }
      there = code === CRED_OK
    }
    const state: PathState = inspect(path, KIND_FILE)
    if (state === PathState.Refused) {
      return this.refuse(PathState.Refused, path)
    }
    // A file beside an item is one that a `set` stopped short of removing.
    if (state === PathState.Private && unlinkSync(path).isErr()) {
      return this.finish(CRED_E_STORE, `${path} could not be removed`)
    }
    if (entry !== "" && !this.writeEntries(entries, entry, "", token)) {
      return this.lastCode
    }
    return there || state === PathState.Private
      ? this.finish(CRED_OK, "")
      : this.refuse(PathState.Missing, path)
  }

  /** Takes the lock and removes what a killed writer left: the token it is stamped with, or "" with the code set. */
  private lock(): string {
    const state: PathState = inspect(this.dir, KIND_DIRECTORY)
    if (state !== PathState.Private) {
      const why: string =
        state === PathState.Missing ? "could not be made" : "is not a directory only this user can reach"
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
    } else if (inspect(path, KIND_FILE) === PathState.Refused) {
      this.refuse(PathState.Refused, path)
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
