// `HttpOptions.minTlsVersion`: what a fetch does with a server that has TLS 1.2
// and nothing later, by default and when it is allowed to speak it, and
// which connections a client and a `FetchPool` then share.
//
// Three processes of one binary: the first serves `net_http_fetch_tls`'s sites,
// which have TLS 1.3 alone, the second `sites.ts`'s, which have TLS 1.2 alone,
// and the third fetches from both. Every answer has `X-Conn`, the number of
// the connection it came on. `nish/net/tls-tcp`'s client is held to the same
// sites. As `ask <roots> <1.2|1.3> <url>...` the program fetches from a server
// of someone else's: tests/suite/net.js points it at openssl and Node. A
// version written `1.2+<cert>+<key>` also configures that client certificate.
import { writeFileSync } from "nish:fs";
import { netAddress } from "nish:net";
import { spawn } from "nish:process";
import { pkiLoadRoots } from "nish/crypto/pki-roots";
import { FetchPool, FetchResponse, FetchSyncClient, HTTP_E_CERTIFICATE, HTTP_E_TLS, HttpOptions, HttpResponse, RequestInit, TLS_VERSION_1_2, TLS_VERSION_1_3, fetch, httpErrorName } from "nish/net/fetch";
import { TlsClientConfig } from "nish/net/tls/client";
import { TLS_ALERT_BAD_CERTIFICATE, TLS_ALERT_DECRYPT_ERROR, TLS_ALERT_PROTOCOL_VERSION, TLS_LEGACY_VERSION } from "nish/net/tls/codec";
import { TlsTcpClient, tlsConnectWith } from "nish/net/tls-tcp";
import { TLS_ALERT_CERTIFICATE_EXPIRED, TLS_ALERT_UNKNOWN_CA, TlsClientTrust, tlsClientDistrustSpki, tlsClientTrust } from "nish/net/tls/verify";
import { strangerRootPem, trustedRootPem } from "../net_http_fetch_tls/certs";
import { bodyOf, conn, fails, get, rootKey, trusting } from "../net_http_fetch_tls/client";
import { Servers, Tally, asciiBytes, parsePort, selfPath } from "../net_http_fetch_tls/servers";
import { rsaRootPem } from "./certs";
import { SITE_BAD_SIGNATURE, SITE_DOWNGRADED, SITE_EXPIRED, SITE_GOOD, SITE_RSA_PKCS1, SITE_STRANGER, SITE_WRONG_HOST, SITES, Sites12 } from "./sites";

/** Options trusting `roots` with `minTlsVersion` at `version`. */
const allowing = (roots: string, version: i32): HttpOptions => {
  const options: HttpOptions = trusting(roots);
  options.minTlsVersion = version;
  return options;
};

const initFor = (options: HttpOptions, pool: FetchPool | null): RequestInit => {
  const init: RequestInit = new RequestInit();
  init.options = options;
  init.pool = pool;
  return init;
};

/** `fetch(url)`: "<status> <body>", or the error's name. */
const told = async (url: string, options: HttpOptions): Promise<string> => {
  const r = await fetch(url, initFor(options, null));
  if (r.isErr()) {
    return httpErrorName(r.error.code);
  }
  const res: FetchResponse = r.value;
  return `${res.status} ${res.text()}`;
};

/** The connection `pool` answers `url` on, or the error's name. */
const pooled = async (url: string, options: HttpOptions, pool: FetchPool): Promise<string> => {
  const r = await fetch(url, initFor(options, pool));
  if (r.isErr()) {
    return httpErrorName(r.error.code);
  }
  const res: FetchResponse = r.value;
  const n: string | null = res.header("x-conn");
  return res.status === 200 && n !== null ? n : "no connection named";
};

/** That both clients fail `url` with `code`. */
const refused = async (t: Tally, url: string, options: HttpOptions, code: i32, name: string): Promise<void> => {
  const client: FetchSyncClient = new FetchSyncClient(options);
  t.check(fails(client, client.fetch(get(url)), code), `${name}: FetchSyncClient`);
  client.close();
  const said: string = await told(url, options);
  t.check(said === httpErrorName(code), `${name}: fetch`);
};

