// `HttpOptions.clientCertPemPath` and `clientKeyPemPath`: which pairs a fetch
// takes, when it reads them again, and that a pair it cannot use fails before
// it connects.
//
// The parent runs `net_http_fetch_tls`'s loopback servers and a child of the
// same binary fetches from them. Every answer has `X-Conn`, the number of the
// connection it came on, so the child sees a connection reused and sees that a
// refused fetch never opened one. Those servers ask for no certificate: that
// one is presented is checked in tests/suite/net.js, which runs this program
// as `ask <roots> <cert> <key> <url>...` against openssl and Node, and as
// `pool <roots> (<cert> <key> <url>)...` for the connections a pool shares, and
// as `flight <roots> <cert> <key> <url>...` for a pool closed under a fetch.
import { awaitAll } from "nish:async";
import { writeFileSync } from "nish:fs";
import { spawn } from "nish:process";
import { FetchPool, FetchResponse, FetchSyncClient, HTTP_E_CLIENT_CERT, HTTP_E_REFUSED, HttpOptions, HttpResponse, RequestInit, fetch, fetchSync, httpErrorName } from "nish/net/fetch";
import { bodyOf, conn, fails, get, trusting } from "../net_http_fetch_tls/client";
import { trustedRootPem } from "../net_http_fetch_tls/certs";
import { Servers, Tally, parsePort, selfPath } from "../net_http_fetch_tls/servers";
import { CERT_A, CERT_B, CERT_C, KEY_A, KEY_A_ENCRYPTED, KEY_B, KEY_C } from "../net_tls_client_auth/pems";

/** Options trusting `roots` that present the certificate in `cert` with the key in `key`. */
const presenting = (roots: string, cert: string | null, key: string | null): HttpOptions => {
  const options: HttpOptions = trusting(roots);
  options.clientCertPemPath = cert;
  options.clientKeyPemPath = key;
  return options;
};

const initFor = (options: HttpOptions): RequestInit => {
  const init: RequestInit = new RequestInit();
  init.options = options;
  return init;
};

/** The connection a plain fetch from `good` comes on now, as a number. */
const connNow = (good: string, roots: string): i32 => {
  const res: HttpResponse | null = fetchSync(get(`${good}/now`), trusting(roots));
  const n: string = conn(res);
  bodyOf(res);
  return n === "none" ? -1 : parsePort(n);
};

/** That a fetch with `options` fails with `HTTP_E_CLIENT_CERT` and `said`, by both clients, and connects to nothing. */
const unusable = async (t: Tally, good: string, roots: string, options: HttpOptions, name: string, said: string): Promise<void> => {
  const whole: string = `client certificate: ${said}`;
  const before: i32 = connNow(good, roots);
  const client: FetchSyncClient = new FetchSyncClient(options);
  t.check(fails(client, client.fetch(get(`${good}/`)), HTTP_E_CLIENT_CERT) && client.errorText === whole, `${name}: FetchSyncClient`);
  if (client.errorText !== whole) {
    console.log(`  said ${client.errorText}`);
  }
  client.close();
  const r = await fetch(`${good}/`, initFor(options));
  const code: i32 = r.isErr() ? r.error.code : 0;
  const text: string = r.isErr() ? r.error.text : "";
  t.check(code === HTTP_E_CLIENT_CERT && text === whole, `${name}: fetch`);
  t.check(before > 0 && connNow(good, roots) === before + 1, `${name}: and neither connected`);
};

