// The client `keychain-roots` in tests/suite/link.js runs on macOS: it fetches
// each URL it is given with the system's roots and prints what came of it, so
// the check can change the machine's trust settings between two runs and read
// the difference (PKI-R7). A `FetchSyncClient`, not `fetchSync`, because
// `fetchSync` cannot say why it failed; it is the same fetch.
//
// Any other argument is a PEM file, which it merges with the trust settings as
// `pkiLoadSystemRoots` merges `/etc/ssl/cert.pem`, and it says whether the
// file's root is still there: a root no file holds is refused with or without
// a deny, so the fetch alone cannot show that a deny takes one away.
//
// Without an argument, as tests/run.js runs it everywhere, it fetches from a
// port nothing listens on, which fails before any certificate is asked for, and
// merges a root no machine's settings know.
import { readFileSync } from "nish:fs"
import { PkiRoots, pkiRootsMerge } from "nish/crypto/pki-roots"
import { pkiRootsHostStore } from "nish/crypto/pki-roots-host"
import { pemToDer } from "nish/crypto/x509"
import { FetchSyncClient, HTTP_E_CERTIFICATE, HttpOptions, HttpRequest, HttpResponse } from "nish/net/fetch"

const fetched = (url: string): string => {
  const options: HttpOptions = new HttpOptions()
  options.useEnvProxy = false
  options.totalTimeoutMs = 20000
  const client: FetchSyncClient = new FetchSyncClient(options)
  const res: HttpResponse | null = client.fetch(new HttpRequest("GET", url))
  let said: string = ""
  if (res !== null) {
    said = `status ${res.status}`
  } else if (client.error === HTTP_E_CERTIFICATE) {
    said = "HTTP_E_CERTIFICATE"
  } else {
    said = `error ${client.error}`
  }
  client.close()
  return said
}

/** The bytes as a string, which `===` compares by value. */
const bytes = (der: u8[]): string => String.fromBytes(der, 0, der.length)

/** Whether the first root of the PEM file `path` survives the merge of that file with the trust settings. */
const merged = (path: string): string => {
  const none: string[] = []
  const pem: Result<string, i32> = readFileSync(path)
  if (!pem.ok) {
    return "unreadable"
  }
  const ders: u8[][] | null = pemToDer(pem.value, "CERTIFICATE")
  if (ders === null || ders.length < 1) {
    return "no certificate"
  }
  const want: string = bytes(ders[0])
  const store: PkiRoots = pkiRootsMerge(none, [path], pkiRootsHostStore())
  for (const root of store.roots) {
    if (bytes(root.der) === want) {
      return "kept"
    }
  }
  return "dropped"
}

export const main = (): i32 => {
  const args: string[] = process.argv
  const argc: i32 = toI32(args.length)
  if (argc < 2) {
    console.log(`no server: ${fetched("https://127.0.0.1:1/") !== "HTTP_E_CERTIFICATE"}`)
    console.log(`in a file: ${merged("tests/link/crypto_pki_roots/fixtures/env-file.pem")}`)
  }
  for (let i: i32 = 1; i >= 0 && i < args.length; i = i + 1) {
    console.log(args[i].startsWith("https://") ? fetched(args[i]) : merged(args[i]))
  }
  return 0
}
