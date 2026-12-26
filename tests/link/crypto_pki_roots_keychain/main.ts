// The client `keychain-roots` in tests/suite/link.js runs on macOS: it fetches
// each URL it is given with the system's roots and prints what came of it, so
// the check can change the machine's trust settings between two runs and read
// the difference (PKI-R7). A `FetchSyncClient`, not `fetchSync`, because
// `fetchSync` cannot say why it failed; it is the same fetch.
//
// Without a URL, as tests/run.js runs it everywhere, it fetches from a port
// nothing listens on, which fails before any certificate is asked for.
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

export const main = (): i32 => {
  const args: string[] = process.argv
  const argc: i32 = toI32(args.length)
  if (argc < 2) {
    console.log(`no server: ${fetched("https://127.0.0.1:1/") !== "HTTP_E_CERTIFICATE"}`)
  }
  for (let i: i32 = 1; i >= 0 && i < args.length; i = i + 1) {
    console.log(fetched(args[i]))
  }
  return 0
}
