/**
 * `nish/net/dns-host` — where `nish/net/dns` finds the system's resolver
 * settings and its hosts file. This file answers for Linux, macOS and the
 * BSDs, from `/etc/resolv.conf` and `/etc/hosts`; `dns-host.windows.ts`, its
 * twin, answers on Windows (`docs/wp79-windows-target.md` §4.1), and a build
 * for that target compiles the twin in its place.
 *
 * Private helpers share the importing program's flat symbol namespace
 * (`docs/wp26-stdlib.md` §3e), which is why each one carries the module's name.
 */
import { readBytesSync } from "nish:fs"

/**
 * The system's resolver settings as resolv.conf text, which
 * `dnsParseResolvConf` reads.
 *
 * @returns `/etc/resolv.conf`'s bytes, or the error its read answered.
 */
export const dnsHostResolvConf = (): Result<u8[], i32> => readBytesSync("/etc/resolv.conf")

/**
 * The system's hosts file, which `dnsParseHosts` reads.
 *
 * @returns `/etc/hosts`'s bytes, or the error its read answered.
 */
export const dnsHostHostsFile = (): Result<u8[], i32> => readBytesSync("/etc/hosts")