/** That both clients are answered by `url`. */
const answered = async (t: Tally, url: string, options: HttpOptions, name: string): Promise<void> => {
  const client: FetchSyncClient = new FetchSyncClient(options);
  const body: string = bodyOf(client.fetch(get(`${url}/x`)));
  t.check(body === "GET /x HTTP/1.1", `${name}: FetchSyncClient`);
  client.close();
  const said: string = await told(`${url}/x`, options);
  t.check(said === "200 GET /x HTTP/1.1", `${name}: fetch`);
};

/** Which connections one `FetchSyncClient` keeps when the version its options ask for changes under it. */
const runKept = (t: Tally, url: string, roots: string, first: i32, second: i32, name: string): void => {
  const options: HttpOptions = allowing(roots, first);
  const client: FetchSyncClient = new FetchSyncClient(options);
  const a: HttpResponse | null = client.fetch(get(`${url}/a`));
  t.check(bodyOf(a) !== "<null>", `${name}: a first fetch`);
  const b: HttpResponse | null = client.fetch(get(`${url}/b`));
  t.check(bodyOf(b) !== "<null>" && conn(b) === conn(a), `${name}: the same version reuses its connection`);
  options.minTlsVersion = second;
  const c: HttpResponse | null = client.fetch(get(`${url}/c`));
  t.check(bodyOf(c) !== "<null>" && conn(c) !== conn(b), `${name}: the other opens one of its own`);
  client.close();
};

/** The same for a `FetchPool`, whose requests each bring their own options. */
const runPooled = async (t: Tally, url: string, roots: string, first: i32, second: i32, name: string): Promise<void> => {
  const pool: FetchPool = new FetchPool();
  const a: string = await pooled(`${url}/a`, allowing(roots, first), pool);
  t.check(parsePort(a) > 0, `${name}: a first fetch`);
  const b: string = await pooled(`${url}/a`, allowing(roots, first), pool);
  t.check(b === a, `${name}: the same version shares its connection`);
  const c: string = await pooled(`${url}/a`, allowing(roots, second), pool);
  t.check(parsePort(c) > 0 && c !== a, `${name}: the other opens one of its own`);
  pool.close();
};

/** `tlsConnectWith` to 127.0.0.1:`port` with `trust`, under TLS 1.2 or later when `allow`. */
const dialWith = (port: i32, trust: TlsClientTrust, allow: boolean): TlsTcpClient => {
  const addr: u8[] = new Array<u8>(18);
  netAddress(addr, "127.0.0.1", port);
  const config: TlsClientConfig = new TlsClientConfig("localhost", []);
  config.allowTls12 = allow;
  return tlsConnectWith(addr, config, trust, 5000);
};

/** `dialWith` trusting the PEM file `roots`. */
const dial = (port: i32, roots: string, allow: boolean): TlsTcpClient =>
  dialWith(port, tlsClientTrust(pkiLoadRoots(roots, [], [])), allow);

const runTcp = (t: Tally, ports: i32[], roots: string): void => {
  const none: TlsTcpClient = dial(ports[SITE_GOOD], roots, false);
  t.check(!none.open() && none.failure() === TLS_ALERT_PROTOCOL_VERSION, "tls-tcp: a TLS 1.2 server is refused by default");
  none.close();
  const good: TlsTcpClient = dial(ports[SITE_GOOD], roots, true);
  t.check(good.open() && good.conn.tls.version() === TLS_LEGACY_VERSION, "tls-tcp: allowTls12 opens a connection to it");
  const asked: u8[] = asciiBytes("GET /tcp HTTP/1.1\r\n\r\n");
  const buf: u8[] = new Array<u8>(1024);
  const wrote: i32 = good.writeAll(asked, 0, toI32(asked.length), 5000);
  const n: i32 = good.readWait(buf, 0, toI32(buf.length), 5000);
  t.check(wrote >= 0 && n > 0 && String.fromBytes(buf, 0, n).endsWith("GET /tcp HTTP/1.1"), "tls-tcp: and carries data both ways");
  good.close();
  const rsa: TlsTcpClient = dial(ports[SITE_RSA_PKCS1], roots, true);
  t.check(rsa.open(), "tls-tcp: an RSA key that signs with PKCS#1 v1.5 is accepted");
  rsa.close();
  const stranger: TlsTcpClient = dial(ports[SITE_STRANGER], roots, true);
  t.check(!stranger.open() && stranger.failure() === TLS_ALERT_UNKNOWN_CA, "tls-tcp: a chain to a root it does not trust is refused");
  stranger.close();
  const expired: TlsTcpClient = dial(ports[SITE_EXPIRED], roots, true);
  t.check(!expired.open() && expired.failure() === TLS_ALERT_CERTIFICATE_EXPIRED, "tls-tcp: and an expired certificate");
  expired.close();
  const other: TlsTcpClient = dial(ports[SITE_WRONG_HOST], roots, true);
  t.check(!other.open() && other.failure() === TLS_ALERT_BAD_CERTIFICATE, "tls-tcp: and one for another name");
  other.close();
  const spoiled: TlsTcpClient = dial(ports[SITE_BAD_SIGNATURE], roots, true);
  t.check(!spoiled.open() && spoiled.failure() === TLS_ALERT_DECRYPT_ERROR, "tls-tcp: and a key exchange its key did not sign");
  spoiled.close();
  const wary: TlsClientTrust = tlsClientTrust(pkiLoadRoots(roots, [], []));
  t.check(tlsClientDistrustSpki(wary, rootKey(roots)), "tls-tcp: a trust takes a key to distrust");
  const shunned: TlsTcpClient = dialWith(ports[SITE_GOOD], wary, true);
  t.check(!shunned.open() && shunned.failure() === TLS_ALERT_BAD_CERTIFICATE, "tls-tcp: and a chain that holds it is refused");
  shunned.close();
};

