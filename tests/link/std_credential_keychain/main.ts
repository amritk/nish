// `nish/credential`'s Keychain backend.
//
// With no argument it is the part that needs no Keychain: what a system
// without one answers, how the index names the backend that holds an account,
// and the keychain path the constructor refuses. It runs itself again with
// XDG_CONFIG_HOME in build/std-credential-keychain, never the user's own.
//
// With `<role> <keychain>` it is the program the `credential-keychain` section
// of tests/run.js drives on macOS, against a keychain that section made. A role
// uses no `timeout` and no /proc, which macOS does not have.
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "nish:fs"
import { spawnSync } from "nish:process"
import { expose, Secret, secret, wipe } from "nish:secret"
import {
  CRED_BACKEND_AUTO,
  CRED_BACKEND_FILE,
  CRED_BACKEND_KEYCHAIN,
  CRED_E_ACCOUNT,
  CRED_E_LOCATION,
  CRED_E_LOCKED,
  CRED_E_NOT_FOUND,
  CRED_E_STORE,
  CRED_OK,
  CredentialStore,
} from "nish/credential"
import { Suite } from "nish/testing"

const SCRATCH: string = "build/std-credential-keychain"
const SERVICE: string = "nish \"credential\" \\ test"

/** What a code is called, so a failure reads without a table. */
const codeName = (code: i32): string => {
  if (code === CRED_OK) {
    return "OK"
  }
  if (code === CRED_E_NOT_FOUND) {
    return "NOT_FOUND"
  }
  if (code === CRED_E_LOCKED) {
    return "LOCKED"
  }
  if (code === CRED_E_STORE) {
    return "STORE"
  }
  if (code === CRED_E_LOCATION) {
    return "LOCATION"
  }
  return code === CRED_E_ACCOUNT ? "ACCOUNT" : `${code}`
}

const copyOut = (bytes: readonly u8[]): u8[] => {
  const out: u8[] = []
  for (const b of bytes) {
    out.push(b)
  }
  return out
}

const textBytes = (text: string): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < toI32(text.length); i = i + 1) {
    out.push(toU8(text.charCodeAt(i)))
  }
  return out
}

/** Bytes as numbers. */
const show = (bytes: readonly u8[]): string => {
  const out: string[] = []
  for (const b of bytes) {
    out.push(`${b}`)
  }
  return out.join(" ")
}

/** `set` from bytes, by the name of its code. */
const put = (store: CredentialStore, account: string, bytes: readonly u8[]): string => {
  const value: Secret<u8[]> = secret(copyOut(bytes))
  const code: i32 = store.set(account, value)
  wipe(value)
  return codeName(code)
}

const putText = (store: CredentialStore, account: string, text: string): string => put(store, account, textBytes(text))

/** `get`: a plain copy of what it answered. */
const plain = (store: CredentialStore, account: string): u8[] | null => {
  const got: Secret<u8[]> | null = store.get(account)
  if (got === null) {
    return null
  }
  const bytes: u8[] = expose(got, (held: u8[]): u8[] => copyOut(held))
  wipe(got)
  return bytes
}

/** `get`: the bytes it answered, or its code. */
const take = (store: CredentialStore, account: string): string => {
  const bytes: u8[] | null = plain(store, account)
  return bytes === null ? codeName(store.code()) : show(bytes)
}

const takeText = (store: CredentialStore, account: string): string => {
  const bytes: u8[] | null = plain(store, account)
  return bytes === null ? codeName(store.code()) : String.fromBytes(bytes, 0, bytes.length)
}

/** What all four calls answer, for a store none of them may use. */
const everyCall = (store: CredentialStore, account: string): string => {
  const got: string = take(store, account)
  const stored: string = putText(store, account, "new")
  const deleted: string = codeName(store.delete(account))
  const count: i32 = toI32(store.accounts().length)
  return `${got} ${stored} ${deleted} ${count} ${codeName(store.code())}`
}

/** The four calls all refused with `CRED_E_STORE`. */
const REFUSED: string = "STORE STORE STORE 0 STORE"