const runClient = async (port: i32, base: string): Promise<i32> => {
  const t: Tally = new Tally();
  const good: string = `https://localhost:${port}`;
  const roots: string = `${base}.roots.pem`;
  const certA: string = `${base}.a.crt`;
  const keyA: string = `${base}.a.key`;
  const missing: string = `${base}.missing.pem`;

  t.check(httpErrorName(HTTP_E_CLIENT_CERT) === "client certificate", "the code has a name");
  const half: string = "clientCertPemPath and clientKeyPemPath are set together or not at all";
  await unusable(t, good, roots, presenting(roots, certA, null), "a certificate with no key", half);
  await unusable(t, good, roots, presenting(roots, null, keyA), "a key with no certificate", half);
  await unusable(t, good, roots, presenting(roots, missing, keyA), "no certificate file", `could not read ${missing}`);
  await unusable(t, good, roots, presenting(roots, certA, missing), "no key file", `could not read ${missing}`);
  const unfit = (cert: string, key: string): string => `${cert} and ${key} are not a certificate chain and its unencrypted P-256 key`;
  const encrypted: string = `${base}.enc.key`;
  await unusable(t, good, roots, presenting(roots, certA, encrypted), "an encrypted key", unfit(certA, encrypted));
  const certC: string = `${base}.c.crt`;
  const keyC: string = `${base}.c.key`;
  await unusable(t, good, roots, presenting(roots, certC, keyC), "a P-384 key", unfit(certC, keyC));
  const keyB: string = `${base}.b.key`;
  await unusable(t, good, roots, presenting(roots, certA, keyB), "another certificate's key", unfit(certA, keyB));
  await unusable(t, good, roots, presenting(roots, keyA, keyA), "a chain file with no certificate", unfit(keyA, keyA));

  // --- a pair that works, for a server that does not ask
  const options: HttpOptions = presenting(roots, certA, keyA);
  const client: FetchSyncClient = new FetchSyncClient(options);
  const a: HttpResponse | null = client.fetch(get(`${good}/a`));
  t.check(bodyOf(a) === "GET /a HTTP/1.1", "a server that asks for no certificate still answers");
  const b: HttpResponse | null = client.fetch(get(`${good}/b`));
  t.check(bodyOf(b) === "GET /b HTTP/1.1" && conn(b) === conn(a), "the same pair reuses the connection");
  options.clientCertPemPath = `${base}.b.crt`;
  options.clientKeyPemPath = keyB;
  const c: HttpResponse | null = client.fetch(get(`${good}/c`));
  t.check(bodyOf(c) === "GET /c HTTP/1.1" && conn(c) !== conn(b), "another pair opens a connection of its own");
  options.clientCertPemPath = null;
  options.clientKeyPemPath = null;
  const d: HttpResponse | null = client.fetch(get(`${good}/d`));
  t.check(bodyOf(d) === "GET /d HTTP/1.1" && conn(d) !== conn(c), "and so does no pair, after one");
  options.clientCertPemPath = certA;
  const mixed: HttpResponse | null = client.fetch(get(`${good}/mixed`));
  t.check(fails(client, mixed, HTTP_E_CLIENT_CERT), "half a pair does not reuse a connection made without one");
  options.clientKeyPemPath = keyA;
  const e: HttpResponse | null = client.fetch(get(`${good}/e`));
  t.check(bodyOf(e) === "GET /e HTTP/1.1", "and with the other half the client fetches again");
  options.clientKeyPemPath = keyB;
  t.check(fails(client, client.fetch(get(`${good}/f`)), HTTP_E_CLIENT_CERT), "a key changed alone is read, and refused");
  options.clientKeyPemPath = keyA;
  const again: HttpResponse | null = client.fetch(get(`${good}/again`));
  t.check(bodyOf(again) === "GET /again HTTP/1.1", "the first pair is read again");
  options.clientCertPemPath = `${base}.b.crt`;
  t.check(fails(client, client.fetch(get(`${good}/f`)), HTTP_E_CLIENT_CERT), "and so is a certificate changed alone");

  // --- files that change under a client which has read them
  const ownCert: string = `${base}.own.crt`;
  const ownKey: string = `${base}.own.key`;
  options.clientCertPemPath = ownCert;
  options.clientKeyPemPath = ownKey;
  t.check(writeFileSync(ownCert, CERT_A).isOk() && writeFileSync(ownKey, KEY_A).isOk(), "a pair of its own is written");
  const g: HttpResponse | null = client.fetch(get(`${good}/g`));
  t.check(bodyOf(g) === "GET /g HTTP/1.1", "and read");
  t.check(writeFileSync(ownKey, KEY_B).isOk(), "its key file changes");
  const held: HttpResponse | null = client.fetch(get(`${good}/held`));
  t.check(bodyOf(held) === "GET /held HTTP/1.1", "an open client keeps the pair it read");
  client.close();
  t.check(fails(client, client.fetch(get(`${good}/closed`)), HTTP_E_CLIENT_CERT), "a closed one reads the files again");
  client.close();
  options.clientCertPemPath = certA;
  options.clientKeyPemPath = keyA;
  const r = await fetch(`${good}/h`, initFor(options));
  t.check(r.isOk() && r.value.text() === "GET /h HTTP/1.1", "and fetch takes the pair too");

  // --- http, which has no certificate to give: a refused connection, not a refused pair
  const plain: HttpOptions = presenting(roots, missing, null);
  const http: FetchSyncClient = new FetchSyncClient(plain);
  t.check(fails(http, http.fetch(get("http://127.0.0.1:1/")), HTTP_E_REFUSED), "an http fetch does not read the pair: FetchSyncClient");
  const h = await fetch("http://127.0.0.1:1/", initFor(plain));
  t.check(h.isErr() && h.error.code === HTTP_E_REFUSED, "an http fetch does not read the pair: fetch");

  console.log(`http fetch tls client cert: ${t.passed} passed, ${t.failed} failed, 0 skipped`);
  return t.failed;
};

/**
 * Fetches each of `urls` with one `FetchSyncClient`, then with `fetch`,
 * following redirects anywhere, and prints who fetched, the status or the
 * error's name, and the body. "-" for `cert` presents none.
 */
