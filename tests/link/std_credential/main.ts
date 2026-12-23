// `nish/credential`'s file backend, against directories under
// build/std-credential, never the user's own.
//
// A store finds its directory from the environment when it is made, so this
// program runs itself again as `env -u ... VAR=value <self> <role> ...`: once
// as "suite" with both variables pointing into the scratch directory, and once
// more for each check that needs another environment or another process. Each
// child runs under `timeout`, so a lock that is never given back is a failure
// and not a hang.
//
// The frozen writer is a real one: a child that stores a secret again and
// again, stopped with SIGSTOP at a moment its lock is there.
import {
  createFileSync,
  mkdirSync,
  mkdirSyncMode,
  readdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  unlinkSync,
  writeFileSync,
} from "nish:fs"
import { expose, Secret, secret, wipe } from "nish:secret"
import { monotonicNanos, spawn, spawnSync, spawnSyncTo, waitPid, wallClockNanos } from "nish:process"
import {
  CRED_BACKEND_FILE,
  CRED_E_ACCOUNT,
  CRED_E_LOCATION,
  CRED_E_LOCKED,
  CRED_E_NOT_FOUND,
  CRED_E_STORE,
  CRED_MAX_ACCOUNT,
  CRED_MAX_SECRET,
  CRED_OK,
  CredentialStore,
} from "nish/credential"
import { Suite } from "nish/testing"

const SCRATCH: string = "build/std-credential"
const SECOND: i64 = 1000000000
const WRITERS: i32 = 10
const EACH: i32 = 4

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