const hex = (text: string): string => {
  const digits: string = "0123456789abcdef"
  const out: string[] = []
  for (const b of textBytes(text)) {
    out.push(digits.slice(toI32(b) >> 4, (toI32(b) >> 4) + 1))
    out.push(digits.slice(toI32(b) & 15, (toI32(b) & 15) + 1))
  }
  return out.join("")
}

const textOf = (path: string): string => {
  const read = readFileSync(path)
  return read.isErr() ? `errno ${read.error}` : read.value
}

/** The code of a call and why, for an answer whose reason is the point. */
const why = (store: CredentialStore): string => `${codeName(store.code())} ${store.detail()}`

const elsewhere = (): i32 => {
  const t = new Suite("credential: a system with no Keychain")
  const base: string = getenv("XDG_CONFIG_HOME") ?? ""
  const none = new CredentialStore("tool", CRED_BACKEND_KEYCHAIN)
  t.eqStr("the backend", why(none), "STORE this build has no such backend")
  t.eqStr("every call", everyCall(none, "alice"), REFUSED)

  const store = new CredentialStore("tool", CRED_BACKEND_FILE)
  t.eqStr("a file account", putText(store, "alice", "old"), "OK")
  const index: string = `${base}/tool/credentials.index`
  const alice: string = `file ${hex("alice")}`
  const mixed: string = `nish-credential 1\nkeychain ${hex("bob")}\n${alice}\nend 2\n`
  writeFileSync(index, mixed).isOk()
  t.eqStr("accounts lists both backends'", store.accounts().join("|"), "bob|alice")
  t.eqStr("the file account is read", takeText(store, "alice"), "old")
  t.eqStr("get of a Keychain account", take(store, "bob"), "STORE")
  t.eqStr("why", why(store), "STORE a macOS Keychain holds that account")
  t.eqStr("delete of it", codeName(store.delete("bob")), "STORE")
  t.eqStr("why", why(store), "STORE a macOS Keychain holds that account")
  t.eqStr("set over it", putText(store, "bob", "new"), "STORE")
  t.eqStr("why", why(store), "STORE another backend holds that account: delete it first")
  t.eqStr("none of them changed the index", textOf(index), mixed)
  t.eqStr("a file account beside it", putText(store, "carol", "third"), "OK")
  t.eqStr("deleting one keeps the Keychain's line", codeName(store.delete("alice")), "OK")
  t.eqStr("the index", textOf(index), `nish-credential 1\nkeychain ${hex("bob")}\nfile ${hex("carol")}\nend 2\n`)

  for (const line of ["keychain ", "keychain zz", "keychain 6", "keychain", "keychains 61", "Keychain 61", "keychain-61", "file-61", `keychain ${hex("carol")}`]) {
    writeFileSync(index, `nish-credential 1\nfile ${hex("carol")}\n${line}\nend 2\n`).isOk()
    t.eqStr(`the line "${line}"`, `${take(store, "carol")} ${store.detail()}`, `STORE ${index} is damaged`)
  }
  return t.done()
}

const paths = (): i32 => {
  const t = new Suite("credential: the keychain's path")
  for (const path of ["test.keychain", "./test.keychain", "/tmp/a\nb", "/tmp/a\u007f"]) {
    const store = new CredentialStore("paths", CRED_BACKEND_FILE, path)
    t.eqStr("refused", why(store), "LOCATION the keychain's path is not absolute or has a control character")
    t.eqStr("by every call", everyCall(store, "alice"), "LOCATION LOCATION LOCATION 0 LOCATION")
  }
  t.eqStr("an absolute one", why(new CredentialStore("paths", CRED_BACKEND_FILE, "/tmp/test.keychain")), "OK ")
  return t.done()
}

/** Bytes no text has: a value `security` would print as hex if it were stored as it is. */
const binary = (length: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < length; i = i + 1) {
    out.push(toU8((i * 7 + 128) & 255))
  }
  return out
}

