// What a system's certificate store adds to the files' roots, and what it
// takes away (PKI-R7). The store here is made by hand, so the merge macOS's
// Keychain goes through runs on every host; `keychain-roots` in tests/run.js
// is the check against a real one. Without the deny test in `pkiRootsKeep` the
// "denied" lines below keep A.
//
// The roots are those of tests/link/crypto_pki_roots, named by the last letter
// of their subject: env-file.pem is A, env-dir/1a2b3c4d.0 is B,
// bundle-second.pem is C and bundle-third.pem is D.
//
// The records are the bytes `nishpki_store_read` and `nishpki_trust_read`
// write. Without its bounds test the cutter reads past what they wrote.
import { readFileSync } from "nish:fs"
import { Suite } from "nish/testing"
import { PkiRoots, pkiRootsMerge } from "nish/crypto/pki-roots"
import { PkiRootsStore, pkiRootsRecords } from "nish/crypto/pki-roots-records"
import { pemToDer } from "nish/crypto/x509"

const FIXTURES: string = "tests/link/crypto_pki_roots/fixtures/"

const der = (file: string): u8[] => {
  const none: u8[] = []
  const pem: Result<string, i32> = readFileSync(FIXTURES + file)
  if (!pem.ok) {
    return none
  }
  const ders: u8[][] | null = pemToDer(pem.value, "CERTIFICATE")
  if (ders === null) {
    return none
  }
  const list: u8[][] = ders
  return list.length > 0 ? list[0] : none
}

const names = (store: PkiRoots): string => {
  const out: string[] = []
  for (const root of store.roots) {
    const subject: u8[] = root.subject
    const last: i32 = toI32(subject.length) - 1
    if (last >= 0 && last < toI32(subject.length)) {
      out.push(String.fromCharCode(toI32(subject[last])))
    }
  }
  return out.join("")
}

const shape = (t: Suite, what: string, store: PkiRoots, roots: string, sources: string, skipped: i32): void => {
  t.eqStr(`${what}: roots`, names(store), roots)
  t.eqStr(`${what}: sources`, store.sources.join(" "), sources)
  t.eqI32(`${what}: skipped`, store.skipped, skipped)
}

/** The bytes of one record: what the store says, the length it claims, and the bytes that follow. */
const record = (out: u8[], kind: i32, len: i32, body: u8[]): void => {
  out.push(toU8(kind))
  out.push(toU8((len >> 16) & 255))
  out.push(toU8((len >> 8) & 255))
  out.push(toU8(len & 255))
  for (const b of body) {
    out.push(b)
  }
}

/** How many certificates of each kind `buf[0 .. n)` holds, and the length of each. */
const cut = (buf: u8[], n: i32): string => {
  const store: PkiRootsStore = new PkiRootsStore()
  pkiRootsRecords(store, buf, n)
  const out: string[] = []
  for (const cert of store.trusted) {
    out.push(`+${cert.length}`)
  }
  for (const cert of store.denied) {
    out.push(`-${cert.length}`)
  }
  return out.join(" ")
}

export const main = (): i32 => {
  const t: Suite = new Suite("crypto_pki_roots_denied")
  const none: string[] = []
  const a: u8[] = der("env-file.pem")
  const b: u8[] = der("env-dir/1a2b3c4d.0")
  const c: u8[] = der("bundle-second.pem")
  const bundle: string = `${FIXTURES}env-file.pem`
  const dir: string = `${FIXTURES}dir-two`
  const files: string = `${bundle} ${dir}/root-d.pem`

  shape(t, "no store", pkiRootsMerge([dir], [bundle], new PkiRootsStore()), "AD", files, 0)

  const adds: PkiRootsStore = new PkiRootsStore()
  adds.trusted.push(b)
  adds.trusted.push(a)
  adds.trusted.push(c)
  shape(t, "a store's roots follow the files'", pkiRootsMerge([dir], [bundle], adds), "ADBC", `${files} <system store>`, 0)

  const denies: PkiRootsStore = new PkiRootsStore()
  denies.denied.push(a)
  shape(t, "a denied root in a file", pkiRootsMerge([dir], [bundle], denies), "D", `${files} <system store>`, 1)

  const both: PkiRootsStore = new PkiRootsStore()
  both.trusted.push(b)
  both.trusted.push(c)
  both.denied.push(b)
  shape(t, "a root both trusted and denied", pkiRootsMerge(none, none, both), "C", "<system store>", 1)

  const unread: PkiRootsStore = new PkiRootsStore()
  const empty: u8[] = []
  unread.trusted.push(empty)
  shape(t, "a store that could not be read", pkiRootsMerge(none, [bundle], unread), "A", `${bundle} <system store>`, 1)

  const three: u8[] = [toU8(1), toU8(2), toU8(3)]
  const good: u8[] = []
  record(good, 0, 3, three)
  record(good, 1, 3, three)
  record(good, 0, 0, empty)
  t.eqStr("records: each kind, and an empty one", cut(good, toI32(good.length)), "+3 +0 -3")
  t.eqStr("records: none", cut(good, 0), "")
  t.eqStr("records: a negative count", cut(good, -27), "")
  t.eqStr("records: a count past the buffer", cut(good, 4096), "+3 +0 -3")
  t.eqStr("records: the count ends one header short", cut(good, 10), "+3")
  t.eqStr("records: the count ends one byte short", cut(good, 13), "+3")

  const long: u8[] = []
  record(long, 0, 3, three)
  record(long, 0, 4, three)
  t.eqStr("records: a length past the end", cut(long, toI32(long.length)), "+3")

  const most: u8[] = []
  record(most, 0, 16777215, three)
  t.eqStr("records: the largest length", cut(most, toI32(most.length)), "")

  const odd: u8[] = []
  record(odd, 0, 3, three)
  record(odd, 2, 3, three)
  record(odd, 0, 3, three)
  t.eqStr("records: an unknown kind ends the list", cut(odd, toI32(odd.length)), "+3")
  return t.done()
}
