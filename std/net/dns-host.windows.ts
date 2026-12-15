/**
 * `nish/net/dns-host` on Windows: the twin a build for
 * `x86_64-w64-windows-gnu` compiles in place of `dns-host.ts`
 * (`docs/wp79-windows-target.md` §4.1). Windows keeps no resolv.conf: its
 * nameservers and primary domain suffix come from `GetNetworkParams`, written
 * as resolv.conf lines so one parser reads both (DNS-8), and its hosts file
 * sits under the system root.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
// biome-ignore-all lint/style/useNamingConvention: the declarations name C symbols
import { readBytesSync } from "nish:fs"
import { getenv } from "nish:process"
import { tryCopyBytes } from "nish/bytes"

/** `runtime/runtime-net.c`: `GetNetworkParams` as resolv.conf text, written only when all of it fits in `n`. */
declare function nishdns_config_read(buf: u8[], n: u64): i32

/** `-EAGAIN`: what the read answers when the settings outgrow its buffer twice. */
const DNS_HOST_EAGAIN: i32 = -11

/**
 * The system's resolver settings as resolv.conf text, which
 * `dnsParseResolvConf` reads: a `nameserver` line for each IPv4 server
 * `GetNetworkParams` lists, then `search` and the primary domain suffix when
 * there is one.
 *
 * @returns The text, or the negated errno of a call that failed (-27 past 64 KiB).
 */
export const dnsHostResolvConf = (): Result<u8[], i32> => {
  const none: u8[] = []
  let size: i32 = nishdns_config_read(none, toU64(none.length))
  for (let attempt: i32 = 0; attempt < 2 && size >= 0; attempt = attempt + 1) {
    const buf: u8[] = new Array<u8>(size)
    const got: i32 = nishdns_config_read(buf, toU64(buf.length))
    if (got >= 0 && got <= toI32(buf.length)) {
      const text: u8[] = new Array<u8>(got)
      if (tryCopyBytes(text, 0, buf, 0, got)) {
        return Ok(text)
      }
    }
    size = got
  }
  if (size < 0) {
    return Err(size)
  }
  // EAGAIN: the settings grew between the sizing call and each read.
  return Err(DNS_HOST_EAGAIN)
}

/**
 * The system's hosts file, which `dnsParseHosts` reads:
 * `%SystemRoot%\System32\drivers\etc\hosts`, under `C:\Windows` when
 * `SystemRoot` is unset.
 *
 * @returns The file's bytes, or the error its read answered.
 */
export const dnsHostHostsFile = (): Result<u8[], i32> => {
  const root: string | null = getenv("SystemRoot")
  const base: string = root === null || root.length === 0 ? "C:\\Windows" : root
  return readBytesSync(`${base}\\System32\\drivers\\etc\\hosts`)
}