/** `set` then `get`, or the first of the two that failed and why. */
const through = (store: CredentialStore, account: string, bytes: readonly u8[]): string => {
  if (put(store, account, bytes) !== "OK") {
    return `set ${why(store)}`
  }
  const got: u8[] | null = plain(store, account)
  if (got === null) {
    return `get ${why(store)}`
  }
  return show(got) === show(bytes) ? "same" : `other: ${show(got)}`
}

/** Whether the store's detail says `security` met the deadline (-3) or a signal (128 and the signal's number). */
const wasStopped = (detail: string): boolean => {
  const before: string = "/usr/bin/security did not finish: status "
  if (!detail.startsWith(before)) {
    return false
  }
  const status: i32 = parseInt(detail.substring(before.length))
  return status === -3 || status > 128
}

const keychain = (path: string): i32 => {
  const t = new Suite("credential: the Keychain")
  const store = new CredentialStore(SERVICE, CRED_BACKEND_KEYCHAIN, path)
  const home: string = getenv("HOME") ?? ""
  const dir: string = `${home}/Library/Application Support/${SERVICE}`
  t.eqStr("the store", why(store), "OK ")
  t.eqStr("nothing stored: get", take(store, "alice"), "NOT_FOUND")
  t.eqStr("nothing stored: delete", codeName(store.delete("alice")), "NOT_FOUND")
  t.eqStr("text", through(store, "alice", textBytes("hunter2")), "same")
  t.eqStr("in place of the last", through(store, "alice", textBytes("second")), "same")
  t.eqStr("an empty secret", through(store, "empty", []), "same")
  for (const length of [1, 2, 3, 256]) {
    t.eqStr(`${length} bytes that are not text`, through(store, "binary", binary(length)), "same")
  }
  t.eqStr("a secret with quotes and a newline", through(store, "odd", textBytes("a\"b\\c'd\n -w x")), "same")
  // One account each, and each read again at the end: a name the parser
  // split or unescaped wrongly would be another's.
  const accounts: string[] = ["a b", "a\"b", "a\\b", "a\\\"b", "\\", "\"", "a'b", "-w", "#x", "$HOME `id`", "é漢"]
  for (const account of accounts) {
    t.eqStr(`the account ${account}`, through(store, account, textBytes(`secret of ${account}`)), "same")
  }
  for (const account of accounts) {
    t.eqStr(`${account} again`, takeText(store, account), `secret of ${account}`)
  }
  for (const account of ["a\nb", "a\u0000b", "a\tb", "a\u007f"]) {
    t.eqStr("a control character in an account", everyCall(store, account), `ACCOUNT ACCOUNT ACCOUNT ${accounts.length + 4} OK`)
  }

  t.eqStr("a secret too long for the line", put(store, "long", binary(3000)), "STORE")
  t.eqStr("why", why(store), "STORE the secret is too long for the Keychain backend")
  t.eqStr("is not stored", take(store, "long"), "NOT_FOUND")
  let most: i32 = 3000
  while (most > 2000 && put(store, "long", binary(most)) !== "OK") {
    most = most - 1
  }
  t.ok("the longest that fits is over 2000 bytes", most > 2000)
  t.eqStr("and reads back", through(store, "long", binary(most)), "same")

  t.eqStr("no account file", textOf(`${dir}/${hex("alice")}`), "errno 2")
  t.ok("the index names the Keychain", textOf(`${dir}/credentials.index`).startsWith(`nish-credential 1\nkeychain ${hex("alice")}\n`))
  const file = new CredentialStore(SERVICE, CRED_BACKEND_FILE, path)
  t.eqStr("a file store reads a Keychain account", takeText(file, "alice"), "second")
  t.eqStr("and does not store over it", `${putText(file, "alice", "x")} ${file.detail()}`, "STORE another backend holds that account: delete it first")
  t.eqStr("a file account", putText(file, "filed", "in a file"), "OK")
  t.eqStr("a Keychain store reads it", takeText(store, "filed"), "in a file")
  t.eqStr("and does not store over it", `${putText(store, "filed", "x")} ${store.detail()}`, "STORE another backend holds that account: delete it first")

  t.eqStr("delete", codeName(store.delete("a\\\"b")), "OK")
  t.eqStr("then get", take(store, "a\\\"b"), "NOT_FOUND")
  t.eqStr("the one beside it stays", takeText(store, "a\"b"), "secret of a\"b")

  const auto = new CredentialStore("nish-auto", CRED_BACKEND_AUTO, path)
  const autoDir: string = `${home}/Library/Application Support/nish-auto`
  t.eqStr("auto asks the Keychain", through(auto, "alice", textBytes("short")), "same")
  t.eqI32("which holds it", auto.backendOf("alice"), CRED_BACKEND_KEYCHAIN)
  t.eqStr("auto keeps one too long for it in a file", through(auto, "alice", binary(3000)), "same")
  t.eqI32("which holds it", auto.backendOf("alice"), CRED_BACKEND_FILE)
  t.eqStr("the index names the file", textOf(`${autoDir}/credentials.index`), `nish-credential 1\nfile ${hex("alice")}\nend 1\n`)
  t.eqStr("auto moves it back", through(auto, "alice", textBytes("again")), "same")
  t.eqI32("to the Keychain", auto.backendOf("alice"), CRED_BACKEND_KEYCHAIN)
  t.eqStr("and leaves no file", textOf(`${autoDir}/${hex("alice")}`), "errno 2")
  t.eqStr("auto deletes it", codeName(auto.delete("alice")), "OK")
  t.eqI32("and nothing holds it", auto.backendOf("alice"), CRED_E_NOT_FOUND)

  const missing = new CredentialStore("nish-missing", CRED_BACKEND_KEYCHAIN, `${path}.none`)
  t.eqStr("a keychain that is not there", putText(missing, "alice", "x"), "STORE")
  console.log(`      ${missing.detail()}`)
  // `security` may refuse it, or ask for one on a screen nobody sees until the
  // deadline ends it. Stopped, it may have stored the item, so the line stays.
  const stopped: boolean = wasStopped(missing.detail())
  t.eqI32("lists the account only when security was stopped", toI32(missing.accounts().length), stopped ? 1 : 0)
  return t.done()
}

