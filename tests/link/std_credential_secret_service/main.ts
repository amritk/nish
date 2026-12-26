// `nish/credential`'s Secret Service backend, and the auto backend.
//
// With no argument it is the part that needs no `secret-tool`: what a system
// without one answers, where the store looks for one, and what the index says.
// It runs itself again with XDG_CONFIG_HOME and PATH in
// build/std-credential-secret-service, never the user's own.
//
// With a role it is the program the `credential-secret-service` section of
// tests/run.js drives, against a `secret-tool` that section made or a real
// Secret Service that it started.
import { mkdirSync, readFileSync, realpathSync, unlinkSync, writeFileSync } from "nish:fs"
import { spawnSync } from "nish:process"
import { expose, Secret, secret, wipe } from "nish:secret"
import {
  CRED_BACKEND_AUTO,
  CRED_BACKEND_FILE,
  CRED_BACKEND_KEYCHAIN,
  CRED_BACKEND_SECRET_SERVICE,
  CRED_E_ACCOUNT,
  CRED_E_LOCATION,
  CRED_E_LOCKED,
  CRED_E_NOT_FOUND,
  CRED_E_STORE,
  CRED_OK,
  CredentialStore,
} from "nish/credential"
import { Suite } from "nish/testing"

const SCRATCH: string = "build/std-credential-secret-service"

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

/** What `backendOf` answers, by name. */
const where = (store: CredentialStore, account: string): string => {
  const backend: i32 = store.backendOf(account)
  if (backend === CRED_BACKEND_FILE) {
    return "file"
  }
  if (backend === CRED_BACKEND_KEYCHAIN) {
    return "keychain"
  }
  return backend === CRED_BACKEND_SECRET_SERVICE ? "secret-service" : codeName(backend)
}

