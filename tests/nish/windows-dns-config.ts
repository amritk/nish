// WP79 S4: Windows's DNS settings reach `dnsLoadSystem`
// (docs/wp79-windows-target.md §4.1, docs/security/dns.md DNS-8). The windows
// section of tests/run.js links it as `nish_dns_config.exe` and runs it under
// Wine from the prefix's C: drive, where Wine's iphlpapi answers
// `GetNetworkParams` with the host's nameservers; CI's windows job runs the
// same file natively. A drive-rooted `/etc/resolv.conf` or `/etc/hosts` is
// missing there, so a load that still read them would keep only the
// 127.0.0.1 fallback and no hosts file. The answer is the exit status: 0, or
// the number of the first check that failed, with a line on stderr naming it.

import { readBytesSync } from "nish:fs"
import { getenv } from "nish:process"
import { DnsConfig, DnsHosts } from "nish/net/dns-config"
import { dnsLoadSystem } from "nish/net/dns"
import { dnsHostHostsFile } from "nish/net/dns-host"

const fail = (n: number, what: string): number => {
  writeError(`nish_dns_config: check ${n} failed: ${what}\n`);
  return n;
};

/** Whether the first server is 127.0.0.1, the fallback a load with no settings keeps. */
const firstIsLoopback = (config: DnsConfig): boolean =>
  config.servers[12] === toU8(127) && config.servers[13] === toU8(0) &&
    config.servers[14] === toU8(0) && config.servers[15] === toU8(1);

export const main = (): number => {
  const config: DnsConfig = new DnsConfig();
  const hosts: DnsHosts = new DnsHosts();
  dnsLoadSystem(config, hosts);
  if (config.serverCount === 0 || firstIsLoopback(config)) {
    return fail(1, `the load kept ${config.serverCount} servers, the first of them the 127.0.0.1 fallback or none`);
  }
  const base: string | null = getenv("SystemRoot");
  const want = readBytesSync(`${base === null ? "C:\\Windows" : base}\\System32\\drivers\\etc\\hosts`);
  const got = dnsHostHostsFile();
  if (!want.isOk() || !got.isOk() || want.value.length !== got.value.length) {
    return fail(2, "the hosts file read is not %SystemRoot%\\System32\\drivers\\etc\\hosts");
  }
  let i: number = 0;
  while (i < got.value.length) {
    if (got.value[i] !== want.value[i]) {
      return fail(2, `the hosts file read differs from %SystemRoot%'s at byte ${i}`);
    }
    i += 1;
  }
  console.log(`servers ${config.serverCount}`);
  return 0;
};