const runClient = async (port13: i32, portH2: i32, ports: i32[], roots: string): Promise<i32> => {
  const t: Tally = new Tally();
  const later: string = `https://localhost:${port13}`;
  const h2: string = `https://localhost:${portH2}`;
  const site = (index: i32): string => `https://localhost:${ports[index]}`;
  const only: HttpOptions = trusting(roots);
  const either: HttpOptions = allowing(roots, TLS_VERSION_1_2);

  t.check(only.minTlsVersion === TLS_VERSION_1_3, "the default is TLS 1.3");
  await refused(t, site(SITE_GOOD), only, HTTP_E_TLS, "a TLS 1.2 server, by default");
  await answered(t, site(SITE_GOOD), either, "a TLS 1.2 server, allowed");
  await answered(t, later, either, "a TLS 1.3 server, TLS 1.2 allowed");
  for (const version of [0, 0x0300, 0x0302, 0x0305]) {
    await refused(t, site(SITE_GOOD), allowing(roots, version), HTTP_E_TLS, `a TLS 1.2 server, minTlsVersion ${version}`);
  }
  await answered(t, later, allowing(roots, 0), "a TLS 1.3 server, minTlsVersion 0");
  await answered(t, site(SITE_RSA_PKCS1), either, "a TLS 1.2 server whose RSA key signs with PKCS#1 v1.5");
  await refused(t, site(SITE_DOWNGRADED), only, HTTP_E_TLS, "a TLS 1.3 server that picks 1.2, by default");
  await refused(t, site(SITE_DOWNGRADED), either, HTTP_E_TLS, "a TLS 1.3 server that picks 1.2, allowed");
  await refused(t, site(SITE_EXPIRED), either, HTTP_E_CERTIFICATE, "TLS 1.2, an expired certificate");
  await refused(t, site(SITE_WRONG_HOST), either, HTTP_E_CERTIFICATE, "TLS 1.2, a certificate for another name");
  await refused(t, site(SITE_STRANGER), either, HTTP_E_CERTIFICATE, "TLS 1.2, a root the client does not trust");
  await refused(t, site(SITE_BAD_SIGNATURE), either, HTTP_E_CERTIFICATE, "TLS 1.2, a key exchange its key did not sign");

  const shunning: HttpOptions = allowing(roots, TLS_VERSION_1_2);
  shunning.distrustSpkiSha256 = [rootKey(roots)];
  await refused(t, site(SITE_GOOD), shunning, HTTP_E_CERTIFICATE, "TLS 1.2, a chain that holds a distrusted key");
  const strangers: string = `${roots}.stranger`;
  if (writeFileSync(strangers, strangerRootPem).isErr()) {
    return 1;
  }
  const sparing: HttpOptions = allowing(roots, TLS_VERSION_1_2);
  sparing.distrustSpkiSha256 = [rootKey(strangers)];
  await answered(t, site(SITE_GOOD), sparing, "TLS 1.2, a distrusted key the chain does not hold");

  // A connection made under one setting is not handed to a request with the
  // other: the TLS 1.3 sites answer either, so only `X-Conn` tells them apart.
  runKept(t, later, roots, TLS_VERSION_1_2, TLS_VERSION_1_3, "client, 1.2 then 1.3");
  runKept(t, later, roots, TLS_VERSION_1_3, TLS_VERSION_1_2, "client, 1.3 then 1.2");
  runKept(t, h2, roots, TLS_VERSION_1_2, TLS_VERSION_1_3, "client over HTTP/2, 1.2 then 1.3");
  runKept(t, h2, roots, TLS_VERSION_1_3, TLS_VERSION_1_2, "client over HTTP/2, 1.3 then 1.2");
  await runPooled(t, h2, roots, TLS_VERSION_1_2, TLS_VERSION_1_3, "pool, 1.2 then 1.3");
  await runPooled(t, h2, roots, TLS_VERSION_1_3, TLS_VERSION_1_2, "pool, 1.3 then 1.2");
  const options: HttpOptions = allowing(roots, TLS_VERSION_1_2);
  const client: FetchSyncClient = new FetchSyncClient(options);
  const a: HttpResponse | null = client.fetch(get(site(SITE_GOOD)));
  const kept: string = bodyOf(a) !== "<null>" ? conn(a) : "none";
  const b: HttpResponse | null = client.fetch(get(site(SITE_GOOD)));
  t.check(bodyOf(b) !== "<null>" && kept !== "none" && conn(b) === kept, "a TLS 1.2 connection is kept");
  options.minTlsVersion = TLS_VERSION_1_3;
  t.check(fails(client, client.fetch(get(site(SITE_GOOD))), HTTP_E_TLS), "and not handed to a request for TLS 1.3 only");
  client.close();

  runTcp(t, ports, roots);
  console.log(`http fetch tls12: ${t.passed} passed, ${t.failed} failed, 0 skipped`);
  return t.failed;
};