const elsewhere = (): i32 => {
  const t = new Suite("credential: a system with no secret-tool")
  const at: string = getenv("XDG_CONFIG_HOME") ?? ""
  const index: string = `${at}/tool/credentials.index`
  const none: string = "STORE no absolute PATH entry has secret-tool"
  const service = new CredentialStore("tool", CRED_BACKEND_SECRET_SERVICE)
  t.eqStr("the backend", why(service), "OK ")
  t.eqStr("get", take(service, "alice"), "NOT_FOUND")
  t.eqStr("set", `${putText(service, "alice", "x")} ${service.detail()}`, none)
  t.eqStr("wrote no index", textOf(index), "errno 2")

  const store = new CredentialStore("tool", CRED_BACKEND_AUTO)
  t.eqStr("auto", why(store), "OK ")
  t.eqStr("auto keeps it in a file", `${putText(store, "alice", "old")} ${where(store, "alice")}`, "OK file")
  t.eqStr("reads it", takeText(store, "alice"), "old")
  t.eqStr("replaces it", `${putText(store, "alice", "new")} ${takeText(store, "alice")}`, "OK new")
  t.eqStr("the index", textOf(index), `nish-credential 1\nfile ${hex("alice")}\nend 1\n`)
  t.eqStr("a secret no tool takes", put(store, "long", binary(65536)), "OK")
  t.eqStr("is in a file", where(store, "long"), "file")
  t.eqStr("and goes", codeName(store.delete("long")), "OK")
  t.eqStr("where nothing is", where(store, "long"), "NOT_FOUND")
  t.eqStr("a control character", putText(store, "a\nb", "x"), "ACCOUNT")
  t.eqStr("no part of the PATH that is not absolute was run", textOf(`${at}/ran`), "errno 2")

  // Accounts that other backends hold, none of which can be asked here.
  const mixed: string = `nish-credential 1\nkeychain ${hex("bob")}\nsecret-service ${hex("carol")}\nfile ${hex("alice")}\nend 3\n`
  writeFileSync(index, mixed).isOk()
  t.eqStr("accounts lists every backend's", store.accounts().join("|"), "bob|carol|alice")
  t.eqStr("where each is", `${where(store, "bob")} ${where(store, "carol")} ${where(store, "alice")}`, "keychain secret-service file")
  t.eqStr("get of a Secret Service account", `${take(store, "carol")} ${store.detail()}`, none)
  t.eqStr("delete of it", `${codeName(store.delete("carol"))} ${store.detail()}`, none)
  t.eqStr("auto over it", `${putText(store, "carol", "x")} ${store.detail()}`, none)
  const held: string = "STORE another backend holds that account: delete it first"
  t.eqStr("auto over a Keychain account", `${putText(store, "bob", "x")} ${store.detail()}`, held)
  const file = new CredentialStore("tool", CRED_BACKEND_FILE)
  t.eqStr("a file store over it", `${putText(file, "carol", "x")} ${file.detail()}`, held)
  t.eqStr("none of them changed the index", textOf(index), mixed)

  // This store wrote no such line: only the file backend takes that account.
  writeFileSync(index, `nish-credential 1\nsecret-service ${hex("a\nb")}\nend 1\n`).isOk()
  t.eqStr("a control character in a line that names the service", `${take(file, "a\nb")} ${codeName(file.delete("a\nb"))}`, "ACCOUNT ACCOUNT")
  writeFileSync(index, mixed).isOk()

  // A line whose file is gone holds nothing, and any backend may take it.
  unlinkSync(`${at}/tool/${hex("alice")}`).isOk()
  t.eqStr("where a file that is gone is", where(store, "alice"), "NOT_FOUND")
  t.eqStr("a new secret over its line", `${putText(file, "alice", "again")} ${takeText(file, "alice")}`, "OK again")

  // A file with an item that may be beside it, in a store that cannot be asked here.
  const both: string = `nish-credential 1\nfile+keychain ${hex("alice")}\nend 1\n`
  writeFileSync(index, both).isOk()
  t.eqStr("a file beside an item", `${takeText(store, "alice")} ${where(store, "alice")} ${store.accounts().join("|")}`, "again file alice")
  t.eqStr("delete of both", `${codeName(store.delete("alice"))} ${store.detail()}`, "STORE a macOS Keychain holds that account")
  t.eqStr("auto over both", `${putText(store, "alice", "x")} ${store.detail()}`, held)
  t.eqStr("a file store over the file", `${putText(file, "alice", "more")} ${takeText(file, "alice")}`, "OK more")
  t.eqStr("the item is still named", textOf(index), both)
  const beside: string = `nish-credential 1\nfile+secret-service ${hex("alice")}\nend 1\n`
  writeFileSync(index, beside).isOk()
  t.eqStr("auto over a file beside its own item", `${putText(store, "alice", "last")} ${takeText(store, "alice")}`, "OK last")
  t.eqStr("that item is still named", textOf(index), beside)

  for (const line of ["file+file 61", "file+ 61", "file+", "file+secret-service zz", "file+file+secret-service 61", "secret-service ", "secret-service zz", "secret-service 6", "secret-service", "secret-services 61", "Secret-service 61", `secret-service ${hex("dave")}`]) {
    writeFileSync(index, `nish-credential 1\nfile ${hex("dave")}\n${line}\nend 2\n`).isOk()
    t.eqStr(`the line "${line}"`, `${take(store, "dave")} ${store.detail()}`, `STORE ${index} is damaged`)
  }
  t.eqStr("a list that cannot be read has no backend", where(store, "dave"), "STORE")
  t.eqStr("no such backend", why(new CredentialStore("tool", 5)), "STORE this build has no such backend")
  return t.done()
}

/** Bytes no text has. */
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