/** What every call answers for "alice" once the keychain is locked, or its item is gone. */
const answers = (path: string): i32 => {
  const store = new CredentialStore(SERVICE, CRED_BACKEND_KEYCHAIN, path)
  console.log(`get ${takeText(store, "alice")}: ${store.detail()}`)
  return 0
}

/**
 * Stores and reads one secret again and again, for a caller that watches the
 * processes and makes the file `<path>.seen` when it has seen enough. The count
 * only ends a run whose caller is gone.
 */
const churn = (path: string): i32 => {
  const store = new CredentialStore("nish-churn", CRED_BACKEND_KEYCHAIN, path)
  for (let i: i32 = 0; i < 5000 && readFileSync(`${path}.seen`).isErr(); i = i + 1) {
    const answer: string = through(store, "alice", textBytes("hunter2"))
    if (answer !== "same") {
      console.log(answer)
      return 1
    }
  }
  return 0
}

export const main = (): i32 => {
  const argc: i32 = toI32(process.argv.length)
  if (argc > 2) {
    const role: string = process.argv[1]
    const path: string = process.argv[2]
    return role === "suite" ? keychain(path) : role === "get" ? answers(path) : churn(path)
  }
  if (argc > 1) {
    return elsewhere() + paths()
  }
  mkdirSync("build").isOk()
  spawnSync(["rm", "-rf", SCRATCH])
  if (mkdirSync(SCRATCH).isErr()) {
    return 1
  }
  const at: string = realpathSync(SCRATCH).unwrapOr("")
  const self: string = realpathSync("/proc/self/exe").unwrapOr(process.argv[0])
  return toI32(spawnSync(["timeout", "60", "env", `XDG_CONFIG_HOME=${at}/config`, self, "elsewhere"]))
}