const filled = (length: i32): u8[] => {
  const out: u8[] = []
  for (let i: i32 = 0; i < length; i = i + 1) {
    out.push(toU8(i & 255))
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

const repeated = (text: string, times: i32): string => {
  const out: string[] = []
  for (let i: i32 = 0; i < times; i = i + 1) {
    out.push(text)
  }
  return out.join("")
}

/** Whether `a` sorts before `b`, by bytes. */
const before = (a: string, b: string): boolean => {
  for (let i: i32 = 0; i < toI32(a.length) && i < toI32(b.length); i = i + 1) {
    if (a.charCodeAt(i) !== b.charCodeAt(i)) {
      return a.charCodeAt(i) < b.charCodeAt(i)
    }
  }
  return a.length < b.length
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

const modeOf = (path: string): string => {
  const looked = lstatOwnerModeSync(path)
  if (looked.isErr()) {
    return `errno ${looked.error}`
  }
  const om: i64 = looked.value
  return `${(om >> 6) & 7}${(om >> 3) & 7}${om & 7}`
}

const there = (path: string): boolean => lstatOwnerModeSync(path).isOk()

const textOf = (path: string): string => {
  const read = readFileSync(path)
  return read.isErr() ? `errno ${read.error}` : read.value
}

const names = (dir: string): string => {
  const listed = readdirSync(dir)
  if (listed.isErr()) {
    return `errno ${listed.error}`
  }
  // An insertion sort: the listing's order is the file system's.
  const sorted: string[] = []
  for (const name of listed.value) {
    sorted.push(name)
    for (let i: i32 = toI32(sorted.length) - 1; i > 0 && before(sorted[i], sorted[i - 1]); i = i - 1) {
      const moved: string = sorted[i]
      sorted[i] = sorted[i - 1]
      sorted[i - 1] = moved
    }
  }
  return sorted.join(" ")
}

const run = (argv: string[]): boolean => {
  const bounded: string[] = ["timeout", "60"]
  for (const arg of argv) {
    bounded.push(arg)
  }
  return spawnSync(bounded) === 0
}

/** A wait between two tries, so that a loop which never succeeds stays small. */
const pause = (): boolean => run(["sleep", "0.002"])

const chmod = (mode: string, path: string): boolean => run(["chmod", mode, path])
const link = (target: string, path: string): boolean => run(["ln", "-s", target, path])

const selfPath = (): string => {
  return realpathSync("/proc/self/exe").unwrapOr(process.argv[0])
}

/** The scratch directory's absolute path. */
const scratch = (): string => realpathSync(SCRATCH).unwrapOr("")

const configured = (service: string): string => `${scratch()}/config/${service}`

/** A store with one account, "alice", whose secret is "old". */
const seeded = (service: string): CredentialStore => {
  const store = new CredentialStore(service, CRED_BACKEND_FILE)
  if (putText(store, "alice", "old") !== "OK") {
    console.log(`FAIL  seeding ${service}: ${store.detail()}`)
  }
  return store
}

/** Runs this program again as `role` under `vars`, and answers the line it prints. */
const child = (tag: string, vars: string[], role: string[]): string => {
  const out: string = `${SCRATCH}/${tag}.out`
  const argv: string[] = ["timeout", "60", "env", "-u", "XDG_CONFIG_HOME", "-u", "HOME"]
  for (const name of vars) {
    argv.push(name)
  }
  argv.push(selfPath())
  for (const arg of role) {
    argv.push(arg)
  }
  const code: i32 = toI32(spawnSyncTo(argv, out, ""))
  const text: string = textOf(out)
  if (code !== 0) {
    return `exit ${code}`
  }
  return text.endsWith("\n") ? text.slice(0, text.length - 1) : text
}

const roundTrip = (): i32 => {
  const t = new Suite("credential: what is stored is what is read")
  const store = new CredentialStore("round", CRED_BACKEND_FILE)
  const dir: string = configured("round")
  t.eqStr("no store yet: get", take(store, "alice"), "NOT_FOUND")
  t.eqStr("no store yet: delete", codeName(store.delete("alice")), "NOT_FOUND")
  t.eqI32("no store yet: accounts", toI32(store.accounts().length), 0)
  t.eqStr("no store yet: accounts is not an error", codeName(store.code()), "OK")
  t.eqStr("no store yet: breakLock", codeName(store.breakLock()), "OK")
  t.eqBool("reading makes no directory", there(dir), false)
  t.eqStr("set", put(store, "alice", [0, 10, 200, 13, 0]), "OK")
  t.eqStr("get", take(store, "alice"), "0 10 200 13 0")
  t.eqStr(
    "get in another process",
    child("get", [`XDG_CONFIG_HOME=${scratch()}/config`], ["get", "round", "alice"]),
    "0 10 200 13 0"
  )
  t.eqStr("the base directory's mode", modeOf(`${scratch()}/config`), "700")
  t.eqStr("the directory's mode", modeOf(dir), "700")
  t.eqStr("the secret's mode", modeOf(`${dir}/${hex("alice")}`), "600")
  t.eqStr("the index's mode", modeOf(`${dir}/credentials.index`), "600")
  t.eqStr("a second set replaces it", putText(store, "alice", "second"), "OK")
  t.eqStr("and is what is read", takeText(store, "alice"), "second")
  t.eqStr("an empty secret", `${putText(store, "empty", "")} [${take(store, "empty")}]`, "OK []")
  t.eqStr("an account name that is no file name", putText(store, "../é/x\n", "odd"), "OK")
  t.eqStr("reads back", takeText(store, "../é/x\n"), "odd")
  t.eqStr("accounts, in the order they came", store.accounts().join("|"), "alice|empty|../é/x\n")
  t.eqStr("the index", textOf(`${dir}/credentials.index`), `nish-credential 1\nfile ${hex("alice")}\nfile ${hex("empty")}\nfile ${hex("../é/x\n")}\nend 3\n`)
  t.eqStr("another account is not found", take(store, "bob"), "NOT_FOUND")
  t.eqStr("deleting it neither", codeName(store.delete("bob")), "NOT_FOUND")
  t.eqStr("delete", codeName(store.delete("alice")), "OK")
  t.eqStr("then get", take(store, "alice"), "NOT_FOUND")
  t.eqStr("then the file", modeOf(`${dir}/${hex("alice")}`), "errno 2")
  t.eqStr("then the index", textOf(`${dir}/credentials.index`), `nish-credential 1\nfile ${hex("empty")}\nfile ${hex("../é/x\n")}\nend 2\n`)
  t.eqStr("the others stay", store.accounts().join("|"), "empty|../é/x\n")
  t.eqBool("no call left a lock", there(`${dir}/credentials.lock`), false)
  t.eqStr("a service of its own", take(new CredentialStore("other", CRED_BACKEND_FILE), "empty"), "NOT_FOUND")
  return t.done()
}

const limits = (): i32 => {
  const t = new Suite("credential: limits")
  const store = new CredentialStore("limits", CRED_BACKEND_FILE)
  const longest: string = repeated("n", CRED_MAX_ACCOUNT)
  t.eqStr("no account name", everyCall(store, ""), "ACCOUNT ACCOUNT ACCOUNT 0 OK")
  t.eqStr("an account name one byte too long", everyCall(store, `${longest}n`), "ACCOUNT ACCOUNT ACCOUNT 0 OK")
  t.eqStr("the longest account name", `${putText(store, longest, "long")} ${takeText(store, longest)}`, "OK long")
  t.eqStr("a secret one byte too long", put(store, "big", filled(CRED_MAX_SECRET + 1)), "STORE")
  t.eqStr("why", store.detail(), "the secret is over 65536 bytes")
  t.eqStr("nothing of it is stored", take(store, "big"), "NOT_FOUND")
  t.eqStr("the largest secret", put(store, "big", filled(CRED_MAX_SECRET)), "OK")
  t.eqBool("reads back whole", take(store, "big") === show(filled(CRED_MAX_SECRET)), true)
  const path: string = `${configured("limits")}/${hex("big")}`
  writeFileSync(path, filled(CRED_MAX_SECRET + 1)).isOk()
  t.eqStr("a file over the largest is not read", take(store, "big"), "STORE")
  t.eqStr("why", store.detail(), `${path} could not be read`)
  return t.done()
}

const places = (): i32 => {
  const t = new Suite("credential: where a store is")
  const at: string = scratch()
  const role: string[] = ["where", "tool"]
  t.eqStr("XDG_CONFIG_HOME", child("xdg", [`XDG_CONFIG_HOME=${at}/xdg`, `HOME=${at}/home`], role), "OK")
  t.eqStr("is where it is", names(`${at}/xdg/tool`), `${hex("a")} credentials.index`)
  mkdirSync(`${at}/home`).isOk()
  t.eqStr("a relative XDG_CONFIG_HOME", child("rel", ["XDG_CONFIG_HOME=build", `HOME=${at}/home`], role), "OK")
  t.eqStr("is HOME/.config", names(`${at}/home/.config/tool`), `${hex("a")} credentials.index`)
  t.eqStr("and HOME/.config is made private", modeOf(`${at}/home/.config`), "700")
  const nowhere: string = "LOCATION neither XDG_CONFIG_HOME nor HOME gives an absolute path"
  t.eqStr("neither set", child("none", [], role), nowhere)
  t.eqStr("both empty", child("empty", ["XDG_CONFIG_HOME=", "HOME="], role), nowhere)
  t.eqStr("both relative", child("relative", ["XDG_CONFIG_HOME=build", "HOME=build"], role), nowhere)
  t.eqStr("a base whose parent is missing", child("deep", [`XDG_CONFIG_HOME=${at}/no/such`], role), `STORE ${at}/no/such/tool could not be made`)
  for (const service of ["", ".", "..", "a..b", "a/b", "../up", "a\nb", "a\u007f"]) {
    const store = new CredentialStore(service, CRED_BACKEND_FILE)
    const first: string = codeName(store.code())
    t.eqStr(`the service "${service === "a\nb" ? "a\\nb" : service === "a\u007f" ? "a\\x7f" : service}"`, `${first} ${everyCall(store, "alice")} ${codeName(store.breakLock())}`, "LOCATION LOCATION LOCATION LOCATION 0 LOCATION LOCATION")
  }
  const none = new CredentialStore("tool", 9)
  t.eqStr("a backend there is not", `${codeName(none.code())} ${everyCall(none, "alice")}`, `STORE ${REFUSED}`)
  return t.done()
}

const unsafeDirectory = (): i32 => {
  const t = new Suite("credential: a directory others can reach")
  const target: string = `${scratch()}/target`
  mkdirSyncMode(target, 0o700).isOk()
  t.eqBool("link made", link(target, configured("linked")), true)
  const linked = new CredentialStore("linked", CRED_BACKEND_FILE)
  t.eqStr("a link to a private directory", everyCall(linked, "alice"), REFUSED)
  t.eqStr("nothing is written through it", names(target), "")
  createFileSync(`${target}/credentials.lock`, "", 0o600).isOk()
  t.eqStr("breakLock there", codeName(linked.breakLock()), "STORE")
  t.eqStr("removes no lock", names(target), "credentials.lock")
  for (const mode of ["750", "705", "701", "720"]) {
    const store: CredentialStore = seeded(`open${mode}`)
    const dir: string = configured(`open${mode}`)
    chmod(mode, dir)
    t.eqStr(`mode ${mode}`, everyCall(store, "alice"), REFUSED)
    t.eqStr(`mode ${mode}: why`, store.detail(), `${dir} is not a directory only this user can reach`)
    chmod("700", dir)
    t.eqStr(`mode ${mode}: the secret is as it was`, takeText(store, "alice"), "old")
  }
  writeFileSync(configured("plain"), "").isOk()
  chmod("600", configured("plain"))
  t.eqStr("a plain file", everyCall(new CredentialStore("plain", CRED_BACKEND_FILE), "alice"), REFUSED)
  t.eqStr(
    "a base that is a plain file",
    child("base-file", [`XDG_CONFIG_HOME=${configured("plain")}`], ["every", "tool"]),
    REFUSED,
  )
  // Another user's directory: root can make one, and anyone else has /root.
  if (geteuid() === 0) {
    seeded("foreign")
    run(["chown", "1", configured("foreign")])
    t.eqStr("another user's", everyCall(new CredentialStore("foreign", CRED_BACKEND_FILE), "alice"), REFUSED)
  } else {
    t.eqStr("another user's", child("foreign", ["XDG_CONFIG_HOME=/"], ["every", "root"]), REFUSED)
  }
  return t.done()
}

const unsafeFiles = (): i32 => {
  const t = new Suite("credential: a file others can reach")
  const refusedFile: string = "STORE STORE STORE 1 OK"
  const store: CredentialStore = seeded("files")
  const dir: string = configured("files")
  const path: string = `${dir}/${hex("alice")}`
  const target: string = `${scratch()}/precious`
  writeFileSync(target, "precious").isOk()
  chmod("600", target)
  unlinkSync(path).isOk()
  link(target, path)
  t.eqStr("an account that is a link", everyCall(store, "alice"), refusedFile)
  t.eqStr("why", codeName(store.delete("alice")) + " " + store.detail(), `STORE ${path} is not a file only this user can reach`)
  t.eqStr("its target is as it was", textOf(target), "precious")
  unlinkSync(path).isOk()
  t.eqStr("a listed account with no file", take(store, "alice"), "NOT_FOUND")
  t.eqI32("is not in accounts", toI32(store.accounts().length), 0)
  t.eqStr("and can be stored again", `${putText(store, "alice", "old")} ${takeText(store, "alice")}`, "OK old")
  createFileSync(`${dir}/${hex("ghost")}`, "boo", 0o600).isOk()
  t.eqStr("a file the index does not list", take(store, "ghost"), "NOT_FOUND")
  unlinkSync(`${dir}/${hex("ghost")}`).isOk()
  for (const mode of ["640", "604", "620"]) {
    chmod(mode, path)
    t.eqStr(`an account of mode ${mode}`, everyCall(store, "alice"), refusedFile)
  }
  unlinkSync(path).isOk()
  mkdirSyncMode(path, 0o700).isOk()
  t.eqStr("an account that is a directory", everyCall(store, "alice"), refusedFile)
  run(["rmdir", path])
  // Storing comes first: a store that took the pipe for a file would replace
  // it, where reading it would wait for a writer.
  run(["mkfifo", "-m", "600", path])
  t.eqStr("an account that is a pipe: set", putText(store, "alice", "new"), "STORE")
  t.eqStr("an account that is a pipe: get", take(store, "alice"), "STORE")
  unlinkSync(path).isOk()
  putText(store, "alice", "old")

  const index: string = `${dir}/credentials.index`
  const moved: string = `${scratch()}/index`
  renameSync(index, moved).isOk()
  const before: string = textOf(moved)
  link(moved, index)
  t.eqStr("an index that is a link", everyCall(store, "alice"), REFUSED)
  t.eqStr("its target is as it was", textOf(moved), before)
  unlinkSync(index).isOk()
  renameSync(moved, index).isOk()
  chmod("644", index)
  t.eqStr("an index others can read", everyCall(store, "alice"), REFUSED)
  chmod("600", index)

  const lock: string = `${dir}/credentials.lock`
  link(target, lock)
  t.eqStr("a lock that is a link: set", `${putText(store, "alice", "new")} ${store.detail()}`, `STORE ${lock} is not a file only this user can reach`)
  t.eqStr("a lock that is a link: delete", codeName(store.delete("alice")), "STORE")
  t.eqStr("reading needs no lock", takeText(store, "alice"), "old")
  t.eqStr("breakLock removes the link", `${codeName(store.breakLock())} ${there(lock)}`, "OK false")
  t.eqStr("and not its target", textOf(target), "precious")
  mkdirSyncMode(lock, 0o700).isOk()
  t.eqStr("a lock that is a directory", `${codeName(store.breakLock())} ${store.detail()}`, `STORE ${lock} could not be removed`)
  return t.done()
}

/** The index line of the `i`th of up to 9000 accounts, each with the longest name there is. */
const longest = (i: i32): string => `file ${hex(`${1000 + i}`)}${repeated("61", CRED_MAX_ACCOUNT - 4)}`

/** A whole, well formed index of `count` such accounts. */
const indexListing = (count: i32): string => {
  const lines: string[] = ["nish-credential 1"]
  for (let i: i32 = 0; i < count; i = i + 1) {
    lines.push(longest(i))
  }
  lines.push(`end ${count}\n`)
  return lines.join("\n")
}

const damage = (): i32 => {
  const t = new Suite("credential: a damaged index")
  const store: CredentialStore = seeded("damage")
  const index: string = `${configured("damage")}/credentials.index`
  const good: string = textOf(index)
  const a: string = `file ${hex("alice")}\n`
  const what: string[] = [
    "empty", "the last byte gone", "the count line gone", "another header", "no header", "a count too high",
    "a count too low", "a name gone", "text after the end", "an empty line after the end", "a backend unknown here",
    "an odd name", "a name in capitals", "an empty name", "a name too long", "another word before a name",
    "a name that climbs", "a name twice",
  ]
  const texts: string[] = [
    "", good.slice(0, good.length - 1), `nish-credential 1\n${a}`, `nish-credential 2\n${a}end 1\n`, `${a}end 1\n`,
    `nish-credential 1\n${a}end 2\n`, `nish-credential 1\n${a}end 0\n`, "nish-credential 1\nend 1\n", `${good}more`,
    `${good}\n`, `nish-credential 1\nother ${hex("alice")}\nend 1\n`, "nish-credential 1\nfile 616\nend 1\n",
    "nish-credential 1\nfile 6A\nend 1\n", "nish-credential 1\nfile \nend 1\n",
    `nish-credential 1\nfile ${repeated("61", CRED_MAX_ACCOUNT + 1)}\nend 1\n`,
    `nish-credential 1\nfill ${hex("alice")}\nend 1\n`, "nish-credential 1\nfile ../a\nend 1\n",
    `nish-credential 1\n${a}${a}end 2\n`,
  ]
  for (let i: i32 = 0; i < toI32(texts.length) && i < toI32(what.length); i = i + 1) {
    writeFileSync(index, texts[i]).isOk()
    t.eqStr(what[i], everyCall(store, "alice"), REFUSED)
  }
  t.eqStr("why", `${take(store, "alice")} ${store.detail()}`, `STORE ${index} is damaged`)
  t.eqStr("it is left for a person to look at", textOf(index), texts[texts.length - 1])
  let refused: i32 = 0
  let state: i32 = 12345
  for (let round: i32 = 0; round < 50; round = round + 1) {
    const noise: u8[] = []
    for (let i: i32 = 0; i < 200; i = i + 1) {
      state = (state * 137 + 77) % 65521
      noise.push(toU8(state & 255))
    }
    writeFileSync(index, noise).isOk()
    refused = refused + (everyCall(store, "alice") === REFUSED ? 1 : 0)
  }
  t.eqI32("random bytes, 50 times", refused, 50)
  // Whole and well formed, and over the largest index there is.
  writeFileSync(index, indexListing(5200)).isOk()
  t.eqStr("an index over 1 MiB", everyCall(store, "alice"), REFUSED)
  // As many names as fit, so that adding another passes the cap.
  writeFileSync(index, indexListing(5090)).isOk()
  t.eqStr("no room for another name", `${putText(store, repeated("b", CRED_MAX_ACCOUNT), "new")} ${store.detail()}`, "STORE the store is full")
  writeFileSync(index, good).isOk()
  t.eqStr("the index put back", takeText(store, "alice"), "old")
  return t.done()
}

/** Seconds `detail()` says a lock was held, or -1 when it says something else. */
const heldFor = (store: CredentialStore): i32 => {
  const before: string = "the lock has been held for "
  const detail: string = store.detail()
  if (!detail.startsWith(before) || !detail.endsWith(" s")) {
    return -1
  }
  let seconds: i32 = 0
  for (let i: i32 = toI32(before.length); i < toI32(detail.length) - 2; i = i + 1) {
    seconds = seconds * 10 + (toI32(detail.charCodeAt(i)) - 48)
  }
  return seconds
}

/** A child that was stopped while it held the lock, or -1. */
const frozenWriter = (lock: string, service: string): i32 => {
  // A writer keeps what each pass allocates, so a loop starts a new one before
  // that grows. The loop ends when a writer is refused or killed.
  const loop: string = `while "$0" churn ${service}; do :; done`
  const pid: i32 = spawn(["timeout", "--foreground", "20", "sh", "-c", loop, selfPath()])
  if (pid <= 0) {
    return -1
  }
  // The writer is a grandchild, so it names itself here.
  const named: string = `${SCRATCH}/${service}.pid`
  const deadline: i64 = monotonicNanos() + toI64(15) * SECOND
  while (monotonicNanos() < deadline) {
    const writer: string = textOf(named)
    if (writer.endsWith("\n")) {
      const stopped: boolean = run(["sh", "-c", `kill -STOP ${writer}`])
      if (stopped && textOf(named) === writer && there(lock) && run(["true"]) && there(lock)) {
        return pid
      }
      run(["sh", "-c", `kill -CONT ${writer}`])
    } else {
      pause()
    }
  }
  return -1
}

const locks = (): i32 => {
  const t = new Suite("credential: the lock")
  const store: CredentialStore = seeded("locks")
  const dir: string = configured("locks")
  const lock: string = `${dir}/credentials.lock`
  const now: i64 = wallClockNanos() / SECOND
  createFileSync(lock, `0123456789abcdef0123456789abcdef ${now - toI64(90)}`, 0o600).isOk()
  t.eqStr("held: set", putText(store, "alice", "new"), "LOCKED")
  const age: i32 = heldFor(store)
  t.ok("its age, from the time in it", age >= 90 && age < 150)
  t.eqStr("held: delete", codeName(store.delete("alice")), "LOCKED")
  t.eqStr("held: get needs no lock", takeText(store, "alice"), "old")
  unlinkSync(lock).isOk()
  createFileSync(lock, "0123456789abcdef0123456789abcdef 1", 0o600).isOk()
  t.eqStr("held since 1970: still held", putText(store, "alice", "new"), "LOCKED")
  unlinkSync(lock).isOk()
  // No time can be read from any of these, so the age is the mtime's.
  const what: string[] = ["nothing", "no time", "a time with a letter", "a time past any clock", "a third word"]
  const texts: string[] = ["", "x ", "x 17a", `x ${repeated("9", 40)}`, "x 17 18"]
  for (let i: i32 = 0; i < toI32(texts.length) && i < toI32(what.length); i = i + 1) {
    createFileSync(lock, texts[i], 0o600).isOk()
    run(["touch", "-d", "2 hours ago", lock])
    t.eqStr(`held, with ${what[i]} in it`, putText(store, "alice", "new"), "LOCKED")
    const older: i32 = heldFor(store)
    t.ok("its age, from its mtime", older >= 7200 && older < 7260)
    unlinkSync(lock).isOk()
  }
  createFileSync(lock, `x ${now + toI64(5000)}`, 0o600).isOk()
  putText(store, "alice", "new")
  t.eqI32("a lock from the future has no age", heldFor(store), 0)

  const token: string = "0123456789abcdef0123456789abcdef"
  const left: string[] = [`${hex("alice")}.${token}.tmp`, `credentials.index.${token}.tmp`]
  const alice: string = hex("alice")
  const long: string = repeated("ab", CRED_MAX_ACCOUNT + 1)
  const kept: string[] = [
    "mine.tmp", `mine.${token}.tmp`, `.${token}.tmp`, `${alice}.tmp`, `${alice}.${token}`, `${alice}.${token}.bak`,
    `${alice}-${token}.tmp`, `${alice}.${token.slice(1)}z.tmp`,
    // No account's name has an odd number of digits, or over 200.
    `${alice}0.${token}.tmp`, `${long}.${token}.tmp`,
  ]
  for (const name of left) {
    writeFileSync(`${dir}/${name}`, "left").isOk()
  }
  for (const name of kept) {
    writeFileSync(`${dir}/${name}`, "kept").isOk()
  }
  t.eqStr("a locked call removes nothing", `${putText(store, "alice", "new")} ${there(`${dir}/${left[0]}`)}`, "LOCKED true")
  t.eqStr("breakLock", codeName(store.breakLock()), "OK")
  const clean: string = [
    `.${token}.tmp`, alice, `${alice}-${token}.tmp`, `${alice}.${token}`, `${alice}.${token}.bak`,
    `${alice}.${token.slice(1)}z.tmp`, `${alice}.tmp`, `${alice}0.${token}.tmp`,
    `${long}.${token}.tmp`, "credentials.index", `mine.${token}.tmp`, "mine.tmp",
  ].join(" ")
  t.eqStr("removes the lock and its holder's files only", names(dir), clean)
  for (const name of left) {
    writeFileSync(`${dir}/${name}`, "left").isOk()
  }
  t.eqStr("set removes them too", `${putText(store, "alice", "new")} ${names(dir) === clean}`, "OK true")
  writeFileSync(`${dir}/${left[0]}`, "left").isOk()
  t.eqStr("and delete", `${codeName(store.delete("bob"))} ${names(dir) === clean}`, "NOT_FOUND true")

  // A writer killed while it works.
  const dead: CredentialStore = seeded("killed")
  const deadLock: string = `${configured("killed")}/credentials.lock`
  const pid: i32 = frozenWriter(deadLock, "killed")
  t.ok("a writer stopped with the lock", pid > 0)
  if (pid > 0) {
    run(["sh", "-c", `kill -KILL ${textOf(`${SCRATCH}/killed.pid`)}`])
    waitPid(pid, 0)
    t.eqStr("killed: the lock stays", `${putText(dead, "alice", "new")} ${heldFor(dead) >= 0}`, "LOCKED true")
    t.eqStr("killed: breakLock", codeName(dead.breakLock()), "OK")
    t.eqStr("killed: then set", `${putText(dead, "alice", "new")} ${takeText(dead, "alice")}`, "OK new")
  }

  // A writer whose lock was broken and taken by another while it worked. The
  // look and the removal in `unlock` are two calls, so one try could stop
  // between them; three cannot plausibly.
  const token2: string = "a lock that is not the writer's"
  seeded("late")
  const lateLock: string = `${configured("late")}/credentials.lock`
  let survived: boolean = false
  let mode: string = ""
  for (let i: i32 = 0; i < 3 && !survived; i = i + 1) {
    unlinkSync(`${SCRATCH}/late.pid`).isOk()
    unlinkSync(lateLock).isOk()
    const late: i32 = frozenWriter(lateLock, "late")
    if (late > 0) {
      mode = modeOf(lateLock)
      unlinkSync(lateLock).isOk()
      createFileSync(lateLock, token2, 0o600).isOk()
      run(["sh", "-c", `kill -CONT ${textOf(`${SCRATCH}/late.pid`)}`])
      waitPid(late, 0)
      survived = textOf(lateLock) === token2
    }
  }
  t.eqStr("the lock's mode", mode, "600")
  t.eqBool("a writer gives back only its own lock", survived, true)
  return t.done()
}

/** Runs `role` with no file allowed past `blocks` blocks, so a longer write fails as on a full disk. */
const capped = (tag: string, blocks: i32, role: string[]): string => {
  // `cat` has no limit, so what the role prints still reaches the file.
  const script: string = `(ulimit -f ${blocks}; trap "" XFSZ; exec "$@") | cat`
  return child(tag, [`XDG_CONFIG_HOME=${scratch()}/config`, "sh", "-c", script, "sh"], role)
}

/** Whether the index in `dir` has `account`'s name. */
const hasName = (dir: string, account: string): boolean => {
  return textOf(`${dir}/credentials.index`).indexOf(hex(account)) >= 0
}

const failures = (): i32 => {
  const t = new Suite("credential: a write that fails")
  const store: CredentialStore = seeded("full")
  const dir: string = configured("full")
  const secret: string = `${dir}/${hex("alice")}`
  const both: string = names(dir)
  t.eqStr("the lock", capped("full-lock", 0, ["set", "full"]), `STORE ${dir}/credentials.lock could not be made`)
  t.eqStr("the lock: nothing is left", names(dir), both)
  // A block is 512 bytes or 1024, by the shell: 65,536 bytes are over eight of either.
  t.eqStr("a secret", capped("full-secret", 8, ["large", "full"]), `STORE ${secret} could not be written`)
  t.eqStr("a secret: the old one is whole", takeText(store, "alice"), "old")
  t.eqStr("a secret: nothing is left", names(dir), both)
  // The index has the new name by the time the secret does not fit.
  t.eqStr("a first secret", capped("full-first", 8, ["large", "full", "bob"]), `STORE ${dir}/${hex("bob")} could not be written`)
  t.eqStr("a first secret: nothing is left", names(dir), both)
  t.eqStr("a first secret: the account has none", `${takeText(store, "bob")} ${store.accounts().join(" ")}`, "NOT_FOUND alice")
  t.eqStr("a first secret: delete takes its name back", `${codeName(store.delete("bob"))} ${hasName(dir, "bob")}`, "NOT_FOUND false")
  // Ten names of 100 bytes make an index of over 2,000 bytes.
  for (let i: i32 = 0; i < 10; i = i + 1) {
    putText(store, repeated(`${i}`, CRED_MAX_ACCOUNT), "x")
  }
  const all: string = names(dir)
  t.eqStr("the index", capped("full-index", 1, ["set", "full"]), `STORE ${dir}/credentials.index could not be written`)
  t.eqStr("the index: nothing is left", names(dir), all)
  t.eqI32("the index: every name is there", toI32(store.accounts().length), 11)
  const at: i32 = toI32(all.indexOf(`${hex("alice")} `))
  // `delete` removes the secret before it writes the index.
  t.eqStr("delete, the index", capped("full-delete", 1, ["delete", "full"]), `STORE ${dir}/credentials.index could not be written`)
  t.eqStr("delete, the index: the secret is gone", takeText(store, "alice"), "NOT_FOUND")
  t.eqStr("delete, the index: nothing else is", names(dir), `${all.slice(0, at)}${all.slice(at + toI32(hex("alice").length) + 1)}`)
  t.eqStr("delete, the index: the name stays, unlisted", `${hasName(dir, "alice")} ${store.accounts().length}`, "true 10")
  t.eqStr("delete, the index: again", `${codeName(store.delete("alice"))} ${hasName(dir, "alice")}`, "NOT_FOUND false")
  return t.done()
}

const race = (): i32 => {
  const t = new Suite("credential: writers at once")
  const pids: i32[] = []
  for (let i: i32 = 0; i < WRITERS; i = i + 1) {
    pids.push(spawn(["timeout", "60", selfPath(), "add", `${i}`]))
  }
  let failed: i32 = 0
  for (const pid of pids) {
    const ended: i32[] = pid > 0 ? waitPid(pid, 0) : [-1, -1]
    failed = failed + (toI32(ended.length) > 1 && ended[1] === 0 ? 0 : 1)
  }
  t.eqI32("every writer finished", failed, 0)
  const store = new CredentialStore("race", CRED_BACKEND_FILE)
  t.eqI32("every account is there", toI32(store.accounts().length), WRITERS * EACH)
  let right: i32 = 0
  for (let i: i32 = 0; i < WRITERS; i = i + 1) {
    for (let j: i32 = 0; j < EACH; j = j + 1) {
      right = right + (takeText(store, `w${i}-${j}`) === `secret ${i} ${j}` ? 1 : 0)
    }
  }
  t.eqI32("with its own secret", right, WRITERS * EACH)
  return t.done()
}

/** One of the racing writers: stores its accounts, trying again while another has the lock. */
const add = (writer: string): i32 => {
  const store = new CredentialStore("race", CRED_BACKEND_FILE)
  const deadline: i64 = monotonicNanos() + toI64(50) * SECOND
  for (let j: i32 = 0; j < EACH; j = j + 1) {
    let answer: string = "LOCKED"
    while (answer === "LOCKED" && monotonicNanos() < deadline) {
      pause()
      answer = putText(store, `w${writer}-${j}`, `secret ${writer} ${j}`)
    }
    if (answer !== "OK") {
      console.log(`writer ${writer}: ${answer} ${store.detail()}`)
      return 1
    }
  }
  return 0
}

/** Stores one secret 200 times: 0 when each was stored, so that the caller starts another. */
const churn = (service: string): i32 => {
  const named: string = `${SCRATCH}/${service}.pid`
  const self = realpathSync("/proc/self").unwrapOr("")
  const pid: string = self.slice(toI32("/proc/".length))
  if (writeFileSync(named, `${pid}\n`).isErr()) {
    return 1
  }
  const store = new CredentialStore(service, CRED_BACKEND_FILE)
  const bytes: u8[] = filled(5000)
  for (let i: i32 = 0; i < 200; i = i + 1) {
    if (put(store, "alice", bytes) !== "OK") {
      return 1
    }
  }
  return 0
}

const suite = (): i32 => {
  return roundTrip() + limits() + places() + unsafeDirectory() + unsafeFiles() + damage() + locks() + failures() + race()
}

export const main = (): i32 => {
  const argc: i32 = toI32(process.argv.length)
  if (argc > 1 && process.argv[1] === "suite") {
    return suite()
  }
  if (argc > 2) {
    const role: string = process.argv[1]
    const name: string = process.argv[2]
    if (role === "add") {
      return add(name)
    }
    if (role === "churn") {
      return churn(name)
    }
    const store = new CredentialStore(name, CRED_BACKEND_FILE)
    if (role === "get" && argc > 3) {
      console.log(take(store, process.argv[3]))
    } else if (role === "every") {
      console.log(everyCall(store, "alice"))
    } else {
      const account: string = argc > 3 ? process.argv[3] : "alice"
      let answer: string = ""
      if (role === "large") {
        answer = put(store, account, filled(CRED_MAX_SECRET))
      } else if (role === "delete") {
        answer = codeName(store.delete(account))
      } else {
        answer = putText(store, "a", "x")
      }
      console.log(answer === "OK" ? answer : `${answer} ${store.detail()}`)
    }
    return 0
  }
  mkdirSync("build").isOk()
  run(["rm", "-rf", SCRATCH])
  if (mkdirSync(SCRATCH).isErr()) {
    return 1
  }
  const at: string = scratch()
  return toI32(spawnSync(["timeout", "100", "env", `XDG_CONFIG_HOME=${at}/config`, `HOME=${at}/home`, selfPath(), "suite"]))
}