/** Fetches each of `urls` with one `FetchSyncClient`, then with one `FetchPool`, and prints the status and body or the error's name. */
const ask = async (options: HttpOptions, urls: string[]): Promise<i32> => {
  const client: FetchSyncClient = new FetchSyncClient(options);
  for (const url of urls) {
    const res: HttpResponse | null = client.fetch(get(url));
    const body: string = bodyOf(res);
    console.log(res === null ? `sync ${httpErrorName(client.error)}` : `sync ${res.status} ${body}`);
  }
  client.close();
  const pool: FetchPool = new FetchPool();
  for (const url of urls) {
    const r = await fetch(url, initFor(options, pool));
    if (r.isErr()) {
      console.log(`async ${httpErrorName(r.error.code)}`);
    } else {
      const res: FetchResponse = r.value;
      console.log(`async ${res.status} ${res.text()}`);
    }
  }
  pool.close();
  return 0;
};

export const main = async (): Promise<i32> => {
  const argv: string[] = process.argv;
  if (toI32(argv.length) >= 5 && argv[1] === "ask") {
    const options: HttpOptions = allowing(argv[2], argv[3].startsWith("1.2") ? TLS_VERSION_1_2 : TLS_VERSION_1_3);
    const cert: i32 = argv[3].indexOf("+");
    if (cert > 0) {
      const files: string = argv[3].slice(cert + 1);
      const key: i32 = files.indexOf("+");
      options.clientCertPemPath = files.slice(0, key);
      options.clientKeyPemPath = files.slice(key + 1);
    }
    return await ask(options, argv.slice(4));
  }
  if (toI32(argv.length) === 5 + SITES && argv[1] === "client") {
    return await runClient(parsePort(argv[3]), parsePort(argv[4]), argv.slice(5).map((port) => parsePort(port)), argv[2]);
  }
  const self: string = selfPath();
  const roots: string = `${self}.roots.pem`;
  if (toI32(argv.length) === 4 && argv[1] === "sites") {
    const sites: Sites12 = new Sites12();
    const command: string[] = [self, "client", roots, argv[2], argv[3]];
    for (const port of sites.ports()) {
      command.push(port);
    }
    const client: i32 = spawn(command);
    return client > 0 ? sites.serve(client) : 1;
  }
  if (writeFileSync(roots, `${trustedRootPem}${rsaRootPem}`).isErr()) {
    return 1;
  }
  const servers: Servers = new Servers();
  const pid: i32 = spawn([self, "sites", `${servers.sites[0].port}`, `${servers.h2.port}`]);
  if (pid <= 0) {
    console.log("FAIL  the client could not be started");
    return 1;
  }
  return servers.serve(pid);
};