const ask = async (roots: string, cert: string, key: string, urls: string[]): Promise<i32> => {
  const options: HttpOptions = cert === "-" ? trusting(roots) : presenting(roots, cert, key);
  options.followRedirects = true;
  options.crossOriginRedirects = true;
  const client: FetchSyncClient = new FetchSyncClient(options);
  for (const url of urls) {
    const res: HttpResponse | null = client.fetch(get(url));
    const body: string = bodyOf(res);
    console.log(res === null ? `sync ${httpErrorName(client.error)}` : `sync ${res.status} ${body}`);
  }
  client.close();
  for (const url of urls) {
    const r = await fetch(url, initFor(options));
    if (r.isErr()) {
      console.log(`async ${httpErrorName(r.error.code)}`);
    } else {
      const res: FetchResponse = r.value;
      console.log(`async ${res.status} ${res.text()}`);
    }
  }
  return 0;
};

/**
 * Fetches with one `FetchPool`, one after another: `steps` is a certificate, a
 * key and a URL for each, "-" for a file not named, and the URL "close" closes
 * the pool instead. Prints the status and body, or the error's name.
 */
const askPool = async (roots: string, steps: string[]): Promise<i32> => {
  const pool: FetchPool = new FetchPool();
  for (let i: i32 = 0; i + 2 < toI32(steps.length); i += 3) {
    const cert: string = steps[i];
    const key: string = steps[i + 1];
    const url: string = steps[i + 2];
    if (url === "close") {
      pool.close();
      continue;
    }
    const options: HttpOptions = presenting(roots, cert === "-" ? null : cert, key === "-" ? null : key);
    options.followRedirects = true;
    options.crossOriginRedirects = true;
    const init: RequestInit = initFor(options);
    init.pool = pool;
    const r = await fetch(url, init);
    if (r.isErr()) {
      console.log(httpErrorName(r.error.code));
    } else {
      const res: FetchResponse = r.value;
      console.log(`${res.status} ${res.text()}`);
    }
  }
  pool.close();
  return 0;
};

/** Fetches `url`, through `pool` when there is one, and answers its status and body, or the error's name. */
const told = async (url: string, options: HttpOptions, pool: FetchPool | null): Promise<string> => {
  const init: RequestInit = initFor(options);
  init.pool = pool;
  const r = await fetch(url, init);
  if (r.isErr()) {
    return httpErrorName(r.error.code);
  }
  const res: FetchResponse = r.value;
  return `${res.status} ${res.text()}`;
};

/** Fetches `before`, closes `pool` and fetches `after`, neither through the pool. */
const closing = async (before: string, after: string, options: HttpOptions, pool: FetchPool): Promise<string> => {
  const first: string = await told(before, options, null);
  pool.close();
  const second: string = await told(after, options, null);
  return `${first}, ${second}`;
};

/**
 * Fetches `urls[0]` with a `FetchPool` and, while the server holds that one,
 * fetches `urls[1]`, closes the pool and fetches `urls[2]`, which lets it go.
 * Then fetches `urls[3]` with the pool. Prints what the first and the last got.
 */
const askFlight = async (roots: string, cert: string, key: string, urls: string[]): Promise<i32> => {
  if (toI32(urls.length) < 4) {
    return 1;
  }
  const pool: FetchPool = new FetchPool();
  const options: HttpOptions = presenting(roots, cert, key);
  options.followRedirects = true;
  const [held, others] = await awaitAll(told(urls[0], options, pool), closing(urls[1], urls[2], trusting(roots), pool));
  const joined: string = await told(urls[3], options, pool);
  console.log(`${others}\n${held}\n${joined}`);
  pool.close();
  return 0;
};

export const main = async (): Promise<i32> => {
  const argv: string[] = process.argv;
  if (toI32(argv.length) >= 6 && argv[1] === "flight") {
    return await askFlight(argv[2], argv[3], argv[4], argv.slice(5));
  }
  if (toI32(argv.length) >= 6 && argv[1] === "pool") {
    return await askPool(argv[2], argv.slice(3));
  }
  if (toI32(argv.length) >= 6 && argv[1] === "ask") {
    return await ask(argv[2], argv[3], argv[4], argv.slice(5));
  }
  if (toI32(argv.length) === 4 && argv[1] === "client") {
    return await runClient(parsePort(argv[2]), argv[3]);
  }
  const self: string = selfPath();
  const names: string[] = ["roots.pem", "a.crt", "a.key", "enc.key", "b.crt", "b.key", "c.crt", "c.key"];
  const pems: string[] = [trustedRootPem, CERT_A, KEY_A, KEY_A_ENCRYPTED, CERT_B, KEY_B, CERT_C, KEY_C];
  for (let i: i32 = 0; i < toI32(names.length) && i < toI32(pems.length); i++) {
    if (writeFileSync(`${self}.${names[i]}`, pems[i]).isErr()) {
      return 1;
    }
  }
  const servers: Servers = new Servers();
  const pid: i32 = spawn([self, "client", `${servers.sites[0].port}`, self]);
  if (pid <= 0) {
    console.log("FAIL  the client could not be started");
    return 1;
  }
  return servers.serve(pid);
};