/** The round trips every Secret Service gives. */
const trips = (): i32 => {
  const t = new Suite("credential: the Secret Service")
  const store = new CredentialStore("nish trips", CRED_BACKEND_SECRET_SERVICE)
  t.eqStr("nothing stored: get", take(store, "alice"), "NOT_FOUND")
  t.eqStr("nothing stored: delete", codeName(store.delete("alice")), "NOT_FOUND")
  t.eqStr("text", through(store, "alice", textBytes("hunter2")), "same")
  t.eqStr("in place of the last", through(store, "alice", textBytes("second")), "same")
  t.eqStr("an empty secret", through(store, "empty", []), "same")
  for (const length of [1, 2, 3, 256]) {
    t.eqStr(`${length} bytes that are not text`, through(store, "binary", binary(length)), "same")
  }
  const accounts: string[] = ["a b", "a\"b", "a\\b", "-w", "--", "--label=x", "$HOME `id`", "é漢"]
  for (const account of accounts) {
    t.eqStr(`the account ${account}`, through(store, account, textBytes(`secret of ${account}`)), "same")
  }
  for (const account of accounts) {
    t.eqStr(`${account} again`, takeText(store, account), `secret of ${account}`)
  }
  for (const account of ["a\nb", "a\u0000b", "a\u007f"]) {
    t.eqStr("a control character in an account", `${putText(store, account, "x")} ${take(store, account)}`, "ACCOUNT ACCOUNT")
  }
  // The prefix and the base64 of 6129 bytes are 8188 bytes. The tool takes 8191.
  t.eqStr("the longest secret", through(store, "long", binary(6129)), "same")
  t.eqStr("one byte more", `${put(store, "long", binary(6130))} ${store.detail()}`, "STORE the secret is too long for the Secret Service backend")
  t.eqStr("left the last", take(store, "long"), show(binary(6129)))
  t.eqStr("no account file", textOf(`${getenv("XDG_CONFIG_HOME") ?? ""}/nish trips/${hex("alice")}`), "errno 2")

  const auto = new CredentialStore("nish trips", CRED_BACKEND_AUTO)
  t.eqStr("auto asks the service first", `${putText(auto, "auto", "x")} ${where(auto, "auto")}`, "OK secret-service")
  t.eqStr("and moves a long secret to a file", `${put(auto, "auto", binary(6130))} ${where(auto, "auto")}`, "OK file")
  t.eqStr("which reads back", take(auto, "auto"), show(binary(6130)))
  t.eqStr("and a short one back", `${putText(auto, "auto", "y")} ${where(auto, "auto")} ${takeText(auto, "auto")}`, "OK secret-service y")

  t.eqStr("delete", codeName(store.delete("a b")), "OK")
  t.eqStr("then get", take(store, "a b"), "NOT_FOUND")
  t.eqStr("the one beside it stays", takeText(store, "a\"b"), "secret of a\"b")
  return t.done()
}

/** One call, `<backend> <call> <account> [<secret>]`, and what it came to; `accounts` ignores the account. A secret "#9" is 9 bytes that are not text. */
const one = (): i32 => {
  const kind: string = process.argv[1]
  const call: string = process.argv[2]
  const account: string = process.argv[3]
  const value: string = process.argv.length > 4 ? process.argv[4] : ""
  let backend: i32 = kind === "auto" ? CRED_BACKEND_AUTO : CRED_BACKEND_SECRET_SERVICE
  if (kind === "file") {
    backend = CRED_BACKEND_FILE
  }
  const store = new CredentialStore("tool", backend)
  let answer: string = ""
  if (call === "get") {
    answer = takeText(store, account)
  } else if (call === "where") {
    answer = where(store, account)
  } else if (call === "accounts") {
    answer = store.accounts().join("|")
  } else if (call === "delete") {
    answer = codeName(store.delete(account))
  } else {
    answer = value.startsWith("#") ? put(store, account, binary(parseInt(value.substring(1)))) : putText(store, account, value)
  }
  const detail: string = store.detail()
  console.log(`${answer} ${where(store, account)}`)
  console.log(detail)
  return 0
}

export const main = (): i32 => {
  const argc: i32 = toI32(process.argv.length)
  if (argc > 3) {
    return one()
  }
  if (argc > 1) {
    return process.argv[1] === "trips" ? trips() : elsewhere()
  }
  mkdirSync("build").isOk()
  spawnSync(["rm", "-rf", SCRATCH])
  if (mkdirSync(SCRATCH).isErr() || mkdirSync(`${SCRATCH}/bin`).isErr() || mkdirSync(`${SCRATCH}/plain`).isErr()) {
    return 1
  }
  const at: string = realpathSync(SCRATCH).unwrapOr("")
  const self: string = realpathSync("/proc/self/exe").unwrapOr(process.argv[0])
  // One that would run, in an entry that is not absolute, and two that are no
  // program: a file nobody may run, and a directory.
  writeFileSync(`${SCRATCH}/bin/secret-tool`, `#!/bin/sh\ntouch "${at}/config/ran"\n`).isOk()
  spawnSync(["chmod", "755", `${SCRATCH}/bin/secret-tool`])
  writeFileSync(`${SCRATCH}/plain/secret-tool`, "").isOk()
  mkdirSync(`${SCRATCH}/secret-tool`).isOk()
  const path: string = `:.:${SCRATCH}/bin:./${SCRATCH}/bin:${at}/plain:${at}`
  const home: string = `XDG_CONFIG_HOME=${at}/config`
  // Once with no such entry, and once with no PATH at all.
  const without: i32 = toI32(spawnSync(["timeout", "60", "env", "-u", "PATH", home, self, "elsewhere"]))
  spawnSync(["rm", "-rf", `${SCRATCH}/config`])
  const beside: i32 = toI32(spawnSync(["timeout", "60", "env", home, `PATH=${path}`, self, "elsewhere"]))
  return without + beside
}
