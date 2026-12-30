// `http1ServerChecked` and `http1ConnectionChecked` are the twins of the
// `Http1Server` and `Http1Connection` constructors: a cap outside its range
// is an `Err` with the message `whyRefused` answers on the constructor's
// connection, and nothing panics. Each keeps a copy of the config it checked, so
// a cap set bad afterwards reaches none of its connections. A pool made by
// `new Http1Server` with a bad cap answers `tryConnection` with null, and
// `connection` with one that names the cap. No socket is opened: the pool never reads its
// listener until `accept`.
import { Http1Config, Http1Server, http1ConnectionChecked, http1ServerChecked } from "nish/net/http1-server"
import { Suite } from "nish/testing"

/** The message `http1ServerChecked` refuses `config` with, or "ok". */
const serverVerdict = (config: Http1Config): string => {
  const made = http1ServerChecked(config, -1, 4)
  if (made.isErr()) {
    return made.error
  }
  return made.value.tryConnection(0) !== null ? "ok" : "no connection"
}

/** The message `http1ConnectionChecked` refuses `config` with, or "ok". */
const connectionVerdict = (config: Http1Config): string => {
  const made = http1ConnectionChecked(config)
  if (made.isErr()) {
    return made.error
  }
  return "ok"
}

export const main = (): i32 => {
  const t = new Suite("http1-server-checked")
  t.eqStr("a server under the default caps is made", serverVerdict(new Http1Config()), "ok")
  const linger = new Http1Config()
  linger.lingerTimeout = 0
  t.eqStr(
    "a server under a linger timeout of 0 is refused",
    serverVerdict(linger),
    "Http1Config.lingerTimeout: 0 is outside 1 to 1073741824"
  )
  const body = new Http1Config()
  body.maxBody = -1
  t.eqStr("a server under a body cap below 0 is refused", serverVerdict(body), "Http1Config.maxBody: -1 is outside 0 to 1073741824")
  const output = new Http1Config()
  output.outputSize = 1023
  t.eqStr(
    "a server under an output size below 1024 is refused",
    serverVerdict(output),
    "Http1Config.outputSize: 1023 is outside 1024 to 1073741824"
  )
  t.eqStr("a connection under the default caps is made", connectionVerdict(new Http1Config()), "ok")
  const header = new Http1Config()
  header.maxHeaderBytes = 63
  t.eqStr(
    "a connection under a header cap below 64 is refused",
    connectionVerdict(header),
    "Http1Config.maxHeaderBytes: 63 is outside 64 to 1073741824"
  )
  const chunk = new Http1Config()
  chunk.chunkSize = 0
  t.eqStr(
    "a connection under a chunk size of 0 is refused",
    connectionVerdict(chunk),
    "Http1Config.chunkSize: 0 is outside 1 to 1073741824"
  )
  const sum = new Http1Config()
  sum.maxTarget = 1073741824
  t.ok(
    "a connection whose target and header caps sum past 2^30 is refused",
    connectionVerdict(sum).startsWith("Http1Config.maxTarget + maxHeaderBytes: ")
  )
  const later = new Http1Config()
  const made = http1ServerChecked(later, -1, 4)
  later.maxHeaders = 0
  t.ok("a cap set bad after the check reaches no connection", made.ok && made.value.tryConnection(1) !== null)
  const unchecked = new Http1Server(linger, -1, 4)
  t.ok("an unchecked pool with a bad cap gives no connection", unchecked.tryConnection(0) === null)
  t.eqStr(
    "its connection names the cap",
    unchecked.connection(0).whyRefused(),
    "Http1Config.lingerTimeout: 0 is outside 1 to 1073741824"
  )
  return t.done()
}
