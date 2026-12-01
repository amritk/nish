// The route a failing entropy source takes through `nish/net/dns`, for the
// check in `tests/run.js` that runs this program twice: as it is, and under a
// helper that makes `getrandom` answer EPERM to all but the 16-byte Map seed
// draw. It looks a name up against a nameserver that never answers, a UDP
// socket it binds and reads only afterwards, and prints `<status> <sent>
// <quick>`: the lookup's answer, whether a query reached the socket, and
// whether the answer came before half the one-second timeout. With the source
// answering, the query is sent and waits out its timeout: `-42 true false`
// (DNS_RESOLVE_NO_ANSWER). With it failing, no query ID is drawn, so no try is
// sent and the lookup ends at once: `-42 false true`. A route that went back to `crypto.getRandomValues`
// would exit 1 instead.
import { netClose, netLocalPort, udpBind, udpRecvFrom } from "nish:net"
import { monotonicNanos } from "nish:process"
import { setU16BE } from "nish/bytes"
import { dnsLookupWith } from "nish/net/dns"
import { DnsConfig, dnsParseResolvConf } from "nish/net/dns-config"
import { DNS_ADDRESS_BYTES } from "nish/net/dns-message"
import { DNS_RESOLVE_MAX_ADDRESSES } from "nish/net/dns-resolver"

/** The lookup's whole budget, in milliseconds. */
const TIMEOUT_MS: i32 = 1000

/** `s`, one byte per character. */
const ascii = (s: string): u8[] => {
  const n: i32 = toI32(s.length)
  const out: u8[] = new Array<u8>(n)
  let i: i32 = 0
  while (i < n) {
    out[i] = toU8(toI32(s.charCodeAt(i)))
    i += 1
  }
  return out
}

export const main = (): i32 => {
  const sink: i32 = udpBind("127.0.0.1", 0, 0)
  if (sink < 0) {
    console.log(`udpBind failed: ${sink}`)
    return 2
  }
  const c: DnsConfig = new DnsConfig()
  const text: u8[] = ascii("nameserver 127.0.0.1\noptions timeout:1 attempts:1\n")
  dnsParseResolvConf(text, 0, toI32(text.length), c)
  setU16BE(c.servers, 16, toU16(netLocalPort(sink)))
  const out: u8[] = new Array<u8>(DNS_RESOLVE_MAX_ADDRESSES * DNS_ADDRESS_BYTES)
  const ttls: i32[] = new Array<i32>(DNS_RESOLVE_MAX_ADDRESSES)
  const begun: i64 = monotonicNanos()
  const status: i32 = dnsLookupWith(c, null, "starved.test", TIMEOUT_MS, 80, out, ttls)
  const millis: i64 = (monotonicNanos() - begun) / 1000000
  const buf: u8[] = new Array<u8>(512)
  const from: u8[] = new Array<u8>(DNS_ADDRESS_BYTES)
  const meta: i32[] = new Array<i32>(4)
  const sent: boolean = udpRecvFrom(sink, buf, 0, 512, from, meta) > 0
  netClose(sink)
  console.log(`${status} ${sent} ${millis < toI64(TIMEOUT_MS / 2)}`)
  return 0
}
